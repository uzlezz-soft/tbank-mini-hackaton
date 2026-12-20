namespace Backend.Modules.Accounts;

internal sealed class Account
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Email { get; init; }
    public required string PhoneNumber { get; init; }
    public required string Name { get; init; }
    public string PasswordHash { get; set; } = null!;
}
