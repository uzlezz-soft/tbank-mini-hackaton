using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Donations;

internal sealed class DonationsDb(DbContextOptions<DonationsDb> options) : DbContext(options)
{
    public DbSet<Donation> Donations => Set<Donation>();
    public DbSet<Expense> Expenses => Set<Expense>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("donations");
        model.Entity<Donation>().HasIndex(d => d.CreatedAt);
        model.Entity<Donation>().HasData(
            new Donation(Guid.Parse("80b943af-1aae-4dce-ac01-305222418105"), 3000, "Мария", "На корм", new DateTime(2026, 12, 13, 10, 0, 0, DateTimeKind.Utc)),
            new Donation(Guid.Parse("19074630-f742-4d9c-b931-342809d70d22"), 2500, "Аноним", null, new DateTime(2026, 12, 15, 12, 0, 0, DateTimeKind.Utc)),
            new Donation(Guid.Parse("3d42b935-5dad-44eb-89a9-778cf054095a"), 1500, "Иван", "На прививки", new DateTime(2026, 12, 17, 14, 0, 0, DateTimeKind.Utc)));
        model.Entity<Expense>().HasData(
            new Expense(Guid.Parse("6c39b7bd-671c-414f-a323-506b3003070e"), "Корм для собак", 3200, "food", "Сухой корм на месяц, 20 кг", new(2026, 12, 18)),
            new Expense(Guid.Parse("45c7bf65-872f-42df-b94e-d63350818c21"), "Вакцинация", 1800, "treatment", "Прививки для котят", new(2026, 12, 16)));
    }
}
