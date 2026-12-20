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
        var pet = new PetInput("Барсик", "cat", 0, "Котёнок", ["/seed/barsik.jpg", "https://example.org/cat.jpg"], Guid.NewGuid(), "male");
        Assert.AreEqual(0, new PetInputValidator().Validate(pet).Errors.Count);
    }

    [TestMethod]
    public void Editor_and_catalog_accept_the_same_species()
    {
        var editor = new PetInputValidator();
        var catalog = new ListPets.Validator();
        var pet = new PetInput("Снежок", "rabbit", 12, "Ручной", ["/seed/snow.jpg"], Guid.NewGuid(), "male");
        var query = new ListPets.Request(null, null, null, null, null, null);
        foreach (var species in new[] { "cat", "dog", "rabbit", "rodent", "bird", "reptile", "other" })
        {
            Assert.IsTrue(editor.Validate(pet with { Species = species }).IsValid, species);
            Assert.IsTrue(catalog.Validate(query with { Species = species }).IsValid, species);
        }
        Assert.IsTrue(editor.Validate(pet with { Species = "dragon" }).FieldErrors().ContainsKey("species"));
    }

    [TestMethod]
    public void Rejects_missing_age_and_unsafe_gallery_with_form_field_keys()
    {
        var pet = new PetInput("Бим", "dog", null, "Щенок", ["/ok.jpg", "//host/photo"], Guid.NewGuid(), "male");
        CollectionAssert.AreEquivalent(new[] { "ageMonths", "photos" }, new PetInputValidator().Validate(pet).FieldErrors().Keys.ToArray());
    }

    [TestMethod]
    public void Accepts_limits_and_rejects_invalid_details_by_field()
    {
        var pet = new PetInput("Лада", "dog", 360, "Описание", ["/lada.jpg"], Guid.NewGuid(),
            "female", new string('а', 50), 200m, ["1", "2", "3", "4", new string('б', 30)], [new string('в', 50)]);
        Assert.AreEqual(0, new PetInputValidator().Validate(pet).Errors.Count);
        var invalid = pet with
        {
            Sex = null, Breed = pet.Breed + "а", WeightKg = 0,
            Traits = ["1", "2", "3", "4", "5", "6"], Care = [" "]
        };
        CollectionAssert.AreEquivalent(new[] { "sex", "breed", "weightKg", "traits", "care" },
            new PetInputValidator().Validate(invalid).FieldErrors().Keys.ToArray());
        invalid = pet with { Sex = "other", WeightKg = 200.1m, Traits = [new string('а', 31)], Care = [new string('а', 51)] };
        CollectionAssert.AreEquivalent(new[] { "sex", "weightKg", "traits", "care" }, new PetInputValidator().Validate(invalid).FieldErrors().Keys.ToArray());
    }

    [TestMethod]
    public void Filters_accept_equal_bounds_and_report_bad_ranges_and_unknown_values()
    {
        var validator = new ListPets.Validator();
        var query = new ListPets.Request("dog", "female", null, "0", "0", null);
        Assert.IsTrue(validator.Validate(query).IsValid);
        var invalid = query with { Species = "dragon", Sex = "unknown", MinAgeMonths = "12", MaxAgeMonths = "6" };
        CollectionAssert.AreEquivalent(new[] { "species", "sex", "maxAgeMonths" },
            validator.Validate(invalid).FieldErrors().Keys.ToArray());
        Assert.IsFalse(validator.Validate(query with { MinAgeMonths = "bad" }).IsValid);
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
        Assert.AreEqual("image/jpeg", UploadPhoto.DetectType([255, 216, 255, 224]));
        Assert.AreEqual("image/png", UploadPhoto.DetectType([137, 80, 78, 71, 13, 10, 26, 10]));
        Assert.AreEqual("image/webp", UploadPhoto.DetectType("RIFF1234WEBP"u8));
        Assert.IsNull(UploadPhoto.DetectType("RIFF"u8));
        Assert.IsNull(UploadPhoto.DetectType("RIFF1234WAVE"u8));
        Assert.IsNull(UploadPhoto.DetectType("GIF89a"u8));
    }

    [TestMethod]
    public void Search_splits_words_and_normalizes_case_and_yo()
    {
        CollectionAssert.AreEqual(new[] { "ежик", "кот" }, ListPets.SearchWords("  Ёжик  КОТ ").ToArray());
        Assert.IsFalse(ListPets.SearchWords(null).Any());
    }

    [TestMethod]
    public void Adoption_needs_phone_telegram_or_email_and_ignores_blank_fields()
    {
        var validator = new Adopt.Validator();
        var empty = new Adopt.Request(" ", "", null, " ", "Комментарий").Normalize();
        CollectionAssert.AreEqual(new[] { "contacts" }, validator.Validate(empty).FieldErrors().Keys.ToArray());
        CollectionAssert.AreEqual(new[] { "contacts" }, validator.Validate(empty with { Name = "Иван" }).FieldErrors().Keys.ToArray());
        Assert.IsTrue(validator.Validate(empty with { Phone = "+79991234567" }).IsValid);
        Assert.IsTrue(validator.Validate(empty with { Telegram = "@ivan1" }).IsValid);
        Assert.IsTrue(validator.Validate(empty with { Telegram = "ivan_1" }).IsValid);
        Assert.IsTrue(validator.Validate(empty with { Email = "ivan@example.com" }).IsValid);
    }

    [TestMethod]
    public void Adoption_validates_every_supplied_contact()
    {
        var request = new Adopt.Request(new string('а', 101), "123", "@abcd", "invalid", new string('а', 501));
        CollectionAssert.AreEquivalent(new[] { "name", "phone", "telegram", "email", "comment" },
            new Adopt.Validator().Validate(request).FieldErrors().Keys.ToArray());
    }
}
