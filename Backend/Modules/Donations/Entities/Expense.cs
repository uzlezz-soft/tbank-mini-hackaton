namespace Backend.Modules.Donations;

internal sealed record Expense(Guid Id, int Amount, string Category, string Description, DateOnly SpentAt)
{
    public static readonly string[] Categories = ["food", "treatment", "other"];
}
