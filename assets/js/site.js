const WA = '584120842757';
const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg = (id) => `<svg><use href="#i-${id}"/></svg>`;
const EN = document.documentElement.lang === 'en';
const L = (es, en) => EN ? en : es;
const PRE = EN ? '/en' : '';
/* merge English fields over Spanish data (same order) */
const tr = (arr, en) => { if (EN) arr.forEach((v, i) => Object.assign(v, en[i] || {})); return arr; };

/* ── habitaciones ── */
const AMEN = [['wifi','WiFi'],['tv','Smart TV'],['snow',L('Aire acondicionado','Air conditioning')],['desk',L('Escritorio','Work desk')],['drop',L('Agua caliente','Hot water')],['safe',L('Caja fuerte','In-room safe')],['bell','Room Service'],['car',L('Estacionamiento','Parking')]];
const ROOMS = {
  vip: {
    extra: 20,
    list: [
      {id:'sencilla', name:'Habitación Sencilla', cfg:'1 cama king · 1 baño', cap:'1 o 2 personas', rack:155.91, corp:140.32},
      {id:'doble', name:'Habitación Doble', cfg:'2 camas matrimoniales · 1 baño', cap:'2 personas', rack:177.18, corp:159.46},
      {id:'junior', name:'Suite Junior', cfg:'1 habitación con cama king · 1 baño · cocina · comedor · área de lavandería', cap:'2 personas', rack:240.98, corp:216.88},
      {id:'premier', name:'Suite Premier', cfg:'Habitación con cama king y baño · habitación con 2 camas individuales · sala · comedor · cocina · lavandería · baño secundario', cap:'4 personas', rack:361.45, corp:325.31},
      {id:'senior', name:'Suite Senior', cfg:'Habitación con cama king y baño · 2 habitaciones con 2 camas individuales · sala · comedor · cocina · lavandería', cap:'6 personas', rack:496.11, corp:446.50},
    ]
  },
  express: {
    extra: 10,
    list: [
      {id:'sencilla', name:'Habitación Sencilla', cfg:'1 cama matrimonial o queen · 1 baño', cap:'1 o 2 personas', rack:95.54, corp:85.99},
      {id:'doble', name:'Habitación Doble', cfg:'2 camas matrimoniales · 1 baño', cap:'2 personas', rack:109.19, corp:98.27},
      {id:'junior', name:'Suite Junior', cfg:'Habitación principal con 2 camas matrimoniales · 1 baño · cocina', cap:'2 personas', rack:150.14, corp:135.13},
      {id:'premier', name:'Suite Premier', cfg:'Habitación principal con 2 camas matrimoniales y baño · habitación con cama matrimonial o queen y baño · cocina', cap:'4 personas', rack:245.70, corp:221.13},
    ]
  }
};
if (EN) {
  const RN = {sencilla:'Single Room', doble:'Double Room', junior:'Junior Suite', premier:'Premier Suite', senior:'Senior Suite'};
  const CAP = {'1 o 2 personas':'1 or 2 guests', '2 personas':'2 guests', '4 personas':'4 guests', '6 personas':'6 guests'};
  const CFG = {
    vip: {sencilla:'1 king bed · 1 bathroom', doble:'2 double beds · 1 bathroom', junior:'1 bedroom with king bed · 1 bathroom · kitchen · dining area · laundry area', premier:'Bedroom with king bed and bathroom · bedroom with 2 twin beds · living room · dining room · kitchen · laundry · second bathroom', senior:'Bedroom with king bed and bathroom · 2 bedrooms with 2 twin beds · living room · dining room · kitchen · laundry'},
    express: {sencilla:'1 double or queen bed · 1 bathroom', doble:'2 double beds · 1 bathroom', junior:'Main bedroom with 2 double beds · 1 bathroom · kitchen', premier:'Main bedroom with 2 double beds and bathroom · bedroom with double or queen bed and bathroom · kitchen'},
  };
  Object.entries(ROOMS).forEach(([t, o]) => o.list.forEach(r => { r.name = RN[r.id]; r.cfg = CFG[t][r.id]; r.cap = CAP[r.cap] || r.cap; }));
}
let RATE = 'rack';
const money = (v) => { const [i, d] = v.toFixed(2).split('.'); return `$${i}<sup>${L(',', '.')}${d}</sup>`; };
const towerName = EN ? {vip:'VIP Tower', express:'Express Tower'} : {vip:'Torre VIP', express:'Torre Express'};

document.querySelectorAll('[data-amen]').forEach(ul => ul.innerHTML = AMEN.map(([i,t]) => `<li>${svg(i)}${t}</li>`).join(''));

function renderRooms(){
  if (!document.querySelector('[data-rooms]')) return;
  document.querySelectorAll('[data-rooms]').forEach(grid => {
    const t = grid.dataset.rooms, pre = t === 'vip' ? 'vip' : 'exp';
    grid.innerHTML = ROOMS[t].list.map(r => {
      const imgs = [1,2,3].map(n => `/assets/img/${pre}-${r.id}-${n}.webp`);
      const msg = EN ? `Hi, I'd like to book a ${r.name} in the ${towerName[t]} at Hotel San Miguel.${RATE === 'rack' ? '' : ' My company has a corporate agreement with the hotel (corporate rate).'}`
        : `Hola, quiero reservar una ${r.name} en la ${towerName[t]} del Hotel San Miguel.${RATE === 'rack' ? '' : ' Mi empresa tiene convenio con el hotel (tarifa empresas).'}`;
      return `<article class="room">
        <div class="room-media"><img src="${imgs[0]}" alt="${esc(r.name)} — ${towerName[t]}" loading="lazy">
          <div class="room-thumbs">${imgs.map((s,k) => `<button class="${k?'':'on'}" data-src="${s}" aria-label="${L('Ver foto', 'View photo')} ${k+1}"><img src="${s}" alt="" loading="lazy"></button>`).join('')}</div>
        </div>
        <div class="room-body">
          <h4>${esc(r.name)}</h4>
          <p class="room-cfg">${esc(r.cfg)}</p>
          <div class="room-cap">${svg('user')}${L('Capacidad', 'Capacity')}: ${esc(r.cap)}</div>
          <div class="room-foot">
            <div class="price"><small>${RATE === 'rack' ? L('Por noche', 'Per night') : L('Con convenio', 'Corporate rate')}</small><b>${money(r[RATE])}</b> <span>/ ${L('noche', 'night')}</span></div>
            <a class="btn btn-gold" href="${wa(msg)}" target="_blank" rel="noopener">${L('Reservar', 'Book')}</a>
          </div>
          <ul class="price-notes">
            <li>${L('Desayuno no incluido: +$15 por persona', 'Breakfast not included: +$15 per person')}</li>
            <li>${L('Persona adicional', 'Additional guest')}: +$${ROOMS[t].extra} ${L('por noche', 'per night')}</li>
          </ul>
        </div>
      </article>`;
    }).join('');
  });
  const t = document.querySelector('.tower.on').id === 't-vip' ? 'vip' : 'express';
  document.getElementById('roomsNote').textContent = L('Precios en dólares (USD) por habitación por noche, sujetos a disponibilidad.', 'Prices in US dollars (USD) per room per night, subject to availability.');
  const rh = document.getElementById('rateHelp');
  if (rh) rh.innerHTML = EN
    ? (RATE === 'rack'
      ? '<b>Standard rate:</b> the rate for any guest booking directly with the hotel.'
      : `<b>Corporate agreement rate:</b> a preferred rate for companies with an agreement approved by the hotel. If your company doesn't have one yet, <a href="${PRE}/corporativo/">apply here</a>.`)
    : (RATE === 'rack'
      ? '<b>Público general:</b> la tarifa para cualquier huésped que reserva directamente con el hotel.'
      : '<b>Empresas con convenio:</b> tarifa preferencial para empresas con un acuerdo aprobado por el hotel. Si tu empresa aún no lo tiene, <a href="/corporativo/">solicítalo aquí</a>.');
}
renderRooms();

document.addEventListener('click', e => {
  const th = e.target.closest('.room-thumbs button');
  if (th) {
    const media = th.closest('.room-media');
    media.querySelector(':scope > img').src = th.dataset.src;
    media.querySelectorAll('.room-thumbs button').forEach(b => b.classList.toggle('on', b === th));
  }
});
document.querySelectorAll('[data-tower]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-tower]').forEach(x => x.setAttribute('aria-selected', x === b));
  document.querySelectorAll('.tower').forEach(p => p.classList.toggle('on', p.id === 't-' + b.dataset.tower));
  renderRooms();
}));
document.querySelectorAll('[data-rate]').forEach(b => b.addEventListener('click', () => {
  RATE = b.dataset.rate;
  document.querySelectorAll('[data-rate]').forEach(x => x.setAttribute('aria-selected', x === b));
  renderRooms();
}));

/* ── salones ── */
const SALONES = [
  {n:'Salón Río Aragua', pax:'500', img:'salon-rio-aragua', d:'Conferencias corporativas y médicas, bodas, quince años, bautizos y eventos sociales.', f:['WiFi','A/A','Coffee break']},
  {n:'Salón Morichal', pax:'50', img:'salon-morichal', d:'Perfecto para conferencias, talleres y reuniones empresariales.', f:['WiFi','Audiovisuales','A/A','Coffee break']},
  {n:'Salón Guarapiche', pax:'30–40', img:'salon-guarapiche', d:'Montaje estilo teatro y escuela para talleres, conferencias y reuniones.', f:['WiFi','Audiovisuales','A/A','Coffee break']},
  {n:'Salón El Guamo', pax:'30', img:'salon-el-guamo', d:'Talleres, reuniones corporativas y videoconferencias.', f:['WiFi','Audiovisuales','A/A','Coffee break']},
  {n:'Salón Río Chiquito', pax:'10–15', img:'salon-rio-chiquito', d:'Reuniones empresariales privadas y videoconferencias.', f:['WiFi','Audiovisuales','A/A','Coffee break']},
];
tr(SALONES, [
  {d:'Corporate and medical conferences, weddings, quinceañeras, christenings and social events.', f:['WiFi','A/C','Coffee break']},
  {d:'Ideal for conferences, workshops and business meetings.', f:['WiFi','Audiovisual','A/C','Coffee break']},
  {d:'Theater and classroom setups for workshops, conferences and meetings.', f:['WiFi','Audiovisual','A/C','Coffee break']},
  {d:'Workshops, corporate meetings and video conferences.', f:['WiFi','Audiovisual','A/C','Coffee break']},
  {d:'Private business meetings and video conferences.', f:['WiFi','Audiovisual','A/C','Coffee break']},
]);
const salEl = document.getElementById('salones');
if (salEl) salEl.innerHTML = SALONES.map((s,i) => `<article class="salon rv d${i%3}">
  <img src="/assets/img/${s.img}.webp" alt="${esc(s.n)}" loading="lazy">
  <div class="salon-b"><div class="salon-pax">${s.pax}<small>PAX</small></div><h4>${esc(s.n)}</h4><p>${esc(s.d)}</p><ul>${s.f.map(x=>`<li>${x}</li>`).join('')}</ul></div>
</article>`).join('');

/* ── concesiones ── */
const waNum = (t) => { const d = t.replace(/[^\d]/g, ''); return d.startsWith('58') ? d : '58' + d.replace(/^0/, ''); };
const waBiz = (v) => `https://wa.me/${waNum(v.tel)}?text=${encodeURIComponent(EN ? `Hi, I saw ${v.name} on the Hotel San Miguel website and would like more information.` : `Hola, vi ${v.name} en la web del Hotel San Miguel y quiero información.`)}`;
function venueCard(v){
  const logo = v.logo ? `<div class="venue-logo"><img src="/assets/logos/${v.logo}.png" alt="Logo ${esc(v.name)}" loading="lazy"></div>` : '';
  const meta = [
    v.hours && `<li>${svg('clock')}<span>${esc(v.hours)}</span></li>`,
    v.loc && `<li>${svg('pin')}<span>${esc(v.loc)}</span></li>`,
  ].filter(Boolean).join('');
  const perk = v.perk ? `<div class="perk">${svg('gift')}${esc(v.perk)}</div>` : '';
  const ig = v.ig ? `<a href="https://instagram.com/${v.ig}" target="_blank" rel="noopener">${svg('ig')}@${esc(v.ig)}</a>` : '<span></span>';
  const tel = v.tel ? `<a href="${waBiz(v)}" target="_blank" rel="noopener" aria-label="WhatsApp ${L('de', 'for')} ${esc(v.name)}">${svg('wa')}${esc(v.tel)}</a>` : '';
  return `<article class="venue rv">
    <div class="venue-media"><img src="/assets/img/${v.img}.webp" alt="${esc(v.name)}" loading="lazy"${v.pos ? ` style="object-position:${v.pos}"` : ''}>${logo}</div>
    <div class="venue-body">
      <div class="venue-type">${esc(v.type)}</div>
      <h3>${esc(v.name)}</h3>
      <p class="venue-desc">${esc(v.desc)}</p>
      <ul class="meta">${meta}</ul>
      ${perk}
      <div class="venue-foot">${ig}${tel}</div>
    </div>
  </article>`;
}
const FOOD = [
  {name:'Mantuano', type:'Restaurante mediterráneo-tropical', img:'r-mantuano', logo:'mantuano', ig:'mantuanorestaurant', desc:'Una propuesta fresca que combina sabores mediterráneos con el carácter tropical del destino.', hours:'Todos los días · 6:15 a.m. – 10:00 p.m.', loc:'Lobby Torre Express', tel:'0414-0841304'},
  {name:'Gradas Sport Bar', type:'Gastrobar', img:'r-gradas', logo:'gradas', desc:'Un espacio casual para disfrutar buena comida, bebidas y ambiente deportivo. Desayunos, almuerzos, snacks y cenas.', hours:'Lun – Dom · 6:30 a.m. – 11:00 p.m.', loc:'Lobby Club · Ext. huéspedes 1036', ig:'gradas_bar', tel:'0412-1828232'},
  {name:'Saque Pádel Club', type:'Club de pádel · Restaurante', img:'r-saque', logo:'saque', desc:'Una experiencia que combina deporte, gastronomía y un ambiente social exclusivo, con restaurante y bar.', hours:'Dom – Jue 5:00 p.m. – 12:00 a.m. · Vie – Sáb 5:00 p.m. hasta el cierre', loc:'Junto a las canchas de tenis', ig:'saquepadelclub', tel:'0414-1925060'},
  {name:'El Chiringuito Bar', type:'Restaurante · Bar', img:'r-chiringuito', logo:'chiringuito', desc:'Ambiente relajado, buena música y sabores mar y tierra, hamburguesas, tapas y coctelería junto a la piscina.', hours:'Mié, Jue y Dom 11:00 a.m. – 11:00 p.m. · Vie – Sáb 11:00 a.m. – 3:00 a.m.', loc:'Junto a la piscina', ig:'elchiringuito.bar', tel:'0424-9092734'},
  {name:'Casa Nino', type:'Bodegón · Coffee time · Restaurante', img:'r-casanino', logo:'casanino', desc:'Market, bakery y restaurante: un lugar pensado para disfrutar café, buena comida y una experiencia cálida.', hours:'Lun – Mié y Dom 8:00 a.m. – 10:00 p.m. · Jue hasta 12:00 a.m. · Vie – Sáb hasta 2:00 a.m.', loc:'Entrada principal, junto a Saque Pádel Club', ig:'casaninove', tel:'0424-9296783'},
  {name:'La Tarima de la Carne en Vara', type:'Restaurante tradicional venezolano', img:'r-tarima', logo:'tarima', desc:'Tradición venezolana servida con autenticidad, sabor y el toque clásico de la carne en vara.', hours:'Mié – Dom · 7:00 a.m. – 11:00 p.m.', loc:'Lobby Club', ig:'latarimadelacarne', tel:'0412-1828232'},
  {name:'Órale', type:'Restaurante mexicano', img:'r-orale', logo:'orale', desc:'Sabores mexicanos auténticos — tacos, margaritas y cocina tradicional — en una experiencia cercana y colorida.', hours:'Mié 2:00 – 9:00 p.m. · Jue – Sáb 12:00 – 9:00 p.m. · Lun y Mar cerrado', loc:'Entrada de la piscina', ig:'orale.rest', tel:'+58 422-1407996'},
  {name:'El Árbol Café', type:'Restaurante · Café', img:'r-arbolcafe', logo:'arbolcafe', desc:'Un rincón acogedor donde el café y la buena comida se encuentran. Ideal para desayunos, almuerzos, cenas y reuniones.', hours:'Mar – Jue 7:00 a.m. – 10:00 p.m. · Vie – Sáb hasta 11:00 p.m. · Dom 8:00 a.m. – 8:00 p.m.', loc:'Junto al Centro de Entrenamiento Auyante', ig:'elarbolcafe', tel:'0424-9733938'},
  {name:'Barrokos', type:'Restaurante · Disco', img:'r-barrokos', logo:'barrokos', desc:'Buena comida, cocteles y entretenimiento en un espacio pensado para disfrutar la noche.', hours:'Restaurante: Vie – Sáb desde 6:00 p.m. · Dom desde 12:00 p.m. · Disco: Vie – Sáb desde 10:00 p.m.', loc:'Frente a la piscina', ig:'barrokos', tel:'0412-1016067'},
];
const SPORTS = [
  {name:'Campo de Golf', type:'Golf', img:'d-golfer', logo:'sanmiguel', pos:'50% 88%', desc:'Un recorrido pensado para disfrutar cada golpe en un entorno privilegiado rodeado de naturaleza.', perk:'Green Fee gratuito para huéspedes', tel:'0424-9046017'},
  {name:'Saque Pádel Club', type:'Canchas de pádel', img:'d-padel', logo:'saque', desc:'Canchas profesionales y clases con coaches certificados. Reservas por Playtomic.', hours:'Dom – Jue 5:00 p.m. – 12:00 a.m. · Vie – Sáb hasta el cierre', ig:'saquepadelclub', tel:'0414-1925060'},
  {name:'Beach Tennis San Miguel', type:'Tenis de playa', img:'d-beach', logo:'beach', desc:'Alquiler de canchas y clases para principiantes y jugadores avanzados.', hours:'Lun – Dom desde las 5:00 p.m.', perk:'1 hora de cancha gratis para huéspedes', ig:'beachtennissanmiguel', tel:'0412-9164552'},
  {name:'Auyante', type:'Centro de entrenamiento', img:'d-auyante', logo:'auyante', desc:'Functional fitness, CrossFit, musculación, natación, gimnasia, halterofilia y clases infantiles.', hours:'Lun – Vie 6:00 a.m. – 9:00 p.m. · Sáb 8:00 – 11:30 a.m.', perk:'Tarifas especiales para huéspedes', ig:'somosauyante', tel:'0412-8618350'},
  {name:'Alpha Tennis', type:'Tenis · Academia', img:'d-alpha', logo:'alpha', pos:'50% 35%', desc:'Canchas de tenis y academia para niños y adolescentes.', hours:'Academia: Lun – Vie 3:00 – 7:30 p.m.', perk:'Canchas gratis en la mañana y desde 7:30 p.m.', ig:'alphasm_tenis', tel:'+58 424-7201775'},
  {name:'Auyante FC', type:'Academia de fútbol', img:'d-auyantefc', logo:'auyante', pos:'50% 8%', desc:'Academia de formación de fútbol para niños y jóvenes.', ig:'auyantefc', tel:'+58 424-8727777'},
  {name:'Gimnasio del hotel', type:'Fitness', img:'gimnasio', logo:'sanmiguel', desc:'Espacio equipado para mantener tu rutina de entrenamiento durante la estadía.'},
];
const BEAUTY = [
  {name:'Verónica Scarso Spa', type:'Spa y estética', img:'b-vscarso', logo:'vscarso', desc:'Clínica estética y spa: faciales, corporales, maquillaje, peluquería, barbería, uñas, depilación, pestañas y cámara hiperbárica.', hours:'Depilación: Lun – Sáb 9:00 a.m. – 5:00 p.m.', loc:'Torre Express · Ext. huéspedes 2003', ig:'vscarso.spa', tel:'0416-4857629'},
  {name:'Bahía Salón', type:'Belleza', img:'b-bahia', logo:'bahia', desc:'Centro de belleza especializado en cuidado personal, imagen y relajación: manicura, pedicura y peluquería.', hours:'Solo con cita previa', loc:'Lobby Club', ig:'bahiasalon.ve', tel:'0412-4883290'},
  {name:'Fresa', type:'Boutique', img:'b-fresa', logo:'fresa', desc:'Moda femenina y trajes de baño con propuestas frescas y exclusivas para cada ocasión.', loc:'Torre Express', ig:'fresa.vs', tel:'0416-4857629'},
];
tr(FOOD, [
  {type:'Mediterranean-tropical restaurant', desc:'A fresh take that blends Mediterranean flavors with the tropical character of the destination.', hours:'Daily · 6:15 a.m. – 10:00 p.m.', loc:'Express Tower lobby'},
  {type:'Gastropub', desc:'A casual spot for good food, drinks and a sports-bar atmosphere. Breakfast, lunch, snacks and dinner.', hours:'Mon – Sun · 6:30 a.m. – 11:00 p.m.', loc:'Club lobby · Guest ext. 1036'},
  {type:'Padel club · Restaurant', desc:'An experience that blends sport, dining and an exclusive social atmosphere, with a restaurant and bar.', hours:'Sun – Thu 5:00 p.m. – 12:00 a.m. · Fri – Sat 5:00 p.m. until close', loc:'Next to the tennis courts'},
  {type:'Restaurant · Bar', desc:'A laid-back vibe, good music and surf-and-turf flavors, burgers, tapas and cocktails by the pool.', hours:'Wed, Thu & Sun 11:00 a.m. – 11:00 p.m. · Fri – Sat 11:00 a.m. – 3:00 a.m.', loc:'By the pool'},
  {type:'Market · Coffee time · Restaurant', desc:'Market, bakery and restaurant: a place to enjoy coffee, good food and a warm atmosphere.', hours:'Mon – Wed & Sun 8:00 a.m. – 10:00 p.m. · Thu until 12:00 a.m. · Fri – Sat until 2:00 a.m.', loc:'Main entrance, next to Saque Pádel Club'},
  {type:'Traditional Venezuelan restaurant', desc:'Venezuelan tradition served with authenticity, flavor and the classic touch of spit-roasted beef.', hours:'Wed – Sun · 7:00 a.m. – 11:00 p.m.', loc:'Club lobby'},
  {type:'Mexican restaurant', desc:'Authentic Mexican flavors — tacos, margaritas and traditional cooking — in a friendly, colorful setting.', hours:'Wed 2:00 – 9:00 p.m. · Thu – Sat 12:00 – 9:00 p.m. · Closed Mon & Tue', loc:'Pool entrance'},
  {type:'Restaurant · Café', desc:'A cozy corner where coffee and good food meet. Ideal for breakfast, lunch, dinner and meetings.', hours:'Tue – Thu 7:00 a.m. – 10:00 p.m. · Fri – Sat until 11:00 p.m. · Sun 8:00 a.m. – 8:00 p.m.', loc:'Next to the Auyante Training Center'},
  {type:'Restaurant · Nightclub', desc:'Good food, cocktails and entertainment in a space made for enjoying the night.', hours:'Restaurant: Fri – Sat from 6:00 p.m. · Sun from 12:00 p.m. · Nightclub: Fri – Sat from 10:00 p.m.', loc:'Facing the pool'},
]);
tr(SPORTS, [
  {name:'Golf Course', desc:'A course designed to enjoy every swing in a privileged setting surrounded by nature.', perk:'Complimentary green fee for guests'},
  {type:'Padel courts', desc:'Professional courts and lessons with certified coaches. Book through Playtomic.', hours:'Sun – Thu 5:00 p.m. – 12:00 a.m. · Fri – Sat until close'},
  {type:'Beach tennis', desc:'Court rentals and lessons for beginners and advanced players.', hours:'Mon – Sun from 5:00 p.m.', perk:'1 free hour of court time for guests'},
  {type:'Training center', desc:'Functional fitness, CrossFit, strength training, swimming, gymnastics, weightlifting and kids\' classes.', hours:'Mon – Fri 6:00 a.m. – 9:00 p.m. · Sat 8:00 – 11:30 a.m.', perk:'Special rates for guests'},
  {type:'Tennis · Academy', desc:'Tennis courts and an academy for kids and teens.', hours:'Academy: Mon – Fri 3:00 – 7:30 p.m.', perk:'Free courts in the morning and after 7:30 p.m.'},
  {type:'Soccer academy', desc:'Youth soccer development academy for kids and teens.'},
  {name:'Hotel gym', desc:'A fully equipped space to keep up your training routine during your stay.'},
]);
tr(BEAUTY, [
  {type:'Spa & aesthetics', desc:'Aesthetic clinic and spa: facials, body treatments, makeup, hair salon, barbershop, nails, waxing, lashes and hyperbaric chamber.', hours:'Waxing: Mon – Sat 9:00 a.m. – 5:00 p.m.', loc:'Express Tower · Guest ext. 2003'},
  {type:'Beauty', desc:'Beauty center specializing in personal care, image and relaxation: manicures, pedicures and hair styling.', hours:'By appointment only', loc:'Club lobby'},
  {type:'Boutique', desc:'Women\'s fashion and swimwear with fresh, exclusive pieces for every occasion.', loc:'Express Tower'},
]);
if (document.getElementById('venues')) document.getElementById('venues').innerHTML = FOOD.map(venueCard).join('');
if (document.getElementById('sports')) document.getElementById('sports').innerHTML = SPORTS.map(venueCard).join('');
if (document.getElementById('beauty')) document.getElementById('beauty').innerHTML = BEAUTY.map(venueCard).join('');

/* ── concesiones (portada) ── */
const concGrid = document.getElementById('concGrid');
if (concGrid) {
  const ALL = [];
  [[FOOD, 'food', PRE + '/gastronomia/'], [SPORTS.filter(v => v.img !== 'gimnasio'), 'sport', PRE + '/bienestar/'], [BEAUTY, 'beauty', PRE + '/bienestar/']].forEach(([arr, g, href]) => arr.forEach(v => {
    const dup = ALL.find(x => x.name === v.name);
    if (dup) dup.g += ' ' + g; else ALL.push({...v, g, href});
  }));
  const tile = v => `<article class="conc" data-g="${v.g}"><a class="conc-link" href="${v.href}">
    <div class="conc-media"><img class="conc-photo" src="/assets/img/${v.img}.webp" alt="${esc(v.name)}" loading="lazy"${v.pos ? ` style="object-position:${v.pos}"` : ''}>
      <div class="conc-logo">${v.logo ? `<img src="/assets/logos/${v.logo}.png" alt="Logo ${esc(v.name)}" loading="lazy">` : `<span>${esc(v.name)}</span>`}</div></div>
    <div class="conc-b"><small>${esc(v.type)}</small><h3>${esc(v.name)}</h3>${v.hours ? `<p>${svg('clock')}${esc(v.hours)}</p>` : ''}${v.perk ? `<em>${svg('gift')}${esc(v.perk)}</em>` : ''}</div></a>
    <div class="conc-foot">${v.tel ? `<a class="c-wa" href="${waBiz(v)}" target="_blank" rel="noopener" aria-label="WhatsApp ${L('de', 'for')} ${esc(v.name)}">${svg('wa')}${esc(v.tel)}</a>` : '<span></span>'}${v.ig ? `<a class="c-ig" href="https://instagram.com/${esc(v.ig)}" target="_blank" rel="noopener" aria-label="Instagram ${L('de', 'for')} ${esc(v.name)}">${svg('ig')}@${esc(v.ig)}</a>` : ''}</div>
  </article>`;
  concGrid.innerHTML = ALL.map(tile).join('');
  document.querySelectorAll('[data-conc]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-conc]').forEach(x => x.setAttribute('aria-selected', x === b));
    concGrid.querySelectorAll('.conc').forEach(c => { c.hidden = b.dataset.conc !== 'all' && !c.dataset.g.split(' ').includes(b.dataset.conc); });
  }));
}

/* ── whatsapp buttons ── */
document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ── nav ── */
const nav = document.getElementById('nav'), burger = document.getElementById('burger');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const heroVid = document.querySelector('.hero-video');
if (heroVid && !calm && !(navigator.connection && navigator.connection.saveData)) {
  heroVid.addEventListener('playing', () => heroVid.classList.add('on'), {once:true});
  heroVid.src = matchMedia('(max-width:900px)').matches ? '/assets/video/hero2-720.mp4' : '/assets/video/hero2-1080.mp4';
  heroVid.play().catch(() => {});
}
const evxV = document.querySelectorAll('.evx-v');
if (evxV.length) {
  const auto = !calm && !(navigator.connection && navigator.connection.saveData);
  const start = v => { if (!v.getAttribute('src')) v.src = v.dataset.src; return v.play(); };
  evxV.forEach(v => {
    const box = v.parentElement;
    const btn = document.createElement('button');
    btn.className = 'evx-play'; btn.type = 'button';
    btn.setAttribute('aria-label', L('Reproducir video', 'Play video'));
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
    btn.addEventListener('click', () => { v.dataset.user = '1'; start(v).catch(() => {}); });
    box.appendChild(btn);
    v.addEventListener('playing', () => box.classList.add('playing'));
    v.addEventListener('pause', () => box.classList.remove('playing'));
  });
  const evxObs = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (auto || v.dataset.user) start(v).catch(() => {}); }
    else if (!v.paused) v.pause();
  }), {rootMargin:'150px 0px'});
  evxV.forEach(v => evxObs.observe(v));
}
const plxBg = [...document.querySelectorAll('.hero-bg, .page-hero .bg, .ca-hero .bg')];
const plxIn = [...document.querySelectorAll('.feat-media img, #stats .bg')];
let lastY = scrollY, ticking = false;
const frame = () => {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  nav.classList.toggle('solid', y > 60);
  if (!document.body.classList.contains('menu-open')) {
    if (y > lastY + 4 && y > 320) nav.classList.add('hide');
    else if (y < lastY - 4 || y <= 320) nav.classList.remove('hide');
  }
  lastY = y;
  if (calm) return;
  plxBg.forEach(el => { if (y < vh * 1.3) el.style.translate = `0 ${(y * .28).toFixed(1)}px`; });
  plxIn.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) return;
    const k = ((r.top + r.height / 2) - vh / 2) / vh;
    el.style.translate = `0 ${(k * -r.height * .14).toFixed(1)}px`;
  });
};
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll, {passive:true}); frame();
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
document.querySelectorAll('#navLinks a').forEach(a => a.addEventListener('click', () => {
  document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
}));
const page = document.body.dataset.page;
document.querySelectorAll('#navLinks a').forEach(l => l.classList.toggle('on', l.dataset.page === page));

/* ── reveal + counters ── */
const countUp = (n) => {
  const end = +n.dataset.count, t0 = performance.now();
  cancelAnimationFrame(n._raf);
  const step = t => { const p = Math.min(1, (t - t0) / 1600); n.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) n._raf = requestAnimationFrame(step); };
  n._raf = requestAnimationFrame(step);
};
const rvObs = new IntersectionObserver(es => es.forEach(e => {
  const el = e.target;
  if (e.isIntersecting && e.intersectionRatio >= .1) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    const n = el.querySelector('[data-count]');
    if (n && !calm) countUp(n);
  } else if (!e.isIntersecting) {
    el.classList.remove('in');
    el.classList.toggle('up', e.boundingClientRect.top < 0);
  }
}), {threshold:[0, .1]});
document.querySelectorAll('.rv').forEach(el => rvObs.observe(el));

/* ── lightbox ── */
const lb = document.getElementById('lb'), lbImg = lb.querySelector('img');
let group = [], idx = 0;
const show = i => { idx = (i + group.length) % group.length; lbImg.src = group[idx].currentSrc || group[idx].src; lbImg.alt = group[idx].alt; };
document.querySelectorAll('[data-gallery]').forEach(g => g.addEventListener('click', e => {
  const img = e.target.closest('.fac') ? e.target.closest('.fac').querySelector('img') : (e.target.tagName === 'IMG' ? e.target : null);
  if (!img) return;
  group = [...g.querySelectorAll('img')]; show(group.indexOf(img));
  lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus();
}));
const closeLb = () => { lb.classList.remove('on'); document.body.style.overflow = ''; };
lb.querySelector('.x').onclick = closeLb;
lb.querySelector('.p').onclick = () => show(idx - 1);
lb.querySelector('.n').onclick = () => show(idx + 1);
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
addEventListener('keydown', e => {
  if (!lb.classList.contains('on')) return;
  if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1);
});
