using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets;

internal sealed record Shelter(Guid Id, string Name, string City);

internal sealed class Pet
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string Name { get; set; } = null!;
    public string Species { get; set; } = null!;
    public int AgeMonths { get; set; }
    public string Description { get; set; } = null!;
    public string[] Photos { get; set; } = [];
    public Guid ShelterId { get; set; }
    public Shelter Shelter { get; set; } = null!;
    public List<AdoptionRequest> Requests { get; } = [];
    public DateTime CreatedAt { get; init; }
}

internal sealed record AdoptionRequest(Guid Id, Guid PetId, string Name, string Phone, string? Comment);

internal sealed class PetsDb(DbContextOptions<PetsDb> options) : DbContext(options)
{
    public DbSet<Shelter> Shelters => Set<Shelter>();
    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<AdoptionRequest> AdoptionRequests => Set<AdoptionRequest>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("pets");
        model.Entity<Pet>().HasMany(p => p.Requests).WithOne().HasForeignKey(r => r.PetId);
        var moscow = new Shelter(Guid.Parse("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "Приют «Верный друг»", "Москва");
        var kazan = new Shelter(Guid.Parse("35b12234-76c7-4341-be91-c1468d971c92"), "Приют «Тёплый дом»", "Казань");
        model.Entity<Shelter>().HasData(moscow, kazan);
        model.Entity<Pet>().HasData(
            Demo(1, "Барсик", "cat", 18, "Ласковый, приучен к лотку. Любит спать на подоконнике.", moscow, "barsik"),
            Demo(2, "Лада", "dog", 36, "Спокойная, хорошо ходит на поводке.", kazan, "lada"),
            Demo(3, "Рыжик", "cat", 6, "Игривый котёнок, дружит с другими кошками.", kazan, "ryzhik"),
            Demo(4, "Бим", "dog", 10, "Обожает прогулки и игры с мячом.", moscow, "bim"),
            Demo(5, "Снежок", "other", 12, "Ручной кролик, любит свежую зелень.", moscow, "snow"));
    }

    private static Pet Demo(int day, string name, string species, int age, string text, Shelter shelter, string photo) => new()
    {
        Id = new Guid(day, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1), Name = name, Species = species,
        AgeMonths = age, Description = text, ShelterId = shelter.Id, Photos = [$"/seed/{photo}.jpg"],
        CreatedAt = new DateTime(2026, 12, day, 10, 0, 0, DateTimeKind.Utc)
    };
}