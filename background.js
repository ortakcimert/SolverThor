chrome.commands.onCommand.addListener(async (command) => {
  if (command === "start-capture") {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) startSelection(tab.id);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "START_CAPTURE") {
    startSelection(message.tabId);
    return;
  }

  if (message.action === "CAPTURE_AREA") {
    handleCaptureAndSolve(sender.tab.id, sender.tab.windowId, message.area)
      .then((result) => sendResponse({ success: true, text: result }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true;
  }
});

async function startSelection(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
  } catch (e) {
    console.error("Solverthor script yüklenemedi:", e);
  }
}

async function handleCaptureAndSolve(tabId, windowId, area) {
  const { geminiApiKey, geminiModel } = await chrome.storage.local.get([
    "geminiApiKey",
    "geminiModel"
  ]);

  if (!geminiApiKey) {
    throw new Error("Önce Solverthor penceresinden Gemini API anahtarını girip kaydet.");
  }

  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: "png" });

  const [{ result: croppedBase64 }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (imgUrl, rect) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const dpr = rect.devicePixelRatio || 1;
          canvas.width = Math.max(1, Math.round(rect.width * dpr));
          canvas.height = Math.max(1, Math.round(rect.height * dpr));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(
            img,
            rect.left * dpr,
            rect.top * dpr,
            rect.width * dpr,
            rect.height * dpr,
            0,
            0,
            canvas.width,
            canvas.height
          );
          resolve(canvas.toDataURL("image/png").split(",")[1]);
        };
        img.src = imgUrl;
      });
    },
    args: [dataUrl, area]
  });

  const model = geminiModel || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: "Bu görseldeki soruyu dikkatlice oku. Önce kısa ve anlaşılır şekilde çözüm adımlarını yaz, en sonunda da net cevabı belirt."
            },
            {
              inline_data: {
                mime_type: "image/png",
                data: croppedBase64
              }
            }
          ]
        }
      ]
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "API hatası oluştu.");
  }

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "Cevap alınamadı.";
}
