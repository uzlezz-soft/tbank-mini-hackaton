using System.Text.Json;
using FluentValidation.Results;

namespace Backend;

internal static class Validation
{
    internal static Dictionary<string, string[]> FieldErrors(this ValidationResult result) =>
        result.ToDictionary().ToDictionary(e => JsonNamingPolicy.CamelCase.ConvertName(e.Key), e => e.Value);
}
