const { put, list } = require("@vercel/blob");
const { safeFileName } = require("./topics");

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function saveImageToBlob({ topic, index, contentType, buffer }) {
  if (!blobEnabled()) {
    return null;
  }

  const extension = contentType === "image/jpeg" ? "jpg" : "png";
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const pathname = `topic-images/${stamp}-${safeFileName(topic)}-${index + 1}.${extension}`;
  const blob = await put(pathname, buffer, {
    access: "public",
    contentType
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
    contentType,
    size: buffer.length
  };
}

async function listHistory(limit = 60) {
  if (!blobEnabled()) {
    return {
      enabled: false,
      items: []
    };
  }

  const result = await list({
    prefix: "topic-images/",
    limit
  });

  const items = result.blobs
    .slice()
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    .map((item) => ({
      url: item.url,
      pathname: item.pathname,
      uploadedAt: item.uploadedAt,
      size: item.size
    }));

  return {
    enabled: true,
    items
  };
}

module.exports = {
  blobEnabled,
  saveImageToBlob,
  listHistory
};
