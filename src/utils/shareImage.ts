// Redibuja el resultado de la partida en un canvas para compartirlo como
// imagen (navigator.share({ files: [...] })). No se clona el DOM real: los
// estilos de MUI (className hasheado por Emotion) no viajan a un canvas de
// forma confiable entre navegadores — mismo criterio que el resto del hub
// (ver shareImage.ts de encastraloReact/viborealoReact/enroscaloReact). La
// palabra encontrada NUNCA se dibuja acá — pedido real: "reemplaza la
// palabra encontrada para no spoilearla, por www.minados.com" — ese texto
// ocupa el lugar donde en pantalla va la palabra, no solo el título.
import { MinadoGrid } from "../game/types";
import { HIDDEN_BG, REVEALED_BG, FOUND_BG, EXPLODED_BG, NUMBER_COLORS } from "../components/boardTheme";

// Réplica a escala de MineIcon.tsx (viewBox 24x24: mástil de 8 púas +
// cuerpo negro + brillito blanco) — pedido real: "las bombas sean como
// las de las grillas y no solo un circulito".
function drawMineIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "#000";
  ctx.lineCap = "round";
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(0, -9.5 * s);
  ctx.lineTo(0, 9.5 * s);
  ctx.moveTo(-9.5 * s, 0);
  ctx.lineTo(9.5 * s, 0);
  ctx.moveTo(-6.5 * s, -6.5 * s);
  ctx.lineTo(6.5 * s, 6.5 * s);
  ctx.moveTo(6.5 * s, -6.5 * s);
  ctx.lineTo(-6.5 * s, 6.5 * s);
  ctx.stroke();

  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(0, 0, 6 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(-2.3 * s, -2.3 * s, 1.3 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Mismo degradé que el fondo de toda la app (ver Layout/index.tsx), no un
// color aparte inventado para esta imagen.
const BG_GRADIENT_FROM = "#a34747";
const BG_GRADIENT_TO = "#F44336";
const COLOR_WHITE = "#ffffff";
const COLOR_MUTED = "rgba(255, 255, 255, 0.72)";

export interface MinadosShareLabels {
  resultLine: string; // t.dailyResultCorrect / t.dailyResultWrong
  dateLine: string; // "domingo, 29 de noviembre · Minados #698"
  restartsLabel: string;
  lettersLabel: string;
  cluesLabel: string;
}

export interface MinadosShareStats {
  restartCount: number;
  lettersFound: number;
  lettersTotal: number;
  cluesFound: number;
  cluesTotal: number;
}

export async function buildMinadosResultPngFile(
  grid: MinadoGrid,
  correct: boolean,
  labels: MinadosShareLabels,
  stats: MinadosShareStats,
  filename: string,
): Promise<File | null> {
  const width = 420;
  const padding = 20;
  const gridRows = grid.length;
  const gridCols = grid[0]?.length ?? 0;
  const cell = Math.floor((width - padding * 2) / Math.max(1, gridCols));
  const gridWidth = cell * gridCols;
  const gridHeight = cell * gridRows;
  const gridX = Math.round((width - gridWidth) / 2);

  const headerHeight = 150;
  const cardTop = headerHeight;
  const cardInnerPadding = 14;
  const statsHeight = 54;
  const cardHeight = cardInnerPadding * 2 + gridHeight + statsHeight;
  const height = cardTop + cardHeight + padding;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Fondo: degradé de marca a todo el ancho/alto, sin bordes redondeados.
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, BG_GRADIENT_FROM);
  gradient.addColorStop(1, BG_GRADIENT_TO);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Acá iría la palabra encontrada — en su lugar, SIEMPRE la URL (pedido
  // real explícito: no spoilear, reemplazar por www.minados.com).
  ctx.fillStyle = COLOR_WHITE;
  ctx.font = "bold 30px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("www.minados.com", width / 2, 42);

  ctx.font = "bold 18px sans-serif";
  ctx.fillStyle = correct ? "#baf5d2" : "#ffd9d4";
  ctx.fillText(labels.resultLine, width / 2, 76);

  ctx.font = "600 13px sans-serif";
  ctx.fillStyle = COLOR_MUTED;
  ctx.fillText(labels.dateLine, width / 2, 100);

  // Card blanca detrás de la grilla + estadísticas.
  ctx.fillStyle = COLOR_WHITE;
  roundRectPath(ctx, padding, cardTop, width - padding * 2, cardHeight, 16);
  ctx.fill();

  // Grilla: mismos colores que el tablero real (boardTheme.ts), sin el
  // bisel 3D — una foto plana alcanza para un resultado, no hace falta
  // replicar el relieve de Windows acá.
  const gridY = cardTop + cardInnerPadding;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.round(cell * 0.5)}px monospace`;
  for (let r = 0; r < gridRows; r += 1) {
    for (let c = 0; c < gridCols; c += 1) {
      const gridCell = grid[r][c];
      const x = gridX + c * cell;
      const y = gridY + r * cell;
      const bg =
        gridCell.state === "exploded" ? EXPLODED_BG
        : gridCell.state === "found" ? FOUND_BG
        : gridCell.state === "revealed" ? REVEALED_BG
        : HIDDEN_BG;
      ctx.fillStyle = bg;
      ctx.fillRect(x, y, cell, cell);
      // Gris neutro semitransparente: se ve tanto sobre el rojo de las
      // celdas ocultas como sobre el blanco de las reveladas — el blanco
      // semitransparente de antes quedaba invisible ahí, así que los
      // números parecían sueltos sin separación entre celdas (pedido
      // real: "que se vean las separaciones en la grilla").
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);

      if (gridCell.state === "revealed" && gridCell.adjacent) {
        ctx.fillStyle = NUMBER_COLORS[gridCell.adjacent] ?? "#333333";
        ctx.fillText(String(gridCell.adjacent), x + cell / 2, y + cell / 2 + 1);
      } else if (gridCell.state === "found") {
        // Banderita simplificada: un triángulo rojo sobre un mástil
        // negro — mismo espíritu que ClassicFlagIcon, sin importar el
        // SVG real (un <canvas> no puede usar <SvgIcon>).
        const mastX = x + cell * 0.38;
        ctx.strokeStyle = "#000";
        ctx.lineWidth = Math.max(1, cell * 0.08);
        ctx.beginPath();
        ctx.moveTo(mastX, y + cell * 0.2);
        ctx.lineTo(mastX, y + cell * 0.82);
        ctx.stroke();
        ctx.fillStyle = "#d32f2f";
        ctx.beginPath();
        ctx.moveTo(mastX, y + cell * 0.22);
        ctx.lineTo(x + cell * 0.78, y + cell * 0.38);
        ctx.lineTo(mastX, y + cell * 0.54);
        ctx.closePath();
        ctx.fill();
      } else if (gridCell.state === "exploded") {
        drawMineIcon(ctx, x + cell / 2, y + cell / 2, cell * 0.8);
      }
    }
  }

  // Estadísticas, como 3 chips iguales al resto del hub.
  const statsY = gridY + gridHeight + 14;
  const statChips = [
    `${labels.restartsLabel}: ${stats.restartCount}`,
    `${labels.lettersLabel}: ${stats.lettersFound}/${stats.lettersTotal}`,
    `${labels.cluesLabel}: ${stats.cluesFound}/${stats.cluesTotal}`,
  ];
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chipGap = 8;
  const chipWidths = statChips.map((label) => ctx.measureText(label).width + 16);
  const totalChipsWidth = chipWidths.reduce((a, b) => a + b, 0) + chipGap * (statChips.length - 1);
  let chipX = (width - totalChipsWidth) / 2;
  const chipHeight = 30;
  statChips.forEach((label, i) => {
    const chipWidth = chipWidths[i];
    ctx.fillStyle = "#eeeeee";
    roundRectPath(ctx, chipX, statsY, chipWidth, chipHeight, 8);
    ctx.fill();
    ctx.strokeStyle = "#888";
    ctx.lineWidth = 1;
    roundRectPath(ctx, chipX, statsY, chipWidth, chipHeight, 8);
    ctx.stroke();
    ctx.fillStyle = "#333333";
    ctx.fillText(label, chipX + chipWidth / 2, statsY + chipHeight / 2 + 1);
    chipX += chipWidth + chipGap;
  });

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return null;

  return new File([blob], filename, { type: "image/png" });
}
