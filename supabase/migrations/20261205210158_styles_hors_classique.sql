-- Piano Coach — genres hors classique : films et jeux vidéo, jazz et tango, musique cubaine,
-- pop et variété (docs/adr/0003-genres-hors-classique.md). Le classique reste rangé par époque.
-- « film » garde sa clé : il couvre désormais aussi les musiques de jeux vidéo.

alter table public.user_repertoire drop constraint user_repertoire_style_check;
alter table public.user_repertoire
  add constraint user_repertoire_style_check check (style in ('classical', 'film', 'jazz', 'cuban', 'pop', 'other'));

alter table public.repertoire_catalog drop constraint repertoire_catalog_style_check;
alter table public.repertoire_catalog
  add constraint repertoire_catalog_style_check check (style in ('classical', 'film', 'jazz', 'cuban', 'pop', 'other'));

-- Une époque n'a de sens que pour le classique.
update public.user_repertoire set period = null where style <> 'classical' and period is not null;
