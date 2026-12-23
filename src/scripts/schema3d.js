// Vue 3D des schémas : un seul contexte WebGL pour toute la page, recopié dans un canvas par vue.
// Le rendu n'a lieu qu'en cas de mouvement ou de changement.
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, TextureLoader,
  NearestFilter, SRGBColorSpace, DoubleSide, LineSegments, LineBasicMaterial, Vector3, Box3, Raycaster, Vector2, BoxGeometry, EdgesGeometry,
} from 'three';
import { construire } from './geometrie.js';

let rendu, texture;
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

async function preparer() {
  rendu ??= new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  texture ??= new TextureLoader().loadAsync(`${base}/textures/blocs.png`).then((t) => {
    t.magFilter = t.minFilter = NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = SRGBColorSpace;
    return t;
  });
  return texture;
}

export async function monter(racine) {
  const tex = await preparer();
  const { cases, modeles = [], etiquettes = [], zones = [], angle } = JSON.parse(racine.querySelector('script').textContent);
  for (const c of cases) c.modele = c.m === undefined ? null : modeles[c.m];
  const canvas = racine.querySelector('canvas');
  const info = racine.querySelector('.info');
  const ctx = canvas.getContext('2d');
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 500);
  const matiere = new MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: 0.5, side: DoubleSide });
  const objet = new Mesh(new BufferGeometry(), matiere);
  const contour = new LineSegments(new EdgesGeometry(new BoxGeometry(1.02, 1.02, 1.02)), new LineBasicMaterial({ color: 0xffffff }));
  contour.visible = false;
  scene.add(objet, contour);

  const max = (k) => Math.max(...cases.map((c) => c[k])) + 1;
  const min = (k) => Math.min(...cases.map((c) => c[k]));
  const boite = new Box3(new Vector3(min('x'), min('y'), min('z')), new Vector3(max('x'), max('y'), max('z')));
  for (const z of zones) boite.expandByPoint(new Vector3(z.x, 0, z.z)).expandByPoint(new Vector3(z.x + z.l, 0, z.z + z.p));
  scene.add(sol(boite));

  const depart = { lacet: angle?.[0] ?? -0.6, tangage: angle?.[1] ?? 0.62, zoom: 1 };
  const vue = { ...depart, etage: Infinity, choix: null };
  let visibles = cases;

  function maille() {
    visibles = cases.filter((c) => c.y <= vue.etage);
    const m = construire(visibles);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(m.pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(m.uv, 2));
    g.setAttribute('color', new Float32BufferAttribute(m.col, 3));
    g.setIndex(m.ind);
    objet.geometry.dispose();
    objet.geometry = g;
  }

  // Distance qui fait tenir les 8 coins de la boîte dans l'image.
  function cadrer(ratio) {
    const centre = boite.getCenter(new Vector3());
    const dir = new Vector3(Math.sin(vue.lacet) * Math.cos(vue.tangage), Math.sin(vue.tangage), Math.cos(vue.lacet) * Math.cos(vue.tangage));
    const droite = new Vector3(Math.cos(vue.lacet), 0, -Math.sin(vue.lacet));
    const haut = new Vector3().crossVectors(dir, droite);
    const tv = Math.tan((camera.fov * Math.PI) / 360);
    let dist = 0;
    for (let i = 0; i < 8; i++) {
      const p = new Vector3(i & 1 ? boite.max.x : boite.min.x, i & 2 ? boite.max.y : boite.min.y, i & 4 ? boite.max.z : boite.min.z).sub(centre);
      dist = Math.max(dist, p.dot(dir) + Math.max(Math.abs(p.dot(haut)) / tv, Math.abs(p.dot(droite)) / (tv * ratio)));
    }
    camera.aspect = ratio;
    camera.position.copy(centre).addScaledVector(dir, (dist * 1.06) / vue.zoom);
    camera.lookAt(centre);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  let prevu = false;
  const dessiner = () => {
    if (prevu) return;
    prevu = true;
    requestAnimationFrame(() => { prevu = false; peindre(); });
  };
  function peindre() {
    const l = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!l || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(l * dpr)) { canvas.width = Math.round(l * dpr); canvas.height = Math.round(h * dpr); }
    cadrer(l / h);
    contour.visible = Boolean(vue.choix);
    if (vue.choix) contour.position.set(vue.choix.x + 0.5, vue.choix.y + 0.5, vue.choix.z + 0.5);
    rendu.setPixelRatio(dpr);
    rendu.setSize(l, h, false);
    rendu.render(scene, camera);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(rendu.domElement, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const style = getComputedStyle(racine);
    const ecran = (x, y, z) => { const p = new Vector3(x, y, z).project(camera); return [((p.x + 1) / 2) * l, ((1 - p.y) / 2) * h]; };
    ctx.strokeStyle = style.getPropertyValue('--sl-color-gray-3');
    ctx.setLineDash([5, 4]);
    for (const z of zones) {
      ctx.beginPath();
      [[0, 0], [z.l, 0], [z.l, z.p], [0, z.p]].forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](...ecran(z.x + a, 0, z.z + b)));
      ctx.closePath();
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.font = `600 ${l < 480 ? 11 : 13}px ${style.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const e of etiquettes) {
      const [x, y] = ecran(e.x, e.y, e.z);
      const t = ctx.measureText(e.texte).width;
      const cx = Math.min(l - t / 2 - 8, Math.max(t / 2 + 8, x));
      ctx.fillStyle = 'rgba(12,14,18,.82)';
      ctx.beginPath();
      ctx.roundRect(cx - t / 2 - 6, y - 10, t + 12, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(e.texte, cx, y);
    }
  }

  const rayon = new Raycaster();
  function viser(ev) {
    const r = canvas.getBoundingClientRect();
    rayon.setFromCamera(new Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, 1 - ((ev.clientY - r.top) / r.height) * 2), camera);
    let trouve = null;
    let proche = Infinity;
    const b = new Box3();
    for (const c of visibles) {
      const e = c.cable && !c.pieces.length ? 0.2 : 0;
      b.min.set(c.x + (c.bras.includes('o') ? 0 : e), c.y + (c.bras.includes('b') ? 0 : e), c.z + (c.bras.includes('n') ? 0 : e));
      b.max.set(c.x + 1 - (c.bras.includes('e') ? 0 : e), c.y + 1 - (c.bras.includes('h') ? 0 : e), c.z + 1 - (c.bras.includes('s') ? 0 : e));
      const p = rayon.ray.intersectBox(b, new Vector3());
      const d = p?.distanceTo(camera.position) ?? Infinity;
      if (d < proche) { proche = d; trouve = c; }
    }
    if (trouve !== vue.choix) { vue.choix = trouve; info.textContent = trouve?.texte ?? info.dataset.aide; dessiner(); }
  }

  let glisse = null;
  canvas.addEventListener('pointerdown', (e) => { glisse = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); viser(e); });
  canvas.addEventListener('pointermove', (e) => {
    if (!glisse) { if (e.pointerType === 'mouse') viser(e); return; }
    vue.lacet -= (e.clientX - glisse.x) * 0.008;
    // Au doigt, le glissement vertical fait défiler la page.
    if (e.pointerType === 'mouse') vue.tangage = Math.min(1.55, Math.max(-0.4, vue.tangage + (e.clientY - glisse.y) * 0.008));
    glisse = { x: e.clientX, y: e.clientY };
    dessiner();
  });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { glisse = null; });
  canvas.addEventListener('pointerleave', () => { if (vue.choix && !glisse) { vue.choix = null; info.textContent = info.dataset.aide; dessiner(); } });
  canvas.addEventListener('keydown', (e) => {
    const pas = { ArrowLeft: ['lacet', -0.15], ArrowRight: ['lacet', 0.15], ArrowUp: ['tangage', 0.12], ArrowDown: ['tangage', -0.12] }[e.key];
    if (!pas) return;
    e.preventDefault();
    vue[pas[0]] += pas[1];
    vue.tangage = Math.min(1.55, Math.max(-0.4, vue.tangage));
    dessiner();
  });
  racine.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-action]');
    if (!b) return;
    const a = b.dataset.action;
    if (a === 'plus') vue.zoom = Math.min(5, vue.zoom * 1.3);
    if (a === 'moins') vue.zoom = Math.max(0.6, vue.zoom / 1.3);
    if (a === 'dessus') { vue.lacet = 0; vue.tangage = 1.55; }
    if (a === 'recentrer') Object.assign(vue, depart);
    if (a === 'etage') {
      vue.etage = b.dataset.etage === 'tous' ? Infinity : Number(b.dataset.etage);
      racine.querySelectorAll('[data-action=etage]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      maille();
    }
    dessiner();
  });
  new ResizeObserver(dessiner).observe(canvas);
  new MutationObserver(dessiner).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  maille();
  peindre();
}

function sol(b) {
  const p = [];
  const y = b.min.y - 0.01;
  for (let x = b.min.x - 1; x <= b.max.x + 1; x++) p.push(x, y, b.min.z - 1, x, y, b.max.z + 1);
  for (let z = b.min.z - 1; z <= b.max.z + 1; z++) p.push(b.min.x - 1, y, z, b.max.x + 1, y, z);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  return new LineSegments(g, new LineBasicMaterial({ color: 0x808a94, transparent: true, opacity: 0.28 }));
}
