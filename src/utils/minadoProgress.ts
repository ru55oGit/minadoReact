import { WEEK_DAY_KEYS, getCurrentDayKey, dateKeyForDayKey, SupportedLanguage } from "../data/dailyPuzzles";
import { MinadoGrid } from "../game/types";

// Progreso por día, simplificado respecto al de enroscaloReact (que
// guarda estado letra por letra): acá cada día solo tiene un resultado
// final (acertaste / no acertaste la palabra final), suficiente para que
// la Home muestre el estado de la semana y para no dejar reiniciar un
// día ya jugado.
export interface DayProgress {
  status: "not_started" | "completed";
  correct: boolean;
  updatedAt: string;
  // Cuántas veces reiniciaste ESTE día (viendo el anuncio tras perder las
  // 3 vidas) y estadísticas de cómo terminó la partida — pedido real:
  // "pongas un contador por día de cuántas veces reinició el buscavidas y
  // lo informes en esta pantalla, y estadísticas de las minas y pistas
  // encontradas" (lettersFound reemplazó al conteo de minas: "en vez de
  // minas, pone x/n Letras"). Se acumulan durante la partida (restartCount
  // sigue sumando aunque el día siga "not_started"); lettersFound/cluesFound
  // quedan fijos recién al completarse.
  restartCount: number;
  // Vidas gastadas en el intento final (sobrevive a los refills vía
  // anuncio — pedido real: "como ahora podés recargar vidas cuando mirás
  // un anuncio, sumá una card más con las vidas usadas").
  livesUsed: number;
  lettersFound: number;
  cluesFound: number;
  // Snapshot de la grilla tal como quedó al terminar — para que "Ver
  // resultado" (desde la Home, en otra visita) pueda mostrarla, no solo
  // el día en que se jugó. `null` en los registros guardados antes de
  // que existiera este campo.
  finalGrid: MinadoGrid | null;
  // La palabra que efectivamente tipeó el jugador — para mostrarla en
  // cards (mismo look que el juego) en la pantalla de resultado, incluso
  // al volver a ver un día ya jugado en otra visita (pedido real: "entre
  // el buscaminas y las cards de estadísticas, pone la palabra adivinada
  // con cards como si fuera el juego"). "" en los registros guardados
  // antes de que existiera este campo.
  guessedWord: string;
}

const STORAGE_KEY = "minado_progress_v1";
const NOT_STARTED: DayProgress = {
  status: "not_started", correct: false, updatedAt: "",
  restartCount: 0, livesUsed: 0, lettersFound: 0, cluesFound: 0, finalGrid: null, guessedWord: "",
};

interface ProgressStore {
  [scopeKey: string]: DayProgress;
}

function loadStore(): ProgressStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStore(store: ProgressStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage no disponible (modo privado, cuota llena, etc.) — no
    // rompe el juego, solo no persiste entre visitas.
  }
}

export function getDayProgress(scopeKey: string): DayProgress {
  const saved = loadStore()[scopeKey];
  // El merge con NOT_STARTED cubre registros guardados ANTES de que
  // existieran restartCount/lettersFound/cluesFound (si no, quedarían
  // `undefined` y rompían la pantalla de resultado).
  return saved ? { ...NOT_STARTED, ...saved } : NOT_STARTED;
}

export interface FinishedGameStats {
  livesUsed: number;
  lettersFound: number;
  cluesFound: number;
  finalGrid: MinadoGrid;
  guessedWord: string;
}

export function saveDayProgress(scopeKey: string, correct: boolean, stats: FinishedGameStats): void {
  const store = loadStore();
  const previous = getDayProgress(scopeKey);
  store[scopeKey] = {
    status: "completed",
    correct,
    updatedAt: new Date().toISOString(),
    restartCount: previous.restartCount,
    livesUsed: stats.livesUsed,
    lettersFound: stats.lettersFound,
    cluesFound: stats.cluesFound,
    finalGrid: stats.finalGrid,
    guessedWord: stats.guessedWord,
  };
  saveStore(store);
}

// Pedido real: "un contador por día de cuántas veces reinició el
// buscavidas" — cada vez que se ve el anuncio y se reinicia tras perder
// las 3 vidas, suma uno; sigue el mismo día (`scopeKey`) aunque el
// tablero en sí se reinicie.
export function incrementRestartCount(scopeKey: string): void {
  const store = loadStore();
  const previous = getDayProgress(scopeKey);
  store[scopeKey] = { ...previous, restartCount: previous.restartCount + 1 };
  saveStore(store);
}

// El idioma va DENTRO de la clave — si cambiás de idioma a mitad de
// semana, el progreso de cada idioma queda separado (no se mezcla ni se
// pisa entre sí).
export function scopeKeyFor(language: SupportedLanguage, dateKey: string): string {
  return `${language}:${dateKey}`;
}

export function bonusScopeKey(language: SupportedLanguage, dateKey: string): string {
  return `${language}:bonus:${dateKey}`;
}

// El bonus se desbloquea recién el último día de la semana (sábado) Y
// con el resto de los días ya jugados — mismo criterio que
// enroscaloReact (`isSaturday && allDaysHaveMinCorrect`), NO con solo
// los días que ya pasaron (eso desbloqueaba el bonus a mitad de semana,
// con 2 días nomás jugados — reporte real: "el bonus está activado con
// 2 días nomás"). Compartido entre Home (para pintar el candado) y
// game.tsx (para no poder esquivarlo entrando directo por la URL).
export function isBonusUnlocked(language: SupportedLanguage, referenceDate: Date = new Date()): boolean {
  if (getCurrentDayKey(referenceDate) !== "sat") return false;
  return WEEK_DAY_KEYS.filter((key) => key !== "sat").every(
    (key) => getDayProgress(scopeKeyFor(language, dateKeyForDayKey(key, referenceDate))).status === "completed",
  );
}
