namespace Backend.Modules.Pets;

internal sealed class TelegramSubscription
{
    public long Id { get; init; }
    public DateTime LastSeen { get; set; }
}
