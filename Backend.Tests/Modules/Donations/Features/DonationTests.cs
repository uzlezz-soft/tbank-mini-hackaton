using Backend.Modules.Donations.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Donations.Features;

[TestClass]
public class DonationTests
{
    [TestMethod]
    public void Anonymous_donations_must_be_in_range()
    {
        Assert.AreEqual(0, new Donate.Validator().Validate(new Donate.Request(1, null, null)).Errors.Count);
        Assert.AreEqual(0, new Donate.Validator().Validate(new Donate.Request(1_000_000, null, null)).Errors.Count);
        Assert.IsTrue(new Donate.Validator().Validate(new Donate.Request(0, null, null)).FieldErrors().ContainsKey("amount"));
        Assert.IsTrue(new Donate.Validator().Validate(new Donate.Request(1_000_001, null, null)).FieldErrors().ContainsKey("amount"));
    }

    [TestMethod]
    public void Expenses_allow_today_but_not_future_or_ambiguous_dates()
    {
        var today = new DateOnly(2026, 12, 20);
        var expense = new RecordExpense.Request("Обед", 100, "food", "Корм", "2026-12-20");
        Assert.AreEqual(0, new RecordExpense.Validator(today).Validate(expense).Errors.Count);
        foreach (var title in new[] { null, " ", new string('а', 101) })
            Assert.IsTrue(new RecordExpense.Validator(today).Validate(expense with { Title = title }).FieldErrors().ContainsKey("title"));
        foreach (var date in new[] { "2026-12-21", "20/12/2026" })
            Assert.IsTrue(new RecordExpense.Validator(today).Validate(expense with { SpentAt = date }).FieldErrors().ContainsKey("spentAt"));
    }

    [TestMethod]
    public void Report_combines_expenses_and_includes_unused_categories()
    {
        var totals = Report.ByCategory([new Report.ExpenseItem(Guid.NewGuid(), "Корм", 10, "food", "A", default),
            new Report.ExpenseItem(Guid.NewGuid(), "Корм", 15, "food", "B", default)]);
        CollectionAssert.AreEqual(new[] { new Report.CategoryTotal("food", 25),
            new Report.CategoryTotal("treatment", 0), new Report.CategoryTotal("other", 0) }, totals);
    }
}
