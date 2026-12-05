import { useEffect, useState, type ReactNode } from "react";
import Box from "@mui/material/Box";
import ClassicFlagIcon from "../icons/ClassicFlagIcon";
import MineIcon from "../icons/MineIcon";
import SmileyIcon from "../icons/SmileyIcon";
import HeartIcon from "../icons/HeartIcon";
import { useLanguage } from "../../i18n/LanguageContext";
import { BEVEL_LIGHT, BEVEL_DARK, HIDDEN_BG, REVEALED_BG, FOUND_BG, EXPLODED_BG, NUMBER_COLORS } from "../boardTheme";

// Vidriera animada de la Home: un tablero chico con el MISMO look final
// del juego real (bisel clásico rojo/blanco, íconos propios) que se
// "juega solo" en loop — revela números y banderas de a poco, y a medida
// que avanza va completando dos palabras-pista de ejemplo abajo (pedido
// real: "reemplazalo esa grilla vieja por una final... hace una
// animación que juego al buscaminas, y revele las 3 letras que faltan en
// las cards"). Las dos palabras salen de la traducción (t.previewWord1/2)
// — NO quedan fijas en español (reporte real: "internacionaliza el
// cambiar palabras").
// 6x6 en vez de 5x5 — pedido real: "agregá una fila y una columna a la
// grilla para que se achiquen, están muy grandes" (el ancho del marco es
// fijo, así que más celdas = cada una más chica). Las posiciones de
// FRAMES (números/banderas/explosión) quedan igual, sin reacomodar: caen
// todas en el cuadrante superior izquierdo de las 6x6, la fila y columna
// nuevas quedan ocultas sin usar.
const GRID = 6;

// 3 pasos de revelado en total (2 blancos de la card 1 + 1 de la card 2)
// — el orden intercala las dos cards para que se vea que "van avanzando
// juntas".
const REVEAL_ORDER: Array<{ card: 1 | 2 }> = [{ card: 1 }, { card: 2 }, { card: 1 }];

interface Frame {
  numbers: Array<{ r: number; c: number; n: number }>;
  flags: Array<{ r: number; c: number }>;
  exploded?: { r: number; c: number };
  lettersRevealed: number;
  holdMs: number;
}

const FULL_NUMBERS = [{ r: 0, c: 3, n: 2 }, { r: 2, c: 0, n: 1 }, { r: 3, c: 4, n: 1 }, { r: 1, c: 4, n: 1 }];
const FULL_FLAGS = [{ r: 1, c: 1 }, { r: 3, c: 2 }, { r: 4, c: 0 }];

const FRAMES: Frame[] = [
  { numbers: [], flags: [], lettersRevealed: 0, holdMs: 900 },
  { numbers: [{ r: 0, c: 3, n: 2 }], flags: [], lettersRevealed: 0, holdMs: 700 },
  { numbers: [{ r: 0, c: 3, n: 2 }, { r: 2, c: 0, n: 1 }], flags: [{ r: 1, c: 1 }], lettersRevealed: 1, holdMs: 900 },
  { numbers: [{ r: 0, c: 3, n: 2 }, { r: 2, c: 0, n: 1 }, { r: 3, c: 4, n: 1 }], flags: [{ r: 1, c: 1 }], lettersRevealed: 1, holdMs: 600 },
  { numbers: [{ r: 0, c: 3, n: 2 }, { r: 2, c: 0, n: 1 }, { r: 3, c: 4, n: 1 }], flags: [{ r: 1, c: 1 }, { r: 3, c: 2 }], lettersRevealed: 2, holdMs: 900 },
  { numbers: [{ r: 0, c: 3, n: 2 }, { r: 2, c: 0, n: 1 }, { r: 3, c: 4, n: 1 }, { r: 1, c: 4, n: 1 }], flags: [{ r: 1, c: 1 }, { r: 3, c: 2 }], lettersRevealed: 2, holdMs: 600 },
  { numbers: FULL_NUMBERS, flags: FULL_FLAGS, lettersRevealed: 3, holdMs: 1700 },
  // Último cuadro antes de reiniciar el loop: una bomba explota (pedido
  // real: "que el último estado antes de reiniciar sea una bomba que
  // explota") — misma celda roja/amarilla que en el tablero real.
  { numbers: FULL_NUMBERS, flags: FULL_FLAGS, exploded: { r: 2, c: 2 }, lettersRevealed: 3, holdMs: 900 },
];

function revealedBlanksForCard(card: 1 | 2, lettersRevealed: number): number {
  return REVEAL_ORDER.slice(0, lettersRevealed).filter((step) => step.card === card).length;
}

function buildCardDisplay(word: string, blanks: number[], revealedBlanks: number): string {
  const stillBlank = new Set(blanks.slice(revealedBlanks));
  return word
    .split("")
    .map((ch, i) => (stillBlank.has(i) ? "_" : ch))
    .join("");
}

// Contador de minas de juguete para la vidriera: baja de a uno por cada
// bandera "acertada" de la animación, nunca llega a representar un
// conteo real.
const DEMO_PENDING_START = 9;

// Versión achicada del header real del buscaminas (MinesweeperHeader) —
// a escala completa no entraba en los 220px de la vidriera (pedido real:
// "ponele el header del buscaminas... achicala un poquito para que
// entre"), así que acá son medidas propias, más chicas, en vez de
// reusar los breakpoints del header real (pensados para el ancho de
// pantalla real, no para este recuadro fijo).
function MiniLedScreen({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: "flex", alignItems: "center", justifyContent: "center",
        boxSizing: "border-box",
        backgroundColor: "#200000",
        border: "2px solid",
        borderTopColor: "#7b7b7b", borderLeftColor: "#7b7b7b",
        borderRightColor: "#ffffff", borderBottomColor: "#ffffff",
        px: "4px", gap: "2px",
        width: 60, height: 22,
      }}
    >
      {children}
    </Box>
  );
}

// Tamaños pensados para llenar bien el ancho del marco (antes quedaban
// muy chicos frente a las celdas de la grilla, con huecos grandes entre
// los tres elementos — reporte real: "queda desproporcionado el tamaño
// de la grilla con respecto al header").
function MiniHeader({ pending, lives, exploded }: { pending: number; lives: number; exploded: boolean }) {
  const digits = String(Math.max(0, pending)).padStart(3, "0").split("");
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <MiniLedScreen>
        {digits.map((digit, i) => (
          <Box key={i} sx={{ width: 11, textAlign: "center", fontFamily: "monospace", fontWeight: 800, fontSize: 14, color: "#ff3b3b" }}>
            {digit}
          </Box>
        ))}
      </MiniLedScreen>

      <Box
        sx={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 26, height: 26, boxSizing: "border-box",
          backgroundColor: HIDDEN_BG,
          borderStyle: "solid", borderWidth: "2px",
          borderTopColor: BEVEL_LIGHT, borderLeftColor: BEVEL_LIGHT,
          borderRightColor: BEVEL_DARK, borderBottomColor: BEVEL_DARK,
        }}
      >
        <SmileyIcon mood={exploded ? "sad" : "happy"} sx={{ fontSize: 20 }} />
      </Box>

      <MiniLedScreen>
        {Array.from({ length: 3 }, (_, i) => (
          <HeartIcon key={i} filled={i < lives} sx={{ fontSize: 13, color: i < lives ? "#ff3b3b" : "#5a2020" }} />
        ))}
      </MiniLedScreen>
    </Box>
  );
}

function CardPreview({ text }: { text: string }) {
  return (
    <Box sx={{ display: "flex", gap: "4px", justifyContent: "center" }}>
      {text.split("").map((ch, i) => (
        <Box
          key={i}
          sx={{
            width: 22, height: 26, borderRadius: "4px",
            border: "2px solid #1f2f64", backgroundColor: "#fff",
            boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: 13, color: "#111827",
          }}
        >
          {ch === "_" ? "" : ch}
        </Box>
      ))}
    </Box>
  );
}

export default function HomePreviewBoard() {
  const { t } = useLanguage();
  const [frameIndex, setFrameIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  // previewWord1 revela su primera y su última letra (2 blancos);
  // previewWord2 revela solo la primera (1 blanco) — calculado por
  // posición, no por índice fijo, para que funcione sin importar el
  // largo real de la palabra en cada idioma.
  const card1Word = t.previewWord1;
  const card1Blanks = [0, card1Word.length - 1];
  const card2Word = t.previewWord2;
  const card2Blanks = [0];

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
  }, []);

  useEffect(() => {
    // Con reduced-motion, se queda quieto en el cuadro de las palabras ya
    // completas (el anteúltimo — el último es la bomba explotando, un
    // mal estado para dejar fijo) en vez de animar en loop sin parar.
    if (reducedMotion) {
      setFrameIndex(FRAMES.length - 2);
      return;
    }
    const frame = FRAMES[frameIndex];
    const id = setTimeout(() => {
      setFrameIndex((i) => (i + 1) % FRAMES.length);
    }, frame.holdMs);
    return () => clearTimeout(id);
  }, [frameIndex, reducedMotion]);

  const frame = FRAMES[frameIndex];
  const numberAt = new Map(frame.numbers.map((n) => [`${n.r}-${n.c}`, n.n]));
  const flagAt = new Set(frame.flags.map((f) => `${f.r}-${f.c}`));
  const explodedKey = frame.exploded ? `${frame.exploded.r}-${frame.exploded.c}` : null;

  const card1Text = buildCardDisplay(card1Word, card1Blanks, revealedBlanksForCard(1, frame.lettersRevealed));
  const card2Text = buildCardDisplay(card2Word, card2Blanks, revealedBlanksForCard(2, frame.lettersRevealed));
  const pending = DEMO_PENDING_START - frame.flags.length;
  const lives = frame.exploded ? 2 : 3;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
      <Box
        sx={{
          backgroundColor: HIDDEN_BG,
          borderStyle: "solid",
          borderWidth: "4px",
          borderTopColor: BEVEL_LIGHT,
          borderLeftColor: BEVEL_LIGHT,
          borderRightColor: BEVEL_DARK,
          borderBottomColor: BEVEL_DARK,
          p: "6px",
          width: "100%",
          // Bajado de 220 a 190: con el header adentro, 220 hacía que
          // toda la card de "hoy" se alargara de más en el celular
          // (reporte real: "alarga la card de juego de la home").
          maxWidth: 190,
        }}
      >
        <MiniHeader pending={pending} lives={lives} exploded={!!frame.exploded} />
        <Box sx={{ height: "4px" }} />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`,
            gridAutoRows: "minmax(0, 1fr)",
            aspectRatio: "1 / 1",
          }}
        >
          {Array.from({ length: GRID }, (_, r) =>
            Array.from({ length: GRID }, (_, c) => {
              const key = `${r}-${c}`;
              const number = numberAt.get(key);
              const isFlag = flagAt.has(key);
              const isExploded = explodedKey === key;
              const isRevealed = number !== undefined;
              const isSunken = isRevealed || isFlag || isExploded;
              return (
                <Box
                  key={key}
                  sx={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    // width/height 100% + boxSizing:border-box: sin esto,
                    // el borde entra a sumar al tamaño total de la celda
                    // (content-box) en vez de quedar adentro, y como el
                    // borde cambia de grosor entre oculta (2px) y
                    // revelada (1px), la celda "saltaba" de tamaño al
                    // cambiar de estado — mismo bug ya resuelto en el
                    // tablero real (Board/index.tsx), acá se me había
                    // escapado.
                    width: "100%",
                    height: "100%",
                    boxSizing: "border-box",
                    borderStyle: "solid",
                    borderWidth: isSunken ? "1px" : "2px",
                    borderTopColor: isSunken ? BEVEL_DARK : BEVEL_LIGHT,
                    borderLeftColor: isSunken ? BEVEL_DARK : BEVEL_LIGHT,
                    borderRightColor: isSunken ? BEVEL_LIGHT : BEVEL_DARK,
                    borderBottomColor: isSunken ? BEVEL_LIGHT : BEVEL_DARK,
                    backgroundColor: isExploded ? EXPLODED_BG : isFlag ? FOUND_BG : isRevealed ? REVEALED_BG : HIDDEN_BG,
                    fontWeight: 800,
                    fontSize: 13,
                    fontFamily: "monospace",
                    color: number ? NUMBER_COLORS[number] : "transparent",
                    transition: "background-color 0.3s ease",
                  }}
                >
                  {isExploded && <MineIcon sx={{ fontSize: 15 }} />}
                  {isFlag && !isExploded && <ClassicFlagIcon sx={{ fontSize: 15 }} />}
                  {isRevealed && !isFlag && !isExploded && number}
                </Box>
              );
            }),
          )}
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, alignItems: "center" }}>
        <CardPreview text={card1Text} />
        <CardPreview text={card2Text} />
      </Box>
    </Box>
  );
}
