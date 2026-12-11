export interface Fgs26Nominee {
  title: string
  studio: string
}

export interface Fgs26Category {
  id: string
  name: string
  desc: string
  nominees: Fgs26Nominee[]
}

export const FGS26 = {
  name: 'Forger Game Show 26',
  edition: 2026,
  subtitle: 'Nominaciones',
  storageKey: 'fgs26_nominations_ballots_v1',
  organizerPassword: 'forger26',
}

export const FGS26_CATEGORIES: Fgs26Category[] = [
  {
    id: 'goty',
    name: 'Juego del Año',
    desc: 'El galardón máximo de la noche. Solo uno puede llevarse el título más codiciado.',
    nominees: [
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions' },
      { title: 'Resident Evil Requiem', studio: 'Capcom' },
    ],
  },
  {
    id: 'direction',
    name: 'Mejor Dirección',
    desc: 'Reconocimiento a la visión creativa y la ejecución detrás de una experiencia inolvidable.',
    nominees: [
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions' },
      { title: 'Split Fiction', studio: 'Hazelight Studios' },
      { title: 'Hades II', studio: 'Supergiant Games' },
    ],
  },
  {
    id: 'narrative',
    name: 'Mejor Narrativa',
    desc: 'Historias, personajes y guiones que nos mantuvieron al borde del asiento.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Silent Hill f', studio: 'NeoBards Entertainment' },
      { title: 'Kingdom Come: Deliverance II', studio: 'Warhorse Studios' },
      { title: 'Dispatch', studio: 'AdHoc Studio' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
    ],
  },
  {
    id: 'art',
    name: 'Mejor Dirección de Arte',
    desc: 'El apartado visual que definió una identidad estética y un mundo propio.',
    nominees: [
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry' },
      { title: 'Hades II', studio: 'Supergiant Games' },
      { title: 'Control Resonant', studio: 'Remedy Entertainment' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
    ],
  },
  {
    id: 'music',
    name: 'Mejor Música y Banda Sonora',
    desc: 'Composiciones y temas originales que siguen sonando mucho después de apagar la consola.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Hades II', studio: 'Supergiant Games' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry' },
      { title: 'Split Fiction', studio: 'Hazelight Studios' },
    ],
  },
  {
    id: 'audio',
    name: 'Mejor Diseño de Audio',
    desc: 'Diseño sonoro, mezcla y el poder de escuchar el mundo que te rodea.',
    nominees: [
      { title: 'Silent Hill f', studio: 'NeoBards Entertainment' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
      { title: 'Doom: The Dark Ages', studio: 'id Software' },
      { title: 'Resident Evil Requiem', studio: 'Capcom' },
      { title: 'Battlefield 6', studio: 'Battlefield Studios' },
    ],
  },
  {
    id: 'performance',
    name: 'Mejor Actuación',
    desc: 'Las actuaciones que dieron vida a personajes memorables y momentos inolvidables.',
    nominees: [
      { title: 'Jennifer English', studio: 'Maelle · Clair Obscur: Expedition 33' },
      { title: 'Ben Starr', studio: 'Verso · Clair Obscur: Expedition 33' },
      { title: 'Norman Reedus', studio: 'Sam Porter Bridges · Death Stranding 2' },
      { title: 'Erika Ishii', studio: 'Atsu · Ghost of Yōtei' },
      { title: 'Troy Baker', studio: 'Higgs · Death Stranding 2' },
      { title: 'Léa Seydoux', studio: 'Fragile · Death Stranding 2' },
    ],
  },
  {
    id: 'indie',
    name: 'Mejor Juego Independiente',
    desc: 'Producciones independientes que compitieron de tú a tú con los grandes.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Hades II', studio: 'Supergiant Games' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry' },
      { title: 'Dispatch', studio: 'AdHoc Studio' },
      { title: 'Blue Prince', studio: 'Dogubomb' },
      { title: 'Ball x Pit', studio: 'Kenny Sun' },
    ],
  },
  {
    id: 'debut',
    name: 'Mejor Debut Independiente',
    desc: 'La mejor primera impresión de un estudio o creador independiente.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Dispatch', studio: 'AdHoc Studio' },
      { title: 'Blue Prince', studio: 'Dogubomb' },
      { title: 'Ball x Pit', studio: 'Kenny Sun' },
      { title: 'Megabonk', studio: 'vedinad' },
      { title: 'Consume Me', studio: 'Jenny Jiao Hsia' },
    ],
  },
  {
    id: 'action',
    name: 'Mejor Juego de Acción',
    desc: 'Reflejos, adrenalina y combate en su máxima expresión.',
    nominees: [
      { title: 'Doom: The Dark Ages', studio: 'id Software' },
      { title: 'Ninja Gaiden 4', studio: 'Team Ninja / PlatinumGames' },
      { title: 'Onimusha: Way of the Sword', studio: 'Capcom' },
      { title: 'Saros', studio: 'Housemarque' },
      { title: "Marvel's Wolverine", studio: 'Insomniac Games' },
      { title: 'Nioh 3', studio: 'Team Ninja' },
    ],
  },
  {
    id: 'adventure',
    name: 'Mejor Acción y Aventura',
    desc: 'Mundos que invitan a explorar, descubrir secretos y perderse en ellos.',
    nominees: [
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions' },
      { title: 'Metroid Prime 4: Beyond', studio: 'Retro Studios' },
      { title: 'Control Resonant', studio: 'Remedy Entertainment' },
      { title: 'Split Fiction', studio: 'Hazelight Studios' },
    ],
  },
  {
    id: 'rpg',
    name: 'Mejor Juego de Rol',
    desc: 'Sistemas, decisiones y mundos de rol para perderse durante horas.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive' },
      { title: 'Kingdom Come: Deliverance II', studio: 'Warhorse Studios' },
      { title: 'Monster Hunter Wilds', studio: 'Capcom' },
      { title: 'The Outer Worlds 2', studio: 'Obsidian Entertainment' },
      { title: 'Crimson Desert', studio: 'Pearl Abyss' },
      { title: 'Avowed', studio: 'Obsidian Entertainment' },
    ],
  },
  {
    id: 'multiplayer',
    name: 'Mejor Juego Multijugador',
    desc: 'Las mejores experiencias para jugar acompañado, en equipo o cara a cara.',
    nominees: [
      { title: 'Split Fiction', studio: 'Hazelight Studios' },
      { title: 'Elden Ring Nightreign', studio: 'FromSoftware' },
      { title: 'Arc Raiders', studio: 'Embark Studios' },
      { title: 'Battlefield 6', studio: 'Battlefield Studios' },
      { title: 'Peak', studio: 'Landfall / Aggro Crab' },
      { title: 'Marvel Tōkon: Fighting Souls', studio: 'Arc System Works' },
    ],
  },
  {
    id: 'fighting',
    name: 'Mejor Juego de Lucha',
    desc: 'El arte del uno contra uno, pulido al detalle para la competición.',
    nominees: [
      { title: 'Marvel Tōkon: Fighting Souls', studio: 'Arc System Works' },
      { title: '2XKO', studio: 'Riot Games' },
      { title: 'Fatal Fury: City of the Wolves', studio: 'SNK' },
      { title: 'Virtua Fighter 6', studio: 'Sega' },
      { title: 'Street Fighter 6', studio: 'Capcom' },
      { title: 'Tekken 8', studio: 'Bandai Namco' },
    ],
  },
  {
    id: 'strategy',
    name: 'Mejor Simulación y Estrategia',
    desc: 'Planificación, gestión y decisiones que construyen mundos enteros.',
    nominees: [
      { title: "Sid Meier's Civilization VII", studio: 'Firaxis Games' },
      { title: 'Anno 117: Pax Romana', studio: 'Ubisoft Mainz' },
      { title: 'Football Manager 26', studio: 'Sports Interactive' },
      { title: 'Two Point Museum', studio: 'Two Point Studios' },
      { title: 'Tempest Rising', studio: 'Slipgate Ironworks' },
      { title: 'StarRupture', studio: 'Creepy Jar' },
    ],
  },
  {
    id: 'sports',
    name: 'Mejor Deportes y Carreras',
    desc: 'Precisión, velocidad y la emoción de la competición en cada partida.',
    nominees: [
      { title: 'EA Sports FC 26', studio: 'EA Vancouver' },
      { title: 'NBA 2K26', studio: 'Visual Concepts' },
      { title: 'F1 26', studio: 'Codemasters' },
      { title: 'Forza Horizon 6', studio: 'Playground Games' },
      { title: 'Rematch', studio: 'Sloclap' },
      { title: 'skate.', studio: 'Full Circle' },
    ],
  },
  {
    id: 'anticipated',
    name: 'Juego Más Esperado',
    desc: 'Lo que más esperamos ver en los próximos meses.',
    nominees: [
      { title: 'The Witcher IV', studio: 'CD Projekt Red' },
      { title: 'Intergalactic: The Heretic Prophet', studio: 'Naughty Dog' },
      { title: 'Fable', studio: 'Playground Games' },
      { title: 'Kingdom Hearts IV', studio: 'Square Enix' },
      { title: 'Persona 6', studio: 'Atlus' },
      { title: 'Mass Effect 5', studio: 'BioWare' },
    ],
  },
  {
    id: 'esports',
    name: 'Mejor Juego de Esports',
    desc: 'El juego que definió la escena competitiva del año.',
    nominees: [
      { title: 'Counter-Strike 2', studio: 'Valve' },
      { title: 'League of Legends', studio: 'Riot Games' },
      { title: 'VALORANT', studio: 'Riot Games' },
      { title: 'Dota 2', studio: 'Valve' },
      { title: 'Rocket League', studio: 'Psyonix' },
      { title: 'Rainbow Six Siege X', studio: 'Ubisoft' },
    ],
  },
  {
    id: 'ongoing',
    name: 'Mejor Juego en Curso',
    desc: 'Títulos que siguen creciendo, evolucionando y acompañando a su comunidad.',
    nominees: [
      { title: 'Fortnite', studio: 'Epic Games' },
      { title: "No Man's Sky", studio: 'Hello Games' },
      { title: 'Helldivers 2', studio: 'Arrowhead Game Studios' },
      { title: 'Genshin Impact', studio: 'HoYoverse' },
      { title: 'Sea of Thieves', studio: 'Rare' },
      { title: 'Destiny 2', studio: 'Bungie' },
    ],
  },
]
