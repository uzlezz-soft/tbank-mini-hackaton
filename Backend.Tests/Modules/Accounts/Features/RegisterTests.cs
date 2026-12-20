using Backend.Modules.Accounts.Features;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Backend.Tests.Modules.Accounts.Features;

[TestClass]
public class RegisterTests
{
    private static readonly Register.Request Valid = new(" IVAN@example.org ", "+79991234567",
        " Иванов  Иван ", "long test password");

    [TestMethod]
    public void Normalizes_email_and_surname_first_name()
    {
        Assert.IsTrue(new Register.Validator().Validate(Valid).IsValid);
        var account = Register.CreateAccount(Valid);
        Assert.AreEqual("ivan@example.org", account.Email);
        Assert.AreEqual("Иванов Иван", account.Name);
        Assert.AreEqual(Valid.PhoneNumber, account.PhoneNumber);
    }

    [TestMethod]
    public void Rejects_invalid_credentials_or_incomplete_profile()
    {
        var invalid = Valid with { Name = "Иван", Email = "invalid", PhoneNumber = "+123", Password = "short" };
        var errors = new Register.Validator().Validate(invalid).FieldErrors();
        CollectionAssert.AreEquivalent(new[] { "name", "email", "phoneNumber", "password" }, errors.Keys.ToArray());
    }

    [TestMethod]
    public void Profile_update_uses_registration_rules_and_normalization()
    {
        var profile = new ProfileInput(Valid.Email, Valid.PhoneNumber, Valid.Name);
        var validator = new UpdateProfile.Validator();
        Assert.IsTrue(validator.Validate(profile).IsValid);
        Assert.AreEqual("ivan@example.org", profile.NormalizedEmail);
        Assert.AreEqual("Иванов Иван", profile.NormalizedName);
        var invalid = profile with { Email = "abc", PhoneNumber = "123", Name = "Иван" };
        CollectionAssert.AreEquivalent(new[] { "email", "phoneNumber", "name" },
            validator.Validate(invalid).FieldErrors().Keys.ToArray());
    }

    [TestMethod]
    public void Password_change_requires_current_password_and_limits_new_length()
    {
        var validator = new ChangePassword.Validator();
        foreach (var length in new[] { 12, 128 })
            Assert.IsTrue(validator.Validate(new ChangePassword.Request(Valid.Password, new string('a', length))).IsValid);
        foreach (var length in new[] { 11, 129 })
            CollectionAssert.AreEquivalent(new[] { "currentPassword", "newPassword" },
                validator.Validate(new ChangePassword.Request(null, new string('a', length))).FieldErrors().Keys.ToArray());
    }

    [TestMethod]
    public void Login_and_refresh_reject_missing_or_truncated_credentials()
    {
        var login = new Login.Validator();
        Assert.IsTrue(login.Validate(new Login.Request(Valid.Email, Valid.Password)).IsValid);
        Assert.IsFalse(login.Validate(new Login.Request(Valid.Email, null)).IsValid);
        var refresh = new Refresh.Validator();
        Assert.IsTrue(refresh.Validate(new Refresh.Request(new string('a', 43))).IsValid);
        Assert.IsFalse(refresh.Validate(new Refresh.Request("short")).IsValid);
    }
}
