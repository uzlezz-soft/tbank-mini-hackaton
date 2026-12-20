using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class ListPets
{
    internal sealed record Request(string? Species, string? Sex, string? City, string? MinAgeMonths,
        string? MaxAgeMonths, string? Q);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Species).Must(value => value is null or "cat" or "dog" or "other").WithMessage("Неизвестный вид.");
            RuleFor(x => x.Sex).Must(value => value is null or "male" or "female").WithMessage("Неизвестный пол.");
            RuleFor(x => x.MinAgeMonths).Must(value => value == null || int.TryParse(value, out var min) && min >= 0)
                .WithMessage("Укажите неотрицательное целое число.");
            RuleFor(x => x.MaxAgeMonths).Must((input, value) => value == null ||
                int.TryParse(value, out var max) && max >= 0 && (!int.TryParse(input.MinAgeMonths, out var min) || max >= min))
                .WithMessage("Проверьте диапазон возраста.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapGet("", Handle).AllowAnonymous();

    private static async Task<IResult> Handle([AsParameters] Request input, PetsDb db, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        var (species, sex, city, minAgeMonths, maxAgeMonths, q) = input;
        var pets = db.Pets.AsQueryable();
        if (species != null) pets = pets.Where(p => p.Species == species);
        if (sex != null) pets = pets.Where(p => p.Sex == sex);
        if (city != null) pets = pets.Where(p => p.Shelter.City == city);
        if (minAgeMonths != null) pets = pets.Where(p => p.AgeMonths >= int.Parse(minAgeMonths));
        if (maxAgeMonths != null) pets = pets.Where(p => p.AgeMonths <= int.Parse(maxAgeMonths));
        if (!string.IsNullOrWhiteSpace(q))
        {
            var pattern = "%" + q.Replace("!", "!!").Replace("%", "!%").Replace("_", "!_") + "%";
            pets = pets.Where(p => EF.Functions.ILike(p.Name, pattern, "!") || EF.Functions.ILike(p.Description, pattern, "!"));
        }
        return Results.Ok(await pets.OrderByDescending(p => p.CreatedAt).Select(PetResponse.Projection).ToListAsync(ct));
    }
}
