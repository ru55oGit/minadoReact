import Box from "@mui/material/Box";
import { useSyllableWrapBreakpoint } from "../../hooks/useSyllableWrapBreakpoint";

// Mismo estilo que las casillas de letra de enroscaloReact/imaginaloReact
// (fondo blanco, borde azul marino, sombrita).
const BORDER = "#1f2f64";
const FILL = "#ffffff";
const TILE = 28;
const GAP = 5;

interface ClueLetterSlotsProps {
  // Una celda por letra de la palabra, YA en su posición correcta — "_"
  // (string vacío) en las que todavía no se encontraron. Con las 4 pistas
  // compartiendo una sola grilla es más difícil completar una pista
  // entera, así que ya no alcanza con mostrarlas en orden de
  // descubrimiento (habría que reordenarlas a mano): cada letra
  // reclamada aparece directo en el lugar que le corresponde dentro de
  // la palabra.
  letters: string[];
  // La palabra REAL de esta pista (mismo largo que `letters`) — hace
  // falta completa, no solo las letras ya encontradas, para que el
  // corte por sílaba caiga en un límite real y no en cualquier letra.
  word: string;
}

function renderTile(letter: string, key: number) {
  return (
    <Box
      key={key}
      sx={{
        width: TILE,
        height: TILE,
        borderRadius: 1,
        border: `2px solid ${BORDER}`,
        backgroundColor: FILL,
        boxShadow: "0 4px 10px rgba(0,0,0,0.18)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        pb: "2px",
        fontWeight: 800,
        fontSize: 14,
        color: "#111827",
      }}
    >
      {letter || "_"}
    </Box>
  );
}

export default function ClueLetterSlots({ letters, word }: ClueLetterSlotsProps) {
  const { containerRef, breakPoint } = useSyllableWrapBreakpoint(word, TILE, GAP);
  const row1 = breakPoint !== null ? letters.slice(0, breakPoint) : letters;
  const row2 = breakPoint !== null ? letters.slice(breakPoint) : [];

  return (
    <Box ref={containerRef} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: `${GAP}px`, width: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "center", gap: `${GAP}px` }}>
        {row1.map((letter, i) => renderTile(letter, i))}
        {row2.length > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: TILE, color: "#333", fontWeight: 800, fontSize: 16, ml: "2px" }}>
            -
          </Box>
        )}
      </Box>
      {row2.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", gap: `${GAP}px` }}>
          {row2.map((letter, i) => renderTile(letter, row1.length + i))}
        </Box>
      )}
    </Box>
  );
}
