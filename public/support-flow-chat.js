(() => {
	// src/mini-apps-entry-points/support-flow-chat.ts
	(function () {
		const scriptEl = document.currentScript;
		if (!scriptEl) {
			console.warn("support-flow-chat: script element not found.");
			return;
		}
		const botSlug = scriptEl.getAttribute("data-bot-slug") || "support-flow-chat";
		const agentId = scriptEl.getAttribute("data-agent-id") || botSlug;
		const agentName = scriptEl.getAttribute("data-agent-name") || "AI Support";
		const widgetPathAttr = scriptEl.getAttribute("data-widget-path") || "/support-flow-chat/index.html";
		const scriptUrl = new URL(scriptEl.src, window.location.href);
		const widgetUrl = new URL(widgetPathAttr, scriptUrl.origin).href;
		const PANEL_ID = `support-flow-chat-panel-${botSlug}`;
		const IFRAME_ID = `${PANEL_ID}-iframe`;
		const BUTTON_ID = `${PANEL_ID}-launcher`;
		function getThreadKey() {
			try {
				const keyName = `support_flow_thread_${botSlug}`;
				const cached = localStorage.getItem(keyName);
				if (cached) return cached;
				const next = Math.random().toString(36).slice(2, 11);
				localStorage.setItem(keyName, next);
				return next;
			} catch (e) {
				return Math.random().toString(36).slice(2, 11);
			}
		}
		if (document.getElementById(PANEL_ID)) {
			return;
		}
		const panel = document.createElement("div");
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
		const iframe = document.createElement("iframe");
		iframe.id = IFRAME_ID;
		iframe.style.width = "100%";
		iframe.style.height = "100%";
		iframe.style.border = "0";
		iframe.setAttribute("title", "Support Flow Chat");
		iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
		panel.appendChild(iframe);
		const button = document.createElement("button");
		button.id = BUTTON_ID;
		button.type = "button";
		button.innerHTML = "\u{1F4AC}";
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
		button.addEventListener("mouseenter", () => {
			button.style.transform = "translateY(-2px)";
		});
		button.addEventListener("mouseleave", () => {
			button.style.transform = "translateY(0)";
		});
		document.body.appendChild(panel);
		document.body.appendChild(button);
		const showPanel = () => {
			panel.style.display = "block";
			requestAnimationFrame(() => {
				panel.style.opacity = "1";
				panel.style.transform = "translateY(0)";
			});
			button.setAttribute("aria-expanded", "true");
		};
		const hidePanel = () => {
			panel.style.opacity = "0";
			panel.style.transform = "translateY(14px)";
			button.setAttribute("aria-expanded", "false");
			setTimeout(() => {
				panel.style.display = "none";
			}, 220);
		};
		button.addEventListener("click", () => {
			const isOpen = panel.style.display === "block";
			if (isOpen) {
				hidePanel();
				return;
			}
			showPanel();
			const params = new URLSearchParams();
			params.set("bot", botSlug);
			params.set("agentId", agentId);
			params.set("agentName", agentName);
			params.set("thread", getThreadKey());
			params.set("page", window.location.href);
			const src = `${widgetUrl}?${params.toString()}`;
			if (iframe.src !== src) {
				iframe.src = src;
			}
		});
	})();
})();
