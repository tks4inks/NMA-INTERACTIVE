import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource/zilla-slab/latin-600.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { ErrorScreen } from "./app/ErrorScreen";
import "./app/theme.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
);
