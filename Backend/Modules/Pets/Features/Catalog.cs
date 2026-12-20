using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class Catalog
{
    internal sealed record Item(Guid Id, string Name, string Species, string Sex, string? Breed, int AgeMonths,
        decimal? WeightKg, string Description, string[] Traits, string[] Care,
        string[] Photos, Shelter Shelter, int AdoptionRequestsCount, DateTime CreatedAt);

    private static IQueryable<Item> Project(IQueryable<Pet> pets) => pets.Select(p => new Item(
        p.Id, p.Name, p.Species, p.Sex, p.Breed, p.AgeMonths, p.WeightKg, p.Description,
        p.Traits, p.Care, p.Photos, p.Shelter, p.Requests.Count, p.CreatedAt));

    internal static Task<Item?> Find(Guid id, PetsDb db, CancellationToken ct) =>
        Project(db.Pets.Where(p => p.Id == id)).SingleOrDefaultAsync(ct);

    public static async Task<IResult> Get(Guid id, PetsDb db, CancellationToken ct) =>
        await Find(id, db, ct) is { } pet ? Results.Ok(pet) : Results.NotFound();

    public static Task<List<Item>> Mine(PetsDb db, ClaimsPrincipal user, CancellationToken ct) =>
        Project(db.Pets.Where(p => p.AuthorId == user.AccountId()).OrderByDescending(p => p.CreatedAt)).ToListAsync(ct);

    public static async Task<IResult> List(PetsDb db, string? species, string? sex, string? city, string? minAgeMonths,
        string? maxAgeMonths, string? q, CancellationToken ct)
    {
        var errors = new Dictionary<string, string[]>();
        if (species is not (null or "cat" or "dog" or "other")) errors["species"] = ["Неизвестный вид."];
        if (sex is not (null or "male" or "female")) errors["sex"] = ["Неизвестный пол."];
        var min = 0;
        var max = int.MaxValue;
        if (minAgeMonths != null && (!int.TryParse(minAgeMonths, out min) || min < 0))
            errors["minAgeMonths"] = ["Укажите неотрицательное целое число."];
        if (maxAgeMonths != null && (!int.TryParse(maxAgeMonths, out max) || max < 0 || max < min))
            errors["maxAgeMonths"] = ["Проверьте диапазон возраста."];
        if (errors.Count > 0) return Results.ValidationProblem(errors);

        var pets = db.Pets.AsQueryable();
        if (species != null) pets = pets.Where(p => p.Species == species);
        if (sex != null) pets = pets.Where(p => p.Sex == sex);
        if (city != null) pets = pets.Where(p => p.Shelter.City == city);
        if (minAgeMonths != null) pets = pets.Where(p => p.AgeMonths >= min);
        if (maxAgeMonths != null) pets = pets.Where(p => p.AgeMonths <= max);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var pattern = "%" + q.Replace("!", "!!").Replace("%", "!%").Replace("_", "!_") + "%";
            pets = pets.Where(p => EF.Functions.ILike(p.Name, pattern, "!") || EF.Functions.ILike(p.Description, pattern, "!"));
        }
        return Results.Ok(await Project(pets.OrderByDescending(p => p.CreatedAt)).ToListAsync(ct));
    }
}
