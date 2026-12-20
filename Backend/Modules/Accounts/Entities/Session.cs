namespace Backend.Modules.Accounts;

internal sealed class Session
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid AccountId { get; init; }
    public required DateTimeOffset ExpiresAt { get; init; }
    public string RefreshHash { get; set; } = null!;
}
