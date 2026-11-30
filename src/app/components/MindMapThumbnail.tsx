import React, { useMemo } from 'react';

// Same branch colours as the full mind map
const PALETTE = ['#22a06b', '#d63a3a', '#0ea5e9', '#7c4a3a', '#8b5cf6', '#f97316', '#ec4899', '#84cc16'];

interface MindMapThumbnailProps {
  /** Varies the branch layout so cards don't all look identical */
  seed: string;
  className?: string;
}

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Decorative miniature of the meeting's mind map: a root line on the left,
 * curved coloured branches and short underline "labels", in the same style
 * as the full mind map on the meeting page.
 */
export function MindMapThumbnail({ seed, className = '' }: MindMapThumbnailProps) {
  const { edges, lines, dots } = useMemo(() => {
    const h = hash(seed);
    const W = 120;
    const H = 90;
    const rootY = H / 2;
    const rootEnd = 30;
    const branchCount = 3 + (h % 2); // 3 or 4 branches
    const edges: { d: string; color: string }[] = [];
    const lines: { x1: number; x2: number; y: number; color: string; w: number }[] = [
      { x1: 6, x2: rootEnd, y: rootY, color: '#2563eb', w: 1.8 },
    ];
    const dots: { x: number; y: number; color: string }[] = [{ x: rootEnd, y: rootY, color: '#2563eb' }];

    let colour = h % PALETTE.length;
    for (let b = 0; b < branchCount; b++) {
      const by = 12 + (b * (H - 24)) / (branchCount - 1);
      const bx = 50;
      const bLen = 16 + ((h >> (b + 2)) % 8);
      const color = PALETTE[colour++ % PALETTE.length];
      const dx = (bx - rootEnd) * 0.55;
      edges.push({ d: `M ${rootEnd} ${rootY} C ${rootEnd + dx} ${rootY}, ${bx - dx} ${by}, ${bx} ${by}`, color });
      lines.push({ x1: bx, x2: bx + bLen, y: by, color, w: 1.3 });
      dots.push({ x: bx + bLen, y: by, color });

      // Two or three leaves per branch
      const leaves = 2 + ((h >> (b + 5)) % 2);
      for (let l = 0; l < leaves; l++) {
        const ly = by + (l - (leaves - 1) / 2) * 7;
        const lx = bx + bLen + 14;
        const lLen = 14 + ((h >> (b * 3 + l)) % 14);
        const leafColor = PALETTE[colour++ % PALETTE.length];
        const ldx = (lx - (bx + bLen)) * 0.55;
        edges.push({
          d: `M ${bx + bLen} ${by} C ${bx + bLen + ldx} ${by}, ${lx - ldx} ${ly}, ${lx} ${ly}`,
          color: leafColor,
        });
        lines.push({ x1: lx, x2: Math.min(lx + lLen, W - 4), y: ly, color: leafColor, w: 1 });
      }
    }
    return { edges, lines, dots };
  }, [seed]);

  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {edges.map((e, i) => (
        <path key={`e${i}`} d={e.d} fill="none" stroke={e.color} strokeWidth={1} />
      ))}
      {lines.map((l, i) => (
        <line key={`l${i}`} x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} stroke={l.color} strokeWidth={l.w} strokeLinecap="round" />
      ))}
      {dots.map((d, i) => (
        <circle key={`d${i}`} cx={d.x} cy={d.y} r={2} fill="#fff" stroke={d.color} strokeWidth={1} />
      ))}
    </svg>
  );
}
