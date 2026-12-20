using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class DeleteAdoptionRequest
{
    public static void Map(RouteGroupBuilder group) => group.MapDelete("/{id:guid}", Handle);

    private static async Task<IResult> Handle(Guid id, ClaimsPrincipal user, PetsDb db, CancellationToken ct)
    {
        var authorId = user.AccountId();
        var request = db.AdoptionRequests.Where(r => r.Id == id);
        var deleted = await request.Where(r => db.Pets.Any(p => p.Id == r.PetId && p.AuthorId == authorId))
            .ExecuteDeleteAsync(ct);
        if (deleted != 0) return Results.NoContent();
        return await request.AnyAsync(ct) ? Results.Forbid() : Results.NotFound();
    }
}
