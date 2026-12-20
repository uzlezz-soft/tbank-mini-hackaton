using System.Security.Claims;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts.Features;

internal static class ChangePassword
{
    internal sealed record Request(string? CurrentPassword, string? NewPassword);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.CurrentPassword).NotEmpty().WithMessage("Введите текущий пароль.");
            RuleFor(x => x.NewPassword).Must(p => !string.IsNullOrWhiteSpace(p) && p.Length is >= 12 and <= 128)
                .WithMessage("Пароль должен содержать от 12 до 128 символов.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/password", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(Request input, ClaimsPrincipal user, AccountsDb db,
        IPasswordHasher<Account> hasher, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        var id = Guid.Parse(user.FindFirstValue("sub")!);
        var sessionId = Guid.Parse(user.FindFirstValue("sid")!);
        var account = await db.Accounts.SingleAsync(a => a.Id == id, ct);
        if (hasher.VerifyHashedPassword(account, account.PasswordHash, input.CurrentPassword!) == PasswordVerificationResult.Failed)
            return Results.ValidationProblem(new Dictionary<string, string[]> { ["currentPassword"] = ["Неверный текущий пароль."] });

        account.PasswordHash = hasher.HashPassword(account, input.NewPassword!);
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await db.SaveChangesAsync(ct);
        await db.Sessions.Where(s => s.AccountId == id && s.Id != sessionId).ExecuteDeleteAsync(ct);
        await transaction.CommitAsync(ct);
        return Results.NoContent();
    }
}
