using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Login
{
    internal sealed record Request(string? Email, string? Password);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.Email).Must(email => email?.Trim() is { Length: > 0 and <= 254 });
            RuleFor(x => x.Password).NotNull().Length(12, 128);
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/login", Handle);

    private static async Task<IResult> Handle(Request request, AccountsDb db, IPasswordHasher<Account> hasher,
        Tokens tokens, CancellationToken ct)
    {
        if (!Rules.Validate(request).IsValid) return Results.Unauthorized();
        var email = request.Email!.Trim().ToLowerInvariant();
        var account = await db.Accounts.SingleOrDefaultAsync(a => a.Email == email, ct);
        if (account is null) return Results.Unauthorized();
        var result = hasher.VerifyHashedPassword(account, account.PasswordHash, request.Password!);
        if (result == PasswordVerificationResult.Failed) return Results.Unauthorized();
        if (result == PasswordVerificationResult.SuccessRehashNeeded)
            account.PasswordHash = hasher.HashPassword(account, request.Password!);

        var pair = tokens.Start(account.Id);
        await db.SaveChangesAsync(ct);
        return Results.Ok(pair);
    }
}
