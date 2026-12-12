import type { Breadcrumb, ErrorEvent } from "@sentry/nextjs";

// Error tracking goes to Better Stack Errors through the Sentry SDK (Better Stack ingests the Sentry
// protocol). One set of options is shared by the browser, Node and Edge runtimes so the three can
// never drift apart on what leaves the app.
//
// The demo only shows fictitious tenants, but the same code is meant to run against real tenant files
// one day, so an error report carries no names, contact details or record contents: the request body,
// cookies, query string, auth headers, user, extra data, the local variables of each stack frame and
// any context the SDK did not fill itself are removed before the event is sent. Console breadcrumbs go
// too, click breadcrumbs lose the labels of what was clicked, and messages keep no email address or
// phone-like number. Page paths are kept and can hold a record id (/tenants/TENANT-001).

// Headers are kept by allowlist, not denylist: hosting platforms add their own client IP and
// geolocation headers (x-vercel-forwarded-for, x-vercel-ip-city, forwarded...) that no denylist keeps up with.
const ALLOWED_HEADERS = new Set(["user-agent"]);

// Contexts the SDK fills with facts about the environment (OS, browser, runtime, trace ids). Any other
// context would have been attached by code, possibly with record values in it, so it is dropped.
const SAFE_CONTEXTS = new Set(["os", "browser", "runtime", "device", "trace", "app", "cloud_resource", "culture"]);

const EMAIL_ADDRESS = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Seven or more digits, with the separators people type in phone numbers. Dates in a message are
// masked too: an error report loses little by that, and a phone number is never let through.
const LONG_NUMBER = /\+?\d(?:[\s().-]{0,2}\d){6,}/g;

export function maskPersonalData(text: string): string {
  return text.replace(EMAIL_ADDRESS, "[email]").replace(LONG_NUMBER, "[number]");
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    delete event.request.query_string;
    // The URL keeps its path, never its query string: that can carry the same values.
    if (event.request.url) event.request.url = event.request.url.split("?")[0];
    if (event.request.headers) {
      const headers: Record<string, string> = {};
      for (const [name, value] of Object.entries(event.request.headers)) {
        if (ALLOWED_HEADERS.has(name.toLowerCase())) headers[name] = value;
      }
      event.request.headers = headers;
    }
  }
  delete event.user;
  // Free-form extra data is where a caller would attach record values; it never leaves the app.
  delete event.extra;
  if (event.contexts) {
    event.contexts = Object.fromEntries(
      Object.entries(event.contexts).filter(([name]) => SAFE_CONTEXTS.has(name)),
    );
  }
  for (const exception of event.exception?.values ?? []) {
    if (exception.value) exception.value = maskPersonalData(exception.value);
    // Local variable values of each stack frame (server side): a frame inside a tenant lookup would
    // carry the record itself. The SDK only records them when includeLocalVariables is turned on,
    // which this app never does; this delete keeps them out even if someone turns it on later.
    for (const frame of exception.stacktrace?.frames ?? []) delete frame.vars;
  }
  if (typeof event.message === "string") event.message = maskPersonalData(event.message);
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.map(scrubBreadcrumb).filter((crumb) => crumb !== null);
  }
  return event;
}

// Breadcrumbs are the steps the browser took before the error. Console lines are dropped, because a log
// line can quote a record. Click and input breadcrumbs keep only that the step happened: the SDK writes
// the element and its ancestors into the message with their aria-label, title, name and alt, and a
// link labelled "Open file for <tenant name>" would carry the name. Navigation and request
// breadcrumbs keep their path and status (the SDK already drops the query string) and any other
// message is masked like the error message.
export function scrubBreadcrumb(crumb: Breadcrumb): Breadcrumb | null {
  if (crumb.category === "console") return null;
  if (crumb.category?.startsWith("ui.")) {
    const step = { ...crumb };
    delete step.message;
    delete step.data;
    return step;
  }
  if (typeof crumb.message === "string") return { ...crumb, message: maskPersonalData(crumb.message) };
  return crumb;
}

// The DSN is public by design (it ships in the browser bundle). Without it the SDK stays off, which is
// the case in preview deployments, in tests and on a laptop that has no DSN set. With it, any build
// reports errors: production, or a local build run once to check that error reports arrive.
export function sentryOptions(dsn: string | undefined, environment: string | undefined) {
  return {
    dsn,
    enabled: Boolean(dsn),
    environment: environment || "development",
    // What the SDK collects in the first place (SDK v11 replaced sendDefaultPii with this). userInfo off
    // also tells the ingest not to infer the visitor's IP (infer_ip: "never"). beforeSend is the second
    // line of defence for anything that still gets attached.
    dataCollection: {
      userInfo: false,
      cookies: false,
      urlQueryParams: false,
      httpBodies: [],
      httpHeaders: { request: { allow: ["user-agent"] }, response: false },
      // The demo has no local-variable capture, database client, GraphQL, queue or AI integration
      // today. The SDK defaults all of these to "collect", so they stay off: turning one of those
      // integrations on later must not start sending variable values, query data, operation
      // variables, task arguments or prompts with error reports.
      stackFrameVariables: false,
      databaseQueryData: false,
      graphQL: { document: false, variables: false },
      queues: false,
      genAI: { inputs: false, outputs: false },
    },
    // Errors only. No performance traces and no session replay: they would spend the free quota and
    // are not needed to know that something broke.
    tracesSampleRate: 0,
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  };
}
