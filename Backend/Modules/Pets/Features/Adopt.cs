using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Pets.Features;

internal static class Adopt
{
    internal sealed record Request(string? Name, string? Phone, string? Comment);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Name).Must(name => !string.IsNullOrWhiteSpace(name) && name.Length <= 100)
                .WithMessage("Введите имя до 100 символов.");
            RuleFor(x => x.Phone).NotNull().Matches(@"\A\+[1-9][0-9]{7,14}\z")
                .WithMessage("Введите + и от 8 до 15 цифр.");
            RuleFor(x => x.Comment).MaximumLength(500).WithMessage("Не более 500 символов.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/{id:guid}/adoption-requests", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(Guid id, Request input, PetsDb db, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        db.AdoptionRequests.Add(new(Guid.NewGuid(), id, input.Name!.Trim(), input.Phone!, input.Comment));
        try
        {
            await db.SaveChangesAsync(ct);
            return Results.StatusCode(StatusCodes.Status201Created);
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return Results.NotFound();
        }
    }
}
