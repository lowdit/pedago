# Changelog — pedago

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions
SemVer. Chaque entrée dit **quoi · où · migrer**. « Non publié » = ce que
reçoivent les sites qui suivent `main`. Politique :
`lowtech-dev-method/docs/TAGS-MODULES-HUGO.md`.

## Non publié

### Cassé

- **pedago importe lui-même sligo et le kit** (`hugo.toml`,
  `module.imports`) : un site ne déclare que pedago.
  Où : un site avec `theme = ["github.com/lowdit/pedago", "github.com/lowdit/sligo", "github.com/lowdit/lowdit-kit"]`.
  Migrer : `theme = "github.com/lowdit/pedago"` (l'ancienne liste marche
  encore, elle est redondante).
- **`pedago.css` déclarée** (`data/lowdit/modules/pedago.yaml`, `feuilles` :
  pages `type: pedago` et accueil), chargée par le kit dans la feuille de
  page ; partial `pedago/css.html` supprimé.
  Où : un gabarit de site qui appelait `partial "pedago/css.html"`.
  Migrer : retirer l'appel ; un gabarit propre déclare la feuille par
  `lowdit: { feuilles: [pedago] }` ou un `type: pedago`.

### Corrigé

- **`pedago.css` : bloc orphelin retiré** (déclarations sans sélecteur et
  `}` de trop, depuis le premier instantané). Hors couche, il faisait
  ignorer la règle suivante, `.pedago-step-counter`, qui s'applique
  désormais (« Étape n sur N » plus petit, atténué, gras) ; dans une
  couche CSS, ce `}` fermait la couche et sortait la fin du fichier de la
  cascade.

- **Plus de copies de la marque dans pedago** (jetons, base, composants, vues,
  partials de coque) : elles sont servies par `lowdit-kit`.
  Où : un site qui charge pedago **sans** `lowdit-kit` ni minigo.
  Migrer : `theme = "github.com/lowdit/pedago"` (pedago importe le kit,
  ci-dessus).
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
