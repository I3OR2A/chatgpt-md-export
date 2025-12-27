// content.js
console.log('[CGPT-MD] content script loaded:', location.href);

// TurndownService 由 lib/turndown.js 注入後提供
const turndownService = new TurndownService({
    codeBlockStyle: 'fenced'
});

// 讓 turndown 盡量保留 code fence 語意
turndownService.addRule('fencedCodeBlocks', {
    filter: function (node) {
        return (
            node.nodeName === 'PRE' &&
            node.firstChild &&
            node.firstChild.nodeName === 'CODE'
        );
    },
    replacement: function (content, node) {
        const code = node.textContent || '';
        return '\n```' + '\n' + code.replace(/\n$/, '') + '\n```\n';
    }
});

function isVisibleInViewport(el) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const vw = window.innerWidth || document.documentElement.clientWidth;
    return r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
}

// 找到對話容器（用 class* 片段匹配）
function getMainContainer() {
    return (
        document.querySelector('div[class*="@container/main"][class*="flex-col"]') ||
        document.querySelector('div[class*="@container/main"]') ||
        document.querySelector('main')
    );
}

// 找出所有 message nodes（ChatGPT 常見：data-message-author-role）
function getAllMessageNodes(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll('[data-message-author-role]'));
}

// 取得 message 內容節點（不同版本 DOM 可能不同）
function getMessageBody(node) {
    return (
        node.querySelector('.markdown') ||
        node.querySelector('.prose') ||
        node.querySelector('[data-message-content]') ||
        node
    );
}

// 匯出全部對話（可選只匯出可見）
function exportAll({ onlyVisible = false } = {}) {
    const container = getMainContainer();
    const nodes = getAllMessageNodes(container);
    const targetNodes = onlyVisible ? nodes.filter(isVisibleInViewport) : nodes;

    let html = '';

    for (const n of targetNodes) {
        const role = n.getAttribute('data-message-author-role') || 'unknown';
        const body = getMessageBody(n);
        if (!body) continue;

        html += `<h3>${role}</h3>\n`;
        html += body.innerHTML;
        html += '<hr/>\n';
    }

    const markdown = html ? turndownService.turndown(html) : '';
    return markdown.trim();
}

// ✅ 匯出「最後一個可見 assistant」（不要 user）
function exportLastVisibleAssistantOnly() {
    const container = getMainContainer();
    const nodes = getAllMessageNodes(container);

    // 只看 role=assistant 且目前可見的
    const visibleAssistants = nodes
        .filter((n) => n.getAttribute('data-message-author-role') === 'assistant')
        .filter(isVisibleInViewport);

    const last = visibleAssistants[visibleAssistants.length - 1];
    if (!last) return '';

    const body = getMessageBody(last);
    const html = body ? body.innerHTML : '';
    const markdown = html ? turndownService.turndown(html) : '';
    return markdown.trim();
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    try {
        if (msg?.type === 'CHATGPT_TO_MD') {
            const mode = msg.mode || 'all'; // 'all' | 'last_visible_assistant'
            const onlyVisible = !!msg.onlyVisible;

            let markdown = '';
            if (mode === 'last_visible_assistant') {
                markdown = exportLastVisibleAssistantOnly();
            } else {
                markdown = exportAll({ onlyVisible });
            }

            sendResponse({ ok: true, markdown });
            return true;
        }
    } catch (e) {
        sendResponse({ ok: false, error: String(e) });
        return true;
    }

    // 不是我們的訊息就不處理
    return false;
});
