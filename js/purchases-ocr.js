// Módulo Inteligente de Captura y Reconocimiento Documental (OCR + Gemini Vision)
const PurchasesOCR = {
  state: {
    step: "upload", // "upload" | "loading" | "review"
    documentType: "FACTURA", // "FACTURA" | "ORDEN_COMPRA"
    fileInfo: null, // { name, mimeType, dataUrl, base64 }
    zoom: 1,
    rotation: 0,
    mobilePane: "form", // "doc" | "form"
    sourceOrderId: null,
    ocrRaw: null,
    warnings: [],
    readQuality: "BUENA",
    header: null,
    items: [],
    inlineNewProductIndex: null
  },

  ESCAPE_MAP: {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  },

  esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => this.ESCAPE_MAP[ch]);
  },

  normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  },

  normalizeTaxId(str) {
    return String(str || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  },

  // Esquema estricto para Structured Outputs de Gemini Vision
  getResponseSchema() {
    return {
      type: "OBJECT",
      properties: {
        tipo_documento: { type: "STRING", enum: ["FACTURA", "ORDEN_COMPRA"] },
        numero_documento: { type: "STRING" },
        fecha_emision: { type: "STRING" },
        fecha_vencimiento: { type: "STRING" },
        proveedor: {
          type: "OBJECT",
          properties: {
            nombre_razon_social: { type: "STRING" },
            nit_rfc_identificacion: { type: "STRING" },
            telefono: { type: "STRING" },
            direccion: { type: "STRING" }
          },
          required: ["nombre_razon_social", "nit_rfc_identificacion", "telefono", "direccion"]
        },
        moneda: { type: "STRING" },
        subtotal: { type: "NUMBER" },
        impuestos_total: { type: "NUMBER" },
        descuentos_total: { type: "NUMBER" },
        total_general: { type: "NUMBER" },
        calidad_lectura: { type: "STRING", enum: ["BUENA", "REGULAR", "BORROSA_O_INCOMPLETA"] },
        advertencias: {
          type: "ARRAY",
          items: { type: "STRING" }
        },
        items: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              codigo_sku_proveedor: { type: "STRING" },
              descripcion_original: { type: "STRING" },
              cantidad: { type: "NUMBER" },
              unidad_medida: { type: "STRING" },
              precio_unitario: { type: "NUMBER" },
              porcentaje_impuesto: { type: "NUMBER" },
              monto_impuesto: { type: "NUMBER" },
              descuento_linea: { type: "NUMBER" },
              subtotal_linea: { type: "NUMBER" },
              total_linea: { type: "NUMBER" }
            },
            required: [
              "codigo_sku_proveedor",
              "descripcion_original",
              "cantidad",
              "unidad_medida",
              "precio_unitario",
              "porcentaje_impuesto",
              "monto_impuesto",
              "descuento_linea",
              "subtotal_linea",
              "total_linea"
            ]
          }
        }
      },
      required: [
        "tipo_documento",
        "numero_documento",
        "fecha_emision",
        "fecha_vencimiento",
        "proveedor",
        "moneda",
        "subtotal",
        "impuestos_total",
        "descuentos_total",
        "total_general",
        "calidad_lectura",
        "advertencias",
        "items"
      ]
    };
  },

  openModal(defaultType = "FACTURA") {
    if (!Auth.isAdmin()) {
      alert("Solo el Administrador puede escanear y registrar compras o órdenes.");
      return;
    }

    this.resetState(defaultType);
    const modal = document.getElementById("ocr-modal");
    if (modal) {
      modal.classList.remove("hidden");
    }
    this.renderModal();
  },

  closeModal() {
    const modal = document.getElementById("ocr-modal");
    if (modal) modal.classList.add("hidden");
  },

  resetState(defaultType = "FACTURA") {
    const store = DB.getStoreInfo();
    const today = new Date().toISOString().split("T")[0];
    this.state = {
      step: "upload",
      documentType: defaultType,
      fileInfo: null,
      zoom: 1,
      rotation: 0,
      mobilePane: "form",
      sourceOrderId: null,
      ocrRaw: null,
      warnings: [],
      readQuality: "BUENA",
      inlineNewProductIndex: null,
      header: {
        documentType: defaultType,
        documentNumber: "",
        issueDate: today,
        dueDate: "",
        warehouse: store.defaultWarehouse || "Tienda Principal",
        currency: store.currencyCode || "COP",
        supplierId: "",
        createNewSupplier: false,
        supplierName: "",
        supplierNit: "",
        supplierPhone: "",
        supplierAddress: "",
        supplierCategory: "General",
        extractedSubtotal: 0,
        extractedTaxTotal: 0,
        extractedDiscountTotal: 0,
        extractedTotal: 0
      },
      items: []
    };
  },

  setDocumentType(type) {
    this.state.documentType = type === "ORDEN_COMPRA" ? "ORDEN_COMPRA" : "FACTURA";
    if (this.state.header) {
      this.state.header.documentType = this.state.documentType;
    }
    this.renderUploadStep();
  },

  async handleFileSelected(file) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    const lowerName = (file.name || "").toLowerCase();
    const isAllowedExt = /\.(jpg|jpeg|png|webp|pdf)$/.test(lowerName);

    if (!allowed.includes(file.type) && !isAllowedExt) {
      alert("Formato no soportado. Sube una imagen JPG, PNG, WEBP o un documento PDF.");
      return;
    }

    if (file.size > 18 * 1024 * 1024) {
      alert("El archivo supera el límite de 18 MB. Toma una foto más ligera o comprime el PDF.");
      return;
    }

    try {
      const processed = await this.prepareFileForUpload(file);
      this.state.fileInfo = processed;
      this.renderUploadStep();
    } catch (err) {
      console.error("Error leyendo archivo:", err);
      alert("No se pudo leer el archivo seleccionado: " + (err.message || err));
    }
  },

  prepareFileForUpload(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Fallo al leer el archivo local."));
      reader.onload = async () => {
        const dataUrl = reader.result;
        const mimeType = file.type || (file.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");

        if (mimeType.startsWith("image/")) {
          try {
            const optimized = await this.optimizeImageDataUrl(dataUrl, mimeType);
            resolve({
              name: file.name || "factura.jpg",
              mimeType: optimized.mimeType,
              dataUrl: optimized.dataUrl,
              base64: optimized.dataUrl.split(",")[1]
            });
            return;
          } catch (e) {
            // Si falla la optimización en canvas, usar original
          }
        }

        resolve({
          name: file.name || "documento.pdf",
          mimeType,
          dataUrl,
          base64: String(dataUrl).split(",")[1]
        });
      };
      reader.readAsDataURL(file);
    });
  },

  optimizeImageDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1600;
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round(height * (maxWidth / width));
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const outUrl = canvas.toDataURL("image/jpeg", 0.8);
        resolve({ dataUrl: outUrl, mimeType: "image/jpeg" });
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  },

  buildExtractionPrompt(requestedType) {
    return [
      "Eres un especialista contable y de inventarios para una tienda de abarrotes/minimercado.",
      `El usuario indicó como tipo esperado: ${requestedType}. Si el documento dice claramente lo contrario, usa el tipo real del documento ("FACTURA" o "ORDEN_COMPRA").`,
      "Extrae con máxima precisión el encabezado, proveedor, totales y cada línea de detalle.",
      "Reglas estrictas:",
      "1. Fechas en formato ISO YYYY-MM-DD (si no aparece fecha_vencimiento, devuelve cadena vacía '').",
      "2. Todos los valores numéricos deben ser números puros (sin símbolos $ ni separadores de miles). En Colombia, montos como 12.500 equivalen a 12500.",
      "3. Si un campo de texto no existe o es ilegible, devuelve ''. Si un número no aparece, devuelve 0.",
      "4. Si la imagen está borrosa, cortada, arrugada o hay números dudosos, marca calidad_lectura como 'REGULAR' o 'BORROSA_O_INCOMPLETA' y explica exactamente qué revisar en advertencias."
    ].join("\n");
  },

  async processDocumentWithAI() {
    if (!this.state.fileInfo) {
      alert("Primero selecciona o toma una foto de la factura o PDF.");
      return;
    }

    // Límite aproximado de Vercel Serverless (~4.5 MB cuerpo JSON)
    if ((this.state.fileInfo.base64 || "").length > 3300000) {
      this.showUploadError(
        "El archivo supera el límite de ~4.5 MB permitido por el servidor. Sube una imagen más ligera o un PDF comprimido.",
        false
      );
      return;
    }

    const store = DB.getStoreInfo();
    const useOfflineMode = Boolean(store.offlineMode);

    if (useOfflineMode && !(store.geminiApiKey || "").trim()) {
      this.showUploadError(
        "El Modo local (sin nube) está activado, pero no ingresaste una llave local en 'Tienda y Usuarios'.",
        true
      );
      return;
    }

    this.state.step = "loading";
    this.renderModal();

    try {
      const extracted = useOfflineMode
        ? await this.callOfflineGeminiVision(store, this.state.fileInfo, this.state.documentType)
        : await this.callServerOCR(this.state.fileInfo, this.state.documentType);

      this.applyExtractedData(extracted);
      this.state.step = "review";
      this.renderModal();
      StoreAudio.success();
    } catch (err) {
      console.error("Error en extracción OCR:", err);
      this.state.step = "upload";
      this.renderModal();
      this.showUploadError(err.message || "Error inesperado al procesar el documento.", useOfflineMode);
    }
  },

  async callServerOCR(fileInfo, requestedType) {
    const prompt = this.buildExtractionPrompt(requestedType);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 50000);

    let response;
    try {
      response = await fetch("/api/ocr-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          imagenBase64: fileInfo.base64,
          mimeType: fileInfo.mimeType,
          prompt,
          responseSchema: this.getResponseSchema()
        })
      });
    } catch (netErr) {
      clearTimeout(timeoutId);
      if (netErr.name === "AbortError") {
        throw new Error("Tiempo de espera agotado (50s) al procesar en el servidor.");
      }
      throw new Error("Sin conexión con el servidor (/api/ocr-document). Si trabajas sin internet, activa 'Modo local (sin nube)' en Tienda y Usuarios o continúa manualmente.");
    }
    clearTimeout(timeoutId);

    if (response.status === 404) {
      throw new Error("La función /api/ocr-document solo está disponible desplegada en Vercel (en servidor local estático usa 'Saltar IA y Llenar Manual').");
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {}

    if (!response.ok) {
      throw new Error(payload?.error || `Error del servidor OCR (HTTP ${response.status}).`);
    }

    const rawText = payload?.texto;
    if (!rawText) {
      throw new Error("El servidor OCR no devolvió texto estructurado.");
    }

    try {
      return JSON.parse(rawText);
    } catch (_) {
      throw new Error("La respuesta OCR no tuvo un JSON válido. Edita manualmente los datos.");
    }
  },

  async callOfflineGeminiVision(store, fileInfo, requestedType) {
    const apiKey = (store.geminiApiKey || "").trim();
    const rawModel = (store.geminiModel || "gemini-3.5-flash-lite").trim();
    const deprecated = new Set(["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-3.5-flash"]);
    const model = deprecated.has(rawModel) ? "gemini-3.5-flash-lite" : rawModel;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = this.buildExtractionPrompt(requestedType);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: fileInfo.mimeType,
                    data: fileInfo.base64
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: this.getResponseSchema()
          }
        })
      });
    } catch (netErr) {
      clearTimeout(timeoutId);
      if (netErr.name === "AbortError") {
        throw new Error("Tiempo de espera agotado (45s).");
      }
      throw new Error("Sin conexión de red al contactar Gemini. Puedes continuar manualmente.");
    }
    clearTimeout(timeoutId);

    if (!response.ok) {
      let apiMsg = `HTTP ${response.status}`;
      try {
        const errJson = await response.json();
        apiMsg = errJson?.error?.message || apiMsg;
      } catch (_) {}
      throw new Error(`No se pudo procesar el documento (${apiMsg}).`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Gemini no devolvió contenido estructurado.");
    }

    try {
      return JSON.parse(rawText);
    } catch (_) {
      throw new Error("La respuesta de IA no tuvo un JSON válido.");
    }
  },

  enterManualReview() {
    if (!this.state.fileInfo) {
      // Permitir abrir pantalla dividida vacía o con ejemplo si desea capturar manual
      this.state.warnings = ["Modo de captura manual activado (sin extracción IA)."];
    } else {
      this.state.warnings = ["Revisión manual activada sobre el documento adjunto."];
    }
    if (this.state.items.length === 0) {
      this.state.items = [this.createEmptyItem()];
    }
    this.state.step = "review";
    this.renderModal();
  },

  showUploadError(message, showSettingsLink) {
    const box = document.getElementById("ocr-upload-error");
    if (!box) return;
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>⚠️ ${this.esc(message)}</span>
        <div class="flex items-center gap-2 shrink-0">
          ${showSettingsLink ? `<button type="button" onclick="PurchasesOCR.closeModal(); App.switchTab('settings');" class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold text-[11px]">Configurar API Key</button>` : ""}
          <button type="button" onclick="PurchasesOCR.enterManualReview()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-bold text-[11px]">Continuar Manual</button>
        </div>
      </div>
    `;
  },

  // Cruce inteligente de proveedor y productos
  matchSupplier(provData) {
    const suppliers = DB.get("suppliers");
    const targetNit = this.normalizeTaxId(provData?.nit_rfc_identificacion);
    const targetName = this.normalizeText(provData?.nombre_razon_social);

    if (targetNit.length >= 5) {
      const byNit = suppliers.find(s => this.normalizeTaxId(s.nit) === targetNit);
      if (byNit) return { supplier: byNit, isNew: false, matchReason: "NIT coincidente" };
    }

    if (targetName) {
      let best = null;
      let bestScore = 0;
      suppliers.forEach(s => {
        const score = this.similarityScore(targetName, this.normalizeText(s.name));
        if (score > bestScore) {
          bestScore = score;
          best = s;
        }
      });
      if (best && bestScore >= 0.45) {
        return { supplier: best, isNew: false, matchReason: "Nombre similar" };
      }
    }

    return { supplier: null, isNew: Boolean(targetName || targetNit), matchReason: "Sin coincidencia" };
  },

  similarityScore(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.includes(b) || b.includes(a)) return 0.85;
    const tokensA = new Set(a.split(" ").filter(t => t.length >= 2));
    const tokensB = new Set(b.split(" ").filter(t => t.length >= 2));
    if (tokensA.size === 0 || tokensB.size === 0) return 0;
    let inter = 0;
    tokensA.forEach(t => { if (tokensB.has(t)) inter++; });
    return inter / Math.max(tokensA.size, tokensB.size);
  },

  matchProduct(itemData) {
    const products = DB.get("products");
    const sku = String(itemData?.codigo_sku_proveedor || "").trim().toLowerCase();
    const descNorm = this.normalizeText(itemData?.descripcion_original);

    if (sku.length >= 3) {
      const exactSku = products.find(p =>
        (p.barcode && String(p.barcode).trim().toLowerCase() === sku) ||
        (p.sku && String(p.sku).trim().toLowerCase() === sku)
      );
      if (exactSku) {
        return { productId: exactSku.id, confidence: "alta", score: 1 };
      }
    }

    if (!descNorm) {
      return { productId: "", confidence: "sin_coincidencia", score: 0 };
    }

    let bestProduct = null;
    let bestScore = 0;
    products.forEach(p => {
      const score = this.similarityScore(descNorm, this.normalizeText(p.name));
      if (score > bestScore) {
        bestScore = score;
        bestProduct = p;
      }
    });

    if (bestProduct && bestScore >= 0.65) {
      return { productId: bestProduct.id, confidence: "alta", score: bestScore };
    }
    if (bestProduct && bestScore >= 0.3) {
      return { productId: bestProduct.id, confidence: "media", score: bestScore };
    }
    return { productId: "", confidence: "sin_coincidencia", score: bestScore };
  },

  applyExtractedData(extracted) {
    const store = DB.getStoreInfo();
    const today = new Date().toISOString().split("T")[0];
    const prov = extracted.proveedor || {};
    const supMatch = this.matchSupplier(prov);

    this.state.ocrRaw = extracted;
    this.state.readQuality = extracted.calidad_lectura || "BUENA";
    this.state.warnings = Array.isArray(extracted.advertencias) ? [...extracted.advertencias] : [];
    if (this.state.readQuality !== "BUENA") {
      this.state.warnings.unshift(`Calidad de lectura reportada: ${this.state.readQuality}. Verifica cantidades y valores antes de aprobar.`);
    }

    const docType = extracted.tipo_documento === "ORDEN_COMPRA" ? "ORDEN_COMPRA" : (this.state.documentType || "FACTURA");
    this.state.documentType = docType;
    this.state.header = {
      documentType: docType,
      documentNumber: extracted.numero_documento || ("DOC-" + Date.now().toString().slice(-4)),
      issueDate: /^\d{4}-\d{2}-\d{2}$/.test(extracted.fecha_emision || "") ? extracted.fecha_emision : today,
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(extracted.fecha_vencimiento || "") ? extracted.fecha_vencimiento : "",
      warehouse: store.defaultWarehouse || "Tienda Principal",
      currency: extracted.moneda || store.currencyCode || "COP",
      supplierId: supMatch.supplier ? supMatch.supplier.id : "",
      createNewSupplier: !supMatch.supplier && Boolean((prov.nombre_razon_social || "").trim()),
      supplierName: prov.nombre_razon_social || "",
      supplierNit: prov.nit_rfc_identificacion || "",
      supplierPhone: prov.telefono || "",
      supplierAddress: prov.direccion || "",
      supplierCategory: "General",
      extractedSubtotal: Number(extracted.subtotal) || 0,
      extractedTaxTotal: Number(extracted.impuestos_total) || 0,
      extractedDiscountTotal: Number(extracted.descuentos_total) || 0,
      extractedTotal: Number(extracted.total_general) || 0
    };

    const rawItems = Array.isArray(extracted.items) ? extracted.items : [];
    this.state.items = rawItems.length > 0
      ? rawItems.map(rawItem => this.buildReviewItem(rawItem))
      : [this.createEmptyItem()];
  },

  buildReviewItem(rawItem) {
    const match = this.matchProduct(rawItem);
    const qty = Number(rawItem.cantidad) > 0 ? Number(rawItem.cantidad) : 1;
    const unitCost = Math.max(0, Number(rawItem.precio_unitario) || 0);
    const taxAmount = Math.max(0, Number(rawItem.monto_impuesto) || 0);
    const discountLine = Math.max(0, Number(rawItem.descuento_linea) || 0);
    const suggestedSale = unitCost > 0 ? Math.round((unitCost / 0.75) / 50) * 50 : 0;

    return {
      skuProveedor: rawItem.codigo_sku_proveedor || "",
      description: rawItem.descripcion_original || "",
      quantity: qty,
      unit: rawItem.unidad_medida || "und",
      unitCost,
      taxRate: Number(rawItem.porcentaje_impuesto) || 0,
      taxAmount,
      discountLine,
      productId: match.productId,
      confidence: match.confidence,
      createNewProduct: false,
      newProduct: {
        name: rawItem.descripcion_original || "",
        barcode: rawItem.codigo_sku_proveedor || "",
        category: DB.get("categories")[0] || "Varios / Otros",
        unit: rawItem.unidad_medida || "und",
        salePrice: suggestedSale,
        minStock: 5
      }
    };
  },

  createEmptyItem() {
    return {
      skuProveedor: "",
      description: "",
      quantity: 1,
      unit: "und",
      unitCost: 0,
      taxRate: 0,
      taxAmount: 0,
      discountLine: 0,
      productId: "",
      confidence: "sin_coincidencia",
      createNewProduct: false,
      newProduct: {
        name: "",
        barcode: "",
        category: DB.get("categories")[0] || "Varios / Otros",
        unit: "und",
        salePrice: 0,
        minStock: 5
      }
    };
  },

  // Cálculos en vivo de conciliación matemática
  computeTotals() {
    let linesSubtotal = 0;
    let linesTax = 0;
    let linesDiscount = 0;

    this.state.items.forEach(item => {
      const q = Number(item.quantity) || 0;
      const c = Number(item.unitCost) || 0;
      const t = Number(item.taxAmount) || 0;
      const d = Number(item.discountLine) || 0;
      linesSubtotal += q * c;
      linesTax += t;
      linesDiscount += d;
    });

    const h = this.state.header || {};
    const effectiveTax = linesTax > 0 ? linesTax : (Number(h.extractedTaxTotal) || 0);
    const effectiveDiscount = linesDiscount > 0 ? linesDiscount : (Number(h.extractedDiscountTotal) || 0);
    const calculatedTotal = Math.max(0, linesSubtotal + effectiveTax - effectiveDiscount);
    const extractedTotal = Number(h.extractedTotal) || 0;
    const difference = extractedTotal > 0 ? (calculatedTotal - extractedTotal) : 0;

    let reconciliationStatus = "exacto";
    if (extractedTotal <= 0) {
      reconciliationStatus = "sin_referencia";
    } else if (Math.abs(difference) > 100) {
      reconciliationStatus = "descuadre";
    } else if (Math.abs(difference) > 0) {
      reconciliationStatus = "diferencia_menor";
    }

    return {
      linesSubtotal,
      linesTax,
      linesDiscount,
      effectiveTax,
      effectiveDiscount,
      calculatedTotal,
      extractedTotal,
      difference,
      reconciliationStatus
    };
  },

  // Renderizado principal del modal OCR
  renderModal() {
    const body = document.getElementById("ocr-modal-body");
    const subtitle = document.getElementById("ocr-modal-subtitle");
    if (!body) return;

    if (this.state.step === "upload") {
      if (subtitle) subtitle.textContent = "Paso 1 de 2 • Captura o carga de Factura / Orden de Compra";
      this.renderUploadStep();
    } else if (this.state.step === "loading") {
      if (subtitle) subtitle.textContent = "Extrayendo datos con IA Multimodal (Gemini Vision)...";
      body.innerHTML = `
        <div class="py-16 px-6 text-center space-y-4">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-3xl animate-pulse">
            🤖
          </div>
          <h4 class="text-lg font-extrabold text-slate-100">Analizando documento y cruzando catálogo...</h4>
          <p class="text-xs text-slate-400 max-w-md mx-auto">
            Extrayendo proveedor, folio, impuestos, cantidades y buscando coincidencias en tu inventario actual.
          </p>
        </div>
      `;
    } else {
      if (subtitle) subtitle.textContent = "Paso 2 de 2 • Revisión Split-Screen, Conciliación y Aprobación";
      this.renderSplitScreenStep();
    }
  },

  renderUploadStep() {
    const body = document.getElementById("ocr-modal-body");
    if (!body) return;
    const f = this.state.fileInfo;
    const isFactura = this.state.documentType === "FACTURA";
    const store = DB.getStoreInfo();
    const isOffline = Boolean(store.offlineMode);
    const hasKey = Boolean((store.geminiApiKey || "").trim());

    body.innerHTML = `
      <div class="p-5 sm:p-6 space-y-5">
        <div id="ocr-upload-error" class="hidden p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold"></div>

        ${isOffline && !hasKey ? `
          <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>⚠️ Tienes activo el <strong>Modo local (sin nube)</strong> pero falta la llave en <strong>Tienda y Usuarios</strong>.</span>
            <button type="button" onclick="PurchasesOCR.closeModal(); App.switchTab('settings');" class="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 font-bold shrink-0">
              Ir a Ajustes IA
            </button>
          </div>
        ` : `
          <div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-[11px] flex items-center justify-between gap-2">
            <span>${isOffline ? "🔌 Modo local (sin nube): llama directo usando tu llave local." : "🔒 Modo seguro en servidor: las imágenes se procesan vía /api/ocr-document sin exponer llaves en el navegador."}</span>
          </div>
        `}

        <!-- 1. Tipo de documento -->
        <div>
          <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">1. Selecciona el tipo de documento</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button type="button" onclick="PurchasesOCR.setDocumentType('FACTURA')" class="p-3.5 rounded-2xl border text-left transition-all ${isFactura ? 'bg-blue-600/20 border-blue-500 text-slate-100' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}">
              <div class="font-extrabold text-sm">🧾 Factura de Compra</div>
              <div class="text-[11px] mt-0.5 opacity-80">Impacta stock, Kardex, costos y compras al aprobar.</div>
            </button>
            <button type="button" onclick="PurchasesOCR.setDocumentType('ORDEN_COMPRA')" class="p-3.5 rounded-2xl border text-left transition-all ${!isFactura ? 'bg-indigo-600/20 border-indigo-500 text-slate-100' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}">
              <div class="font-extrabold text-sm">📋 Orden de Compra (OC)</div>
              <div class="text-[11px] mt-0.5 opacity-80">Queda pendiente de recepción sin mover el inventario aún.</div>
            </button>
          </div>
        </div>

        <!-- 2. Captura o arrastre -->
        <div>
          <label class="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">2. Sube foto, toma captura o adjunta PDF</label>
          <div
            id="ocr-dropzone"
            ondragover="event.preventDefault(); this.classList.add('border-blue-500','bg-blue-500/5');"
            ondragleave="this.classList.remove('border-blue-500','bg-blue-500/5');"
            ondrop="event.preventDefault(); this.classList.remove('border-blue-500','bg-blue-500/5'); if(event.dataTransfer.files[0]) PurchasesOCR.handleFileSelected(event.dataTransfer.files[0]);"
            class="border-2 border-dashed border-slate-700 rounded-2xl p-6 text-center bg-slate-950/70 transition-colors"
          >
            <p class="text-sm font-bold text-slate-200">Arrastra aquí tu factura o selecciona una opción</p>
            <p class="text-[11px] text-slate-400 mt-1">Formatos soportados: JPG, PNG, WEBP o PDF (máx. 18 MB)</p>
            <div class="flex flex-wrap items-center justify-center gap-3 mt-4">
              <label class="cursor-pointer px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shadow-md transition-all">
                📷 Tomar Foto (Cámara)
                <input type="file" accept="image/*" capture="environment" class="hidden" onchange="PurchasesOCR.handleFileSelected(this.files[0])">
              </label>
              <label class="cursor-pointer px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold transition-all">
                📁 Elegir Imagen o PDF
                <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" class="hidden" onchange="PurchasesOCR.handleFileSelected(this.files[0])">
              </label>
            </div>
          </div>
        </div>

        <!-- Vista previa -->
        ${f ? `
          <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-emerald-400">✓ Archivo listo: ${this.esc(f.name)}</span>
              <button type="button" onclick="PurchasesOCR.state.fileInfo=null; PurchasesOCR.renderUploadStep();" class="text-xs text-rose-400 hover:text-rose-300 font-bold">Quitar</button>
            </div>
            <div class="max-h-64 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 flex items-center justify-center">
              ${f.mimeType === "application/pdf"
                ? `<div class="p-6 text-center text-xs text-slate-300">📄 Documento PDF cargado (${this.esc(f.name)}). Se visualizará completo en la pantalla de revisión.</div>`
                : `<img src="${f.dataUrl}" alt="Vista previa del documento" class="max-h-64 object-contain">`
              }
            </div>
          </div>
        ` : ""}

        <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <button type="button" onclick="PurchasesOCR.enterManualReview()" class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700">
            ✏️ Saltar IA y Llenar Manual
          </button>
          <button
            type="button"
            onclick="PurchasesOCR.processDocumentWithAI()"
            class="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-500/20 transition-all ${!f ? 'opacity-50 cursor-not-allowed' : ''}"
          >
            🤖 Extraer Datos con Gemini Vision
          </button>
        </div>
      </div>
    `;
  },

  renderSplitScreenStep() {
    const body = document.getElementById("ocr-modal-body");
    if (!body) return;
    const h = this.state.header;
    const f = this.state.fileInfo;
    const suppliers = DB.get("suppliers");
    const products = DB.get("products");
    const totals = this.computeTotals();
    const isMobileDoc = this.state.mobilePane === "doc";

    const recBadge = {
      exacto: `<span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold">✓ Cuadre exacto</span>`,
      diferencia_menor: `<span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-extrabold">⚠️ Diferencia menor: ${DB.formatMoney(Math.abs(totals.difference))}</span>`,
      descuadre: `<span class="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-extrabold">🚨 Descuadre: ${DB.formatMoney(Math.abs(totals.difference))}</span>`,
      sin_referencia: `<span class="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 text-[11px] font-bold">Total manual (sin total de foto)</span>`
    }[totals.reconciliationStatus];

    body.innerHTML = `
      <div class="flex flex-col h-full">
        <!-- Pestañas móviles -->
        <div class="flex lg:hidden border-b border-slate-800 bg-slate-950 px-4 pt-2 gap-2">
          <button type="button" onclick="PurchasesOCR.state.mobilePane='doc'; PurchasesOCR.renderSplitScreenStep();" class="px-3 py-2 text-xs font-bold border-b-2 ${isMobileDoc ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400'}">
            📄 Documento Original
          </button>
          <button type="button" onclick="PurchasesOCR.state.mobilePane='form'; PurchasesOCR.renderSplitScreenStep();" class="px-3 py-2 text-xs font-bold border-b-2 ${!isMobileDoc ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400'}">
            ✏️ Revisión (${this.state.items.length} ítems)
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
          <!-- COLUMNA IZQUIERDA: Visor interactivo -->
          <div class="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950 flex flex-col min-h-[340px] lg:min-h-0 ${isMobileDoc ? 'flex' : 'hidden lg:flex'}">
            <div class="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/70">
              <span class="text-[11px] font-bold text-slate-300 truncate">${f ? this.esc(f.name) : "Sin documento adjunto"}</span>
              ${f && f.mimeType !== "application/pdf" ? `
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" aria-label="Alejar documento" onclick="PurchasesOCR.adjustViewer(-0.2, 0)" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200">-</button>
                  <span class="text-[11px] font-mono text-slate-400 px-1">${Math.round(this.state.zoom * 100)}%</span>
                  <button type="button" aria-label="Acercar documento" onclick="PurchasesOCR.adjustViewer(0.2, 0)" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200">+</button>
                  <button type="button" aria-label="Rotar documento 90 grados" onclick="PurchasesOCR.adjustViewer(0, 90)" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200">↻ 90°</button>
                  <button type="button" aria-label="Restablecer vista" onclick="PurchasesOCR.state.zoom=1; PurchasesOCR.state.rotation=0; PurchasesOCR.renderSplitScreenStep();" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300">100%</button>
                </div>
              ` : ""}
            </div>
            <div class="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950">
              ${!f ? `
                <div class="text-center text-xs text-slate-500 space-y-2">
                  <p>No adjuntaste imagen o PDF.</p>
                  <button type="button" onclick="PurchasesOCR.state.step='upload'; PurchasesOCR.renderModal();" class="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold">Adjuntar documento</button>
                </div>
              ` : f.mimeType === "application/pdf" ? `
                <iframe src="${f.dataUrl}" title="Visor PDF" class="w-full h-[460px] lg:h-full rounded-xl border border-slate-800 bg-white"></iframe>
              ` : `
                <img
                  src="${f.dataUrl}"
                  alt="Documento escaneado"
                  style="transform: scale(${this.state.zoom}) rotate(${this.state.rotation}deg); transform-origin: center center;"
                  class="max-w-full max-h-[520px] object-contain transition-transform duration-150 select-none"
                >
              `}
            </div>
          </div>

          <!-- COLUMNA DERECHA: Formulario editable + conciliación -->
          <div class="lg:col-span-7 overflow-y-auto p-4 sm:p-5 space-y-4 max-h-[75vh] ${!isMobileDoc ? 'block' : 'hidden lg:block'}">
            ${this.state.warnings.length > 0 ? `
              <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
                ${this.state.warnings.map(w => `<div>⚠️ ${this.esc(w)}</div>`).join("")}
              </div>
            ` : ""}

            <!-- Sección Encabezado -->
            <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Datos del Documento y Proveedor</h4>
                <button type="button" onclick="PurchasesOCR.state.step='upload'; PurchasesOCR.renderModal();" class="text-[11px] font-bold text-blue-400 hover:text-blue-300">← Cambiar archivo</button>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">Tipo</label>
                  <select onchange="PurchasesOCR.updateHeaderField('documentType', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-100">
                    <option value="FACTURA" ${h.documentType === "FACTURA" ? "selected" : ""}>Factura Compra</option>
                    <option value="ORDEN_COMPRA" ${h.documentType === "ORDEN_COMPRA" ? "selected" : ""}>Orden de Compra</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">Folio / Número *</label>
                  <input type="text" value="${this.esc(h.documentNumber)}" oninput="PurchasesOCR.updateHeaderField('documentNumber', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-100">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">Fecha Emisión</label>
                  <input type="date" value="${this.esc(h.issueDate)}" onchange="PurchasesOCR.updateHeaderField('issueDate', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">Bodega / Almacén</label>
                  <input type="text" value="${this.esc(h.warehouse)}" oninput="PurchasesOCR.updateHeaderField('warehouse', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div class="sm:col-span-2">
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">
                    Proveedor
                    ${h.createNewSupplier ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">Nuevo Proveedor (Crear al aprobar)</span>` : ""}
                  </label>
                  <select onchange="PurchasesOCR.onSupplierChange(this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-100">
                    <option value="">-- Seleccionar proveedor --</option>
                    <option value="__NEW__" ${h.createNewSupplier ? "selected" : ""}>✨ + Crear Nuevo Proveedor (${this.esc(h.supplierName || "Nuevo")})</option>
                    ${suppliers.map(s => `<option value="${this.esc(s.id)}" ${!h.createNewSupplier && String(h.supplierId) === String(s.id) ? "selected" : ""}>${this.esc(s.name)}${s.nit ? ` • NIT ${this.esc(s.nit)}` : ""}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-400 mb-1">Total en Documento (${this.esc(h.currency)})</label>
                  <input type="number" min="0" step="1" value="${Number(h.extractedTotal) || 0}" oninput="PurchasesOCR.updateHeaderNumber('extractedTotal', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-blue-400 text-right">
                </div>
              </div>

              ${h.createNewSupplier ? `
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800">
                  <input type="text" placeholder="Nombre razón social *" value="${this.esc(h.supplierName)}" oninput="PurchasesOCR.updateHeaderField('supplierName', this.value)" class="bg-slate-800 border border-amber-500/40 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                  <input type="text" placeholder="NIT / Identificación" value="${this.esc(h.supplierNit)}" oninput="PurchasesOCR.updateHeaderField('supplierNit', this.value)" class="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                  <input type="text" placeholder="Teléfono" value="${this.esc(h.supplierPhone)}" oninput="PurchasesOCR.updateHeaderField('supplierPhone', this.value)" class="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                  <input type="text" placeholder="Dirección" value="${this.esc(h.supplierAddress)}" oninput="PurchasesOCR.updateHeaderField('supplierAddress', this.value)" class="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-100">
                </div>
              ` : ""}
            </div>

            <!-- Tabla editable de ítems -->
            <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Líneas de Detalle (${this.state.items.length})</h4>
                <button type="button" onclick="PurchasesOCR.addManualRow()" class="px-3 py-1 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-bold">+ Agregar Fila</button>
              </div>

              <div class="space-y-2.5">
                ${this.state.items.map((item, idx) => this.renderItemRow(item, idx, products)).join("")}
              </div>
            </div>

            <!-- Cuadre Matemático en Vivo y Botón Aprobar -->
            <div id="ocr-reconciliation-box" class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Conciliación Matemática</span>
                <div id="ocr-rec-badge">${recBadge}</div>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div class="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                  <span class="text-[10px] text-slate-400 block">Subtotal Líneas</span>
                  <strong id="ocr-calc-sub" class="font-mono text-slate-100">${DB.formatMoney(totals.linesSubtotal)}</strong>
                </div>
                <div class="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                  <span class="text-[10px] text-slate-400 block">Impuestos / Desc.</span>
                  <strong id="ocr-calc-tax" class="font-mono text-slate-200">+${DB.formatMoney(totals.effectiveTax)} / -${DB.formatMoney(totals.effectiveDiscount)}</strong>
                </div>
                <div class="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                  <span class="text-[10px] text-slate-400 block">Calculado Líneas</span>
                  <strong id="ocr-calc-total" class="font-mono text-emerald-400">${DB.formatMoney(totals.calculatedTotal)}</strong>
                </div>
                <div class="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                  <span class="text-[10px] text-slate-400 block">Total Documento</span>
                  <strong id="ocr-ext-total" class="font-mono text-blue-400">${DB.formatMoney(totals.extractedTotal)}</strong>
                </div>
              </div>

              <div class="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button type="button" onclick="PurchasesOCR.closeModal()" class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold">Cancelar</button>
                <button type="button" onclick="PurchasesOCR.approveDocument()" class="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-500/20 transition-all">
                  ${h.documentType === "ORDEN_COMPRA" ? "✓ Aprobar y Guardar Orden de Compra" : "✓ Aprobar e Impactar Inventario/Compras"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderItemRow(item, idx, products) {
    const lineTotal = Math.max(0, (Number(item.quantity) || 0) * (Number(item.unitCost) || 0) + (Number(item.taxAmount) || 0) - (Number(item.discountLine) || 0));
    const badgeMap = {
      alta: `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">Coincidencia Alta</span>`,
      media: `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">Coincidencia Media</span>`,
      sin_coincidencia: `<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">Sin coincidencia</span>`
    };
    const badge = item.createNewProduct
      ? `<span class="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold">+ Nuevo Producto</span>`
      : (badgeMap[item.confidence] || badgeMap.sin_coincidencia);

    const categories = DB.get("categories");

    return `
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2.5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-slate-500 font-mono">#${idx + 1}</span>
            ${badge}
            <span class="text-slate-300 font-semibold truncate">${this.esc(item.description || "Ítem manual")}</span>
            ${item.skuProveedor ? `<span class="text-[10px] font-mono text-slate-400">SKU: ${this.esc(item.skuProveedor)}</span>` : ""}
          </div>
          <button type="button" aria-label="Eliminar fila ${idx + 1}" onclick="PurchasesOCR.removeRow(${idx})" class="text-rose-400 hover:text-rose-300 font-bold px-1.5">✕</button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <div class="sm:col-span-5">
            <label class="block text-[10px] font-bold text-slate-400 mb-1">Producto del Catálogo Interno</label>
            <div class="flex gap-1.5">
              <select onchange="PurchasesOCR.onRowProductSelect(${idx}, this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100">
                <option value="">-- Vincular producto --</option>
                ${products.map(p => `<option value="${this.esc(p.id)}" ${!item.createNewProduct && String(item.productId) === String(p.id) ? "selected" : ""}>${this.esc(p.name)} (Stock: ${p.stock})</option>`).join("")}
              </select>
              <button
                type="button"
                title="Crear producto nuevo en catálogo"
                onclick="PurchasesOCR.toggleNewProductRow(${idx})"
                class="px-2 py-1.5 rounded-lg border text-[11px] font-bold shrink-0 ${item.createNewProduct ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-800 text-blue-300 border-slate-700 hover:bg-slate-700'}"
              >
                + Nuevo
              </button>
            </div>
          </div>

          <div class="sm:col-span-2">
            <label class="block text-[10px] font-bold text-slate-400 mb-1">Cant. (${this.esc(item.unit)})</label>
            <input type="number" min="0.01" step="any" value="${item.quantity}" oninput="PurchasesOCR.updateRowNumber(${idx}, 'quantity', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-slate-100 text-center">
          </div>

          <div class="sm:col-span-2">
            <label class="block text-[10px] font-bold text-slate-400 mb-1">Costo Unit.</label>
            <input type="number" min="0" step="1" value="${item.unitCost}" oninput="PurchasesOCR.updateRowNumber(${idx}, 'unitCost', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-blue-400 text-right">
          </div>

          <div class="sm:col-span-1">
            <label class="block text-[10px] font-bold text-slate-400 mb-1">Imp.</label>
            <input type="number" min="0" step="1" value="${item.taxAmount}" oninput="PurchasesOCR.updateRowNumber(${idx}, 'taxAmount', this.value)" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-200 text-right">
          </div>

          <div class="sm:col-span-2 text-right">
            <span class="block text-[10px] font-bold text-slate-400 mb-1">Total Línea</span>
            <span id="ocr-row-total-${idx}" class="font-mono font-extrabold text-emerald-400">${DB.formatMoney(lineTotal)}</span>
          </div>
        </div>

        ${item.createNewProduct ? `
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 bg-slate-950/70 p-2 rounded-lg">
            <input type="text" placeholder="Nombre producto nuevo *" value="${this.esc(item.newProduct.name)}" oninput="PurchasesOCR.updateNewProductField(${idx}, 'name', this.value)" class="bg-slate-800 border border-blue-500/40 rounded-lg px-2 py-1 text-xs text-slate-100 sm:col-span-2">
            <select onchange="PurchasesOCR.updateNewProductField(${idx}, 'category', this.value)" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-100">
              ${categories.map(c => `<option value="${this.esc(c)}" ${item.newProduct.category === c ? "selected" : ""}>${this.esc(c)}</option>`).join("")}
            </select>
            <input type="number" min="1" placeholder="Precio Venta $" value="${item.newProduct.salePrice}" oninput="PurchasesOCR.updateNewProductField(${idx}, 'salePrice', Number(this.value) || 0)" class="bg-slate-800 border border-emerald-500/40 rounded-lg px-2 py-1 text-xs font-mono font-bold text-emerald-300 text-right">
          </div>
        ` : ""}
      </div>
    `;
  },

  adjustViewer(zoomDelta, rotDelta) {
    this.state.zoom = Math.min(3, Math.max(0.5, Math.round((this.state.zoom + zoomDelta) * 10) / 10));
    this.state.rotation = (this.state.rotation + rotDelta) % 360;
    this.renderSplitScreenStep();
  },

  updateHeaderField(field, value) {
    if (!this.state.header) return;
    this.state.header[field] = value;
    if (field === "documentType") {
      this.state.documentType = value;
      this.renderSplitScreenStep();
    }
  },

  updateHeaderNumber(field, value) {
    if (!this.state.header) return;
    this.state.header[field] = Number(value) || 0;
    this.refreshLiveReconciliation();
  },

  onSupplierChange(value) {
    const h = this.state.header;
    if (value === "__NEW__") {
      h.supplierId = "";
      h.createNewSupplier = true;
    } else {
      h.supplierId = value;
      h.createNewSupplier = false;
    }
    this.renderSplitScreenStep();
  },

  onRowProductSelect(idx, productId) {
    const item = this.state.items[idx];
    if (!item) return;
    item.productId = productId;
    item.createNewProduct = false;
    if (productId) {
      item.confidence = "alta";
    }
    this.renderSplitScreenStep();
  },

  toggleNewProductRow(idx) {
    const item = this.state.items[idx];
    if (!item) return;
    item.createNewProduct = !item.createNewProduct;
    if (item.createNewProduct) {
      item.productId = "";
      if (!item.newProduct.name) item.newProduct.name = item.description || "";
      if (!item.newProduct.salePrice && item.unitCost > 0) {
        item.newProduct.salePrice = Math.round((item.unitCost / 0.75) / 50) * 50;
      }
    }
    this.renderSplitScreenStep();
  },

  updateNewProductField(idx, field, value) {
    const item = this.state.items[idx];
    if (!item) return;
    item.newProduct[field] = value;
  },

  updateRowNumber(idx, field, value) {
    const item = this.state.items[idx];
    if (!item) return;
    item[field] = Math.max(0, Number(value) || 0);
    const totalEl = document.getElementById(`ocr-row-total-${idx}`);
    if (totalEl) {
      const lineTotal = Math.max(0, (item.quantity * item.unitCost) + item.taxAmount - item.discountLine);
      totalEl.textContent = DB.formatMoney(lineTotal);
    }
    this.refreshLiveReconciliation();
  },

  addManualRow() {
    this.state.items.push(this.createEmptyItem());
    this.renderSplitScreenStep();
  },

  removeRow(idx) {
    this.state.items.splice(idx, 1);
    this.renderSplitScreenStep();
  },

  refreshLiveReconciliation() {
    const totals = this.computeTotals();
    const elSub = document.getElementById("ocr-calc-sub");
    const elTax = document.getElementById("ocr-calc-tax");
    const elTotal = document.getElementById("ocr-calc-total");
    const elExt = document.getElementById("ocr-ext-total");
    const elBadge = document.getElementById("ocr-rec-badge");

    if (elSub) elSub.textContent = DB.formatMoney(totals.linesSubtotal);
    if (elTax) elTax.textContent = `+${DB.formatMoney(totals.effectiveTax)} / -${DB.formatMoney(totals.effectiveDiscount)}`;
    if (elTotal) elTotal.textContent = DB.formatMoney(totals.calculatedTotal);
    if (elExt) elExt.textContent = DB.formatMoney(totals.extractedTotal);
    if (elBadge) {
      const badges = {
        exacto: `<span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold">✓ Cuadre exacto</span>`,
        diferencia_menor: `<span class="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-extrabold">⚠️ Diferencia menor: ${DB.formatMoney(Math.abs(totals.difference))}</span>`,
        descuadre: `<span class="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-extrabold">🚨 Descuadre: ${DB.formatMoney(Math.abs(totals.difference))}</span>`,
        sin_referencia: `<span class="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 text-[11px] font-bold">Total manual (sin total de foto)</span>`
      };
      elBadge.innerHTML = badges[totals.reconciliationStatus];
    }
  },

  // Aprobación y transacción atómica
  async approveDocument() {
    if (!Auth.isAdmin()) {
      alert("Solo el Administrador puede aprobar compras u órdenes.");
      return;
    }

    const h = this.state.header;
    if (!h.documentNumber || !h.documentNumber.trim()) {
      alert("Ingresa el número o folio del documento.");
      return;
    }
    if (!h.createNewSupplier && !h.supplierId) {
      alert("Selecciona un proveedor o elige '+ Crear Nuevo Proveedor'.");
      return;
    }
    if (h.createNewSupplier && !h.supplierName.trim()) {
      alert("Ingresa el nombre del nuevo proveedor.");
      return;
    }
    if (this.state.items.length === 0) {
      alert("Debe existir al menos un ítem para aprobar el documento.");
      return;
    }

    for (let i = 0; i < this.state.items.length; i++) {
      const row = this.state.items[i];
      if (!row.quantity || row.quantity <= 0) {
        alert(`La fila #${i + 1} debe tener una cantidad mayor a 0.`);
        return;
      }
      if (!row.productId && !row.createNewProduct) {
        alert(`Vincula la fila #${i + 1} (${row.description || "sin descripción"}) a un producto del catálogo o usa '+ Nuevo'.`);
        return;
      }
      if (row.createNewProduct && (!row.newProduct.name.trim() || row.newProduct.salePrice <= 0)) {
        alert(`Completa el nombre y precio de venta del nuevo producto en la fila #${i + 1}.`);
        return;
      }
    }

    const totals = this.computeTotals();
    if (totals.reconciliationStatus === "descuadre") {
      const ok = confirm(`Existe un descuadre de ${DB.formatMoney(Math.abs(totals.difference))} entre el total del documento y la suma de líneas.\n\n¿Deseas aprobar y registrar de todas formas?`);
      if (!ok) return;
    }

    let attachmentId = null;
    let attachmentPath = null;
    if (this.state.fileInfo && this.state.fileInfo.dataUrl) {
      attachmentId = "doc-" + Date.now();
      await DocStorage.saveAttachment(attachmentId, this.state.fileInfo);
      if (typeof SupabaseSync !== "undefined" && SupabaseSync.isConnected()) {
        attachmentPath = await SupabaseSync.uploadAttachment(attachmentId, this.state.fileInfo);
      }
    }

    const txResult = this.commitTransaction(totals, attachmentId, attachmentPath);
    this.closeModal();
    StoreAudio.success();

    if (h.documentType === "ORDEN_COMPRA") {
      alert(`✓ Orden de Compra ${h.documentNumber} guardada en estado "Pendiente de Recepción".\nEl inventario físico no se modificó todavía.`);
    } else {
      let msg = `✓ Factura ${h.documentNumber} aprobada por ${DB.formatMoney(totals.calculatedTotal)}.\nSe actualizó el stock, los costos y el Kardex de inventario.`;
      if (txResult.lowMarginAlerts.length > 0) {
        msg += `\n\n⚠️ ${txResult.lowMarginAlerts.length} producto(s) quedaron con margen bajo (<15%): ` +
          txResult.lowMarginAlerts.map(a => `${a.name} (${a.margin}%)`).join(", ");
      }
      alert(msg);
    }
  },

  commitTransaction(totals, attachmentId, attachmentPath = null) {
    const h = this.state.header;
    const currentUser = Auth.getCurrentUser()?.name || "Administrador";
    const nowIso = new Date().toISOString();
    const lowMarginAlerts = [];

    DB.runTransaction((draft) => {
      const costMode = draft.store?.costUpdateMode || "last";
      let supplierId = h.supplierId;
      let supplierName = "";

      if (h.createNewSupplier) {
        supplierId = "sup-" + Date.now();
        supplierName = h.supplierName.trim();
        draft.suppliers.unshift({
          id: supplierId,
          name: supplierName,
          nit: (h.supplierNit || "").trim(),
          contact: "",
          phone: (h.supplierPhone || "").trim(),
          address: (h.supplierAddress || "").trim(),
          category: h.supplierCategory || "General"
        });
      } else {
        const foundSup = draft.suppliers.find(s => String(s.id) === String(supplierId));
        supplierName = foundSup ? foundSup.name : "Proveedor General";
      }

      const normalizedItems = this.state.items.map((row, idx) => {
        let product = null;
        if (row.createNewProduct) {
          const newProdId = "prod-" + Date.now() + "-" + idx;
          product = {
            id: newProdId,
            barcode: (row.newProduct.barcode || "").trim() || String(Date.now()).slice(-8) + idx,
            name: row.newProduct.name.trim(),
            category: row.newProduct.category || "Varios / Otros",
            unit: row.newProduct.unit || row.unit || "und",
            costPrice: row.unitCost,
            salePrice: Number(row.newProduct.salePrice) || row.unitCost,
            stock: 0,
            minStock: Number(row.newProduct.minStock) || 5,
            icon: "📦"
          };
          draft.products.unshift(product);
        } else {
          product = draft.products.find(p => String(p.id) === String(row.productId));
        }

        const lineSubtotal = (Number(row.quantity) || 0) * (Number(row.unitCost) || 0);
        const lineTotal = Math.max(0, lineSubtotal + (Number(row.taxAmount) || 0) - (Number(row.discountLine) || 0));

        return {
          productId: product.id,
          name: product.name,
          icon: product.icon || "📦",
          skuProveedor: row.skuProveedor || "",
          currentStock: product.stock,
          quantity: Number(row.quantity),
          unit: row.unit || product.unit || "und",
          unitCost: Number(row.unitCost),
          taxAmount: Number(row.taxAmount) || 0,
          discountLine: Number(row.discountLine) || 0,
          subtotal: lineTotal
        };
      });

      if (h.documentType === "ORDEN_COMPRA") {
        draft.purchaseOrders.unshift({
          id: "oc-" + Date.now(),
          documentType: "ORDEN_COMPRA",
          orderNumber: h.documentNumber.trim(),
          issueDate: h.issueDate,
          dueDate: h.dueDate,
          warehouse: h.warehouse,
          supplierId,
          supplierName,
          currency: h.currency,
          subtotal: totals.linesSubtotal,
          taxTotal: totals.effectiveTax,
          discountTotal: totals.effectiveDiscount,
          total: totals.calculatedTotal,
          status: "PENDIENTE_RECEPCION",
          validationStatus: totals.reconciliationStatus,
          ocrRaw: this.state.ocrRaw,
          attachmentId,
          attachmentPath,
          items: normalizedItems,
          createdBy: currentUser,
          createdAt: nowIso
        });
        return;
      }

      // Impacto real de Factura de Compra
      normalizedItems.forEach((item, idx) => {
        const prod = draft.products.find(p => String(p.id) === String(item.productId));
        if (!prod) return;

        const oldStock = Number(prod.stock) || 0;
        const oldCost = Number(prod.costPrice) || 0;
        const newStock = oldStock + item.quantity;
        let nextCost = item.unitCost;
        if (costMode === "weighted" && newStock > 0 && oldStock > 0) {
          nextCost = Math.round(((oldStock * oldCost) + (item.quantity * item.unitCost)) / newStock);
        }

        prod.stock = newStock;
        prod.costPrice = nextCost;

        if (oldCost !== nextCost) {
          draft.priceHistory.unshift({
            id: "ph-" + Date.now() + "-" + idx,
            productId: prod.id,
            productName: prod.name,
            oldCost,
            newCost: nextCost,
            oldPrice: prod.salePrice,
            newPrice: prod.salePrice,
            date: nowIso,
            changedBy: currentUser,
            reason: `Factura OCR ${h.documentNumber.trim()} (${supplierName})`
          });
        }

        draft.inventoryMovements.unshift({
          id: "mov-" + Date.now() + "-" + idx,
          type: "ENTRADA_COMPRA",
          documentNumber: h.documentNumber.trim(),
          warehouse: h.warehouse,
          supplierName,
          productId: prod.id,
          productName: prod.name,
          quantity: item.quantity,
          previousStock: oldStock,
          newStock,
          oldCost,
          newCost: nextCost,
          unitCost: item.unitCost,
          attachmentId,
          attachmentPath,
          registeredBy: currentUser,
          date: nowIso
        });

        const margin = DB.calcMargin(nextCost, prod.salePrice);
        if (margin < 15) {
          lowMarginAlerts.push({ name: prod.name, margin });
        }
      });

      draft.purchases.unshift({
        id: "com-" + Date.now(),
        documentType: "FACTURA",
        supplierId,
        supplierName,
        invoiceNumber: h.documentNumber.trim(),
        date: h.issueDate || nowIso,
        issueDate: h.issueDate,
        dueDate: h.dueDate,
        warehouse: h.warehouse,
        currency: h.currency,
        subtotal: totals.linesSubtotal,
        taxTotal: totals.effectiveTax,
        discountTotal: totals.effectiveDiscount,
        total: totals.calculatedTotal,
        validationStatus: totals.reconciliationStatus,
        ocrRaw: this.state.ocrRaw,
        attachmentId,
        attachmentPath,
        sourceOrderId: this.state.sourceOrderId || null,
        items: normalizedItems,
        registeredBy: currentUser
      });

      if (this.state.sourceOrderId) {
        const po = draft.purchaseOrders.find(o => String(o.id) === String(this.state.sourceOrderId));
        if (po) {
          po.status = "RECIBIDA";
          po.receivedAt = nowIso;
          po.receivedBy = currentUser;
        }
      }
    });

    return { lowMarginAlerts };
  },

  async receivePurchaseOrder(orderId) {
    if (!Auth.isAdmin()) return;
    const po = DB.getById("purchaseOrders", orderId);
    if (!po || po.status === "RECIBIDA") return;

    this.resetState("FACTURA");
    this.state.sourceOrderId = po.id;
    this.state.ocrRaw = po.ocrRaw || null;
    this.state.warnings = [`Recibiendo Orden de Compra ${po.orderNumber}. Verifica cantidades/costos contra la factura física y aprueba para impactar inventario.`];
    this.state.header = {
      ...this.state.header,
      documentType: "FACTURA",
      documentNumber: po.orderNumber ? `FAC-${po.orderNumber}` : ("FAC-" + Date.now().toString().slice(-4)),
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: po.dueDate || "",
      warehouse: po.warehouse || "Tienda Principal",
      currency: po.currency || "COP",
      supplierId: po.supplierId || "",
      createNewSupplier: false,
      supplierName: po.supplierName || "",
      extractedSubtotal: po.subtotal || 0,
      extractedTaxTotal: po.taxTotal || 0,
      extractedDiscountTotal: po.discountTotal || 0,
      extractedTotal: po.total || 0
    };
    this.state.items = (po.items || []).map(i => ({
      skuProveedor: i.skuProveedor || "",
      description: i.name,
      quantity: i.quantity,
      unit: i.unit || "und",
      unitCost: i.unitCost,
      taxRate: 0,
      taxAmount: i.taxAmount || 0,
      discountLine: i.discountLine || 0,
      productId: i.productId,
      confidence: "alta",
      createNewProduct: false,
      newProduct: { name: i.name, barcode: "", category: "Varios / Otros", unit: "und", salePrice: 0, minStock: 5 }
    }));

    if (po.attachmentId) {
      const att = await DocStorage.getAttachment(po.attachmentId);
      if (att && att.dataUrl) {
        this.state.fileInfo = {
          name: att.name,
          mimeType: att.mimeType,
          dataUrl: att.dataUrl,
          base64: att.dataUrl.split(",")[1] || ""
        };
      }
    }

    this.state.step = "review";
    const modal = document.getElementById("ocr-modal");
    if (modal) modal.classList.remove("hidden");
    this.renderModal();
  },

  async viewAttachment(attachmentId, attachmentPath = null) {
    const att = attachmentId ? await DocStorage.getAttachment(attachmentId) : null;
    let srcUrl = att?.dataUrl || null;
    let mimeType = att?.mimeType || (String(attachmentPath || "").endsWith(".pdf") ? "application/pdf" : "image/jpeg");
    let fileName = att?.name || "Documento adjunto";

    if (!srcUrl && attachmentPath && typeof SupabaseSync !== "undefined" && SupabaseSync.isConnected()) {
      srcUrl = await SupabaseSync.getSignedAttachmentUrl(attachmentPath);
    }

    if (!srcUrl) {
      alert("No se encontró el documento adjunto en este navegador ni en Supabase Storage.");
      return;
    }
    const modal = document.getElementById("attachment-preview-modal");
    const content = document.getElementById("attachment-preview-content");
    if (!modal || !content) return;

    content.innerHTML = mimeType === "application/pdf"
      ? `<iframe src="${srcUrl}" title="Documento PDF" class="w-full h-[70vh] rounded-xl bg-white"></iframe>`
      : `<img src="${srcUrl}" alt="${this.esc(fileName)}" class="max-h-[70vh] mx-auto rounded-xl object-contain">`;
    modal.classList.remove("hidden");
  },

  openKardexModal() {
    if (!Auth.isAdmin()) return;
    const modal = document.getElementById("kardex-modal");
    const tbody = document.getElementById("kardex-table-body");
    if (!modal || !tbody) return;

    const moves = DB.get("inventoryMovements");
    if (moves.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-slate-400 text-xs">No hay movimientos de Kardex registrados aún.</td></tr>`;
    } else {
      tbody.innerHTML = moves.slice(0, 100).map(m => `
        <tr class="border-b border-slate-800 text-xs">
          <td class="py-2 px-3 text-slate-400">${DB.formatDateTime(m.date)}</td>
          <td class="py-2 px-3"><span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">${this.esc(m.type)}</span></td>
          <td class="py-2 px-3 font-mono text-slate-300">${this.esc(m.documentNumber)}</td>
          <td class="py-2 px-3 font-semibold text-slate-100">${this.esc(m.productName)}</td>
          <td class="py-2 px-3 text-center font-mono text-emerald-400">+${m.quantity}</td>
          <td class="py-2 px-3 text-center font-mono text-slate-300">${m.previousStock} &rarr; ${m.newStock}</td>
          <td class="py-2 px-3 text-right font-mono text-blue-400">${DB.formatMoney(m.unitCost)}</td>
        </tr>
      `).join("");
    }

    modal.classList.remove("hidden");
  }
};
