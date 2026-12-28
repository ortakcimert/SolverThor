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

  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: "jpeg", quality: 85 });

  // Görüntüyü kırp, aşırı büyükse küçült ve hızlı yüklenen JPEG formatına çevir
  const [{ result: croppedBase64 }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (imgUrl, rect) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const dpr = rect.devicePixelRatio || 1;
          let targetW = Math.max(1, Math.round(rect.width * dpr));
          let targetH = Math.max(1, Math.round(rect.height * dpr));

          // Maksimum 1280px genişlik/yükseklik ile hızı artırırken okunabilirliği koru
          const maxDim = 1280;
          if (targetW > maxDim || targetH > maxDim) {
            const scale = maxDim / Math.max(targetW, targetH);
            targetW = Math.round(targetW * scale);
            targetH = Math.round(targetH * scale);
          }

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(
            img,
            rect.left * dpr,
            rect.top * dpr,
            rect.width * dpr,
            rect.height * dpr,
            0,
            0,
            targetW,
            targetH
          );
          resolve(canvas.toDataURL("image/jpeg", 0.85).split(",")[1]);
        };
        img.src = imgUrl;
      });
    },
    args: [dataUrl, area]
  });

  const cleanModel = (geminiModel || "gemini-3.5-flash-lite")
    .trim()
    .replace(/^models\//, "");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: "Görseldeki soruyu ve varsa tüm şıkları (A, B, C, D, E) eksiksiz oku. Matematiksel veya mantıksal işlemleri adım adım yap, cevabı işaretlemeden önce kendi çözümünü kontrol et. Gereksiz uzun açıklama yapmadan kısa, net çözüm ve en sonda açıkça 'Cevap: ...' yaz."
            },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: croppedBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1
      }
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "API hatası oluştu.");
  }

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "Cevap alınamadı.";
}
