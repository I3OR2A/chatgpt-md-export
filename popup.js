// popup.js
const exportBtn = document.getElementById('export');
const copyBtn = document.getElementById('copy');
const downloadBtn = document.getElementById('download');
const output = document.getElementById('output');
const modeSelect = document.getElementById('mode');

function makeFilename() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `chatgpt-export-${yyyy}${mm}${dd}-${hh}${mi}.md`;
}

async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
}

exportBtn.addEventListener('click', async () => {
    output.value = '讀取中…';

    const tab = await getActiveTab();
    if (!tab?.id) {
        output.value = '找不到目前分頁';
        return;
    }

    const mode = modeSelect.value;

    chrome.tabs.sendMessage(
        tab.id,
        { type: 'CHATGPT_TO_MD', mode, onlyVisible: false },
        (response) => {
            if (chrome.runtime.lastError) {
                output.value =
                    '無法從這個頁面讀取內容。\n\n' +
                    '請確認：\n' +
                    '1) 目前頁面是 chat.openai.com 或 chatgpt.com\n' +
                    '2) Extension 更新後有重新整理 ChatGPT 頁面\n' +
                    '3) manifest.json 的 matches/host_permissions 有包含目前網址';
                return;
            }

            if (!response?.ok) {
                output.value = `匯出失敗：${response?.error || 'unknown error'}`;
                return;
            }

            output.value = response.markdown || '(沒有抓到內容)';
        }
    );
});

copyBtn.addEventListener('click', async () => {
    if (!output.value) return;
    try {
        await navigator.clipboard.writeText(output.value);
        copyBtn.textContent = '✅ 已複製';
        setTimeout(() => (copyBtn.textContent = '複製'), 900);
    } catch (e) {
        copyBtn.textContent = '❌ 失敗';
        setTimeout(() => (copyBtn.textContent = '複製'), 900);
    }
});

downloadBtn.addEventListener('click', () => {
    const text = output.value || '';
    if (!text.trim()) return;

    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download(
        {
            url,
            filename: makeFilename(),
            saveAs: true
        },
        () => {
            // 釋放 URL（稍等一下避免下載還沒開始）
            setTimeout(() => URL.revokeObjectURL(url), 3000);
        }
    );
});
