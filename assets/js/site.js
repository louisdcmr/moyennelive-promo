import { CLASSE, MATIERES, NOTES, couleur, court, deuxDecimales, ecart, historique, moyenneGenerale } from './moyenne.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const racine = document.documentElement;
const BASE = moyenneGenerale();

function accent(v) {
  racine.style.setProperty('--accent', couleur(v));
}

/** Fait glisser une valeur de a vers b, comme l'anneau de l'app (1,2 s, sortie douce). */
function glisser(a, b, duree, dessiner, fin) {
  if (calme) {
    dessiner(b);
    fin?.();
    return () => {};
  }
  let id;
  const t0 = performance.now();
  const image = (t) => {
    const p = Math.min(1, (t - t0) / duree);
    dessiner(a + (b - a) * (1 - (1 - p) ** 3));
    if (p < 1) id = requestAnimationFrame(image);
    else fin?.();
  };
  id = requestAnimationFrame(image);
  return () => cancelAnimationFrame(id);
}

/* Menu */
const menu = $('.menu');
menu?.addEventListener('click', () => {
  const ouvert = $('.liens').classList.toggle('ouvert');
  menu.setAttribute('aria-expanded', ouvert);
});
$$('.liens a').forEach((a) =>
  a.addEventListener('click', () => {
    $('.liens').classList.remove('ouvert');
    menu?.setAttribute('aria-expanded', 'false');
  }),
);

/* Ouverture : la note tombe, la moyenne bouge */
const scene = $('.scene');
if (scene) {
  const arcs = $$('.arc', scene);
  const nombre = $('.anneau b', scene);
  const hausse = $('.hausse', scene);
  const neuve = $('.neuve', scene);
  const APRES = moyenneGenerale([...NOTES, ['PHYCH', '', 18, 20, 3]]);
  let stop = () => {};
  let minuteries = [];
  const dessiner = (v) => {
    arcs.forEach((a) => a.setAttribute('stroke-dasharray', `${v.toFixed(3)} 30`));
    nombre.textContent = deuxDecimales(v);
  };
  const plusTard = (f, ms) => minuteries.push(setTimeout(f, calme ? 0 : ms));
  const jouer = (depart) => {
    stop();
    minuteries.forEach(clearTimeout);
    minuteries = [];
    neuve.classList.remove('la');
    hausse.textContent = '▲ +0,05 récemment';
    stop = glisser(depart, BASE, depart === 0 ? 1200 : 500, dessiner, () => {
      plusTard(() => {
        neuve.classList.add('la');
        plusTard(() => {
          hausse.textContent = `▲ ${ecart(APRES - BASE)} récemment`;
          stop = glisser(BASE, APRES, 1100, dessiner);
        }, 420);
      }, 900);
    });
  };
  jouer(0);
  $('.rejouer').addEventListener('click', () => jouer(Number(nombre.textContent.replace(',', '.'))));
}

/* Simulateur */
const simu = $('.simu');
if (simu) {
  const EN = { MATHS: 'en maths', FRANC: 'en français', PHYCH: 'en physique-chimie', HGEO: 'en histoire-géo', ANGL: 'en anglais', ESP: 'en espagnol', SVT: 'en SVT', ENSSC: 'en enseignement scientifique', EPS: 'en EPS' };
  const f = $('form', simu);
  const titre = $('h2', simu);
  const grand = $('.geant', simu);
  const phrase = $('.phrase', simu);
  const baro = $('.baro', simu);
  let montre = BASE;
  let stop = () => {};
  const place = (v) => `${Math.max(0, Math.min(100, ((v - CLASSE.min) / (CLASSE.max - CLASSE.min)) * 100))}%`;
  const calculer = (anime = true) => {
    const code = f.matiere.value;
    const note = Number(f.note.value);
    const coef = Number(f.coef.value);
    const v = moyenneGenerale([...NOTES, [code, '', note, 20, coef]]);
    titre.textContent = `Et si tu avais ${court(note)} ${EN[code]}\u202f?`;
    $('output', f).textContent = `${court(note)} / 20`;
    f.note.style.setProperty('--p', `${(note / 20) * 100}%`);
    phrase.innerHTML = `<b>${ecart(v - BASE)}</b> sur la moyenne générale, au lieu de <b>${deuxDecimales(BASE)}</b>.`;
    baro.style.setProperty('--toi', place(v));
    $('.toi', baro).textContent = `Toi ${deuxDecimales(v)}`;
    accent(v);
    stop();
    stop = glisser(montre, v, anime ? 450 : 0, (x) => {
      montre = x;
      grand.textContent = deuxDecimales(x);
    });
  };
  f.addEventListener('input', () => calculer());
  f.addEventListener('submit', (e) => e.preventDefault());
  calculer(false);
}

/* Visite : le téléphone suit l'étape lue */
const etapes = $$('.etapes li');
if (etapes.length) {
  const ecrans = $$('.pupitre img');
  const o = new IntersectionObserver(
    (vues) => {
      for (const v of vues) {
        if (!v.isIntersecting) continue;
        const i = etapes.indexOf(v.target);
        ecrans.forEach((e, k) => e.classList.toggle('la', k === i));
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  etapes.forEach((e) => o.observe(e));
}

/* Courbe d'évolution */
const trace = $('.trace');
if (trace) {
  const points = historique();
  const svg = $('svg', trace);
  const curseur = $('input', trace);
  const zone = trace.closest('.courbe');
  const jour = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });
  const MIN = 11;
  const MAX = 17;
  let xy = [];
  curseur.max = points.length - 1;

  const tracer = () => {
    const l = trace.clientWidth;
    const h = svg.clientHeight;
    const g = { haut: 14, bas: 40, gauche: 17, droite: 44 };
    const y = (v) => g.haut + (1 - (v - MIN) / (MAX - MIN)) * (h - g.haut - g.bas);
    xy = points.map((p, i) => [g.gauche + (i / (points.length - 1)) * (l - g.gauche - g.droite), y(p.valeur)]);
    const ligne = xy.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('');
    const fond = h - g.bas;
    svg.setAttribute('viewBox', `0 0 ${l} ${h}`);
    svg.innerHTML = `<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC53D" stop-opacity=".26"/><stop offset="1" stop-color="#FFC53D" stop-opacity="0"/></linearGradient></defs>
      ${[17, 14, 11].map((v) => `<line class="h" x1="0" x2="${l - 36}" y1="${y(v)}" y2="${y(v)}"/><text x="${l}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
      <path d="${ligne}L${xy.at(-1)[0]},${fond}L${xy[0][0]},${fond}Z" fill="url(#d)"/>
      <path class="l" d="${ligne}"/>
      <text x="${g.gauche}" y="${h - 8}">18 sept.</text><text x="${l - g.droite}" y="${h - 8}" text-anchor="end">6 nov.</text>
      <line class="curseur" y1="${g.haut}" y2="${fond}"/><circle class="pt" r="11" fill="#16171A" stroke="#FFC53D" stroke-width="5"/>`;
    lire();
  };
  const lire = () => {
    const i = Number(curseur.value);
    const p = points[i];
    const d = i ? p.valeur - points[i - 1].valeur : 0;
    const c = $('.curseur', svg);
    c.setAttribute('x1', xy[i][0]);
    c.setAttribute('x2', xy[i][0]);
    $('.pt', svg).setAttribute('cx', xy[i][0]);
    $('.pt', svg).setAttribute('cy', xy[i][1]);
    $('.geant', zone).textContent = deuxDecimales(p.valeur);
    $('.geant', zone).style.color = couleur(p.valeur);
    const quand = `le ${jour.format(new Date(`${p.date}T12:00`))}`;
    $('.quand', zone).textContent = quand;
    const e = $('.ecart', zone);
    e.textContent = i ? `${d >= 0 ? '▲' : '▼'} ${ecart(d)}` : 'première note';
    e.style.color = !i ? 'var(--gris)' : d >= 0 ? '#3DB87C' : '#F0686C';
    curseur.setAttribute('aria-valuetext', `${deuxDecimales(p.valeur)} ${quand}`);
  };
  curseur.addEventListener('input', lire);
  trace.addEventListener('pointermove', (e) => {
    const x = e.clientX - trace.getBoundingClientRect().left;
    const i = Math.round(((x - xy[0][0]) / (xy.at(-1)[0] - xy[0][0])) * (points.length - 1));
    curseur.value = Math.max(0, Math.min(points.length - 1, i));
    lire();
  });
  new ResizeObserver(tracer).observe(trace);
}

/* Comparateurs à glisser */
$$('.compare').forEach((c) => {
  const i = $('input', c);
  const poser = () => c.style.setProperty('--coupe', `${i.value}%`);
  i.addEventListener('input', poser);
  c.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = c.getBoundingClientRect();
    i.value = ((e.clientX - r.left) / r.width) * 100;
    poser();
  });
  poser();
});

/* Mode discret */
const discret = $('.discret');
discret?.addEventListener('click', () => {
  const vu = discret.getAttribute('aria-pressed') !== 'true';
  discret.setAttribute('aria-pressed', vu);
  $('span', discret).textContent = vu ? 'Moyenne affichée. Touche encore pour la masquer.' : 'Moyenne masquée. Touche pour l’afficher.';
});

/* Alerte évaluations : contrôles dans 2 et 6 jours, comme dans le mode démo */
const alerte = $('.alerte');
if (alerte) {
  const ETATS = {
    1: ['Rien demain', ['Ton prochain contrôle est dans 2 jours.']],
    3: ['Évaluation vendredi', ['Physique-Chimie']],
    7: ['2 évaluations à venir', ['Physique-Chimie, vendredi', 'Histoire-Géographie, mardi']],
  };
  $('.delais').addEventListener('change', (e) => {
    const j = Number(e.target.value);
    const [t, lignes] = ETATS[j] ?? ETATS[7];
    alerte.classList.toggle('rien', j === 1);
    $('div', alerte).innerHTML = `<b>${t}</b>${lignes.map((l) => `<span>${l}</span>`).join('')}`;
  });
}

/* Compte parent : passer d'un enfant à l'autre */
const enfant = $('.enfant');
if (enfant) {
  const FICHES = {
    camille: { v: BASE, nom: 'Camille', classe: 'Première G2' },
    hugo: { v: 11.68, nom: 'Hugo', classe: '4e B' },
  };
  enfant.addEventListener('change', (e) => {
    const f = FICHES[e.target.value];
    const arc = $('.arc', enfant);
    arc.style.strokeDashoffset = 20 - f.v;
    arc.style.stroke = couleur(f.v);
    $('.rond b', enfant).textContent = deuxDecimales(f.v);
    $('.fiche p', enfant).innerHTML = `<b>${f.nom}</b>${f.classe}<br>Moyenne sur 20`;
  });
}

/* Vidéo : rien n'est téléchargé avant le clic */
const film = $('.film button');
film?.addEventListener('click', () => {
  const v = document.createElement('video');
  v.src = film.dataset.video;
  v.controls = true;
  v.autoplay = true;
  v.playsInline = true;
  v.setAttribute('aria-label', 'Vidéo de présentation de MoyenneLive');
  film.replaceWith(v);
  v.focus();
});

/* Sommaire des fonctions */
const sommaire = $('.sommaire');
if (sommaire) {
  const o = new IntersectionObserver(
    (vues) => {
      for (const v of vues) {
        if (!v.isIntersecting) continue;
        $$('a', sommaire).forEach((a) => {
          const la = a.hash === `#${v.target.id}`;
          a.classList.toggle('la', la);
          if (la && sommaire.scrollWidth > sommaire.clientWidth) sommaire.scrollTo({ left: a.offsetLeft - 20, behavior: calme ? 'auto' : 'smooth' });
        });
      }
    },
    { rootMargin: '-30% 0px -65% 0px' },
  );
  $$('.famille').forEach((f) => o.observe(f));
}
