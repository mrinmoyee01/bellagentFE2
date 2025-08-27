// public/embed.js
(function () {
  const BOT_WIDGET_ID = 'chatbot-widget';
  const BOT_IFRAME_ID = 'chatbot-iframe';
  const scriptEl = document.currentScript;

  const botSlug = scriptEl.getAttribute('data-bot-slug');
  const agentId = scriptEl.getAttribute('data-agent-id');
  const agentName = scriptEl.getAttribute('data-agent-name');

  // NEW: resolve widget URL safely
  const widgetPathAttr = scriptEl.getAttribute('data-widget-path') || '/chat-bot/index.html';
  const scriptSrc = new URL(scriptEl.src, window.location.href);
  const WIDGET_URL = new URL(widgetPathAttr, scriptSrc.origin).href; // absolute URL, no trailing slash

  function getThreadKey() {
    const key = localStorage.getItem('chat_thread_' + botSlug);
    if (key) return key;
    const newKey = Math.random().toString(36).substr(2, 9);
    localStorage.setItem('chat_thread_' + botSlug, newKey);
    return newKey;
  }

  function createWidget() {
    let panel = document.getElementById(BOT_WIDGET_ID);
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = BOT_WIDGET_ID;
    panel.style.position = 'fixed';
    panel.style.bottom = '20px';
    panel.style.right = '20px';
    panel.style.width = '400px';
    panel.style.height = '500px';
    panel.style.border = '1px solid #ccc';
    panel.style.borderRadius = '8px';
    panel.style.overflow = 'hidden';
    panel.style.display = 'none';
    panel.style.zIndex = '99999';
    document.body.appendChild(panel);

    const iframe = document.createElement('iframe');
    iframe.id = BOT_IFRAME_ID;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.setAttribute('title', 'AI Chatbot');
    iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    panel.appendChild(iframe);

    const button = document.createElement('button');
    button.innerText = '💬';
    button.style.position = 'fixed';
    button.style.bottom = '20px';
    button.style.right = '20px';
    button.style.width = '50px';
    button.style.height = '50px';
    button.style.borderRadius = '50%';
    button.style.border = 'none';
    button.style.backgroundColor = '#1976d2';
    button.style.color = '#fff';
    button.style.fontSize = '24px';
    button.style.cursor = 'pointer';
    button.style.zIndex = '100000';
    document.body.appendChild(button);

    button.addEventListener('click', () => {
      const visible = panel.style.display === 'block';
      panel.style.display = visible ? 'none' : 'block';
      if (!visible) {
        const threadKey = getThreadKey();
        const pageUrl = location.href;
        const params = new URLSearchParams({
          bot: botSlug,
          thread: threadKey,
          page: pageUrl
        });
        if (agentId) params.set('agentId', agentId);
        if (agentName) params.set('agentName', agentName);

        const src = `${WIDGET_URL}?${params.toString()}`; // always absolute
        if (iframe.src !== src) iframe.src = src;
      }
    });

    return panel;
  }

  createWidget();
})();
