using System.Text.Json;
using Backend.Modules.Pets.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Pets.Features;

[TestClass]
public class TelegramBotTests
{
    [TestMethod]
    public void Only_explicit_commands_change_subscriptions()
    {
        Assert.AreEqual("/start", TelegramBot.Command("/start welcome"));
        Assert.AreEqual("/stop", TelegramBot.Command("/stop"));
        Assert.AreEqual("/pets", TelegramBot.Command("/pets"));
        Assert.AreEqual("/help", TelegramBot.Command(null));
        Assert.AreEqual("/help", TelegramBot.Command("/starter"));
    }

    [TestMethod]
    public void Keyboard_links_to_pet_then_catalog_even_if_name_contains_a_url()
    {
        var id = Guid.NewGuid();
        var keyboard = JsonSerializer.SerializeToElement(TelegramBot.Buttons(
            [new(id, "https://example.org", "Москва", default)])).GetProperty("inline_keyboard");
        Assert.AreEqual($"https://uzlezz.net/pets/{id}", keyboard[0][0].GetProperty("url").GetString());
        Assert.AreEqual("https://uzlezz.net/search", keyboard[1][0].GetProperty("url").GetString());
    }
}
