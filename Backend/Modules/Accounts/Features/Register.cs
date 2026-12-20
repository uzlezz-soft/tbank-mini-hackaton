using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Accounts.Features;

internal static class Register
{
    internal sealed record Request(string? Email, string? PhoneNumber, string? Name, string? Password);

    internal static Account? Validate(Request request)
    {
        var email = request.Email?.Trim().ToLowerInvariant();
        var phone = request.PhoneNumber?.Trim();
        var name = request.Name?.Trim();
        if (email is not { Length: <= 254 } || !new EmailAddressAttribute().IsValid(email) ||
            email.Any(c => char.IsWhiteSpace(c) || char.IsControl(c)) ||
            phone is null || !Regex.IsMatch(phone, @"\A\+[1-9][0-9]{7,14}\z") ||
            name is not { Length: <= 150 } ||
            !Regex.IsMatch(name, @"\A\p{L}+(?:[-'’]\p{L}+)* +\p{L}+(?:[-'’]\p{L}+)*\z") ||
            string.IsNullOrWhiteSpace(request.Password) || request.Password.Length is < 12 or > 128)
            return null;

        return new Account { Email = email, PhoneNumber = phone, Name = Regex.Replace(name, " +", " ") };
    }

    public static async Task<IResult> Handle(Request request, AccountsDb db, IPasswordHasher<Account> hasher,
        Tokens tokens, CancellationToken ct)
    {
        var account = Validate(request);
        if (account is null)
            return Results.BadRequest("Provide email, phoneNumber (+ and 8-15 digits), name (Фамилия Имя) and password (12-128 characters).");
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