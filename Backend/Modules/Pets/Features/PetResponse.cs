using System.Linq.Expressions;

namespace Backend.Modules.Pets.Features;

internal sealed record ShelterResponse(Guid Id, string Name, string City);

internal sealed record PetResponse(Guid Id, string Name, string Species, string Sex, string? Breed, int AgeMonths,
    decimal? WeightKg, string Description, string[] Traits, string[] Care, string[] Photos, ShelterResponse Shelter,
    int AdoptionRequestsCount, DateTime CreatedAt)
{
    public static readonly Expression<Func<Pet, PetResponse>> Projection = p => new PetResponse(
        p.Id, p.Name, p.Species, p.Sex, p.Breed, p.AgeMonths, p.WeightKg, p.Description,
        p.Traits, p.Care, p.Photos, new ShelterResponse(p.Shelter.Id, p.Shelter.Name, p.Shelter.City),
        p.Requests.Count, p.CreatedAt);
}
