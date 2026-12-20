namespace Backend.Modules.Pets;

internal sealed class Pet
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string Name { get; set; } = null!;
    public string Species { get; set; } = null!;
    public Guid? AuthorId { get; init; }
    public bool CanEdit(Guid accountId) => AuthorId == accountId;
    public string Sex { get; set; } = null!;
    public string? Breed { get; set; }
    public decimal? WeightKg { get; set; }
    public string[] Traits { get; set; } = [];
    public string[] Care { get; set; } = [];
    public int AgeMonths { get; set; }
    public string Description { get; set; } = null!;
    public string[] Photos { get; set; } = [];
    public Guid ShelterId { get; set; }
    public Shelter Shelter { get; set; } = null!;
    public List<AdoptionRequest> Requests { get; } = [];
    public DateTime CreatedAt { get; init; }
}
