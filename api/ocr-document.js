// Vercel Serverless Function: Proxy seguro hacia Gemini Vision sin exponer GEMINI_API_KEY al navegador
const GEMINI_ENDPOINT_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL_CHAIN = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-3.5-flash-lite"];

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableOrFallbackError(status, detail) {
  if (status === 429 || status === 503 || status === 502 || status === 504) {
    return true;
  }
  if (status === 400 || status === 403 || status === 404) {
    return /no longer available|not found|deprecated|high demand|overloaded|unavailable|quota|resource_exhausted|gemini-3\.5-flash-lite/i.test(detail);
  }
  return false;
}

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
    let response = null;
    let lastStatus = 500;
    let lastDetail = "";

    for (let i = 0; i < MODEL_CHAIN.length; i++) {
      const model = MODEL_CHAIN[i];
      response = await invokeGemini(apiKey, model, geminiPayload);

      // Si el modelo primario responde 503/429 transitorio, reintentar 1 vez con breve espera aleatoria antes de pasar al respaldo
      if (!response.ok && (response.status === 503 || response.status === 429) && i === 0) {
        await waitMs(800 + Math.floor(Math.random() * 500));
        response = await invokeGemini(apiKey, model, geminiPayload);
      }

      if (response.ok) {
        break;
      }

      lastStatus = response.status;
      lastDetail = `HTTP ${response.status}`;
      try {
        const errJson = await response.clone().json();
        lastDetail = errJson?.error?.message || lastDetail;
      } catch (_) {}

      if (!isRetryableOrFallbackError(lastStatus, lastDetail)) {
        return res.status(lastStatus).json({
          error: `Error de Gemini (${lastDetail}).`
        });
      }
    }

    if (!response || !response.ok) {
      const suffix = (lastStatus === 503 || lastStatus === 429)
        ? " Los servidores gratuitos de Gemini están temporalmente congestionados (tu llave está bien). Intenta de nuevo en unos segundos o usa 'Saltar IA y Llenar Manual'."
        : "";
      return res.status(lastStatus || 503).json({
        error: `Error de Gemini (${lastDetail || "Servicio temporalmente no disponible"}).${suffix}`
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
