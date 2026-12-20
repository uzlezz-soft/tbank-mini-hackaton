namespace Backend.Modules.Donations;

internal sealed record Expense(Guid Id, string Title, int Amount, string Category, string Description, DateOnly SpentAt)
{
    public static readonly string[] Categories = ["food", "treatment", "other"];
}
