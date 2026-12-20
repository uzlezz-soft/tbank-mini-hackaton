using Backend.Modules.Accounts;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Accounts.Features;

[TestClass]
public class RefreshTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.FromUnixTimeSeconds(1800000000);
    private static readonly JwtSettings Settings = new("test-api", "test-web", new SymmetricSecurityKey(new byte[32]), 15, 30);

    [TestMethod]
    public void Rotation_replaces_the_hash_without_extending_the_session()
    {
        var session = new Session { AccountId = Guid.NewGuid(), ExpiresAt = Now.AddDays(1) };
        var first = Tokens.Issue(session, Settings, Now);
        var second = Tokens.Issue(session, Settings, Now.AddMinutes(1));
        Assert.AreNotEqual(Tokens.Hash(first.RefreshToken), session.RefreshHash);
        Assert.AreEqual(Tokens.Hash(second.RefreshToken), session.RefreshHash);
        Assert.AreEqual(first.RefreshExpiresAt, second.RefreshExpiresAt);
        Assert.AreEqual(Now.AddMinutes(16), second.AccessExpiresAt);
    }

    [TestMethod]
    public void Access_token_is_bound_to_account_and_session_and_cannot_outlive_it()
    {
        var session = new Session { AccountId = Guid.NewGuid(), ExpiresAt = Now.AddMinutes(2) };
        var pair = Tokens.Issue(session, Settings, Now);
        var jwt = new JsonWebToken(pair.AccessToken);
        Assert.AreEqual(session.AccountId.ToString(), jwt.Subject);
        Assert.AreEqual(session.Id.ToString(), jwt.GetClaim("sid").Value);
        Assert.AreEqual(session.ExpiresAt.UtcDateTime, jwt.ValidTo);
    }
}