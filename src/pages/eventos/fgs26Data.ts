export interface Fgs26Nominee {
  title: string
  studio: string
  imagen: string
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
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry', imagen: '' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions', imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
      { title: 'Resident Evil Requiem', studio: 'Capcom', imagen: 'https://cdn.akamai.steamstatic.com/steam/apps/3764200/library_hero_2x.jpg' },
    ],
  },
  {
    id: 'direction',
    name: 'Mejor Dirección',
    desc: 'Reconocimiento a la visión creativa y la ejecución detrás de una experiencia inolvidable.',
    nominees: [
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions', imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
      { title: 'Split Fiction', studio: 'Hazelight Studios', imagen: '' },
      { title: 'Hades II', studio: 'Supergiant Games', imagen: '' },
    ],
  },
  {
    id: 'narrative',
    name: 'Mejor Narrativa',
    desc: 'Historias, personajes y guiones que nos mantuvieron al borde del asiento.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Silent Hill f', studio: 'NeoBards Entertainment', imagen: '' },
      { title: 'Kingdom Come: Deliverance II', studio: 'Warhorse Studios', imagen: '' },
      { title: 'Dispatch', studio: 'AdHoc Studio', imagen: '' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
    ],
  },
  {
    id: 'art',
    name: 'Mejor Dirección de Arte',
    desc: 'El apartado visual que definió una identidad estética y un mundo propio.',
    nominees: [
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions', imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry', imagen: '' },
      { title: 'Hades II', studio: 'Supergiant Games', imagen: '' },
      { title: 'Control Resonant', studio: 'Remedy Entertainment', imagen: '' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
    ],
  },
  {
    id: 'music',
    name: 'Mejor Música y Banda Sonora',
    desc: 'Composiciones y temas originales que siguen sonando mucho después de apagar la consola.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Hades II', studio: 'Supergiant Games', imagen: '' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions', imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry', imagen: '' },
      { title: 'Split Fiction', studio: 'Hazelight Studios', imagen: 'https://www.restart.run/_next/image?url=https%3A%2F%2Fcdn.sanity.io%2Fimages%2Fwii1y9hm%2Fproduction%2F2d38cbb44c9b1a4cb583cb81d8fa375823beb030-1920x1080.jpg%3Fw%3D1920%26fm%3Dwebp%26q%3D80%26fit%3Dmax&w=2120&q=90' },
    ],
  },
  {
    id: 'audio',
    name: 'Mejor Diseño de Audio',
    desc: 'Diseño sonoro, mezcla y el poder de escuchar el mundo que te rodea.',
    nominees: [
      { title: 'Silent Hill f', studio: 'NeoBards Entertainment', imagen: '' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
      { title: 'Doom: The Dark Ages', studio: 'id Software', imagen: '' },
      { title: 'Resident Evil Requiem', studio: 'Capcom', imagen: 'https://cdn.akamai.steamstatic.com/steam/apps/3764200/library_hero_2x.jpg' },
      { title: 'Battlefield 6', studio: 'Battlefield Studios', imagen: '' },
    ],
  },
  {
    id: 'performance',
    name: 'Mejor Actuación',
    desc: 'Las actuaciones que dieron vida a personajes memorables y momentos inolvidables.',
    nominees: [
      { title: 'Jennifer English', studio: 'Maelle · Clair Obscur: Expedition 33', imagen: '' },
      { title: 'Ben Starr', studio: 'Verso · Clair Obscur: Expedition 33', imagen: '' },
      { title: 'Norman Reedus', studio: 'Sam Porter Bridges · Death Stranding 2', imagen: '' },
      { title: 'Erika Ishii', studio: 'Atsu · Ghost of Yōtei', imagen: '' },
      { title: 'Troy Baker', studio: 'Higgs · Death Stranding 2', imagen: '' },
      { title: 'Léa Seydoux', studio: 'Fragile · Death Stranding 2', imagen: '' },
    ],
  },
  {
    id: 'indie',
    name: 'Mejor Juego Independiente',
    desc: 'Producciones independientes que compitieron de tú a tú con los grandes.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Hades II', studio: 'Supergiant Games', imagen: '' },
      { title: 'Hollow Knight: Silksong', studio: 'Team Cherry', imagen: '' },
      { title: 'Dispatch', studio: 'AdHoc Studio', imagen: '' },
      { title: 'Blue Prince', studio: 'Dogubomb', imagen: '' },
      { title: 'Ball x Pit', studio: 'Kenny Sun', imagen: '' },
    ],
  },
  {
    id: 'debut',
    name: 'Mejor Debut Independiente',
    desc: 'La mejor primera impresión de un estudio o creador independiente.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Dispatch', studio: 'AdHoc Studio', imagen: '' },
      { title: 'Blue Prince', studio: 'Dogubomb', imagen: '' },
      { title: 'Ball x Pit', studio: 'Kenny Sun', imagen: '' },
      { title: 'Megabonk', studio: 'vedinad', imagen: '' },
      { title: 'Consume Me', studio: 'Jenny Jiao Hsia', imagen: '' },
    ],
  },
  {
    id: 'action',
    name: 'Mejor Juego de Acción',
    desc: 'Reflejos, adrenalina y combate en su máxima expresión.',
    nominees: [
      { title: 'Doom: The Dark Ages', studio: 'id Software', imagen: '' },
      { title: 'Ninja Gaiden 4', studio: 'Team Ninja / PlatinumGames', imagen: '' },
      { title: 'Onimusha: Way of the Sword', studio: 'Capcom', imagen: '' },
      { title: 'Saros', studio: 'Housemarque', imagen: '' },
      { title: "Marvel's Wolverine", studio: 'Insomniac Games', imagen: '' },
      { title: 'Nioh 3', studio: 'Team Ninja', imagen: '' },
    ],
  },
  {
    id: 'adventure',
    name: 'Mejor Acción y Aventura',
    desc: 'Mundos que invitan a explorar, descubrir secretos y perderse en ellos.',
    nominees: [
      { title: 'Grand Theft Auto VI', studio: 'Rockstar Games', imagen: 'https://www.rockstargames.com/VI/_next/static/media/GTAVI_An_Extended_Look_poster.0ijbsha5fo1te.jpg?akim=1&imdensity=1&imwidth=3840' },
      { title: 'Ghost of Yōtei', studio: 'Sucker Punch Productions', imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg' },
      { title: 'Death Stranding 2: On the Beach', studio: 'Kojima Productions', imagen: '' },
      { title: 'Metroid Prime 4: Beyond', studio: 'Retro Studios', imagen: '' },
      { title: 'Control Resonant', studio: 'Remedy Entertainment', imagen: '' },
      { title: 'Split Fiction', studio: 'Hazelight Studios', imagen: '' },
    ],
  },
  {
    id: 'rpg',
    name: 'Mejor Juego de Rol',
    desc: 'Sistemas, decisiones y mundos de rol para perderse durante horas.',
    nominees: [
      { title: 'Clair Obscur: Expedition 33', studio: 'Sandfall Interactive', imagen: '' },
      { title: 'Kingdom Come: Deliverance II', studio: 'Warhorse Studios', imagen: '' },
      { title: 'Monster Hunter Wilds', studio: 'Capcom', imagen: '' },
      { title: 'The Outer Worlds 2', studio: 'Obsidian Entertainment', imagen: '' },
      { title: 'Crimson Desert', studio: 'Pearl Abyss', imagen: '' },
      { title: 'Avowed', studio: 'Obsidian Entertainment', imagen: '' },
    ],
  },
  {
    id: 'multiplayer',
    name: 'Mejor Juego Multijugador',
    desc: 'Las mejores experiencias para jugar acompañado, en equipo o cara a cara.',
    nominees: [
      { title: 'Split Fiction', studio: 'Hazelight Studios', imagen: '' },
      { title: 'Elden Ring Nightreign', studio: 'FromSoftware', imagen: '' },
      { title: 'Arc Raiders', studio: 'Embark Studios', imagen: '' },
      { title: 'Battlefield 6', studio: 'Battlefield Studios', imagen: '' },
      { title: 'Peak', studio: 'Landfall / Aggro Crab', imagen: '' },
      { title: 'Marvel Tōkon: Fighting Souls', studio: 'Arc System Works', imagen: '' },
    ],
  },
  {
    id: 'fighting',
    name: 'Mejor Juego de Lucha',
    desc: 'El arte del uno contra uno, pulido al detalle para la competición.',
    nominees: [
      { title: 'Marvel Tōkon: Fighting Souls', studio: 'Arc System Works', imagen: '' },
      { title: '2XKO', studio: 'Riot Games', imagen: '' },
      { title: 'Fatal Fury: City of the Wolves', studio: 'SNK', imagen: '' },
      { title: 'Street Fighter 6', studio: 'Capcom', imagen: '' },
      { title: 'Tekken 8', studio: 'Bandai Namco', imagen: '' },
    ],
  },
  {
    id: 'strategy',
    name: 'Mejor Simulación y Estrategia',
    desc: 'Planificación, gestión y decisiones que construyen mundos enteros.',
    nominees: [
      { title: "Sid Meier's Civilization VII", studio: 'Firaxis Games', imagen: '' },
      { title: 'Anno 117: Pax Romana', studio: 'Ubisoft Mainz', imagen: '' },
      { title: 'Football Manager 26', studio: 'Sports Interactive', imagen: '' },
      { title: 'Two Point Museum', studio: 'Two Point Studios', imagen: '' },
      { title: 'Tempest Rising', studio: 'Slipgate Ironworks', imagen: '' },
      { title: 'StarRupture', studio: 'Creepy Jar', imagen: '' },
    ],
  },
  {
    id: 'sports',
    name: 'Mejor Deportes y Carreras',
    desc: 'Precisión, velocidad y la emoción de la competición en cada partida.',
    nominees: [
      { title: 'EA Sports FC 26', studio: 'EA Vancouver', imagen: '' },
      { title: 'NBA 2K26', studio: 'Visual Concepts', imagen: '' },
      { title: 'F1 26', studio: 'Codemasters', imagen: '' },
      { title: 'Forza Horizon 6', studio: 'Playground Games', imagen: '' },
      { title: 'Rematch', studio: 'Sloclap', imagen: '' },
      { title: 'skate.', studio: 'Full Circle', imagen: '' },
    ],
  },
  {
    id: 'anticipated',
    name: 'Juego Más Esperado',
    desc: 'Lo que más esperamos ver en los próximos meses.',
    nominees: [
      { title: 'The Witcher IV', studio: 'CD Projekt Red', imagen: '' },
      { title: 'Intergalactic: The Heretic Prophet', studio: 'Naughty Dog', imagen: '' },
      { title: 'Fable', studio: 'Playground Games', imagen: '' },
      { title: 'Kingdom Hearts IV', studio: 'Square Enix', imagen: '' },
      { title: 'Persona 6', studio: 'Atlus', imagen: '' },
      { title: 'Mass Effect 5', studio: 'BioWare', imagen: '' },
    ],
  },
  {
    id: 'esports',
    name: 'Mejor Juego de Esports',
    desc: 'El juego que definió la escena competitiva del año.',
    nominees: [
      { title: 'Counter-Strike 2', studio: 'Valve', imagen: '' },
      { title: 'League of Legends', studio: 'Riot Games', imagen: '' },
      { title: 'VALORANT', studio: 'Riot Games', imagen: '' },
      { title: 'Dota 2', studio: 'Valve', imagen: '' },
      { title: 'Rocket League', studio: 'Psyonix', imagen: '' },
      { title: 'Rainbow Six Siege X', studio: 'Ubisoft', imagen: '' },
    ],
  },
  {
    id: 'ongoing',
    name: 'Mejor Juego en Curso',
    desc: 'Títulos que siguen creciendo, evolucionando y acompañando a su comunidad.',
    nominees: [
      { title: 'Fortnite', studio: 'Epic Games', imagen: '' },
      { title: "No Man's Sky", studio: 'Hello Games', imagen: 'http://cdn.akamai.steamstatic.com/steam/apps/275850/header.jpg?t=1489002819' },
      { title: 'Helldivers 2', studio: 'Arrowhead Game Studios', imagen: '' },
      { title: 'Genshin Impact', studio: 'HoYoverse', imagen: '' },
      { title: 'Sea of Thieves', studio: 'Rare', imagen: '' },
      { title: 'Destiny 2', studio: 'Bungie', imagen: '' },
    ],
  },
]
