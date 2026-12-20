using FluentValidation;

namespace Backend.Modules.Donations.Features;

internal static class Donate
{
    internal sealed record Request(int Amount, string? DonorName, string? Comment);

    internal sealed record Response(Guid Id, int Amount, string DonorName, string? Comment, DateTime CreatedAt);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Amount).InclusiveBetween(1, 1_000_000).WithMessage("Укажите сумму от 1 до 1 000 000 рублей.");
            RuleFor(x => x.DonorName).MaximumLength(100).WithMessage("Не более 100 символов.");
            RuleFor(x => x.Comment).MaximumLength(500).WithMessage("Не более 500 символов.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/donations", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(Request input, DonationsDb db, TimeProvider clock, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        var name = string.IsNullOrWhiteSpace(input.DonorName) ? "Аноним" : input.DonorName.Trim();
        var donation = new Donation(Guid.NewGuid(), input.Amount, name, input.Comment, clock.GetUtcNow().UtcDateTime);
        db.Donations.Add(donation);
        await db.SaveChangesAsync(ct);
        return Results.Created((string?)null, new Response(donation.Id, donation.Amount, donation.DonorName,
            donation.Comment, donation.CreatedAt));
    }
}
