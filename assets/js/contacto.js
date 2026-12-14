(function () {
  const form = document.getElementById('ctForm');
  if (!form) return;
  const status = document.getElementById('ctStatus');
  const btn = form.querySelector('button[type=submit]');
  const EN = document.documentElement.lang === 'en';
  const L = (es, en) => EN ? en : es;
  const LABELS = EN
    ? { nombre: 'Full name', email: 'Email', telefono: 'Phone', asunto: 'Subject', mensaje: 'Message' }
    : { nombre: 'Nombre', email: 'Correo', telefono: 'Teléfono', asunto: 'Asunto', mensaje: 'Mensaje' };
  const show = (msg, ok) => { status.textContent = msg; status.className = 'form-status ' + (ok ? 'ok' : 'err'); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.querySelectorAll('.bad').forEach(el => el.classList.remove('bad'));
    if (!form.checkValidity()) {
      const bad = form.querySelectorAll(':invalid');
      bad.forEach(el => el.classList.add('bad'));
      show(L('Completa los campos marcados.', 'Please complete the highlighted fields.'), false);
      bad[0] && bad[0].focus();
      return;
    }
    const f = new FormData(form);
    const val = (k) => (f.get(k) || '').toString().trim();
    const payload = {
      nombre: val('nombre'), email: val('email'), telefono: val('telefono'),
      asunto: val('asunto'), mensaje: val('mensaje'), idioma: EN ? 'en' : 'es', website: val('website'),
    };
    btn.disabled = true; btn.dataset.label = btn.dataset.label || btn.innerHTML; btn.textContent = L('Enviando…', 'Sending…');
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await r.json().catch(() => ({}));
      if (r.ok) {
        form.reset();
        form.hidden = true;
        const done = document.getElementById('ctDone');
        done.hidden = false;
        done.scrollIntoView({ block: 'center' });
        return;
      }
      if (r.status === 400 && Array.isArray(data.campos)) {
        data.campos.forEach(c => { const el = form.elements[c]; el && el.classList.add('bad'); });
        const names = [...new Set(data.campos.map(c => LABELS[c] || c))].join(', ');
        show(`${L('Revisa', 'Please check')}: ${names}.`, false);
      } else if (r.status === 429) {
        show(L('Demasiados envíos. Intenta de nuevo en unos minutos.', 'Too many attempts. Please try again in a few minutes.'), false);
      } else {
        show(EN ? 'We could not send your message. Please try again or message us on WhatsApp.' : (data.error || 'No pudimos enviar tu mensaje. Intenta de nuevo.'), false);
      }
    } catch {
      show(L('Sin conexión. Verifica tu internet e intenta de nuevo.', 'No connection. Check your internet and try again.'), false);
    } finally {
      btn.disabled = false; btn.innerHTML = btn.dataset.label;
    }
  });
})();
