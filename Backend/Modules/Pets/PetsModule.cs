using System.Security.Claims;
using Backend.Modules.Pets.Features;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets;

internal static class PetsModule
{
    internal static Guid AccountId(this ClaimsPrincipal user) => Guid.Parse(user.FindFirstValue("sub")!);

    public static void AddPets(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<PetsDb>(o => o.UseNpgsql(config.GetConnectionString("DefaultConnection"),
            pg => pg.MigrationsHistoryTable("__EFMigrationsHistory", "pets")));
        if (!string.IsNullOrWhiteSpace(config["TELEGRAM_BOT_TOKEN"]))
            services.AddHostedService<TelegramBot>();
    }

    public static void MapPets(this WebApplication app)
    {
        var api = app.MapGroup("/api").WithTags("Pets");
        ListShelters.Map(api);
        UploadPhoto.Map(api);
        GetPhoto.Map(api);
        var requests = api.MapGroup("/adoption-requests").RequireAuthorization();
        ListMyAdoptionRequests.Map(requests);
        DeleteAdoptionRequest.Map(requests);
        var pets = api.MapGroup("/pets");
        ListPets.Map(pets);
        ListMyPets.Map(pets);
        GetPet.Map(pets);
        Adopt.Map(pets);
        CreatePet.Map(pets);
        UpdatePet.Map(pets);
        DeletePet.Map(pets);
    }

    public static async Task MigratePetsAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<PetsDb>().Database.MigrateAsync();
    }
}
