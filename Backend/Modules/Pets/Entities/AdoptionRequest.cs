namespace Backend.Modules.Pets;

internal sealed record AdoptionRequest(Guid Id, Guid PetId, string? Name, string? Phone,
    string? Telegram, string? Email, string? Comment)
{
    public DateTime CreatedAt { get; init; }
}
