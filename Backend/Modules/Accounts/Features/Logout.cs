using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Logout
{
    public static async Task<IResult> Handle(ClaimsPrincipal user, AccountsDb db, CancellationToken ct)
    {
        var sessionId = Guid.Parse(user.FindFirstValue("sid")!);
        await db.Sessions.Where(s => s.Id == sessionId).ExecuteDeleteAsync(ct);
        return Results.NoContent();
    }
}