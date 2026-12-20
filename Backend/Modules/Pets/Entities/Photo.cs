namespace Backend.Modules.Pets;

internal sealed record Photo(Guid Id, string ContentType, byte[] Data);
