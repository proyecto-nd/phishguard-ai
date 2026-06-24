// Login page logic — Fase 5 (autenticación real contra POST /api/v1/auth/login)

(function () {
  'use strict';

  const form       = document.getElementById('login-form');
  const emailEl    = document.getElementById('email');
  const passwordEl = document.getElementById('password');
  const errorBox   = document.getElementById('login-error');
  const errorText  = errorBox.querySelector('span');
  const submitBtn  = document.getElementById('login-submit');

  // Si ya hay sesión activa, redirigir directamente al inicio
  if (API.getToken()) {
    window.location.replace('pages/inicio.html');
  }

  function showError(msg) {
    errorText.textContent = msg;
    errorBox.style.display = 'flex';
  }

  function hideError() {
    errorBox.style.display = 'none';
  }

  function setLoading(on) {
    submitBtn.disabled    = on;
    submitBtn.textContent = on ? 'Iniciando sesión…' : 'Iniciar sesión';
    emailEl.disabled      = on;
    passwordEl.disabled   = on;
  }

  function lockForm(msg) {
    submitBtn.disabled    = true;
    emailEl.disabled      = true;
    passwordEl.disabled   = true;
    showError(msg);
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideError();

    const correo   = emailEl.value.trim();
    const password = passwordEl.value;

    // Validación básica del lado del cliente
    if (!correo) {
      showError('Ingrese su correo institucional.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      showError('El formato del correo no es válido.');
      return;
    }
    if (!password) {
      showError('Ingrese su contraseña.');
      return;
    }

    setLoading(true);

    try {
      // POST /api/v1/auth/login — el servidor valida, aplica bloqueo y devuelve JWT
      const data = await API.post('/auth/login', { correo, password }, false);

      // Persistir sesión y redirigir
      API.saveSession(data.access_token, data.user);
      window.location.href = 'pages/inicio.html';

    } catch (err) {
      setLoading(false);
      const msg = err.message || 'Error de conexión con el servidor.';

      // Si el servidor indica bloqueo, deshabilitar el formulario
      if (msg.toLowerCase().includes('bloqueada') || msg.toLowerCase().includes('bloqueado')) {
        lockForm(msg);
      } else {
        showError(msg);
      }
    }
  });
})();
