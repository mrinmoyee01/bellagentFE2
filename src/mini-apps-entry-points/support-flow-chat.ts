export {};

declare global {
	interface Window {
		// Add any global variables if needed
	}
}

(function () {
	const scriptEl = document.currentScript as HTMLScriptElement | null;
	if (!scriptEl) {
		console.warn("support-flow-chat: script element not found.");
		return;
	}

	const botSlug = scriptEl.getAttribute("data-bot-slug") || "support-flow-chat";
	const agentId = scriptEl.getAttribute("data-agent-id") || botSlug;
	const agentName = scriptEl.getAttribute("data-agent-name") || "AI Support";
	const widgetPathAttr = scriptEl.getAttribute("data-widget-path") || "/support-flow-chat/index.html";

	// Safe URL construction
	const scriptUrl = new URL(scriptEl.src, window.location.href);
	const widgetUrl = new URL(widgetPathAttr, scriptUrl.origin).href;

	const PANEL_ID = `support-flow-chat-panel-${botSlug}`;
	const IFRAME_ID = `${PANEL_ID}-iframe`;
	const BUTTON_ID = `${PANEL_ID}-launcher`;

	function getThreadKey(): string {
		try {
			const keyName = `support_flow_thread_${botSlug}`;
			const cached = localStorage.getItem(keyName);
			if (cached) return cached;
			const next = Math.random().toString(36).slice(2, 11);
			localStorage.setItem(keyName, next);
			return next;
		} catch {
			return Math.random().toString(36).slice(2, 11);
		}
	}

	function createWidget(): HTMLElement | null {
		let panel = document.getElementById(PANEL_ID) as HTMLDivElement | null;
		if (panel) return panel;

		// Inject styles for the spinner
		const style = document.createElement("style");
		style.innerHTML = `
      @keyframes bellagent-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      .bellagent-loader {
        border: 4px solid #f3f3f3;
        border-top: 4px solid #602cfb;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: bellagent-spin 1s linear infinite;
        box-sizing: border-box;
      }
    `;
		document.head.appendChild(style);

		panel = document.createElement("div");
		panel.id = PANEL_ID;
		panel.style.position = "fixed";
		panel.style.bottom = "70px";
		panel.style.right = "20px";
		panel.style.width = "420px";
		panel.style.height = "560px";
		panel.style.border = "none";
		panel.style.overflow = "hidden";
		panel.style.display = "none";
		panel.style.opacity = "0";
		panel.style.transform = "translateY(14px)";
		panel.style.transition = "opacity 180ms ease, transform 220ms cubic-bezier(.2,.8,.2,1)";
		panel.style.borderRadius = "18px";
		panel.style.boxShadow = "0 18px 48px rgba(18, 38, 63, 0.25)";
		panel.style.background = "transparent";
		panel.style.zIndex = "99999";
		document.body.appendChild(panel);

		const iframe = document.createElement("iframe");
		iframe.id = IFRAME_ID;
		iframe.style.width = "100%";
		iframe.style.height = "100%";
		iframe.style.border = "0";
		iframe.setAttribute("title", "Support Flow Chat");
		iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
		panel.appendChild(iframe);

		// Create a loader container that sits where the button will be
		const loaderContainer = document.createElement("div");
		loaderContainer.style.position = "fixed";
		loaderContainer.style.bottom = "15px";
		loaderContainer.style.right = "20px";
		loaderContainer.style.width = "56px";
		loaderContainer.style.height = "56px";
		loaderContainer.style.display = "flex";
		loaderContainer.style.alignItems = "center";
		loaderContainer.style.justifyContent = "center";
		loaderContainer.style.zIndex = "100000";

		// Aggressive styling to prevent white box
		loaderContainer.style.setProperty("background", "transparent", "important");
		loaderContainer.style.setProperty("box-shadow", "none", "important");
		loaderContainer.style.setProperty("border", "none", "important");
		loaderContainer.style.setProperty("border-radius", "50%", "important");

		// Add global loader class
		const loader = document.createElement("div");
		loader.className = "bellagent-loader";
		// Add inline styles to ensure visibility before CSS loads
		loader.style.width = "30px";
		loader.style.height = "30px";
		loader.style.border = "4px solid #f3f3f3";
		loader.style.borderTop = "4px solid #602cfb";
		loader.style.borderRadius = "50%";
		loaderContainer.appendChild(loader);
		document.body.appendChild(loaderContainer);

		const button = document.createElement("button");
		button.id = BUTTON_ID;
		button.type = "button";
		button.innerHTML = "💬";
		button.style.position = "fixed";
		button.style.bottom = "15px";
		button.style.right = "20px";
		button.style.width = "56px";
		button.style.height = "56px";
		button.style.borderRadius = "50%";
		button.style.border = "none";
		button.style.backgroundColor = "#602cfb";
		button.style.color = "#fff";
		button.style.fontSize = "24px";
		button.style.cursor = "pointer";
		button.style.zIndex = "100000";
		button.style.boxShadow = "0 12px 30px rgba(96, 44, 251, 0.35)";
		button.style.transition = "transform 160ms ease, box-shadow 160ms ease";
		button.setAttribute("aria-label", "Open chat");
		button.setAttribute("aria-expanded", "false");
		button.style.display = "none";

		button.addEventListener("mouseenter", () => {
			button.style.transform = "translateY(-2px)";
		});
		button.addEventListener("mouseleave", () => {
			button.style.transform = "translateY(0)";
		});

		document.body.appendChild(button);

		// Preload Logic
		const params = new URLSearchParams();
		params.set("bot", botSlug);
		params.set("agentId", agentId);
		params.set("agentName", agentName);
		params.set("thread", getThreadKey());
		params.set("page", window.location.href);
		const src = `${widgetUrl}?${params.toString()}`;
		iframe.src = src;

		// Listen for ready message
		window.addEventListener("message", (event) => {
			if (event.data && event.data.type === "bellagent-chat-ready") {
				loaderContainer.style.display = "none";
				button.style.display = "block";
			}
		});

		let closingTimer: number | null = null;
		function openPanel() {
			if (closingTimer) {
				clearTimeout(closingTimer);
				closingTimer = null;
			}
			if (!panel) return;
			panel.style.display = "block";
			requestAnimationFrame(() => {
				if (panel) {
					panel.style.opacity = "1";
					panel.style.transform = "translateY(0)";
				}
			});
			button.setAttribute("aria-expanded", "true");
		}

		function closePanel() {
			if (!panel) return;
			panel.style.opacity = "0";
			panel.style.transform = "translateY(14px)";
			button.setAttribute("aria-expanded", "false");
			closingTimer = window.setTimeout(() => {
				if (panel) panel.style.display = "none";
			}, 220);
		}

		button.addEventListener("click", () => {
			if (!panel) return;
			const isOpen = panel.style.display === "block";
			if (!isOpen) {
				openPanel();
			} else {
				closePanel();
			}
		});

		return panel;
	}

	createWidget();
})();
