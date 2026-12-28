(() => {
  if (document.getElementById("solverthor-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "solverthor-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    background: "rgba(15, 23, 42, 0.35)",
    cursor: "crosshair",
    zIndex: "2147483647"
  });

  const selectionBox = document.createElement("div");
  Object.assign(selectionBox.style, {
    position: "fixed",
    border: "2px solid #38bdf8",
    background: "rgba(56, 189, 248, 0.15)",
    pointerEvents: "none",
    display: "none",
    zIndex: "2147483647"
  });

  overlay.appendChild(selectionBox);
  document.body.appendChild(overlay);

  let startX = 0;
  let startY = 0;
  let isDragging = false;

  const cleanup = () => {
    overlay.remove();
    window.removeEventListener("keydown", onKeyDown);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") cleanup();
  };

  window.addEventListener("keydown", onKeyDown);

  overlay.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    selectionBox.style.left = `${startX}px`;
    selectionBox.style.top = `${startY}px`;
    selectionBox.style.width = "0px";
    selectionBox.style.height = "0px";
    selectionBox.style.display = "block";
  });

  overlay.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const left = Math.min(startX, e.clientX);
    const top = Math.min(startY, e.clientY);
    const width = Math.abs(e.clientX - startX);
    const height = Math.abs(e.clientY - startY);

    selectionBox.style.left = `${left}px`;
    selectionBox.style.top = `${top}px`;
    selectionBox.style.width = `${width}px`;
    selectionBox.style.height = `${height}px`;
  });

  overlay.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    isDragging = false;

    const left = Math.min(startX, e.clientX);
    const top = Math.min(startY, e.clientY);
    const width = Math.abs(e.clientX - startX);
    const height = Math.abs(e.clientY - startY);

    cleanup();

    if (width < 10 || height < 10) return;

    showResultModal("Solverthor soruyu çözüyor...");

    setTimeout(() => {
      chrome.runtime.sendMessage(
        {
          action: "CAPTURE_AREA",
          area: {
            left,
            top,
            width,
            height,
            devicePixelRatio: window.devicePixelRatio || 1
          }
        },
        (response) => {
          if (chrome.runtime.lastError) {
            showResultModal("Hata: " + chrome.runtime.lastError.message);
            return;
          }
          if (response?.success) {
            showResultModal(response.text);
          } else {
            showResultModal("Hata: " + (response?.error || "Bilinmeyen hata."));
          }
        }
      );
    }, 60);
  });

  function showResultModal(contentText) {
    let modal = document.getElementById("solverthor-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "solverthor-modal";
      Object.assign(modal.style, {
        position: "fixed",
        bottom: "20px",
        right: "20px",
        width: "360px",
        maxHeight: "420px",
        overflowY: "auto",
        background: "#0f172a",
        color: "#f8fafc",
        border: "1px solid #38bdf8",
        borderRadius: "10px",
        padding: "14px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: "13px",
        lineHeight: "1.5",
        boxShadow: "0 10px 25px rgba(0,0,0,0.45)",
        zIndex: "2147483647",
        whiteSpace: "pre-wrap"
      });

      const header = document.createElement("div");
      Object.assign(header.style, {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px",
        borderBottom: "1px solid #334155",
        paddingBottom: "6px"
      });

      const title = document.createElement("strong");
      title.textContent = "Solverthor";
      title.style.color = "#38bdf8";

      const closeBtn = document.createElement("button");
      closeBtn.textContent = "Kapat";
      Object.assign(closeBtn.style, {
        background: "#334155",
        color: "#f8fafc",
        border: "none",
        borderRadius: "4px",
        padding: "3px 8px",
        cursor: "pointer",
        fontSize: "11px"
      });
      closeBtn.onclick = () => modal.remove();

      const body = document.createElement("div");
      body.id = "solverthor-modal-body";

      header.appendChild(title);
      header.appendChild(closeBtn);
      modal.appendChild(header);
      modal.appendChild(body);
      document.body.appendChild(modal);
    }

    document.getElementById("solverthor-modal-body").textContent = contentText;
  }
})();
