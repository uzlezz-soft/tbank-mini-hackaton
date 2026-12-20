using FluentValidation;
using Microsoft.AspNetCore.Http.Features;

namespace Backend.Modules.Pets.Features;

internal static class UploadPhoto
{
    private const int MaxBytes = 5 * 1024 * 1024;

    internal sealed record Request(byte[]? File)
    {
        public string? ContentType => DetectType(File);
    }

    internal sealed record Response(string Url);

    internal sealed class Validator : AbstractValidator<Request>
    {
        public Validator()
        {
            RuleFor(x => x.File).Must((input, file) => file is { Length: > 0 and <= MaxBytes } && input.ContentType != null)
                .WithMessage("Загрузите один файл JPEG, PNG или WebP до 5 МБ.");
        }
    }

    internal static string? DetectType(ReadOnlySpan<byte> data)
    {
        if (data is [0xff, 0xd8, 0xff, ..]) return "image/jpeg";
        if (data is [137, 80, 78, 71, 13, 10, 26, 10, ..]) return "image/png";
        if (data.Length >= 12 && data.StartsWith("RIFF"u8) && data[8..].StartsWith("WEBP"u8)) return "image/webp";
        return null;
    }

    private static readonly Validator Rules = new();

    public static void Map(RouteGroupBuilder group) => group.MapPost("/photos", Handle).RequireAuthorization();

    private static async Task<IResult> Handle(HttpRequest request, PetsDb db, CancellationToken ct)
    {
        var input = new Request(await ReadFile(request, ct));
        var validation = Rules.Validate(input);
        if (!validation.IsValid) return Results.ValidationProblem(validation.FieldErrors());

        var photo = new Photo(Guid.NewGuid(), input.ContentType!, input.File!);
        db.Photos.Add(photo);
        await db.SaveChangesAsync(ct);
        var url = $"/api/photos/{photo.Id}";
        return Results.Created(url, new Response(url));
    }

    private static async Task<byte[]?> ReadFile(HttpRequest request, CancellationToken ct)
    {
        if (!request.HasFormContentType) return null;
        try
        {
            var form = await request.ReadFormAsync(new FormOptions { MultipartBodyLengthLimit = MaxBytes }, ct);
            if (form.Count != 0 || form.Files.Count != 1 || form.Files["file"] is not { } file) return null;
            var data = new byte[file.Length];
            await using var stream = file.OpenReadStream();
            await stream.ReadExactlyAsync(data, ct);
            return data;
        }
        catch (InvalidDataException)
        {
            return null;
        }
    }
}
