namespace Backend.Modules.Accounts;

internal sealed class Account
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Email { get; set; }
    public required string PhoneNumber { get; set; }
    public required string Name { get; set; }
    public string PasswordHash { get; set; } = null!;
}
