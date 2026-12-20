using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class Admin
{
    internal sealed record PasswordRequest(string? Password);

    public static void Map(WebApplication app)
    {
        var admin = app.MapGroup("/api/admin/accounts").WithTags("Admin").AllowAnonymous()
            .RequireRateLimiting("credentials").AddEndpointFilter(async (context, next) =>
            {
                var expected = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>()["Admin:Password"];
                var given = context.HttpContext.Request.Headers["X-Admin-Password"].ToString();
                return string.IsNullOrEmpty(expected) || !CryptographicOperations.FixedTimeEquals(
                    Encoding.UTF8.GetBytes(given), Encoding.UTF8.GetBytes(expected))
                    ? Results.Unauthorized()
                    : await next(context);
            });
        admin.MapGet("", List);
        admin.MapPut("/{id:guid}/password", SetPassword);
        admin.MapDelete("/{id:guid}", Delete);
    }

    private static async Task<IResult> List(AccountsDb db, CancellationToken ct) =>
        Results.Ok(await db.Accounts.OrderBy(a => a.Email)
            .Select(a => new { a.Id, a.Email, a.Name, a.PhoneNumber })
            .ToListAsync(ct));

    private static async Task<IResult> SetPassword(Guid id, PasswordRequest input, AccountsDb db,
        IPasswordHasher<Account> hasher, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(input.Password) || input.Password.Length is < 12 or > 128)
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["password"] = ["Пароль должен содержать от 12 до 128 символов."]
            });
        var account = await db.Accounts.SingleOrDefaultAsync(a => a.Id == id, ct);
        if (account is null) return Results.NotFound();
        account.PasswordHash = hasher.HashPassword(account, input.Password);
        await db.SaveChangesAsync(ct);
        await db.Sessions.Where(s => s.AccountId == id).ExecuteDeleteAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> Delete(Guid id, AccountsDb db, CancellationToken ct)
    {
        await db.Sessions.Where(s => s.AccountId == id).ExecuteDeleteAsync(ct);
        return await db.Accounts.Where(a => a.Id == id).ExecuteDeleteAsync(ct) == 0
            ? Results.NotFound()
            : Results.NoContent();
    }
}
