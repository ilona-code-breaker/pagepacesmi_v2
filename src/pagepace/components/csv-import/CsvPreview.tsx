import React from 'react';
import { ARCHETYPES } from '../../constants/archetypes';
import { CsvAnalysisResult } from '../../utils/csvParser';

export const CsvPreview: React.FC<{ rows: CsvAnalysisResult['validRows'] }> = ({ rows }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between text-xs text-muted-foreground">
      <span className="font-mono uppercase tracking-wider font-semibold">Preview ({rows.length} records)</span>
      <span>Showing first 4</span>
    </div>
    <div className="divide-y divide-border rounded-xl border border-border bg-background overflow-hidden text-xs">
      {rows.slice(0, 4).map((r, i) => {
        const arch = ARCHETYPES[r.archetypeId] || ARCHETYPES['steady-cruiser'];
        return (
          <div key={i} className="p-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-serif font-bold text-foreground truncate">{r.title}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
                by {r.author} · {r.totalPages} pages {r.hasAutoFilledPages && '(auto-filled)'} · Finished {r.finishDate}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-primary font-semibold">{r.ppd.toFixed(1)} PPD</div>
              <div className="text-[10px] text-muted-foreground">
                {arch.shortName} · ★ {r.rating.toFixed(1)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
