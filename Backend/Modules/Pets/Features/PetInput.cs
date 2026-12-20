using FluentValidation;

namespace Backend.Modules.Pets.Features;

internal static class PetSpecies
{
    public static readonly string[] All = ["cat", "dog", "rabbit", "rodent", "bird", "reptile", "other"];
}

internal sealed record PetInput(string? Name, string? Species, int? AgeMonths, string? Description,
    string[]? Photos, Guid? ShelterId, string? Sex, string? Breed = null, decimal? WeightKg = null,
    string[]? Traits = null, string[]? Care = null)
{
    public void ApplyTo(Pet pet)
    {
        pet.Name = Name!.Trim();
        pet.Species = Species!;
        pet.Sex = Sex!;
        pet.Breed = string.IsNullOrWhiteSpace(Breed) ? null : Breed.Trim();
        pet.WeightKg = WeightKg;
        pet.Traits = Traits ?? [];
        pet.Care = Care ?? [];
        pet.AgeMonths = AgeMonths!.Value;
        pet.Description = Description!.Trim();
        pet.Photos = Photos!;
        if (ShelterId is { } shelterId) pet.ShelterId = shelterId;
    }
}

internal sealed class PetInputValidator : AbstractValidator<PetInput>
{
    public PetInputValidator()
    {
        RuleFor(x => x.Name).Must(name => !string.IsNullOrWhiteSpace(name) && name.Length <= 50)
            .WithMessage("Введите имя до 50 символов.");
        RuleFor(x => x.Species).Must(value => value != null && PetSpecies.All.Contains(value)).WithMessage("Выберите вид питомца.");
        RuleFor(x => x.Sex).Must(value => value is "male" or "female").WithMessage("Выберите пол питомца.");
        RuleFor(x => x.Breed).Must(value => value?.Trim().Length is null or <= 50).WithMessage("Не более 50 символов.");
        RuleFor(x => x.WeightKg).Must(value => value is null or > 0 and <= 200).WithMessage("Укажите вес больше 0 и до 200 кг.");
        RuleFor(x => x.Traits).Must(tags => ValidTags(tags, 30)).WithMessage("До 5 черт характера по 1–30 символов.");
        RuleFor(x => x.Care).Must(tags => ValidTags(tags, 50)).WithMessage("До 5 пунктов по 1–50 символов.");
        RuleFor(x => x.AgeMonths).Must(age => age is >= 0 and <= 360).WithMessage("Укажите возраст от 0 до 360 месяцев.");
        RuleFor(x => x.Description).Must(text => !string.IsNullOrWhiteSpace(text) && text.Length <= 2000)
            .WithMessage("Введите описание до 2000 символов.");
        RuleFor(x => x.Photos).Must(photos => photos is { Length: >= 1 and <= 10 } && photos.All(ValidPhoto))
            .WithMessage("Укажите от 1 до 10 ссылок на фото до 500 символов каждая.");
    }

    private static bool ValidTags(string[]? tags, int limit) =>
        tags is null || tags.Length <= 5 && tags.All(tag => !string.IsNullOrWhiteSpace(tag) && tag.Length <= limit);

    private static bool ValidPhoto(string? url)
    {
        if (url is not { Length: >= 1 and <= 500 } || url.Contains('\\') || url.Any(char.IsControl)) return false;
        if (url.StartsWith('/')) return !url.StartsWith("//");
        return Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https" && uri.Host.Length > 0;
    }
}
