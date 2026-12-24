// Classement public et record affiché sur l'accueil du jeu.
// Rien n'est envoyé d'ici : la base remplit le classement à partir des sauvegardes des comptes (voir compte.js).
(() => {
  const compte = window.compte;
  const $ = (id) => document.getElementById(id);
  const boutonCompte = $('accueil-compte');
  if (!compte) { boutonCompte.hidden = true; return; }

  const corps = $('classement-liste').tBodies[0];
  const metres = (n) => `${Number(n).toLocaleString('fr-FR')} m`;
  const ordinal = (n) => (n === 1 ? '1er' : `${n}e`);
  // 75.3 → 1:15 ; les records d'avant la mesure n'ont pas de temps
  const duree = (temps) => {
    if (!temps) return '–';
    const s = Math.floor(temps);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  let lignes = null; // null : pas encore chargé
  let ecran = null;
  let demande = 0;

  const moi = () => (compte.joueur() && lignes && lignes.find((l) => l.moi)) || null;

  const afficherJoueur = () => {
    const joueur = compte.joueur();
    const record = compte.record();
    const place = moi();
    boutonCompte.hidden = !compte.disponible();
    boutonCompte.textContent = joueur ? 'Mon compte' : 'Se connecter';
    $('accueil-record').hidden = !record;
    $('accueil-record').textContent = `Ton record : ${metres(record)}` + (place ? `, ${ordinal(place.rang)} au classement` : '');

    $('classement-invite').hidden = !lignes || !!joueur || !compte.disponible();
    $('classement-moi').hidden = !lignes || !joueur || (!!place && !!place.temps);
    $('classement-moi').textContent = place
      ? 'Ton temps sera mesuré à ton prochain record.'
      : 'Termine une partie pour apparaître ici.';
  };

  const afficherListe = () => {
    corps.replaceChildren(...lignes.map((l) => {
      const tr = document.createElement('tr');
      if (l.moi) tr.className = 'moi';
      for (const texte of [l.rang, l.pseudo, metres(l.score), duree(l.temps)]) {
        const td = document.createElement('td');
        td.textContent = texte;
        tr.append(td);
      }
      return tr;
    }));
    $('classement-liste').hidden = !lignes.length;
    $('classement-etat').textContent = lignes.length ? '' : "Personne n'est encore classé. La première place est libre !";
  };

  const charger = async () => {
    const numero = ++demande;
    if (!lignes) $('classement-etat').textContent = 'Chargement du classement…';
    $('classement-reessayer').hidden = true;
    try {
      const recu = await compte.appeler('classement_lire', { p_limite: 50 });
      if (numero !== demande) return; // une demande plus récente est partie
      lignes = recu;
      afficherListe();
    } catch (e) {
      if (numero !== demande) return;
      console.warn('Classement indisponible', e);
      $('classement-etat').textContent = 'Le classement ne répond pas. Vérifie ta connexion internet.';
      $('classement-reessayer').hidden = false;
    }
    afficherJoueur();
  };

  $('classement-reessayer').addEventListener('click', charger);
  $('classement-connexion').addEventListener('click', compte.ouvrir);
  boutonCompte.addEventListener('click', compte.ouvrir);

  document.addEventListener('ecran', (e) => {
    ecran = e.detail;
    afficherJoueur();
    // L'accueil n'a besoin du classement que pour le rang d'un joueur connecté
    if (ecran === 'classement' || compte.joueur()) charger();
  });

  // Connexion, déconnexion, nouveau pseudo ou sauvegarde envoyée
  let dernier = '';
  document.addEventListener('compte', () => {
    const joueur = compte.joueur();
    const actuel = joueur ? `${joueur.id} ${(joueur.user_metadata || {}).display_name || ''}` : '';
    if (actuel !== dernier) {
      dernier = actuel;
      if (ecran && (joueur || ecran === 'classement')) charger();
    }
    afficherJoueur();
  });
})();
