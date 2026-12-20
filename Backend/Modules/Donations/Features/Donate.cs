namespace Backend.Modules.Donations.Features;

internal static class Donate
{
    internal sealed record Request(int Amount, string? DonorName, string? Comment);

    internal static Dictionary<string, string[]> Validate(Request input)
    {
        var errors = new Dictionary<string, string[]>();
        if (input.Amount is < 1 or > 1_000_000) errors["amount"] = ["Укажите сумму от 1 до 1 000 000 рублей."];
        if (input.DonorName?.Length > 100) errors["donorName"] = ["Не более 100 символов."];
        if (input.Comment?.Length > 500) errors["comment"] = ["Не более 500 символов."];
        return errors;
    }

    public static async Task<IResult> Handle(Request input, DonationsDb db, TimeProvider clock, CancellationToken ct)
    {
        var errors = Validate(input);
        if (errors.Count > 0) return Results.ValidationProblem(errors);
        var name = string.IsNullOrWhiteSpace(input.DonorName) ? "Аноним" : input.DonorName.Trim();
        var donation = new Donation(Guid.NewGuid(), input.Amount, name, input.Comment, clock.GetUtcNow().UtcDateTime);
        db.Donations.Add(donation);
        await db.SaveChangesAsync(ct);
        return Results.Created((string?)null, donation);
    }
}