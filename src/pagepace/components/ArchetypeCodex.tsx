import React from 'react';
import { ARCHETYPES } from '../constants/archetypes';
import { ArchetypeId, BookEntry } from '../types/book';
import { collectedArchetypes, unlockHint } from '../utils/archetypeProgress';
import {
  Zap,
  Compass,
  Wine,
  Moon,
  Flame,
  Rocket,
  Armchair,
  Heart,
  Sparkles,
} from 'lucide-react';

export const ArchetypeCodex: React.FC<{ books?: BookEntry[] }> = ({ books = [] }) => {
  const collected = collectedArchetypes(books);

  const archetypeList = Object.values(ARCHETYPES);

  const getArchetypeIcon = (id: ArchetypeId) => {
    switch (id) {
      case 'narrative-comet':
        return <Flame className="w-6 h-6 text-rose-400" />;
      case 'speed-reader':
        return <Zap className="w-6 h-6 text-primary" />;
      case 'momentum-builder':
        return <Rocket className="w-6 h-6 text-emerald-400" />;
      case 'steady-cruiser':
        return <Compass className="w-6 h-6 text-cyan-400" />;
      case 'cozy-lounge-reader':
        return <Armchair className="w-6 h-6 text-blue-400" />;
      case 'book-sommelier':
        return <Wine className="w-6 h-6 text-pink-400" />;
      case 'bedtime-taster':
        return <Moon className="w-6 h-6 text-violet-400" />;
    }
  };


  return (
    <div className="space-y-10 animate-in fade-in duration-200">
      {/* Intro Philosophy Header */}
      <div className="bound-panel p-6 sm:p-8 rounded-2xl bg-card/60 border border-border space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-primary font-semibold">
          <Heart className="w-4 h-4 text-rose-400" />
          The PagePace Philosophy
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-foreground">
          7 Reading Speed Archetypes • Every Pace is a Superpower
        </h2>
        <p className="text-foreground-soft text-sm sm:text-base leading-relaxed">
          Traditional book trackers obsess over raw page volume and arbitrary yearly quotas.
          PagePace reframes reading velocity into reader identity. We never shame slower readers—we celebrate
          Bedtime Tasters for restorative self-care and Book Sommeliers for deep literary aeration,
          honor Lounge Readers and Steady Cruisers for habit mastery, and applaud Momentum Builders,
          Speed Readers, and Narrative Comets for thrilling plotline velocity.
        </p>
      </div>

      {/* 7 Archetypes Showcase Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {archetypeList.map((arch) => { const count = collected.get(arch.id) ?? 0; const locked = count === 0; return (
          <div
            key={arch.id}
            className={`bound-panel relative p-6 rounded-2xl bg-card/80 border transition-all space-y-4 flex flex-col justify-between ${locked ? 'border-border opacity-80' : 'border-input'}`}
            style={locked ? undefined : { borderColor: arch.accentHex + '88' }}
          >
            <div className={`text-[11px] font-mono font-semibold ${locked ? 'text-muted-foreground' : ''}`} style={locked ? undefined : { color: arch.accentHex }}>
              {locked ? `Not read at this pace yet · ${unlockHint(arch)}` : `${count} ${count === 1 ? 'book' : 'books'} read at this pace`}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-background border border-border shadow-sm">
                    {getArchetypeIcon(arch.id)}
                  </div>
                  <div>
                    <h3 className="text-base font-serif font-bold text-foreground">{arch.name}</h3>
                    <span className="text-xs font-mono font-semibold" style={{ color: arch.accentHex }}>
                      {arch.ppdRange}
                    </span>
                  </div>
                </div>
                <span className="text-2xl">{arch.badgeEmoji}</span>
              </div>

              <p className="text-xs font-serif italic text-foreground-soft">
                “{arch.tagline}”
              </p>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {arch.description}
              </p>
            </div>

            <div className="pt-3 border-t border-border/80 space-y-2">
              <div className="text-[10px] font-mono text-foreground-subtle uppercase tracking-wider">
                Reading Philosophy:
              </div>
              <p className="text-[11px] text-foreground-soft italic leading-snug">
                {arch.celebrationPhilosophy}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {arch.strengths.map((str) => (
                  <span
                    key={str}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-background border border-border text-foreground-soft font-mono"
                  >
                    {str}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ); })}
      </div>

    </div>
  );
};
