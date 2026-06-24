// PhishGuard AI — Cliente HTTP centralizado (Fase 5)
// Gestiona JWT, redirección a login en sesión expirada, e inyecta el botón de logout.

(function () {
  'use strict';

  const API_BASE = 'http://localhost:8000/api/v1';

  // Ruta de login relativa a la página actual
  const _LOGIN_PATH = window.location.pathname.includes('/pages/')
    ? '../index.html'
    : 'index.html';

  // ── Sesión ─────────────────────────────────────────────────────────────────

  function getToken() {
    return sessionStorage.getItem('pg_token') || null;
  }

  function getUser() {
    try { return JSON.parse(sessionStorage.getItem('pg_user') || 'null'); }
    catch { return null; }
  }

  function saveSession(token, user) {
    sessionStorage.setItem('pg_token', token);
    sessionStorage.setItem('pg_user', JSON.stringify(user));
  }

  function clearSession() {
    sessionStorage.removeItem('pg_token');
    sessionStorage.removeItem('pg_user');
  }

  function logout() {
    clearSession();
    window.location.replace(_LOGIN_PATH);
  }

  // ── Guard: redirige a login si no hay sesión en páginas protegidas ─────────

  if (window.location.pathname.includes('/pages/') && !getToken()) {
    window.location.replace('../index.html');
  }

  // ── Cliente HTTP ───────────────────────────────────────────────────────────

  async function request(method, path, body, requiresAuth) {
    if (requiresAuth === undefined) requiresAuth = true;

    const headers = { 'Content-Type': 'application/json' };

    if (requiresAuth) {
      const token = getToken();
      if (!token) { logout(); return null; }
      headers['Authorization'] = 'Bearer ' + token;
    }

    const opts = { method: method, headers: headers };
    if (body !== null && body !== undefined) {
      opts.body = JSON.stringify(body);
    }

    let resp;
    try {
      resp = await fetch(API_BASE + path, opts);
    } catch (_) {
      throw new Error('No se pudo conectar al servidor. Verifique que el backend esté en ejecución (puerto 8000).');
    }

    // Sesión expirada o token inválido → redirigir a login
    if (resp.status === 401 || (resp.status === 403 && requiresAuth)) {
      clearSession();
      window.location.replace(_LOGIN_PATH);
      return null;
    }

    if (!resp.ok) {
      let detail = 'Error HTTP ' + resp.status;
      try { const e = await resp.json(); detail = e.detail || detail; } catch (_) {}
      const err = new Error(detail);
      err.httpStatus = resp.status;
      throw err;
    }

    if (resp.status === 204) return null;
    return resp.json();
  }

  // ── Inyección de navbar (nombre de usuario + botón de cerrar sesión) ───────

  document.addEventListener('DOMContentLoaded', function () {
    if (!window.location.pathname.includes('/pages/')) return;

    const user = getUser();
    const navbarNav = document.querySelector('.navbar-nav');
    if (!navbarNav || !user) return;

    // Ocultar "Ajustes" para rol usuario
    navbarNav.querySelectorAll('.nav-link').forEach(function (link) {
      if (link.href && link.href.includes('ajustes.html') && user.rol === 'usuario') {
        link.style.display = 'none';
      }
    });

    // Inyectar "Mi Cuenta" si no existe ya en el navbar
    if (!navbarNav.querySelector('a[href*="cuenta.html"]')) {
      const isActive = window.location.pathname.includes('cuenta.html');
      const cuentaLink = document.createElement('a');
      cuentaLink.href = 'cuenta.html';
      cuentaLink.className = 'nav-link' + (isActive ? ' active' : '');
      cuentaLink.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
          '<circle cx="12" cy="7" r="4"></circle>' +
        '</svg>' +
        'Mi Cuenta';
      navbarNav.appendChild(cuentaLink);
    }

    const header = navbarNav.closest('header') || navbarNav.parentElement;
    const wrapper = document.createElement('div');
    wrapper.className = 'navbar-session';
    wrapper.innerHTML =
      '<span class="navbar-username">' + _esc(user.nombre || user.correo) + '</span>' +
      '<button id="btn-logout" class="btn-logout" title="Cerrar sesión">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">' +
          '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>' +
          '<polyline points="16 17 21 12 16 7"></polyline>' +
          '<line x1="21" y1="12" x2="9" y2="12"></line>' +
        '</svg>' +
        'Salir' +
      '</button>';

    header.appendChild(wrapper);
    document.getElementById('btn-logout').addEventListener('click', logout);
  });

  function _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── Descarga de archivos binarios (Excel, PDF del servidor) ──────────────

  async function download(path, filename) {
    const token = getToken();
    if (!token) { logout(); return; }

    let resp;
    try {
      resp = await fetch(API_BASE + path, {
        headers: { 'Authorization': 'Bearer ' + token },
      });
    } catch (_) {
      throw new Error('No se pudo conectar al servidor.');
    }

    if (resp.status === 401 || resp.status === 403) {
      clearSession();
      window.location.replace(_LOGIN_PATH);
      return;
    }

    if (!resp.ok) {
      let detail = 'Error HTTP ' + resp.status;
      try { const e = await resp.json(); detail = e.detail || detail; } catch (_) {}
      throw new Error(detail);
    }

    const blob = await resp.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ── API pública ────────────────────────────────────────────────────────────

  window.API = {
    get:          function (path, auth)       { return request('GET',    path, null, auth); },
    post:         function (path, body, auth) { return request('POST',   path, body, auth); },
    put:          function (path, body, auth) { return request('PUT',    path, body, auth); },
    del:          function (path, auth)       { return request('DELETE', path, null, auth); },
    download:     download,
    getToken:     getToken,
    getUser:      getUser,
    saveSession:  saveSession,
    clearSession: clearSession,
    logout:       logout,
  };
})();
