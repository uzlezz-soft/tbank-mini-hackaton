using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Accounts.Features;

internal static class UpdateProfile
{
    internal sealed class Validator : ProfileValidator<ProfileInput>;

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPut("/me", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(ProfileInput input, ClaimsPrincipal user, AccountsDb db, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        var id = Guid.Parse(user.FindFirstValue("sub")!);
        var account = await db.Accounts.SingleAsync(a => a.Id == id, ct);
        account.Email = input.NormalizedEmail;
        account.Name = input.NormalizedName;
        account.PhoneNumber = input.NormalizedPhone;
        try
        {
            await db.SaveChangesAsync(ct);
            return Results.Ok(new Profile.Response(id, account.Email, account.PhoneNumber, account.Name));
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "IX_Accounts_Email" })
        {
            return Results.Conflict("Email is already registered.");
        }
    }
}
