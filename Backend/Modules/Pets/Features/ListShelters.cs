using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class ListShelters
{
    public static void Map(RouteGroupBuilder group) => group.MapGet("/shelters", Handle).AllowAnonymous();

    private static Task<List<ShelterResponse>> Handle(PetsDb db, CancellationToken ct) =>
        db.Shelters.OrderBy(s => s.City).ThenBy(s => s.Name)
            .Select(s => new ShelterResponse(s.Id, s.Name, s.City)).ToListAsync(ct);
}
