// Ouvre le jeu par-dessus le site. Sans JavaScript, le bouton mène directement à jeu/index.html.
(() => {
  const lecteur = document.getElementById('lecteur');
  const cadre = document.getElementById('cadre');
  const plein = document.getElementById('plein');
  if (!lecteur.showModal) return;

  const ouvrir = () => {
    if (lecteur.open) return;
    const jeu = document.createElement('iframe');
    jeu.src = 'jeu/index.html';
    jeu.title = 'Tower Escape 2';
    jeu.allow = 'autoplay; fullscreen; gamepad';
    // Le clavier doit aller au jeu, pas à la page
    jeu.addEventListener('load', () => jeu.contentWindow.focus());
    cadre.replaceChildren(jeu);
    document.querySelectorAll('video').forEach((v) => v.pause());
    lecteur.showModal();
  };

  // Retirer l'iframe arrête le jeu et sa musique
  const fermer = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    if (lecteur.open) lecteur.close();
    cadre.replaceChildren();
  };

  // Le bouton « retour » du navigateur ferme le jeu au lieu de quitter le site
  const quitter = () => (history.state && history.state.jeu ? history.back() : fermer());

  document.querySelectorAll('[data-jouer]').forEach((b) => b.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState({ jeu: true }, '');
    ouvrir();
  }));
  window.addEventListener('popstate', (e) => (e.state && e.state.jeu ? ouvrir() : fermer()));
  if (history.state && history.state.jeu) history.replaceState(null, '');
  lecteur.addEventListener('cancel', (e) => { e.preventDefault(); quitter(); });
  document.getElementById('quitter').addEventListener('click', quitter);

  if (document.fullscreenEnabled) {
    plein.hidden = false;
    plein.addEventListener('click', () => {
      const jeu = cadre.firstElementChild;
      if (jeu) cadre.requestFullscreen().then(() => jeu.contentWindow.focus()).catch(() => {});
    });
  }
})();
