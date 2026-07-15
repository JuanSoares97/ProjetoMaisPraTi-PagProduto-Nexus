/* ══════════════════════════════════════════════
   NEXUS — script.js
   Funcionalidades:
     1. Navbar com efeito de scroll
     2. Menu hambúrguer (mobile)
     3. Modal CTA (chamada para ação)
     4. Integração ViaCep (preenchimento automático de endereço)
     5. Validação e envio do formulário de contato
     6. Toast de feedback
══════════════════════════════════════════════ */

/* ─── 1. Navbar Scroll ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });


/* ─── 2. Menu Hambúrguer ─── */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
const mobLinks    = document.querySelectorAll('.mob-link');

hamburger.addEventListener('click', toggleMenu);
mobLinks.forEach(link => link.addEventListener('click', closeMenu));

function toggleMenu() {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
function closeMenu() {
  mobileMenu.classList.remove('open');
  hamburger.classList.remove('open');
  document.body.style.overflow = '';
}


/* ─── 3. Modal CTA ─── */
const overlay   = document.getElementById('overlay');
const modalOk   = document.getElementById('modalOk');
const modalClose = document.getElementById('modalClose');
const ctaButtons = document.querySelectorAll('[data-cta]');

ctaButtons.forEach(btn => btn.addEventListener('click', openModal));
modalOk.addEventListener('click', closeModal);
modalClose.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal(); });

function openModal() {
  closeMenu();
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  modalOk.focus();
}
function closeModal() {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}


/* ─── 4. ViaCep Integration ─── */
const cepInput   = document.getElementById('cep');
const cepSpinner = document.getElementById('cepSpinner');
const cepErr     = document.getElementById('cepErr');
const cepExtra   = document.getElementById('cepExtra');

const fieldLogradouro = document.getElementById('logradouro');
const fieldBairro     = document.getElementById('bairro');
const fieldCidade     = document.getElementById('cidade');

// Formata enquanto digita: 00000-000
cepInput.addEventListener('input', () => {
  let v = cepInput.value.replace(/\D/g, '').slice(0, 8);
  if (v.length > 5) v = v.slice(0, 5) + '-' + v.slice(5);
  cepInput.value = v;
});

// Busca ao perder o foco
cepInput.addEventListener('blur', () => {
  const digits = cepInput.value.replace(/\D/g, '');
  if (digits.length === 8) fetchCep(digits);
});

async function fetchCep(cep) {
  cepErr.textContent = '';
  cepSpinner.classList.add('active');
  clearAddressFields();

  try {
    const res  = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();

    if (data.erro) {
      cepErr.textContent = 'CEP não encontrado.';
      cepInput.classList.add('is-error');
      return;
    }

    cepInput.classList.remove('is-error');
    cepInput.classList.add('is-success');

    fieldLogradouro.value = data.logradouro || '—';
    fieldBairro.value     = data.bairro     || '—';
    fieldCidade.value     = `${data.localidade} / ${data.uf}`;
    cepExtra.style.display = 'grid';

    showToast(`Endereço encontrado: ${data.localidade} – ${data.uf}`, 'success');
  } catch {
    cepErr.textContent = 'Erro ao buscar o CEP. Verifique sua conexão.';
    cepInput.classList.add('is-error');
  } finally {
    cepSpinner.classList.remove('active');
  }
}

function clearAddressFields() {
  fieldLogradouro.value = '';
  fieldBairro.value     = '';
  fieldCidade.value     = '';
  cepExtra.style.display = 'none';
  cepInput.classList.remove('is-error', 'is-success');
}


/* ─── 5. Formulário de Contato ─── */
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', e => {
  e.preventDefault();
  if (validateForm()) submitForm();
});

function validateForm() {
  let valid = true;

  const name    = document.getElementById('name');
  const email   = document.getElementById('email');
  const message = document.getElementById('message');

  clearError('nameErr');
  clearError('emailErr');
  clearError('msgErr');

  if (!name.value.trim() || name.value.trim().length < 2) {
    showError('nameErr', 'Por favor, informe seu nome completo.');
    name.classList.add('is-error');
    valid = false;
  } else {
    name.classList.remove('is-error');
    name.classList.add('is-success');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    showError('emailErr', 'Informe um e-mail válido.');
    email.classList.add('is-error');
    valid = false;
  } else {
    email.classList.remove('is-error');
    email.classList.add('is-success');
  }

  if (!message.value.trim() || message.value.trim().length < 10) {
    showError('msgErr', 'A mensagem deve ter pelo menos 10 caracteres.');
    message.classList.add('is-error');
    valid = false;
  } else {
    message.classList.remove('is-error');
    message.classList.add('is-success');
  }

  return valid;
}

function submitForm() {
  const submitBtn = contactForm.querySelector('[type="submit"]');
  submitBtn.textContent = 'Enviando…';
  submitBtn.disabled = true;

  // Simula envio assíncrono (substitua por fetch real se houver backend)
  setTimeout(() => {
    showToast('Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
    contactForm.reset();
    clearAddressFields();
    cepExtra.style.display = 'none';
    contactForm.querySelectorAll('.is-success').forEach(el => el.classList.remove('is-success'));
    submitBtn.textContent = 'Enviar Mensagem';
    submitBtn.disabled = false;
  }, 1200);
}

function showError(id, msg) { document.getElementById(id).textContent = msg; }
function clearError(id)     { document.getElementById(id).textContent = ''; }


/* ─── 6. Toast ─── */
let toastTimer;

function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}
