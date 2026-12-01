(function () {
  const form = document.getElementById('tcForm');
  if (!form) return;
  const status = document.getElementById('tcStatus');
  const done = document.getElementById('tcDone');
  const btn = form.querySelector('button[type=submit]');
  const LABELS = { nombre: 'Nombre', empresa: 'Nombre de empresa', email: 'Email', telefono: 'Teléfono', acepta_mensajes: 'Confirmación' };
  const show = (msg, ok) => { status.textContent = msg; status.className = 'form-status ' + (ok ? 'ok' : 'err'); };
  const mark = (el) => el && (el.type === 'checkbox' ? el.parentElement : el).classList.add('bad');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('.bad').forEach(el => el.classList.remove('bad'));
    if (!form.checkValidity()) {
      form.querySelectorAll(':invalid').forEach(mark);
      show('Completa los campos marcados.', false);
      const first = form.querySelector(':invalid');
      first && first.focus();
      return;
    }
    const f = new FormData(form);
    const v = (k) => (f.get(k) || '').toString().trim();
    const payload = {
      nombre: v('nombre'), empresa: v('empresa'), email: v('email'), telefono: v('telefono'),
      acepta_mensajes: f.get('acepta_mensajes') === 'on', website: v('website'),
    };
    btn.disabled = true; btn.dataset.label = btn.dataset.label || btn.innerHTML; btn.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/tarjeta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await r.json().catch(() => ({}));
      if (r.ok) {
        form.reset();
        form.style.display = 'none';
        done.style.display = 'block';
        done.scrollIntoView({ block: 'center' });
        return;
      }
      if (r.status === 400 && Array.isArray(data.campos)) {
        data.campos.forEach(c => mark(form.elements[c]));
        show(`Revisa: ${[...new Set(data.campos.map(c => LABELS[c] || c))].join(', ')}.`, false);
      } else {
        show(data.error || 'No pudimos enviar tu solicitud. Intenta de nuevo.', false);
      }
    } catch {
      show('Sin conexión. Verifica tu internet e intenta de nuevo.', false);
    } finally {
      btn.disabled = false; btn.innerHTML = btn.dataset.label;
    }
  });
})();
