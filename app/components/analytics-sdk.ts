// The PostHog SDK as its own same-origin script. analytics-entry.ts adds it
// after the page's own scripts and receives the client through this event.
import posthog from "posthog-js";

document.dispatchEvent(new CustomEvent("mhs:posthog-ready", { detail: posthog }));
