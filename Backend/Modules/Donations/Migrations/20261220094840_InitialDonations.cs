using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Backend.Modules.Donations.Migrations
{
    /// <inheritdoc />
    public partial class InitialDonations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "donations");

            migrationBuilder.CreateTable(
                name: "Donations",
                schema: "donations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Amount = table.Column<int>(type: "integer", nullable: false),
                    DonorName = table.Column<string>(type: "text", nullable: false),
                    Comment = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Donations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Expenses",
                schema: "donations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Amount = table.Column<int>(type: "integer", nullable: false),
                    Category = table.Column<string>(type: "text", nullable: false),
                    Description = table.Column<string>(type: "text", nullable: false),
                    SpentAt = table.Column<DateOnly>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Expenses", x => x.Id);
                });

            migrationBuilder.InsertData(
                schema: "donations",
                table: "Expenses",
                columns: new[] { "Id", "Amount", "Category", "Description", "SpentAt" },
                values: new object[,]
                {
                    { new Guid("45c7bf65-872f-42df-b94e-d63350818c21"), 1800, "treatment", "Прививки для котят", new DateOnly(2026, 12, 16) },
                    { new Guid("6c39b7bd-671c-414f-a323-506b3003070e"), 3200, "food", "Корм для собак, 20 кг", new DateOnly(2026, 12, 18) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Donations_CreatedAt",
                schema: "donations",
                table: "Donations",
                column: "CreatedAt");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Donations",
                schema: "donations");

            migrationBuilder.DropTable(
                name: "Expenses",
                schema: "donations");
        }
    }
}
