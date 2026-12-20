using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets;

internal static class TestPets
{
    private sealed record Entry(string Name, int AgeMonths, string Breed, string City, decimal WeightKg,
        string Description, string[] Traits, string Species, string Sex, string Photo);

    public static async Task SeedTestPetsAsync(this WebApplication app)
    {
        var file = Path.Combine(app.Environment.WebRootPath, "seed", "test", "pets.json");
        if (!File.Exists(file)) return;
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<PetsDb>();
        if (await db.Pets.AnyAsync(p => p.Id == PetId(0))) return;

        var entries = JsonSerializer.Deserialize<Entry[]>(await File.ReadAllTextAsync(file), JsonSerializerOptions.Web)!;
        var shelters = await db.Shelters.ToDictionaryAsync(s => s.City);
        var cityNumber = 0;
        foreach (var city in entries.Select(e => e.City).Distinct().Where(c => !shelters.ContainsKey(c)))
        {
            var shelter = new Shelter(new Guid(++cityNumber, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3), $"Приют, {city}", city);
            db.Shelters.Add(shelter);
            shelters[city] = shelter;
        }
        db.Pets.AddRange(entries.Select((e, i) => new Pet
        {
            Id = PetId(i), Name = e.Name, Species = e.Species, Sex = e.Sex, Breed = e.Breed, WeightKg = e.WeightKg,
            Traits = e.Traits, AgeMonths = e.AgeMonths, Description = e.Description, Photos = [e.Photo],
            ShelterId = shelters[e.City].Id, CreatedAt = new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc).AddHours(i),
        }));
        await db.SaveChangesAsync();
    }

    private static Guid PetId(int index) => new(index + 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2);
}
