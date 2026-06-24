// History page logic — lee análisis desde GET /api/v1/analysis/history.
// Fallback a localStorage (análisis recientes del navegador) si el servidor no está disponible.
// Descarga Excel via GET /api/v1/analysis/export/excel.

(function () {
  'use strict';

  const tbody      = document.getElementById('history-tbody');
  const emptyState = document.getElementById('empty-state');
  const loadingEl  = document.getElementById('history-loading');
  const modal      = document.getElementById('detail-modal');
  const modalBody  = document.getElementById('modal-body');
  const btnClose   = document.getElementById('btn-close-modal');

  const filtroDesde     = document.getElementById('filtro-desde');
  const filtroHasta     = document.getElementById('filtro-hasta');
  const filtroRiesgo    = document.getElementById('filtro-riesgo');
  const filtroRemitente = document.getElementById('filtro-remitente');
  const filtroUsuario   = document.getElementById('filtro-usuario');
  const wrapUsuario     = document.getElementById('wrap-filtro-usuario');

  const ICON_EYE      = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
  const ICON_DOWNLOAD = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`;

  const BADGE_MAP = {
    alto:  `<span class="badge-risk badge-risk--high">Alto</span>`,
    medio: `<span class="badge-risk badge-risk--medium">Medio</span>`,
    bajo:  `<span class="badge-risk badge-risk--low">Bajo</span>`,
  };
  const PERCENT_CLASS = { alto: 'cell-percent--high', medio: 'cell-percent--medium', bajo: 'cell-percent--low' };

  // Registro actualmente mostrado — evita segunda consulta al servidor al abrir modal/PDF
  let _currentRecords = [];

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _formatDate(iso) {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return dd + '-' + months[d.getMonth()] + '-' + d.getFullYear() + ', ' + hh + ':' + mm;
  }

  function normalize(r) {
    return Object.assign({}, r, { nivel: r.nivel || r.nivel_riesgo || 'bajo' });
  }

  // ── Control de permisos y setup inicial ──────────────────────────────────
  function checkPermissions() {
    const user = API.getUser();
    if (user && user.rol === 'usuario') {
      const exportBtn = document.getElementById('btn-export-excel');
      if (exportBtn) exportBtn.hidden = true;
    }
    return true;
  }

  // ── Carga dropdown de usuarios (admin/analista) ───────────────────────────
  async function initUserFilter() {
    const user = API.getUser();
    if (!user || user.rol === 'usuario') return;

    if (wrapUsuario) wrapUsuario.hidden = false;

    try {
      const users = await API.get('/users');
      if (!users || !filtroUsuario) return;

      users.forEach(function (u) {
        const opt   = document.createElement('option');
        opt.value   = u.id;
        opt.textContent = u.nombre + ' (' + u.correo + ')';
        filtroUsuario.appendChild(opt);
      });

      filtroUsuario.addEventListener('change', applyFilters);
    } catch (_) {
      // Si falla, simplemente no se muestra el filtro de usuario
    }
  }

  // ── Query params desde los filtros ────────────────────────────────────────
  function buildParams() {
    const params = new URLSearchParams();
    // Convierte la fecha local seleccionada a límites UTC (ISO) para comparar
    // contra `fecha` (timestamptz en UTC). Evita el desfase por zona horaria.
    if (filtroDesde.value) {
      params.set('desde', new Date(filtroDesde.value + 'T00:00:00').toISOString());
    }
    if (filtroHasta.value) {
      params.set('hasta', new Date(filtroHasta.value + 'T23:59:59.999').toISOString());
    }
    if (filtroRiesgo.value && filtroRiesgo.value !== 'todos') params.set('nivel_riesgo', filtroRiesgo.value);
    const texto = filtroRemitente.value.trim();
    if (texto) params.set('remitente', texto);
    if (filtroUsuario && filtroUsuario.value) params.set('filtro_usuario', filtroUsuario.value);
    params.set('limit', '200');
    return params;
  }

  // ── Fallback local ────────────────────────────────────────────────────────
  function _loadLocalHistory() {
    let real = [];
    try { real = JSON.parse(localStorage.getItem('pg_analyses') || '[]'); } catch (_) {}

    const desde  = filtroDesde.value    ? new Date(filtroDesde.value    + 'T00:00:00') : null;
    const hasta  = filtroHasta.value    ? new Date(filtroHasta.value    + 'T23:59:59') : null;
    const riesgo = filtroRiesgo.value;
    const texto  = filtroRemitente.value.trim().toLowerCase();

    return real.filter(function (r) {
      const nivel = r.nivel || r.nivel_riesgo || 'bajo';
      const fecha = new Date(r.fecha);
      if (desde && fecha < desde) return false;
      if (hasta && fecha > hasta) return false;
      if (riesgo !== 'todos' && nivel !== riesgo) return false;
      if (texto && !r.remitente.toLowerCase().includes(texto)) return false;
      return true;
    });
  }

  // ── Carga principal: API → localStorage ───────────────────────────────────
  async function applyFilters() {
    if (!checkPermissions()) return;

    showLoading(true);

    try {
      const data = await API.get('/analysis/history?' + buildParams().toString());
      _currentRecords = (data || []).map(normalize);
      renderTable(_currentRecords);
    } catch (err) {
      // El backend no está disponible o la sesión expiró. Usar localStorage.
      _currentRecords = _loadLocalHistory().map(normalize);
      renderTable(_currentRecords);
      if (err.httpStatus !== 401 && err.httpStatus !== 403) {
        toast('Sin conexión al servidor. Mostrando datos locales.', 'warning');
      }
    } finally {
      showLoading(false);
    }
  }

  // ── Estado de carga ───────────────────────────────────────────────────────
  function showLoading(on) {
    if (loadingEl) loadingEl.hidden = !on;
    if (on) {
      tbody.innerHTML = '';
      emptyState.hidden = true;
    }
  }

  // ── Renderizar tabla ──────────────────────────────────────────────────────
  function renderTable(records) {
    if (records.length === 0) {
      tbody.innerHTML   = '';
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    tbody.innerHTML = records.map(function (r) {
      return `<tr data-id="${esc(String(r.id))}">
        <td>${esc(_formatDate(r.fecha))}</td>
        <td>${esc(r.remitente)}</td>
        <td>${BADGE_MAP[r.nivel] || ''}</td>
        <td class="${PERCENT_CLASS[r.nivel] || ''}">${r.porcentaje}%</td>
        <td>
          <div class="cell-actions">
            <button class="icon-btn btn-ver-detalle" title="Ver detalle" aria-label="Ver detalle" data-id="${esc(String(r.id))}">${ICON_EYE}</button>
            <button class="icon-btn btn-descargar"   title="Descargar PDF" aria-label="Descargar PDF" data-id="${esc(String(r.id))}">${ICON_DOWNLOAD}</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  // ── Modal de detalle ──────────────────────────────────────────────────────
  function openModal(record) {
    const indicatorsHtml = record.indicadores.length === 0
      ? '<span style="color: var(--color-risk-low);">Sin indicadores detectados</span>'
      : record.indicadores.map(function (i) { return '<li style="margin-bottom:4px;">• ' + esc(i) + '</li>'; }).join('');

    modalBody.innerHTML = `
      <div class="modal-field">
        <div class="modal-label">Fecha y hora</div>
        <div class="modal-value">${esc(_formatDate(record.fecha))}</div>
      </div>
      <div class="modal-field">
        <div class="modal-label">Remitente</div>
        <div class="modal-value">${esc(record.remitente)}</div>
      </div>
      <div class="modal-field">
        <div class="modal-label">Asunto</div>
        <div class="modal-value">${esc(record.asunto)}</div>
      </div>
      <div class="modal-field">
        <div class="modal-label">Nivel de riesgo</div>
        <div class="modal-value">${BADGE_MAP[record.nivel] || ''} &nbsp; <strong style="color: var(--color-risk-${record.nivel})">${record.porcentaje}%</strong></div>
      </div>
      <div class="modal-field">
        <div class="modal-label">Indicadores detectados</div>
        <ul class="modal-value">${indicatorsHtml}</ul>
      </div>
      <div class="modal-field">
        <div class="modal-label">Recomendación</div>
        <div class="modal-value">${esc(record.recomendacion)}</div>
      </div>
      <div class="modal-field">
        <div class="modal-label">Contenido analizado</div>
        <div class="modal-value" style="max-height:140px;overflow-y:auto;background:var(--color-surface-alt);border:1px solid var(--color-border);border-radius:var(--radius-sm);padding:8px;font-size:12px;">${esc(record.contenido || '')}</div>
      </div>
      <div style="margin-top:16px;display:flex;justify-content:flex-end;">
        <button class="btn btn-secondary btn-modal-pdf" data-id="${esc(String(record.id))}" style="gap:6px;">${ICON_DOWNLOAD} &nbsp; Descargar PDF</button>
      </div>`;

    modalBody.querySelector('.btn-modal-pdf').addEventListener('click', function () { exportPDF(record); });
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
  btnClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // ── Delegación de clicks en la tabla ─────────────────────────────────────
  tbody.addEventListener('click', function (e) {
    const verBtn      = e.target.closest('.btn-ver-detalle');
    const downloadBtn = e.target.closest('.btn-descargar');
    if (!verBtn && !downloadBtn) return;

    const id = (verBtn || downloadBtn).dataset.id;
    const record = _currentRecords.find(function (r) { return String(r.id) === String(id); });
    if (!record) return;

    if (verBtn)      openModal(record);
    if (downloadBtn) exportPDF(record);
  });

  // ── PDF individual ────────────────────────────────────────────────────────
  function exportPDF(record) {
    if (typeof window.jspdf === 'undefined') { alert('La librería de PDF no está disponible.'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const now = new Date();
    const riskColors = { alto: [239, 68, 68], medio: [234, 179, 8], bajo: [34, 197, 94] };
    const riskColor = riskColors[record.nivel];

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
    doc.text(record.nivel.toUpperCase(), 171, 28, { align: 'center' });

    let y = 52;
    function sec(t) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 20, 20);
      doc.text(t, 14, y); y += 5; doc.setDrawColor(210, 210, 210); doc.line(14, y, 196, y); y += 7;
    }
    function fld(label, value) {
      doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(100, 100, 100);
      doc.text(label.toUpperCase(), 14, y); y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(20, 20, 20);
      const lines = doc.splitTextToSize(value, 182); doc.text(lines, 14, y); y += lines.length * 4.5 + 5;
    }

    sec('Datos del correo analizado');
    fld('Fecha', _formatDate(record.fecha));
    fld('Remitente', record.remitente);
    fld('Asunto', record.asunto);
    fld('Contenido', (record.contenido || '').length > 500 ? record.contenido.substring(0, 500) + '…' : (record.contenido || ''));

    y += 2; sec('Resultado del análisis');
    doc.setFontSize(9); doc.setFont('helvetica', 'normal'); doc.setTextColor(60, 60, 60);
    doc.text('Probabilidad de phishing:', 14, y);
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...riskColor); doc.text(record.porcentaje + '%', 70, y); y += 9;

    doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 20, 20); doc.setFontSize(9);
    doc.text('Indicadores detectados:', 14, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
    if (record.indicadores.length === 0) {
      doc.setTextColor(34, 197, 94); doc.text('• Sin indicadores de phishing detectados', 16, y); y += 6;
    } else {
      record.indicadores.forEach(function (ind) { doc.setTextColor(60, 60, 60); doc.text('• ' + ind, 16, y); y += 6; });
    }

    y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(20, 20, 20);
    doc.text('Recomendación:', 14, y); y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60, 60, 60);
    const recLines = doc.splitTextToSize(record.recomendacion, 182); doc.text(recLines, 14, y);

    doc.setFillColor(240, 240, 240); doc.rect(0, 282, 210, 15, 'F');
    doc.setFontSize(7.5); doc.setTextColor(120, 120, 120);
    doc.text('PhishGuard AI — Sistema de Detección de Correos Phishing — Universidad Politécnica Salesiana Ecuador', 105, 289, { align: 'center' });
    doc.text('Reporte generado automáticamente con fines de análisis institucional.', 105, 294, { align: 'center' });

    const stamp = now.toISOString().slice(0, 10).replace(/-/g, '');
    doc.save('PhishGuard_Reporte_' + stamp + '.pdf');
  }

  // ── Exportar Excel desde backend ──────────────────────────────────────────
  async function exportExcel() {
    const btn = document.getElementById('btn-export-excel');
    if (btn) { btn.disabled = true; btn.textContent = 'Generando…'; }

    try {
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      await API.download(
        '/analysis/export/excel?' + buildParams().toString(),
        'PhishGuard_Historial_' + stamp + '.xlsx',
      );
      toast('Archivo Excel descargado correctamente.', 'success');
    } catch (err) {
      toast('Error al exportar Excel: ' + err.message, 'danger');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Exportar Excel'; }
    }
  }

  // ── Toast ─────────────────────────────────────────────────────────────────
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

  // ── Inicialización ────────────────────────────────────────────────────────
  const btnExportExcel = document.getElementById('btn-export-excel');
  if (btnExportExcel) btnExportExcel.addEventListener('click', exportExcel);

  [filtroDesde, filtroHasta, filtroRiesgo, filtroRemitente].forEach(function (el) {
    el.addEventListener('input', applyFilters);
  });

  initUserFilter();
  applyFilters();
})();
