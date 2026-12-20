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
