'use client';

import React, { useEffect, useState } from 'react';

interface Rope {
  d: string;
  ends: [number, number][];
}

/**
 * Desktop decoration: each project photo hangs on two ropes from the one above it
 * (the first from the heading line). Positions are measured from the real layout.
 */
export const ProjectRopes: React.FC<{ listRef: React.RefObject<HTMLDivElement | null>; layoutKey: string }> = ({ listRef, layoutKey }) => {
  const [ropes, setRopes] = useState<Rope[]>([]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const base = list.getBoundingClientRect();
      const header = list.parentElement?.querySelector('.pj-header')?.getBoundingClientRect();
      const boxes = Array.from(list.querySelectorAll('.pj-media')).map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left - base.left, right: r.right - base.left, top: r.top - base.top, bottom: r.bottom - base.top };
      });
      if (header && boxes.length) {
        // the heading line is the first "support"
        const line = header.bottom - base.top;
        boxes.unshift({ left: header.left - base.left, right: header.right - base.left, top: line, bottom: line });
      }

      const next: Rope[] = [];
      for (let i = 1; i < boxes.length; i++) {
        const upper = boxes[i - 1];
        const lower = boxes[i];
        const from = Math.max(upper.left, lower.left);
        const to = Math.min(upper.right, lower.right);
        // Where the photos overlap the ropes hang straight; otherwise they stretch across.
        const straight = to - from >= 80;
        for (const t of [0.22, 0.78]) {
          const x1 = straight ? from + (to - from) * t : upper.left + (upper.right - upper.left) * t;
          const x2 = straight ? x1 : lower.left + (lower.right - lower.left) * t;
          const y1 = upper.bottom;
          const y2 = lower.top;
          if (y2 <= y1) continue;
          const mid = (y1 + y2) / 2;
          const d = straight ? `M ${x1} ${y1} L ${x2} ${y2}` : `M ${x1} ${y1} C ${x1} ${mid + 30}, ${x2} ${mid - 30}, ${x2} ${y2}`;
          next.push({ d, ends: [[x1, y1], [x2, y2]] });
        }
      }
      setRopes(next);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [listRef, layoutKey]);

  return (
    <svg className="pj-ropes" aria-hidden="true" focusable="false">
      {ropes.map((r, i) => (
        <g key={i}>
          <path d={r.d} className="pj-rope-body" />
          <path d={r.d} className="pj-rope-twist" />
          {r.ends.map(([x, y], n) => (
            <circle key={n} cx={x} cy={y} r={5.5} className="pj-rope-eye" />
          ))}
        </g>
      ))}
    </svg>
  );
};
