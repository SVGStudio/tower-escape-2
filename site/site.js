// Ouvre le jeu par-dessus le site, en commençant par son écran d'accueil.
// Sans JavaScript, le bouton mène directement à jeu/index.html.
(() => {
  const $ = (id) => document.getElementById(id);
  const lecteur = $('lecteur');
  const cadre = $('cadre');
  const accueil = $('accueil');
  const plein = $('plein');
  if (!lecteur.showModal) return;

  // Ecrans qui lancent le jeu, avec la scène GDevelop à ouvrir
  const SCENES = { partie: 'Tour', boutique: 'Menu' };
  let ecran = null;

  // Le jeu choisit seul sa première scène (Demarrage) : la remplacer par celle demandée
  const choisirScene = (fenetre, scene) => {
    const outils = fenetre.gdjs && fenetre.gdjs.evtTools.runtimeScene;
    if (!outils) return;
    const origine = outils.replaceScene;
    outils.replaceScene = (depuis, nom, ...reste) => {
      outils.replaceScene = origine;
      return origine(depuis, Object.values(SCENES).includes(nom) ? scene : nom, ...reste);
    };
  };

  // Le jeu ne garde pas le temps du record : le mesurer ici, à l'horloge de la partie (__T, scène Tour).
  // compte.js l'envoie avec la sauvegarde.
  const CLE_TEMPS = 'TourInfinieTemps';
  const mesurerTemps = (fenetre) => {
    const { gdjs } = fenetre;
    if (!gdjs || !gdjs.registerRuntimeScenePostEventsCallback) return;
    let partie = null, hauteur = 0, temps = 0, fini = false;
    gdjs.registerRuntimeScenePostEventsCallback((scene) => {
      const T = scene.__T;
      if (!T || !(T.time >= 0)) return;
      if (T !== partie) { partie = T; hauteur = 0; temps = 0; fini = false; }
      if (T.maxH > hauteur) { hauteur = T.maxH; temps = T.time; }
      const mort = T.etat === 'mort';
      if (mort && !fini && hauteur > 0 && scene.getGame().getVariables().get('Record').getAsNumber() === hauteur) {
        try {
          const avant = JSON.parse(localStorage.getItem(CLE_TEMPS));
          if (!avant || avant.Record !== hauteur || temps < avant.Temps) {
            localStorage.setItem(CLE_TEMPS, JSON.stringify({ Record: hauteur, Temps: Math.round(temps * 10) / 10 }));
          }
        } catch (e) { /* navigateur sans stockage */ }
      }
      fini = mort;
    });
  };

  const lancer = async (voulu) => {
    // Le jeu lit sa sauvegarde au lancement : attendre celle du compte (voir compte.js)
    if (window.compte) await window.compte.avantJeu();
    if (ecran !== voulu || cadre.firstElementChild) return;
    const jeu = document.createElement('iframe');
    jeu.src = 'jeu/index.html';
    jeu.title = 'Tower Escape 2';
    jeu.allow = 'autoplay; fullscreen; gamepad';
    jeu.addEventListener('load', () => {
      choisirScene(jeu.contentWindow, SCENES[voulu]);
      mesurerTemps(jeu.contentWindow);
      // Le clavier doit aller au jeu, pas à la page
      jeu.contentWindow.focus();
    });
    cadre.replaceChildren(jeu);
  };

  // Retirer l'iframe arrête le jeu et sa musique
  const arreter = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    if (!cadre.firstElementChild) return;
    cadre.replaceChildren();
    if (window.compte) window.compte.apresJeu();
  };

  // voulu : accueil, classement, commandes, partie, boutique, ou null pour revenir au site
  const montrer = (voulu) => {
    if (voulu === ecran) return;
    ecran = voulu;
    arreter();
    if (!voulu) { if (lecteur.open) lecteur.close(); return; }
    const enJeu = voulu in SCENES;
    cadre.hidden = !enJeu;
    accueil.hidden = enJeu;
    plein.hidden = !enJeu || !document.fullscreenEnabled;
    $('quitter').textContent = voulu === 'accueil' ? 'Retour au site' : "Retour à l'accueil";
    accueil.querySelectorAll('[data-ecran]').forEach((e) => { e.hidden = e.dataset.ecran !== voulu; });
    if (!lecteur.open) {
      document.querySelectorAll('video').forEach((v) => v.pause());
      lecteur.showModal();
    }
    if (enJeu) { lancer(voulu); return; }
    accueil.scrollTop = 0;
    accueil.querySelector(voulu === 'accueil' ? '.jouer' : `[data-ecran="${voulu}"] h2`).focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('ecran', { detail: voulu }));
  };

  // Chaque écran a son étape dans l'historique : le bouton « retour » du navigateur revient d'un écran
  const aller = (voulu) => { history.pushState({ ecran: voulu }, ''); montrer(voulu); };
  const quitter = () => (history.state && history.state.ecran ? history.back() : montrer(null));

  document.querySelectorAll('[data-jouer]').forEach((b) => b.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    aller('accueil');
  }));
  accueil.querySelectorAll('[data-vers]').forEach((b) => b.addEventListener('click', () => aller(b.dataset.vers)));
  window.addEventListener('popstate', (e) => montrer((e.state && e.state.ecran) || null));
  if (history.state && history.state.ecran) history.replaceState(null, '');
  lecteur.addEventListener('cancel', (e) => { if (e.target !== lecteur) return; e.preventDefault(); quitter(); });
  $('quitter').addEventListener('click', quitter);

  plein.addEventListener('click', () => {
    const jeu = cadre.firstElementChild;
    if (jeu) cadre.requestFullscreen().then(() => jeu.contentWindow.focus()).catch(() => {});
  });
})();
