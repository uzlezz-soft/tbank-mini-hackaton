using System.Security.Claims;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class ListMyAdoptionRequests
{
    internal sealed record Request(string? PetId);
    internal sealed record PetSummary(Guid Id, string Name, string Species, string Photo);
    internal sealed record Response(Guid Id, PetSummary Pet, string? Name, string? Phone,
        string? Telegram, string? Email, string? Comment, DateTime CreatedAt);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.PetId).Must(id => id == null || Guid.TryParse(id, out _))
                .WithMessage("Укажите корректный идентификатор питомца.");
        }
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapGet("/mine", Handle);

    private static async Task<IResult> Handle([AsParameters] Request input, PetsDb db, ClaimsPrincipal user, CancellationToken ct)
    {
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());
        Guid? petId = input.PetId == null ? null : Guid.Parse(input.PetId);
        return Results.Ok(await ForAuthor(db.Pets, user.AccountId(), petId).ToListAsync(ct));
    }

    internal static IQueryable<Response> ForAuthor(IQueryable<Pet> pets, Guid authorId, Guid? petId = null) =>
        from pet in pets
        where pet.AuthorId == authorId && (petId == null || pet.Id == petId)
        from request in pet.Requests
        orderby request.CreatedAt descending, request.Id descending
        select new Response(request.Id, new PetSummary(pet.Id, pet.Name, pet.Species, pet.Photos[0]),
            request.Name, request.Phone, request.Telegram, request.Email, request.Comment, request.CreatedAt);
}
