# ADR 0004 — Parcours du répertoire et grilles d'accords

Date : 2026-12-06 · Statut : accepté

## Contexte

Le répertoire compte près de 100 pièces, presque toutes « À découvrir » : la liste devient un catalogue où l'on hésite. L'utilisateur veut savoir quelle pièce aborder ensuite et pourquoi. Par ailleurs, les morceaux cubains, de jazz et de tango se travaillent à partir d'une grille d'accords plutôt que d'une partition.

## Décision

1. **Enchaînements** : chaque morceau peut « venir après » un seul autre (`user_repertoire.follows_id`). Une seule pièce précédente garde le modèle simple et l'explication courte. Clé composite `(follows_id, user_id)` : on ne chaîne qu'avec ses propres morceaux ; suppression de la pièce précédente → le lien seul disparaît. Les boucles sont refusées côté serveur.
2. **Prochaine pièce conseillée** : fonction pure `suggestNext` (`features/repertoire/domain/path.ts`), déterministe et sans IA, mêmes principes que le planner. Règles dans [PRODUCT.md](../PRODUCT.md) (Répertoire).
3. **Grilles** : texte libre `user_repertoire.chord_grid`, une mesure entre chaque « | » ; pas d'analyse harmonique ni de transposition à ce stade. La méthode de travail dépend du genre : montuno (cubain), accompagnement (jazz et tango), jeu de la grille (autres).
4. Les grilles et consignes sont des faits harmoniques et des textes originaux : aucune partition protégée n'est copiée.

## Conséquences

- Migration `parcours_et_grilles` ; RLS inchangée (colonnes ajoutées à une table déjà protégée).
- Plus tard, si utile : transposition des grilles dans les tonalités du parcours, plusieurs pièces précédentes.
