using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class GetPhoto
{
    public static void Map(RouteGroupBuilder group) => group.MapGet("/photos/{id:guid}", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(Guid id, PetsDb db, CancellationToken ct)
    {
        var photo = await db.Photos.Where(p => p.Id == id)
            .Select(p => new { p.Data, p.ContentType }).SingleOrDefaultAsync(ct);
        return photo is null ? Results.NotFound() : Results.Bytes(photo.Data, photo.ContentType);
    }
}
