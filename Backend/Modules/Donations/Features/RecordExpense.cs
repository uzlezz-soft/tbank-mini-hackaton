using FluentValidation;
using System.Globalization;

namespace Backend.Modules.Donations.Features;

internal static class RecordExpense
{
    internal sealed record Request(string? Title, int Amount, string? Category, string? Description, string? SpentAt);

    internal sealed record Response(Guid Id, string Title, int Amount, string Category, string Description, DateOnly SpentAt);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator(DateOnly today)
        {
            RuleFor(x => x.Title).Must(title => !string.IsNullOrWhiteSpace(title) && title.Length <= 100)
                .WithMessage("Введите название до 100 символов.");
            RuleFor(x => x.Amount).InclusiveBetween(1, 1_000_000).WithMessage("Укажите сумму от 1 до 1 000 000 рублей.");
            RuleFor(x => x.Category).Must(category => Expense.Categories.Contains(category))
                .WithMessage("Выберите категорию расхода.");
            RuleFor(x => x.Description).Must(text => !string.IsNullOrWhiteSpace(text) && text.Length <= 500)
                .WithMessage("Введите описание до 500 символов.");
            RuleFor(x => x.SpentAt).Must(value => DateOnly.TryParseExact(value, "yyyy-MM-dd",
                CultureInfo.InvariantCulture, DateTimeStyles.None, out var date) && date <= today)
                .WithMessage("Укажите дату не позднее сегодняшней в формате ГГГГ-ММ-ДД.");
        }
    }

    public static void Map(RouteGroupBuilder group) => group.MapPost("/expenses", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(Request input, DonationsDb db, TimeProvider clock, CancellationToken ct)
    {
        var validation = new Validator(DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime)).Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        var date = DateOnly.ParseExact(input.SpentAt!, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        var expense = new Expense(Guid.NewGuid(), input.Title!.Trim(), input.Amount, input.Category!, input.Description!.Trim(), date);
        db.Expenses.Add(expense);
        await db.SaveChangesAsync(ct);
        return Results.Created((string?)null, new Response(expense.Id, expense.Title, expense.Amount, expense.Category,
            expense.Description, expense.SpentAt));
    }
}
