# Pedago

Module Hugo (moteur) pour un **parcours e-learning défilant** : menu de progression à gauche, chapitres, questions corrigées (QCM), validation de page et récapitulatif imprimable. Empilé sur [minigo](../minigo) (coque Lowdit).

## Empilement

```toml
# exampleSite/config/_default/hugo.toml
theme = ["pedago", "minigo"]
```

## Contenu

Structure type d'un parcours :

```
content/parcours/_index.md                # accueil (cascade type: pedago)
content/parcours/module-1/_index.md       # module
content/parcours/module-1/chapitre-1.md    # chapitre
```

L'accueil déclare `type: "pedago"` et `cascade: type: "pedago"` pour que tous les descendants héritent du layout.

## Front matter

- `quizRequired: true` (chapitre) — la validation exige que les QCM soient réussis.
- `duration` (accueil) — durée indicative affichée.

## Shortcodes

- `{{</* qcm question="…" answer=2 explication="…" */>}}…{{</* /qcm */>}}` — question à choix unique.
- `{{</* retenir */>}}…{{</* /retenir */>}}` — encadré « À retenir ».
- `{{</* note */>}}…{{</* /note */>}}` — note complémentaire.
- `{{</* scrolly title="…" summary="…" */>}}` + `{{</* scrolly-step title="…" viz="1" */>}}…{{</* /scrolly-step */>}}` — séquence **scroll-driven** (figure sticky + panneaux). Voir `exampleSite/content/parcours/mooc-demo/`.

### Scrolly (pilote MOOC statique)

Inspiré des parcours type [Académie NR](https://www.academie-nr.org/) (contenus Rise hébergés en statique), sans cloner Articulate :

- **Figure** : SVG intégré (`layouts/_partials/pedago/scrolly-figure.html`), surlignage d’étape via `data-active-viz` et `IntersectionObserver`.
- **Repli** : tout le texte est dans le flux ; sans JS ou avec `prefers-reduced-motion`, les étapes s’enchaînent sans animation ; la figure reste visible en tête sur mobile.
- **Limites** : pas d’éditeur bloc, pas de SCORM, pas de vidéo générée ; vidéo = fichier statique + transcription comme ailleurs dans Hugo.

## Paramètres

```toml
[params.pedago]
  section = "parcours"   # slug racine du parcours
  store   = "mon-site"   # clé de stockage local (optionnel, défaut: hôte)
```

## Progression

La progression est stockée dans `localStorage` (aucune donnée envoyée). Sans JavaScript, le parcours reste lisible ; la correction et la validation sont des améliorations progressives.

## Limites connues

- Pas de suivi côté serveur ni de compte utilisateur.
- Les QCM sont corrigés côté client (la réponse attendue est présente dans le markup).
- Non testé avec lecteur d'écran ni AT ; clavier + structure sémantique vérifiés manuellement.
- Impression via `window.print()` (PDF selon le navigateur).
