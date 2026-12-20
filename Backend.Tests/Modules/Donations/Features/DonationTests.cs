using Backend.Modules.Donations;
using Backend.Modules.Donations.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Donations.Features;

[TestClass]
public class DonationTests
{
    [TestMethod]
    public void Anonymous_donations_must_be_in_range()
    {
        Assert.AreEqual(0, Donate.Validate(new(1, null, null)).Count);
        Assert.AreEqual(0, Donate.Validate(new(1_000_000, null, null)).Count);
        Assert.IsTrue(Donate.Validate(new(0, null, null)).ContainsKey("amount"));
        Assert.IsTrue(Donate.Validate(new(1_000_001, null, null)).ContainsKey("amount"));
    }

    [TestMethod]
    public void Expenses_allow_today_but_not_future_or_ambiguous_dates()
    {
        var today = new DateOnly(2026, 12, 20);
        var expense = new RecordExpense.Request(100, "food", "Корм", "2026-12-20");
        Assert.AreEqual(0, RecordExpense.Validate(expense, today, out _).Count);
        foreach (var date in new[] { "2026-12-21", "20/12/2026" })
            Assert.IsTrue(RecordExpense.Validate(expense with { SpentAt = date }, today, out _).ContainsKey("spentAt"));
    }

    [TestMethod]
    public void Report_combines_expenses_and_includes_unused_categories()
    {
        var totals = Report.ByCategory([new Expense(Guid.NewGuid(), 10, "food", "A", default),
            new Expense(Guid.NewGuid(), 15, "food", "B", default)]);
        CollectionAssert.AreEqual(new[] { new Report.CategoryTotal("food", 25),
            new Report.CategoryTotal("treatment", 0), new Report.CategoryTotal("other", 0) }, totals);
    }
}