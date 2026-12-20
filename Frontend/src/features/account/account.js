export function shortName(fullName) {
  const [surname, name] = fullName.trim().split(/\s+/)
  return name ?? surname
}

export function initials(fullName) {
  const [surname, name] = fullName.trim().split(/\s+/)
  return ((name?.[0] ?? '') + surname[0]).toUpperCase()
}
