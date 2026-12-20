using Backend.Modules.Accounts;
using Backend.Modules.Donations;
using Backend.Modules.Pets;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = true);
builder.Services.AddAccounts(builder.Configuration);
builder.Services.AddPets(builder.Configuration);
builder.Services.AddDonations(builder.Configuration);

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
}

app.UseDefaultFiles();
app.UseStaticFiles();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (context, next) =>
{
    try
    {
        await next(context);
    }
    catch (BadHttpRequestException ex) when (ex.StatusCode == 400 && !context.Response.HasStarted)
    {
        var path = (ex.InnerException as System.Text.Json.JsonException)?.Path;
        var field = path?.TrimStart('$', '.').Split('[', '.')[0];
        if (string.IsNullOrEmpty(field)) field = "body";
        await Results.ValidationProblem(new Dictionary<string, string[]>
        {
            [field] = ["Проверьте формат значения."]
        }).ExecuteAsync(context);
    }
});
app.MapAccounts();
app.MapPets();
app.MapDonations();
app.MapFallback("/api/{**path}", () => Results.NotFound()).AllowAnonymous();
app.MapFallbackToFile("index.html").AllowAnonymous();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast = Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast").AllowAnonymous();

await app.MigrateAccountsAsync();
await app.MigratePetsAsync();
await app.MigrateDonationsAsync();
app.Run();

internal record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
