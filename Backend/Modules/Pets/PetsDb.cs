using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Pets;

internal sealed class PetsDb(DbContextOptions<PetsDb> options) : DbContext(options)
{
    public DbSet<Shelter> Shelters => Set<Shelter>();
    public DbSet<Photo> Photos => Set<Photo>();
    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<AdoptionRequest> AdoptionRequests => Set<AdoptionRequest>();
    public DbSet<TelegramSubscription> TelegramSubscriptions => Set<TelegramSubscription>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.HasDefaultSchema("pets");
        model.Entity<TelegramSubscription>().Property(s => s.Id).ValueGeneratedNever();
        model.Entity<Pet>().HasMany(p => p.Requests).WithOne().HasForeignKey(r => r.PetId);
        model.Entity<AdoptionRequest>().Property(r => r.CreatedAt).HasDefaultValueSql("now()");
        var moscow = new Shelter(Guid.Parse("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "Приют «Верный друг»", "Москва");
        var kazan = new Shelter(Guid.Parse("35b12234-76c7-4341-be91-c1468d971c92"), "Приют «Тёплый дом»", "Казань");
        model.Entity<Shelter>().HasData(moscow, kazan);
        model.Entity<Pet>().HasData(
            Demo(1, "Барсик", "cat", 18, "Ласковый, приучен к лотку. Любит спать на подоконнике.", moscow, "barsik",
                "male", "Домашний кот", 4.5m, ["Спокойный", "Любопытный"], ["Привит", "Кастрирован", "Знает лоток"]),
            Demo(2, "Лада", "dog", 36, "Спокойная, хорошо ходит на поводке.", kazan, "lada",
                "female", "Метис", 18m, ["Спокойная"], ["Привита", "Стерилизована"]),
            Demo(3, "Рыжуля", "cat", 6, "Игривая кошечка, дружит с другими кошками.", kazan, "ryzhik",
                "female", "Домашняя кошка", 2.3m, ["Игривая", "Общительная"], ["Знает лоток"]),
            Demo(4, "Бим", "dog", 10, "Обожает прогулки и игры с мячом.", moscow, "bim",
                "male", "Метис", 12m, ["Активный"], ["Привит", "Нужны долгие прогулки"]),
            Demo(5, "Снежок", "rabbit", 12, "Ручной кролик, любит свежую зелень.", moscow, "snow",
                "male", "Декоративный кролик", 1.6m, ["Ручной"], ["Нужно свежее сено"]));
    }

    private static Pet Demo(int day, string name, string species, int age, string text, Shelter shelter, string photo,
        string sex, string breed, decimal weight, string[] traits, string[] care) => new()
    {
        Id = new Guid(day, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1), Name = name, Species = species,
        Sex = sex, Breed = breed, WeightKg = weight, Traits = traits, Care = care,
        AgeMonths = age, Description = text, ShelterId = shelter.Id, Photos = [$"/seed/{photo}.jpg"],
        CreatedAt = new DateTime(2026, 12, day, 10, 0, 0, DateTimeKind.Utc)
    };
}
