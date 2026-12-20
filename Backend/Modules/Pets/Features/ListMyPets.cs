using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class ListMyPets
{
    public static void Map(RouteGroupBuilder group) => group.MapGet("/mine", Handle).RequireAuthorization();

    private static Task<List<PetResponse>> Handle(PetsDb db, ClaimsPrincipal user, CancellationToken ct) =>
        db.Pets.Where(p => p.AuthorId == user.AccountId()).OrderByDescending(p => p.CreatedAt)
            .Select(PetResponse.Projection).ToListAsync(ct);
}
