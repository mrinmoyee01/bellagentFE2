(() => {
	// src/mini-apps-entry-points/dom-factory.ts
	function h(tag, props, ...children) {
		props = props || {};
		const childNodes = children.flat(Infinity);
		if (typeof tag === "function") {
			return tag(props, childNodes);
		}
		const element = document.createElement(tag);
		for (const key in props) {
			if (key === "style" && typeof props[key] === "object") {
				Object.assign(element.style, props[key]);
			} else if (key.startsWith("on") && typeof props[key] === "function") {
				const eventName = key.substring(2).toLowerCase();
				element.addEventListener(eventName, props[key]);
			} else if (key === "className") {
				element.setAttribute("class", props[key]);
			} else if (key === "innerHTML") {
				element.innerHTML = props[key];
			} else if (props[key] !== null && props[key] !== void 0 && props[key] !== false) {
				element.setAttribute(key, String(props[key]));
			}
		}
		childNodes.forEach((child) => {
			if (child === null || child === void 0 || child === false) return;
			if (child instanceof Node) {
				element.appendChild(child);
			} else {
				element.appendChild(document.createTextNode(String(child)));
			}
		});
		return element;
	}
	function Fragment(_, children) {
		const fragment = document.createDocumentFragment();
		const childNodes = children.flat(Infinity);
		childNodes.forEach((child) => {
			if (child === null || child === void 0 || child === false) return;
			if (child instanceof Node) {
				fragment.appendChild(child);
			} else {
				fragment.appendChild(document.createTextNode(String(child)));
			}
		});
		return fragment;
	}
	var AppJSX = {
		h,
		Fragment,
	};

	// src/mini-apps-entry-points/web-chat-v2.tsx
	(function () {
		const BOT_WIDGET_ID = "chatbot-widget";
		const BOT_IFRAME_ID = "chatbot-iframe";
		const scriptEl = document.currentScript;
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
		function getThreadKey() {
			if (!botSlug) return "default_thread";
			const key = localStorage.getItem("chat_thread_" + botSlug);
			if (key) return key;
			const newKey = Math.random().toString(36).substr(2, 9);
			localStorage.setItem("chat_thread_" + botSlug, newKey);
			return newKey;
		}
		function createWidget() {
			let panel = document.getElementById(BOT_WIDGET_ID);
			if (panel) return panel;
			const style = /* @__PURE__ */ AppJSX.h("style", {
				innerHTML: `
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
    `,
			});
			document.head.appendChild(style);
			const iframe = /* @__PURE__ */ AppJSX.h("iframe", {
				id: BOT_IFRAME_ID,
				style: {
					width: "100%",
					height: "100%",
					border: "none",
				},
				title: "AI Chatbot",
				referrerPolicy: "no-referrer-when-downgrade",
			});
			panel = /* @__PURE__ */ AppJSX.h(
				"div",
				{
					id: BOT_WIDGET_ID,
					style: {
						position: "fixed",
						bottom: "65px",
						right: "20px",
						width: "400px",
						height: "500px",
						border: "none",
						overflow: "hidden",
						display: "none",
						// default hidden
						zIndex: "99999",
						opacity: "0",
						transform: "translateY(12px)",
						transition: "opacity 180ms ease, transform 220ms cubic-bezier(.2,.8,.2,1)",
						borderRadius: "14px",
						boxShadow: "0 16px 40px rgba(0,0,0,0.18)",
						background: "transparent",
					},
				},
				iframe
			);
			document.body.appendChild(panel);
			const loaderContainer = /* @__PURE__ */ AppJSX.h(
				"div",
				{
					style: {
						position: "fixed",
						bottom: "10px",
						right: "10px",
						width: "50px",
						height: "50px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: "100000",
					},
				},
				/* @__PURE__ */ AppJSX.h("div", { className: "bellagent-loader" })
			);
			document.body.appendChild(loaderContainer);
			const button = /* @__PURE__ */ AppJSX.h(
				"button",
				{
					"aria-label": "Open chat",
					"aria-expanded": "false",
					style: {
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
						overflow: "hidden",
						// Ensures image fits nicely
						padding: 0,
					},
				},
				`\u{1F4AC}`
			);
			button.addEventListener("mouseenter", () => {
				button.style.transform = "translateY(-2px)";
			});
			button.addEventListener("mouseleave", () => {
				button.style.transform = "translateY(0)";
			});
			document.body.appendChild(button);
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
								button.style.boxShadow = `0 8px 24px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`;
							}
						}
						if (iconUrl) {
							button.innerHTML = "";
							const img = document.createElement("img");
							img.src = iconUrl;
							img.alt = "Chat Widget Icon";
							if (iconUrl.includes("message-dots-circle")) {
								img.style.width = "48px";
								img.style.height = "48px";
								img.style.filter = "brightness(0) invert(1)";
							} else {
								img.style.width = "100%";
								img.style.height = "100%";
								img.style.objectFit = "cover";
								img.style.borderRadius = "50%";
							}
							button.appendChild(img);
						} else {
							button.innerHTML = "\u{1F4AC}";
						}
					}
				}
			});
			function hexToRgb(hex) {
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
			let closingTimer = null;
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
				} else {
					closePanel();
				}
			});
			return panel;
		}
		createWidget();
	})();
})();
