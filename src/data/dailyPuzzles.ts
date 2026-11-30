// "Uno por día", mismo criterio que enroscaloReact: un set fijo de
// puzzles que rota por fecha calendario (ancla + módulo), NO al azar en
// cada visita — todos los que entren el mismo día, en el mismo idioma,
// ven la misma pista. A diferencia de enroscalo (que arma un rosco de 7
// días distinto por semana), acá hay UN solo puzzle por día, así que el
// ciclo es directamente sobre la lista completa, sin la capa extra de
// "set semanal".
export type SupportedLanguage = "es" | "en" | "pt";

export interface DailyPuzzle {
  clueWords: string[];
  answer: string;
}

// Set normal: 7 puzzles por idioma, uno por día, cíclico. Los sets en/pt
// no son traducciones literales del de es — son equivalentes propios en
// cada idioma (mismo criterio: 4 pistas cortas que son hints hacia una
// palabra final relacionada). Sin tildes/cedillas en ningún idioma —
// simplifica el teclado y la validación (una sola capa, no hace falta un
// teclado especial por idioma como en enroscaloReact).
// 31 puzzles por idioma (un mes calendario completo, arrancando el
// 1/1 — próximo paso: llegar a 4 meses como enroscaloReact, repitiendo
// el ciclo cuando se agote). Los 3 idiomas están alineados POR ÍNDICE
// (el mismo día siempre cae en el mismo concepto en los 3), pero cada
// set de pistas es propio del idioma, no una traducción mecánica del
// de al lado.
const DAILY_PUZZLES: Record<SupportedLanguage, DailyPuzzle[]> = {
  es: [
    { clueWords: ["FRUTA", "ROJA", "EDEN", "EVA"], answer: "MANZANA" },
    { clueWords: ["NOCHE", "CIELO", "FASE", "PLATA"], answer: "LUNA" },
    { clueWords: ["ITALIA", "QUESO", "MASA", "HORNO"], answer: "PIZZA" },
    { clueWords: ["ARENA", "SOL", "MAR", "VERANO"], answer: "PLAYA" },
    { clueWords: ["FELINO", "MAULLA", "BIGOTE", "AGIL"], answer: "GATO" },
    { clueWords: ["GRANO", "NEGRO", "TAZA", "AROMA"], answer: "CAFE" },
    { clueWords: ["BRILLA", "NOCTURNA", "LEJANA", "DESEO"], answer: "ESTRELLA" },
    { clueWords: ["LADRA", "FIEL", "HUESO", "CORRE"], answer: "PERRO" },
    { clueWords: ["NUBE", "GOTA", "MOJA", "CHARCO"], answer: "LLUVIA" },
    { clueWords: ["PAGINA", "LEER", "CUENTO", "TAPA"], answer: "LIBRO" },
    { clueWords: ["CIMA", "NIEVE", "ALTA", "ROCA"], answer: "MONTAÑA" },
    { clueWords: ["PROFUNDO", "OLA", "SALADO", "BALLENA"], answer: "OCEANO" },
    { clueWords: ["CUERDA", "ACORDE", "PUA", "MUSICO"], answer: "GUITARRA" },
    { clueWords: ["FRIO", "ABRIGO", "HELADO", "BUFANDA"], answer: "INVIERNO" },
    { clueWords: ["ARENA", "SECO", "CAMELLO", "DUNA"], answer: "DESIERTO" },
    { clueWords: ["MIEL", "PICA", "COLMENA", "VUELA"], answer: "ABEJA" },
    { clueWords: ["LENTA", "CAPARAZON", "REPTIL", "ISLA"], answer: "TORTUGA" },
    { clueWords: ["LAVA", "ERUPCION", "CENIZA", "MAGMA"], answer: "VOLCAN" },
    { clueWords: ["COLOR", "CIELO", "PUENTE", "PRISMA"], answer: "ARCOIRIS" },
    { clueWords: ["HORA", "MINUTO", "AGUJA", "DESPERTAR"], answer: "RELOJ" },
    { clueWords: ["REFLEJO", "VIDRIO", "IMAGEN", "CRISTAL"], answer: "ESPEJO" },
    { clueWords: ["FLOR", "PLANTA", "VERDE", "RIEGO"], answer: "JARDIN" },
    { clueWords: ["REY", "TORRE", "MURALLA", "REINO"], answer: "CASTILLO" },
    { clueWords: ["VIA", "VAGON", "ESTACION", "RIEL"], answer: "TREN" },
    { clueWords: ["VUELA", "PILOTO", "ALA", "AEROPUERTO"], answer: "AVION" },
    { clueWords: ["HIELO", "ANTARTIDA", "NADA", "PLUMAS"], answer: "PINGUINO" },
    { clueWords: ["FOSIL", "ANTIGUO", "GIGANTE", "EXTINTO"], answer: "DINOSAURIO" },
    { clueWords: ["METAL", "MAQUINA", "BOTON", "FUTURO"], answer: "ROBOT" },
    { clueWords: ["ROJO", "VERDE", "CALLE", "LUZ"], answer: "SEMAFORO" },
    { clueWords: ["GOTA", "MANGO", "TELA", "ABRIR"], answer: "PARAGUAS" },
    { clueWords: ["SALTA", "BOLSA", "AUSTRALIA", "CRIA"], answer: "CANGURO" },
  ],
  en: [
    { clueWords: ["FRUIT", "RED", "EDEN", "EVE"], answer: "APPLE" },
    { clueWords: ["NIGHT", "SKY", "PHASE", "SILVER"], answer: "MOON" },
    { clueWords: ["ITALY", "CHEESE", "DOUGH", "OVEN"], answer: "PIZZA" },
    { clueWords: ["SAND", "SUN", "SEA", "SUMMER"], answer: "BEACH" },
    { clueWords: ["FELINE", "MEOWS", "WHISKER", "AGILE"], answer: "CAT" },
    { clueWords: ["BEAN", "BLACK", "MUG", "AROMA"], answer: "COFFEE" },
    { clueWords: ["SHINE", "DISTANT", "WISH", "SPARKLE"], answer: "STAR" },
    { clueWords: ["BARKS", "LOYAL", "BONE", "RUNS"], answer: "DOG" },
    { clueWords: ["CLOUD", "DROP", "PUDDLE", "WET"], answer: "RAIN" },
    { clueWords: ["PAGE", "READ", "STORY", "COVER"], answer: "BOOK" },
    { clueWords: ["PEAK", "SNOW", "HIGH", "ROCK"], answer: "MOUNTAIN" },
    { clueWords: ["DEEP", "WAVE", "SALTY", "WHALE"], answer: "OCEAN" },
    { clueWords: ["STRING", "CHORD", "PICK", "MUSIC"], answer: "GUITAR" },
    { clueWords: ["COLD", "COAT", "FROST", "SCARF"], answer: "WINTER" },
    { clueWords: ["SAND", "DRY", "CAMEL", "DUNE"], answer: "DESERT" },
    { clueWords: ["HONEY", "STING", "HIVE", "BUZZ"], answer: "BEE" },
    { clueWords: ["SLOW", "SHELL", "REPTILE", "POND"], answer: "TURTLE" },
    { clueWords: ["LAVA", "ERUPT", "ASH", "MAGMA"], answer: "VOLCANO" },
    { clueWords: ["COLOR", "SKY", "ARCH", "PRISM"], answer: "RAINBOW" },
    { clueWords: ["HOUR", "MINUTE", "HAND", "ALARM"], answer: "CLOCK" },
    { clueWords: ["REFLECT", "GLASS", "IMAGE", "WALL"], answer: "MIRROR" },
    { clueWords: ["FLOWER", "PLANT", "GREEN", "WATER"], answer: "GARDEN" },
    { clueWords: ["KING", "TOWER", "WALL", "REALM"], answer: "CASTLE" },
    { clueWords: ["TRACK", "CAR", "STATION", "RAIL"], answer: "TRAIN" },
    { clueWords: ["FLY", "SKY", "PILOT", "WING"], answer: "PLANE" },
    { clueWords: ["ICE", "COLD", "ANTARCTIC", "SWIM"], answer: "PENGUIN" },
    { clueWords: ["FOSSIL", "ANCIENT", "HUGE", "EXTINCT"], answer: "DINOSAUR" },
    { clueWords: ["METAL", "MACHINE", "BUTTON", "FUTURE"], answer: "ROBOT" },
    { clueWords: ["RED", "GREEN", "STREET", "LIGHT"], answer: "STOPLIGHT" },
    { clueWords: ["RAIN", "OPEN", "HANDLE", "CLOTH"], answer: "UMBRELLA" },
    { clueWords: ["JUMP", "POUCH", "AUSTRALIA", "BABY"], answer: "KANGAROO" },
  ],
  pt: [
    { clueWords: ["FRUTA", "VERMELHA", "PEQUENA", "DOCE"], answer: "CEREJA" },
    { clueWords: ["NOITE", "CEU", "FASE", "PRATA"], answer: "LUA" },
    { clueWords: ["ITALIA", "QUEIJO", "MASSA", "FORNO"], answer: "PIZZA" },
    { clueWords: ["AREIA", "SOL", "MAR", "VERAO"], answer: "PRAIA" },
    { clueWords: ["FELINO", "MIADO", "BIGODE", "AGIL"], answer: "GATO" },
    { clueWords: ["GRAO", "PRETO", "XICARA", "AROMA"], answer: "CAFE" },
    { clueWords: ["BRILHA", "NOTURNA", "DISTANTE", "DESEJO"], answer: "ESTRELA" },
    { clueWords: ["LATE", "FIEL", "OSSO", "CORRE"], answer: "CACHORRO" },
    { clueWords: ["NUVEM", "GOTA", "MOLHA", "POCA"], answer: "CHUVA" },
    { clueWords: ["PAGINA", "LER", "HISTORIA", "CAPA"], answer: "LIVRO" },
    { clueWords: ["TOPO", "NEVE", "ALTA", "PEDRA"], answer: "MONTANHA" },
    { clueWords: ["FUNDO", "ONDA", "SALGADO", "BALEIA"], answer: "OCEANO" },
    { clueWords: ["CORDA", "ACORDE", "PALHETA", "MUSICA"], answer: "VIOLAO" },
    { clueWords: ["FRIO", "CASACO", "GELO", "CACHECOL"], answer: "INVERNO" },
    { clueWords: ["AREIA", "SECO", "CAMELO", "DUNA"], answer: "DESERTO" },
    { clueWords: ["MEL", "FERROA", "COLMEIA", "VOA"], answer: "ABELHA" },
    { clueWords: ["LENTA", "CASCO", "REPTIL", "LAGOA"], answer: "TARTARUGA" },
    { clueWords: ["LAVA", "ERUPCAO", "CINZA", "MAGMA"], answer: "VULCAO" },
    { clueWords: ["COR", "CEU", "PONTE", "PRISMA"], answer: "ARCOIRIS" },
    { clueWords: ["HORA", "MINUTO", "PONTEIRO", "DESPERTADOR"], answer: "RELOGIO" },
    { clueWords: ["REFLEXO", "VIDRO", "IMAGEM", "PAREDE"], answer: "ESPELHO" },
    { clueWords: ["FLOR", "PLANTA", "VERDE", "REGA"], answer: "JARDIM" },
    { clueWords: ["REI", "TORRE", "MURALHA", "REINO"], answer: "CASTELO" },
    { clueWords: ["TRILHO", "VAGAO", "ESTACAO", "FERRO"], answer: "TREM" },
    { clueWords: ["VOA", "PILOTO", "ASA", "AEROPORTO"], answer: "AVIAO" },
    { clueWords: ["GELO", "ANTARTIDA", "NADA", "PENAS"], answer: "PINGUIM" },
    { clueWords: ["FOSSIL", "ANTIGO", "GIGANTE", "EXTINTO"], answer: "DINOSSAURO" },
    { clueWords: ["METAL", "MAQUINA", "BOTAO", "FUTURO"], answer: "ROBO" },
    { clueWords: ["VERMELHO", "VERDE", "RUA", "LUZ"], answer: "SEMAFORO" },
    { clueWords: ["CHUVA", "ABRE", "CABO", "TECIDO"], answer: "GUARDACHUVA" },
    { clueWords: ["PULA", "BOLSA", "AUSTRALIA", "FILHOTE"], answer: "CANGURU" },
  ],
};

// Set bonus: mismo formato, para cuando el jugador ya se enganchó con el
// de todos los días — rota con su propio ciclo independiente, sobre una
// lista más chica.
const BONUS_PUZZLES: Record<SupportedLanguage, DailyPuzzle[]> = {
  es: [
    { clueWords: ["PIRATA", "TESORO", "ISLA", "MAPA"], answer: "COFRE" },
    { clueWords: ["MAGIA", "HECHIZO", "VARITA", "POCION"], answer: "BRUJA" },
    { clueWords: ["ESPACIO", "COHETE", "PLANETA", "ORBITA"], answer: "ASTRONAUTA" },
  ],
  en: [
    { clueWords: ["PIRATE", "TREASURE", "ISLAND", "MAP"], answer: "CHEST" },
    { clueWords: ["MAGIC", "SPELL", "WAND", "POTION"], answer: "WITCH" },
    { clueWords: ["SPACE", "ROCKET", "PLANET", "ORBIT"], answer: "ASTRONAUT" },
  ],
  pt: [
    { clueWords: ["PIRATA", "TESOURO", "ILHA", "MAPA"], answer: "BAU" },
    { clueWords: ["MAGIA", "FEITICO", "VARINHA", "POCAO"], answer: "BRUXA" },
    { clueWords: ["ESPACO", "FOGUETE", "PLANETA", "ORBITA"], answer: "ASTRONAUTA" },
  ],
};

// Ancla fija (día 1 del set normal) + módulo sobre la cantidad de
// puzzles — mismo patrón que CYCLE_BASE_DATE de enroscaloReact, pero sin
// la capa de "semana": acá el día calendario mapea directo a un índice
// de la lista. Misma ancla para los 3 idiomas, así un mismo día siempre
// cae en el mismo ÍNDICE (puzzle "equivalente") sin importar el idioma.
const ANCHOR_DATE = "2025-01-01";
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysSinceAnchor(referenceDate: Date): number {
  const anchor = new Date(`${ANCHOR_DATE}T00:00:00`);
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  return Math.floor((ref.getTime() - anchor.getTime()) / MS_PER_DAY);
}

// Módulo "a la matemática" (siempre positivo), para que fechas anteriores
// al ancla también den un índice válido en vez de uno negativo.
function cyclicIndex(value: number, length: number): number {
  return ((value % length) + length) % length;
}

export function getTodayPuzzle(referenceDate: Date = new Date(), language: SupportedLanguage = "es"): DailyPuzzle {
  const list = DAILY_PUZZLES[language];
  return list[cyclicIndex(daysSinceAnchor(referenceDate), list.length)];
}

// Número de puzzle estilo Wordle ("Minado #N") para el texto de
// compartir — mismo criterio que getGameNumber de enroscaloReact. No
// depende del idioma (cuenta días, no puzzles).
export function getGameNumber(referenceDate: Date = new Date()): number {
  return daysSinceAnchor(referenceDate) + 1;
}

export function getBonusPuzzle(index: number, language: SupportedLanguage = "es"): DailyPuzzle {
  const list = BONUS_PUZZLES[language];
  return list[cyclicIndex(index, list.length)];
}

// Qué bonus toca "hoy" si el jugador entra sin pedir uno en particular.
export function getTodayBonusPuzzle(referenceDate: Date = new Date(), language: SupportedLanguage = "es"): DailyPuzzle {
  return getBonusPuzzle(daysSinceAnchor(referenceDate), language);
}

// --- Semana + calendario en la Home (portado de enroscaloReact: mismos
// WEEK_DAYS/getCurrentDayKey/isDayAvailable, mismo esquema de ruta
// /game?day=<key>|bonus) ---

export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

// Solo las claves (el orden importa) — las etiquetas visibles ("Lunes"/
// "Monday"/"Segunda") viven en translations.ts, por idioma.
export const WEEK_DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function getCurrentDayKey(referenceDate: Date = new Date()): DayKey {
  return WEEK_DAY_KEYS[referenceDate.getDay()];
}

export function isDayKey(value: string | null): value is DayKey {
  return WEEK_DAY_KEYS.includes(value as DayKey);
}

// Un día de la semana ACTUAL es "disponible" si no es futuro respecto de
// hoy — no se puede jugar por adelantado (mismo criterio que
// enroscaloReact), pero sí revisar los días ya pasados de esta semana.
export function isDayAvailable(dayKey: DayKey, referenceDate: Date = new Date()): boolean {
  const targetIndex = WEEK_DAY_KEYS.indexOf(dayKey);
  return targetIndex >= 0 && targetIndex <= referenceDate.getDay();
}

// Fecha real (de ESTA semana) que le corresponde a un día de la semana —
// p.ej. si hoy es jueves, "lun" cae 3 días atrás y "sat" 2 días adelante.
export function dateForDayKeyThisWeek(dayKey: DayKey, referenceDate: Date = new Date()): Date {
  const targetIndex = WEEK_DAY_KEYS.indexOf(dayKey);
  const diff = targetIndex - referenceDate.getDay();
  return new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() + diff);
}

export function getPuzzleForDayKey(
  dayKey: DayKey,
  referenceDate: Date = new Date(),
  language: SupportedLanguage = "es",
): DailyPuzzle {
  return getTodayPuzzle(dateForDayKeyThisWeek(dayKey, referenceDate), language);
}

// Clave estable por fecha calendario real (no por día de la semana — así
// un mismo "lunes" de semanas distintas no comparte progreso guardado,
// cada ocurrencia de "uno por día" es su propio día).
export function dateKeyForDayKey(dayKey: DayKey, referenceDate: Date = new Date()): string {
  const date = dateForDayKeyThisWeek(dayKey, referenceDate);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
