using Backend.Modules.Accounts;
using Backend.Modules.Donations;
using Backend.Modules.Pets;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = true);
builder.Services.AddAccounts(builder.Configuration);
builder.Services.AddPets(builder.Configuration);
builder.Services.AddDonations(builder.Configuration);

var app = builder.Build();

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

app.MapFallback("/api/{**path}", () => Results.NotFound()).AllowAnonymous();
app.MapFallback("/seed/{**path}", () => Results.NotFound()).AllowAnonymous();
app.MapFallback("/assets/{**path}", () => Results.NotFound()).AllowAnonymous();
app.MapFallbackToFile("{**path}", "index.html").AllowAnonymous();

await app.MigrateAccountsAsync();
await app.MigratePetsAsync();
await app.MigrateDonationsAsync();
app.Run();
