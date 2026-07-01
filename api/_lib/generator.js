const OPENAI_IMAGE_URL = "https://api.openai.com/v1/images/generations";

function apiKey() {
  return process.env.OPENAI_API_KEY || process.env.IMAGE_API_KEY || "";
}

function imageModel() {
  return process.env.IMAGE_MODEL || "gpt-image-2";
}

function imageSize() {
  return process.env.IMAGE_SIZE || "1024x1024";
}

function buildPrompt(topic) {
  const template = process.env.IMAGE_PROMPT_TEMPLATE;
  if (template && template.includes("{topic}")) {
    return template.replaceAll("{topic}", topic);
  }

  return [
    "Create a polished, presentation-ready image for this topic:",
    topic,
    "Use a clean composition, legible visual hierarchy, and no small unreadable text."
  ].join("\n");
}

async function generateImage(topic) {
  const key = apiKey();
  if (!key) {
    throw new Error("Missing OPENAI_API_KEY or IMAGE_API_KEY on the server.");
  }

  const response = await fetch(OPENAI_IMAGE_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: imageModel(),
      prompt: buildPrompt(topic),
      size: imageSize(),
      n: 1
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error && payload.error.message ? payload.error.message : `OpenAI request failed: ${response.status}`;
    throw new Error(message);
  }

  const item = Array.isArray(payload.data) ? payload.data[0] : null;
  if (!item) {
    throw new Error("The image API returned no image data.");
  }

  if (item.b64_json) {
    const buffer = Buffer.from(item.b64_json, "base64");
    return {
      buffer,
      contentType: "image/png",
      dataUrl: `data:image/png;base64,${item.b64_json}`
    };
  }

  if (item.url) {
    const imageResponse = await fetch(item.url);
    if (!imageResponse.ok) {
      throw new Error(`Could not download generated image: ${imageResponse.status}`);
    }
    const arrayBuffer = await imageResponse.arrayBuffer();
    const contentType = imageResponse.headers.get("content-type") || "image/png";
    const buffer = Buffer.from(arrayBuffer);
    return {
      buffer,
      contentType,
      dataUrl: `data:${contentType};base64,${buffer.toString("base64")}`,
      sourceUrl: item.url
    };
  }

  throw new Error("The image API response did not include b64_json or url.");
}

module.exports = {
  generateImage,
  imageModel,
  imageSize
};
