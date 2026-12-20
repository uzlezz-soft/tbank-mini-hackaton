namespace Backend.Modules.Pets;

internal sealed record AdoptionRequest(Guid Id, Guid PetId, string Name, string Phone, string? Comment);
