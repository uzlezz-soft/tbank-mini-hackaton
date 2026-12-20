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
        var account = Register.Validate(Valid);
        Assert.IsNotNull(account);
        Assert.AreEqual("ivan@example.org", account.Email);
        Assert.AreEqual("Иванов Иван", account.Name);
        Assert.AreEqual(Valid.PhoneNumber, account.PhoneNumber);
    }

    [TestMethod]
    public void Rejects_invalid_credentials_or_incomplete_profile()
    {
        Assert.IsNull(Register.Validate(Valid with { Name = "Иван" }));
        Assert.IsNull(Register.Validate(Valid with { Email = "invalid" }));
        Assert.IsNull(Register.Validate(Valid with { PhoneNumber = "+123" }));
        Assert.IsNull(Register.Validate(Valid with { Password = "short" }));
    }
}