// Comptes joueurs : connexion Google et sauvegarde en ligne, avec Supabase.
// Tout se passe côté site : le jeu écrit dans le navigateur, et cette page recopie sa sauvegarde
// dans le compte. Un nouvel export du jeu dans jeu/ ne change donc rien ici.
window.compte = (() => {
  // Clé publique, faite pour être visible : les règles de la table protègent les sauvegardes
  const URL_SUPABASE = 'https://dhifpnldgztsaavfcckn.supabase.co';
  const CLE_PUBLIQUE = 'sb_publishable_Zm_pIepnn9HOvMPIExxxFw_hBmKKVis';
  const CLE_SESSION = 'sb-dhifpnldgztsaavfcckn-auth-token';
  const TABLE = 'sauvegardes_jeux';
  const JEU = 'tower-escape-2';
  const CLES_JEU = ['TourInfinie', 'TourInfinieJour']; // progression, cadeau quotidien
  const CLE_REPERE = 'TourInfinieCompte'; // dernier état commun entre ce navigateur et le compte

  const $ = (id) => document.getElementById(id);
  const fenetre = $('compte');
  const bouton = $('ouvrir-compte');
  if (!fenetre.showModal) return null;
  bouton.hidden = false;

  let client = null;
  let joueur = null;

  // --- Sauvegarde dans le navigateur ---
  const lireCle = (cle) => {
    try {
      const v = JSON.parse(localStorage.getItem(cle));
      return v && typeof v === 'object' ? v : null;
    } catch (e) { return null; }
  };
  const lireLocal = () => {
    const donnees = {};
    for (const cle of CLES_JEU) { const v = lireCle(cle); if (v) donnees[cle] = v; }
    return donnees;
  };
  const ecrireLocal = (donnees) => {
    for (const cle of CLES_JEU) {
      if (donnees[cle]) localStorage.setItem(cle, JSON.stringify(donnees[cle]));
      else localStorage.removeItem(cle);
    }
  };
  const poserRepere = (version, donnees) =>
    localStorage.setItem(CLE_REPERE, JSON.stringify({ joueur: joueur.id, version, texte: JSON.stringify(donnees) }));
  const effacerLocal = () => { ecrireLocal({}); localStorage.removeItem(CLE_REPERE); };

  // Le jeu ne relit sa sauvegarde qu'au lancement : ne pas la remplacer pendant une partie
  const jeuOuvert = () => !!document.querySelector('#cadre iframe');

  // Deux progressions différentes : garder la plus avancée, avec le meilleur des deux records
  const fusionner = (a, b) => {
    const pa = a.TourInfinie || {}, pb = b.TourInfinie || {};
    let ecart = 0;
    for (const k of ['Renaissances', 'Parties', 'Or']) ecart = ecart || (Number(pa[k]) || 0) - (Number(pb[k]) || 0);
    const garde = ecart >= 0 ? a : b;
    if (!garde.TourInfinie) return garde;
    const Record = Math.max(Number(pa.Record) || 0, Number(pb.Record) || 0);
    return { ...garde, TourInfinie: { ...garde.TourInfinie, Record } };
  };

  // --- Synchronisation ---
  const synchroniserUneFois = async () => {
    let repere = lireCle(CLE_REPERE);
    // La sauvegarde de ce navigateur appartient à un autre compte
    if (repere && repere.joueur !== joueur.id && !jeuOuvert()) { effacerLocal(); repere = null; }

    for (let essai = 0; essai < 3; essai++) {
      const { data: enLigne, error } = await client.from(TABLE).select('version, donnees').eq('jeu', JEU).maybeSingle();
      if (error) throw error;
      const local = lireLocal();
      const localVide = !local.TourInfinie;

      if (!enLigne) {
        if (localVide) return true;
        const { error: refus } = await client.from(TABLE).insert({ jeu: JEU, donnees: local });
        if (!refus) { poserRepere(1, local); return true; }
        if (refus.code !== '23505') throw refus; // 23505 : un autre appareil vient de la créer
        continue;
      }

      const change = !repere || repere.texte !== JSON.stringify(local);
      const changeEnLigne = !repere || repere.version !== enLigne.version;
      if (!change && !changeEnLigne) return true;
      if (changeEnLigne && jeuOuvert()) return false; // repris à la fermeture du jeu

      if (localVide || !change) {
        ecrireLocal(enLigne.donnees);
        poserRepere(enLigne.version, lireLocal());
        return true;
      }

      const envoi = changeEnLigne ? fusionner(local, enLigne.donnees) : local;
      const version = enLigne.version + 1;
      const { data: ecrit, error: refus } = await client.from(TABLE)
        .update({ donnees: envoi, version }).eq('jeu', JEU).eq('version', enLigne.version).select('version');
      if (refus) throw refus;
      if (!ecrit.length) continue; // un autre appareil a écrit entre-temps
      if (envoi !== local && !jeuOuvert()) ecrireLocal(envoi);
      poserRepere(version, envoi);
      return true;
    }
    throw new Error('Sauvegarde occupée');
  };

  let enCours = null;
  let encore = false;
  // Une seule synchronisation à la fois ; une demande arrivée pendant l'envoi en relance une après
  const synchroniser = () => {
    if (!joueur) return Promise.resolve(false);
    if (enCours) { encore = true; return enCours; }
    enCours = (async () => {
      let ok;
      do {
        encore = false;
        try {
          ok = await synchroniserUneFois();
          afficher(ok ? 'Ta progression est sauvegardée dans ton compte.' : 'Ta progression sera sauvegardée à la fin de la partie.');
        } catch (e) {
          ok = false;
          console.warn('Sauvegarde en ligne impossible', e);
          afficher('La sauvegarde en ligne ne répond pas. Ta progression reste dans ce navigateur.');
        }
      } while (encore && joueur);
      return ok;
    })().finally(() => { enCours = null; });
    return enCours;
  };

  // --- Affichage ---
  const afficher = (message) => {
    $('compte-connexion').hidden = !!joueur;
    $('compte-joueur').hidden = !joueur;
    const infos = (joueur && joueur.user_metadata) || {};
    const nom = String(infos.full_name || infos.name || '').trim();
    bouton.textContent = joueur ? nom.split(' ')[0] || 'Mon compte' : 'Se connecter';
    $('compte-nom').textContent = nom ? `Salut ${nom.split(' ')[0]} !` : 'Salut !';
    const p = lireCle('TourInfinie') || {};
    $('compte-or').textContent = Math.floor(Number(p.Or) || 0).toLocaleString('fr-FR');
    $('compte-record').textContent = `${Math.floor(Number(p.Record) || 0)} m`;
    if (message !== undefined) $('compte-message').textContent = message;
  };

  // --- Connexion ---
  let chargement = null;
  // La bibliothèque n'est chargée que pour les joueurs qui utilisent un compte
  const charger = () => (chargement = chargement || new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'site/supabase-2.121.0.js';
    s.onload = resolve;
    s.onerror = () => { chargement = null; s.remove(); reject(new Error('Chargement impossible')); };
    document.head.append(s);
  }).then(() => {
    client = window.supabase.createClient(URL_SUPABASE, CLE_PUBLIQUE, { auth: { flowType: 'pkce' } });
    client.auth.onAuthStateChange((evenement, session) => {
      const avant = joueur && joueur.id;
      joueur = session ? session.user : null;
      afficher(joueur || !avant ? undefined : '');
      // Hors de ce rappel : Supabase y garde un verrou
      if (joueur && joueur.id !== avant) setTimeout(synchroniser);
    });
  }));

  const connecter = async () => {
    $('compte-google').disabled = true;
    afficher('');
    try {
      await charger();
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: location.origin + location.pathname },
      });
      if (error) throw error;
    } catch (e) {
      console.warn(e);
      $('compte-google').disabled = false;
      afficher('La connexion ne répond pas. Réessaie dans un moment.');
    }
  };

  const deconnecter = async () => {
    $('compte-quitter').disabled = true;
    // Tout envoyer avant de vider ce navigateur, pour ne rien perdre
    if (await synchroniser()) {
      await client.auth.signOut({ scope: 'local' });
      effacerLocal();
      joueur = null;
      afficher('Tu es déconnecté. Ta progression reste dans ton compte.');
    } else {
      afficher("Ta progression n'a pas pu être envoyée. Vérifie ta connexion internet, puis réessaie.");
    }
    $('compte-quitter').disabled = false;
  };

  bouton.addEventListener('click', () => { afficher(); fenetre.showModal(); });
  $('compte-fermer').addEventListener('click', () => fenetre.close());
  fenetre.addEventListener('click', (e) => { if (e.target === fenetre) fenetre.close(); });
  $('compte-google').addEventListener('click', connecter);
  $('compte-quitter').addEventListener('click', deconnecter);
  // Retour arrière depuis la page de Google : réactiver le bouton
  window.addEventListener('pageshow', () => { $('compte-google').disabled = false; });

  // --- Quand synchroniser ---
  let minuteur;
  // Le jeu, dans son iframe, vient d'écrire sa sauvegarde
  window.addEventListener('storage', (e) => {
    if (!CLES_JEU.includes(e.key)) return;
    clearTimeout(minuteur);
    minuteur = setTimeout(synchroniser, 1500);
  });
  document.addEventListener('visibilitychange', () => { clearTimeout(minuteur); synchroniser(); });
  window.addEventListener('online', synchroniser);

  // --- Démarrage ---
  const retour = new URLSearchParams(location.search);
  const erreur = retour.get('error') || new URLSearchParams(location.hash.slice(1)).get('error');
  let connecte = false;
  try { connecte = !!localStorage.getItem(CLE_SESSION); } catch (e) { bouton.hidden = true; }
  let pret = Promise.resolve();
  if (erreur) {
    history.replaceState(history.state, '', location.pathname);
    afficher(erreur === 'access_denied' ? 'Connexion annulée.' : "La connexion n'a pas marché. Réessaie dans un moment.");
    fenetre.showModal();
  } else if (connecte || retour.has('code')) {
    pret = charger().then(() => client.auth.getSession()).then(({ data }) => {
      joueur = data.session ? data.session.user : null;
      afficher();
      if (!joueur && retour.has('code')) {
        history.replaceState(history.state, '', location.pathname);
        afficher("La connexion n'a pas marché. Réessaie dans un moment.");
        fenetre.showModal();
      }
      return synchroniser();
    }).catch((e) => console.warn('Compte indisponible', e));
  }

  return {
    // Attendre la sauvegarde du compte avant de lancer le jeu, sans jamais le bloquer longtemps
    avantJeu: () => Promise.race([pret.then(synchroniser), new Promise((r) => setTimeout(r, 4000))]),
    apresJeu: () => { clearTimeout(minuteur); synchroniser(); },
  };
})();
