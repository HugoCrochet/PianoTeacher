-- Piano Coach — répertoire en parcours et grilles d'accords
-- (docs/adr/0004-parcours-du-repertoire.md).
--   follows_id : pièce qui vient avant (une seule). Terminer celle-ci met la suivante en avant.
--                Clé composite : on ne peut chaîner qu'avec ses propres morceaux.
--   chord_grid : grille d'accords, mesures séparées par « | » (ex. « Ré m | Fa | Sol m | La »).

alter table public.user_repertoire
  add column follows_id uuid,
  add column chord_grid text check (chord_grid is null or char_length(chord_grid) between 1 and 300),
  add constraint user_repertoire_follows_self_check check (follows_id is null or follows_id <> id),
  -- Si la pièce précédente est supprimée, seul le lien disparaît (user_id reste).
  add constraint user_repertoire_follows_fkey
    foreign key (follows_id, user_id) references public.user_repertoire (id, user_id) on delete set null (follows_id);

create index user_repertoire_follows_idx on public.user_repertoire (follows_id, user_id);
