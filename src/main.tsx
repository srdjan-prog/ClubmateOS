import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "@/App";
import "@/styles/globals.css";
// Side-effect import: wires the workspace's Storage tab to this SPA's
// localStorage/sessionStorage. No-op when the page is opened standalone
// outside the vibecoding workspace iframe. Keep this import — removing
// it will break the Storage tab.
import "@/lib/ooda-storage-bridge";
// Side-effect import: captures window.onerror / unhandledrejection and
// ships batches to the platform's error-capture endpoint so the
// workspace ErrorsPanel + "Fix with agent" can act on them. No-op when
// the SPA runs standalone with no VITE_OODA_ERROR_TOKEN set.
import "@/lib/ooda-error-bridge";

// BrowserRouter is wired with `basename = import.meta.env.BASE_URL` so
// every <Link> + useNavigate() call automatically scopes to the vibe
// preview prefix (/api/vibe/apps/<id>/preview/) when the iframe is
// served through the platform's reverse proxy. Without this, the LLM
// generates absolute <Link to="/about"> hrefs that escape the prefix
// and the iframe lands on the platform's workspace UI (blocked by
// X-Frame-Options). When the SPA runs standalone (vite preview / r2
// publish), Vite sets BASE_URL to "/" so navigation works unchanged.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
