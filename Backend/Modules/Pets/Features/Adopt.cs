using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Pets.Features;

internal static class Adopt
{
    internal sealed record Request(string? Name, string? Phone, string? Telegram, string? Email, string? Comment)
    {
        public Request Normalize() => new(Clean(Name), Clean(Phone), Clean(Telegram), Clean(Email), Clean(Comment));

        private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x).Must(x => x.Name != null || x.Phone != null || x.Telegram != null || x.Email != null)
                .WithMessage("Укажите имя, телефон, Telegram или почту.").OverridePropertyName("contacts");
            RuleFor(x => x.Name).MaximumLength(100).WithMessage("Не более 100 символов.");
            RuleFor(x => x.Phone).Matches(@"\A\+[1-9][0-9]{7,14}\z").WithMessage("Введите + и от 8 до 15 цифр.");
            RuleFor(x => x.Telegram).Matches(@"\A@?[a-zA-Z0-9_]{5,32}\z")
                .WithMessage("Введите 5–32 латинских букв, цифр или подчёркиваний.");
            RuleFor(x => x.Email).MaximumLength(254).WithMessage("Не более 254 символов.")
                .Matches(@"\A[^\s@]+@[^\s@]+\z").WithMessage("Введите корректную электронную почту.");
            RuleFor(x => x.Comment).MaximumLength(500).WithMessage("Не более 500 символов.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/{id:guid}/adoption-requests", Handle).AllowAnonymous();

    private static async Task<IResult> Handle(Guid id, Request input, PetsDb db, CancellationToken ct)
    {
        input = input.Normalize();
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        db.AdoptionRequests.Add(new(Guid.NewGuid(), id, input.Name, input.Phone, input.Telegram, input.Email, input.Comment));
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
