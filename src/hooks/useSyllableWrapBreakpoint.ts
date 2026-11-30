import { useEffect, useRef, useState } from "react";
import { getRecommendedBreakPoint, getSyllableBreakPoint } from "../utils/syllableBreak";

// Mide con ResizeObserver el ancho REAL del contenedor de casillas (no
// el de la ventana con una constante inventada) y devuelve en qué
// posición de `word` cortar a una segunda fila, siempre en un límite de
// sílaba — mismo "plugin" que enroscaloReact, ahora compartido entre la
// palabra final y las pistas (pedido real: "a las pistas tb aplicale la
// separación en sílabas").
export function useSyllableWrapBreakpoint(word: string, tileSize: number, gap: number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(300);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setContainerWidth(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const charsPerRow = Math.max(4, Math.floor((containerWidth + gap) / (tileSize + gap)));
  const maxChunkLength = Math.max(2, charsPerRow - 1);
  const breakPoint =
    word.length > charsPerRow
      ? (getSyllableBreakPoint(word, maxChunkLength) ?? getRecommendedBreakPoint(word.split(""), maxChunkLength))
      : null;

  return { containerRef, breakPoint };
}
