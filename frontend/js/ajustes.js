// Settings page — control de acceso por rol + bitácora + gestión de usuarios

(function () {
  'use strict';

  // ── Guard de roles ────────────────────────────────────────────────────────
  const _user = API.getUser();
  if (!_user || _user.rol === 'usuario') {
    window.location.replace('inicio.html');
    return;
  }

  const _isAdmin = _user.rol === 'admin';
  // admin-settings-grid está hidden por defecto en el HTML.
  // Solo se muestra para admin dentro del bloque if (_isAdmin) a continuación.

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

  // ── Bloques exclusivos del admin ──────────────────────────────────────────
  if (_isAdmin) {
    // Mostrar secciones exclusivas de admin (ocultas via CSS class .pg-admin-only)
    document.querySelectorAll('.pg-admin-only').forEach(function (el) {
      el.classList.remove('pg-admin-only');
    });
    const STORAGE_KEY = 'pg_settings';

    const modelEl        = document.getElementById('ai-model');
    const apiKeyEl       = document.getElementById('ai-key');
    const btnGuardarIA   = document.getElementById('btn-guardar-ia');
    const conexionStatus = document.getElementById('conexion-status');
    const curModelEl     = document.getElementById('ai-current-model');
    const curKeyEl       = document.getElementById('ai-current-key');

    const sliderLow      = document.getElementById('slider-low');
    const sliderMedium   = document.getElementById('slider-medium');
    const sliderHigh     = document.getElementById('slider-high');
    const lblLow         = document.getElementById('lbl-low');
    const lblMedium      = document.getElementById('lbl-medium');
    const lblHigh        = document.getElementById('lbl-high');
    const btnGuardarSens = document.getElementById('btn-guardar-sensibilidad');

    function loadSettings() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
    }

    function saveSettings(patch) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign(loadSettings(), patch)));
    }

    function updateSliderLabels() {
      lblLow.textContent    = sliderLow.value    + '%';
      lblMedium.textContent = sliderMedium.value + '%';
      lblHigh.textContent   = sliderHigh.value   + '%';
    }

    function restoreUI() {
      const s = loadSettings();
      if (s.thresholdLow    !== undefined) sliderLow.value    = s.thresholdLow;
      if (s.thresholdMedium !== undefined) sliderMedium.value = s.thresholdMedium;
      if (s.thresholdHigh   !== undefined) sliderHigh.value   = s.thresholdHigh;
      updateSliderLabels();
    }

    // ── Configuración del motor de IA (desde el backend) ────────────────────
    function _renderAICurrent(cfg) {
      curModelEl.textContent = cfg.model || '—';
      curKeyEl.textContent   = cfg.api_key_set ? cfg.api_key_masked : 'No configurada';
    }

    async function loadAIConfig() {
      try {
        const cfg = await API.get('/settings/ai');
        if (!cfg) return;
        _renderAICurrent(cfg);
        if (cfg.model) {
          // Si el modelo actual no está en la lista, agrégalo para poder seleccionarlo
          if (!Array.from(modelEl.options).some(function (o) { return o.value === cfg.model; })) {
            const opt = document.createElement('option');
            opt.value = cfg.model; opt.textContent = cfg.model;
            modelEl.insertBefore(opt, modelEl.firstChild);
          }
          modelEl.value = cfg.model;
        }
      } catch (err) {
        toast('No se pudo cargar la configuración de IA: ' + err.message, 'danger');
      }
    }

    sliderLow.addEventListener('input',    updateSliderLabels);
    sliderMedium.addEventListener('input', updateSliderLabels);
    sliderHigh.addEventListener('input',   updateSliderLabels);

    btnGuardarIA.addEventListener('click', async function () {
      const model  = modelEl.value;
      const apiKey = apiKeyEl.value.trim();

      const payload = { model: model };
      if (apiKey) payload.api_key = apiKey;

      btnGuardarIA.disabled    = true;
      btnGuardarIA.textContent = 'Guardando…';
      conexionStatus.style.display = 'none';

      try {
        const cfg = await API.put('/settings/ai', payload);
        apiKeyEl.value = '';                 // no conservar la key en el formulario
        _renderAICurrent(cfg);
        conexionStatus.style.display = 'block';
        conexionStatus.style.color   = 'var(--color-risk-low)';
        conexionStatus.textContent   = '✓ Configuración del motor de IA actualizada.';
        toast('Configuración guardada correctamente.', 'success');
      } catch (err) {
        conexionStatus.style.display = 'block';
        conexionStatus.style.color   = 'var(--color-risk-high)';
        conexionStatus.textContent   = '✗ ' + (err.message || 'Error al guardar.');
        toast('Error al guardar la configuración.', 'danger');
      } finally {
        btnGuardarIA.disabled    = false;
        btnGuardarIA.textContent = 'Guardar';
      }
    });

    btnGuardarSens.addEventListener('click', function () {
      saveSettings({
        thresholdLow:    parseInt(sliderLow.value, 10),
        thresholdMedium: parseInt(sliderMedium.value, 10),
        thresholdHigh:   parseInt(sliderHigh.value, 10),
      });
      toast('Umbrales de sensibilidad guardados.', 'success');
    });

    restoreUI();
    loadAIConfig();
    initUserManagement();
  }

  // ── Bitácora de auditoría (admin + analista) ──────────────────────────────
  (function initAudit() {
    const auditSection   = document.getElementById('audit-section');
    const auditTbody     = document.getElementById('audit-tbody');
    const auditEmpty     = document.getElementById('audit-empty');
    const auditLoading   = document.getElementById('audit-loading');
    const auditCount     = document.getElementById('audit-count');
    const btnRefresh     = document.getElementById('btn-audit-refresh');
    const btnExcel       = document.getElementById('btn-audit-excel');
    const filtroRes      = document.getElementById('audit-filtro-resultado');
    const filtroAcc      = document.getElementById('audit-filtro-accion');
    const filtroUsuario  = document.getElementById('audit-filtro-usuario');

    auditSection.hidden = false;

    function esc(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function buildAuditParams() {
      const params = new URLSearchParams();
      if (filtroUsuario && filtroUsuario.value) params.set('user_id', filtroUsuario.value);
      if (filtroRes.value) params.set('resultado', filtroRes.value);
      const acc = filtroAcc.value.trim();
      if (acc) params.set('accion', acc);
      params.set('limit', '100');
      return params;
    }

    // Carga el dropdown de usuarios para el filtro de bitácora
    async function loadUsersFilter() {
      try {
        const users = await API.get('/users');
        if (!users || !filtroUsuario) return;
        users.forEach(function (u) {
          const opt = document.createElement('option');
          opt.value = u.id;
          opt.textContent = u.nombre + ' (' + u.correo + ')';
          filtroUsuario.appendChild(opt);
        });
        filtroUsuario.addEventListener('change', loadAuditLogs);
      } catch (_) {
        // Si falla la carga de usuarios, el filtro queda con "Todos"
      }
    }

    async function loadAuditLogs() {
      auditLoading.hidden = false;
      auditTbody.innerHTML = '';
      auditEmpty.hidden = true;
      auditCount.textContent = '';

      try {
        const data = await API.get('/audit/logs?' + buildAuditParams().toString());
        const logs = data || [];
        auditCount.textContent = logs.length + ' registro' + (logs.length !== 1 ? 's' : '');

        if (logs.length === 0) {
          auditEmpty.hidden = false;
        } else {
          auditTbody.innerHTML = logs.map(function (log) {
            const ts      = log.timestamp ? new Date(log.timestamp).toLocaleString('es-EC') : '—';
            const resOk   = log.resultado === 'success';
            const resBadge = resOk
              ? `<span style="background:var(--color-risk-low);color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">OK</span>`
              : `<span style="background:var(--color-risk-high);color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">FAIL</span>`;
            const detalle  = log.detalle ? JSON.stringify(log.detalle) : '—';
            const userInfo = log.usuario_nombre
              ? `<span style="display:block;font-weight:600;">${esc(log.usuario_nombre)}</span><span style="font-size:10px;color:var(--color-text-muted);">${esc(log.usuario_correo || '')}</span>`
              : `<span style="color:var(--color-text-muted);font-size:11px;">Sistema</span>`;
            return `<tr>
              <td style="font-size:var(--font-size-sm);white-space:nowrap;">${esc(ts)}</td>
              <td style="font-size:var(--font-size-sm);">${userInfo}</td>
              <td style="font-size:var(--font-size-sm);font-family:monospace;">${esc(log.accion)}</td>
              <td style="text-align:center;">${resBadge}</td>
              <td style="font-size:var(--font-size-sm);">${esc(log.ip_address)}</td>
              <td style="font-size:11px;color:var(--color-text-muted);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(detalle)}">${esc(detalle)}</td>
            </tr>`;
          }).join('');
        }
      } catch (err) {
        auditEmpty.hidden = false;
        auditCount.textContent = 'Error al cargar: ' + err.message;
      } finally {
        auditLoading.hidden = true;
      }
    }

    async function exportAuditExcel() {
      btnExcel.disabled = true;
      btnExcel.textContent = 'Generando…';
      try {
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        await API.download(
          '/audit/export/excel?' + buildAuditParams().toString(),
          'PhishGuard_Auditoria_' + stamp + '.xlsx',
        );
        toast('Bitácora exportada correctamente.', 'success');
      } catch (err) {
        toast('Error al exportar: ' + err.message, 'danger');
      } finally {
        btnExcel.disabled = false;
        btnExcel.textContent = 'Exportar Excel';
      }
    }

    btnRefresh.addEventListener('click', loadAuditLogs);
    btnExcel.addEventListener('click', exportAuditExcel);
    filtroRes.addEventListener('change', loadAuditLogs);
    filtroAcc.addEventListener('input', function () {
      clearTimeout(filtroAcc._t);
      filtroAcc._t = setTimeout(loadAuditLogs, 400);
    });

    loadUsersFilter();
    loadAuditLogs();
  }());

  // ── Gestión de usuarios (solo admin) ─────────────────────────────────────
  function initUserManagement() {
    const section    = document.getElementById('users-section');
    const tbody      = document.getElementById('users-tbody');
    const emptyEl    = document.getElementById('users-empty');
    const loadingEl  = document.getElementById('users-loading');
    const modal      = document.getElementById('user-modal');
    const modalTitle = document.getElementById('user-modal-title');
    const form       = document.getElementById('user-form');
    const nombreEl   = document.getElementById('u-nombre');
    const correoEl   = document.getElementById('u-correo');
    const passwordEl = document.getElementById('u-password');
    const passHint   = document.getElementById('u-password-hint');
    const rolEl      = document.getElementById('u-rol');
    const formError  = document.getElementById('user-form-error');
    const btnNuevo   = document.getElementById('btn-nuevo-usuario');
    const btnCancel  = document.getElementById('btn-user-cancel');
    const btnSave    = document.getElementById('btn-user-save');

    // La clase pg-admin-only ya fue removida por el bloque if (_isAdmin)

    let _editingId = null;
    let _users     = [];

    function esc(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function rolBadge(rol) {
      const map = {
        admin:    { label: 'Admin',    color: 'var(--color-risk-high)' },
        analista: { label: 'Analista', color: 'var(--color-risk-medium)' },
        usuario:  { label: 'Usuario',  color: 'var(--color-risk-low)' },
      };
      const r = map[rol] || { label: rol, color: 'gray' };
      return `<span style="background:${r.color};color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">${esc(r.label)}</span>`;
    }

    function estadoBadge(activo, lockedUntil) {
      if (!activo) {
        return `<span style="background:var(--color-text-muted);color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">Inactivo</span>`;
      }
      if (lockedUntil && new Date(lockedUntil) > new Date()) {
        return `<span style="background:var(--color-risk-medium);color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">Bloqueado</span>`;
      }
      return `<span style="background:var(--color-risk-low);color:#fff;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;">Activo</span>`;
    }

    async function loadUsers() {
      loadingEl.hidden = false;
      tbody.innerHTML  = '';
      emptyEl.hidden   = true;

      try {
        _users = (await API.get('/users')) || [];

        if (_users.length === 0) {
          emptyEl.hidden = false;
        } else {
          const selfId = _user.id;
          tbody.innerHTML = _users.map(function (u) {
            const isLocked  = u.locked_until && new Date(u.locked_until) > new Date();
            const isSelf    = u.id === selfId;
            return `<tr>
              <td>${esc(u.nombre)}</td>
              <td style="font-size:var(--font-size-sm);">${esc(u.correo)}</td>
              <td>${rolBadge(u.rol)}</td>
              <td>${estadoBadge(u.activo, u.locked_until)}</td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn btn-secondary" data-action="edit" data-id="${esc(u.id)}"
                    style="font-size:11px;padding:4px 10px;">Editar</button>
                  ${u.activo
                    ? `<button class="btn btn-secondary" data-action="deactivate" data-id="${esc(u.id)}"
                        ${isSelf ? 'disabled title="No puedes desactivar tu propia cuenta"' : ''}
                        style="font-size:11px;padding:4px 10px;">Desactivar</button>`
                    : `<button class="btn btn-secondary" data-action="activate" data-id="${esc(u.id)}"
                        style="font-size:11px;padding:4px 10px;">Activar</button>`
                  }
                  ${isLocked
                    ? `<button class="btn btn-secondary" data-action="unlock" data-id="${esc(u.id)}"
                        style="font-size:11px;padding:4px 10px;">Desbloquear</button>`
                    : ''
                  }
                </div>
              </td>
            </tr>`;
          }).join('');

          tbody.querySelectorAll('[data-action]').forEach(function (btn) {
            btn.addEventListener('click', handleRowAction);
          });
        }
      } catch (err) {
        emptyEl.hidden = false;
        toast('Error al cargar usuarios: ' + err.message, 'danger');
      } finally {
        loadingEl.hidden = true;
      }
    }

    async function handleRowAction(e) {
      const action = e.currentTarget.dataset.action;
      const id     = e.currentTarget.dataset.id;
      const u      = _users.find(function (x) { return x.id === id; });

      if (action === 'edit') {
        openModal(u);
        return;
      }

      if (action === 'deactivate') {
        if (!confirm('¿Desactivar al usuario "' + (u ? u.nombre : '') + '"?\nNo podrá iniciar sesión.')) return;
        try {
          await API.del('/users/' + id);
          toast('Usuario desactivado.', 'success');
        } catch (err) { toast('Error: ' + err.message, 'danger'); return; }
      }

      if (action === 'activate') {
        try {
          await API.put('/users/' + id, { activo: true });
          toast('Usuario activado.', 'success');
        } catch (err) { toast('Error: ' + err.message, 'danger'); return; }
      }

      if (action === 'unlock') {
        try {
          await API.post('/users/' + id + '/unlock', {});
          toast('Cuenta desbloqueada.', 'success');
        } catch (err) { toast('Error: ' + err.message, 'danger'); return; }
      }

      loadUsers();
    }

    function openModal(u) {
      _editingId = u ? u.id : null;
      formError.style.display = 'none';
      form.reset();

      if (u) {
        modalTitle.textContent   = 'Editar Usuario';
        nombreEl.value           = u.nombre || '';
        correoEl.value           = u.correo || '';
        rolEl.value              = u.rol    || 'usuario';
        passwordEl.required      = false;
        passHint.style.display   = 'inline';
      } else {
        modalTitle.textContent   = 'Nuevo Usuario';
        passwordEl.required      = true;
        passHint.style.display   = 'none';
      }

      modal.style.display = 'flex';
      nombreEl.focus();
    }

    function closeModal() {
      modal.style.display = 'none';
      _editingId = null;
    }

    btnNuevo.addEventListener('click', function () { openModal(null); });
    btnCancel.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      formError.style.display = 'none';

      const nombre   = nombreEl.value.trim();
      const correo   = correoEl.value.trim();
      const password = passwordEl.value;
      const rol      = rolEl.value;

      if (!nombre) { nombreEl.focus(); return; }
      if (!correo) { correoEl.focus(); return; }
      if (!_editingId && !password) {
        formError.textContent    = 'La contraseña es obligatoria para nuevos usuarios.';
        formError.style.display  = 'block';
        passwordEl.focus();
        return;
      }

      const payload = { nombre, correo, rol };
      if (password) payload.password = password;

      btnSave.disabled    = true;
      btnSave.textContent = 'Guardando…';

      try {
        if (_editingId) {
          await API.put('/users/' + _editingId, payload);
          toast('Usuario actualizado correctamente.', 'success');
        } else {
          await API.post('/users', payload);
          toast('Usuario creado correctamente.', 'success');
        }
        closeModal();
        loadUsers();
      } catch (err) {
        formError.textContent   = err.message;
        formError.style.display = 'block';
      } finally {
        btnSave.disabled    = false;
        btnSave.textContent = 'Guardar';
      }
    });

    loadUsers();
  }

})();
