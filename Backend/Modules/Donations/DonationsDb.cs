using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Donations;

internal sealed record Donation(Guid Id, int Amount, string DonorName, string? Comment, DateTime CreatedAt);
internal sealed record Expense(Guid Id, int Amount, string Category, string Description, DateOnly SpentAt);

internal sealed class DonationsDb(DbContextOptions<DonationsDb> options) : DbContext(options)
{
    public DbSet<Donation> Donations => Set<Donation>();
    public DbSet<Expense> Expenses => Set<Expense>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("donations");
        model.Entity<Donation>().HasIndex(d => d.CreatedAt);
        model.Entity<Expense>().HasData(
            new Expense(Guid.Parse("6c39b7bd-671c-414f-a323-506b3003070e"), 3200, "food", "Корм для собак, 20 кг", new(2026, 12, 18)),
            new Expense(Guid.Parse("45c7bf65-872f-42df-b94e-d63350818c21"), 1800, "treatment", "Прививки для котят", new(2026, 12, 16)));
    }
}