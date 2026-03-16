/** @jsx AppJSX.h */
/** @jsxFrag AppJSX.Fragment */
import { AppJSX } from "./dom-factory";
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
void AppJSX;

export {};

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
				id={IFRAME_ID}
				style={{
					width: "100%",
					height: "100%",
					border: "0",
				}}
				title="Support Flow Chat"
				referrerPolicy="no-referrer-when-downgrade"
			/>
		) as unknown as HTMLIFrameElement;

		panel = (
			<div
				id={PANEL_ID}
				style={{
					position: "fixed",
					bottom: "70px",
					right: "20px",
					width: "420px",
					maxWidth: "calc(100% - 40px)",
					height: "540px",
					border: "none",
					overflow: "hidden",
					display: "none",
					opacity: "0",
					transform: "translateY(14px)",
					transition: "opacity 180ms ease, transform 220ms cubic-bezier(.2,.8,.2,1)",
					borderRadius: "18px",
					boxShadow: "0 18px 48px rgba(18, 38, 63, 0.25)",
					background: "transparent",
					zIndex: "99999",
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
					bottom: "15px",
					right: "20px",
					width: "56px",
					height: "56px",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					zIndex: "100000",
				}}
			>
				<div
					className="bellagent-loader"
					style={{
						width: "30px",
						height: "30px",
						border: "4px solid #f3f3f3",
						borderTop: "4px solid #602cfb",
						borderRadius: "50%",
					}}
				/>
			</div>
		) as unknown as HTMLDivElement;
		// Aggressive styling to prevent white box
		loaderContainer.style.setProperty("background", "transparent", "important");
		loaderContainer.style.setProperty("box-shadow", "none", "important");
		loaderContainer.style.setProperty("border", "none", "important");
		loaderContainer.style.setProperty("border-radius", "50%", "important");

		document.body.appendChild(loaderContainer);

		const button = (
			<button
				id={BUTTON_ID}
				type="button"
				// @ts-expect-error - innerHTML prop missing in type
				innerHTML="💬"
				aria-label="Open chat"
				aria-expanded="false"
				style={{
					position: "fixed",
					bottom: "15px",
					right: "20px",
					width: "56px",
					height: "56px",
					borderRadius: "50%",
					border: "none",
					backgroundColor: "#602cfb",
					color: "#fff",
					fontSize: "24px",
					cursor: "pointer",
					zIndex: "100000",
					boxShadow: "0 12px 30px rgba(96, 44, 251, 0.35)",
					transition: "transform 160ms ease, box-shadow 160ms ease",
					display: "none",
					alignItems: "center",
					justifyContent: "center",
					overflow: "hidden", // Ensures image fits nicely
					padding: 0,
				}}
			/>
		) as unknown as HTMLButtonElement;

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
				button.style.display = "flex";

				if (event.data.config) {
					const { theme, iconUrl } = event.data.config;
					if (theme && theme.botMessageBg && theme.botMessageText) {
						button.style.backgroundColor = theme.botMessageBg;
						button.style.color = theme.botMessageText;
						const rgb = hexToRgb(theme.botMessageBg);
						if (rgb) {
							button.style.boxShadow = `0 12px 30px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`;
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
