using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Accounts.Features;

internal static class Register
{
    internal sealed record Request(string? Email, string? PhoneNumber, string? Name, string? Password)
        : ProfileInput(Email, PhoneNumber, Name);

    internal sealed class Validator : ProfileValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Password).Must(p => !string.IsNullOrWhiteSpace(p) && p.Length is >= 12 and <= 128)
                .WithMessage("Пароль должен содержать от 12 до 128 символов.");
        }
    }

    internal static Account CreateAccount(Request request) => new()
    {
        Email = request.NormalizedEmail,
        PhoneNumber = request.NormalizedPhone,
        Name = request.NormalizedName
    };

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/register", Handle);

    private static async Task<IResult> Handle(Request request, AccountsDb db, IPasswordHasher<Account> hasher,
        Tokens tokens, CancellationToken ct)
    {
        var validation = Rules.Validate(request);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        var account = CreateAccount(request);
        account.PasswordHash = hasher.HashPassword(account, request.Password!);
        db.Accounts.Add(account);
        var pair = tokens.Start(account.Id);
        try
        {
            await db.SaveChangesAsync(ct);
            return Results.Ok(pair);
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "IX_Accounts_Email" })
        {
            return Results.Conflict("Email is already registered.");
        }
    }
}
