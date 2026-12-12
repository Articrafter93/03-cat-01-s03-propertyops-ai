// Unit tests for what leaves the app with an error report (lib/observability/sentry-options.ts), run
// with Node's built-in test runner (`npm test`), which strips the TypeScript types itself.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { maskPersonalData, scrubBreadcrumb, scrubEvent, sentryOptions } from '../lib/observability/sentry-options.ts'

function eventWithTenantData() {
  return {
    message: 'Could not load tenant file for carmen.ruiz@example.com, +44 7700 900101',
    request: {
      url: 'https://propertyops.example/tenants/TENANT-001?email=carmen.ruiz@example.com',
      data: { name: 'Carmen Ruiz', phone: '+44 7700 900101' },
      cookies: { session: 'signed-value' },
      query_string: 'email=carmen.ruiz@example.com',
      headers: { cookie: 'session=signed-value', authorization: 'Bearer x', 'x-forwarded-for': '203.0.113.7', 'x-vercel-forwarded-for': '203.0.113.7', 'x-vercel-ip-city': 'Madrid', forwarded: 'for=203.0.113.7', 'user-agent': 'test' },
    },
    user: { email: 'carmen.ruiz@example.com', ip_address: '203.0.113.7' },
    extra: { tenant: { name: 'Carmen Ruiz' } },
    contexts: { os: { name: 'Windows' }, tenant: { name: 'Carmen Ruiz' } },
    exception: {
      values: [{
        type: 'Error',
        value: 'Lookup failed for carmen.ruiz@example.com',
        stacktrace: {
          frames: [
            { function: 'loadTenant', in_app: true, vars: { tenant: { name: 'Carmen Ruiz', phone: '+44 7700 900101' } } },
            { function: 'render', in_app: true },
          ],
        },
      }],
    },
    breadcrumbs: [
      { category: 'console', message: 'carmen.ruiz@example.com' },
      { category: 'navigation', message: '/tenants' },
      { category: 'ui.click', message: 'a[aria-label="Open file for Carmen Ruiz"]' },
    ],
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
  assert.deepEqual(event.breadcrumbs.map((b) => b.category), ['navigation', 'ui.click'])
  assert.ok(!JSON.stringify(event.breadcrumbs).includes('Carmen'))
  assert.equal(maskPersonalData('INC-005 on 2026-04-24'), 'INC-005 on [number]')
})

test('scrubEvent removes the local variables of every stack frame and keeps the frames', () => {
  const event = scrubEvent(eventWithTenantData())
  const frames = event.exception.values[0].stacktrace.frames
  assert.deepEqual(frames.map((f) => f.function), ['loadTenant', 'render'])
  assert.ok(frames.every((f) => !('vars' in f)))
})

test('scrubBreadcrumb drops console lines, strips click labels and masks other messages', () => {
  assert.equal(scrubBreadcrumb({ category: 'console', message: 'x' }), null)
  // What the SDK writes for a click on the tenant list link: the element with its aria-label and title.
  const click = {
    category: 'ui.click',
    timestamp: 1,
    message: 'td > a.p-1[aria-label="Open file for Carmen Ruiz"][title="Open file for Carmen Ruiz"]',
  }
  assert.deepEqual(scrubBreadcrumb(click), { category: 'ui.click', timestamp: 1 })
  assert.deepEqual(scrubBreadcrumb({ category: 'ui.input', message: 'input[name="email"]' }), { category: 'ui.input' })
  assert.deepEqual(
    scrubBreadcrumb({ category: 'navigation', data: { from: '/tenants', to: '/tenants/TENANT-001' } }),
    { category: 'navigation', data: { from: '/tenants', to: '/tenants/TENANT-001' } },
  )
  assert.deepEqual(scrubBreadcrumb({ category: 'custom', message: 'saved carmen.ruiz@example.com' }), { category: 'custom', message: 'saved [email]' })
})

test('sentryOptions stays off without a DSN, collects no user data and sends no traces', () => {
  const off = sentryOptions(undefined, undefined)
  assert.equal(off.enabled, false)
  assert.equal(off.environment, 'development')
  const on = sentryOptions('https://public@s1.example.betterstackdata.com/1', 'production')
  assert.equal(on.enabled, true)
  assert.equal(on.environment, 'production')
  assert.equal(on.tracesSampleRate, 0)
  // SDK v11 option (sendDefaultPii no longer exists): no user info, so the ingest never infers the IP.
  assert.deepEqual(on.dataCollection, {
    userInfo: false,
    cookies: false,
    urlQueryParams: false,
    httpBodies: [],
    httpHeaders: { request: { allow: ['user-agent'] }, response: false },
    // Frame variables, database query data, GraphQL operations, queue arguments and AI prompts/outputs
    // stay off as well, in case one of those integrations is turned on later.
    stackFrameVariables: false,
    databaseQueryData: false,
    graphQL: { document: false, variables: false },
    queues: false,
    genAI: { inputs: false, outputs: false },
  })
})
