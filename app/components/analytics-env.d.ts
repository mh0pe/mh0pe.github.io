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

// Set by the inline persona bootstrap (app/data/persona-bootstrap.ts) before any other script runs.
interface Window {
  readonly mhsPersona?: {
    readonly persona: string;
    readonly source: string | null;
    readonly variant: "control" | "personalized" | null;
    readonly visitor: "new" | "returning";
    readonly visits: number;
    readonly flag: string;
    readonly automated: boolean;
    readonly preview: boolean;
    readonly human: boolean;
    readonly enrolled: boolean;
    readonly applied: boolean;
  };
}
