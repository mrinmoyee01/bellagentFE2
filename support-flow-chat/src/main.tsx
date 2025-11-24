import React from "react";
import ReactDOM from "react-dom/client";

import ChatWidget from "./ChatWidget";

const root = document.getElementById("root");

if (!root) {
	throw new Error("support-flow-chat: root element missing");
}

const search = new URLSearchParams(window.location.search);

const config = {
	agentId: search.get("agentId") || search.get("bot") || "",
	agentName: search.get("agentName") || undefined,
	botSlug: search.get("bot") || undefined,
	pageUrl: search.get("page") || window.location.href,
};

ReactDOM.createRoot(root).render(
	<React.StrictMode>
		<ChatWidget config={config} />
	</React.StrictMode>
);
