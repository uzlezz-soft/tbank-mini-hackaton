using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Profile
{
    internal sealed record Response(Guid Id, string Email, string PhoneNumber, string Name);

    public static void Map(RouteGroupBuilder group) => group.MapGet("/me", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(ClaimsPrincipal user, AccountsDb db, CancellationToken ct)
    {
        var id = Guid.Parse(user.FindFirstValue("sub")!);
        var profile = await db.Accounts.Where(a => a.Id == id)
            .Select(a => new Response(a.Id, a.Email, a.PhoneNumber, a.Name)).SingleOrDefaultAsync(ct);
        return profile is null ? Results.Unauthorized() : Results.Ok(profile);
    }
}
