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

	// src/mini-apps-entry-points/embed.tsx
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
		const widgetPathAttr = scriptEl.getAttribute("data-widget-path") || "/chat-bot/index.html";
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
					},
				},
				/* @__PURE__ */ AppJSX.h(
					"svg",
					{
						width: "24",
						height: "24",
						viewBox: "0 0 32 32",
						fill: "none",
						xmlns: "http://www.w3.org/2000/svg",
					},
					/* @__PURE__ */ AppJSX.h(
						"g",
						{ "clip-path": "url(#clip0_2833_5)" },
						/* @__PURE__ */ AppJSX.h("path", {
							d: "M9.85583 2.68164C9.80031 2.69823 9.74478 2.71482 9.68758 2.73191C7.50425 3.39567 5.47876 4.50998 3.82625 6.09043C3.76188 6.15196 3.69719 6.21317 3.63222 6.27408C1.90881 7.89375 0.790453 10.024 0.230825 12.3066C0.217411 12.3611 0.203997 12.4155 0.190176 12.4716C-0.205292 14.1646 -0.174074 16.1198 0.230825 17.8066C0.242195 17.8563 0.253565 17.9059 0.26528 17.957C0.795733 20.2257 2.02694 22.1288 3.60583 23.8066C3.64434 23.8478 3.68285 23.889 3.72252 23.9314C4.80919 25.0571 6.20148 25.8927 7.60583 26.5566C7.64451 26.5752 7.68319 26.5937 7.72304 26.6127C11.2482 28.2845 15.4388 28.5796 19.2543 28.002C19.3216 27.9918 19.3889 27.9817 19.4583 27.9712C19.7772 27.9206 20.0876 27.8609 20.399 27.7754C20.9504 27.6038 20.9504 27.6038 21.4879 27.7185C21.6332 27.8547 21.7616 27.9967 21.8902 28.1484C22.0593 28.3271 22.2619 28.4591 22.4652 28.5957C22.508 28.6245 22.5508 28.6534 22.595 28.6831C24.0559 29.6493 25.6661 30.1347 27.4208 30.1252C27.4837 30.1252 27.5466 30.1251 27.6115 30.125C27.8101 30.1246 28.0087 30.1238 28.2074 30.1231C28.343 30.1227 28.4787 30.1225 28.6144 30.1222C28.9449 30.1215 29.2753 30.1205 29.6058 30.1191C29.4848 29.8534 29.3003 29.6783 29.0919 29.479C29.0122 29.4012 28.9326 29.3234 28.853 29.2456C28.7284 29.1245 28.6036 29.0036 28.4783 28.8833C27.3844 27.8311 26.7876 26.7349 26.4808 25.2441C26.5247 25.2292 26.5686 25.2142 26.6139 25.1987C28.7674 24.2436 30.5179 21.6142 31.3444 19.4879C31.7256 18.4635 31.9869 17.3765 31.9935 16.28C31.9942 16.2068 31.9942 16.2068 31.9949 16.1321C32.0089 14.1195 32.0089 14.1195 31.7933 13.2441C31.7809 13.1911 31.7685 13.1381 31.7557 13.0835C31.2639 11.0174 30.3091 9.10202 28.9183 7.49414C28.8772 7.44605 28.836 7.39795 28.7936 7.34839C28.0911 6.54766 27.339 5.81273 26.4808 5.18164C26.4117 5.12942 26.3426 5.07718 26.2735 5.02491C21.7012 1.61347 15.2173 1.07133 9.85583 2.68164Z",
							fill: "white",
						})
					),
					/* @__PURE__ */ AppJSX.h(
						"defs",
						null,
						/* @__PURE__ */ AppJSX.h(
							"clipPath",
							{ id: "clip0_2833_5" },
							/* @__PURE__ */ AppJSX.h("rect", {
								width: "32",
								height: "32",
								fill: "white",
								transform: "matrix(-1 0 0 1 32 0)",
							})
						)
					)
				)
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
					button.style.display = "block";
				}
			});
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
