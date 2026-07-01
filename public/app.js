const topicsInput = document.getElementById("topics");
const generateBtn = document.getElementById("generateBtn");
const statusText = document.getElementById("statusText");
const resultGrid = document.getElementById("resultGrid");
const historyGrid = document.getElementById("historyGrid");
const clearBtn = document.getElementById("clearBtn");
const refreshHistoryBtn = document.getElementById("refreshHistoryBtn");
const storageState = document.getElementById("storageState");

function splitTopics(value) {
  return value.split(/[；;]+/).map((item) => item.trim()).filter(Boolean);
}

function setBusy(isBusy) {
  generateBtn.disabled = isBusy;
  generateBtn.textContent = isBusy ? "生成中" : "生成图片";
}

function clearEmpty(grid) {
  grid.classList.remove("empty");
  if (grid.querySelector(".empty-state")) {
    grid.innerHTML = "";
  }
}

function formatSize(size) {
  if (!size) return "";
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function renderRun(run) {
  const card = document.createElement("article");
  card.className = "card";
  const image = run.image;
  const imageHtml = image && image.url
    ? `<a class="thumb-link" href="${image.url}" target="_blank" rel="noreferrer"><img class="thumb" src="${image.url}" alt=""></a>`
    : `<div class="empty-state">没有生成图片</div>`;

  card.innerHTML = `
    ${imageHtml}
    <div class="card-body">
      <div class="topic"></div>
      <div class="meta-row">
        <span class="badge ${run.status}">${run.status === "ok" ? "完成" : "失败"}</span>
        <span class="badge">${run.durationMs || 0} ms</span>
        ${image && image.size ? `<span class="badge">${formatSize(image.size)}</span>` : ""}
      </div>
      ${image && image.url ? `<a class="download" href="${image.url}" target="_blank" rel="noreferrer">打开图片</a>` : ""}
      ${run.error ? `<div class="error-text"></div>` : ""}
    </div>
  `;

  card.querySelector(".topic").textContent = run.topic || "Untitled";
  const errorNode = card.querySelector(".error-text");
  if (errorNode) errorNode.textContent = run.error;
  return card;
}

function renderHistoryItem(item) {
  const card = document.createElement("article");
  card.className = "card";
  const uploaded = item.uploadedAt ? new Date(item.uploadedAt).toLocaleString() : "";
  card.innerHTML = `
    <a class="thumb-link" href="${item.url}" target="_blank" rel="noreferrer"><img class="thumb" src="${item.url}" alt=""></a>
    <div class="card-body">
      <div class="topic">${uploaded || "历史图片"}</div>
      <div class="meta-row">
        ${item.size ? `<span class="badge">${formatSize(item.size)}</span>` : ""}
        <span class="badge ok">共享</span>
      </div>
      <a class="download" href="${item.url}" target="_blank" rel="noreferrer">打开图片</a>
    </div>
  `;
  return card;
}

async function loadHistory() {
  refreshHistoryBtn.disabled = true;
  try {
    const response = await fetch("/api/history");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "读取历史失败");

    storageState.classList.toggle("on", data.enabled);
    storageState.classList.toggle("off", !data.enabled);
    storageState.textContent = data.enabled ? "共享作品墙已开启" : "未开启共享存储";

    if (!data.enabled) {
      historyGrid.classList.add("empty");
      historyGrid.innerHTML = `<div class="empty-state">Vercel Blob 未配置。本次生成仍可查看，跨同事共享历史暂不可用。</div>`;
      return;
    }

    if (!data.items.length) {
      historyGrid.classList.add("empty");
      historyGrid.innerHTML = `<div class="empty-state">还没有共享图片。</div>`;
      return;
    }

    clearEmpty(historyGrid);
    historyGrid.innerHTML = "";
    data.items.forEach((item) => historyGrid.appendChild(renderHistoryItem(item)));
  } catch (error) {
    storageState.classList.add("off");
    storageState.textContent = "历史读取失败";
    historyGrid.classList.add("empty");
    historyGrid.innerHTML = `<div class="empty-state">${error.message}</div>`;
  } finally {
    refreshHistoryBtn.disabled = false;
  }
}

generateBtn.addEventListener("click", async () => {
  const topics = splitTopics(topicsInput.value);
  if (!topics.length) {
    statusText.textContent = "请输入至少一个 topic。";
    topicsInput.focus();
    return;
  }

  setBusy(true);
  statusText.textContent = `正在生成 ${topics.length} 个 topic。`;
  clearEmpty(resultGrid);

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topics: topics.join("；") })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "生成失败");

    data.runs.forEach((run) => resultGrid.prepend(renderRun(run)));
    const okCount = data.runs.filter((run) => run.status === "ok").length;
    statusText.textContent = `完成 ${okCount}/${data.runs.length} 个 topic。`;
    if (data.storage === "vercel-blob") {
      await loadHistory();
    }
  } catch (error) {
    statusText.textContent = error.message;
  } finally {
    setBusy(false);
  }
});

clearBtn.addEventListener("click", () => {
  resultGrid.classList.add("empty");
  resultGrid.innerHTML = `<div class="empty-state">生成结果会显示在这里。</div>`;
  statusText.textContent = "多个 topic 用中文或英文分号分隔。";
});

refreshHistoryBtn.addEventListener("click", loadHistory);
loadHistory();
