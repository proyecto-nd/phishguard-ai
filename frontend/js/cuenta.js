// Página Mi Cuenta — carga y actualiza perfil del usuario autenticado

(function () {
  'use strict';

  const formPerfil   = document.getElementById('form-perfil');
  const nombreEl     = document.getElementById('p-nombre');
  const correoEl     = document.getElementById('p-correo');
  const rolBadgeEl   = document.getElementById('p-rol-badge');
  const desdeEl      = document.getElementById('p-desde');
  const perfilError  = document.getElementById('perfil-error');
  const perfilOk     = document.getElementById('perfil-ok');
  const btnGuardar   = document.getElementById('btn-guardar-perfil');

  const formPassword = document.getElementById('form-password');
  const pwActualEl   = document.getElementById('pw-actual');
  const pwNuevaEl    = document.getElementById('pw-nueva');
  const pwConfEl     = document.getElementById('pw-confirmar');
  const passwordError = document.getElementById('password-error');
  const passwordOk    = document.getElementById('password-ok');
  const btnGuardarPw  = document.getElementById('btn-guardar-password');

  // ── Helpers ───────────────────────────────────────────────────────────────
  function showMsg(el, msg, isOk) {
    el.textContent    = msg;
    el.style.display  = 'block';
    el.style.background = isOk ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)';
    el.style.color      = isOk ? 'var(--color-risk-low)' : 'var(--color-risk-high)';
  }

  function hideMsg(el) { el.style.display = 'none'; }

  function rolBadge(rol) {
    const map = {
      admin:    { label: 'Administrador', color: 'var(--color-risk-high)' },
      analista: { label: 'Analista',      color: 'var(--color-risk-medium)' },
      usuario:  { label: 'Usuario',       color: 'var(--color-risk-low)' },
    };
    const r = map[rol] || { label: rol, color: 'gray' };
    const span = document.createElement('span');
    span.style.cssText = `background:${r.color};color:#fff;padding:3px 12px;border-radius:9999px;font-size:12px;font-weight:600;`;
    span.textContent = r.label;
    return span;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d      = new Date(iso);
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  // ── Cargar datos del perfil ───────────────────────────────────────────────
  async function loadProfile() {
    try {
      const user = await API.get('/auth/me');
      if (!user) return;

      nombreEl.value = user.nombre || '';
      correoEl.value = user.correo || '';
      desdeEl.textContent = formatDate(user.created_at);

      rolBadgeEl.innerHTML = '';
      rolBadgeEl.appendChild(rolBadge(user.rol));

      // Actualizar también el sessionStorage para que el navbar refleje cambios
      API.saveSession(API.getToken(), user);
    } catch (err) {
      showMsg(perfilError, 'Error al cargar el perfil: ' + err.message, false);
    }
  }

  // ── Guardar datos personales ──────────────────────────────────────────────
  formPerfil.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideMsg(perfilError);
    hideMsg(perfilOk);

    const nombre = nombreEl.value.trim();
    const correo = correoEl.value.trim();

    if (!nombre) { nombreEl.focus(); return; }
    if (!correo) { correoEl.focus(); return; }

    btnGuardar.disabled    = true;
    btnGuardar.textContent = 'Guardando…';

    try {
      const updated = await API.put('/auth/me', { nombre, correo });
      if (updated) {
        nombreEl.value = updated.nombre;
        correoEl.value = updated.correo;
        API.saveSession(API.getToken(), updated);
      }
      showMsg(perfilOk, 'Datos actualizados correctamente.', true);
    } catch (err) {
      showMsg(perfilError, err.message, false);
    } finally {
      btnGuardar.disabled    = false;
      btnGuardar.textContent = 'Guardar cambios';
    }
  });

  // ── Cambiar contraseña ────────────────────────────────────────────────────
  formPassword.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideMsg(passwordError);
    hideMsg(passwordOk);

    const actual    = pwActualEl.value;
    const nueva     = pwNuevaEl.value;
    const confirmar = pwConfEl.value;

    if (!actual) { pwActualEl.focus(); return; }
    if (!nueva)  { pwNuevaEl.focus();  return; }

    if (nueva !== confirmar) {
      showMsg(passwordError, 'Las contraseñas nuevas no coinciden.', false);
      pwConfEl.focus();
      return;
    }

    btnGuardarPw.disabled    = true;
    btnGuardarPw.textContent = 'Actualizando…';

    try {
      await API.put('/auth/me', {
        password_actual: actual,
        password_nuevo:  nueva,
      });
      formPassword.reset();
      showMsg(passwordOk, 'Contraseña cambiada correctamente.', true);
    } catch (err) {
      showMsg(passwordError, err.message, false);
    } finally {
      btnGuardarPw.disabled    = false;
      btnGuardarPw.textContent = 'Cambiar contraseña';
    }
  });

  loadProfile();

})();
