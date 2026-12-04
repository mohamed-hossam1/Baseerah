// Postgres rejects a malformed UUID with a database error, so any route param
// that ends up in a `uuid` column must be validated first. A bad id should
// behave like a missing record (404 / notFound), not like a server crash.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}
