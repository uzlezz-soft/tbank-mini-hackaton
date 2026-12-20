using System.Globalization;

namespace Backend.Modules.Donations.Features;

internal static class RecordExpense
{
    internal static readonly string[] Categories = ["food", "treatment", "other"];
    internal sealed record Request(int Amount, string? Category, string? Description, string? SpentAt);

    internal static Dictionary<string, string[]> Validate(Request input, DateOnly today, out DateOnly date)
    {
        var errors = new Dictionary<string, string[]>();
        if (input.Amount is < 1 or > 1_000_000) errors["amount"] = ["Укажите сумму от 1 до 1 000 000 рублей."];
        if (!Categories.Contains(input.Category)) errors["category"] = ["Выберите категорию расхода."];
        if (string.IsNullOrWhiteSpace(input.Description) || input.Description.Length > 500)
            errors["description"] = ["Введите описание до 500 символов."];
        if (!DateOnly.TryParseExact(input.SpentAt, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date) || date > today)
            errors["spentAt"] = ["Укажите дату не позднее сегодняшней в формате ГГГГ-ММ-ДД."];
        return errors;
    }

    public static async Task<IResult> Handle(Request input, DonationsDb db, TimeProvider clock, CancellationToken ct)
    {
        var errors = Validate(input, DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime), out var date);
        if (errors.Count > 0) return Results.ValidationProblem(errors);
        var expense = new Expense(Guid.NewGuid(), input.Amount, input.Category!, input.Description!.Trim(), date);
        db.Expenses.Add(expense);
        await db.SaveChangesAsync(ct);
        return Results.Created((string?)null, expense);
    }
}