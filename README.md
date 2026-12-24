# Tower Escape 2

Site officiel de Tower Escape 2, avec le jeu jouable dans le navigateur.

- `index.html` et `site/` : le site (HTML, CSS et JavaScript simples, rien à compiler).
- `jeu/` : l'export HTML5 de GDevelop, copié tel quel.

## Mettre à jour le jeu
1. Dans GDevelop : Fichier > Exporter > HTML5 (dossier local).
2. Remplacer tout le contenu de `jeu/` par le nouvel export.

La sauvegarde reste dans le navigateur du joueur (clé `TourInfinie`). Garder la même adresse de site pour que les joueurs ne perdent pas leur progression.

## Comptes joueurs
Les joueurs peuvent se connecter avec Google pour retrouver leur progression sur tous leurs appareils. Le jeu marche aussi sans compte.

- `site/compte.js` gère la connexion et recopie la sauvegarde du jeu dans Supabase. Rien n'est ajouté dans `jeu/`.
- Projet Supabase : `SVG-Studios---Site`, table `sauvegardes_jeux`. Chaque joueur ne voit que sa ligne.
- La clé écrite dans `site/compte.js` est publique. Ne jamais mettre dans ce dépôt le secret Google ni la clé `service_role`.
- Si l'adresse du site change, l'ajouter dans Supabase : Authentication > URL Configuration > Redirect URLs.
- Si deux appareils ont joué chacun de leur côté, la progression la plus avancée est gardée, avec le meilleur record.

## Tester sur son ordinateur
Dans ce dossier, lancer `python -m http.server`, puis ouvrir http://localhost:8000. Ouvrir `index.html` par un double-clic ne suffit pas : le navigateur bloque alors les fichiers du jeu.

## Mise en ligne
GitHub Pages, depuis la branche `main`, dossier `/ (root)` : https://svgstudio.github.io/tower-escape-2/

## Crédits
- Moteur : GDevelop (MIT).
- Sons et musiques : Kenney, Swiss Arcade, FreePD (CC0).
- Connexion : supabase-js (MIT, voir `site/supabase-LICENCE.txt`).
- Polices : Bubble Round (CC0), Nunito (OFL, voir `site/nunito-LICENCE.txt`).
