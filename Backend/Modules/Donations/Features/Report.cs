using System.Data;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Donations.Features;

internal static class Report
{
    internal sealed record CategoryTotal(string Category, long Amount);

    internal static CategoryTotal[] ByCategory(List<Expense> expenses) => RecordExpense.Categories
        .Select(category => new CategoryTotal(category, expenses.Where(e => e.Category == category).Sum(e => (long)e.Amount)))
        .ToArray();

    public static async Task<IResult> Handle(DonationsDb db, CancellationToken ct)
    {
        await using var snapshot = await db.Database.BeginTransactionAsync(IsolationLevel.RepeatableRead, ct);
        var days = await db.Donations.GroupBy(d => DateOnly.FromDateTime(d.CreatedAt))
            .Select(g => new { Date = g.Key, Amount = g.Sum(d => (long)d.Amount), Count = g.Count() })
            .OrderBy(d => d.Date).ToListAsync(ct);
        var recentDonations = await db.Donations.AsNoTracking().OrderByDescending(d => d.CreatedAt).Take(10).ToListAsync(ct);
        var expenses = await db.Expenses.AsNoTracking().OrderByDescending(e => e.SpentAt).ToListAsync(ct);
        await snapshot.CommitAsync(ct);

        var raised = days.Sum(d => d.Amount);
        var spentByCategory = ByCategory(expenses);
        var spent = spentByCategory.Sum(c => c.Amount);
        return Results.Ok(new
        {
            raised, spent, balance = raised - spent, donationsCount = days.Sum(d => d.Count),
            spentByCategory, recentDonations, expenses, raisedByDay = days.Select(d => new { d.Date, d.Amount })
        });
    }
}