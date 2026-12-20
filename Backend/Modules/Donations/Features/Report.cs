using System.Data;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Donations.Features;

internal static class Report
{
    internal sealed record RecentDonation(Guid Id, int Amount, string DonorName, string? Comment, DateTime CreatedAt);
    internal sealed record ExpenseItem(Guid Id, string Title, int Amount, string Category, string Description, DateOnly SpentAt);
    internal sealed record DailyTotal(DateOnly Date, long Amount);
    internal sealed record Response(long Raised, long Spent, long Balance, int DonationsCount,
        CategoryTotal[] SpentByCategory, List<RecentDonation> RecentDonations, List<ExpenseItem> Expenses,
        IEnumerable<DailyTotal> RaisedByDay);
    internal sealed record CategoryTotal(string Category, long Amount);

    internal static CategoryTotal[] ByCategory(List<ExpenseItem> expenses) => Expense.Categories
        .Select(category => new CategoryTotal(category, expenses.Where(e => e.Category == category).Sum(e => (long)e.Amount)))
        .ToArray();

    public static void Map(RouteGroupBuilder group) => group.MapGet("/report", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(DonationsDb db, CancellationToken ct)
    {
        await using var snapshot = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);
        var days = await db.Donations.GroupBy(d => DateOnly.FromDateTime(d.CreatedAt))
            .Select(g => new { Date = g.Key, Amount = g.Sum(d => (long)d.Amount), Count = g.Count() })
            .OrderBy(d => d.Date).ToListAsync(ct);
        var recentDonations = await db.Donations.OrderByDescending(d => d.CreatedAt).Take(10)
            .Select(d => new RecentDonation(d.Id, d.Amount, d.DonorName, d.Comment, d.CreatedAt)).ToListAsync(ct);
        var expenses = await db.Expenses.OrderByDescending(e => e.SpentAt)
            .Select(e => new ExpenseItem(e.Id, e.Title, e.Amount, e.Category, e.Description, e.SpentAt)).ToListAsync(ct);
        await snapshot.CommitAsync(ct);

        var raised = days.Sum(d => d.Amount);
        var spentByCategory = ByCategory(expenses);
        var spent = spentByCategory.Sum(c => c.Amount);
        return Results.Ok(new Response(raised, spent, raised - spent, days.Sum(d => d.Count),
            spentByCategory, recentDonations, expenses, days.Select(d => new DailyTotal(d.Date, d.Amount))));
    }
}
