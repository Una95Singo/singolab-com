import { DAY, type Day } from './model';
export const DAY_NAME: Record<Day, string> = {morning:'Morning',midday:'Midday',golden:'Golden hour',night:'Night'};
export type Tone = 'linen' | 'warm' | 'violet';
export type Light = {tone: Tone; level: number};
export type Prefs = {
  clock: Day | 'auto';
  data: 'auto' | 'light' | 'full';
  motion: 'system' | 'still';
  accents: Record<string, Light>;
};
export const DEFAULT_PREFS: Prefs = {clock:'auto',data:'auto',motion:'system',accents:{}};
export const PREFS_KEY = 'singolab-house-light-v1';
export function houseDay(date: Date): Day {
  const h = date.getHours();
  if (!Number.isFinite(h)) return 'midday';
  return h >= 6 && h < 11 ? 'morning' : h >= 11 && h < 16 ? 'midday' : h >= 16 && h < 19 ? 'golden' : 'night';
}
export function readPrefs(json: string | null): Prefs {
  try {
    const v = JSON.parse(json ?? '{}');
    if (!v || typeof v !== 'object') return DEFAULT_PREFS;
    const accents: Record<string,Light> = Object.create(null);
    if (v.accents && typeof v.accents === 'object') {
      for (const [k,o] of Object.entries(v.accents).slice(0,80)) {
        const a = o as Light | null;
        if (/^[a-z0-9-]+$/.test(k) && a && ['linen','warm','violet'].includes(a.tone) && typeof a.level === 'number' && Number.isFinite(a.level)) {
          accents[k] = {tone:a.tone,level:Math.max(0,Math.min(100,Math.round(a.level)))};
        }
      }
    }
    return {
      clock: DAY.includes(v.clock) ? v.clock : 'auto',
      data: ['light','full'].includes(v.data) ? v.data : 'auto',
      motion: v.motion === 'still' ? 'still' : 'system', accents,
    };
  } catch { return DEFAULT_PREFS; }
}
