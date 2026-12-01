(function () {
  const form = document.getElementById('tcForm');
  if (!form) return;
  const status = document.getElementById('tcStatus');
  const done = document.getElementById('tcDone');
  const WA = (window.SM_CONFIG && window.SM_CONFIG.whatsapp) || '584120842757';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelectorAll('.bad').forEach(el => el.classList.remove('bad'));
    if (!form.checkValidity()) {
      form.querySelectorAll(':invalid').forEach(el => (el.type === 'checkbox' ? el.parentElement : el).classList.add('bad'));
      status.textContent = 'Completa los campos marcados.';
      status.className = 'form-status err';
      const first = form.querySelector(':invalid');
      first && first.focus();
      return;
    }
    const f = new FormData(form);
    const v = (k) => (f.get(k) || '').toString().trim();
    const msg = [
      'Hola, quiero recibir información del Hotel San Miguel Golf & Club.',
      '',
      `Nombre: ${v('nombre')}`,
      `Empresa: ${v('empresa')}`,
      `Email: ${v('email')}`,
      `Teléfono: ${v('telefono')}`,
    ].join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    status.textContent = '';
    form.reset();
    form.style.display = 'none';
    done.style.display = 'block';
  });
})();
