// Listes à cocher mémorisées dans le navigateur. Une page = une clé, avec le texte des lignes cochées.
const PREFIXE = 'gtnh-coches:';
const lire = (page) => { try { return JSON.parse(localStorage.getItem(PREFIXE + page)) ?? []; } catch { return []; } };
const ecrire = (page, l) => { try { l.length ? localStorage.setItem(PREFIXE + page, JSON.stringify(l)) : localStorage.removeItem(PREFIXE + page); } catch {} };
const en = document.documentElement.lang === 'en';
const chemin = location.pathname.replace(/\/$/, '').split('/').slice(-2).join('/');
const page = (en ? 'en/' : '') + chemin;

const cases = [...document.querySelectorAll('.sl-markdown-content li.task-list-item > input[type=checkbox]')];
if (cases.length) {
  // Le numéro des sources peut changer : il ne fait pas partie du texte.
  const texte = (c) => { const l = c.parentElement.cloneNode(true); l.querySelectorAll('.ref').forEach((r) => r.remove()); return l.textContent.replace(/\s+/g, ' ').trim(); };
  const textes = cases.map(texte);
  const barre = document.createElement('div');
  barre.className = 'avancement not-content';
  const jauge = document.createElement('progress');
  jauge.max = cases.length;
  const compte = document.createElement('span');
  compte.setAttribute('aria-live', 'polite');
  const vider = document.createElement('button');
  vider.type = 'button';
  vider.textContent = en ? 'Clear all' : 'Tout décocher';
  barre.append(jauge, compte, vider);
  const maj = () => {
    const n = cases.filter((c) => c.checked).length;
    jauge.value = n;
    compte.textContent = `${n} / ${cases.length}`;
    jauge.setAttribute('aria-label', en ? `${n} of ${cases.length} done` : `${n} sur ${cases.length} faits`);
    vider.hidden = n === 0;
  };
  const garder = () => { ecrire(page, textes.filter((_, i) => cases[i].checked)); maj(); };
  const deja = new Set(lire(page));
  cases.forEach((c, i) => {
    c.disabled = false;
    c.checked = deja.has(textes[i]);
    c.setAttribute('aria-label', textes[i]);
    c.addEventListener('change', garder);
    c.parentElement.addEventListener('click', (e) => { if (!e.target.closest('a, input')) c.click(); });
  });
  vider.addEventListener('click', () => { cases.forEach((c) => { c.checked = false; }); garder(); });
  cases[0].closest('ul').before(barre);
  maj();
}

// Vue d'ensemble : une ligne par tier.
document.querySelectorAll('[data-avancement]').forEach((l) => {
  const total = Number(l.dataset.total);
  const n = Math.min(total, lire((en ? 'en/' : '') + l.dataset.avancement).length);
  l.querySelector('progress').value = n;
  l.querySelector('span').textContent = `${n} / ${total}`;
});
