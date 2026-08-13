import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import {ThemeProvider} from "@/components/theme-provider.tsx";
import { setupI18n } from './lib/i18n';
import Routes from "@/routes.tsx";

setupI18n().then(() => {
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <ThemeProvider>
        <Routes />
      </ThemeProvider>
    </React.StrictMode>,
  );
});
