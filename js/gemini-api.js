// ============================================
// GEMINI API - INTEGRACIÓN COMPLETA
// Compatible con Gemini 2.5 Pro, 2.5 Flash y 2.0
// ============================================

class GeminiAPI {
  constructor() {
    this.apiKey = null;
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
    this.model = 'gemini-2.5-flash'; // Cambia a 'gemini-2.5-pro' para más potencia
    this.isInitialized = false;
  }

  // Inicializar con API Key guardada o solicitarla
  async init() {
    // Intentar cargar key del localStorage
    this.apiKey = localStorage.getItem('gemini_api_key');
    
    if (!this.apiKey) {
      this.showApiKeyDialog();
      return false;
    }
    
    // Validar la API Key
    const isValid = await this.validateApiKey();
    if (!isValid) {
      localStorage.removeItem('gemini_api_key');
      this.showApiKeyDialog('La API Key no es válida. Intenta nuevamente.');
      return false;
    }
    
    this.isInitialized = true;
    this.showNotification('✅ Gemini AI conectado correctamente', 'success');
    return true;
  }

  // Mostrar diálogo para ingresar API Key
  showApiKeyDialog(errorMsg = '') {
    const message = errorMsg || 
      '🔑 Configuración de Google Gemini AI (100% gratuito):\n\n' +
      '1. Ve a https://aistudio.google.com/\n' +
      '2. Inicia sesión con tu cuenta Google\n' +
      '3. Haz clic en "Get API Key"\n' +
      '4. Crea una nueva API Key\n' +
      '5. Cópiala y pégala aquí\n\n' +
      '⚠️ Tu key se guarda SOLO en tu navegador.';
    
    const key = prompt(message);
    if (key && key.trim().startsWith('AIza')) {
      this.apiKey = key.trim();
      localStorage.setItem('gemini_api_key', this.apiKey);
      this.init(); // Reintentar inicialización
    } else if (key) {
      alert('❌ Formato inválido. La key debe comenzar con "AIza"');
      this.showApiKeyDialog();
    }
  }

  // Validar que la API Key funciona
  async validateApiKey() {
    try {
      const response = await fetch(
        `${this.baseURL}/models?key=${this.apiKey}`
      );
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Método principal de chat
  async chat(prompt, options = {}) {
    if (!this.isInitialized) {
      const initialized = await this.init();
      if (!initialized) return '❌ No se pudo conectar con Gemini AI. Configura tu API Key.';
    }

    const systemPrompt = options.systemPrompt || 
      'Eres un asistente experto en programación, inteligencia artificial y desarrollo de software. ' +
      'Responde de forma clara, educativa y práctica. Incluye ejemplos de código cuando sea relevante.';

    try {
      const response = await fetch(
        `${this.baseURL}/models/${this.model}:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }],
              role: "user"
            }],
            systemInstruction: {
              parts: [{ text: systemPrompt }]
            },
            generationConfig: {
              temperature: options.temperature || 0.7,
              maxOutputTokens: options.maxTokens || 4096,
              topP: 0.95,
              topK: 40
            },
            safetySettings: [
              {
                category: "HARM_CATEGORY_HARASSMENT",
                threshold: "BLOCK_MEDIUM_AND_ABOVE"
              },
              {
                category: "HARM_CATEGORY_HATE_SPEECH",
                threshold: "BLOCK_MEDIUM_AND_ABOVE"
              }
            ]
          })
        }
      );

      const data = await response.json();
      
      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        return this.formatResponse(data.candidates[0].content.parts[0].text);
      }
      
      if (data.error) {
        throw new Error(data.error.message);
      }
      
      return '❌ No se recibió respuesta del modelo. Intenta nuevamente.';
      
    } catch (error) {
      console.error('Gemini API Error:', error);
      if (error.message.includes('API key')) {
        localStorage.removeItem('gemini_api_key');
        this.isInitialized = false;
        return '❌ Error de autenticación. Por favor, reconfigure su API Key.';
      }
      return `❌ Error: ${error.message}`;
    }
  }

  // Análisis especializado de código
  async analyzeCode(code, language = 'auto', options = {}) {
    const langHint = language === 'auto' ? '' : ` (lenguaje: ${language})`;
    
    const prompt = `Eres un code reviewer experto. Analiza el siguiente código${langHint} y proporciona una respuesta estructurada:

📝 **RESUMEN RÁPIDO:** (1-2 líneas)

🐛 **POSIBLES PROBLEMAS:**
- [Si hay bugs o errores potenciales]

⚡ **OPTIMIZACIONES:**
- [Mejoras de rendimiento o legibilidad]

📚 **BUENAS PRÁCTICAS:**
- [Sugerencias según estándares del lenguaje]

💡 **EJEMPLO MEJORADO:** (si aplica)

Código a analizar:
\`\`\`${language === 'auto' ? '' : language}
${code}
\`\`\``;

    return await this.chat(prompt, {
      temperature: 0.3,
      maxTokens: 4096,
      systemPrompt: 'Eres un code reviewer senior. Sé conciso pero detallado. Enfócate en lo más importante.'
    });
  }

  // Explicación de código educativo
  async explainCode(code, language = 'auto', level = 'intermedio') {
    const levels = {
      principiante: 'explica como si fuera para alguien que está aprendiendo a programar',
      intermedio: 'explica asumiendo conocimientos básicos de programación',
      avanzado: 'explica a nivel de arquitectura y patrones de diseño'
    };
    
    const prompt = `Explica este código de forma educativa (nivel ${level}: ${levels[level]}):

\`\`\`${language === 'auto' ? '' : language}
${code}
\`\`\`

Por favor:
1. Explica qué hace el código línea por línea
2. Menciona los conceptos clave involucrados
3. Da un ejemplo de uso práctico`;

    return await this.chat(prompt, {
      temperature: 0.5,
      maxTokens: 4096,
      systemPrompt: 'Eres un profesor de programación paciente y claro. Usa analogías cuando sea útil.'
    });
  }

  // Generar código a partir de descripción
  async generateCode(description, language = 'python', context = '') {
    const prompt = `Genera código ${language} para la siguiente descripción:

DESCRIPCIÓN: ${description}

${context ? `CONTEXTO ADICIONAL: ${context}` : ''}

Requisitos:
- Código completo y funcional
- Comentarios explicativos en español
- Manejo de errores básico
- Sigue las mejores prácticas de ${language}

Devuelve SOLO el código con su documentación, sin explicaciones adicionales.`;

    return await this.chat(prompt, {
      temperature: 0.4,
      maxTokens: 4096,
      systemPrompt: 'Eres un ingeniero de software experto que genera código limpio, documentado y funcional.'
    });
  }

  // Depuración de errores
  async debugError(code, errorMessage, language = 'auto') {
    const prompt = `Ayuda a depurar este error:

CÓDIGO:
\`\`\`${language === 'auto' ? '' : language}
${code}
\`\`\`

ERROR:
${errorMessage}

Por favor:
1. Identifica la causa raíz del error
2. Explica por qué ocurre
3. Proporciona la solución corregida
4. Sugiere cómo evitar errores similares en el futuro`;

    return await this.chat(prompt, {
      temperature: 0.3,
      maxTokens: 4096,
      systemPrompt: 'Eres un experto en debugging. Sé preciso y práctico en tus soluciones.'
    });
  }

  // Sugerir mejoras de rendimiento
  async suggestOptimizations(code, language = 'auto') {
    const prompt = `Analiza el rendimiento de este código y sugiere optimizaciones:

\`\`\`${language === 'auto' ? '' : language}
${code}
\`\`\`

Enfócate en:
- Complejidad algorítmica (Big O)
- Uso de memoria
- Operaciones costosas
- Alternativas más eficientes
- Si el código ya es óptimo, confírmalo`;

    return await this.chat(prompt, {
      temperature: 0.4,
      maxTokens: 4096,
      systemPrompt: 'Eres un experto en optimización de código y algoritmos. Cita complejidades Big O cuando corresponda.'
    });
  }

  // Formatear respuesta (convertir markdown básico a HTML)
  formatResponse(text) {
    if (!text) return '';
    
    let formatted = text
      // Encabezados
      .replace(/^### (.*$)/gm, '<h4 style="color: #a5f3fc; margin: 1rem 0 0.5rem;">$1</h4>')
      .replace(/^## (.*$)/gm, '<h3 style="color: #38bdf8; margin: 1rem 0 0.5rem;">$1</h3>')
      .replace(/^# (.*$)/gm, '<h2 style="color: #60a5fa; margin: 1rem 0 0.5rem;">$1</h2>')
      // Código
      .replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre style="background: #0a0f1e; padding: 0.8rem; border-radius: 0.8rem; overflow-x: auto; margin: 0.8rem 0;"><code style="font-family: monospace; font-size: 0.85rem;">${code.trim()}</code></pre>`;
      })
      // Código inline
      .replace(/`([^`]+)`/g, '<code style="background: #1e293b; padding: 0.2rem 0.4rem; border-radius: 0.3rem; font-family: monospace;">$1</code>')
      // Listas
      .replace(/^- (.*$)/gm, '<li style="margin-left: 1.5rem;">$1</li>')
      .replace(/^\* (.*$)/gm, '<li style="margin-left: 1.5rem;">$1</li>')
      // Negritas
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Cursivas
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Saltos de línea
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>');
    
    return formatted;
  }

  // Notificación simple
  showNotification(msg, type) {
    const notif = document.createElement('div');
    notif.textContent = msg;
    notif.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; 
      background: ${type === 'success' ? '#10b981' : '#ef4444'}; 
      color: white; padding: 12px 20px; 
      border-radius: 40px; z-index: 10000;
      font-size: 0.9rem; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideIn 0.3s ease, fadeOut 3s ease 2.7s forwards;
    `;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
  }
}

// Agregar animaciones si no existen
if (!document.querySelector('#gemini-api-styles')) {
  const style = document.createElement('style');
  style.id = 'gemini-api-styles';
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes fadeOut {
      to { opacity: 0; visibility: hidden; }
    }
  `;
  document.head.appendChild(style);
}

// Exportar para uso global
window.GeminiAPI = GeminiAPI;