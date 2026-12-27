import { useState } from 'react';
import type { AudiobookDetails } from '../utils/listeningSessions';
import { logListeningSession, remainingListeningMinutes } from '../utils/listeningSessions';
import type { CurrentRead } from '../utils/currentReading';
import { formatDuration } from '../utils/currentReading';
import { todayIso } from '../utils/readingStats';

const input = 'w-full mt-1 px-3 py-2 rounded-lg bg-background border border-border text-sm text-foreground';
export function AudiobookPanel({ value, onChange, read }: { value: AudiobookDetails; onChange: (patch: AudiobookDetails | CurrentRead) => void; read?: CurrentRead }) {
  const [narrator, setNarrator] = useState(value.narrator ?? '');
  const [narratorNotes, setNarratorNotes] = useState(value.narratorNotes ?? '');
  const [speed, setSpeed] = useState(String(value.playbackSpeed ?? 1));
  const [date, setDate] = useState(todayIso());
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const sessions = value.listeningSessions ?? [];
  const validSpeed = Number(speed) >= 0.5 && Number(speed) <= 3;
  const metadata = () => ({ narrator: narrator.trim(), narratorNotes: narratorNotes.trim(), playbackSpeed: Number(speed) });
  const saveSession = () => {
    if (!read) return;
    try {
      onChange(logListeningSession({ ...read, ...metadata() }, { id: crypto.randomUUID(), date, listeningMinutes: Number(duration), speed: Number(speed), notes: notes.trim() }, todayIso()));
      setDuration(''); setNotes(''); setError(''); setMessage('Listening session saved.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save the session.'); setMessage(''); }
  };
  return <details className="border-t border-border pt-2 text-xs">
    <summary className="cursor-pointer font-semibold text-primary py-1">Audiobook details & listening sessions ({sessions.length})</summary>
    <div className="space-y-3 pt-3">
      <label className="block">Narrator<input className={input} value={narrator} onChange={(e) => { setNarrator(e.target.value); if (!read) onChange({ narrator: e.target.value }); }} /></label>
      <label className="block">Narrator notes<textarea className={input} rows={2} value={narratorNotes} onChange={(e) => { setNarratorNotes(e.target.value); if (!read) onChange({ narratorNotes: e.target.value }); }} placeholder="Voice, character accents, performance…" /></label>
      <label className="block">Playback speed (×)<input className={input} type="number" min="0.5" max="3" step="0.05" required value={speed} onChange={(e) => { setSpeed(e.target.value); const n = Number(e.target.value); if (!read && n >= 0.5 && n <= 3) onChange({ playbackSpeed: n }); }} /></label>
      {read && <button type="button" disabled={!validSpeed} className="px-3 py-2 rounded-lg bg-secondary text-foreground disabled:opacity-50" onClick={() => { onChange(metadata()); setMessage('Audiobook details saved.'); setError(''); }}>Save audiobook details</button>}
      {read && <>
        <p className="text-muted-foreground">{formatDuration(remainingListeningMinutes(read.totalMinutes ?? 0, read.currentMinutes ?? 0, Number(speed)))} actual listening left at {validSpeed ? speed : '1'}×. Book positions use original 1× time.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>Session date<input className={input} type="date" min={read.startDate} max={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Actual listening minutes<input className={input} type="number" min="1" step="1" value={duration} onChange={(e) => setDuration(e.target.value)} /></label>
        </div>
        <label className="block">Session notes / bookmark<textarea className={input} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Chapter, timestamp, or a thought to remember" /></label>
        <p className="text-muted-foreground">30 real minutes at 1.5× advances the book by 45 minutes. Progress stops at the end of the book.</p>
        <button type="button" disabled={!validSpeed || !(Number(duration) > 0)} className="px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-50" onClick={saveSession}>Log listening session</button>
      </>}
      {error && <p role="alert" className="text-foreground">{error}</p>}
      {message && <p role="status" className="text-primary">{message}</p>}
      {sessions.length > 0 && <div className="space-y-2 max-h-64 overflow-y-auto" aria-label="Listening session history">
        <p className="font-semibold">Total actual listening: {formatDuration(sessions.reduce((sum, s) => sum + s.listeningMinutes, 0))}</p>
        {[...sessions].reverse().map((s) => <div key={s.id} className="p-2 rounded-lg bg-secondary/50 space-y-1">
          <p>{s.date} · {formatDuration(s.listeningMinutes)} at {s.speed}×</p>
          <p className="text-muted-foreground">Book position: {formatDuration(s.startMinutes)} → {formatDuration(s.endMinutes)}</p>
          {s.notes && <p className="whitespace-pre-wrap break-words">{s.notes}</p>}
        </div>)}
      </div>}
    </div>
  </details>;
}