using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal static class ListMyAdoptionRequests
{
    internal sealed record PetSummary(Guid Id, string Name, string Species, string Photo);
    internal sealed record Response(Guid Id, PetSummary Pet, string? Name, string? Phone,
        string? Telegram, string? Email, string? Comment, DateTime CreatedAt);

    public static void Map(RouteGroupBuilder group) => group.MapGet("/mine", Handle);

    private static Task<List<Response>> Handle(PetsDb db, ClaimsPrincipal user, CancellationToken ct) =>
        ForAuthor(db.Pets, user.AccountId()).ToListAsync(ct);

    internal static IQueryable<Response> ForAuthor(IQueryable<Pet> pets, Guid authorId) =>
        from pet in pets
        where pet.AuthorId == authorId
        from request in pet.Requests
        orderby request.CreatedAt descending, request.Id descending
        select new Response(request.Id, new PetSummary(pet.Id, pet.Name, pet.Species, pet.Photos[0]),
            request.Name, request.Phone, request.Telegram, request.Email, request.Comment, request.CreatedAt);
}
