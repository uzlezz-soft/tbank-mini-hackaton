using Backend.Modules.Pets.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Pets.Features;

[TestClass]
public class PetTests
{
    [TestMethod]
    public void Accepts_newborn_with_local_and_remote_photos()
    {
        var pet = new SavePet.Request("Барсик", "cat", 0, "Котёнок", ["/seed/barsik.jpg", "https://example.org/cat.jpg"], Guid.NewGuid());
        Assert.AreEqual(0, SavePet.Validate(pet).Count);
    }

    [TestMethod]
    public void Rejects_missing_age_and_unsafe_gallery_with_form_field_keys()
    {
        var pet = new SavePet.Request("Бим", "dog", null, "Щенок", ["/ok.jpg", "//host/photo"], Guid.NewGuid());
        CollectionAssert.AreEquivalent(new[] { "ageMonths", "photos" }, SavePet.Validate(pet).Keys.ToArray());
    }

    [TestMethod]
    public void Adoption_needs_a_contact_number_but_not_a_comment()
    {
        var request = new Adopt.Request("Иван", "+79991234567", null);
        Assert.AreEqual(0, Adopt.Validate(request).Count);
        Assert.IsTrue(Adopt.Validate(request with { Phone = "123" }).ContainsKey("phone"));
    }
}