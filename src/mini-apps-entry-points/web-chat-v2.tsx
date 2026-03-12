/** @jsx AppJSX.h */
/** @jsxFrag AppJSX.Fragment */
import { AppJSX } from "./dom-factory";
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
void AppJSX;

export {};

(function () {
	const BOT_WIDGET_ID = "chatbot-widget";
	const BOT_IFRAME_ID = "chatbot-iframe";

	const scriptEl = document.currentScript as HTMLScriptElement | null;

	if (!scriptEl) {
		console.warn(
			"BellAgent Embed: Script element not found. Ensure this script is loaded synchronously or has access to document.currentScript."
		);
		return;
	}

	const botSlug = scriptEl.getAttribute("data-bot-slug");
	const agentId = scriptEl.getAttribute("data-agent-id");
	const agentName = scriptEl.getAttribute("data-agent-name");

	const widgetPathAttr = scriptEl.getAttribute("data-widget-path") || "/web-chat-v2/index.html";
	const scriptSrc = new URL(scriptEl.src, window.location.href);
	const WIDGET_URL = new URL(widgetPathAttr, scriptSrc.origin).href;

	function getThreadKey(): string {
		if (!botSlug) return "default_thread";
		const key = localStorage.getItem("chat_thread_" + botSlug);
		if (key) return key;
		const newKey = Math.random().toString(36).substr(2, 9);
		localStorage.setItem("chat_thread_" + botSlug, newKey);
		return newKey;
	}

	function createWidget(): HTMLElement | null {
		let panel = document.getElementById(BOT_WIDGET_ID) as HTMLDivElement | null;
		if (panel) return panel;

		// Inject styles for the spinner
		const style = (
			<style
				// @ts-expect-error - innerHTML prop missing in type
				innerHTML={`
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
    `}
			/>
		) as unknown as HTMLStyleElement;
		document.head.appendChild(style);

		const iframe = (
			<iframe
				id={BOT_IFRAME_ID}
				style={{
					width: "100%",
					height: "100%",
					border: "none",
				}}
				title="AI Chatbot"
				referrerPolicy="no-referrer-when-downgrade"
			/>
		) as unknown as HTMLIFrameElement;

		panel = (
			<div
				id={BOT_WIDGET_ID}
				style={{
					position: "fixed",
					bottom: "65px",
					right: "20px",
					width: "400px",
					height: "500px",
					border: "none",
					overflow: "hidden",
					display: "none", // default hidden
					zIndex: "99999",
					opacity: "0",
					transform: "translateY(12px)",
					transition: "opacity 180ms ease, transform 220ms cubic-bezier(.2,.8,.2,1)",
					borderRadius: "14px",
					boxShadow: "0 16px 40px rgba(0,0,0,0.18)",
					background: "transparent",
				}}
			>
				{iframe as any}
			</div>
		) as unknown as HTMLDivElement;
		document.body.appendChild(panel);

		// Create a loader container that sits where the button will be
		const loaderContainer = (
			<div
				style={{
					position: "fixed",
					bottom: "10px",
					right: "10px",
					width: "50px",
					height: "50px",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					zIndex: "100000",
				}}
			>
				<div className="bellagent-loader" />
			</div>
		) as unknown as HTMLDivElement;
		document.body.appendChild(loaderContainer);

		// Create the button but hide it initially
		const button = (
			<button
				aria-label="Open chat"
				aria-expanded="false"
				style={{
					position: "fixed",
					bottom: "10px",
					right: "10px",
					width: "50px",
					height: "50px",
					borderRadius: "50%",
					border: "none",
					outline: "none",
					backgroundColor: "#602cfb",
					color: "#fff",
					fontSize: "24px",
					cursor: "pointer",
					zIndex: "100000",
					boxShadow: "0 8px 24px rgba(96,44,251,0.35)",
					transition: "transform 160ms ease, box-shadow 160ms ease",
					display: "none",
					alignItems: "center",
					justifyContent: "center",
					overflow: "hidden", // Ensures image fits nicely
					padding: 0,
				}}
			>
				{`💬`}
			</button>
		) as unknown as HTMLButtonElement;

		// Add interactions
		button.addEventListener("mouseenter", () => {
			button.style.transform = "translateY(-2px)";
		});
		button.addEventListener("mouseleave", () => {
			button.style.transform = "translateY(0)";
		});
		document.body.appendChild(button);

		// Preload Logic: Start loading iframe immediately
		const threadKey = getThreadKey();
		const pageUrl = location.href;
		const params = new URLSearchParams({
			bot: botSlug || "",
			thread: threadKey,
			page: pageUrl,
		});
		if (agentId) params.set("agentId", agentId);
		if (agentName) params.set("agentName", agentName);

		const src = `${WIDGET_URL}?${params.toString()}`;
		iframe.src = src;

		// Listen for ready message
		window.addEventListener("message", (event) => {
			if (event.data && event.data.type === "bellagent-chat-ready") {
				loaderContainer.style.display = "none";
				button.style.display = "flex";

				// Apply widget customization if passed
				if (event.data.config) {
					const { theme, iconUrl } = event.data.config;

					// Customize the button using theme colors
					if (theme && theme.botMessageBg && theme.botMessageText) {
						button.style.backgroundColor = theme.botMessageBg;
						button.style.color = theme.botMessageText;
						// Match shadow to button color with opacity
						const rgb = hexToRgb(theme.botMessageBg);
						if (rgb) {
							button.style.boxShadow = `0 8px 24px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`;
						}
					}

					if (iconUrl) {
						// Render an image instead of text
						button.innerHTML = "";
						const img = document.createElement("img");
						img.src = iconUrl;
						img.alt = "Chat Widget Icon";

						// Some specific logic for default icon vs uploaded image to maintain UI
						if (iconUrl.includes("message-dots-circle")) {
							img.style.width = "48px";
							img.style.height = "48px";
							img.style.filter = "brightness(0) invert(1)"; // To make default black SVG white (optional, adjust if needed based on design)
						} else {
							img.style.width = "100%";
							img.style.height = "100%";
							img.style.objectFit = "cover";
							img.style.borderRadius = "50%";
						}

						button.appendChild(img);
					} else {
						// Ensure the icon is the default bubble if no image
						button.innerHTML = "💬";
					}
				}
			}
		});

		// Helper function for shadow
		function hexToRgb(hex: string) {
			const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
			hex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
			const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
			return result
				? {
						r: parseInt(result[1], 16),
						g: parseInt(result[2], 16),
						b: parseInt(result[3], 16),
					}
				: null;
		}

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
			panel.style.transform = "translateY(12px)";
			button.setAttribute("aria-expanded", "false");
			closingTimer = window.setTimeout(() => {
				if (panel) panel.style.display = "none";
			}, 220);
		}

		button.addEventListener("click", () => {
			if (!panel) return;
			const visible = panel.style.display === "block";
			if (!visible) {
				openPanel();
				// Iframe is already preloaded!
			} else {
				closePanel();
			}
		});

		return panel;
	}

	createWidget();
})();
