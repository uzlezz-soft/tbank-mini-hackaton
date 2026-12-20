using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class SavePet
{
    internal sealed record Request(string? Name, string? Species, int? AgeMonths, string? Description,
        string[]? Photos, Guid? ShelterId);

    internal static Dictionary<string, string[]> Validate(Request input)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 50) errors["name"] = ["Введите имя до 50 символов."];
        if (input.Species is not ("cat" or "dog" or "other")) errors["species"] = ["Выберите вид питомца."];
        if (input.AgeMonths is null or < 0 or > 360) errors["ageMonths"] = ["Укажите возраст от 0 до 360 месяцев."];
        if (string.IsNullOrWhiteSpace(input.Description) || input.Description.Length > 2000)
            errors["description"] = ["Введите описание до 2000 символов."];
        if (input.Photos is not { Length: >= 1 and <= 10 } || !input.Photos.All(ValidPhoto))
            errors["photos"] = ["Укажите от 1 до 10 ссылок на фото до 500 символов каждая."];
        return errors;
    }

    private static bool ValidPhoto(string? url)
    {
        if (url is not { Length: >= 1 and <= 500 } || url.Contains('\\') || url.Any(char.IsControl)) return false;
        if (url.StartsWith('/')) return !url.StartsWith("//");
        return Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https" && uri.Host.Length > 0;
    }

    public static Task<IResult> Create(Request input, PetsDb db, TimeProvider clock, CancellationToken ct) =>
        Save(new Pet { CreatedAt = clock.GetUtcNow().UtcDateTime }, input, db, true, ct);

    public static async Task<IResult> Update(Guid id, Request input, PetsDb db, CancellationToken ct) =>
        await db.Pets.FindAsync([id], ct) is { } pet ? await Save(pet, input, db, false, ct) : Results.NotFound();

    private static async Task<IResult> Save(Pet pet, Request input, PetsDb db, bool create, CancellationToken ct)
    {
        var errors = Validate(input);
        if (!await db.Shelters.AnyAsync(s => s.Id == input.ShelterId, ct)) errors["shelterId"] = ["Выберите существующий приют."];
        if (errors.Count > 0) return Results.ValidationProblem(errors);

        pet.Name = input.Name!.Trim();
        pet.Species = input.Species!;
        pet.AgeMonths = input.AgeMonths!.Value;
        pet.Description = input.Description!.Trim();
        pet.Photos = input.Photos!;
        pet.ShelterId = input.ShelterId!.Value;
        if (create) db.Pets.Add(pet);
        await db.SaveChangesAsync(ct);
        var result = await Catalog.Find(pet.Id, db, ct);
        return create ? Results.Created($"/api/pets/{pet.Id}", result) : Results.Ok(result);
    }
}