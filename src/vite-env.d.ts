/// <reference types="vite/client" />

// Typed view of the env vars the platform injects. Vite inlines
// `import.meta.env` at build time; without this declaration `tsc`
// (the commit-gate typecheck) errors with TS2339 "Property 'env' does
// not exist on type 'ImportMeta'". All keys are optional — they're only
// present after "Add backend" promotes the SPA to SPA + Backend mode,
// or when the workspace wires the error bridge.
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_OODA_ERROR_TOKEN?: string;
  readonly VITE_OODA_ERROR_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
