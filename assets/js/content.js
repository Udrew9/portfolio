/* ==========================================================================
   CONTENU DU PORTFOLIO — c'est ici que vous ajoutez vos projets.
   Tous les noms de clients ci-dessous sont fictifs (contenu de démonstration).

   Pour chaque projet :
   - video  : chemin d'un .mp4 court et muet joué au survol (ex. "assets/video/aurora-preview.mp4")
   - poster : image affichée à la place du visuel provisoire (ex. "assets/img/aurora.jpg")
   - embed  : lien YouTube ou Vimeo du film complet, collé tel quel
              (ex. "https://youtu.be/XXXXXXXXXXX" ou "https://www.youtube.com/watch?v=XXXXXXXXXXX")
              Les vidéos YouTube "non répertoriées" fonctionnent très bien.
   Si ces champs sont vides, un visuel CSS provisoire est généré
   (variant : liquid | sphere | rings | strips | grid | type | orbit).
   ========================================================================== */
window.SITE_CONTENT = {
  // l'adresse est assemblée par le script (plus difficile à collecter pour les robots)
  contact: { user: 'alexsebag06', domain: 'gmail.com' },

  // réseaux affichés dans la section contact (un lien vide = réseau masqué)
  socials: [
    { label: 'YouTube', url: '' },     // ex. 'https://www.youtube.com/@votrechaine'
    { label: 'Instagram', url: '' },
    { label: 'LinkedIn', url: '' }
  ],

  showreel: {
    src: '',            // ex. "assets/video/showreel.mp4"
    preview: '',        // ex. "assets/video/showreel-preview.mp4" (boucle muette dans le cadre)
    embed: 'https://www.youtube.com/watch?v=kMao0siYaLc',
    duration: '00:02:22:00'
  },

  filters: [
    { id: 'all', label: 'Tout' },
    { id: 'pub', label: 'Publicité' },
    { id: 'clip', label: 'Clip' },
    { id: 'doc', label: 'Documentaire' },
    { id: 'social', label: 'Réseaux sociaux' }
  ],

  projects: [
    {
      id: 'eric-flag',
      title: 'Eric Flag',
      client: 'Eric Flag — Équipement sportif',
      category: 'pub',
      categoryLabel: 'Branding',
      year: 2026,
      duration: '00:00:45:00',
      role: 'Montage, motion design',
      format: '16:9',
      layout: 'w7',
      ratio: '16 / 10',
      variant: 'strips',
      palette: ['#f2f2f4', '#c9cbd1', '#5e6068'],
      video: '',
      poster: 'https://i.ytimg.com/vi/oFhniF_CpOg/maxresdefault.jpg',
      embed: 'https://youtu.be/oFhniF_CpOg',
      summary: 'Vidéo de présentation d’un équipement sportif pour la marque Eric Flag.',
      body: 'Un film de marque pensé pour mettre le produit en valeur : un rythme calé sur le mouvement, des plans qui détaillent la matière et l’usage, et un habillage sobre au service de l’identité de la marque.',
      credits: [['Client', 'Eric Flag'], ['Montage', 'Alexandre Sebag'], ['Motion design', 'Alexandre Sebag']],
      stills: []
    },
    {
      id: 'hope-is-blue',
      title: 'Hope Is Blue',
      client: 'Karmine Corp — Esport',
      category: 'social',
      categoryLabel: 'Edit',
      year: 2026,
      duration: '00:02:20:00',
      role: 'Montage, motion design',
      format: '16:9',
      layout: 'w5',
      ratio: '4 / 5',
      variant: 'rings',
      palette: ['#9fd8ff', '#3b6cff', '#0b1a4a'],
      video: '',
      poster: 'https://i.ytimg.com/vi/FHg8Ns7jvGk/maxresdefault.jpg',
      embed: 'https://youtu.be/FHg8Ns7jvGk',
      summary: 'Un edit autour de la Karmine Corp, entre ferveur des supporters et tension de la compétition.',
      body: 'Le montage suit l’énergie d’un match : une montée progressive, des coupes calées sur la musique et des respirations avant chaque temps fort. L’habillage reprend le bleu du club pour porter l’émotion jusqu’au dernier plan.',
      credits: [['Sujet', 'Karmine Corp'], ['Montage', 'Alexandre Sebag'], ['Motion design', 'Alexandre Sebag']],
      stills: []
    },
    {
      id: 'introduction-voyage',
      title: 'Introduction voyage',
      client: 'Motion design — Format vertical',
      category: 'social',
      categoryLabel: 'Motion design',
      year: 2026,
      duration: '00:00:13:00',
      role: 'Motion design',
      format: '9:16',
      layout: 'w5',
      ratio: '4 / 5',
      drop: true,
      variant: 'orbit',
      palette: ['#ffd9a8', '#7fd1ff', '#1d4e89'],
      video: '',
      poster: 'https://i.ytimg.com/vi/xc8FHWnhajk/maxresdefault.jpg',
      embed: 'https://youtube.com/shorts/xc8FHWnhajk',
      summary: 'Une introduction animée de 13 secondes pour une vidéo de voyage, pensée pour le format vertical.',
      body: 'Treize secondes pour poser une destination et donner envie de partir : une typographie cinétique, des transitions fluides et un rythme serré, calé pour accrocher dès la première seconde.',
      credits: [['Motion design', 'Alexandre Sebag']],
      stills: []
    },
    {
      id: 'aurora',
      title: 'Aurora',
      client: 'Maison Halo — Parfum',
      category: 'pub',
      categoryLabel: 'Publicité',
      year: 2026,
      duration: '00:00:45:00',
      role: 'Montage, motion, étalonnage',
      format: '16:9 · 9:16 — 4K',
      layout: 'w7',
      ratio: '16 / 10',
      variant: 'liquid',
      palette: ['#a0e0ab', '#ffac2e', '#a52d25'],
      video: '', poster: '', embed: '',
      summary: 'Un film de 45 secondes où le flacon se dissout dans une lumière liquide, entre prise de vue réelle et simulation de fluides.',
      body: 'Le montage suit la respiration du parfum : des plans longs qui s’étirent, puis une accélération au moment où la matière se transforme. Les transitions sont pensées comme des fondus organiques, sans coupe franche, pour garder la sensation de flottement voulue par la marque.',
      credits: [['Réalisation', '—'], ['Production', '—'], ['Montage', 'Alexandre Sebag'], ['Motion & VFX', 'Alexandre Sebag'], ['Étalonnage', 'Alexandre Sebag'], ['Musique', '—']],
      stills: [['sphere', ['#ffac2e', '#a0e0ab', '#a52d25']], ['strips', ['#a0e0ab', '#ffac2e', '#a52d25']], ['liquid', ['#a52d25', '#ffac2e', '#a0e0ab']]]
    },
    {
      id: 'gravite-zero',
      title: 'Gravité zéro',
      client: 'Label Nébuleuse — Clip',
      category: 'clip',
      categoryLabel: 'Clip',
      year: 2025,
      duration: '00:03:42:00',
      role: 'Montage, effets, étalonnage',
      format: '16:9 — 4K',
      layout: 'w5',
      ratio: '4 / 5',
      drop: true,
      variant: 'sphere',
      palette: ['#9fb4ff', '#e7d6ff', '#4b3a8f'],
      video: '', poster: '', embed: '',
      summary: 'Un clip tourné en une nuit, monté comme une chute libre : 412 plans, aucune image fixe.',
      body: 'Le rythme est calé sur la respiration du morceau plutôt que sur le tempo. Les ralentis sont générés en interpolation pour garder une texture onirique, et l’étalonnage glisse du bleu nuit vers un blanc presque argenté au dernier refrain.',
      credits: [['Réalisation', '—'], ['Artiste', '—'], ['Montage', 'Alexandre Sebag'], ['Étalonnage', 'Alexandre Sebag']],
      stills: [['orbit', ['#9fb4ff', '#e7d6ff', '#4b3a8f']], ['rings', ['#e7d6ff', '#9fb4ff', '#4b3a8f']], ['grid', ['#4b3a8f', '#9fb4ff', '#e7d6ff']]]
    },
    {
      id: 'signal',
      title: 'Signal',
      client: 'Kinetik — Sport',
      category: 'social',
      categoryLabel: 'Réseaux sociaux',
      year: 2025,
      duration: '00:00:30:00',
      role: 'Direction motion, animation 3D',
      format: '9:16 · 1:1 · 16:9',
      layout: 'w7',
      ratio: '16 / 10',
      variant: 'grid',
      palette: ['#d7f5ff', '#7fd1ff', '#1d4e89'],
      video: '', poster: '', embed: '',
      summary: 'Campagne sociale pour le lancement d’une chaussure de course : un sol infini, une vitesse pure.',
      body: 'Toute la campagne repose sur une seule scène 3D déclinée en 14 formats. Le motion design reprend les codes d’une télémétrie de course : vitesse, cadence, données qui défilent au rythme du pas.',
      credits: [['Agence', '—'], ['Direction artistique', '—'], ['Motion 3D', 'Alexandre Sebag'], ['Sound design', 'Alexandre Sebag']],
      stills: [['grid', ['#7fd1ff', '#d7f5ff', '#1d4e89']], ['type', ['#d7f5ff', '#7fd1ff', '#1d4e89'], 'S'], ['strips', ['#1d4e89', '#7fd1ff', '#d7f5ff']]]
    },
    {
      id: 'les-veilleurs',
      title: 'Les Veilleurs',
      client: 'Polaris Films — Documentaire',
      category: 'doc',
      categoryLabel: 'Documentaire',
      year: 2024,
      duration: '00:52:00:00',
      role: 'Montage, habillage',
      format: '16:9 — 2K',
      layout: 'w8',
      ratio: '16 / 10',
      variant: 'orbit',
      palette: ['#ffd9a8', '#ff9f5a', '#6b2a1f'],
      video: '', poster: '', embed: '',
      summary: '52 minutes auprès des astronomes amateurs qui observent le ciel depuis les toits des villes.',
      body: '180 heures de rushes pour un film de 52 minutes. Le montage alterne entretiens, time-lapses et archives, avec un habillage minimal inspiré des cartes célestes. Sélection en festival.',
      credits: [['Réalisation', '—'], ['Production', '—'], ['Montage', 'Alexandre Sebag'], ['Habillage', 'Alexandre Sebag'], ['Mixage', '—']],
      stills: [['orbit', ['#ffd9a8', '#ff9f5a', '#6b2a1f']], ['sphere', ['#ff9f5a', '#ffd9a8', '#6b2a1f']], ['rings', ['#6b2a1f', '#ff9f5a', '#ffd9a8']]]
    },
    {
      id: 'chrome-season',
      title: 'Chrome Season',
      client: 'Atelier Verne — Mode',
      category: 'pub',
      categoryLabel: 'Publicité',
      year: 2024,
      duration: '00:01:00:00',
      role: 'Montage, motion, étalonnage',
      format: '16:9 · 4:5',
      layout: 'w4',
      ratio: '4 / 5',
      variant: 'strips',
      palette: ['#f2f2f4', '#c9cbd1', '#5e6068'],
      video: '', poster: '', embed: '',
      summary: 'Film de collection en studio : du métal, de la lumière et des silhouettes qui se reflètent à l’infini.',
      body: 'Le montage joue sur les reflets : chaque coupe se cache dans une surface miroir. Un travail d’étalonnage très contrasté, presque monochrome, pour laisser les matières parler.',
      credits: [['Réalisation', '—'], ['Stylisme', '—'], ['Montage', 'Alexandre Sebag'], ['Étalonnage', 'Alexandre Sebag']],
      stills: [['strips', ['#f2f2f4', '#c9cbd1', '#5e6068']], ['sphere', ['#c9cbd1', '#f2f2f4', '#5e6068']], ['liquid', ['#9a9da5', '#f2f2f4', '#2b2c31']]]
    },
    {
      id: 'lumen',
      title: 'Lumen 24',
      client: 'Festival Lumen — Réseaux sociaux',
      category: 'social',
      categoryLabel: 'Réseaux sociaux',
      year: 2023,
      duration: '00:00:20:00',
      role: 'Teasers verticaux, motion design',
      format: '9:16 · 1:1 · 4:5',
      layout: 'w12',
      ratio: '21 / 9',
      variant: 'type',
      glyph: 'L',
      palette: ['#ffe08a', '#ff7a59', '#5a1e3c'],
      video: '', poster: '', embed: '',
      summary: 'Série de teasers verticaux et d’animations typographiques pour la communication d’un festival de courts-métrages.',
      body: 'Douze formats courts pensés pour le scroll : une accroche dans la première seconde, un rythme calé sur le son, une typographie cinétique déclinée en 9:16, 1:1 et 4:5.',
      credits: [['Direction artistique', 'Alexandre Sebag'], ['Motion design', 'Alexandre Sebag'], ['Musique', '—']],
      stills: [['type', ['#ffe08a', '#ff7a59', '#5a1e3c'], 'L'], ['rings', ['#ff7a59', '#ffe08a', '#5a1e3c']], ['grid', ['#5a1e3c', '#ff7a59', '#ffe08a']]]
    }
  ],

  archive: [
    { year: 2026, title: 'Nuit Blanche', client: 'Studio Atlas', type: 'Clip', variant: 'liquid', palette: ['#c7b8ff', '#ff9fd1', '#3d2a7a'] },
    { year: 2025, title: 'Orbe', client: 'Orbe Records', type: 'Motion design', variant: 'rings', palette: ['#a0e0ab', '#ffac2e', '#a52d25'] },
    { year: 2025, title: 'Silence radio', client: 'Polaris Films', type: 'Documentaire', variant: 'orbit', palette: ['#9fd8ff', '#e3f4ff', '#1f3b63'] },
    { year: 2024, title: 'Hélios', client: 'Maison Halo', type: 'Publicité', variant: 'sphere', palette: ['#ffd27a', '#ff8a4c', '#6b2a1f'] },
    { year: 2024, title: 'Pulsar', client: 'Kinetik', type: 'Motion design', variant: 'grid', palette: ['#b8fff0', '#5fd4c4', '#1b4d4a'] },
    { year: 2023, title: 'Mirage', client: 'Atelier Verne', type: 'Publicité', variant: 'strips', palette: ['#f2f2f4', '#c9cbd1', '#5e6068'] },
    { year: 2023, title: 'Apogée', client: 'Label Nébuleuse', type: 'Clip', variant: 'type', glyph: 'A', palette: ['#ffc2a8', '#ff6f61', '#4a1d2f'] },
    { year: 2022, title: 'Première lumière', client: 'Court-métrage', type: 'Montage', variant: 'liquid', palette: ['#e8e9ec', '#9a9da5', '#2b2c31'] }
  ]
};
