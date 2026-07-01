const { listHistory } = require("./_lib/blob-store");
const { sendJson } = require("./_lib/topics");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const history = await listHistory(80);
    return sendJson(res, 200, history);
  } catch (error) {
    return sendJson(res, 500, {
      enabled: false,
      items: [],
      error: error.message || "读取历史失败"
    });
  }
};
