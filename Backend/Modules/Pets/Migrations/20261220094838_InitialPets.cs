using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Backend.Modules.Pets.Migrations
{
    /// <inheritdoc />
    public partial class InitialPets : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "pets");

            migrationBuilder.CreateTable(
                name: "Shelters",
                schema: "pets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    City = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Shelters", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Pets",
                schema: "pets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Species = table.Column<string>(type: "text", nullable: false),
                    AgeMonths = table.Column<int>(type: "integer", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    Photos = table.Column<string[]>(type: "text[]", nullable: false),
                    ShelterId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Pets_Shelters_ShelterId",
                        column: x => x.ShelterId,
                        principalSchema: "pets",
                        principalTable: "Shelters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AdoptionRequests",
                schema: "pets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PetId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Phone = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AdoptionRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AdoptionRequests_Pets_PetId",
                        column: x => x.PetId,
                        principalSchema: "pets",
                        principalTable: "Pets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                schema: "pets",
                table: "Shelters",
                columns: new[] { "Id", "City", "Name" },
                values: new object[,]
                {
                    { new Guid("35b12234-76c7-4341-be91-c1468d971c92"), "Казань", "Приют «Тёплый дом»" },
                    { new Guid("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "Москва", "Приют «Верный друг»" }
                });

            migrationBuilder.InsertData(
                schema: "pets",
                table: "Pets",
                columns: new[] { "Id", "AgeMonths", "CreatedAt", "Description", "Name", "Photos", "ShelterId", "Species" },
                values: new object[,]
                {
                    { new Guid("00000001-0000-0000-0000-000000000001"), 18, new DateTime(2026, 12, 1, 10, 0, 0, 0, DateTimeKind.Utc), "Ласковый, приучен к лотку. Любит спать на подоконнике.", "Барсик", new[] { "/seed/barsik.jpg" }, new Guid("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "cat" },
                    { new Guid("00000002-0000-0000-0000-000000000001"), 36, new DateTime(2026, 12, 2, 10, 0, 0, 0, DateTimeKind.Utc), "Спокойная, хорошо ходит на поводке.", "Лада", new[] { "/seed/lada.jpg" }, new Guid("35b12234-76c7-4341-be91-c1468d971c92"), "dog" },
                    { new Guid("00000003-0000-0000-0000-000000000001"), 6, new DateTime(2026, 12, 3, 10, 0, 0, 0, DateTimeKind.Utc), "Игривый котёнок, дружит с другими кошками.", "Рыжик", new[] { "/seed/ryzhik.jpg" }, new Guid("35b12234-76c7-4341-be91-c1468d971c92"), "cat" },
                    { new Guid("00000004-0000-0000-0000-000000000001"), 10, new DateTime(2026, 12, 4, 10, 0, 0, 0, DateTimeKind.Utc), "Обожает прогулки и игры с мячом.", "Бим", new[] { "/seed/bim.jpg" }, new Guid("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "dog" },
                    { new Guid("00000005-0000-0000-0000-000000000001"), 12, new DateTime(2026, 12, 5, 10, 0, 0, 0, DateTimeKind.Utc), "Ручной кролик, любит свежую зелень.", "Снежок", new[] { "/seed/snow.jpg" }, new Guid("bc805aa6-41bc-42b6-b150-303a70ec3cc4"), "other" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AdoptionRequests_PetId",
                schema: "pets",
                table: "AdoptionRequests",
                column: "PetId");

            migrationBuilder.CreateIndex(
                name: "IX_Pets_ShelterId",
                schema: "pets",
                table: "Pets",
                column: "ShelterId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AdoptionRequests",
                schema: "pets");

            migrationBuilder.DropTable(
                name: "Pets",
                schema: "pets");

            migrationBuilder.DropTable(
                name: "Shelters",
                schema: "pets");
        }
    }
}
