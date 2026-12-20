using Backend.Modules.Pets;
using Backend.Modules.Pets.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Pets.Features;

[TestClass]
public class ListMyAdoptionRequestsTests
{
    [TestMethod]
    public void Optional_pet_filter_rejects_malformed_ids_by_field()
    {
        var validator = new ListMyAdoptionRequests.Validator();
        Assert.IsTrue(validator.Validate(new ListMyAdoptionRequests.Request(null)).IsValid);
        Assert.IsTrue(validator.Validate(new ListMyAdoptionRequests.Request(Guid.NewGuid().ToString())).IsValid);
        Assert.IsTrue(validator.Validate(new ListMyAdoptionRequests.Request("bad")).FieldErrors().ContainsKey("petId"));
    }

    [TestMethod]
    public void Pet_filter_never_exposes_other_authors_requests()
    {
        var author = Guid.NewGuid();
        var pet = new Pet { AuthorId = author, Name = "Лада", Species = "dog", Photos = ["/a.jpg"] };
        var another = new Pet { AuthorId = author, Name = "Бим", Species = "dog", Photos = ["/b.jpg"] };
        foreach (var item in new[] { pet, another })
            item.Requests.Add(new(Guid.NewGuid(), item.Id, "Иван", null, null, null, null));
        var pets = new[] { pet, another }.AsQueryable();

        Assert.AreEqual(pet.Id, ListMyAdoptionRequests.ForAuthor(pets, author, pet.Id).Single().Pet.Id);
        Assert.IsFalse(ListMyAdoptionRequests.ForAuthor(pets, Guid.NewGuid(), pet.Id).Any());
        Assert.IsFalse(ListMyAdoptionRequests.ForAuthor(pets, author, Guid.NewGuid()).Any());
    }

    [TestMethod]
    public void Lists_only_own_pets_requests_newest_first_with_cover_and_nullable_contacts()
    {
        var author = Guid.NewGuid();
        var first = new Pet { AuthorId = author, Name = "Бим", Species = "dog", Photos = ["/a.jpg"] };
        var second = new Pet { AuthorId = author, Name = "Лада", Species = "dog", Photos = ["/b.jpg", "/c.jpg"] };
        var other = new Pet { AuthorId = Guid.NewGuid() };
        var seed = new Pet();
        var time = new DateTime(2026, 12, 20, 12, 0, 0, DateTimeKind.Utc);
        foreach (var pet in new[] { first, other, seed })
            pet.Requests.Add(new(Guid.NewGuid(), pet.Id, "Иван", null, null, null, null) { CreatedAt = time });
        second.Requests.Add(new(Guid.NewGuid(), second.Id, null, null, "@volunteer", null, null)
            { CreatedAt = time.AddMinutes(1) });

        var pets = new[] { first, second, other, seed }.AsQueryable();
        var items = ListMyAdoptionRequests.ForAuthor(pets, author).ToList();

        CollectionAssert.AreEqual(new[] { second.Id, first.Id }, items.Select(x => x.Pet.Id).ToArray());
        Assert.AreEqual("/b.jpg", items[0].Pet.Photo);
        Assert.AreEqual("@volunteer", items[0].Telegram);
        Assert.IsNull(items[0].Phone);
        Assert.IsFalse(ListMyAdoptionRequests.ForAuthor(pets, Guid.NewGuid()).Any());
    }
}
