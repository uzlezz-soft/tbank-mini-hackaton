using Microsoft.AspNetCore.Http.Features;

namespace Backend.Modules.Pets.Features;

internal static class Photos
{
    private const int MaxBytes = 5 * 1024 * 1024;

    internal static string? DetectType(ReadOnlySpan<byte> data)
    {
        if (data is [0xff, 0xd8, 0xff, ..]) return "image/jpeg";
        if (data is [137, 80, 78, 71, 13, 10, 26, 10, ..]) return "image/png";
        if (data.Length >= 12 && data.StartsWith("RIFF"u8) && data[8..].StartsWith("WEBP"u8)) return "image/webp";
        return null;
    }

    public static async Task<IResult> Upload(HttpRequest request, PetsDb db, CancellationToken ct)
    {
        var invalid = Results.ValidationProblem(new Dictionary<string, string[]>
        {
            ["file"] = ["Загрузите один файл JPEG, PNG или WebP до 5 МБ."]
        });
        if (!request.HasFormContentType) return invalid;
        IFormCollection form;
        try
        {
            form = await request.ReadFormAsync(new FormOptions { MultipartBodyLengthLimit = MaxBytes }, ct);
        }
        catch (InvalidDataException)
        {
            return invalid;
        }
        if (form.Count != 0 || form.Files.Count != 1 ||
            form.Files["file"] is not { Length: > 0 and <= MaxBytes } file) return invalid;

        var data = new byte[file.Length];
        await using var stream = file.OpenReadStream();
        await stream.ReadExactlyAsync(data, ct);
        if (DetectType(data) is not { } type) return invalid;
        var photo = new Photo(Guid.NewGuid(), type, data);
        db.Photos.Add(photo);
        await db.SaveChangesAsync(ct);
        var url = $"/api/photos/{photo.Id}";
        return Results.Created(url, new { url });
    }

    public static async Task<IResult> Get(Guid id, PetsDb db, CancellationToken ct) =>
        await db.Photos.FindAsync([id], ct) is { } photo
            ? Results.Bytes(photo.Data, photo.ContentType) : Results.NotFound();
}
