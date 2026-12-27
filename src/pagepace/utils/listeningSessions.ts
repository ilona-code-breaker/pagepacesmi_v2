import type { CurrentRead } from './currentReading';
import { recordProgressDate } from './currentReading';

export interface ListeningSession {
  id: string;
  date: string;
  listeningMinutes: number;
  speed: number;
  startMinutes: number;
  endMinutes: number;
  notes: string;
}

export interface AudiobookDetails {
  narrator?: string;
  narratorNotes?: string;
  playbackSpeed?: number;
  listeningSessions?: ListeningSession[];
}

/** Duration is real listening time; positions are at the original 1× book speed. */
export function logListeningSession(read: CurrentRead, input: { id: string; date: string; listeningMinutes: number; speed: number; notes: string }, today: string): CurrentRead {
  if (!Number.isFinite(input.listeningMinutes) || input.listeningMinutes <= 0 || !Number.isFinite(input.speed) || input.speed < 0.5 || input.speed > 3) throw new Error('Enter a positive duration and a speed between 0.5× and 3×.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !Number.isFinite(Date.parse(input.date)) || new Date(input.date).toISOString().slice(0, 10) !== input.date || input.date > today || input.date < read.startDate) throw new Error('Choose a session date between the book’s start date and today.');
  const total = read.totalMinutes ?? 0;
  const start = Math.max(0, read.currentMinutes ?? 0);
  if (total <= start) throw new Error('This audiobook has no listening time left.');
  const end = Math.min(total, start + input.listeningMinutes * input.speed);
  const session: ListeningSession = { ...input, listeningMinutes: (end - start) / input.speed, startMinutes: start, endMinutes: end };
  return { ...read, playbackSpeed: input.speed, currentMinutes: end, currentPage: Math.round(end / total * read.totalPages), lastProgressDate: [read.lastProgressDate ?? '', input.date].sort().pop(), progressDates: recordProgressDate(read.progressDates, input.date, read.lastProgressDate), listeningSessions: [...(read.listeningSessions ?? []), session] };
}

export function remainingListeningMinutes(total: number, current: number, speed = 1): number {
  return Math.max(0, total - current) / (Number.isFinite(speed) && speed >= 0.5 && speed <= 3 ? speed : 1);
}