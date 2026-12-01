# Changelog — pedago

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions
SemVer. Chaque entrée dit **quoi · où · migrer**. « Non publié » = ce que
reçoivent les sites qui suivent `main`. Politique :
`lowtech-dev-method/docs/TAGS-MODULES-HUGO.md`.

## Non publié

### Cassé

- **Plus de copies de la marque dans pedago** (jetons, base, composants, vues,
  partials de coque) : elles sont servies par `lowdit-kit`.
  Où : un site qui charge pedago **sans** `lowdit-kit` ni minigo.
  Migrer : ajouter le kit en dernier dans la liste des thèmes,
  `theme = ["github.com/lowdit/pedago", "github.com/lowdit/sligo", "github.com/lowdit/lowdit-kit"]`
  (ou garder minigo, qui l'apporte).
- **Classes `minigo-*` renommées `lowdit-*`** dans les gabarits (4 classes,
  correspondance 1:1).
  Où : CSS ou JS d'un site qui cible `.minigo-*`. Pas d'erreur au build : le
  style ne s'applique plus.
  Migrer : remplacer `minigo-` par `lowdit-` dans les sélecteurs du site.

### Ajouté

- **Inscription par données** : `data/lowdit/modules/pedago.yaml` (régions
  remplies, modèle servi et sa feuille), lu par le kit (`lowdit/modules`) ;
  remplace la table `[params.lowdit.models.*]` de la config du module
  (`home`, `sheet`). Un site garde la main par `[params.lowdit.models.<m>]`.
  Rien à migrer côté site.

- **Modèle `parcours` déclaré par pedago** (`hugo.toml`,
  `[params.lowdit.models.parcours]`, sans feuille de modèle : les styles sont
  dans `pedago.css`). Le `<body>` ne porte plus `lowdit--model-parcours`, que
  rien ne lisait.
- `exampleSite` fonctionne sans minigo : `theme = ["github.com/lowdit/pedago", "github.com/lowdit/sligo", "github.com/lowdit/lowdit-kit"]`.


### Corrigé

- `pedago.css` lit les rôles du kit (`--lowdit-color-*`) au lieu de la palette
  Lowdit : une marque déclinée s'y applique. Même rendu pour Lowdit.
- `exampleSite` : `view = "none"`. Le modèle `publisher` appartient à repogo,
  que pedago n'importe pas ; il ne s'appliquait que par accident.
