/**
 * components.js — renderiza cada bloco de UI de forma isolada.
 * Cada componente é uma função que retorna HTML string
 * e é montado pelo app.js no DOMContentLoaded.
 */

// ─────────────────────────────────────────── Header
function HeaderComponent() {
  return `
    <div class="text-center mb-10">
      <h1 class="font-head font-extrabold text-5xl tracking-tight text-white leading-none">
        Vault<span class="text-accent" style="text-shadow:0 0 20px rgba(0,255,157,.6)">Check</span>
      </h1>
      <p class="mt-2 text-xs tracking-[.25em] uppercase text-gray-600">
        Verificador de Senhas Comprometidas
      </p>
      <span class="inline-flex items-center gap-1.5 mt-3 px-3 py-1
                   bg-accent/10 border border-accent/25 rounded-full
                   text-[.7rem] text-accent tracking-widest">
        <span class="text-[.5rem] animate-pulse2">●</span>
        Powered by Have I Been Pwned
      </span>
    </div>
  `;
}

// ─────────────────────────────────────────── Password Field
function FieldComponent() {
  return `
    <div>
      <div class="flex justify-between items-center mb-2
                  text-[.7rem] tracking-[.2em] uppercase text-gray-600">
        <span>Sua Senha</span>
        <span class="text-accent text-[.65rem]">🔒 SHA-1 calculado no servidor</span>
      </div>
      <div class="relative flex items-center">
        <input
          id="pwdInput"
          type="password"
          placeholder="Digite sua senha..."
          autocomplete="off"
          spellcheck="false"
          class="w-full bg-white/[.03] border border-border rounded-lg
                 px-4 pr-12 py-3 font-mono text-base text-white tracking-widest
                 outline-none transition
                 focus:border-accent/40 focus:shadow-[0_0_0_3px_rgba(0,255,157,.08)]"
        />
        <button
          id="toggleBtn"
          type="button"
          class="absolute right-3 text-gray-600 hover:text-accent transition text-lg leading-none p-1"
          title="Mostrar/ocultar">
          👁
        </button>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────── Loader
function LoaderComponent() {
  return `
    <div class="text-center text-[.8rem] tracking-[.15em] text-gray-600">
      <span>CONSULTANDO BASE DE DADOS HIBP...</span>
      <div class="loader-track"><div class="loader-fill"></div></div>
    </div>
  `;
}

// ─────────────────────────────────────────── Result
function ResultComponent({ count, prefix, suffix }) {
  const safe = count === 0;
  const fmt  = count.toLocaleString('pt-BR');

  const borderClass = safe
    ? 'bg-accent/5 border-accent/25'
    : 'bg-danger/10 border-danger/30';

  const countBlock = safe ? '' : `
    <div class="text-center font-head font-extrabold text-4xl text-danger count-danger my-1">
      ${fmt}×
    </div>`;

  const desc = safe
    ? 'Esta senha não foi encontrada em nenhum vazamento conhecido.'
    : `Esta senha aparece <strong>${fmt} vez${count > 1 ? 'es' : ''}</strong> em bancos de dados de senhas vazadas. Hackers a conhecem.`;

  const urgency = count > 100_000
    ? 'Troque <strong>IMEDIATAMENTE</strong> — está em listas de ataque automático'
    : count > 1_000
    ? 'Troque o quanto antes — senha amplamente exposta'
    : 'Troque esta senha assim que possível';

  const tips = safe ? `
    <div class="mt-4 pt-4 border-t border-white/5 space-y-1.5">
      <p class="text-[.6rem] tracking-[.2em] uppercase text-gray-600 mb-2">Boas práticas</p>
      ${tip('Use senhas diferentes para cada serviço')}
      ${tip('Ative autenticação de dois fatores sempre que possível')}
      ${tip('Use um gerenciador de senhas — Bitwarden ou KeePass')}
    </div>` : `
    <div class="mt-4 pt-4 border-t border-white/5 space-y-1.5">
      <p class="text-[.6rem] tracking-[.2em] uppercase text-gray-600 mb-2">O que fazer agora</p>
      ${tip(urgency)}
      ${tip('Não reutilize esta senha em nenhum serviço')}
      ${tip('Verifique seus e-mails em <a href="https://haveibeenpwned.com" target="_blank" class="text-warn underline">haveibeenpwned.com</a>')}
      ${tip('Ative autenticação de dois fatores (2FA / TOTP)')}
    </div>`;

  return `
    <div class="rounded-xl p-5 border ${borderClass} animate-fadeUp">
      <div class="text-center text-4xl mb-2">${safe ? '✅' : '🚨'}</div>
      <div class="font-head font-extrabold text-xl text-center ${safe ? 'text-accent' : 'text-danger'}">
        ${safe ? 'Senha Segura!' : 'Senha Comprometida!'}
      </div>
      ${countBlock}
      <p class="text-[.8rem] text-gray-600 text-center mt-1 leading-relaxed">${desc}</p>
      ${tips}
    </div>
  `;
}

// ─────────────────────────────────────────── Hash display
function HashComponent({ prefix, suffix }) {
  return `
    <div>
      <p class="text-[.6rem] tracking-[.2em] uppercase text-gray-600 mb-2">
        Hash SHA-1 — k-Anonymity <span class="text-accent">(parte verde</span> enviada ao HIBP)
      </p>
      <p class="break-all leading-relaxed text-[.7rem]">
        <span class="hash-sent">${prefix}</span><span class="hash-hidden">${suffix}</span>
      </p>
    </div>
  `;
}

// ─────────────────────────────────────────── Footer
function FooterComponent() {
  return `
    <footer class="text-center mt-6 text-[.65rem] text-gray-700 tracking-wider leading-7">
      <p>A senha é hasheada no servidor local e nunca sai da sua máquina.</p>
      <p>Apenas os primeiros 5 chars do hash SHA-1 são enviados ao HIBP.</p>
      <p class="mt-1">
        API por
        <a href="https://haveibeenpwned.com" target="_blank"
           class="border-b border-gray-700 hover:text-accent transition">
          haveibeenpwned.com
        </a>
      </p>
    </footer>
  `;
}

// ─────────────────────────────────────────── helpers
function tip(text) {
  return `
    <div class="flex gap-2 items-start text-[.78rem] text-gray-500 leading-snug">
      <span class="text-warn mt-px shrink-0">→</span>
      <span>${text}</span>
    </div>`;
}
