// Comptes joueurs : connexion par e-mail et sauvegarde en ligne, avec Supabase.
// Ce sont les mêmes comptes que sur le site de SVG Studio.
// Tout se passe côté site : le jeu écrit dans le navigateur, et cette page recopie sa sauvegarde
// dans le compte. Un nouvel export du jeu dans jeu/ ne change donc rien ici.
window.compte = (() => {
  // Clé publique, faite pour être visible : les règles de la table protègent les sauvegardes
  const URL_SUPABASE = 'https://dhifpnldgztsaavfcckn.supabase.co';
  const CLE_PUBLIQUE = 'sb_publishable_Zm_pIepnn9HOvMPIExxxFw_hBmKKVis';
  const CLE_SESSION = 'sb-dhifpnldgztsaavfcckn-auth-token';
  const TABLE = 'sauvegardes_jeux';
  const JEU = 'tower-escape-2';
  const CLES_JEU = ['TourInfinie', 'TourInfinieJour', 'TourInfinieTemps']; // progression, cadeau quotidien, temps du record (voir site.js)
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
    const fusion = { ...garde, TourInfinie: { ...garde.TourInfinie, Record } };
    // Le temps doit être celui du record gardé ; à record égal, le plus rapide
    const temps = [a.TourInfinieTemps, b.TourInfinieTemps].filter((t) => t && t.Record === Record);
    temps.sort((x, y) => x.Temps - y.Temps);
    if (temps.length) fusion.TourInfinieTemps = temps[0]; else delete fusion.TourInfinieTemps;
    return fusion;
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
    const nom = String(infos.display_name || infos.first_name || '').trim();
    bouton.textContent = joueur ? nom || 'Mon compte' : 'Se connecter';
    $('compte-nom').textContent = nom ? `Salut ${nom} !` : 'Salut !';
    const p = lireCle('TourInfinie') || {};
    $('compte-or').textContent = Math.floor(Number(p.Or) || 0).toLocaleString('fr-FR');
    $('compte-record').textContent = `${Math.floor(Number(p.Record) || 0)} m`;
    if (message !== undefined) $('compte-message').textContent = message;
    document.dispatchEvent(new Event('compte')); // l'accueil et le classement se mettent à jour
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
    client = window.supabase.createClient(URL_SUPABASE, CLE_PUBLIQUE, { auth: { detectSessionInUrl: false } });
    client.auth.onAuthStateChange((evenement, session) => {
      const avant = joueur && joueur.id;
      joueur = session ? session.user : null;
      afficher(joueur || !avant ? undefined : '');
      // Hors de ce rappel : Supabase y garde un verrou
      if (joueur && joueur.id !== avant) setTimeout(synchroniser);
    });
  }));

  const formulaire = $('compte-connexion');
  let creation = false;
  const choisirMode = (creer) => {
    creation = creer;
    $('compte-champ-pseudo').hidden = !creer;
    $('compte-pseudo').disabled = !creer;
    $('compte-mdp').autocomplete = creer ? 'new-password' : 'current-password';
    $('compte-mdp').minLength = creer ? 8 : 1;
    $('compte-aide-mdp').hidden = !creer;
    $('compte-valider').textContent = creer ? 'Créer mon compte' : 'Se connecter';
    $('compte-mode').textContent = creer ? "J'ai déjà un compte" : 'Créer un compte';
  };

  const ERREURS = {
    invalid_credentials: 'Adresse e-mail ou mot de passe incorrect.',
    email_not_confirmed: "Ouvre d'abord le lien de confirmation reçu par e-mail.",
    user_already_exists: 'Cette adresse a déjà un compte. Connecte-toi avec ton mot de passe.',
    email_exists: 'Cette adresse a déjà un compte. Connecte-toi avec ton mot de passe.',
    weak_password: 'Ce mot de passe est trop simple. Choisis-en un plus long.',
    email_address_invalid: "Cette adresse e-mail n'est pas acceptée.",
    signup_disabled: "Les inscriptions sont fermées pour l'instant.",
    email_address_not_authorized: "L'e-mail de confirmation n'a pas pu partir. Réessaie plus tard.",
    over_email_send_rate_limit: "L'e-mail de confirmation n'a pas pu partir. Réessaie plus tard.",
    over_request_rate_limit: "Trop d'essais. Attends quelques minutes.",
  };

  const valider = async (e) => {
    e.preventDefault();
    const email = $('compte-email').value.trim();
    const password = $('compte-mdp').value;
    $('compte-valider').disabled = true;
    afficher('');
    try {
      await charger();
      const { data, error } = creation
        ? await client.auth.signUp({ email, password, options: { data: { display_name: $('compte-pseudo').value.trim() } } })
        : await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      formulaire.reset();
      if (!data.session) {
        choisirMode(false);
        afficher('Ouvre le lien de confirmation envoyé par e-mail, puis connecte-toi ici.');
      }
    } catch (erreur) {
      console.warn('Connexion refusée', erreur.code || erreur);
      afficher(ERREURS[erreur.code] || 'La connexion ne répond pas. Réessaie dans un moment.');
    }
    $('compte-valider').disabled = false;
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

  const ouvrir = () => { afficher(); fenetre.showModal(); };
  bouton.addEventListener('click', ouvrir);

  // Le pseudo appartient au compte : il change aussi sur le site de SVG Studio
  $('compte-renommer').addEventListener('submit', async (e) => {
    e.preventDefault();
    const display_name = $('compte-nouveau-pseudo').value.trim();
    if (display_name.length < 2) { afficher('Choisis un pseudo de 2 caractères au minimum.'); return; }
    $('compte-renommer-valider').disabled = true;
    try {
      const { error } = await client.from('profiles').update({ display_name }).eq('id', joueur.id);
      if (error) throw error;
      const { data, error: refus } = await client.auth.updateUser({ data: { display_name } });
      if (refus) throw refus;
      joueur = data.user;
      e.target.reset();
      afficher('Ton pseudo est changé.');
    } catch (erreur) {
      console.warn('Pseudo refusé', erreur.code || erreur);
      afficher("Le pseudo n'a pas pu être changé. Réessaie dans un moment.");
    }
    $('compte-renommer-valider').disabled = false;
  });
  $('compte-fermer').addEventListener('click', () => fenetre.close());
  fenetre.addEventListener('click', (e) => { if (e.target === fenetre) fenetre.close(); });
  formulaire.addEventListener('submit', valider);
  $('compte-mode').addEventListener('click', () => { choisirMode(!creation); afficher(''); });
  $('compte-quitter').addEventListener('click', deconnecter);

  // --- Temps de jeu total ---
  // Affiché dans « Mes jeux » sur le site de SVG Studio. Compté pour un joueur connecté,
  // tant que le jeu est ouvert et visible, puis envoyé toutes les minutes.
  let secondes = 0, depuis = 0, compter = false, ouvert = false;
  const envoyerTempsDeJeu = async (p_secondes, p_lancement) => {
    try {
      const { error } = await client.rpc('temps_jeu_ajouter', { p_jeu: JEU, p_secondes, p_lancement });
      if (error) throw error;
    } catch (e) {
      console.warn('Temps de jeu non enregistré', e);
      secondes += p_secondes; // renvoyé avec la minute suivante
    }
  };
  const mesurerTempsDeJeu = (envoyer) => {
    const maintenant = performance.now();
    // 15 s au plus d'un coup : la mise en veille de l'appareil ne compte pas
    if (compter) secondes += Math.min((maintenant - depuis) / 1000, 15);
    depuis = maintenant;
    const avant = ouvert;
    ouvert = !!joueur && jeuOuvert();
    compter = ouvert && !document.hidden;
    if (!joueur) { secondes = 0; return; }
    if (ouvert && !avant) envoyerTempsDeJeu(0, true);
    const entieres = Math.floor(secondes);
    if (entieres >= (envoyer ? 1 : 60)) { secondes -= entieres; envoyerTempsDeJeu(entieres, false); }
  };
  setInterval(mesurerTempsDeJeu, 5000);

  // --- Quand synchroniser ---
  let minuteur;
  // Le jeu, dans son iframe, vient d'écrire sa sauvegarde
  window.addEventListener('storage', (e) => {
    if (!CLES_JEU.includes(e.key)) return;
    clearTimeout(minuteur);
    minuteur = setTimeout(synchroniser, 1500);
  });
  document.addEventListener('visibilitychange', () => { clearTimeout(minuteur); synchroniser(); mesurerTempsDeJeu(true); });
  window.addEventListener('online', synchroniser);

  // --- Démarrage ---
  let connecte = false;
  try { connecte = !!localStorage.getItem(CLE_SESSION); } catch (e) { bouton.hidden = true; }
  let pret = Promise.resolve();
  if (connecte) {
    pret = charger().then(() => client.auth.getSession()).then(({ data }) => {
      joueur = data.session ? data.session.user : null;
      afficher();
      return synchroniser();
    }).catch((e) => console.warn('Compte indisponible', e));
  }

  // Appelle une fonction de la base. Les visiteurs sans compte n'ont pas besoin de la bibliothèque.
  const appeler = async (fonction, args) => {
    // Laisser d'abord partir la sauvegarde en cours : le classement en dépend
    await Promise.race([pret.then(() => enCours), new Promise((r) => setTimeout(r, 4000))]);
    const parametres = { p_jeu: JEU, ...args };
    if (joueur) {
      const { data, error } = await client.rpc(fonction, parametres);
      if (error) throw error;
      return data;
    }
    const reponse = await fetch(`${URL_SUPABASE}/rest/v1/rpc/${fonction}`, {
      method: 'POST',
      headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' },
      body: JSON.stringify(parametres),
    });
    if (!reponse.ok) throw new Error(`Réponse ${reponse.status}`);
    return reponse.json();
  };

  return {
    ouvrir,
    appeler,
    disponible: () => !bouton.hidden,
    joueur: () => joueur,
    record: () => Math.floor(Number((lireCle('TourInfinie') || {}).Record) || 0),
    // Attendre la sauvegarde du compte avant de lancer le jeu, sans jamais le bloquer longtemps
    avantJeu: () => Promise.race([pret.then(synchroniser), new Promise((r) => setTimeout(r, 4000))]),
    apresJeu: () => { clearTimeout(minuteur); synchroniser(); mesurerTempsDeJeu(true); },
  };
})();
