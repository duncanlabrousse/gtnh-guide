// Diagramme de flux : place les nœuds en rangées, du haut vers le bas, et trace les liens.
export const GENRES = ['entree', 'machine', 'produit', 'sortie', 'choix', 'verrou'];
const L = 168, ECART = 18, RANG = 46, INTER = 15, COULOIR = 20;
export const MAX_PAR_RANG = 4;

export function couper(texte, max) {
  const lignes = [];
  for (const mot of String(texte ?? '').split(' ').filter(Boolean)) {
    const fin = lignes.length - 1;
    if (fin >= 0 && `${lignes[fin]} ${mot}`.length <= max) lignes[fin] += ` ${mot}`;
    else lignes.push(mot);
  }
  return lignes;
}

export function placer(flux) {
  const noms = Object.keys(flux.noeuds);
  const liens = flux.liens.map(([de, vers, texte, genre]) => ({ de, vers, texte, retour: genre === 'retour' }));
  for (const l of liens) for (const n of [l.de, l.vers]) if (!flux.noeuds[n]) throw new Error(`nœud inconnu « ${n} »`);
  for (const [n, v] of Object.entries(flux.noeuds)) if (!GENRES.includes(v.g ?? 'machine')) throw new Error(`genre inconnu « ${v.g} » (${n})`);

  // Rang = plus long chemin depuis une entrée. Un lien « retour » ne compte pas.
  const rang = Object.fromEntries(noms.map((n) => [n, 0]));
  for (let i = 0; ; i++) {
    let change = false;
    for (const l of liens) if (!l.retour && rang[l.vers] < rang[l.de] + 1) { rang[l.vers] = rang[l.de] + 1; change = true; }
    if (!change) break;
    if (i > noms.length) throw new Error('boucle : marque le lien qui remonte avec "retour" en 4e position');
  }
  // Une entrée se place juste au-dessus de sa première utilisation.
  for (const n of noms) {
    if (liens.some((l) => !l.retour && l.vers === n)) continue;
    const suites = liens.filter((l) => !l.retour && l.de === n).map((l) => rang[l.vers]);
    if (suites.length) rang[n] = Math.min(...suites) - 1;
  }
  const rangs = Array.from({ length: Math.max(...Object.values(rang)) + 1 }, () => []);
  const boites = {};
  for (const n of noms) {
    const v = flux.noeuds[n];
    const titre = couper(v.t, 20), detail = couper(v.s, 25);
    boites[n] = { ...v, n, titre, detail, g: v.g ?? 'machine', l: L, h: 16 + titre.length * 17 + detail.length * INTER, r: rang[n] };
    rangs[rang[n]].push(boites[n]);
  }
  // Un lien long traverse les rangées par un couloir vide.
  for (const l of liens) {
    l.passages = [];
    if (l.retour) continue;
    for (let r = rang[l.de] + 1; r < rang[l.vers]; r++) { const p = { couloir: true, l: COULOIR, h: 0, r }; rangs[r].push(p); l.passages.push(p); }
    l.points = [boites[l.de], ...l.passages, boites[l.vers]];
  }
  const voisins = new Map(rangs.flat().map((b) => [b, []]));
  for (const l of liens) if (!l.retour) l.points.slice(1).forEach((b, i) => { voisins.get(b).push(l.points[i]); voisins.get(l.points[i]).push(b); });
  const ranger = () => rangs.forEach((rg) => rg.forEach((b, i) => (b.i = (i + 0.5) / rg.length)));
  ranger();
  for (let k = 0; k < 8; k++) {
    const bas = k % 2 === 0;
    for (const rg of bas ? rangs : [...rangs].reverse()) {
      const poids = new Map(rg.map((b) => {
        const v = voisins.get(b).filter((o) => (bas ? o.r < b.r : o.r > b.r));
        return [b, v.length ? v.reduce((s, o) => s + o.i, 0) / v.length : b.i];
      }));
      rg.sort((a, b) => poids.get(a) - poids.get(b));
      rg.forEach((b, i) => (b.i = (i + 0.5) / rg.length));
    }
  }
  const largeurs = rangs.map((rg) => rg.reduce((s, b) => s + b.l, 0) + ECART * (rg.length - 1));
  // Un lien « retour » passe sur le côté : la marge doit contenir son texte.
  const retours = liens.filter((l) => l.retour);
  const marge = retours.length ? Math.max(34, ...retours.map((l) => String(l.texte ?? '').length * 7 + 12)) : 6;
  const largeur = Math.max(...largeurs) + 2 * marge;
  let y = 6;
  rangs.forEach((rg, r) => {
    let x = (largeur - largeurs[r]) / 2;
    const h = Math.max(...rg.map((b) => b.h), 30);
    for (const b of rg) { b.x = x; x += b.l + ECART; b.y = b.couloir ? y : y + (h - b.h) / 2; if (b.couloir) b.h = h; }
    y += h + RANG;
  });
  const milieu = (b) => b.x + b.l / 2;
  let cote = 0;
  const traits = liens.map((l) => {
    if (l.retour) {
      const a = boites[l.de], b = boites[l.vers];
      const droite = milieu(a) + milieu(b) >= largeur;
      const xa = droite ? a.x + a.l : a.x, xb = droite ? b.x + b.l : b.x;
      const bord = droite ? largeur - 8 - (cote % 3) * 7 : 8 + (cote % 3) * 7;
      cote++;
      const ya = a.y + a.h / 2, yb = b.y + b.h / 2;
      return { ...l, d: `M${xa} ${ya}H${bord}V${yb}H${xb}`, tx: droite ? xa + 6 : xa - 6, ty: ya - 5, ancre: droite ? 'start' : 'end' };
    }
    let d = '';
    l.points.slice(1).forEach((b, i) => {
      const a = l.points[i];
      const [x1, y1, x2, y2] = [milieu(a), a.y + a.h, milieu(b), b.y];
      const m = (y1 + y2) / 2;
      d += `${i ? 'L' : 'M'}${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
    });
    const [a, b] = l.points;
    return { ...l, d, tx: milieu(a) + (milieu(b) - milieu(a)) * 0.5, ty: (a.y + a.h + b.y) / 2 + 4, ancre: 'middle' };
  });
  return { boites: Object.values(boites), traits, largeur, hauteur: y - RANG + 6, rangs: rangs.map((rg) => rg.filter((b) => !b.couloir).length) };
}
/** Textes à traduire. */
export const textesFlux = (f) => [...new Set([f.titre, f.alt, ...Object.values(f.noeuds).flatMap((n) => [n.t, n.s]), ...f.liens.map((l) => l[2])].filter(Boolean))];
