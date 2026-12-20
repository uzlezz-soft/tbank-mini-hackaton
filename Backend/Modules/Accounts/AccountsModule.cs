using System.Threading.RateLimiting;
using Backend.Modules.Accounts.Features;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Modules.Accounts;

internal static class AccountsModule
{
    public static void AddAccounts(this IServiceCollection services, IConfiguration config)
    {
        var settings = JwtSettings.Read(config);
        var connection = config.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Missing ConnectionStrings:DefaultConnection.");
        services.AddDbContext<AccountsDb>(options => options.UseNpgsql(connection));
        services.AddSingleton(settings);
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<Tokens>();
        services.AddScoped<IPasswordHasher<Account>, PasswordHasher<Account>>();
        services.Configure<PasswordHasherOptions>(o => o.IterationCount = 210_000);
        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
        {
            options.MapInboundClaims = false;
            options.IncludeErrorDetails = false;
            options.TokenValidationParameters = settings.Validation();
            options.Events = new JwtBearerEvents { OnTokenValidated = ValidateSession };
        });
        services.AddAuthorization(options => options.FallbackPolicy = new AuthorizationPolicyBuilder()
            .RequireAuthenticatedUser().Build());
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy("credentials", context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1) }));
        });
    }

    private static async Task ValidateSession(TokenValidatedContext context)
    {
        var http = context.HttpContext;
        var db = http.RequestServices.GetRequiredService<AccountsDb>();
        var now = http.RequestServices.GetRequiredService<TimeProvider>().GetUtcNow();
        if (!Guid.TryParse(context.Principal?.FindFirst("sub")?.Value, out var accountId) ||
            !Guid.TryParse(context.Principal?.FindFirst("sid")?.Value, out var sessionId) ||
            !await db.Sessions.AnyAsync(s => s.Id == sessionId && s.AccountId == accountId && s.ExpiresAt > now,
                http.RequestAborted))
            context.Fail("Inactive session.");
    }

    public static void MapAccounts(this WebApplication app)
    {
        var auth = app.MapGroup("/api/auth").WithTags("Accounts");
        auth.AddEndpointFilter(async (context, next) =>
        {
            context.HttpContext.Response.Headers.CacheControl = "no-store";
            return await next(context);
        });
        var anonymous = auth.MapGroup("").AllowAnonymous().RequireRateLimiting("credentials");
        anonymous.MapPost("/register", Register.Handle);
        anonymous.MapPost("/login", Login.Handle);
        anonymous.MapPost("/refresh", Refresh.Handle);
        auth.MapPost("/logout", Logout.Handle).RequireAuthorization();
        auth.MapGet("/me", Profile.Handle).RequireAuthorization();
    }

    public static async Task MigrateAccountsAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<AccountsDb>().Database.MigrateAsync();
    }
}