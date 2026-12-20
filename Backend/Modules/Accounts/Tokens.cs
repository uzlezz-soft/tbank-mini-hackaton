using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Backend.Modules.Accounts;

internal sealed record JwtSettings(string Issuer, string Audience, SymmetricSecurityKey Key,
    int AccessMinutes, int RefreshDays)
{
    public static JwtSettings Read(IConfiguration config)
    {
        var jwt = config.GetSection("Jwt");
        var issuer = jwt["Issuer"];
        var audience = jwt["Audience"];
        var minutes = jwt.GetValue<int>("AccessMinutes");
        var days = jwt.GetValue<int>("RefreshDays");
        if (string.IsNullOrWhiteSpace(issuer) || string.IsNullOrWhiteSpace(audience) ||
            minutes is < 1 or > 60 || days is < 1 or > 365)
            throw new InvalidOperationException("Require Jwt issuer, audience, AccessMinutes (1-60) and RefreshDays (1-365).");

        var key = Convert.FromBase64String(jwt["SigningKey"] ?? "");
        if (key.Length < 32)
            throw new InvalidOperationException("Jwt:SigningKey must contain at least 32 random bytes encoded as Base64.");
        return new(issuer, audience, new SymmetricSecurityKey(key), minutes, days);
    }

    public TokenValidationParameters Validation() => new()
    {
        ValidateIssuerSigningKey = true, IssuerSigningKey = Key,
        ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
        ValidateIssuer = true, ValidIssuer = Issuer,
        ValidateAudience = true, ValidAudience = Audience,
        ValidateLifetime = true, RequireExpirationTime = true, ClockSkew = TimeSpan.Zero
    };
}

internal sealed record TokenPair(string AccessToken, DateTimeOffset AccessExpiresAt,
    string RefreshToken, DateTimeOffset RefreshExpiresAt);

internal sealed class Tokens(JwtSettings settings, AccountsDb db, TimeProvider clock)
{
    public TokenPair Start(Guid accountId)
    {
        var now = clock.GetUtcNow();
        var session = new Session { AccountId = accountId, ExpiresAt = now.AddDays(settings.RefreshDays) };
        db.Sessions.Add(session);
        return Issue(session, settings, now);
    }

    public static string Hash(string token) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

    public static TokenPair Issue(Session session, JwtSettings settings, DateTimeOffset now)
    {
        var expires = now.AddMinutes(settings.AccessMinutes);
        if (expires > session.ExpiresAt) expires = session.ExpiresAt;
        var refresh = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        session.RefreshHash = Hash(refresh);
        var jwt = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity([new Claim("sub", session.AccountId.ToString()),
                new Claim("sid", session.Id.ToString()), new Claim("jti", Guid.NewGuid().ToString())]),
            Issuer = settings.Issuer, Audience = settings.Audience,
            IssuedAt = now.UtcDateTime, NotBefore = now.UtcDateTime, Expires = expires.UtcDateTime,
            SigningCredentials = new SigningCredentials(settings.Key, SecurityAlgorithms.HmacSha256)
        });
        return new(jwt, expires, refresh, session.ExpiresAt);
    }
}