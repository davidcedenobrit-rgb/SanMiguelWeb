(function () {
  const { supabaseUrl, supabaseKey } = window.SM_CONFIG;
  const grid = document.getElementById('agendaGrid');
  const teaser = document.getElementById('agendaTeaser');
  if (!grid && !teaser) return;

  const EN = document.documentElement.lang === 'en';
  const L = (es, en) => EN ? en : es;
  const CAT = EN ? { concierto: 'Concert', fiesta: 'Party', deportivo: 'Sports', gastronomico: 'Food & drink', cultural: 'Cultural', familiar: 'Family', corporativo: 'Corporate', otro: 'Event' } : { concierto: 'Concierto', fiesta: 'Fiesta', deportivo: 'Deportivo', gastronomico: 'Gastronómico', cultural: 'Cultural', familiar: 'Familiar', corporativo: 'Corporativo', otro: 'Evento' };
  const MESES = EN ? ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] : ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (id) => `<svg><use href="#i-${id}"/></svg>`;
  const parseDate = (d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
  const longDateEn = (d) => { const x = parseDate(d); return x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
  const longDateEs = (d) => { const x = parseDate(d); return `${DIAS[x.getDay()]} ${x.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][x.getMonth()]}`; };
  const longDate = EN ? longDateEn : longDateEs;
  const money = (n) => Number(n) === 0 ? L('Gratis', 'Free') : `$${Number(n).toLocaleString(L('es-VE', 'en-US'), { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  const safeUrl = (u) => (typeof u === 'string' && u.startsWith('https://')) ? u : '';
  const waLink = (e, tier) => {
    const msg = EN
      ? `Hi, I'd like to buy tickets for "${e.titulo}" (${longDate(e.fecha)}${e.hora ? ', ' + e.hora : ''})${tier ? ` — ${tier.nombre} (${money(tier.precio)})` : ''}. Could you tell me about availability and payment options?`
      : `Hola, quiero comprar entradas para "${e.titulo}" (${longDate(e.fecha)}${e.hora ? ', ' + e.hora : ''})${tier ? ` — ${tier.nombre} (${money(tier.precio)})` : ''}. ¿Me indican disponibilidad y formas de pago?`;
    return `https://wa.me/${e.whatsapp}?text=${encodeURIComponent(msg)}`;
  };
  const minPrice = (e) => {
    const p = (e.precios || []).map(t => Number(t.precio)).filter(n => !isNaN(n));
    return p.length ? Math.min(...p) : null;
  };

  function card(e) {
    const d = parseDate(e.fecha);
    const mp = minPrice(e);
    const flyer = safeUrl(e.flyer_url);
    return `<article class="ev-card${e.agotado ? ' sold' : ''}" data-id="${esc(e.id)}">
      <button class="ev-flyer" data-open="${esc(e.id)}" aria-label="${L('Ver detalles de', 'View details for')} ${esc(e.titulo)}">
        ${flyer ? `<img src="${esc(flyer)}" alt="${L('Flyer de', 'Flyer for')} ${esc(e.titulo)}" loading="lazy">` : `<div class="ev-noflyer">${esc(CAT[e.categoria] || CAT.otro)}</div>`}
        <div class="ev-date"><b>${d.getDate()}</b><span>${MESES[d.getMonth()]}</span></div>
        ${e.agotado ? `<div class="ev-sold">${L('Agotado', 'Sold out')}</div>` : e.destacado ? `<div class="ev-hot">${L('Destacado', 'Featured')}</div>` : ''}
      </button>
      <div class="ev-body">
        <div class="venue-type">${esc(CAT[e.categoria] || CAT.otro)}</div>
        <h3>${esc(e.titulo)}</h3>
        <ul class="meta">
          <li>${svg('cal')}<span>${esc(longDate(e.fecha))}${e.hora ? ' · ' + esc(e.hora) : ''}</span></li>
          <li>${svg('pin')}<span>${esc(e.lugar)}</span></li>
        </ul>
        ${e.resumen ? `<p class="venue-desc">${esc(e.resumen)}</p>` : ''}
        <div class="ev-foot">
          <div class="price"><small>${mp === null ? L('Entradas', 'Tickets') : L('Desde', 'From')}</small><b>${mp === null ? L('Consultar', 'Inquire') : esc(money(mp))}</b></div>
          <div class="ev-actions">
            <button class="btn btn-line" data-open="${esc(e.id)}">${L('Detalles', 'Details')}</button>
            ${e.agotado ? '' : `<a class="btn btn-gold" href="${waLink(e)}" target="_blank" rel="noopener">${svg('wa')}${L('Comprar', 'Buy')}</a>`}
          </div>
        </div>
      </div>
    </article>`;
  }

  let EVENTS = [];
  const modal = document.getElementById('evModal');

  function openModal(id) {
    const e = EVENTS.find(x => x.id === id);
    if (!e || !modal) return;
    const flyer = safeUrl(e.flyer_url);
    const tiers = (e.precios || []).filter(t => t && t.nombre);
    modal.querySelector('.evm-card').classList.toggle('noflyer', !flyer);
    modal.querySelector('.evm-body').innerHTML = `
      ${flyer ? `<img class="evm-flyer" src="${esc(flyer)}" alt="${L('Flyer de', 'Flyer for')} ${esc(e.titulo)}">` : ''}
      <div class="evm-info">
        <div class="venue-type">${esc(CAT[e.categoria] || CAT.otro)}${e.agotado ? ` · <span style="color:#e57373">${L('Agotado', 'Sold out')}</span>` : ''}</div>
        <h2 id="evmTitle">${esc(e.titulo)}</h2>
        <ul class="meta">
          <li>${svg('cal')}<span>${esc(longDate(e.fecha))}${e.hora ? ' · ' + esc(e.hora) : ''}</span></li>
          <li>${svg('pin')}<span>${esc(e.lugar)} · Hotel San Miguel Golf &amp; Club</span></li>
        </ul>
        ${e.descripcion ? `<div class="evm-desc">${esc(e.descripcion).replace(/\n/g, '<br>')}</div>` : (e.resumen ? `<div class="evm-desc">${esc(e.resumen)}</div>` : '')}
        ${tiers.length ? `<h4>${L('Entradas', 'Tickets')}</h4><div class="tiers">${tiers.map(t => `
          <div class="tier"><div><b>${esc(t.nombre)}</b>${t.detalle ? `<span>${esc(t.detalle)}</span>` : ''}</div>
          <div class="tier-r"><strong>${esc(money(t.precio))}</strong>${e.agotado ? '' : `<a class="btn btn-gold" href="${waLink(e, t)}" target="_blank" rel="noopener">${svg('wa')}${L('Comprar', 'Buy')}</a>`}</div></div>`).join('')}</div>` : ''}
        ${e.agotado ? `<p class="evm-note">${L('Este evento está agotado. Escríbenos para lista de espera.', 'This event is sold out. Message us to join the waitlist.')}</p>` : `<a class="btn btn-gold evm-cta" href="${waLink(e)}" target="_blank" rel="noopener">${svg('wa')}${L('Comprar por WhatsApp', 'Buy on WhatsApp')}</a>`}
        <p class="evm-note">${L('La venta y el pago se coordinan por WhatsApp con el equipo del hotel.', 'Sales and payment are arranged on WhatsApp with the hotel team.')}</p>
      </div>`;
    modal.classList.add('on');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.evm-x').focus();
    history.replaceState(null, '', `?evento=${encodeURIComponent(id)}`);
  }
  function closeModal() {
    modal.classList.remove('on');
    document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname);
  }
  if (modal) {
    modal.querySelector('.evm-x').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) closeModal(); });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) { e.preventDefault(); openModal(b.dataset.open); }
  });

  function renderGrid(filter) {
    const list = filter && filter !== 'all' ? EVENTS.filter(e => e.categoria === filter) : EVENTS;
    grid.innerHTML = list.length ? list.map(card).join('') : `<div class="ev-empty">
      <h3>${L('Próximamente nuevos eventos', 'New events coming soon')}</h3>
      <p>${L('Estamos preparando la próxima agenda. Escríbenos para recibir la programación antes que nadie.', 'We are putting together the next lineup. Message us to get the schedule before anyone else.')}</p>
      <a class="btn btn-gold" href="https://wa.me/${window.SM_CONFIG.whatsapp}?text=${encodeURIComponent(L('Hola, quiero recibir la agenda de eventos del Hotel San Miguel.', "Hi, I'd like to receive Hotel San Miguel's events calendar."))}" target="_blank" rel="noopener">${svg('wa')}${L('Quiero la agenda', 'Send me the calendar')}</a></div>`;
  }

  function renderFilters() {
    const box = document.getElementById('agendaFilters');
    if (!box) return;
    const cats = [...new Set(EVENTS.map(e => e.categoria))];
    if (cats.length < 2) { box.innerHTML = ''; return; }
    box.innerHTML = [['all', L('Todos', 'All')], ...cats.map(c => [c, CAT[c] || c])].map(([v, l], i) =>
      `<button class="tab" role="tab" aria-selected="${i === 0}" data-cat="${esc(v)}">${esc(l)}</button>`).join('');
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      box.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-selected', x === b));
      renderGrid(b.dataset.cat);
    });
  }

  async function load() {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    const q = `eventos?select=id,titulo,categoria,fecha,hora,lugar,resumen,descripcion,flyer_url,precios,whatsapp,destacado,agotado&publicado=eq.true&fecha=gte.${today}&order=destacado.desc,fecha.asc&limit=60`;
    try {
      const r = await fetch(`${supabaseUrl}/rest/v1/${q}`, { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } });
      if (!r.ok) throw new Error(r.status);
      EVENTS = await r.json();
      EVENTS.sort((a, b) => a.fecha.localeCompare(b.fecha));
    } catch {
      EVENTS = [];
    }
    if (grid) {
      renderFilters();
      renderGrid('all');
      const id = new URLSearchParams(location.search).get('evento');
      if (id) openModal(id);
    }
    if (teaser) {
      const sec = teaser.closest('section');
      if (!EVENTS.length) { sec.hidden = true; return; }
      const top = [...EVENTS].sort((a, b) => (b.destacado - a.destacado) || a.fecha.localeCompare(b.fecha)).slice(0, 3)
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
      teaser.innerHTML = top.map(card).join('');
      teaser.querySelectorAll('[data-open]').forEach(b => {
        b.removeAttribute('data-open');
        const a = document.createElement('a');
        a.href = `${EN ? '/en' : ''}/agenda/?evento=${encodeURIComponent(b.closest('.ev-card').dataset.id)}`;
        a.className = b.className; a.innerHTML = b.innerHTML; a.setAttribute('aria-label', b.getAttribute('aria-label') || L('Ver detalles', 'View details'));
        b.replaceWith(a);
      });
      sec.hidden = false;
    }
  }
  load();
})();
