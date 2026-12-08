# État du projet — Pedago

Dernière vérification : **2026-12-08** (revue d'alignement ; `./test-all.sh` du 2026-12-07 15:44, 46 verts / 4 rouges ; faits Git relevés le 2026-12-08). Décisions : `../lowtech-dev-method/DECISIONS.md` (D13 : registre unique). Cap : `../lowtech-dev-method/plans/drafts/P-cap-decembre-2026.md`.

Rôle : couche 5 : module de cours et parcours.

## Faits vérifiés

- Branche `master`, dernier commit `671b4ab` (2026-12-03), à jour avec le distant, arbre propre.
- Tag `pre-nettoyage` seulement. `data/lowdit/modules/pedago.yaml` présent. `README.md` du 2026-11-09 (non relu au 2026-12-08). Pas de `contract/api.json`.

## Contrôles exécutés (2026-12-07, `./test-all.sh`)

- Verts : build `exampleSite` développement et production.
- Budget CSS : 149 Ko pour un plafond de 163 (présentations sligo). Frontières : 0.
- **Rouge** : banc de cascade : 3 écarts sur 19 pages pour une base de 1 ; cause non établie.

## Non exécuté ou non vérifié

- `./test-all.sh --render` (ui-check, rendu servi) ; lecteur d'écran et utilisateurs ; CI distante (GitHub Actions).
- Cause des 2 écarts nouveaux du banc.

## Écarts connus

- Banc : écarts au-dessus de la base `banc-base.json`.

## Prochaine étape (cap)

R2 : expliquer les écarts du banc avant de toucher à la cascade ; cours : rendu après R4 et R7.
