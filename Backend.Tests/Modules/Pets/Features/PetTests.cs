using Backend.Modules.Pets;
using Backend.Modules.Pets.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Pets.Features;

[TestClass]
public class PetTests
{
    [TestMethod]
    public void Accepts_newborn_with_local_and_remote_photos()
    {
        var pet = new SavePet.Request("Барсик", "cat", 0, "Котёнок", ["/seed/barsik.jpg", "https://example.org/cat.jpg"], Guid.NewGuid(), "male");
        Assert.AreEqual(0, SavePet.Validate(pet).Count);
    }

    [TestMethod]
    public void Rejects_missing_age_and_unsafe_gallery_with_form_field_keys()
    {
        var pet = new SavePet.Request("Бим", "dog", null, "Щенок", ["/ok.jpg", "//host/photo"], Guid.NewGuid(), "male");
        CollectionAssert.AreEquivalent(new[] { "ageMonths", "photos" }, SavePet.Validate(pet).Keys.ToArray());
    }

    [TestMethod]
    public void Accepts_limits_and_rejects_invalid_details_by_field()
    {
        var pet = new SavePet.Request("Лада", "dog", 360, "Описание", ["/lada.jpg"], Guid.NewGuid(),
            "female", new string('а', 50), 200m, ["1", "2", "3", "4", new string('б', 30)], [new string('в', 50)]);
        Assert.AreEqual(0, SavePet.Validate(pet).Count);
        var invalid = pet with
        {
            Sex = null, Breed = pet.Breed + "а", WeightKg = 0,
            Traits = ["1", "2", "3", "4", "5", "6"], Care = [" "]
        };
        CollectionAssert.AreEquivalent(new[] { "sex", "breed", "weightKg", "traits", "care" },
            SavePet.Validate(invalid).Keys.ToArray());
        invalid = pet with { Sex = "other", WeightKg = 200.1m, Traits = [new string('а', 31)], Care = [new string('а', 51)] };
        CollectionAssert.AreEquivalent(new[] { "sex", "weightKg", "traits", "care" }, SavePet.Validate(invalid).Keys.ToArray());
    }

    [TestMethod]
    public void Only_author_can_change_a_pet_and_seed_has_no_author()
    {
        var author = Guid.NewGuid();
        var pet = new Pet { AuthorId = author };
        Assert.IsTrue(pet.CanEdit(author));
        Assert.IsFalse(pet.CanEdit(Guid.NewGuid()));
        Assert.IsFalse(new Pet().CanEdit(author));
    }

    [TestMethod]
    public void Detects_supported_photo_signatures_and_rejects_other_data()
    {
        Assert.AreEqual("image/jpeg", Photos.DetectType([255, 216, 255, 224]));
        Assert.AreEqual("image/png", Photos.DetectType([137, 80, 78, 71, 13, 10, 26, 10]));
        Assert.AreEqual("image/webp", Photos.DetectType("RIFF1234WEBP"u8));
        Assert.IsNull(Photos.DetectType("RIFF"u8));
        Assert.IsNull(Photos.DetectType("RIFF1234WAVE"u8));
        Assert.IsNull(Photos.DetectType("GIF89a"u8));
    }

    [TestMethod]
    public void Adoption_needs_a_contact_number_but_not_a_comment()
    {
        var request = new Adopt.Request("Иван", "+79991234567", null);
        Assert.AreEqual(0, Adopt.Validate(request).Count);
        Assert.IsTrue(Adopt.Validate(request with { Phone = "123" }).ContainsKey("phone"));
    }
}
