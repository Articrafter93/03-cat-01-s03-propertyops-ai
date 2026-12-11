// Unit tests for what leaves the app with an error report (lib/observability/sentry-options.ts), run
// with Node's built-in test runner (`npm test`), which strips the TypeScript types itself.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dropConsoleBreadcrumb, maskPersonalData, scrubEvent, sentryOptions } from '../lib/observability/sentry-options.ts'

function eventWithTenantData() {
  return {
    message: 'Could not load tenant file for carmen.ruiz@example.com, +44 7700 900101',
    request: {
      url: 'https://propertyops.example/tenants/TENANT-001?email=carmen.ruiz@example.com',
      data: { name: 'Carmen Ruiz', phone: '+44 7700 900101' },
      cookies: { session: 'signed-value' },
      query_string: 'email=carmen.ruiz@example.com',
      headers: { cookie: 'session=signed-value', authorization: 'Bearer x', 'x-forwarded-for': '203.0.113.7', 'user-agent': 'test' },
    },
    user: { email: 'carmen.ruiz@example.com', ip_address: '203.0.113.7' },
    extra: { tenant: { name: 'Carmen Ruiz' } },
    contexts: { os: { name: 'Windows' }, tenant: { name: 'Carmen Ruiz' } },
    exception: { values: [{ type: 'Error', value: 'Lookup failed for carmen.ruiz@example.com' }] },
    breadcrumbs: [{ category: 'console', message: 'carmen.ruiz@example.com' }, { category: 'navigation', message: '/tenants' }],
  }
}

test('scrubEvent removes request values, user, extra and code-attached contexts', () => {
  const event = scrubEvent(eventWithTenantData())
  assert.equal(event.request.data, undefined)
  assert.equal(event.request.cookies, undefined)
  assert.equal(event.request.query_string, undefined)
  assert.equal(event.request.url, 'https://propertyops.example/tenants/TENANT-001')
  assert.deepEqual(event.request.headers, { 'user-agent': 'test' })
  assert.equal(event.user, undefined)
  assert.equal(event.extra, undefined)
  assert.deepEqual(Object.keys(event.contexts), ['os'])
})

test('scrubEvent masks emails and phone-like numbers and drops console breadcrumbs', () => {
  const event = scrubEvent(eventWithTenantData())
  assert.equal(event.message, 'Could not load tenant file for [email], [number]')
  assert.equal(event.exception.values[0].value, 'Lookup failed for [email]')
  assert.deepEqual(event.breadcrumbs.map((b) => b.category), ['navigation'])
  assert.equal(maskPersonalData('INC-005 on 2026-04-24'), 'INC-005 on [number]')
})

test('dropConsoleBreadcrumb keeps everything but console lines', () => {
  assert.equal(dropConsoleBreadcrumb({ category: 'console', message: 'x' }), null)
  assert.deepEqual(dropConsoleBreadcrumb({ category: 'ui.click', message: 'x' }), { category: 'ui.click', message: 'x' })
})

test('sentryOptions stays off without a DSN and never sends default PII or traces', () => {
  const off = sentryOptions(undefined, undefined)
  assert.equal(off.enabled, false)
  assert.equal(off.environment, 'development')
  const on = sentryOptions('https://public@s1.example.betterstackdata.com/1', 'production')
  assert.equal(on.enabled, true)
  assert.equal(on.environment, 'production')
  assert.equal(on.sendDefaultPii, false)
  assert.equal(on.tracesSampleRate, 0)
})
