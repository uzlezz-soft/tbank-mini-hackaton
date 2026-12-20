using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Refresh
{
    internal sealed record Request(string? RefreshToken);

    public static async Task<IResult> Handle(Request request, AccountsDb db, JwtSettings settings,
        TimeProvider clock, CancellationToken ct)
    {
        if (request.RefreshToken is not { Length: 43 }) return Results.Unauthorized();
        var hash = Tokens.Hash(request.RefreshToken);
        var session = await db.Sessions.SingleOrDefaultAsync(s => s.RefreshHash == hash, ct);
        var now = clock.GetUtcNow();
        if (session is null || session.ExpiresAt <= now) return Results.Unauthorized();

        var pair = Tokens.Issue(session, settings, now);
        try
        {
            await db.SaveChangesAsync(ct);
            return Results.Ok(pair);
        }
        catch (DbUpdateConcurrencyException)
        {
            // Another request already rotated the hash or deleted the session.
            return Results.Unauthorized();
        }
    }
}