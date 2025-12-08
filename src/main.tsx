import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./global.css";
import App from "./App.tsx";

import { logTraceIdsForDev } from "@/utils/correlation";
import { envConfig } from "@/configs/env";

// Dev-only: log once so engineers can trace across FE↔BE↔storage
if (envConfig?.DEBUG) {
	logTraceIdsForDev();
}

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<App />
	</StrictMode>
);
