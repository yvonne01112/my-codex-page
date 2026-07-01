const MAX_TOPICS = 12;
const MAX_TOPIC_LENGTH = 180;

function splitTopics(value) {
  const raw = Array.isArray(value) ? value : String(value || "").split(/[；;]+/);
  return raw
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, MAX_TOPICS)
    .map((item) => item.slice(0, MAX_TOPIC_LENGTH));
}

function safeFileName(value) {
  const cleaned = String(value || "topic")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\-_]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return cleaned || "topic";
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  const text = Buffer.concat(chunks).toString("utf8");
  return JSON.parse(text);
}

module.exports = {
  MAX_TOPICS,
  splitTopics,
  safeFileName,
  sendJson,
  readJson
};
