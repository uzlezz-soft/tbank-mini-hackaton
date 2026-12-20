const messages = {
  400: 'Проверьте поля формы.',
  401: 'Войдите в аккаунт и попробуйте ещё раз.',
  403: 'Это можно делать только автору.',
  404: 'Не нашли: возможно, запись уже удалили.',
  409: 'Такой email уже зарегистрирован.',
  429: 'Слишком много попыток. Подождите минуту.',
}

export const errorMessage = status => messages[status] ?? 'Что-то пошло не так. Попробуйте ещё раз.'

export function fieldErrors(errors, fields) {
  const result = {}
  for (const [key, list] of Object.entries(errors)) {
    const root = key.split(/[[.]/)[0]
    const field = fields.includes(root) ? root : 'form'
    result[field] = [result[field], ...list].filter(Boolean).join(' ')
  }
  return result
}
