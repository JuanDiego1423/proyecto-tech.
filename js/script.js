// ============================================
// TECHSPHERE - SCRIPT LIMPIO Y CORREGIDO
// Responsive + Ejecutor de Código + Gemini AI
// ============================================

// ========== VARIABLES GLOBALES ==========
let gemini = null;
let aiMode = "gemini"; // 'gemini' o 'simulated'
let executor = null; // Para el CodeExecutor

// ========== FUNCIÓN SIMULADA (FALLBACK LOCAL) ==========
function getSimulatedAIResponse(userCode) {
  if (!userCode || userCode.trim() === "") {
    return "📭 No he recibido código o consulta. Escribe algún fragmento o pregunta sobre programación/IA para ayudarte.";
  }
  const lowerInput = userCode.toLowerCase();

  if (
    lowerInput.includes("red neuronal") ||
    lowerInput.includes("neural network")
  ) {
    return "🧠 <span class='ai-badge'>IA Insight</span>: Una red neuronal es un sistema computacional inspirado en el cerebro. Capas de neuronas artificiales aprenden patrones mediante retropropagación. Frameworks: TensorFlow, PyTorch.";
  }

  if (
    lowerInput.includes("llm") ||
    lowerInput.includes("modelo de lenguaje") ||
    lowerInput.includes("gpt")
  ) {
    return "🤖 <span class='ai-badge'>Large Language Model</span>: Los LLMs como GPT-4 o Llama 3 se basan en Transformers. Usan atención multicabeza y entrenamiento masivo.";
  }

  if (lowerInput.includes("factorial")) {
    return "🐍 <span class='ai-badge'>Análisis Python</span>: La función recursiva factorial es correcta pero para n grandes puede haber RecursionError. Versión iterativa: function factorial(n) { let resultado = 1; for (let i = 2; i <= n; i++) resultado *= i; return resultado; }";
  }

  if (lowerInput.includes("javascript") || lowerInput.includes("js")) {
    return "🌐 <span class='ai-badge'>JavaScript & IA</span>: Puedes usar TensorFlow.js para ML en el navegador. Ejemplo: clasificación de imágenes en tiempo real.";
  }

  if (lowerInput.includes("optimizar") && lowerInput.includes("bucle")) {
    return "⚙️ <span class='ai-badge'>Optimización</span>: Usa list comprehensions en Python, evita funciones dentro del bucle y considera usar map/filter.";
  }

  if (lowerInput.includes("debugging") || lowerInput.includes("debug")) {
    return "🐞 <span class='ai-badge'>Debugging</span>: Usa breakpoints, console.log o print statements. Herramientas como Copilot pueden sugerir correcciones automáticas.";
  }

  if (lowerInput.includes("capital") && lowerInput.includes("francia")) {
    return "🌍 La capital de Francia es París. Es conocida como la 'Ciudad de la Luz'.";
  }

  return "✨ <span class='ai-badge'>Asistente IA Tech</span>: He analizado tu consulta. Para profundizar: Revisa documentación oficial, aplica principios SOLID y considera calidad de datos. ¿Puedo ayudarte con un tema más concreto?";
}

// ========== FUNCIÓN UPDATE RESPONSE CON GEMINI ==========
async function updateResponse() {
  const codeInput = document.getElementById("codeInput");
  const responseBox = document.getElementById("responseBox");

  if (!codeInput || !responseBox) return;

  const codeContent = codeInput.value;

  if (!codeContent.trim()) {
    responseBox.innerHTML = `<p><i class="fas fa-microchip"></i> <strong>🤖 Asistente IA:</strong></p>
                             <div style="margin-top: 8px;">📭 Escribe código o una pregunta sobre programación/IA para comenzar.</div>`;
    return;
  }

  // Mostrar loading
  responseBox.innerHTML = `<p><i class="fas fa-microchip"></i> <strong>🤖 IA pensando...</strong></p>
                           <div style="margin-top: 8px;">
                             <i class="fas fa-spinner fa-pulse"></i> 
                             ${aiMode === "gemini" && gemini && gemini.isInitialized ? "Consultando Google Gemini AI..." : "Procesando en modo simulado..."}
                           </div>`;

  try {
    let respuesta;
    const isCodeQuestion =
      codeContent.includes("def ") ||
      codeContent.includes("function") ||
      codeContent.includes("class ") ||
      codeContent.includes("import ") ||
      codeContent.includes("#") ||
      /[{}[\]();]/.test(codeContent);

    if (aiMode === "gemini" && gemini && gemini.isInitialized) {
      // Usar Gemini real
      if (isCodeQuestion && codeContent.length < 2000) {
        respuesta = await gemini.analyzeCode(codeContent);
      } else {
        respuesta = await gemini.chat(codeContent);
      }
    } else {
      // Usar simulación local
      respuesta = getSimulatedAIResponse(codeContent);
    }

    const modeText =
      aiMode === "gemini" && gemini && gemini.isInitialized
        ? "Gemini AI"
        : "Simulado";
    const modeIcon =
      aiMode === "gemini" && gemini && gemini.isInitialized ? "🧠" : "💻";

    responseBox.innerHTML = `<p><i class="fas fa-microchip"></i> <strong>🤖 ${modeIcon} Respuesta (${modeText}):</strong></p>
                             <div style="margin-top: 12px; line-height: 1.6;">${respuesta}</div>
                             <hr style="margin: 16px 0 8px; opacity:0.2;">
                             <p style="font-size:0.7rem; opacity:0.7;">
                               <i class="fas fa-info-circle"></i> 
                               ${aiMode === "gemini" && gemini && gemini.isInitialized ? "Usando Google Gemini AI en la nube." : "Modo local sin API - Configura Gemini para respuestas más precisas."}
                             </p>`;
  } catch (error) {
    console.error("Error en updateResponse:", error);
    responseBox.innerHTML = `<p><i class="fas fa-exclamation-triangle"></i> <strong>Error:</strong></p>
                             <div style="margin-top: 8px; color: #ef4444;">${error.message}</div>`;
  }
}

// ========== CLASE CODEEXECUTOR (Ejecutar código en tiempo real) ==========
class CodeExecutor {
  constructor() {
    this.setupEventListeners();
    this.safeContext = this.createSafeContext();
  }

  setupEventListeners() {
    const executeBtn = document.getElementById("executeBtn");
    const clearBtn = document.getElementById("clearBtn");
    const closeConsole = document.getElementById("closeConsole");

    if (executeBtn)
      executeBtn.addEventListener("click", () => this.executeCode());
    if (clearBtn) clearBtn.addEventListener("click", () => this.clearResults());
    if (closeConsole)
      closeConsole.addEventListener("click", () => this.hideConsole());
  }

  createSafeContext() {
    return {
      console: {
        log: (...args) => this.addToConsole("log", args),
        error: (...args) => this.addToConsole("error", args),
        warn: (...args) => this.addToConsole("warn", args),
        info: (...args) => this.addToConsole("info", args),
      },
      alert: (msg) => this.addToConsole("info", [`[ALERTA] ${msg}`]),
      confirm: (msg) => {
        this.addToConsole("info", [`[CONFIRM] ${msg} (simulado: true)`]);
        return true;
      },
    };
  }

  addToConsole(type, args) {
    const consolePanel = document.getElementById("consolePanel");
    const consoleOutput = document.getElementById("consoleOutput");

    if (consolePanel) consolePanel.style.display = "block";
    if (!consoleOutput) return;

    const message = args
      .map((arg) => {
        if (typeof arg === "object") {
          try {
            return JSON.stringify(arg, null, 2);
          } catch (e) {
            return String(arg);
          }
        }
        return String(arg);
      })
      .join(" ");

    const colors = {
      log: "#10b981",
      error: "#ef4444",
      warn: "#f59e0b",
      info: "#3b82f6",
    };
    const color = colors[type] || "#cbd5e6";
    const icon =
      type === "error"
        ? "❌"
        : type === "warn"
          ? "⚠️"
          : type === "info"
            ? "ℹ️"
            : "📝";

    const consoleLine = document.createElement("div");
    consoleLine.style.color = color;
    consoleLine.style.marginBottom = "4px";
    consoleLine.style.fontFamily = "monospace";
    consoleLine.innerHTML = `<span style="opacity:0.7;">${icon}</span> ${message}`;
    consoleOutput.appendChild(consoleLine);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }

  showConsole() {
    const consolePanel = document.getElementById("consolePanel");
    if (consolePanel) consolePanel.style.display = "block";
  }

  hideConsole() {
    const consolePanel = document.getElementById("consolePanel");
    if (consolePanel) consolePanel.style.display = "none";
  }

  async executeCode() {
    const code = document.getElementById("codeInput").value;
    const language = document.getElementById("languageSelect").value;
    const resultOutput = document.getElementById("resultOutput");
    const consoleOutput = document.getElementById("consoleOutput");

    if (consoleOutput) consoleOutput.innerHTML = "";
    if (resultOutput)
      resultOutput.innerHTML =
        '<div class="result-warning"><i class="fas fa-spinner fa-pulse"></i> Ejecutando código...</div>';

    try {
      let result;
      switch (language) {
        case "javascript":
          result = await this.executeJavaScript(code);
          break;
        case "python":
          result = await this.executePython(code);
          break;
        case "html":
          result = await this.executeHTML(code);
          break;
        default:
          result = { success: false, output: "Lenguaje no soportado" };
      }

      if (resultOutput) {
        if (result.success) {
          resultOutput.innerHTML = `<div class="result-success">✅ ${result.output}</div>`;
        } else {
          resultOutput.innerHTML = `<div class="result-error">❌ Error: ${result.output}</div>`;
          this.showConsole();
        }
      }
    } catch (error) {
      if (resultOutput)
        resultOutput.innerHTML = `<div class="result-error">❌ Error inesperado: ${error.message}</div>`;
      this.addToConsole("error", [error.message]);
      this.showConsole();
    }
  }

  executeJavaScript(code) {
    return new Promise((resolve) => {
      try {
        let output = [];
        const customConsole = {
          log: (...args) => {
            output.push(args.join(" "));
            this.addToConsole("log", args);
          },
          error: (...args) => {
            output.push("Error: " + args.join(" "));
            this.addToConsole("error", args);
          },
          warn: (...args) => {
            output.push("Warning: " + args.join(" "));
            this.addToConsole("warn", args);
          },
        };
        const executeUserCode = new Function(
          "console",
          "context",
          `try { ${code} } catch(e) { console.error(e.message); throw e; }`,
        );
        executeUserCode(customConsole, this.safeContext);
        const finalOutput =
          output.length > 0
            ? output.join("\n")
            : "Código ejecutado correctamente (sin output visible)";
        resolve({ success: true, output: finalOutput });
      } catch (error) {
        resolve({ success: false, output: error.message });
      }
    });
  }

  async executePython(code) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (code.includes("print(")) {
      const match = code.match(/print\((.*?)\)/);
      if (match) {
        const content = match[1].replace(/['"]/g, "");
        return {
          success: true,
          output: `[Python Demo] ${content}\n\n💡 Para Python real se necesita backend.`,
        };
      }
    }
    return {
      success: true,
      output: `[Demo Python] Código analizado:\n${code.substring(0, 200)}...`,
    };
  }

  executeHTML(code) {
    return new Promise((resolve) => {
      try {
        const iframe = document.createElement("iframe");
        iframe.style.position = "absolute";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "none";
        document.body.appendChild(iframe);
        const iframeDoc = iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(
          `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:monospace;padding:20px;background:#0a0f1e;color:#e2e8f0;}</style></head><body>${code}</body></html>`,
        );
        iframeDoc.close();
        const renderedContent = iframeDoc.body.innerHTML;
        setTimeout(() => document.body.removeChild(iframe), 1000);
        resolve({
          success: true,
          output: `HTML renderizado correctamente.\n\nPreview: ${renderedContent.substring(0, 300)}...`,
        });
      } catch (error) {
        resolve({ success: false, output: error.message });
      }
    });
  }

  clearResults() {
    const resultOutput = document.getElementById("resultOutput");
    const consoleOutput = document.getElementById("consoleOutput");
    const consolePanel = document.getElementById("consolePanel");
    if (resultOutput)
      resultOutput.innerHTML =
        '<span style="color: #6b7280;">▶ Presiona "Ejecutar" para ver el resultado aquí</span>';
    if (consoleOutput) consoleOutput.innerHTML = "";
    if (consolePanel) consolePanel.style.display = "none";
  }
}

// ========== FUNCIONES DE GEMINI AI ==========
async function initGemini() {
  if (typeof window.GeminiAPI === "undefined") {
    console.log("⚠️ GeminiAPI no disponible");
    updateAIStatus("⚠️ Gemini no disponible", "#f59e0b");
    return false;
  }
  gemini = new window.GeminiAPI();
  const success = await gemini.init();
  if (success) {
    updateAIStatus("✅ Gemini AI Activo", "#10b981");
    showToast("🧠 Gemini AI conectado", "success");
  } else {
    updateAIStatus("⚠️ Modo Simulado", "#f59e0b");
  }
  return success;
}

function updateAIStatus(message, color) {
  const statusElement = document.getElementById("aiStatus");
  if (statusElement) {
    statusElement.innerHTML = message;
    statusElement.style.color = color;
  }
}

async function configureGemini() {
  if (gemini) {
    const success = await gemini.init();
    if (success) {
      showToast("✅ Gemini AI configurado", "success");
      aiMode = "gemini";
      const modeSelector = document.getElementById("aiMode");
      if (modeSelector) modeSelector.value = "gemini";
      updateAIStatus("✅ Gemini AI Activo", "#10b981");
    } else {
      showToast("❌ Error en API Key", "error");
    }
  } else if (typeof window.GeminiAPI !== "undefined") {
    gemini = new window.GeminiAPI();
    const success = await gemini.init();
    if (success) {
      aiMode = "gemini";
      showToast("✅ Gemini AI activado", "success");
      updateAIStatus("✅ Gemini AI Activo", "#10b981");
    }
  } else {
    showToast("❌ Módulo Gemini no cargado", "error");
  }
}

function setAIMode(mode) {
  aiMode = mode;
  localStorage.setItem("ai_mode", mode);
  showToast(`🔧 Modo: ${mode === "gemini" ? "Gemini AI" : "Simulado"}`, "info");
  if (mode === "gemini" && gemini && !gemini.isInitialized) configureGemini();
  updateAIStatus(
    mode === "gemini" ? "✅ Gemini AI" : "💻 Simulado",
    mode === "gemini" ? "#10b981" : "#f59e0b",
  );
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.textContent = message;
  const bgColor =
    type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#38bdf8";
  toast.style.cssText = `
    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
    background: ${bgColor}; color: white; padding: 10px 20px;
    border-radius: 40px; z-index: 10000; font-size: 0.9rem;
    animation: fadeInUp 0.3s ease, fadeOut 3s ease 2.7s forwards;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ========== DETECTAR DISPOSITIVO MÓVIL ==========
function isMobileDevice() {
  return (
    window.innerWidth <= 768 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    )
  );
}

// ========== INICIALIZACIÓN PRINCIPAL (UN SOLO DOMContentLoaded) ==========
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 TechSphere Iniciado");

  // --- Menú Hamburguesa ---
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
      const icon = menuToggle.querySelector("i");
      if (navLinks.classList.contains("active")) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-times");
      } else {
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      }
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        const icon = menuToggle.querySelector("i");
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      });
    });
  }

  // --- Botón Analizar con IA ---
  const analyzeBtn = document.getElementById("analyzeBtn");
  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", updateResponse);
    console.log("✅ Botón 'Analizar con IA' conectado");
  }

  // --- Atajo Ctrl+Enter ---
  const codeInput = document.getElementById("codeInput");
  if (codeInput) {
    codeInput.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        updateResponse();
      }
    });
  }

  // --- Inicializar CodeExecutor ---
  executor = new CodeExecutor();

  // --- Atajo Shift+Ctrl+Enter para ejecutar código ---
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      if (executor) executor.executeCode();
    }
  });

  // --- Configuración Gemini ---
  const modeSelector = document.getElementById("aiMode");
  const configBtn = document.getElementById("configureGeminiBtn");
  const savedMode = localStorage.getItem("ai_mode");

  if (modeSelector) {
    modeSelector.value = savedMode === "simulated" ? "simulated" : "gemini";
    aiMode = modeSelector.value;
    modeSelector.addEventListener("change", (e) => setAIMode(e.target.value));
  }
  if (configBtn) configBtn.addEventListener("click", configureGemini);

  // --- Indicador de estado en header ---
  const navbar = document.querySelector(".navbar");
  if (navbar && !document.getElementById("aiStatus")) {
    const statusSpan = document.createElement("div");
    statusSpan.id = "aiStatus";
    statusSpan.style.cssText = `font-size:0.7rem; background:#1e293b; padding:4px 10px; border-radius:20px; margin-left:10px;`;
    statusSpan.innerHTML =
      '<i class="fas fa-spinner fa-pulse"></i> Conectando...';
    navbar.appendChild(statusSpan);
  }

  // --- Ajustes móviles ---
  if (isMobileDevice()) {
    const textarea = document.getElementById("codeInput");
    if (textarea) textarea.style.fontSize = "16px";
    document.body.style.webkitOverflowScrolling = "touch";
  }

  // --- Touch optimizado ---
  document.querySelectorAll(".btn, .run-btn").forEach((btn) => {
    btn.addEventListener("touchstart", function () {
      this.style.opacity = "0.7";
    });
    btn.addEventListener("touchend", function () {
      this.style.opacity = "1";
    });
  });

  // --- Inicializar Gemini ---
  initGemini();

  // --- Respuesta inicial ---
  setTimeout(() => updateResponse(), 500);
});



// --- CSS para animaciones (solo si no existe) ---
if (!document.getElementById("techsphere-styles")) {
  const styleSheet = document.createElement("style");
  styleSheet.id = "techsphere-styles";
  styleSheet.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateX(-50%) translateY(20px); }
      to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @keyframes fadeOut {
      to { opacity: 0; visibility: hidden; }
    }
  `;
  document.head.appendChild(styleSheet);
}
