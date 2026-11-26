# Portfolio — « Le mouvement, en apesanteur »

Site vitrine pour monteur vidéo & motion designer. HTML/CSS/JS sans dépendance ni étape de build : il suffit de l'héberger tel quel (Netlify, Vercel, GitHub Pages, OVH…).

## Lancer en local

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Puis ouvrir http://localhost:5173/ — un serveur local est nécessaire pour le WebGL et le chargement des scripts.

## Personnaliser

| Quoi | Où |
|---|---|
| Nom, titre de page, e-mail, réseaux sociaux | `index.html` — rechercher `Alexandre Sebag` ; e-mail dans `assets/js/content.js` → `contact` |
| Projets (grille + études de cas) | `assets/js/content.js` → `projects` |
| Archives (liste index) | `assets/js/content.js` → `archive` |
| Showreel | `assets/js/content.js` → `showreel` (`src`, `preview` ou `embed` Vimeo/YouTube) |
| Textes (manifeste, bio, chiffres, process) | `index.html` |
| Couleurs, typographies, rayons, easing | `assets/css/tokens.css` |

### Ajouter un vrai projet

```js
{
  id: 'mon-projet',
  title: 'Mon projet',
  client: 'Client — Secteur',
  category: 'pub',              // pub | clip | doc | social (voir filters)
  categoryLabel: 'Publicité',
  year: 2026,
  duration: '00:01:00:00',
  role: 'Montage, motion',
  format: '16:9 — 4K',
  layout: 'w7',                 // largeur sur 12 colonnes : w4 | w5 | w6 | w7 | w8 | w12
  ratio: '16 / 10',
  poster: 'assets/img/mon-projet.jpg',             // image de couverture
  video: 'assets/video/mon-projet-preview.mp4',    // boucle muette (5–10 s) jouée au survol
  embed: 'https://youtu.be/XXXXXXXXXXX',          // film complet : lien YouTube (ou Vimeo) collé tel quel
  summary: '…', body: '…',
  credits: [['Réalisation', '…']],
  stills: [['sphere', ['#fff', '#aaa', '#333']]]
}
```

Sans `poster` ni `video`, un visuel CSS provisoire est généré (`variant` : `liquid`, `sphere`, `rings`, `strips`, `grid`, `type`, `orbit`).

**Conseils vidéo** : aperçus de survol en MP4 H.264, 720p, sans piste audio, moins de 2–3 Mo ; showreel complet hébergé sur Vimeo/YouTube (`embed`) pour le streaming adaptatif.

## Structure

```
index.html
assets/css/  tokens · base · layout · sections · media · overlays · motion
assets/js/   content · utils · scroll · cursor · stars · hero-gl · work · player · sections · main
serve.ps1    serveur local
```

## Accessibilité & performance

- `prefers-reduced-motion` respecté (animations coupées, rendu WebGL statique)
- navigation clavier, focus visibles, dialogues avec piège de focus et `Esc`
- WebGL en résolution adaptative, mis en pause hors écran ; repli CSS si indisponible
- curseur personnalisé et défilement inertiel uniquement sur souris
