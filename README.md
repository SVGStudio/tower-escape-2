# Tower Escape 2

Site officiel de Tower Escape 2, avec le jeu jouable dans le navigateur.

- `index.html` et `site/` : le site (HTML, CSS et JavaScript simples, rien à compiler).
- `jeu/` : l'export HTML5 de GDevelop, copié tel quel.

## Mettre à jour le jeu
1. Dans GDevelop : Fichier > Exporter > HTML5 (dossier local).
2. Remplacer tout le contenu de `jeu/` par le nouvel export.

La sauvegarde reste dans le navigateur du joueur (clé `TourInfinie`). Garder la même adresse de site pour que les joueurs ne perdent pas leur progression.

## Comptes joueurs
Les joueurs peuvent se connecter avec leur e-mail et un mot de passe pour retrouver leur progression sur tous leurs appareils. Le jeu marche aussi sans compte.

- `site/compte.js` gère la connexion et recopie la sauvegarde du jeu dans Supabase. Rien n'est ajouté dans `jeu/`.
- Les comptes sont ceux du site de SVG Studio (projet Supabase `SVG-Studios---Site`). « Créer un compte » ouvre la page d'inscription de ce site, puis le joueur revient se connecter ici. La progression est dans la table `sauvegardes_jeux`. Chaque joueur ne voit que sa ligne.
- Le temps de jeu total d'un joueur connecté est mesuré par `site/compte.js` et rangé dans la table `temps_jeux`. Il s'affiche dans « Mon espace > Mes jeux » sur le site de SVG Studio.
- La clé écrite dans `site/compte.js` est publique. Ne jamais mettre dans ce dépôt la clé `service_role`.
- Si deux appareils ont joué chacun de leur côté, la progression la plus avancée est gardée, avec le meilleur record.

## Accueil et classement
« Jouer au jeu » ouvre un écran d'accueil : Jouer, Boutique, Classement, Commandes et Compte. Il est fait côté site (`site/site.js` et `site/classement.js`), donc il survit à un nouvel export du jeu.

- « Jouer » lance directement une partie et « Boutique » ouvre le menu du jeu. Pour cela, `site/site.js` choisit la première scène : garder les noms de scènes `Tour` et `Menu` dans GDevelop.
- Un joueur connecté entre tout seul dans le classement dès que son record est sauvegardé.
- Le classement est dans la table Supabase `classement_jeux`. Seuls le rang, le pseudo, le record et le temps sont publics.
- Le pseudo est celui du compte. Seul un nom complet est réduit au prénom. Le joueur peut le changer dans « Mon compte ».
- Le temps est la durée de jeu pour atteindre le record. `site/site.js` le mesure pendant la partie avec les variables `__T.time`, `__T.maxH` et `__T.etat` de la scène `Tour`. Les records plus anciens n'ont pas de temps.
- Le score est lu dans la sauvegarde du compte. Un record de plus de 5000 m, ou qui monte de plus de 20 m par seconde, n'est pas pris en compte. Un tricheur patient peut quand même envoyer un faux record.
- Pour retirer un joueur : dans Supabase, mettre `masque` à `true` sur sa ligne.

## Tester sur son ordinateur
Dans ce dossier, lancer `python -m http.server`, puis ouvrir http://localhost:8000. Ouvrir `index.html` par un double-clic ne suffit pas : le navigateur bloque alors les fichiers du jeu.

## Mise en ligne
GitHub Pages, depuis la branche `main`, dossier `/ (root)` : https://svgstudio.github.io/tower-escape-2/

## Crédits
- Moteur : GDevelop (MIT).
- Sons et musiques : Kenney, Swiss Arcade, FreePD (CC0).
- Connexion : supabase-js (MIT, voir `site/supabase-LICENCE.txt`).
- Polices : Bubble Round (CC0), Nunito (OFL, voir `site/nunito-LICENCE.txt`).
