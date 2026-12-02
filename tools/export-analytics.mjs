import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { build } from "esbuild";

// Same precedence as Vite in production mode, lowest first. Variables already
// in the process environment (the Pages workflow) win over every file.
const ENV_FILES = [".env", ".env.local", ".env.production", ".env.production.local"];
const PROJECT_TOKEN = /^phc_[A-Za-z0-9]{20,}$/;

export const ANALYTICS_ENTRY = "app/components/analytics-entry.ts";
export const ANALYTICS_SDK_ENTRY = "app/components/analytics-sdk.ts";
// The page names only the small runtime. It adds the SDK script, whose file
// name carries its content hash, so the pinned runtime names the bytes it loads.
export const ANALYTICS_SCRIPT_TAG =
  '<script data-static-runtime="analytics" src="/analytics.js" defer></script>';
export const ANALYTICS_ENTRY_BUDGET_BYTES = 24_000;
export const ANALYTICS_SDK_BUDGET_BYTES = 460_000;

async function readEnvFiles(projectRoot) {
  const values = {};
  for (const name of ENV_FILES) {
    try {
      Object.assign(values, parseEnv(await readFile(resolve(projectRoot, name), "utf8")));
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
  return values;
}

/**
 * PostHog settings for the export, or null when none are configured locally.
 * The Pages workflow must configure them, so a missing value fails the release.
 */
export async function readAnalyticsConfig(projectRoot, environment = process.env) {
  const files = await readEnvFiles(projectRoot);
  const value = (key) => (environment[key] ?? files[key] ?? "").trim();
  const token = value("VITE_POSTHOG_PROJECT_TOKEN");
  const host = value("VITE_POSTHOG_HOST");

  if (!token && !host) {
    if (environment.GITHUB_ACTIONS === "true") {
      throw new Error("VITE_POSTHOG_PROJECT_TOKEN and VITE_POSTHOG_HOST must be set for the Pages build.");
    }
    return null;
  }
  if (!PROJECT_TOKEN.test(token)) {
    throw new Error("VITE_POSTHOG_PROJECT_TOKEN must be a PostHog project token (phc_...).");
  }
  let url;
  try {
    url = new URL(host);
  } catch {
    throw new Error("VITE_POSTHOG_HOST must be an absolute URL such as https://us.i.posthog.com.");
  }
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username) {
    throw new Error("VITE_POSTHOG_HOST must be a bare https origin such as https://us.i.posthog.com.");
  }
  return { token, host: url.origin };
}

function directive(policy, name) {
  return policy
    .split(";")
    .map((part) => part.trim().split(/\s+/))
    .find(([directiveName]) => directiveName === name)
    ?.slice(1) ?? [];
}

/** The static CSP must let the browser reach the configured PostHog host. */
export function assertPolicyAllowsAnalytics(policy, config) {
  const assets = config.host.replace(/^https:\/\/([a-z]+)\.i\.posthog\.com$/, "https://$1-assets.i.posthog.com");
  for (const origin of new Set([config.host, assets])) {
    if (!directive(policy, "connect-src").includes(origin)) {
      throw new Error(`The content security policy does not allow analytics requests to ${origin}.`);
    }
  }
}

async function bundle(projectRoot, entryPoint, define) {
  const result = await build({
    absWorkingDir: projectRoot,
    entryPoints: [entryPoint],
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: ["es2020"],
    minify: true,
    legalComments: "eof",
    define: { "process.env.NODE_ENV": '"production"', ...define },
  });
  if (result.outputFiles.length !== 1) throw new Error(`${entryPoint} must bundle to one script.`);
  return result.outputFiles[0].contents;
}

/** The analytics runtime and the SDK it loads, as [file name, bytes] pairs. */
export async function buildAnalyticsScripts({ projectRoot, config, siteOrigin }) {
  const sdk = await bundle(projectRoot, ANALYTICS_SDK_ENTRY, {});
  const sdkName = `analytics-sdk-${createHash("sha256").update(sdk).digest("hex").slice(0, 16)}.js`;
  const runtime = await bundle(projectRoot, ANALYTICS_ENTRY, {
    "import.meta.env.VITE_POSTHOG_PROJECT_TOKEN": JSON.stringify(config.token),
    "import.meta.env.VITE_POSTHOG_HOST": JSON.stringify(config.host),
    "import.meta.env.VITE_SITE_ORIGIN": JSON.stringify(siteOrigin),
    "import.meta.env.VITE_POSTHOG_SDK_SRC": JSON.stringify(`/${sdkName}`),
  });
  if (runtime.length > ANALYTICS_ENTRY_BUDGET_BYTES || sdk.length > ANALYTICS_SDK_BUDGET_BYTES) {
    throw new Error(
      `Analytics must load from a runtime under ${ANALYTICS_ENTRY_BUDGET_BYTES} bytes ` +
        `and an SDK under ${ANALYTICS_SDK_BUDGET_BYTES} bytes.`,
    );
  }
  return [
    ["analytics.js", runtime],
    [sdkName, sdk],
  ];
}

export function injectAnalytics(html) {
  if (!html.includes("</head>")) throw new Error("Analytics needs a document head.");
  return html.replace("</head>", `${ANALYTICS_SCRIPT_TAG}</head>`);
}
