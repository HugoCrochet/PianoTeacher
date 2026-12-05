# ADR 0003 — Genres hors classique

Date : 2026-12-05 · Statut : accepté · Complète l'[ADR 0002](0002-recherche-oeuvres-open-opus.md) (point 4)

## Contexte

Le répertoire n'offrait que six genres : quatre époques pour le classique, « Musique de film » et « Autre ». En important la liste de pièces de l'utilisateur (jeux vidéo, tango, montuno cubain, pop…), seize pièces tombaient dans « Autre », ce qui rendait le filtre inutile pour ces morceaux.

## Décision

1. **Deux axes, un seul genre affiché.** Le classique reste rangé par époque (`style = classical` + `period`) : c'est l'essentiel du répertoire et l'époque y dit quelque chose du style de jeu. Le reste est rangé par style, sans époque.
2. **Styles hors classique** (`style`) : `film` « Films et jeux vidéo » (la clé existante est conservée, elle couvre désormais aussi les jeux vidéo), `jazz` « Jazz et tango », `cuban` « Musique cubaine », `pop` « Pop et variété », `other` « Autre ».
3. Regroupements volontairement larges, pour éviter les genres à une seule pièce : jeux vidéo avec films (musique à l'image, souvent en arrangement), tango avec jazz (grilles, rubato, arrangements), variété avec pop. La musique cubaine reste à part : elle se travaille surtout en patterns (montuno) sur grille.
4. Les pièces cubaines écrites pour le piano (Lecuona) vont en « Musique cubaine » plutôt qu'en classique.
5. Le menu « Genre » du formulaire est groupé : « Classique, par époque » puis « Autres styles ».

## Conséquences

- Migration `styles_hors_classique` : contrainte `style` élargie sur `user_repertoire` et `repertoire_catalog` ; aucune donnée existante ne change de genre.
- Ajouter un style plus tard = une valeur dans `STYLES` (`features/repertoire/domain/catalog-search.ts`) + une migration de la contrainte.
