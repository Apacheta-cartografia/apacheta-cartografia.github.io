// Portada, redes y formulario de Apacheta.
{
const $ = id => document.getElementById(id);
const PT = document.documentElement.lang.startsWith('pt');
const tr = (es, pt) => PT ? pt : es;

/* ---------- Redes ---------- */
const REDES = [
  ['Instagram', 'https://www.instagram.com/apachetacartografia/', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.3 6.7h.01"/>'],
  ['Facebook', 'https://www.facebook.com/profile.php?id=61596808349403', '<path d="M14.5 21v-7.5h3l.6-3.5h-3.6V8c0-1.200.6-2 2.100-2H18V3h-2.600C12.500 3 11 4.800 11 7.500V10H8v3.500h3V21z"/>'],
  ['YouTube', 'https://www.youtube.com/@apachetacartografia', '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>'],
];
document.querySelectorAll('[data-redes]').forEach(e => {
  const conTexto = e.dataset.redes === 'texto';
  e.innerHTML = REDES.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener"${conTexto ? '' : ` aria-label="${n}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${conTexto ? n : ''}</a>`).join('');
});

// Para sumar un video nuevo: agregarlo arriba y dejar cuatro.
const REELS = [
  ['petroleo', 'DhbfBNrTCvJ', tr('Vaca Muerta, 2017 y 2026', 'Vaca Muerta, 2017 e 2026'), tr('Nueve años de pozos vistos desde el satélite.', 'Nove anos de poços vistos do satélite.')],
  ['pobreza', 'DhMCJXQA5d4', tr('Dónde el riesgo de hambre no cambió', 'Onde o risco de fome não mudou'), tr('Los mismos tres departamentos, en 2010 y en 2022.', 'Os mesmos três departamentos, em 2010 e em 2022.')],
  ['ansenuza', 'Dg6AmM2oD8C', tr('Mar Chiquita perdió 1.000 km² de agua', 'Mar Chiquita perdeu 1.000 km² de água'), tr('De 5.076 a 4.049 km² entre 2017 y 2026.', 'De 5.076 para 4.049 km² entre 2017 e 2026.')],
  ['valle-de-uco', 'Dgiuo4ZBZGS', tr('El Valle de Uco desde el satélite', 'O Valle de Uco visto do satélite'), tr('Qué se activó y qué está menos verde que en 2017.', 'O que ficou mais verde e o que ficou menos do que em 2017.')],
];
$('reels').innerHTML = REELS.map(([f, id, t, s]) => `<a href="https://www.instagram.com/reel/${id}/" target="_blank" rel="noopener"><figure><img src="img/reel-${f}.jpg" alt="" loading="lazy"></figure><b>${t}</b><span>${s}</span></a>`).join('');

/* ---------- Menú ---------- */
const menu = $('menu'), abrir = $('abrir-menu');
const verMenu = v => { menu.classList.toggle('abierto', v); abrir.setAttribute('aria-expanded', v); };
abrir.addEventListener('click', () => verMenu(!menu.classList.contains('abierto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) verMenu(false); });

/* ---------- Mapa de portada ----------
   clorinda-indice.png guarda el MNDWI en niveles: rojo = 13/12, verde = 13/11 (valor/12).
   Nivel 0: no es agua ni con corte 0. Nivel n: el índice supera (n-1)/100. */
const HA_DIC = [10634,10482,10316,10148,9988,9835,9684,9535,9387,9237,9095,8955,8814,8672,8534,8394,8251,8114,7973,7832,7675];
const AN = 2180, AL = 1240, ESTE0 = 406140, NORTE0 = 7213020;
const CEL = [120,225,235], AMA = [255,214,10], PAL = [214,228,220];
const lienzo = $('mapa'), cx = lienzo.getContext('2d');
const capa = document.createElement('canvas'); capa.width = AN; capa.height = AL;
const cc = capa.getContext('2d');
let base, dic, nov, pintura, pix;
let vista = { base: 0, agua: 0 };

const color = (c, a) => (a << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
function clasificar(modo, corte) {
  if (!dic) return;
  const C = color(CEL, 255), A = color(AMA, 255), P = color(PAL, 255);
  for (let i = 0; i < pix.length; i++) {
    const d = dic[i];
    pix[i] = !d ? 0 : modo === 'comparar' ? (nov[i] ? P : C) : d > corte ? C : modo === 'duda' ? A : 0;
  }
  cc.putImageData(pintura, 0, 0);
}
function dibujar() {
  const r = lienzo.getBoundingClientRect(), e = Math.min(devicePixelRatio || 1, 1.75);
  const w = Math.round(r.width * e), h = Math.round(r.height * e);
  if (!w) return;
  if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
  const angosto = !+lienzo.parentNode.dataset.abajo, z = Math.max(w / AN, h / AL) * (angosto ? 1 : 1.08);
  const fx = angosto ? 1330 : 1090, fy = 640;
  const x0 = Math.min(0, Math.max(w - AN * z, w / 2 - fx * z)), y0 = Math.min(0, Math.max(h - AL * z, h / 2 - fy * z));
  cx.globalAlpha = 1; cx.fillStyle = '#0A120E'; cx.fillRect(0, 0, w, h);
  if (base) { cx.globalAlpha = vista.base; cx.drawImage(base, x0, y0, AN * z, AL * z); }
  if (dic) { cx.globalAlpha = vista.agua; cx.drawImage(capa, x0, y0, AN * z, AL * z); }
  // grilla UTM cada 5 km (zona 21S)
  cx.globalAlpha = .3; cx.strokeStyle = '#BED2C8'; cx.lineWidth = 1; cx.beginPath();
  const km = 50 * z; // píxeles por km (20 m por píxel del mapa)
  const lineas = [];
  for (let m = Math.ceil(ESTE0 / 5000) * 5000; ; m += 5000) { const x = x0 + (m - ESTE0) / 1000 * km; if (x > w) break; cx.moveTo(x, 0); cx.lineTo(x, h); lineas.push([x, m]); }
  for (let m = Math.floor(NORTE0 / 5000) * 5000; ; m -= 5000) { const y = y0 + (NORTE0 - m) / 1000 * km; if (y > h) break; cx.moveTo(0, y); cx.lineTo(w, y); }
  cx.stroke(); cx.globalAlpha = 1;
  const rotulo = (t, x, y, p, c) => { cx.font = p; cx.lineWidth = 4 * e; cx.lineJoin = 'round'; cx.strokeStyle = '#0A120E'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); };
  for (const [x, m] of lineas) if (x > w * (angosto ? 0 : .5) && x < w - 90 * e) rotulo(m / 1000 + ' km E', x + 6 * e, 18 * e, `400 ${12 * e}px Montserrat`, '#C8D6CF');
  if (vista.base > .5) {
    cx.textAlign = 'center';
    // posiciones del reel, en píxeles de 10 m de la zona completa
    for (const [t, px, py] of [['Clorinda', 2570, 2700], ['Asunción', 3440, 2770]]) rotulo(t, x0 + (px / 2 - 250) * z, y0 + (py / 2 - 820) * z, `600 ${15 * e}px Montserrat`, '#fff');
    cx.textAlign = 'left';
  }
  // escala de 5 km
  const sx = angosto ? 16 * e : w * .5, sy = h - 18 * e - (angosto ? 0 : lienzo.parentNode.dataset.abajo * e);
  cx.strokeStyle = '#fff'; cx.lineWidth = 3 * e; cx.beginPath(); cx.moveTo(sx, sy - 7 * e); cx.lineTo(sx, sy); cx.lineTo(sx + 5 * km, sy); cx.lineTo(sx + 5 * km, sy - 7 * e); cx.stroke();
  rotulo('5 km', sx, sy - 13 * e, `600 ${13 * e}px Montserrat`, '#fff');
}

/* ---------- La apacheta ---------- */
const PASOS = [
  { n: tr('Pregunta', 'Pergunta'), t: tr('Primero, una pregunta', 'Primeiro, uma pergunta'), d: tr('¿Cuánta agua hay alrededor de Clorinda? Sin eso, no hay mapa que sirva.', 'Quanta água há em volta de Clorinda? Sem isso, nenhum mapa serve.'), w: 300, h: 84, x: 180, f: 'url(#t-grilla)' },
  { n: tr('Imagen', 'Imagem'), t: tr('Después, una imagen', 'Depois, uma imagem'), d: tr('Satélite Sentinel-2, 13 de diciembre de 2026. Todavía no dice nada: hay que medirla.', 'Satélite Sentinel-2, 13 de dezembro de 2026. Ainda não diz nada: é preciso medir.'), w: 246, h: 72, x: 172, f: 'url(#t-foto)' },
  { n: tr('Medición', 'Medição'), t: tr('La medición', 'A medição'), d: tr('Cada cuadro de 20 metros da un número. Con el corte más flojo hay unas 10.600 hectáreas de agua.', 'Cada quadro de 20 metros dá um número. Com o corte mais frouxo há cerca de 10.600 hectares de água.'), w: 206, h: 66, x: 188, f: 'url(#t-pixel)' },
  { n: tr('Comparación', 'Comparação'), t: tr('La comparación', 'A comparação'), d: tr('En blanco, el agua que ya estaba un mes antes. En celeste, la que se sumó.', 'Em branco, a água que já estava ali um mês antes. Em azul-claro, a que se somou.'), w: 160, h: 58, x: 176, f: 'url(#t-doble)' },
  { n: tr('Duda', 'Dúvida'), t: tr('Y arriba de todo, la duda', 'E em cima de tudo, a dúvida'), d: tr('En amarillo, lo que cambia según el corte: unas 3.000 hectáreas. Lo decimos siempre.', 'Em amarelo, o que muda conforme o corte: cerca de 3.000 hectares. Sempre dizemos isso.'), w: 104, h: 48, x: 184, f: '#FFD60A' },
];
const MALA = { t: tr('¿Y un dato sin fuente?', 'E um dado sem fonte?'), d: tr('No se sostiene. Afuera.', 'Não se sustenta. Fora.'), w: 190, h: 60, x: 178, f: '#B9C4BE' };
const PISO = 440;
let y = PISO;
for (const p of PASOS) { p.y = y - p.h / 2 + 3; y -= p.h - 5; }
MALA.y = PASOS[2].y - PASOS[2].h / 2 - MALA.h / 2 + 5;

function piedra(w, h, s) { // contorno irregular pero estable
  const n = 11, pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + Math.sin(i * 2.3 + s * 1.7) * .045;
    const c = Math.cos(a), q = Math.sin(a), pot = v => Math.sign(v) * Math.abs(v) ** .62;
    pts.push([pot(c) * w / 2 * k, pot(q) * h / 2 * k]);
  }
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d += i ? `Q${a.map(v => v.toFixed(1))} ${m.map(v => v.toFixed(1))}` : `M${m.map(v => v.toFixed(1))}`;
    if (i === n - 1) { const c = pts[0], q = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2]; d += `Q${c.map(v => v.toFixed(1))} ${q.map(v => v.toFixed(1))}Z`; }
  }
  return d;
}
const svg = $('apacheta');
const dibPiedra = (p, i, extra = '') => {
  const d = piedra(p.w, p.h, i);
  return `<g id="piedra-${i}" data-i="${i}" opacity="0"><clipPath id="c-${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${p.f}" stroke="#0A120E" stroke-width="5"/><g clip-path="url(#c-${i})"><rect x="${-p.w / 2 - 9}" y="${-p.h / 2 - 9}" width="${p.w + 18}" height="${p.h + 18}" fill="url(#t-sombra)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" transform="translate(3 4)" stroke-dasharray="${p.w * .8} 9999" stroke-dashoffset="${-p.w * 1.15}"/></g>${extra}</g>`;
};
svg.innerHTML = `<defs>
<linearGradient id="t-sombra" x1=".3" y1="0" x2=".6" y2="1"><stop offset=".45" stop-color="#0A120E" stop-opacity="0"/><stop offset="1" stop-color="#0A120E" stop-opacity=".62"/></linearGradient>
<pattern id="t-grilla" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#4B7462"/><path d="M0 0H26M0 0V26" stroke="#B5CCBF" stroke-width="2"/></pattern>
<pattern id="t-foto" width="250" height="142" patternUnits="userSpaceOnUse" x="-125" y="-71"><rect width="250" height="142" fill="#96B2A0"/><image href="img/clorinda-base.jpg" x="-395" y="-80" width="640" height="364"/><rect width="250" height="142" fill="#C9DDD1" opacity=".22"/></pattern>
<pattern id="t-pixel" width="48" height="36" patternUnits="userSpaceOnUse"><rect width="48" height="36" fill="#78E1EB"/><path d="M0 0h12v12H0zM24 12h12v12H24zM12 24h12v12H12zM36 0h12v12H36z" fill="#3E9AA6"/><path d="M12 0h12v12H12zM36 24h12v12H36z" fill="#B4F1F6"/></pattern>
<pattern id="t-doble" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="28" height="28" fill="#D6E4DC"/><rect width="14" height="28" fill="#78E1EB"/></pattern>
</defs>` + PASOS.map((p, i) => dibPiedra(p, i, i === 4 ? '<text y="13" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="36" fill="#0A120E">?</text>' : '')).join('') + dibPiedra(MALA, 9, '<text y="11" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="31" fill="#0A120E">' + tr('¡RÉCORD!', 'RECORDE!') + '</text>');
const nodo = i => $('piedra-' + i);
const poner = (i, dx, y, rot, op = 1) => { const n = nodo(i), p = i === 9 ? MALA : PASOS[i]; n.setAttribute('transform', `translate(${p.x + dx} ${y}) rotate(${rot})`); n.setAttribute('opacity', op); };

// Guion: cada escena dura T segundos; la piedra cae en los primeros 0,55 s.
const ESCENAS = [[0, 2.7], [1, 3], [2, 3.4], [9, 2.9], [3, 3.2], [4, 3.2]];
const CAIDA = .55, quieto = matchMedia('(prefers-reduced-motion: reduce)');
let inicio = 0, corriendo = false, actual = null, toque = -9;
const vaiven = t => t < 0 || t > 1.3 ? 0 : Math.sin(t * 17) * Math.exp(-t * 4.2);

$('pasos').innerHTML = PASOS.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false">${p.n}</button>`).join('') + '<button type="button" id="otra-vez">' + tr('Ver de nuevo', 'Ver de novo') + '</button>';
function contar(i) {
  if (actual === i) return; actual = i;
  const p = i === 9 ? MALA : PASOS[i], r = $('relato'); r.replaceChildren();
  const b = document.createElement('b'); b.textContent = p.t; r.append(b, p.d);
  document.querySelectorAll('#pasos [data-i]').forEach(n => n.setAttribute('aria-pressed', +n.dataset.i === i));
  $('corte').classList.toggle('espera', i < 2);
  if (i === 2 || i === 9) clasificar('agua', 0); else if (i === 3) clasificar('comparar', 0); else if (i === 4) clasificar('duda', 20);
  cifras(i === 4 ? 20 : 0);
}
function cifras(c) {
  const f = v => (Math.round(v / 100) * 100).toLocaleString('es-AR') + ' ha';
  $('umbral').value = c; $('valor').textContent = (c / 100).toFixed(2).replace('.', ',');
  $('ha').textContent = f(HA_DIC[c]); $('hd').textContent = f(HA_DIC[0] - HA_DIC[c]);
}
function cuadro(ahora) {
  if (!corriendo) return;
  const t = (ahora - inicio) / 1000;
  let ini = 0, k = 0;
  while (k < ESCENAS.length - 1 && t >= ini + ESCENAS[k][1]) ini += ESCENAS[k++][1];
  const [id] = ESCENAS[k], lt = t - ini, golpe = lt - CAIDA;
  if (golpe >= 0) contar(id);
  ESCENAS.forEach(([i], j) => {
    if (j > k) return poner(i, 0, -200, 0, 0);
    const p = i === 9 ? MALA : PASOS[i], alt = i === 9 ? 3 : i;
    if (j === k) { // cae, rebota y se acomoda
      const u = Math.min(1, lt / CAIDA), alto = (1 - u * u) * (p.y + 160);
      const reb = golpe > 0 && golpe < .26 ? Math.sin(golpe / .26 * Math.PI) * 12 : 0;
      if (i === 9 && golpe > .75) { const g = golpe - .75; return poner(9, -g * 60 - g * g * 260, p.y + g * g * 460 - Math.sin(Math.min(1, g / .4) * Math.PI) * 24, -g * 210); }
      return poner(i, 0, p.y - alto - reb, (1 - u) * 14 + vaiven(golpe) * 5);
    }
    if (i === 9) return poner(9, 0, 900, 0, 0);
    poner(i, vaiven(golpe) * 2.2 * (alt + 1) * .6, p.y + Math.max(0, vaiven(golpe)) * 3, vaiven(golpe - .03 * (4 - alt)) * 1.3);
  });
  const sube = (a, b) => Math.max(0, Math.min(1, (t - a) / b));
  vista = { base: .1 + .9 * sube(2.7 + CAIDA, .8), agua: sube(5.7 + CAIDA, .6) };
  dibujar();
  if (t > 18.4) { corriendo = false; reposo(); return; }
  requestAnimationFrame(cuadro);
}
function reposo() { PASOS.forEach((p, i) => poner(i, 0, p.y, 0)); poner(9, 0, 900, 0, 0); }
function final() { corriendo = false; reposo(); vista = { base: 1, agua: 1 }; contar(4); dibujar(); }
function arrancar() { if (quieto.matches) return final(); actual = null; inicio = performance.now(); if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); } }
function mostrar(i) { // tocar una piedra o un paso
  corriendo = false; reposo(); actual = null; vista = { base: i ? 1 : .1, agua: i > 1 ? 1 : 0 }; contar(i); dibujar();
  if (quieto.matches) return;
  const t0 = toque = performance.now();
  (function mover(a) { const t = (a - t0) / 1000; if (corriendo || toque !== t0) return; if (t > 1.3) return reposo(); poner(i, vaiven(t) * 7, PASOS[i].y, vaiven(t) * 6); requestAnimationFrame(mover); })(t0);
}
svg.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g && +g.dataset.i < 9) mostrar(+g.dataset.i); });
$('pasos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.id === 'otra-vez' ? arrancar() : mostrar(+b.dataset.i); });
$('umbral').addEventListener('input', e => {
  const c = +e.target.value;
  if (corriendo || actual !== 4) { corriendo = false; reposo(); vista = { base: 1, agua: 1 }; contar(4); }
  clasificar('duda', c); cifras(c); dibujar();
});
const medir = () => { const e = $('escena'), t = document.querySelector('.tablero'); e.dataset.abajo = getComputedStyle(e).position === 'absolute' ? Math.round(e.getBoundingClientRect().bottom - t.getBoundingClientRect().top) : 0; svg.style.bottom = e.dataset.abajo - 3 + 'px'; dibujar(); };
const vigia = new ResizeObserver(medir); vigia.observe($('escena'));

const cargar = async u => createImageBitmap(await (await fetch(u)).blob());
cifras(20);
Promise.all([cargar('img/clorinda-base.jpg'), cargar('img/clorinda-indice.png')]).then(([b, im]) => {
  base = b;
  cc.drawImage(im, 0, 0); const q = cc.getImageData(0, 0, AN, AL).data;
  dic = new Uint8Array(AN * AL); nov = new Uint8Array(AN * AL);
  for (let i = 0; i < dic.length; i++) { dic[i] = Math.round(q[i * 4] / 12); nov[i] = Math.round(q[i * 4 + 1] / 12); }
  pintura = cc.createImageData(AN, AL); pix = new Uint32Array(pintura.data.buffer);
  cc.clearRect(0, 0, AN, AL);
  document.fonts?.ready.then(dibujar);
  // empieza cuando la escena se ve
  const ojo = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { ojo.disconnect(); arrancar(); } }, { threshold: .4 });
  ojo.observe($('escena'));
}).catch(() => { reposo(); contar(4); });

/* ---------- Formulario ---------- */
if (!PT) { // pt.html tiene su propio formulario
const CORREO = 'apachetacartografia@gmail.com';
document.querySelectorAll('.producto').forEach(p => p.querySelector('.comprar').addEventListener('click', () => {
  $('tipo').value = 'Compra de mapa impreso';
  $('mensaje').value = `Quiero comprar el mapa ${p.dataset.mapa} 1:50.000, formato: ${p.querySelector('select').value}.`;
}));
$('pedir-tesis').addEventListener('click', () => {
  $('tipo').value = 'Mapa para tesis o artículo';
  $('mensaje').value = 'Necesito un mapa para mi tesis o artículo.\nTema y área de estudio: \nRequisitos (tamaño, formato, normas): \nFecha de entrega: ';
});
$('form-contacto').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, cuerpo = `Nombre: ${f.nombre.value}\nOrganización: ${f.organizacion.value}\nEmail: ${f.email.value}\n\n${f.mensaje.value}`;
  location.href = `mailto:${CORREO}?subject=${encodeURIComponent('Consulta: ' + f.tipo.value)}&body=${encodeURIComponent(cuerpo)}`;
  $('aviso').hidden = false;
});
}
}
