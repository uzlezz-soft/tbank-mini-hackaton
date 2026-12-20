using System.Security.Claims;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class UpdatePet
{
    internal sealed class Validator : AbstractValidator<PetInput>
    {
        public Validator(PetsDb db)
        {
            Include(new PetInputValidator());
            RuleFor(x => x.ShelterId).MustAsync(async (id, ct) => id is null || await db.Shelters.AnyAsync(s => s.Id == id, ct))
                .WithMessage("Выберите существующий приют.");
        }
    }

    public static void Map(RouteGroupBuilder group) => group.MapPut("/{id:guid}", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(Guid id, ClaimsPrincipal user, PetInput input,
        PetsDb db, CancellationToken ct)
    {
        var pet = await db.Pets.FindAsync([id], ct);
        if (pet is null) return Results.NotFound();
        if (!pet.CanEdit(user.AccountId())) return Results.Forbid();
        var validation = await new Validator(db).ValidateAsync(input, ct);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        input.ApplyTo(pet);
        await db.SaveChangesAsync(ct);
        var response = await db.Pets.Where(p => p.Id == pet.Id).Select(PetResponse.Projection).SingleAsync(ct);
        return Results.Ok(response);
    }
}
