using Backend.Modules.Pets.Features;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets;

internal static class PetsModule
{
    public static void AddPets(this IServiceCollection services, IConfiguration config) =>
        services.AddDbContext<PetsDb>(o => o.UseNpgsql(config.GetConnectionString("DefaultConnection"),
            pg => pg.MigrationsHistoryTable("__EFMigrationsHistory", "pets")));

    public static void MapPets(this WebApplication app)
    {
        var api = app.MapGroup("/api").WithTags("Pets");
        api.MapGet("/shelters", (PetsDb db, CancellationToken ct) =>
            db.Shelters.OrderBy(s => s.City).ThenBy(s => s.Name).ToListAsync(ct)).AllowAnonymous();
        var pets = api.MapGroup("/pets");
        pets.MapGet("", Catalog.List).AllowAnonymous();
        pets.MapGet("/{id:guid}", Catalog.Get).AllowAnonymous();
        pets.MapPost("/{id:guid}/adoption-requests", Adopt.Handle).AllowAnonymous();
        pets.MapPost("", SavePet.Create).RequireAuthorization();
        pets.MapPut("/{id:guid}", SavePet.Update).RequireAuthorization();
        pets.MapDelete("/{id:guid}", async (Guid id, PetsDb db, CancellationToken ct) =>
            await db.Pets.Where(p => p.Id == id).ExecuteDeleteAsync(ct) == 0
                ? Results.NotFound() : Results.NoContent()).RequireAuthorization();
    }

    public static async Task MigratePetsAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<PetsDb>().Database.MigrateAsync();
    }
}