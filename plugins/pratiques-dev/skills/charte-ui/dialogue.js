// Fenêtres de la charte « encre et papier » : remplacent confirm() et alert() natifs (jamais ceux-ci).
// À copier tel quel dans chaque appli (ne pas modifier ici dans un projet : faire évoluer le skill charte-ui).
// Styles : .ch-dialogue dans charte.css. Texte posé par textContent seulement (aucune balise interprétée).
//
//   import { demander, informer } from './dialogue.js';
//   if (!await demander('Supprimer cette partie ?', { oui: 'Supprimer', danger: true })) return;
//   await informer('Sauvegarde exportée.');
//
// Échap, clic sur le fond ou « Annuler » répondent non. Sur une action dangereuse, le focus part sur « Annuler ».

let compteur = 0;

function ouvrir({ titre, message, boutons, focus }) {
  return new Promise((resoudre) => {
    const id = `ch-dialogue-${++compteur}`;
    const d = document.createElement('dialog');
    d.className = 'ch-dialogue';
    d.setAttribute('role', 'alertdialog');
    if (titre) {
      const h = document.createElement('h2');
      h.id = `${id}-titre`;
      h.textContent = titre;
      d.append(h);
      d.setAttribute('aria-labelledby', h.id);
    }
    const p = document.createElement('p');
    p.id = `${id}-message`;
    p.textContent = message;
    d.append(p);
    d.setAttribute(titre ? 'aria-describedby' : 'aria-labelledby', p.id);
    let reponse = false;
    const rangee = document.createElement('div');
    rangee.className = 'ch-dialogue-actions';
    const elements = boutons.map(({ texte, valeur, classe }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `ch-bouton ${classe}`.trim();
      b.textContent = texte;
      b.dataset.reponse = valeur ? 'oui' : 'non';
      b.addEventListener('click', () => { reponse = valeur; d.close(); });
      return b;
    });
    rangee.append(...elements);
    d.append(rangee);
    // Clic sur le fond (hors de la fenêtre) : comme Annuler.
    d.addEventListener('click', (e) => {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    d.addEventListener('close', () => { d.remove(); resoudre(reponse); });
    document.body.append(d);
    d.showModal();
    elements[focus].focus();
  });
}

/** Demande une confirmation ; résout true seulement si l'utilisateur touche le bouton d'action. */
export function demander(message, { titre = '', oui = 'OK', non = 'Annuler', danger = false } = {}) {
  return ouvrir({
    titre, message,
    boutons: [{ texte: non, valeur: false, classe: '' }, { texte: oui, valeur: true, classe: danger ? 'principal danger' : 'principal' }],
    focus: danger ? 0 : 1,
  });
}

/** Affiche une information ; résout quand elle est fermée. */
export async function informer(message, { titre = '', ok = 'OK' } = {}) {
  await ouvrir({ titre, message, boutons: [{ texte: ok, valeur: true, classe: 'principal' }], focus: 0 });
}
