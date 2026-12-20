using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts;

internal sealed class AccountsDb(DbContextOptions<AccountsDb> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Session> Sessions => Set<Session>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("accounts");
        var accounts = model.Entity<Account>();
        accounts.Property(a => a.Email).HasMaxLength(254);
        accounts.Property(a => a.PhoneNumber).HasMaxLength(16);
        accounts.Property(a => a.Name).HasMaxLength(150);
        accounts.HasIndex(a => a.Email).IsUnique();

        var sessions = model.Entity<Session>();
        sessions.HasOne<Account>().WithMany().HasForeignKey(s => s.AccountId);
        sessions.Property(s => s.RefreshHash).HasMaxLength(64).IsConcurrencyToken();
        sessions.HasIndex(s => s.RefreshHash).IsUnique();
        sessions.HasIndex(s => s.ExpiresAt);
    }
}
