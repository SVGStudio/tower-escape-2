// Classement public et record affiché sur l'accueil du jeu.
// Le score n'est jamais envoyé d'ici : la base le lit dans la sauvegarde du compte (voir compte.js).
(() => {
  const compte = window.compte;
  const $ = (id) => document.getElementById(id);
  const boutonCompte = $('accueil-compte');
  if (!compte) { boutonCompte.hidden = true; return; }

  const corps = $('classement-liste').tBodies[0];
  const formulaire = $('classement-form');
  const metres = (n) => `${Number(n).toLocaleString('fr-FR')} m`;
  const ordinal = (n) => (n === 1 ? '1er' : `${n}e`);

  let lignes = null; // null : pas encore chargé
  let ecran = null;
  let modifier = false;
  let demande = 0;

  const moi = () => (compte.joueur() && lignes && lignes.find((l) => l.moi)) || null;

  // Pseudo choisi en créant un compte sur ce site ; les comptes du studio peuvent contenir un vrai nom
  const pseudoPropose = () => {
    const infos = compte.joueur().user_metadata || {};
    return infos.first_name || infos.last_name ? '' : String(infos.display_name || '').trim().slice(0, 20);
  };

  const afficherAccueil = () => {
    const joueur = compte.joueur();
    const record = compte.record();
    const place = moi();
    boutonCompte.hidden = !compte.disponible();
    boutonCompte.textContent = joueur ? 'Mon compte' : 'Se connecter';
    $('accueil-record').hidden = !record;
    $('accueil-record').textContent = `Ton record : ${metres(record)}` +
      (place && place.rang ? `, ${ordinal(place.rang)} au classement` : '');
  };

  const afficherParticipation = () => {
    const joueur = compte.joueur();
    const place = moi();
    const pret = !!lignes;
    $('classement-invite').hidden = !pret || !!joueur || !compte.disponible();
    const saisie = pret && !!joueur && (!place || modifier);
    if (saisie && formulaire.hidden) $('classement-pseudo').value = place ? place.pseudo : pseudoPropose();
    formulaire.hidden = !saisie;
    $('classement-valider').textContent = place ? 'Changer de pseudo' : 'Entrer dans le classement';
    $('classement-moi').hidden = !place || modifier;
    if (place) {
      $('classement-place').textContent = place.rang
        ? `${place.pseudo}, tu es ${ordinal(place.rang)} avec ${metres(place.score)}.`
        : `${place.pseudo}, tu apparaîtras ici après ta prochaine partie.`;
    }
  };

  const afficherListe = () => {
    const classes = lignes.filter((l) => l.rang);
    corps.replaceChildren(...classes.map((l) => {
      const tr = document.createElement('tr');
      if (l.moi) tr.className = 'moi';
      for (const texte of [l.rang, l.pseudo, metres(l.score)]) {
        const td = document.createElement('td');
        td.textContent = texte;
        tr.append(td);
      }
      return tr;
    }));
    $('classement-liste').hidden = !classes.length;
    $('classement-etat').textContent = classes.length ? '' : "Personne n'est encore classé. La première place est libre !";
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
    afficherAccueil();
    afficherParticipation();
  };

  const ERREURS = {
    23505: 'Ce pseudo est déjà pris. Choisis-en un autre.',
    23514: 'Utilise de 3 à 20 lettres ou chiffres. Les espaces, points et tirets sont acceptés au milieu.',
  };
  // Bloque les boutons le temps de l'envoi, puis recharge la liste
  const envoyer = async (action, reussite) => {
    const boutons = $('classement-message').parentElement.querySelectorAll('button');
    boutons.forEach((b) => { b.disabled = true; });
    $('classement-message').textContent = '';
    try {
      await action();
      modifier = false;
      await charger();
      $('classement-message').textContent = reussite;
    } catch (e) {
      console.warn('Classement : envoi refusé', e.code || e);
      $('classement-message').textContent = ERREURS[e.code] || "L'envoi n'a pas marché. Réessaie dans un moment.";
    }
    boutons.forEach((b) => { b.disabled = false; });
  };

  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    const pseudo = $('classement-pseudo').value;
    envoyer(async () => {
      await compte.synchroniser(); // le premier score vient de la sauvegarde en ligne
      await compte.appeler('classement_rejoindre', { p_pseudo: pseudo });
    }, 'Ton pseudo est enregistré.');
  });
  $('classement-changer').addEventListener('click', () => {
    modifier = true;
    $('classement-message').textContent = '';
    afficherParticipation();
    $('classement-pseudo').focus();
  });
  $('classement-quitter').addEventListener('click', () =>
    envoyer(() => compte.appeler('classement_quitter'), "Tu n'es plus dans le classement."));
  $('classement-reessayer').addEventListener('click', charger);
  $('classement-connexion').addEventListener('click', compte.ouvrir);
  boutonCompte.addEventListener('click', compte.ouvrir);

  document.addEventListener('ecran', (e) => {
    ecran = e.detail;
    modifier = false;
    $('classement-message').textContent = '';
    afficherAccueil();
    afficherParticipation();
    // L'accueil n'a besoin du classement que pour le rang d'un joueur connecté
    if (ecran === 'classement' || compte.joueur()) charger();
  });

  // Connexion, déconnexion ou sauvegarde envoyée
  let dernierJoueur = null;
  document.addEventListener('compte', () => {
    const id = compte.joueur() ? compte.joueur().id : null;
    if (id !== dernierJoueur) {
      dernierJoueur = id;
      modifier = false;
      if (ecran && (id || ecran === 'classement')) charger();
    }
    afficherAccueil();
    afficherParticipation();
  });
})();
