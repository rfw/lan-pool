import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import {ThemeProvider} from "@/components/theme-provider.tsx";
import { setupI18n } from './lib/i18n';
import Share from "@/pages/Share";

setupI18n().then(() => {
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <ThemeProvider>
        <Share />
      </ThemeProvider>
    </React.StrictMode>,
  );
});
