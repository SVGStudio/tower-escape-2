# Tower Escape 2

Site officiel de Tower Escape 2, avec le jeu jouable dans le navigateur.

- `index.html` et `site/` : le site (HTML, CSS et JavaScript simples, rien à compiler).
- `jeu/` : l'export HTML5 de GDevelop, copié tel quel.

## Mettre à jour le jeu
1. Dans GDevelop : Fichier > Exporter > HTML5 (dossier local).
2. Remplacer tout le contenu de `jeu/` par le nouvel export.

La sauvegarde reste dans le navigateur du joueur (clé `TourInfinie`). Garder la même adresse de site pour que les joueurs ne perdent pas leur progression.

## Tester sur son ordinateur
Dans ce dossier, lancer `python -m http.server`, puis ouvrir http://localhost:8000. Ouvrir `index.html` par un double-clic ne suffit pas : le navigateur bloque alors les fichiers du jeu.

## Mise en ligne
GitHub Pages, depuis la branche `main`, dossier `/ (root)` : https://svgstudio.github.io/tower-escape-2/

## Crédits
- Moteur : GDevelop (MIT).
- Sons et musiques : Kenney, Swiss Arcade, FreePD (CC0).
- Polices : Bubble Round (CC0), Nunito (OFL, voir `site/nunito-LICENCE.txt`).
