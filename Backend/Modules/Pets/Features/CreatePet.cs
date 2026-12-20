using System.Security.Claims;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class CreatePet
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

    public static void Map(RouteGroupBuilder group) => group.MapPost("", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(ClaimsPrincipal user, PetInput input,
        PetsDb db, TimeProvider clock, CancellationToken ct)
    {
        var validation = await new Validator(db).ValidateAsync(input, ct);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        var pet = new Pet
        {
            AuthorId = user.AccountId(),
            CreatedAt = clock.GetUtcNow().UtcDateTime,
            ShelterId = await db.Shelters.OrderBy(s => s.Name).Select(s => s.Id).FirstAsync(ct),
        };
        input.ApplyTo(pet);
        db.Pets.Add(pet);
        await db.SaveChangesAsync(ct);
        var response = await db.Pets.Where(p => p.Id == pet.Id).Select(PetResponse.Projection).SingleAsync(ct);
        return Results.Created($"/api/pets/{pet.Id}", response);
    }
}
