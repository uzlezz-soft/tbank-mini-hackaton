using System.Net;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets.Features;

internal sealed class TelegramBot(IServiceScopeFactory scopes, IConfiguration config,
    TimeProvider clock, ILogger<TelegramBot> logger) : BackgroundService
{
    private sealed record Chat(long Id, string Type);
    private sealed record Message(Chat Chat, string? Text);
    private sealed record Update([property: JsonPropertyName("update_id")] long Id, Message? Message);
    private sealed record Updates(Update[] Result);
    internal sealed record Card(Guid Id, string Name, string City, DateTime CreatedAt);

    internal static string Command(string? text) => text?.Split(' ', '@')[0] switch
    {
        "/start" => "/start",
        "/stop" => "/stop",
        "/pets" => "/pets",
        _ => "/help"
    };

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var api = new HttpClient
        {
            BaseAddress = new Uri($"https://api.telegram.org/bot{config["TELEGRAM_BOT_TOKEN"]}/"),
            Timeout = TimeSpan.FromSeconds(20)
        };
        long offset = 0;
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var updates = await api.GetFromJsonAsync<Updates>($"getUpdates?timeout=5&offset={offset}", ct);
                await using var scope = scopes.CreateAsyncScope();
                var db = scope.ServiceProvider.GetRequiredService<PetsDb>();
                foreach (var update in updates!.Result)
                {
                    if (update.Message is { Chat.Type: "private" } message)
                        await Reply(db, api, message.Chat.Id, Command(message.Text), ct);
                    offset = update.Id + 1;
                }
                await Notify(db, api, ct);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested) { break; }
            catch (Exception e)
            {
                logger.LogWarning("Telegram polling failed ({Error}, {Status})", e.GetType().Name,
                    (e as HttpRequestException)?.StatusCode);
                await Task.Delay(TimeSpan.FromSeconds(5), ct);
            }
        }
    }

    private static Task<Card[]> Cards(IQueryable<Pet> pets, CancellationToken ct) =>
        pets.Take(5).Select(p => new Card(p.Id, p.Name, p.Shelter.City, p.CreatedAt)).ToArrayAsync(ct);

    private async Task Reply(PetsDb db, HttpClient api, long chat, string command, CancellationToken ct)
    {
        if (command == "/stop")
        {
            await db.TelegramSubscriptions.Where(s => s.Id == chat).ExecuteDeleteAsync(ct);
            await Send(api, chat, "Уведомления выключены. Вернуться — /start.", [], ct);
            return;
        }
        if (command == "/start" && !await db.TelegramSubscriptions.AnyAsync(s => s.Id == chat, ct))
        {
            db.TelegramSubscriptions.Add(new() { Id = chat, LastSeen = clock.GetUtcNow().UtcDateTime });
            await db.SaveChangesAsync(ct);
        }
        var cards = await Cards(db.Pets.OrderByDescending(p => p.CreatedAt), ct);
        var intro = command == "/start" ? "🐾 Дай Лапу! Вы подписались на новых питомцев.\n\n" : "";
        var text = cards.Length == 0 ? "Пока нет питомцев." :
            "Выберите питомца и нажмите «Забрать домой» в карточке, чтобы оставить заявку.";
        await Send(api, chat, intro + text + "\n\n/pets — последние питомцы\n/start — подписаться\n/stop — отписаться", cards, ct);
    }

    private static async Task Notify(PetsDb db, HttpClient api, CancellationToken ct)
    {
        var subscribers = await db.TelegramSubscriptions
            .Where(s => db.Pets.Any(p => p.CreatedAt > s.LastSeen)).ToListAsync(ct);
        foreach (var subscriber in subscribers)
        {
            var cards = await Cards(db.Pets.Where(p => p.CreatedAt > subscriber.LastSeen)
                .OrderBy(p => p.CreatedAt), ct);
            if (cards.Length == 0) continue;
            if (await Send(api, subscriber.Id, "🐾 Новые питомцы ищут дом! Откройте карточку, чтобы оставить заявку.", cards, ct))
                subscriber.LastSeen = cards[^1].CreatedAt;
            else
                db.TelegramSubscriptions.Remove(subscriber);
            await db.SaveChangesAsync(ct);
        }
    }

    internal static object Buttons(Card[] cards) => new
    {
        inline_keyboard = cards.Select(p => new[] { new { text = $"{p.Name} · {p.City}", url = $"https://uzlezz.net/pets/{p.Id}" } })
            .Append([new { text = "Все питомцы", url = "https://uzlezz.net/search" }])
    };

    private static async Task<bool> Send(HttpClient api, long chat, string text, Card[] cards, CancellationToken ct)
    {
        using var response = await api.PostAsJsonAsync("sendMessage",
            new { chat_id = chat, text, reply_markup = Buttons(cards) }, ct);
        if (response.StatusCode == HttpStatusCode.Forbidden) return false;
        response.EnsureSuccessStatusCode();
        return true;
    }
}
