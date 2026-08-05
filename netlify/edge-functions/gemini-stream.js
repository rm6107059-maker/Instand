// Netlify Edge Function (Deno runtime).
// Streams Gemini's Server-Sent Events straight through to the browser so
// the chat UI can render tokens as they arrive, while keeping the API key
// out of client-side code entirely.
//
// Client calls: POST /api/gemini-stream
// Body: { model: "gemini-1.5-flash" | "gemini-1.5-pro", contents: [...] }

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export default async (request, context) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY is not configured on the server." }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const { model = "gemini-1.5-flash", contents, systemInstruction, generationConfig } = payload;

  if (!Array.isArray(contents) || contents.length === 0) {
    return new Response(JSON.stringify({ error: "`contents` is required." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const allowedModels = new Set(["gemini-1.5-flash", "gemini-1.5-pro"]);
  const safeModel = allowedModels.has(model) ? model : "gemini-1.5-flash";

  const upstreamUrl = `${GEMINI_BASE}/${safeModel}:streamGenerateContent?alt=sse&key=${apiKey}`;

  const upstreamResponse = await fetch(upstreamUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents,
      ...(systemInstruction ? { systemInstruction } : {}),
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 8192,
        ...generationConfig,
      },
    }),
  });

  if (!upstreamResponse.ok || !upstreamResponse.body) {
    const errText = await upstreamResponse.text().catch(() => "Upstream error");
    return new Response(JSON.stringify({ error: errText }), {
      status: upstreamResponse.status || 502,
      headers: { "content-type": "application/json" },
    });
  }

  // Pass the SSE stream straight through to the client unmodified.
  return new Response(upstreamResponse.body, {
    status: 200,
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
      "access-control-allow-origin": "*",
    },
  });
};

export const config = {
  path: "/api/gemini-stream",
};
