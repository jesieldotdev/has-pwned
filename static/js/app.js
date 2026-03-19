/**
 * app.js — lógica principal.
 * Monta os componentes e gerencia o fluxo de verificação.
 */

// ─────────────────────────────────────────── mount
document.addEventListener('DOMContentLoaded', () => {
  mount('vc-header', HeaderComponent());
  mount('vc-field',  FieldComponent());
  mount('vc-footer', FooterComponent());

  // eventos
  document.getElementById('pwdInput')
    .addEventListener('keydown', e => { if (e.key === 'Enter') check(); });

  document.getElementById('checkBtn')
    .addEventListener('click', check);

  document.getElementById('toggleBtn')
    .addEventListener('click', togglePwd);
});

// ─────────────────────────────────────────── state
let pwdVisible = false;

function togglePwd() {
  pwdVisible = !pwdVisible;
  document.getElementById('pwdInput').type = pwdVisible ? 'text' : 'password';
  document.getElementById('toggleBtn').textContent = pwdVisible ? '🙈' : '👁';
}

// ─────────────────────────────────────────── check flow
async function check() {
  const pwd = document.getElementById('pwdInput').value.trim();

  clearResult();
  clearError();

  if (!pwd) { showError('Digite uma senha para verificar.'); return; }

  setLoading(true);

  try {
    const res  = await fetch('/check', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ password: pwd }),
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    showHash(data);
    showResult(data);

  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

// ─────────────────────────────────────────── UI helpers
function mount(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function setLoading(on) {
  const loader = document.getElementById('vc-loader');
  const btn    = document.getElementById('checkBtn');

  if (on) {
    loader.innerHTML = LoaderComponent();
    loader.classList.remove('hidden');
  } else {
    loader.classList.add('hidden');
  }
  btn.disabled = on;
}

function showResult(data) {
  const el = document.getElementById('vc-result');
  el.innerHTML = ResultComponent(data);
  el.classList.remove('hidden');
}

function clearResult() {
  const el = document.getElementById('vc-result');
  el.classList.add('hidden');
  el.innerHTML = '';
}

function showHash(data) {
  const el = document.getElementById('vc-hash');
  el.innerHTML = HashComponent(data);
  el.classList.remove('hidden');
}

function showError(msg) {
  const el = document.getElementById('vc-error');
  el.textContent = '⚠ ' + msg;
  el.classList.remove('hidden');
}

function clearError() {
  const el = document.getElementById('vc-error');
  el.classList.add('hidden');
  el.textContent = '';
}
