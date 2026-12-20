using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Accounts.Features;

internal static class Register
{
    internal sealed record Request(string? Email, string? PhoneNumber, string? Name, string? Password);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Email).Must(email => email?.Trim() is { Length: <= 254 } value &&
                new EmailAddressAttribute().IsValid(value) && !value.Any(c => char.IsControl(c) || char.IsWhiteSpace(c)))
                .WithMessage("Введите корректную электронную почту.");
            RuleFor(x => x.PhoneNumber).Must(phone => phone != null && Regex.IsMatch(phone.Trim(), @"\A\+[1-9][0-9]{7,14}\z"))
                .WithMessage("Введите + и от 8 до 15 цифр.");
            RuleFor(x => x.Name).Must(name => name?.Trim() is { Length: <= 150 } value &&
                Regex.IsMatch(value, @"\A\p{L}+(?:[-'’]\p{L}+)* +\p{L}+(?:[-'’]\p{L}+)*\z"))
                .WithMessage("Введите фамилию и имя до 150 символов.");
            RuleFor(x => x.Password).Must(p => !string.IsNullOrWhiteSpace(p) && p.Length is >= 12 and <= 128)
                .WithMessage("Пароль должен содержать от 12 до 128 символов.");
        }
    }

    internal static Account CreateAccount(Request request) => new()
    {
        Email = request.Email!.Trim().ToLowerInvariant(),
        PhoneNumber = request.PhoneNumber!.Trim(),
        Name = Regex.Replace(request.Name!.Trim(), " +", " ")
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
