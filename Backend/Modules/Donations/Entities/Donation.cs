namespace Backend.Modules.Donations;

internal sealed record Donation(Guid Id, int Amount, string DonorName, string? Comment, DateTime CreatedAt);
