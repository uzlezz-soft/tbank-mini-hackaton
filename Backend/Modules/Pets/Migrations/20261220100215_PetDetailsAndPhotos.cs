using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Modules.Pets.Migrations
{
    /// <inheritdoc />
    public partial class PetDetailsAndPhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "AuthorId",
                schema: "pets",
                table: "Pets",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Breed",
                schema: "pets",
                table: "Pets",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string[]>(
                name: "Care",
                schema: "pets",
                table: "Pets",
                type: "text[]",
                nullable: false,
                defaultValue: new string[0]);

            migrationBuilder.AddColumn<string>(
                name: "Sex",
                schema: "pets",
                table: "Pets",
                type: "text",
                nullable: false,
                defaultValue: "male");

            migrationBuilder.AddColumn<string[]>(
                name: "Traits",
                schema: "pets",
                table: "Pets",
                type: "text[]",
                nullable: false,
                defaultValue: new string[0]);

            migrationBuilder.AddColumn<decimal>(
                name: "WeightKg",
                schema: "pets",
                table: "Pets",
                type: "numeric",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Photos",
                schema: "pets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ContentType = table.Column<string>(type: "text", nullable: false),
                    Data = table.Column<byte[]>(type: "bytea", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Photos", x => x.Id);
                });

            migrationBuilder.UpdateData(
                schema: "pets",
                table: "Pets",
                keyColumn: "Id",
                keyValue: new Guid("00000001-0000-0000-0000-000000000001"),
                columns: new[] { "AuthorId", "Breed", "Care", "Sex", "Traits", "WeightKg" },
                values: new object[] { null, "Домашний кот", new[] { "Привит", "Кастрирован", "Знает лоток" }, "male", new[] { "Спокойный", "Любопытный" }, 4.5m });

            migrationBuilder.UpdateData(
                schema: "pets",
                table: "Pets",
                keyColumn: "Id",
                keyValue: new Guid("00000002-0000-0000-0000-000000000001"),
                columns: new[] { "AuthorId", "Breed", "Care", "Sex", "Traits", "WeightKg" },
                values: new object[] { null, "Метис", new[] { "Привита", "Стерилизована" }, "female", new[] { "Спокойная" }, 18m });

            migrationBuilder.UpdateData(
                schema: "pets",
                table: "Pets",
                keyColumn: "Id",
                keyValue: new Guid("00000003-0000-0000-0000-000000000001"),
                columns: new[] { "AuthorId", "Breed", "Care", "Sex", "Traits", "WeightKg" },
                values: new object[] { null, "Домашний кот", new[] { "Знает лоток" }, "male", new[] { "Игривый", "Общительный" }, 2.3m });

            migrationBuilder.UpdateData(
                schema: "pets",
                table: "Pets",
                keyColumn: "Id",
                keyValue: new Guid("00000004-0000-0000-0000-000000000001"),
                columns: new[] { "AuthorId", "Breed", "Care", "Sex", "Traits", "WeightKg" },
                values: new object[] { null, "Метис", new[] { "Привит", "Нужны долгие прогулки" }, "male", new[] { "Активный" }, 12m });

            migrationBuilder.UpdateData(
                schema: "pets",
                table: "Pets",
                keyColumn: "Id",
                keyValue: new Guid("00000005-0000-0000-0000-000000000001"),
                columns: new[] { "AuthorId", "Breed", "Care", "Sex", "Traits", "WeightKg" },
                values: new object[] { null, "Декоративный кролик", new[] { "Нужно свежее сено" }, "male", new[] { "Ручной" }, 1.6m });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Photos",
                schema: "pets");

            migrationBuilder.DropColumn(
                name: "AuthorId",
                schema: "pets",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "Breed",
                schema: "pets",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "Care",
                schema: "pets",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "Sex",
                schema: "pets",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "Traits",
                schema: "pets",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "WeightKg",
                schema: "pets",
                table: "Pets");
        }
    }
}
