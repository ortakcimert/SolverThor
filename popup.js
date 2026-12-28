const apiKeyInput = document.getElementById("apiKey");
const modelInput = document.getElementById("modelName");
const statusDiv = document.getElementById("status");

chrome.storage.local.get(["geminiApiKey", "geminiModel"], (data) => {
  if (data.geminiApiKey) apiKeyInput.value = data.geminiApiKey;
  if (data.geminiModel) modelInput.value = data.geminiModel;
});

document.getElementById("saveBtn").addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  const model = modelInput.value.trim() || "gemini-2.5-flash";
  chrome.storage.local.set({ geminiApiKey: apiKey, geminiModel: model }, () => {
    statusDiv.textContent = "Ayarlar kaydedildi.";
    setTimeout(() => (statusDiv.textContent = ""), 2000);
  });
});

document.getElementById("captureBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  chrome.runtime.sendMessage({ action: "START_CAPTURE", tabId: tab.id });
  window.close();
});
