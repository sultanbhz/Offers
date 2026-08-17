#!/usr/bin/env node

const http = require("http");

const PORT = Number(process.env.PORT || 3000);
const GRAPH_API_VERSION = process.env.WHATSAPP_GRAPH_API_VERSION || "v23.0";
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error("Request body is too large."));
      }
    });
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

function normalizeWhatsAppNumber(value) {
  return String(value || "").replace(/[^\d]/g, "");
}

async function sendWhatsAppMessage({ to, message }) {
  if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
    throw new Error("Missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN.");
  }

  const recipient = normalizeWhatsAppNumber(to);
  if (!recipient) {
    throw new Error("Missing recipient WhatsApp number.");
  }
  if (!message || typeof message !== "string") {
    throw new Error("Missing message text.");
  }

  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "text",
      text: {
        preview_url: false,
        body: message,
      },
    }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = result.error?.message || response.statusText;
    throw new Error(`WhatsApp API error: ${details}`);
  }

  return result;
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method !== "POST" || request.url !== "/send-whatsapp") {
    sendJson(response, 404, { error: "Use POST /send-whatsapp." });
    return;
  }

  try {
    const rawBody = await readBody(request);
    const payload = rawBody ? JSON.parse(rawBody) : {};
    const result = await sendWhatsAppMessage(payload);
    sendJson(response, 200, { ok: true, result });
  } catch (error) {
    sendJson(response, 400, { ok: false, error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`WhatsApp API proxy listening on http://localhost:${PORT}/send-whatsapp`);
});
