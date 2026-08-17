# WhatsApp API Proxy

This small Node.js server sends idea submissions through the WhatsApp Cloud API without exposing the WhatsApp access token in the browser.

## Why a proxy is required

The web presentation is a static HTML file. A real WhatsApp API integration needs a server-side component because `WHATSAPP_ACCESS_TOKEN` must remain secret.

## Required environment variables

```bash
export WHATSAPP_ACCESS_TOKEN="your_meta_whatsapp_access_token"
export WHATSAPP_PHONE_NUMBER_ID="your_whatsapp_business_phone_number_id"
export WHATSAPP_GRAPH_API_VERSION="v23.0"
export PORT="3000"
```

Optional:

```bash
export ALLOWED_ORIGIN="https://your-domain.com"
```

Use `ALLOWED_ORIGIN="*"` only for local testing.

## Run locally

```bash
node whatsapp-api-proxy/server.js
```

Then open the presentation and keep the WhatsApp API Proxy field as:

```text
http://localhost:3000/send-whatsapp
```

Important: `localhost` only works when the presentation is opened on the same machine where this server is running. If the presentation is opened from GitHub, htmlpreview, or any public website, the browser will look for `localhost` on the viewer's device, not on GitHub or Cursor Cloud.

For a shared online presentation, deploy this proxy to a public HTTPS endpoint, then use that endpoint in the presentation, for example:

```text
https://your-domain.com/send-whatsapp
```

## Request format

```json
{
  "to": "9665XXXXXXXX",
  "message": "Idea text"
}
```

The phone number must include the country code and should not include `+`.

## Meta setup checklist

1. Create or use a Meta Business app.
2. Enable WhatsApp Cloud API.
3. Add and verify a WhatsApp Business phone number.
4. Generate an access token with permission to send messages.
5. Use the phone number ID as `WHATSAPP_PHONE_NUMBER_ID`.
6. In production, deploy this proxy behind HTTPS and restrict `ALLOWED_ORIGIN`.
