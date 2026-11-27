// Todos los textos de la interfaz en un solo sitio (DESIGN §6.6).
// Tono: cercano y con humor, como Jokki en sus streams. Nada corporativo.
// Lo marcado como PENDIENTE es relleno hasta que llegue CONTENT.md.

export const copy = {
  boot: {
    warningTitle: '⚠ AVISO',
    warning:
      'Este disco puede provocar ganas incontrolables de comprar un billete a Japón. Jokki no se hace responsable.',
    continue: 'Toca la pantalla para continuar',
  },

  apps: {
    disco: { label: 'DISCO', hint: 'Escucha el disco completo de principio a fin.' },
    lista: { label: 'LISTA', hint: 'Las 7 canciones. Elige una y dale caña.' },
    diario: { label: 'DIARIO', hint: 'Notas del viaje. Una por canción.' },
    tienda: { label: 'TIENDA', hint: 'Merch y vinilos de verdad. Elige uno y te llevo a la tienda.' },
    jokki: { label: 'JOKKI', hint: 'Ficha de personaje. Stats 100% reales.' },
    ajustes: { label: 'AJUSTE', hint: 'Color de la consola, sonido, texto y más.' },
    secreto: { label: '???', hint: '¿Qué será esto? Está cerrado con candado…' },
    juego: { label: 'JUEGO', hint: 'PAMARU · Rumbo a Tokio. Llega a Japón por los tejados. No es fácil.' },
    redes: { label: 'REDES', hint: 'Sígueme o te sigo yo. Bueno, no.' },
  },

  common: {
    back: 'VOLVER',
    soon: 'Próximamente…',
    soonLong: '¡Aún no está! Próximamente…',
    platformQuestion: '¿Elegir plataforma?',
    youtube: 'YOUTUBE',
    spotify: 'SPOTIFY',
    platformChanged: (p: string) => `Plataforma: ${p}. Cambia con SELECT.`,
    locked: 'Está cerrado con candado. Dicen que hay una combinación… y que alguien la apuntó en un billete de avión.',
    opening: (where: string) => `Abriendo ${where}…`,
  },

  disco: {
    title: 'DISCO COMPLETO',
    playAll: '▶ REPRODUCIR TODO',
    question: '¿Reproducir el disco completo?',
    tracks: '7 canciones',
  },

  lista: {
    tab: '日本に行きたかっただけ',
    playing: (title: string) => `¡Reproduciendo ${title}!`,
  },

  diario: {
    title: 'DIARIO DE VIAJE',
    nav: '◀ ▶ CAMBIAR PÁGINA',
    // PENDIENTE: textos reales del cliente (CONTENT.md)
    notes: [
      'Día 1. PENDIENTE. Aquí irá una nota escrita como si Jokki estuviera en el aeropuerto.',
      'Día 2. PENDIENTE. Llueve. Mucho. Perfecto para estar de bajón.',
      'Día 3. PENDIENTE. Neón por todas partes. Pienso en alguien.',
      'Día 4. PENDIENTE. Nada me suele gustar… pero esto sí.',
      'Día 5. PENDIENTE. Niebla en la ciudad y en la cabeza.',
      'Día 6. PENDIENTE. Amanece. ¿Y si no hubiera venido?',
      'Día 7. PENDIENTE. Último día. Sigo de bajón, pero bonito.',
    ],
  },

  juego: {
    title: 'PAMARU',
    intro: 'A: EMPEZAR',
    paused: 'PAUSA · ESPACIO o P para seguir',
    gameover: '¡Bajón total! A: reintentar',
    won: '¡Pieza del billete conseguida!',
    again: 'A: jugar otra vez',
    best: 'Récord',
    fullscreen: 'PANTALLA COMPLETA',
    exitFull: 'SALIR',
    help: 'A D / ◀ ▶ moverse · ESPACIO / W saltar (otra vez: inflarse) · S / ▼ agacharse, pisotón, eco · P pausa',
    bossIntro: 'JEFE FINAL · El Gran Bajón',
    bossTip: 'Pisotón cuando baje o eco (inflado + ▼). ¡Ojo con los rayos!',
    final: '¡Pamaru llegó a Tokio!',
    total: (n: number, of: number) => `Notas de los 3 niveles: ${n}/${of}`,
    rewardNew: '¡PREMIO! Mira en la app ??? y en AJUSTES',
    rewardHint: 'Consigue las 21 notas para el premio secreto',
    crouch: '¡Túneles! Mantén ▼ en el suelo para agacharte',
    next: 'A: siguiente nivel',
    pick: '◀ ▶ elegir nivel',
    rhythm: 'Las plataformas rosa y cian se turnan al ritmo de la música',
  },

  tienda: {
    title: 'TIENDA',
    cta: 'A: COMPRAR · ▲▼ ELEGIR',
    price: 'Precio',
    soldOut: 'AGOTADO',
    sizes: 'Tallas',
    buyQuestion: (name: string, price: string) => `«${name}»${price ? ` · ${price}` : ''}. ¿Ir a la tienda a comprarlo?`,
    soldOutQuestion: (name: string) => `«${name}» está agotado. ¿Verlo en la tienda igualmente?`,
    yes: 'SÍ, IR',
    no: 'NO',
    opening: '¡Abriendo la tienda en otra pestaña!',
  },

  jokki: {
    name: 'JOKKI',
    nameJp: 'ジョツキ',
    level: 'NV. 99',
    class: 'Clase: Músico / Streamer',
    stats: [
      { label: 'Ganas de ir a Japón', value: 100 },
      { label: 'Bajón', value: 87 },
      { label: 'Ramen comido', value: 95 },
      { label: 'Puntualidad', value: 12 },
      { label: 'Carisma en stream', value: 90 },
    ],
  },

  fotos: {
    title: 'FOTOS',
    nav: '◀ ▶ PASAR',
    // PENDIENTE: fotos reales del cliente
    captions: ['Concierto · PENDIENTE', 'Tokio de noche · PENDIENTE', 'Backstage · PENDIENTE', 'Viaje · PENDIENTE'],
  },

  redes: {
    title: 'REDES',
  },

  player: {
    title: 'REPRODUCTOR',
    nothing: 'Nada sonando. Elige algo en LISTA o DISCO.',
    loading: 'Cargando…',
    ended: 'Fin del disco. A: otra vez',
    spotifyNotice: 'Inicia sesión en Spotify para escucharla completa',
    legend: 'A ▶/❚❚ · ◀ ▶ pista · ▲ ▼ ±10 s',
    nowPlaying: 'AHORA SUENA',
    reopen: 'ABRIR',
    reopenLong: 'Abrir el reproductor en la consola',
    tryOther: (p: string, other: string) => `En ${p} aún no está. Prueba en ${other} (pulsa SELECT).`,
    error: 'No se pudo reproducir',
  },

  // App ??? (fase 10). PENDIENTE: contenido exclusivo que defina el cliente
  secret: {
    rewardTitle: 'BILLETE A TOKIO',
    rewardText: '21/21 notas. Pamaru ya tiene su billete completo.',
    rewardColor: 'Nuevo color de consola: PAMARU (en AJUSTES)',
    progress: (n: number) => `Juego de Pamaru: ${n}/21 notas`,
    unlocked: '¡CÓDIGO ACEPTADO! Has abierto ???. Eres de los míos.',
    again: 'Ya lo habías abierto, pero me gusta que lo intentes otra vez.',
    title: '???',
    soon: 'Próximamente…',
    teaser: 'Aquí va a haber algo solo para quien llegó hasta aquí. Shhh.',
  },

  // Objetos de la habitación (DESIGN §5.1 y §5.2)
  desk: {
    vinyl: 'Vinilo · Ver en la tienda',
    can: 'Jokki Soda',
    ramen: 'Ramen instantáneo',
    gashapon: 'Gashapon',
    ticket: 'Billete de avión',
    stickers: 'Stickers · Ver en la tienda',
    plush: 'Peluche · Ver en la tienda',
    clothes: 'Merch · Ver en la tienda',
    twitch: 'Ver en Twitch',
    twitchSoon: 'El canal de Twitch llega pronto. ¡Próximamente!',
    // PENDIENTE: mensaje del disco definido por el cliente
    ticketMessage:
      'Destino: TOKIO. Pasajero: JOKKI. Solo necesitaba ir a Japón… y aquí sigo, en mi cuarto, con la maleta a medio hacer.',
    // PENDIENTE: frases reales de las letras
    postIts: ['¿Y si no voy?', 'Tu prioridad', 'Sigo de bajón :(', 'Comprar ramen'],
  },

  ajustes: {
    title: 'AJUSTES',
    color: 'Color consola',
    sfx: 'Sonidos',
    plainFont: 'Texto sin píxeles',
    largeText: 'Texto grande',
    contrast: 'Alto contraste',
    reduceMotion: 'Reducir movimiento',
    quality: 'Calidad gráfica',
    on: 'SÍ',
    off: 'NO',
    hint: '◀ ▶ o A para cambiar',
  },
}
