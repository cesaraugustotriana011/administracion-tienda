// Vercel Serverless Function: Proxy seguro hacia Gemini Vision sin exponer GEMINI_API_KEY al navegador
const GEMINI_ENDPOINT_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

async function invokeGemini(apiKey, model, payload) {
  const url = `${GEMINI_ENDPOINT_BASE}/${encodeURIComponent(model)}:generateContent`;
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify(payload)
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método no permitido. Usa POST." });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      error: "Falta configurar GEMINI_API_KEY en las variables de entorno del servidor (Vercel)."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      return res.status(400).json({ error: "Cuerpo JSON inválido." });
    }
  }

  const { imagenBase64, mimeType, prompt, responseSchema } = body || {};
  if (!imagenBase64 || !mimeType || !prompt) {
    return res.status(400).json({
      error: "Faltan campos obligatorios: imagenBase64, mimeType y prompt."
    });
  }

  const generationConfig = {
    temperature: 0.1,
    responseMimeType: "application/json"
  };
  if (responseSchema && typeof responseSchema === "object") {
    generationConfig.responseSchema = responseSchema;
  }

  const geminiPayload = {
    contents: [
      {
        role: "user",
        parts: [
          { text: String(prompt) },
          {
            inlineData: {
              mimeType: String(mimeType),
              data: String(imagenBase64)
            }
          }
        ]
      }
    ],
    generationConfig
  };

  try {
    let response = await invokeGemini(apiKey, PRIMARY_MODEL, geminiPayload);

    // Respaldo automático si gemini-2.5-flash no está habilitado para cuentas nuevas
    if (!response.ok && (response.status === 400 || response.status === 404 || response.status === 403)) {
      const errPreview = await response.clone().text().catch(() => "");
      if (/no longer available|not found|deprecated|gemini-3\.5-flash-lite/i.test(errPreview)) {
        response = await invokeGemini(apiKey, FALLBACK_MODEL, geminiPayload);
      }
    }

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = await response.json();
        detail = errJson?.error?.message || detail;
      } catch (_) {}
      return res.status(response.status).json({
        error: `Error de Gemini (${detail}).`
      });
    }

    const data = await response.json();
    const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!texto) {
      return res.status(502).json({
        error: "Gemini no devolvió texto estructurado para este documento."
      });
    }

    return res.status(200).json({ texto });
  } catch (err) {
    console.error("Error en /api/ocr-document:", err);
    return res.status(500).json({
      error: "Error interno al conectar con Gemini desde el servidor."
    });
  }
};
