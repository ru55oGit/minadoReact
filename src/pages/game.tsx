import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import OndemandVideoRoundedIcon from "@mui/icons-material/OndemandVideoRounded";
import Layout from "../components/Layout";
import Board from "../components/Board";
import MinesweeperHeader from "../components/MinesweeperHeader";
import MineIcon from "../components/icons/MineIcon";
import ClassicFlagIcon from "../components/icons/ClassicFlagIcon";
import ClueLetterSlots from "../components/ClueLetterSlots";
import VirtualKeyboard from "../components/VirtualKeyboard";
import HowToPlayCollapse from "../components/HowToPlayCollapse";
import { useMinadoBoard } from "../hooks/useMinadoBoard";
import { usePhysicalKeyboard } from "../hooks/usePhysicalKeyboard";
import { useIsMobile } from "../hooks/useIsMobile";
import { useLanguage } from "../i18n/LanguageContext";
import { GRID_SIZE } from "../game/grid";
import {
  getTodayBonusPuzzle,
  getGameNumber,
  getCurrentDayKey,
  isDayKey,
  isDayAvailable,
  getPuzzleForDayKey,
  dateKeyForDayKey,
  dateForDayKeyThisWeek,
} from "../data/dailyPuzzles";
import { getDayProgress, saveDayProgress, incrementRestartCount, scopeKeyFor, bonusScopeKey, isBonusUnlocked } from "../utils/minadoProgress";
import { MinadoGrid } from "../game/types";
import { buildShareText } from "../utils/shareText";
import { buildMinadosResultPngFile } from "../utils/shareImage";
import { useSyllableWrapBreakpoint } from "../hooks/useSyllableWrapBreakpoint";
import { useRewardedAd } from "../ads/useRewardedAd";
import HouseAdBanner from "../ads/HouseAdBanner";
import RewardedAdModal from "../ads/RewardedAdModal";
import { track } from "../lib/analytics";
import { playToggleModeSound } from "../utils/sound";
import { BEVEL_LIGHT, BEVEL_DARK, HIDDEN_BG } from "../components/boardTheme";

const ACCENT = "#e74c3c";

// Las 4 palabras-pista viven ahora en UNA sola grilla (combinadas en un
// solo string) — esto precalcula en qué rango de esa palabra combinada
// cae cada pista, para poder separar después las letras encontradas por
// pista a partir de su `sourceIndex` (ver types.ts/useMinadoBoard.ts).
function buildClueRanges(words: string[]) {
  let offset = 0;
  return words.map((word) => {
    const range = { start: offset, length: word.length };
    offset += word.length;
    return range;
  });
}

function normalize(word: string): string {
  return word.trim().toUpperCase();
}

// Estadísticas de cómo terminó la partida — pedido real: "estadísticas
// de las minas y pistas encontradas" (después cambiado a letras en vez
// de minas: "en vez de minas, pone x/n Letras").
function countCompletedClues(
  foundLetters: { sourceIndex: number }[],
  clueRanges: { start: number; length: number }[],
): number {
  const foundSet = new Set(foundLetters.map((f) => f.sourceIndex));
  return clueRanges.filter((range) => {
    for (let i = range.start; i < range.start + range.length; i += 1) {
      if (!foundSet.has(i)) return false;
    }
    return true;
  }).length;
}

type Stage = "play" | "done";

export default function Game() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { t, currentLanguage } = useLanguage();
  const [searchParams] = useSearchParams();
  // "Uno por día", mismo esquema de ruta que enroscaloReact
  // (/game?day=<clave>|bonus, sin parámetro = hoy). Un día que no sea
  // "bonus" ni una clave válida de la semana cae a hoy; un día de la
  // semana actual que todavía no llegó (no se puede jugar por
  // adelantado) también cae a hoy.
  const dayParam = searchParams.get("day");
  const isBonus = dayParam === "bonus";
  const requestedDayKey = isDayKey(dayParam) ? dayParam : getCurrentDayKey();
  const dayKey = isBonus ? getCurrentDayKey() : isDayAvailable(requestedDayKey) ? requestedDayKey : getCurrentDayKey();
  const puzzle = useMemo(
    () => (isBonus ? getTodayBonusPuzzle(new Date(), currentLanguage) : getPuzzleForDayKey(dayKey, new Date(), currentLanguage)),
    [isBonus, dayKey, currentLanguage],
  );
  const combinedWord = useMemo(() => puzzle.clueWords.join(""), [puzzle]);
  const clueRanges = useMemo(() => buildClueRanges(puzzle.clueWords), [puzzle]);
  // Fecha REAL del día jugado, no la de hoy — al revisar un día anterior
  // de la semana ("Ver resultado") el número de juego y la fecha tienen
  // que ser los de ESE día, no los del día en que lo estás mirando.
  const puzzleDate = useMemo(() => (isBonus ? new Date() : dateForDayKeyThisWeek(dayKey)), [isBonus, dayKey]);
  const gameNumber = useMemo(() => getGameNumber(puzzleDate), [puzzleDate]);
  const puzzleDateLabel = useMemo(
    () => new Intl.DateTimeFormat(currentLanguage, { weekday: "long", day: "numeric", month: "long" }).format(puzzleDate),
    [currentLanguage, puzzleDate],
  );
  // Clave de guardado por día calendario real (no por día de la semana) y
  // por idioma: cada ocurrencia de "lunes" en semanas distintas, o en un
  // idioma distinto, es su propio día.
  const scopeKey = useMemo(
    () => (isBonus ? bonusScopeKey(currentLanguage, dateKeyForDayKey(dayKey)) : scopeKeyFor(currentLanguage, dateKeyForDayKey(dayKey))),
    [isBonus, dayKey, currentLanguage],
  );

  const [stage, setStage] = useState<Stage>("play");
  const [finalCorrect, setFinalCorrect] = useState<boolean | null>(null);
  // Mostrados en la pantalla de resultado — pedido real: "un contador
  // por día de cuántas veces reinició el buscavidas... y estadísticas de
  // las minas y pistas encontradas".
  const [doneStats, setDoneStats] = useState({ restartCount: 0, livesUsed: 0, lettersFound: 0, cluesFound: 0, guessedWord: "" });
  // Grilla a mostrar en la pantalla de resultado — por default la del
  // tablero en vivo, pero al volver a ver un día YA jugado (desde la
  // Home, "Ver resultado") se pisa con el snapshot guardado (ver abajo),
  // porque el tablero en vivo arranca vacío de nuevo en esa visita.
  const [finalGrid, setFinalGrid] = useState<MinadoGrid | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharingResult, setSharingResult] = useState(false);
  // En mobile no hay botón derecho — este toggle decide si un toque
  // revela o marca con bandera. En desktop el click derecho marca
  // siempre, sin importar este modo (ver Board).
  const [flagMode, setFlagMode] = useState(false);

  // Pedido real: "cuando cambiamos de botón entre revelar y bandera
  // ponele un sonido" — solo si el modo REALMENTE cambia (no en cada
  // click, para no repetir el sonido si tocás el lado ya activo).
  function handleFlagModeChange(next: boolean) {
    if (flagMode === next) return;
    setFlagMode(next);
    playToggleModeSound();
  }

  // El teclado virtual se abre/cierra como overlay, igual que en los
  // otros juegos del hub (no vive siempre montado en la pantalla).
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const board = useMinadoBoard(combinedWord, GRID_SIZE + 1);

  // "game_start" se dispara una sola vez por intento (no en cada toque) —
  // recién en el primer revelar/marcar real, no solo al cargar la
  // pantalla, igual que enroscaloReact (track en handleResume, no al
  // montar). Se vuelve a armar tanto al cambiar de día (scopeKey) como al
  // reiniciar el tablero (resetGame), así cada intento nuevo cuenta el suyo.
  const hasTrackedStartRef = useRef(false);

  function trackGameStart() {
    if (hasTrackedStartRef.current) return;
    hasTrackedStartRef.current = true;
    track("game_start", { mode: isBonus ? "bonus" : dayKey });
  }

  function resetGame() {
    board.reset();
    setClueOrders(emptyClueOrders());
    setAnswerChars(Array.from({ length: puzzle.answer.length }, () => ""));
    setKeyboardOpen(false);
    // Pedido real: "cada vez que tocás la carita para reiniciar, que se
    // auto seleccione Revelar" — arranca en modo seguro, no en el modo
    // de la última partida.
    setFlagMode(false);
    hasTrackedStartRef.current = false;
  }

  // Si el día activo cambia (otro día de la semana, bonus, otro idioma,
  // etc. vía el query param de la URL o el selector de idioma) sincroniza
  // todo con ESE día: si ya se jugó (persistido en localStorage), salta
  // derecho al resultado guardado en vez de dejar jugar de nuevo — "uno
  // por día" de verdad, igual que Wordle. El tablero ya se reinicia solo
  // al cambiar `combinedWord` (ver useMinadoBoard).
  useEffect(() => {
    const progress = getDayProgress(scopeKey);
    if (progress.status === "completed") {
      setFinalCorrect(progress.correct);
      setDoneStats({ restartCount: progress.restartCount, livesUsed: progress.livesUsed, lettersFound: progress.lettersFound, cluesFound: progress.cluesFound, guessedWord: progress.guessedWord });
      setFinalGrid(progress.finalGrid);
      setStage("done");
      return;
    }
    setClueOrders(puzzle.clueWords.map((word) => Array.from({ length: word.length }, () => "")));
    setAnswerChars(Array.from({ length: puzzle.answer.length }, () => ""));
    setKeyboardOpen(false);
    setFinalCorrect(null);
    setStage("play");
    hasTrackedStartRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  // La carita ya no ofrece el anuncio (pedido real: "sacale el ver
  // anuncio a la carita") — siempre reinicia directo, como el
  // buscaminas clásico de toda la vida. El contador de "reinicios" de
  // la pantalla de estadísticas cuenta ESTA acción (pedido real: "para
  // mí un reinicio es cuando toca la carita del buscaminas para jugar
  // de vuelta"), no el botón de ver video de esa pantalla.
  function handleSmileyClick() {
    incrementRestartCount(scopeKey);
    resetGame();
  }

  // Reinicia el día entero desde la pantalla de resultado (tras adivinar
  // mal la palabra final) — recompensa real vía el SDK de ads del hub
  // (useRewardedAd/RewardedAdModal, mismo contrato que el resto de los
  // juegos): grantRetryDay se dispara recién al confirmar que vio el
  // anuncio completo, no al tocar el botón.
  const grantRetryDay = useCallback(() => {
    setStage("play");
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle]);
  const retryDayAd = useRewardedAd("minados-rewarded-retry-day", "minados", currentLanguage, grantRetryDay, "retry_day");

  // Distinto de retryDayAd: este solo repone las 3 vidas y deja la
  // grilla/letras encontradas TAL COMO ESTABAN (pedido real: "continuar
  // buscando las letras sin reiniciar").
  const grantRefillLives = useCallback(() => {
    board.refillLives();
    // Pedido real: "cuando ve el video cerrá el teclado" — se había
    // abierto solo al quedarse sin vidas (para invitar a arriesgar con
    // la palabra final); una vez que vuelve a jugar la grilla, ya no
    // tiene sentido dejarlo abierto tapando la pantalla.
    setKeyboardOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);
  const refillLivesAd = useRewardedAd("minados-rewarded-refill-lives", "minados", currentLanguage, grantRefillLives);

  // Letras encontradas de cada pista, cada una YA en la posición que le
  // corresponde dentro de la palabra (no en orden de descubrimiento) —
  // con las 4 pistas compartiendo una sola grilla es mucho más difícil
  // completar una pista entera, así que no tenía sentido pedirle al
  // jugador que además las reordene a mano para leerlas.
  function emptyClueOrders(): string[][] {
    return puzzle.clueWords.map((word) => Array.from({ length: word.length }, () => ""));
  }

  const [clueOrders, setClueOrders] = useState<string[][]>(emptyClueOrders);

  useEffect(() => {
    setClueOrders(() =>
      clueRanges.map((range, i) => {
        const slots = Array.from({ length: range.length }, () => "");
        board.foundLetters.forEach((f) => {
          if (f.sourceIndex >= range.start && f.sourceIndex < range.start + range.length) {
            slots[f.sourceIndex - range.start] = f.letter;
          }
        });
        return slots;
      }),
    );
  }, [board.foundLetters]);

  // --- Respuesta tipeada (la palabra final, la única que se "confirma"
  // ahora) — mismo patrón que enroscaloReact: casillas + teclado
  // físico/virtual, con la misma protección contra el bug de Enter (un
  // array de largo equivocado, de una respuesta anterior, se ignora en
  // vez de confirmarse solo). ---
  const [answerChars, setAnswerChars] = useState<string[]>(() => Array.from({ length: puzzle.answer.length }, () => ""));

  const commitFinalAnswer = useCallback(
    (chars: string[]) => {
      if (chars.length !== puzzle.answer.length) return;
      if (chars.some((ch) => ch.length === 0)) return;
      const correct = normalize(chars.join("")) === normalize(puzzle.answer);
      const stats = {
        livesUsed: board.livesUsed,
        lettersFound: board.foundLetters.length,
        cluesFound: countCompletedClues(board.foundLetters, clueRanges),
        finalGrid: board.grid,
        guessedWord: chars.join(""),
      };
      saveDayProgress(scopeKey, correct, stats);
      setDoneStats({ restartCount: getDayProgress(scopeKey).restartCount, livesUsed: stats.livesUsed, lettersFound: stats.lettersFound, cluesFound: stats.cluesFound, guessedWord: stats.guessedWord });
      setFinalGrid(board.grid);
      setFinalCorrect(correct);
      setKeyboardOpen(false);
      setStage("done");
      track(correct ? "level_complete" : "game_over", {
        mode: isBonus ? "bonus" : dayKey,
        letters_found: stats.lettersFound,
        clues_found: stats.cluesFound,
      });
    },
    [puzzle, scopeKey, board.grid, board.foundLetters, board.livesUsed, clueRanges, isBonus, dayKey],
  );

  // La Ñ solo tiene sentido en español — en/pt (en esta versión, sin
  // tildes) usan A-Z nomás.
  const letterPattern = useMemo(() => (currentLanguage === "es" ? /^[A-ZÑ]$/ : /^[A-Z]$/), [currentLanguage]);

  const handleKeyInput = useCallback(
    (rawKey: string) => {
      if (stage !== "play") return;

      if (rawKey === "{enter}") {
        commitFinalAnswer(answerChars);
        return;
      }
      if (rawKey === "{bksp}") {
        setAnswerChars((prev) => {
          const next = [...prev];
          for (let i = next.length - 1; i >= 0; i--) {
            if (next[i]) {
              next[i] = "";
              break;
            }
          }
          return next;
        });
        return;
      }
      const key = rawKey.toUpperCase();
      if (!letterPattern.test(key)) return;

      setAnswerChars((prev) => {
        const fillIndex = prev.findIndex((ch) => !ch);
        if (fillIndex < 0) return prev;
        const next = [...prev];
        next[fillIndex] = key;
        if (next.every((ch) => ch.length > 0)) commitFinalAnswer(next);
        return next;
      });
    },
    [stage, answerChars, commitFinalAnswer, letterPattern],
  );

  usePhysicalKeyboard({ onKeyPress: handleKeyInput, enabled: stage === "play" });

  // Pedido real: "el share no hace nada, [...] genera una imagen y
  // compartí todo este bloque" — redibuja el resultado completo (grilla +
  // estadísticas) en un canvas, mismo criterio que el resto del hub
  // (shareImage.ts de encastraloReact/viborealoReact: no clona el DOM
  // real, lo vuelve a dibujar desde los mismos datos). La palabra NUNCA
  // se dibuja: en su lugar siempre va "www.minados.com" (pedido real:
  // "reemplaza la palabra encontrada para no spoilearla").
  const canShareResult = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function handleShareResult() {
    if (sharingResult) return;
    setSharingResult(true);
    track("share", { method: canShareResult ? "web_share" : "clipboard", mode: isBonus ? "bonus" : dayKey });

    const gridToShare = finalGrid ?? board.grid;
    const shareUrl = "https://www.minados.com";

    if (!canShareResult) {
      // Desktop sin Web Share API: mismo fallback de siempre (copiar
      // texto), no deja al usuario sin nada para compartir.
      const text = buildShareText([gridToShare], finalCorrect === true, isBonus ? undefined : gameNumber);
      navigator.clipboard?.writeText(`${text}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      setSharingResult(false);
      return;
    }

    try {
      const imageFile = await buildMinadosResultPngFile(
        gridToShare,
        finalCorrect === true,
        {
          resultLine: finalCorrect ? t.dailyResultCorrect : t.dailyResultWrong,
          dateLine: isBonus ? puzzleDateLabel : `${puzzleDateLabel} · Minados #${gameNumber}`,
          restartsLabel: t.statsRestartsLabel,
          livesLabel: t.statsLivesLabel,
          lettersLabel: t.statsLettersLabel,
          cluesLabel: t.statsCluesLabel,
        },
        {
          restartCount: doneStats.restartCount,
          livesUsed: doneStats.livesUsed,
          lettersFound: doneStats.lettersFound,
          lettersTotal: combinedWord.length,
          cluesFound: doneStats.cluesFound,
          cluesTotal: puzzle.clueWords.length,
        },
        "minados-resultado.png",
      );
      const shareData: ShareData = { title: "Minados", text: shareUrl };
      if (imageFile && (!navigator.canShare || navigator.canShare({ files: [imageFile] }))) {
        shareData.files = [imageFile];
      }
      await navigator.share(shareData);
    } catch {
      // Canceló el panel de compartir sin elegir nada — no hay nada que hacer.
    } finally {
      setSharingResult(false);
    }
  }

  // Corte por sílaba de la palabra final si no entra en una sola fila —
  // portado tal cual de enroscaloReact/imaginaloReact (mismo "plugin"
  // que también usan las pistas, vía useSyllableWrapBreakpoint): en vez
  // de cortar en cualquier letra, busca el límite de sílaba más grande
  // que entre en la fila, y recién ahí baja el resto a la siguiente
  // (nunca parte una sílaba al medio).
  // Mismo tamaño que las casillas de las pistas (ClueLetterSlots) —
  // pedido real: "achica las letras al mismo tamaño que las pistas".
  const answerTileSize = 28;
  const answerTileGap = 5;
  const answerWord = puzzle.answer;
  const { containerRef: finalWordCardRef, breakPoint: answerBreakPoint } = useSyllableWrapBreakpoint(
    answerWord,
    answerTileSize,
    answerTileGap,
  );
  const answerRow1 = answerBreakPoint !== null ? answerChars.slice(0, answerBreakPoint) : answerChars;
  const answerRow2 = answerBreakPoint !== null ? answerChars.slice(answerBreakPoint) : [];

  // Palabra adivinada en la pantalla de resultado (pedido real: "entre el
  // buscaminas y las cards de estadísticas, pone la palabra adivinada con
  // cards como si fuera el juego") — ref/hook PROPIOS, no compartidos con
  // el de arriba: la card de "play" y la de "done" nunca están montadas
  // juntas, pero si reusaran el mismo ref el ResizeObserver quedaría
  // mirando al nodo viejo (desmontado) al cambiar de stage, sin
  // re-engancharse al nuevo.
  const doneWordChars =
    doneStats.guessedWord.length === puzzle.answer.length
      ? doneStats.guessedWord.split("")
      : Array.from({ length: puzzle.answer.length }, () => "");
  const { containerRef: doneWordCardRef, breakPoint: doneWordBreakPoint } = useSyllableWrapBreakpoint(
    puzzle.answer,
    answerTileSize,
    answerTileGap,
  );
  const doneWordRow1 = doneWordBreakPoint !== null ? doneWordChars.slice(0, doneWordBreakPoint) : doneWordChars;
  const doneWordRow2 = doneWordBreakPoint !== null ? doneWordChars.slice(doneWordBreakPoint) : [];

  // Verde si acertó, rojo si no — pedido real: "pero con el resultado"
  // (las cards de la palabra adivinada tienen que reflejar si acertó o
  // no, no quedar siempre en rojo fijo).
  const doneResultColor = finalCorrect ? "#2ecc71" : ACCENT;
  const doneResultBg = finalCorrect ? "#eafaf1" : "#fff5f5";

  function renderDoneTile(ch: string, key: number) {
    return (
      <Box
        key={key}
        sx={{
          width: answerTileSize, height: answerTileSize, borderRadius: "6px",
          border: `2px solid ${doneResultColor}`, backgroundColor: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: 14, color: "#333",
        }}
      >
        {ch || "_"}
      </Box>
    );
  }

  // El teclado virtual es un overlay FIJO abajo de todo (no empuja el
  // contenido) — sin esto, al abrirlo la card de la palabra final queda
  // tapada atrás suyo en vez de quedar visible arriba (reporte real:
  // "cuando abrís el teclado, queda tapada la palabra a adivinar").
  useEffect(() => {
    if (!keyboardOpen) return;
    const id = setTimeout(() => {
      finalWordCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
    return () => clearTimeout(id);
  }, [keyboardOpen, finalWordCardRef]);

  // Al perder las 3 vidas, o al encontrar todas las letras (banderas),
  // ya no queda nada más que hacer en la grilla — abre el teclado solo
  // (dispara el scroll de arriba) para invitar a adivinar la palabra
  // final directo (pedido real: "al mismo tiempo cuando pierde levanta
  // el teclado, y hace scroll a la palabra a adivinar" + "cuando
  // encontrás todas las banderas, tb abrí el teclado y scrollea a la
  // palabra").
  useEffect(() => {
    if (board.phase === "lost" || board.phase === "solved") setKeyboardOpen(true);
  }, [board.phase]);

  function renderAnswerTile(ch: string, key: number) {
    return (
      <Box
        key={key}
        onClick={() => setKeyboardOpen(true)}
        sx={{
          width: answerTileSize, height: answerTileSize, borderRadius: "6px",
          border: `2px solid ${ACCENT}`, backgroundColor: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: 14, color: "#333",
          cursor: "pointer",
        }}
      >
        {ch || "_"}
      </Box>
    );
  }

  return (
    <Layout>
      <Box sx={{ width: "100%", px: { xs: 1.5, md: 2 }, pb: keyboardOpen ? 20 : 2, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ backgroundColor: "#fff", borderRadius: 4, p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
          {stage === "play" && (
            <>
              <Typography sx={{ textAlign: "center", color: "#777", fontSize: 13 }}>
                {t.riskHint}
              </Typography>

              {isMobile && (
                // Una sola píldora partida al medio (no dos botones
                // separados) — el lado activo queda sólido en rojo, el
                // inactivo en gris clarito, con los mismos íconos que se
                // ven en la grilla (la bomba clásica para Revelar, la
                // banderita clásica para Bandera) en vez de los genéricos
                // de lupa/bandera de Material Icons.
                <Box
                  sx={{
                    display: "flex",
                    width: "fit-content",
                    mx: "auto",
                    borderRadius: 999,
                    overflow: "hidden",
                  }}
                >
                  <Box
                    component="button"
                    type="button"
                    onClick={() => handleFlagModeChange(false)}
                    sx={{
                      display: "flex", alignItems: "center", gap: 0.75,
                      border: "none", outline: "none", appearance: "none", cursor: "pointer",
                      px: 2.5, py: 1.1, fontWeight: 800, fontSize: 15, fontFamily: "inherit",
                      backgroundColor: flagMode ? "#eeeeee" : ACCENT,
                      color: flagMode ? "#888" : "#fff",
                    }}
                  >
                    <MineIcon sx={{ fontSize: 21 }} />
                    {t.revealLabel}
                  </Box>
                  <Box
                    component="button"
                    type="button"
                    onClick={() => handleFlagModeChange(true)}
                    sx={{
                      display: "flex", alignItems: "center", gap: 0.75,
                      border: "none", outline: "none", appearance: "none", cursor: "pointer",
                      px: 2.5, py: 1.1, fontWeight: 800, fontSize: 15, fontFamily: "inherit",
                      backgroundColor: flagMode ? ACCENT : "#eeeeee",
                      color: flagMode ? "#fff" : "#888",
                    }}
                  >
                    {t.flagLabel}
                    <ClassicFlagIcon sx={{ fontSize: 21 }} />
                  </Box>
                </Box>
              )}

              {/* Header + grilla comparten un solo marco biselado rojo/
                  blanco (no dos bloques separados) — pedido real: "unido
                  a la grilla tb". */}
              <Box
                sx={{
                  backgroundColor: HIDDEN_BG,
                  borderStyle: "solid",
                  borderWidth: "4px",
                  borderTopColor: BEVEL_LIGHT,
                  borderLeftColor: BEVEL_LIGHT,
                  borderRightColor: BEVEL_DARK,
                  borderBottomColor: BEVEL_DARK,
                  p: "8px",
                }}
              >
                <MinesweeperHeader
                  pendingLetters={combinedWord.length - board.foundLetters.length}
                  lives={board.lives}
                  phase={board.phase}
                  onSmileyClick={handleSmileyClick}
                />

                <Box sx={{ height: "8px" }} />

                <Board
                  grid={board.grid}
                  interactive={board.phase === "playing"}
                  flagMode={flagMode}
                  onReveal={(r, c) => { trackGameStart(); board.revealCell({ r, c }); }}
                  onFlag={(r, c) => { trackGameStart(); board.flagCell({ r, c }); }}
                />
              </Box>

              {board.phase === "solved" && (
                <Typography sx={{ textAlign: "center", color: "#2ecc71", fontWeight: 800 }}>
                  {t.allLettersFound}
                </Typography>
              )}
              {board.phase === "lost" && (
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75, color: ACCENT, fontWeight: 800 }}>
                    <MineIcon sx={{ fontSize: 24 }} />
                    <Typography sx={{ color: "inherit", fontWeight: "inherit", textAlign: "center" }}>
                      {t.outOfLives}
                    </Typography>
                    <MineIcon sx={{ fontSize: 24 }} />
                  </Box>
                  {/* Pedido real: "ponele un botón Ver anuncio para
                      llenar los corazones y dales la oportunidad de
                      renovar las vidas y continuar buscando las letras
                      sin reiniciar" — reemplaza al viejo texto "Arriesgá
                      con lo que encontraste" (única salida antes de
                      esto era probar suerte con la palabra final). */}
                  <Button
                    onClick={refillLivesAd.requestAd}
                    disabled={!refillLivesAd.canShowAd}
                    variant="contained"
                    startIcon={<OndemandVideoRoundedIcon />}
                    sx={{ backgroundColor: ACCENT, fontWeight: 800, borderRadius: 999, px: 3, py: 1, "&:hover": { backgroundColor: "#c0392b" } }}
                  >
                    {refillLivesAd.loadingAd ? "..." : t.refillLivesButton}
                  </Button>
                </Box>
              )}

              <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#333", textAlign: "left" }}>{t.cluesTitle}</Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {puzzle.clueWords.map((word, i) => (
                  <Box
                    key={i}
                    sx={{
                      // Mismo fondo que el botón inactivo "Bandera" del
                      // selector Revelar/Bandera, y borde del mismo gris
                      // que su texto (pedido real: "que las cards de las
                      // pistas tengan el mismo fondo que esa imagen, y
                      // el borde sea el mismo que el color de las
                      // letras").
                      backgroundColor: "#eeeeee",
                      border: "2px solid #888",
                      borderRadius: 2,
                      p: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 0.75,
                    }}
                  >
                    <ClueLetterSlots letters={clueOrders[i]} word={word} />
                  </Box>
                ))}
              </Box>

              <Box
                ref={finalWordCardRef}
                sx={{
                  backgroundColor: "#fff5f5",
                  border: `1px solid ${ACCENT}`,
                  borderRadius: 2,
                  p: 1.5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1,
                  mt: 1,
                }}
              >
                <Typography sx={{ fontWeight: 800, color: "#333", textAlign: "center" }}>
                  {t.finalWordQuestion}
                </Typography>

                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px" }}>
                  <Box sx={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                    {answerRow1.map((ch, i) => renderAnswerTile(ch, i))}
                    {answerRow2.length > 0 && (
                      // Guioncito de corte por sílaba — mismo criterio
                      // visual que enroscaloReact (reporte real: "faltó
                      // el guioncito cuando pones una palabra que no
                      // entra en 2 renglones").
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: answerTileSize, color: "#333", fontWeight: 800, fontSize: 16, ml: "2px" }}>
                        -
                      </Box>
                    )}
                  </Box>
                  {answerRow2.length > 0 && (
                    <Box sx={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                      {answerRow2.map((ch, i) => renderAnswerTile(ch, answerRow1.length + i))}
                    </Box>
                  )}
                </Box>
              </Box>
            </>
          )}

          {stage === "done" && (
            <>
              {/* Encabezado con el resultado del día + datos del juego
                  (fecha y número, "Minados #123") — pedido real: "arriba
                  ponele acertaste la palabra del día, y ponele datos del
                  día y el número de juego". */}
              <Typography sx={{ fontSize: 20, fontWeight: 800, textAlign: "center", color: finalCorrect ? "#2ecc71" : ACCENT }}>
                {finalCorrect ? t.dailyResultCorrect : t.dailyResultWrong}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#999", textAlign: "center", textTransform: "capitalize" }}>
                {isBonus ? puzzleDateLabel : `${puzzleDateLabel} · Minados #${gameNumber}`}
              </Typography>

              {/* El emoji y "¡Correcto!" quedaban redundantes con el
                  encabezado de arriba — pedido real: "sacale el emoji y
                  el correcto". La respuesta NO se revela cuando falló
                  (pedido real: "no le muestres la respuesta") — ahora
                  puede reintentar viendo un video, así que mostrarla
                  acá sería spoilearle el intento siguiente. */}

              {/* Grilla tal como quedó al terminar (pedido real: "mostrar
                  la grilla con el último estado con el que terminó"), no
                  interactiva — nunca más se puede tocar una vez
                  terminado el día. */}
              <Box
                sx={{
                  backgroundColor: HIDDEN_BG,
                  borderStyle: "solid",
                  borderWidth: "4px",
                  borderTopColor: BEVEL_LIGHT,
                  borderLeftColor: BEVEL_LIGHT,
                  borderRightColor: BEVEL_DARK,
                  borderBottomColor: BEVEL_DARK,
                  p: "8px",
                }}
              >
                <Board grid={finalGrid ?? board.grid} interactive={false} flagMode={false} onReveal={() => {}} onFlag={() => {}} />
              </Box>

              {/* Palabra adivinada, con el mismo look de cards que
                  durante el juego — pedido real: "entre el buscaminas y
                  las cards de estadísticas, pone la palabra adivinada
                  con cards como si fuera el juego". */}
              <Box
                ref={doneWordCardRef}
                sx={{
                  backgroundColor: doneResultBg,
                  border: `1px solid ${doneResultColor}`,
                  borderRadius: 2,
                  p: 1.5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                  {doneWordRow1.map((ch, i) => renderDoneTile(ch, i))}
                  {doneWordRow2.length > 0 && (
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: answerTileSize, color: "#333", fontWeight: 800, fontSize: 16, ml: "2px" }}>
                      -
                    </Box>
                  )}
                </Box>
                {doneWordRow2.length > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "center", gap: "5px" }}>
                    {doneWordRow2.map((ch, i) => renderDoneTile(ch, doneWordRow1.length + i))}
                  </Box>
                )}
              </Box>

              {/* Estadísticas de la partida (pedido real: "un contador
                  por día de cuántas veces reinició el buscavidas... y
                  estadísticas de las minas y pistas encontradas" +
                  "como ahora podés recargar vidas... sumá una card más
                  con las vidas usadas"). */}
              <Box sx={{ display: "flex", justifyContent: "center", gap: 0.75, width: "100%" }}>
                {[
                  { label: t.statsRestartsLabel, value: String(doneStats.restartCount) },
                  { label: t.statsLivesLabel, value: String(doneStats.livesUsed) },
                  { label: t.statsLettersLabel, value: `${doneStats.lettersFound}/${combinedWord.length}` },
                  { label: t.statsCluesLabel, value: `${doneStats.cluesFound}/${puzzle.clueWords.length}` },
                ].map((stat, i) => (
                  <Box
                    key={i}
                    sx={{
                      flex: 1,
                      backgroundColor: "#eeeeee",
                      border: "2px solid #888",
                      borderRadius: 2,
                      p: 0.75,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 0.25,
                    }}
                  >
                    <Typography sx={{ fontWeight: 800, fontSize: 17, color: "#333" }}>{stat.value}</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 10, color: "#777", textAlign: "center" }}>{stat.label}</Typography>
                  </Box>
                ))}
              </Box>

              {/* Si falló, el botón de compartir se reemplaza por el de
                  reintentar viendo un video — pedido real: "si erró
                  cambia el botón de compartir por ver video para jugar
                  de vuelta y elimina el popup" (el popup se abría solo
                  una vez; si lo cerrabas sin querer no había forma de
                  volver a verlo). */}
              {finalCorrect ? (
                <Button
                  onClick={handleShareResult}
                  disabled={sharingResult}
                  variant="contained"
                  sx={{ backgroundColor: "#333", fontWeight: 800, borderRadius: 999, py: 1.2, opacity: sharingResult ? 0.6 : 1 }}
                >
                  {copied ? t.copiedLabel : t.shareButton}
                </Button>
              ) : (
                <Button
                  onClick={retryDayAd.requestAd}
                  disabled={!retryDayAd.canShowAd}
                  variant="contained"
                  startIcon={<OndemandVideoRoundedIcon />}
                  sx={{ backgroundColor: ACCENT, fontWeight: 800, borderRadius: 999, py: 1.2, "&:hover": { backgroundColor: "#c0392b" } }}
                >
                  {retryDayAd.loadingAd ? "..." : t.watchVideoRetryButton}
                </Button>
              )}

              {/* Aviso hacia el set bonus — solo si no estás ya jugando
                  uno, y solo si ya está desbloqueado (jugaste todos los
                  días disponibles de la semana): pedido real: "si la
                  gente se copa, acuda mediante un aviso a los juegos
                  bonus". */}
              {!isBonus && isBonusUnlocked(currentLanguage) && (
                <Box
                  sx={{
                    backgroundColor: "#fff5f5",
                    border: `1px dashed ${ACCENT}`,
                    borderRadius: 2,
                    p: 1.5,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                    width: "100%",
                  }}
                >
                  <Typography sx={{ fontWeight: 800, color: "#333", textAlign: "center", fontSize: 14 }}>
                    {t.bonusInviteTitle}
                  </Typography>
                  <Button
                    onClick={() => navigate("/game?day=bonus")}
                    variant="outlined"
                    sx={{ borderColor: ACCENT, color: ACCENT, fontWeight: 800, borderRadius: 999 }}
                  >
                    {t.bonusInviteButton}
                  </Button>
                </Box>
              )}

              <Button onClick={() => navigate("/")} sx={{ color: "#777", fontWeight: 700 }}>
                {t.backHome}
              </Button>

              <HouseAdBanner slot="minados-gameover-banner" gameSlug="minados" locale={currentLanguage} />
            </>
          )}
        </Box>

        {stage === "play" && (
          <>
            <HouseAdBanner slot="minados-game-banner" gameSlug="minados" locale={currentLanguage} />
            <HowToPlayCollapse title={t.howToPlayTitle} body={t.howToPlayBodyGame} />
          </>
        )}
      </Box>

      {stage === "play" && (
        <VirtualKeyboard onKeyPress={handleKeyInput} open={keyboardOpen} onClose={() => setKeyboardOpen(false)} />
      )}

      <RewardedAdModal
        locale={currentLanguage}
        open={refillLivesAd.showingAd}
        adCreative={refillLivesAd.adCreative}
        canConfirmReward={refillLivesAd.canConfirmReward}
        secondsUntilCanConfirm={refillLivesAd.secondsUntilCanConfirm}
        onConfirm={refillLivesAd.handleAdWatched}
        onSkip={refillLivesAd.handleAdSkipped}
        onImageClick={refillLivesAd.handleImageClick}
        confirmLabel={t.rewardedAdConfirmButton}
        skipLabel={t.rewardedAdSkipButton}
        waitLabel={t.rewardedAdWaitLabel}
      />

      <RewardedAdModal
        locale={currentLanguage}
        open={retryDayAd.showingAd}
        adCreative={retryDayAd.adCreative}
        canConfirmReward={retryDayAd.canConfirmReward}
        secondsUntilCanConfirm={retryDayAd.secondsUntilCanConfirm}
        onConfirm={retryDayAd.handleAdWatched}
        onSkip={retryDayAd.handleAdSkipped}
        onImageClick={retryDayAd.handleImageClick}
        confirmLabel={t.rewardedAdConfirmButton}
        skipLabel={t.rewardedAdSkipButton}
        waitLabel={t.rewardedAdWaitLabel}
      />
    </Layout>
  );
}
