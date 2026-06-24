// Analyzer page logic — análisis real via POST /api/v1/analysis/analyze

(function () {
  'use strict';

  const _EXAMPLE_EMAIL = {
    remitente: 'soporte.bancopichincha@gmail.com',
    asunto: 'URGENTE: Actualizacion de seguridad de su cuenta Banco Pichincha',
    contenido: 'Estimado cliente,\n\nLe informamos que su cuenta ha sido SUSPENDIDA temporalmente por actividad inusual.\n\nPara reactivar su cuenta debe verificar sus datos INMEDIATAMENTE haciendo clic en el siguiente enlace:\n\nhttp://banco-pichincha-seguridad.com/verificar?token=abc123\n\nIngrese su numero de cuenta, contrasena y tarjeta de coordenadas para confirmar su identidad.\n\nSi no confirma sus datos en las proximas 24 horas, su cuenta sera CANCELADA permanentemente.\n\nBanco Pichincha\nDepartamento de Seguridad',
  };

  // ── Form elements ──────────────────────────────────────────────────────────
  const form          = document.getElementById('analyzer-form');
  const remitenteEl   = document.getElementById('remitente');
  const asuntoEl      = document.getElementById('asunto');
  const contenidoEl   = document.getElementById('contenido');
  const btnAnalizar   = document.getElementById('btn-analizar');
  const btnLimpiar    = document.getElementById('btn-limpiar');
  const btnEjemplo    = document.getElementById('btn-ejemplo');
  const btnExportar   = document.getElementById('btn-exportar');

  // ── Result panel states ────────────────────────────────────────────────────
  const resultPlaceholder = document.getElementById('result-placeholder');
  const resultLoading     = document.getElementById('result-loading');
  const resultContent     = document.getElementById('result-content');

  // ── Result content nodes ───────────────────────────────────────────────────
  const resultStatusHeader  = document.getElementById('result-status-header');
  const resultStatusIcon    = document.getElementById('result-status-icon');
  const resultRiskLabel     = document.getElementById('result-risk-label');
  const resultRiskDesc      = document.getElementById('result-risk-desc');
  const resultProgressFill  = document.getElementById('result-progress-fill');
  const resultPercent       = document.getElementById('result-percent');
  const resultIndicators    = document.getElementById('result-indicators');
  const resultRecommendation = document.getElementById('result-recommendation');
  const resultRecIcon       = document.getElementById('result-rec-icon');
  const resultRecText       = document.getElementById('result-rec-text');

  // Último análisis exitoso — para PDF export
  let lastResult = null;
  let lastEmail  = null;

  // ── SVG icons ──────────────────────────────────────────────────────────────
  const ICONS = {
    alto:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    medio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
    bajo:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
  };

  // ── Panel state helpers ────────────────────────────────────────────────────
  function showPlaceholder() {
    resultPlaceholder.hidden = false;
    resultLoading.hidden     = true;
    resultContent.hidden     = true;
  }

  const loadingMsgEl  = document.getElementById('loading-msg');
  const loadingSubEl  = document.getElementById('loading-sub');
  let   _loadingTimer = null;

  function showLoading() {
    resultPlaceholder.hidden = true;
    resultLoading.hidden     = false;
    resultContent.hidden     = true;
    btnAnalizar.disabled     = true;
    btnAnalizar.innerHTML    = 'Analizando…';

    if (loadingMsgEl) loadingMsgEl.textContent = 'Analizando correo con IA...';
    if (loadingSubEl) loadingSubEl.textContent = 'Esto puede tardar unos segundos';

    // Si tarda >15s es probable que la API esté reintentando por límite de tasa
    _loadingTimer = setTimeout(function () {
      if (loadingMsgEl) loadingMsgEl.textContent = 'El motor de IA está bajo alta demanda…';
      if (loadingSubEl) loadingSubEl.textContent = 'Reintentando automáticamente. Por favor espere hasta 90 segundos.';
    }, 15000);
  }

  function _clearLoadingTimer() {
    if (_loadingTimer) { clearTimeout(_loadingTimer); _loadingTimer = null; }
  }

  function showResult(result) {
    resultPlaceholder.hidden = true;
    resultLoading.hidden     = true;
    resultContent.hidden     = false;
    _clearLoadingTimer();

    btnAnalizar.disabled  = false;
    btnAnalizar.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Analizar Correo`;

    const { nivel, porcentaje, indicadores, descripcion, recomendacion } = result;

    resultStatusHeader.className = 'result-status-header result-status-header--' + nivel;
    resultStatusIcon.innerHTML   = ICONS[nivel];
    resultRiskLabel.textContent  = nivel.toUpperCase();
    resultRiskDesc.textContent   = descripcion || _defaultDesc(nivel);

    resultProgressFill.style.width = porcentaje + '%';
    resultProgressFill.className   = 'progress-bar-fill progress-bar-fill--' + nivel;
    resultPercent.textContent      = porcentaje + '%';
    resultPercent.style.color      = 'var(--color-risk-' + nivel + ')';

    if (indicadores.length === 0) {
      resultIndicators.innerHTML = `<li class="indicator-item" style="color: var(--color-risk-low);">
        ${ICONS.bajo} Sin indicadores de phishing detectados
      </li>`;
    } else {
      resultIndicators.innerHTML = indicadores.map(function (ind) {
        return `<li class="indicator-item">${ICONS.alto}${_esc(ind)}</li>`;
      }).join('');
    }

    const boxClass = nivel === 'alto' ? 'alert-box--danger' : nivel === 'medio' ? 'alert-box--warning' : 'alert-box--success';
    resultRecommendation.className = 'alert-box ' + boxClass;
    resultRecIcon.innerHTML        = ICONS[nivel];
    resultRecText.innerHTML        = '<strong>Recomendación:</strong> ' + _esc(recomendacion);
  }

  // ── Field validation helpers ───────────────────────────────────────────────
  function _setError(input, msg) {
    input.closest('.field').classList.add('field--error');
    let el = input.closest('.field').querySelector('.field-error');
    if (!el) { el = document.createElement('span'); el.className = 'field-error'; input.closest('.field').appendChild(el); }
    el.textContent = msg;
  }

  function _clearError(input) {
    input.closest('.field').classList.remove('field--error');
    const el = input.closest('.field').querySelector('.field-error');
    if (el) el.remove();
  }

  function validateForm() {
    let ok = true;
    _clearError(remitenteEl); _clearError(asuntoEl); _clearError(contenidoEl);
    if (!remitenteEl.value.trim()) {
      _setError(remitenteEl, 'El remitente es obligatorio.'); ok = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(remitenteEl.value.trim())) {
      _setError(remitenteEl, 'Ingrese un correo electrónico válido.'); ok = false;
    }
    if (!asuntoEl.value.trim()) { _setError(asuntoEl, 'El asunto es obligatorio.'); ok = false; }
    if (!contenidoEl.value.trim()) {
      _setError(contenidoEl, 'El contenido del correo es obligatorio.'); ok = false;
    } else if (contenidoEl.value.trim().length < 10) {
      _setError(contenidoEl, 'El contenido es demasiado corto para analizarse.'); ok = false;
    }
    return ok;
  }

  // ── Toast ──────────────────────────────────────────────────────────────────
  function toast(msg, type) {
    const el = document.createElement('div');
    el.className = 'toast toast--' + (type || 'info');
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('toast--visible'); });
    setTimeout(function () {
      el.classList.remove('toast--visible');
      setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  }

  // ── HTML escaping ──────────────────────────────────────────────────────────
  function _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _defaultDesc(nivel) {
    return { alto: 'Correo de phishing altamente probable', medio: 'Correo sospechoso, proceda con precaución', bajo: 'Sin indicadores de phishing detectados' }[nivel] || '';
  }

  // ── Guardar en historial local ─────────────────────────────────────────────
  function _saveToHistory(apiData) {
    // Normaliza campos de la API al formato que usa historial.js
    const record = {
      id:           apiData.id,
      fecha:        apiData.fecha,
      remitente:    apiData.remitente,
      asunto:       apiData.asunto,
      contenido:    apiData.contenido,
      nivel:        apiData.nivel_riesgo,    // normalización: nivel_riesgo → nivel
      nivel_riesgo: apiData.nivel_riesgo,
      porcentaje:   apiData.porcentaje,
      indicadores:  apiData.indicadores,
      descripcion:  apiData.descripcion,
      recomendacion: apiData.recomendacion,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('pg_analyses') || '[]');
      existing.unshift(record);
      // Mantener máximo 200 análisis en localStorage
      localStorage.setItem('pg_analyses', JSON.stringify(existing.slice(0, 200)));
    } catch (_) {}
  }

  // ── Event: Analyze ─────────────────────────────────────────────────────────
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (!validateForm()) return;

    const remitente = remitenteEl.value.trim();
    const asunto    = asuntoEl.value.trim();
    const contenido = contenidoEl.value.trim();

    showLoading();

    try {
      const data = await API.post('/analysis/analyze', { remitente, asunto, contenido });

      if (!data) return; // redirigido a login por api-client.js

      // Normalizar para la UI (la API devuelve nivel_riesgo, la UI usa nivel)
      const result = {
        nivel:        data.nivel_riesgo,
        porcentaje:   data.porcentaje,
        indicadores:  data.indicadores,
        descripcion:  data.descripcion || _defaultDesc(data.nivel_riesgo),
        recomendacion: data.recomendacion,
      };

      lastResult = result;
      lastEmail  = { remitente: data.remitente, asunto: data.asunto, contenido: data.contenido };

      _saveToHistory(data);
      showResult(result);

      const labels = { alto: 'ALTO RIESGO', medio: 'RIESGO MEDIO', bajo: 'BAJO RIESGO' };
      toast('Análisis completo: ' + (labels[result.nivel] || result.nivel), result.nivel === 'bajo' ? 'success' : result.nivel === 'medio' ? 'warning' : 'danger');

    } catch (err) {
      _clearLoadingTimer();
      btnAnalizar.disabled  = false;
      btnAnalizar.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Analizar Correo`;
      showPlaceholder();
      toast((err.message || 'Error al contactar el motor de análisis.'), 'danger');
    }
  });

  // ── Event: Clear ───────────────────────────────────────────────────────────
  btnLimpiar.addEventListener('click', function () {
    form.reset();
    _clearError(remitenteEl); _clearError(asuntoEl); _clearError(contenidoEl);
    showPlaceholder();
    lastResult = null;
    lastEmail  = null;
  });

  // ── Event: Load example ────────────────────────────────────────────────────
  btnEjemplo.addEventListener('click', function () {
    remitenteEl.value = _EXAMPLE_EMAIL.remitente;
    asuntoEl.value    = _EXAMPLE_EMAIL.asunto;
    contenidoEl.value = _EXAMPLE_EMAIL.contenido;
    _clearError(remitenteEl); _clearError(asuntoEl); _clearError(contenidoEl);
    toast('Ejemplo de phishing cargado en el formulario.', 'info');
  });

  // ── Event: Export PDF ──────────────────────────────────────────────────────
  btnExportar.addEventListener('click', function () {
    if (!lastResult || !lastEmail) { toast('Analice un correo primero para exportar el reporte.', 'warning'); return; }
    _exportPDF(lastEmail, lastResult);
  });

  function _exportPDF(email, result) {
    if (typeof window.jspdf === 'undefined') { toast('La librería de PDF no está disponible. Verifique su conexión.', 'danger'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const now = new Date();
    const riskColors = { alto: [239, 68, 68], medio: [234, 179, 8], bajo: [34, 197, 94] };
    const riskColor = riskColors[result.nivel];

    doc.setFillColor(11, 19, 32); doc.rect(0, 0, 210, 42, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(20); doc.setFont('helvetica', 'bold');
    doc.text('PHISHGUARD AI', 14, 18);
    doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(154, 167, 194);
    doc.text('Reporte de Análisis de Correo Phishing', 14, 27);
    doc.text('Generado: ' + now.toLocaleString('es-EC'), 14, 34);

    doc.setFillColor(...riskColor); doc.roundedRect(146, 10, 50, 22, 3, 3, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text('RIESGO', 171, 20, { align: 'center' });
    doc.setFontSize(13); doc.setFont('helvetica', 'bold');
    doc.text(result.nivel.toUpperCase(), 171, 28, { align: 'center' });

    let y = 52;
    function sec(title) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 20, 20);
      doc.text(title, 14, y); y += 5; doc.setDrawColor(210, 210, 210); doc.line(14, y, 196, y); y += 7;
    }
    function fld(label, value) {
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(100, 100, 100);
      doc.text(label.toUpperCase(), 14, y); y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(20, 20, 20);
      const lines = doc.splitTextToSize(value, 182); doc.text(lines, 14, y); y += lines.length * 4.5 + 5;
    }

    sec('Datos del correo analizado');
    fld('Remitente', email.remitente); fld('Asunto', email.asunto);
    fld('Contenido', email.contenido.length > 500 ? email.contenido.substring(0, 500) + '…' : email.contenido);

    y += 2; sec('Resultado del análisis');
    doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(60, 60, 60);
    doc.text('Probabilidad de phishing:', 14, y);
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...riskColor); doc.text(result.porcentaje + '%', 70, y); y += 9;

    doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 20, 20); doc.setFontSize(9);
    doc.text('Indicadores detectados:', 14, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
    if (result.indicadores.length === 0) {
      doc.setTextColor(34, 197, 94); doc.text('• Sin indicadores de phishing detectados', 16, y); y += 6;
    } else {
      result.indicadores.forEach(function (ind) { doc.setTextColor(60, 60, 60); doc.text('• ' + ind, 16, y); y += 6; });
    }

    y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(20, 20, 20);
    doc.text('Recomendación:', 14, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
    const recLines = doc.splitTextToSize(result.recomendacion, 182); doc.text(recLines, 14, y);

    doc.setFillColor(240, 240, 240); doc.rect(0, 282, 210, 15, 'F');
    doc.setFontSize(7.5); doc.setTextColor(120, 120, 120);
    doc.text('PhishGuard AI — Sistema de Detección de Correos Phishing — Universidad Politécnica Salesiana Ecuador', 105, 289, { align: 'center' });
    doc.text('Reporte generado automáticamente con fines de análisis institucional. No redistribuir sin autorización.', 105, 294, { align: 'center' });

    const stamp = now.toISOString().slice(0, 10).replace(/-/g, '');
    doc.save('PhishGuard_Reporte_' + stamp + '.pdf');
    toast('Reporte PDF exportado correctamente.', 'success');
  }
})();
