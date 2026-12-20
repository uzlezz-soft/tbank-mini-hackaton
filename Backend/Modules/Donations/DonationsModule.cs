using Backend.Modules.Donations.Features;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Donations;

internal static class DonationsModule
{
    public static void AddDonations(this IServiceCollection services, IConfiguration config) =>
        services.AddDbContext<DonationsDb>(o => o.UseNpgsql(config.GetConnectionString("DefaultConnection"),
            pg => pg.MigrationsHistoryTable("__EFMigrationsHistory", "donations")));

    public static void MapDonations(this WebApplication app)
    {
        var api = app.MapGroup("/api").WithTags("Donations");
        Donate.Map(api);
        RecordExpense.Map(api);
        Report.Map(api);
    }

    public static async Task MigrateDonationsAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<DonationsDb>().Database.MigrateAsync();
    }
}
