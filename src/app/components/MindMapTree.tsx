import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minus } from 'lucide-react';
import { Icons } from './Icons';

export interface MindMapNode {
  id: string;
  label: string;
  /** Set on nodes that name a person; tapping them calls onNameClick */
  speakerId?: string;
  children?: MindMapNode[];
}

interface MindMapTreeProps {
  root: MindMapNode;
  /** Shown in the full-screen header */
  title?: string;
  onNameClick?: (speakerId: string) => void;
}

// Branch colours, cycled per edge like a hand-drawn mind map
const PALETTE = ['#22a06b', '#d63a3a', '#0ea5e9', '#7c4a3a', '#8b5cf6', '#f97316', '#ec4899', '#84cc16', '#2563eb', '#64748b'];

const FONT_SIZE = 13;
const ROOT_FONT_SIZE = 14;
const ROW = 28; // vertical space per visible leaf
const GAP_X = 28; // horizontal gap between a node's line end and its children
const PAD = 16;
// Smallest zoom the map opens at, so 13px labels stay around 8px or larger
const MIN_ZOOM = 0.6;
// Long labels wrap onto extra lines instead of widening the whole map
const MAX_LABEL_W = 120;
const LINE_H = 15;
const DOT_R = 4.5;

interface Positioned {
  node: MindMapNode;
  depth: number;
  x: number; // start of the underline
  y: number; // underline y
  width: number; // underline length
  color: string;
  /** Label split into lines that fit MAX_LABEL_W */
  lines: string[];
  parent?: Positioned;
  hasChildren: boolean;
  collapsed: boolean;
}

/** Greedy word wrap of a label to the given width */
function wrapLabel(text: string, size: number, bold: boolean, max: number): string[] {
  if (textWidth(text, size, bold) <= max) return [text];
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next, size, bold) > max) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

let measureCtx: CanvasRenderingContext2D | null = null;
function textWidth(text: string, size: number, bold: boolean) {
  if (typeof document === 'undefined') return text.length * size * 0.55;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * size * 0.55;
  const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
  measureCtx.font = `${bold ? 600 : 400} ${size}px ${family}`;
  return measureCtx.measureText(text).width;
}

/**
 * Horizontal mind map: root on the left, curved coloured branches, every
 * label sitting on its own underline and a small circle where a node splits.
 * Labels are real SVG text; tap a circle to collapse or expand that branch.
 */
export function MindMapTree({ root, title = 'Mind map', onNameClick }: MindMapTreeProps) {
  const [isFull, setIsFull] = useState(false);
  // Deeper branches (e.g. each owner's tasks) start closed so the overview
  // fits a phone screen at a readable size; tap a circle to open them
  const [collapsed, setCollapsed] = useState<Set<string>>(() => {
    const ids = new Set<string>();
    const walk = (n: MindMapNode, depth: number) => {
      if (depth >= 2 && n.children?.length) ids.add(n.id);
      n.children?.forEach((c) => walk(c, depth + 1));
    };
    walk(root, 0);
    return ids;
  });
  const [zoom, setZoom] = useState(1);
  // Opens fitted to the screen width; manual zoom turns this off until "Fit"
  const [autoFit, setAutoFit] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const layout = useMemo(() => {
    const nodes: Positioned[] = [];
    let cursorY = PAD + 22;
    let colorIndex = 0;
    const fontOf = (depth: number) => (depth === 0 ? ROOT_FONT_SIZE : FONT_SIZE);
    const linesOf = (n: MindMapNode, depth: number) =>
      depth === 0 ? [n.label] : wrapLabel(n.label, fontOf(depth), depth <= 1, MAX_LABEL_W);
    const lineWidth = (lines: string[], depth: number) =>
      Math.max(...lines.map((l) => textWidth(l, fontOf(depth), depth <= 1))) + 12;

    // Column x per depth comes from the widest label at the previous depth
    const widths: number[] = [];
    const visit = (n: MindMapNode, depth: number) => {
      const w = lineWidth(linesOf(n, depth), depth);
      widths[depth] = Math.max(widths[depth] ?? 0, w);
      if (!collapsed.has(n.id)) n.children?.forEach((c) => visit(c, depth + 1));
    };
    visit(root, 0);
    const columnX: number[] = [PAD];
    for (let d = 1; d < widths.length; d++) columnX[d] = columnX[d - 1] + widths[d - 1] + GAP_X;

    const place = (n: MindMapNode, depth: number, parent: Positioned | undefined, color: string): Positioned => {
      const isCollapsed = collapsed.has(n.id);
      const kids = !isCollapsed ? n.children ?? [] : [];
      const lines = linesOf(n, depth);
      const p: Positioned = {
        node: n,
        depth,
        x: columnX[depth],
        y: 0,
        width: depth === 0 ? widths[0] : lineWidth(lines, depth),
        color,
        lines,
        parent,
        hasChildren: !!n.children?.length,
        collapsed: isCollapsed,
      };
      nodes.push(p);
      if (!kids.length) {
        // Extra lines sit above the underline, so push this leaf down
        p.y = cursorY + (lines.length - 1) * LINE_H;
        cursorY = p.y + ROW;
      } else {
        const placed = kids.map((c) => place(c, depth + 1, p, PALETTE[colorIndex++ % PALETTE.length]));
        p.y = (placed[0].y + placed[placed.length - 1].y) / 2;
      }
      return p;
    };
    place(root, 0, undefined, '#2563eb');

    const width = Math.max(...nodes.map((n) => n.x + n.width)) + PAD + DOT_R * 2;
    const height = cursorY - ROW + PAD + 12;
    return { nodes, width, height };
  }, [root, collapsed]);

  // Fit the whole map to the available width (never below a readable size)
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!autoFit || !el) return;
    const fit = (el.clientWidth - 4) / layout.width;
    setZoom(Math.min(1.2, Math.max(MIN_ZOOM, Math.floor(fit * 20) / 20)));
  }, [autoFit, layout.width, isFull]);

  // Keep the root in view: left edge, vertically centred on it. Only when the
  // map or the view changes, not on every parent re-render or manual zoom.
  const rootY = layout.nodes[0]?.y ?? 0;
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      el.scrollLeft = 0;
      el.scrollTop = Math.max(0, rootY * zoom - el.clientHeight / 2);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root.id, isFull, autoFit && zoom]);

  useEffect(() => {
    if (!isFull) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsFull(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFull]);

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const setZoomClamped = (z: number) => {
    setAutoFit(false);
    setZoom(Math.min(2, Math.max(0.5, Math.round(z * 10) / 10)));
  };
  const fitWidth = () => setAutoFit(true);

  // Screen-reader version of the same structure
  const renderOutline = (n: MindMapNode) => (
    <li key={n.id}>
      {n.label}
      {n.children?.length ? <ul>{n.children.map(renderOutline)}</ul> : null}
    </li>
  );

  const renderMap = (full: boolean) => (
    <div className={full ? 'flex flex-col h-full' : undefined}>
      <div className="flex items-center justify-end gap-1 mb-2" role="group" aria-label="Mind map zoom">
        <button
          type="button"
          onClick={() => setZoomClamped(zoom - 0.1)}
          aria-label="Zoom out"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
        >
          <Minus size={16} />
        </button>
        <span className="w-12 text-center text-xs font-bold text-slate-600 tabular-nums" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoomClamped(zoom + 0.1)}
          aria-label="Zoom in"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
        >
          <Icons.Plus size={16} />
        </button>
        <button
          type="button"
          onClick={fitWidth}
          aria-pressed={autoFit}
          className={`h-10 px-3 rounded-lg text-xs font-bold ${autoFit ? 'bg-blue-50 text-[#0061FF]' : 'text-[#0061FF] hover:bg-blue-50'}`}
        >
          Fit
        </button>
        {!full && (
          <button
            type="button"
            onClick={() => setIsFull(true)}
            aria-label="Open mind map full screen"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100"
          >
            <Maximize2 size={16} />
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        data-mindmap-scroll
        className={`overflow-auto rounded-xl border border-slate-100 bg-white overscroll-contain ${
          full ? 'flex-1 min-h-0' : 'max-h-[420px]'
        }`}
      >
        <svg
          width={layout.width * zoom}
          height={layout.height * zoom}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
          className="block"
        >
          {/* Curved connectors from each parent's circle to the start of its child's line */}
          {layout.nodes.map((n) => {
            if (!n.parent) return null;
            const px = n.parent.x + n.parent.width;
            const py = n.parent.y;
            const cx = n.x;
            const cy = n.y;
            const dx = (cx - px) * 0.55;
            return (
              <path
                key={`edge-${n.node.id}`}
                d={`M ${px} ${py} C ${px + dx} ${py}, ${cx - dx} ${cy}, ${cx} ${cy}`}
                fill="none"
                stroke={n.color}
                strokeWidth={1.4}
              />
            );
          })}

          {layout.nodes.map((n) => (
            <g key={n.node.id}>
              <line x1={n.x} y1={n.y} x2={n.x + n.width} y2={n.y} stroke={n.color} strokeWidth={n.depth === 0 ? 2 : 1.4} />
              <text
                x={n.x + 4}
                y={n.y - 6 - (n.lines.length - 1) * LINE_H}
                fontSize={n.depth === 0 ? ROOT_FONT_SIZE : FONT_SIZE}
                fontWeight={n.depth <= 1 ? 600 : 400}
                fill={n.node.speakerId && onNameClick ? '#0061FF' : '#1e293b'}
                textDecoration={n.node.speakerId && onNameClick ? 'underline' : undefined}
                onClick={n.node.speakerId && onNameClick ? () => onNameClick(n.node.speakerId!) : undefined}
                style={n.node.speakerId && onNameClick ? { cursor: 'pointer' } : undefined}
              >
                {n.lines.map((line, i) => (
                  <tspan key={i} x={n.x + 4} dy={i === 0 ? 0 : LINE_H}>
                    {line}
                  </tspan>
                ))}
              </text>
              {n.hasChildren && (
                <circle
                  cx={n.x + n.width}
                  cy={n.y}
                  r={DOT_R}
                  fill={n.collapsed ? n.color : '#fff'}
                  stroke={n.color}
                  strokeWidth={1.4}
                  onClick={() => toggle(n.node.id)}
                  style={{ cursor: 'pointer' }}
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );

  return (
    <div>
      {isFull ? (
        <div className="h-[420px] rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-sm text-slate-500">Open in full screen</div>
      ) : (
        renderMap(false)
      )}

      {isFull && createPortal(
        <div className="fixed inset-0 z-[1500] bg-white flex flex-col p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]" role="dialog" aria-modal="true" aria-label={`${title}, full screen`}>
          <div className="flex items-center gap-2 mb-1">
            <button type="button" onClick={() => setIsFull(false)} aria-label="Close full screen" className="w-11 h-11 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100">
              <Icons.X size={20} />
            </button>
            <h3 className="text-base font-bold text-slate-800 truncate">{title}</h3>
          </div>
          <div className="flex-1 min-h-0">{renderMap(true)}</div>
        </div>,
        document.body
      )}

      {/* Keyboard / screen-reader controls for collapsing branches */}
      <div className="sr-only">
        <ul>{renderOutline(root)}</ul>
        {layout.nodes
          .filter((n) => n.hasChildren && n.depth > 0)
          .map((n) => (
            <button key={n.node.id} type="button" onClick={() => toggle(n.node.id)} aria-expanded={!n.collapsed}>
              {n.collapsed ? 'Expand' : 'Collapse'} {n.node.label}
            </button>
          ))}
        {onNameClick &&
          layout.nodes
            .filter((n) => n.node.speakerId)
            .map((n) => (
              <button key={`name-${n.node.id}`} type="button" onClick={() => onNameClick(n.node.speakerId!)}>
                Rename {n.node.label}
              </button>
            ))}
      </div>

      <p className="mt-2 text-xs text-slate-500">Tap a circle to collapse or expand a branch. Scroll to explore.</p>
    </div>
  );
}
