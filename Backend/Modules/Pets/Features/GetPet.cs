using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class GetPet
{
    public static void Map(RouteGroupBuilder group) => group.MapGet("/{id:guid}", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(Guid id, PetsDb db, CancellationToken ct)
    {
        var pet = await db.Pets.Where(p => p.Id == id).Select(PetResponse.Projection).SingleOrDefaultAsync(ct);
        return pet is null ? Results.NotFound() : Results.Ok(pet);
    }
}
