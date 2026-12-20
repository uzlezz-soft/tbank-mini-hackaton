using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Login
{
    internal sealed record Request(string? Email, string? Password);

    public static async Task<IResult> Handle(Request request, AccountsDb db, IPasswordHasher<Account> hasher,
        Tokens tokens, CancellationToken ct)
    {
        var email = request.Email?.Trim().ToLowerInvariant();
        if (email is not { Length: > 0 and <= 254 } || request.Password is not { Length: >= 12 and <= 128 })
            return Results.Unauthorized();
        var account = await db.Accounts.SingleOrDefaultAsync(a => a.Email == email, ct);
        if (account is null) return Results.Unauthorized();
        var result = hasher.VerifyHashedPassword(account, account.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed) return Results.Unauthorized();
        if (result == PasswordVerificationResult.SuccessRehashNeeded)
            account.PasswordHash = hasher.HashPassword(account, request.Password);

        var pair = tokens.Start(account.Id);
        await db.SaveChangesAsync(ct);
        return Results.Ok(pair);
    }
}