using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using FluentValidation;

namespace Backend.Modules.Accounts.Features;

internal record ProfileInput(string? Email, string? PhoneNumber, string? Name)
{
    internal string NormalizedEmail => Email!.Trim().ToLowerInvariant();
    internal string NormalizedPhone => PhoneNumber!.Trim();
    internal string NormalizedName => Regex.Replace(Name!.Trim(), " +", " ");
}

internal abstract class ProfileValidator<T> : AbstractValidator<T> where T : ProfileInput
{
    protected ProfileValidator()
    {
        RuleFor(x => x.Email).Must(email => email?.Trim() is { Length: <= 254 } value &&
            new EmailAddressAttribute().IsValid(value) && !value.Any(c => char.IsControl(c) || char.IsWhiteSpace(c)))
            .WithMessage("Введите корректную электронную почту.");
        RuleFor(x => x.PhoneNumber).Must(phone => phone != null && Regex.IsMatch(phone.Trim(), @"\A\+[1-9][0-9]{7,14}\z"))
            .WithMessage("Введите + и от 8 до 15 цифр.");
        RuleFor(x => x.Name).Must(name => name?.Trim() is { Length: <= 150 } value &&
            Regex.IsMatch(value, @"\A\p{L}+(?:[-'’]\p{L}+)* +\p{L}+(?:[-'’]\p{L}+)*\z"))
            .WithMessage("Введите фамилию и имя до 150 символов.");
    }
}
