using System.Security.Claims;

namespace Backend.Modules.Pets.Features;

internal static class DeletePet
{
    public static void Map(RouteGroupBuilder group) => group.MapDelete("/{id:guid}", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(Guid id, ClaimsPrincipal user, PetsDb db, CancellationToken ct)
    {
        var pet = await db.Pets.FindAsync([id], ct);
        if (pet is null) return Results.NotFound();
        if (!pet.CanEdit(user.AccountId())) return Results.Forbid();
        db.Pets.Remove(pet);
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }
}
