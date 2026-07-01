const { generateImage, imageModel, imageSize } = require("./_lib/generator");
const { blobEnabled, saveImageToBlob } = require("./_lib/blob-store");
const { readJson, sendJson, splitTopics } = require("./_lib/topics");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJson(req);
    const topics = splitTopics(body.topics);
    if (!topics.length) {
      return sendJson(res, 400, { error: "请输入至少一个 topic。" });
    }

    const startedAt = Date.now();
    const runs = [];

    for (const [index, topic] of topics.entries()) {
      const runStartedAt = Date.now();
      try {
        const image = await generateImage(topic);
        const stored = await saveImageToBlob({
          topic,
          index,
          contentType: image.contentType,
          buffer: image.buffer
        });

        runs.push({
          topic,
          status: "ok",
          durationMs: Date.now() - runStartedAt,
          image: {
            url: stored ? stored.url : image.dataUrl,
            persisted: Boolean(stored),
            contentType: image.contentType,
            size: image.buffer.length
          }
        });
      } catch (error) {
        runs.push({
          topic,
          status: "failed",
          durationMs: Date.now() - runStartedAt,
          error: error.message || "生成失败"
        });
      }
    }

    return sendJson(res, 200, {
      runs,
      totalDurationMs: Date.now() - startedAt,
      storage: blobEnabled() ? "vercel-blob" : "browser-only",
      model: imageModel(),
      size: imageSize()
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: error.message || "服务端错误"
    });
  }
};
