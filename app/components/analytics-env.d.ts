// Values the GitHub Pages export defines when it bundles analytics-entry.ts.
interface ImportMetaEnv {
  readonly VITE_POSTHOG_PROJECT_TOKEN?: string;
  readonly VITE_POSTHOG_HOST?: string;
  readonly VITE_SITE_ORIGIN?: string;
  readonly VITE_POSTHOG_SDK_SRC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
