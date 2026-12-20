using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Backend.Modules.Pets.Features;

internal static class Adopt
{
    internal sealed record Request(string? Name, string? Phone, string? Comment);

    internal static Dictionary<string, string[]> Validate(Request input)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 100) errors["name"] = ["Введите имя до 100 символов."];
        if (input.Phone is null || !Regex.IsMatch(input.Phone, @"\A\+[1-9][0-9]{7,14}\z"))
            errors["phone"] = ["Введите + и от 8 до 15 цифр."];
        if (input.Comment?.Length > 500) errors["comment"] = ["Не более 500 символов."];
        return errors;
    }

    public static async Task<IResult> Handle(Guid id, Request input, PetsDb db, CancellationToken ct)
    {
        var errors = Validate(input);
        if (errors.Count > 0) return Results.ValidationProblem(errors);
        db.AdoptionRequests.Add(new(Guid.NewGuid(), id, input.Name!.Trim(), input.Phone!, input.Comment));
        try
        {
            await db.SaveChangesAsync(ct);
            return Results.StatusCode(StatusCodes.Status201Created);
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            return Results.NotFound();
        }
    }
}