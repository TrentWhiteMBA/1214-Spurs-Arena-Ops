import { LevelTab, OpsTask, ShiftCode } from './spursPulseTypesAndData';

export type EventMode = 'SPURS GAMEDAY' | 'CONCERT CHANGEOVER' | 'TEARDOWN / LOAD-OUT';
export type MilestoneKind = 'DOORS OPEN' | 'TIP-OFF' | 'TEARDOWN';
export type ClankTag = 'MISSING GEAR' | 'LOCKED ROOM' | 'POWER / AV' | 'SAFETY / ADA';

export const CLANK_TAGS: ClankTag[] = [
  'MISSING GEAR',
  'LOCKED ROOM',
  'POWER / AV',
  'SAFETY / ADA',
];

export interface PipelineSong {
  id: string;
  stage: 'WARMUP' | 'HYPE' | 'RUNOUT' | 'ROTATION';
  title: string;
  creator: string;
  url: string;
  durationSec: number;
}

export const BASKETBALL_PIPELINE: PipelineSong[] = [
  {
    id: 'pipe-1',
    stage: 'WARMUP',
    title: 'Basketball Pregame Warm up Mix (Clean)',
    creator: 'Coach Burger Direct',
    url: 'https://www.youtube.com/watch?v=3m48Hm_cCoQ',
    durationSec: 742,
  },
  {
    id: 'pipe-2',
    stage: 'HYPE',
    title: 'Basketball Pregame Warm up Mix Vol. 4 (Clean)',
    creator: 'Coach Burger Direct',
    url: 'https://www.youtube.com/watch?v=It-v0wdYuIg',
    durationSec: 1119,
  },
  {
    id: 'pipe-3',
    stage: 'HYPE',
    title: 'Hip Hop Hype Mix',
    creator: 'UPTWN CHRIS',
    url: 'https://www.youtube.com/watch?v=25_Ex1IY2Mo',
    durationSec: 1795,
  },
  {
    id: 'pipe-4',
    stage: 'RUNOUT',
    title: 'Runout Mix 2020-2021',
    creator: 'Madeleine Tipton',
    url: 'https://www.youtube.com/watch?v=ErlusjVeAoE',
    durationSec: 752,
  },
  {
    id: 'pipe-5',
    stage: 'ROTATION',
    title: 'Basketball Background Music For Videos (Playlist)',
    creator: '@backgroundmusicforvideoedits',
    url: 'https://www.youtube.com/playlist?list=PLsusUte3YvjBUlvixhUvKg-zIz0O5yEcc',
    durationSec: 1800,
  },
];

export function getNextPipelineSong(currentId: string): PipelineSong {
  const idx = BASKETBALL_PIPELINE.findIndex(s => s.id === currentId);
  if (idx === -1) return BASKETBALL_PIPELINE[0];
  return BASKETBALL_PIPELINE[(idx + 1) % BASKETBALL_PIPELINE.length];
}

export function buildChangeoverTasks(mode: EventMode, zoneLabel: string): OpsTask[] {
  const baseId = `${mode.replace(/\W+/g, '').toLowerCase()}-${Date.now()}`;

  if (mode === 'CONCERT CHANGEOVER') {
    return [
      { id: `${baseId}-1`, level: 'EVENT LEVEL', title: 'PROTECT COURT FLOOR DECKING & STAGE BARRICADE PERIMETER', zone: zoneLabel, dept: 'ARENA OPS', shift: 'AM', assignedTo: null, status: 'open' },
      { id: `${baseId}-2`, level: 'EVENT LEVEL', title: 'STAGE VIP HOSPITALITY LOUNGE & BACKSTAGE GREEN ROOM FURNITURE', zone: zoneLabel, dept: 'GREG / FURNITURE', shift: 'MID', assignedTo: null, status: 'open' },
      { id: `${baseId}-3`, level: 'PLAZA', title: 'VERIFY CONCOURSE QUEUE STANCHIONS & MERCH STAND CLEARANCES', zone: zoneLabel, dept: 'ARENA OPS', shift: 'MID', assignedTo: null, status: 'open' },
      { id: `${baseId}-4`, level: 'BALCONY', title: 'UPPER BOWL AISLE MARKERS & CURTAIN / SIGHTLINE CHECK', zone: zoneLabel, dept: 'ARENA OPS', shift: 'EVENT', assignedTo: null, status: 'open' },
    ];
  }

  if (mode === 'TEARDOWN / LOAD-OUT') {
    return [
      { id: `${baseId}-1`, level: 'EVENT LEVEL', title: 'STRIKE COURT / STAGE FURNITURE & STAGE ROLL-OFF CARTS AT DOCK', zone: zoneLabel, dept: 'GREG / FURNITURE', shift: 'EVENT', assignedTo: null, status: 'open' },
      { id: `${baseId}-2`, level: 'CHARTER', title: 'COLLECT CHARTER CLUB SIGNAGE & ROLL STANCHION BASES', zone: zoneLabel, dept: 'ARENA OPS', shift: 'EVENT', assignedTo: null, status: 'open' },
      { id: `${baseId}-3`, level: 'PLAZA', title: 'BOWL ADA LOCKS RELEASED & TRASH / DEBRIS SWEEP CHECK', zone: zoneLabel, dept: 'ARENA OPS', shift: 'EVENT', assignedTo: null, status: 'open' },
    ];
  }

  return [
    { id: `${baseId}-1`, level: 'EVENT LEVEL', title: 'SET P&D + 6FT TABLES + LINEN + FOLDING CHAIRS + POWER', zone: zoneLabel, dept: 'ARENA OPS', shift: 'AM', assignedTo: null, status: 'open' },
    { id: `${baseId}-2`, level: 'EVENT LEVEL', title: 'STAGE BENCH / LOCKER FURNITURE & COURT APRON CHECK', zone: zoneLabel, dept: 'GREG / FURNITURE', shift: 'MID', assignedTo: null, status: 'open' },
    { id: `${baseId}-3`, level: 'CHARTER', title: 'EAST/WEST ENTRANCE STANCHIONS & CREDENTIAL LANES', zone: zoneLabel, dept: 'ARENA OPS', shift: 'MID', assignedTo: null, status: 'open' },
    { id: `${baseId}-4`, level: 'PLAZA', title: 'ADA SEATING LOCKS & CHALK LINES (SEC. 107, 122, 206, 210)', zone: zoneLabel, dept: 'ARENA OPS', shift: 'EVENT', assignedTo: null, status: 'open' },
    { id: `${baseId}-5`, level: 'BALCONY', title: 'HEB FAN ZONE TABLES, STOOLS & CONCOURSE MONITOR CHECK', zone: zoneLabel, dept: 'ARENA OPS', shift: 'MID', assignedTo: null, status: 'open' },
  ];
}

export function getMilestoneCountdown(kind: MilestoneKind): string {
  const now = new Date();
  const target = new Date(now);
  if (kind === 'DOORS OPEN') target.setHours(17, 30, 0, 0);
  else if (kind === 'TIP-OFF') target.setHours(19, 0, 0, 0);
  else {
    target.setHours(21, 45, 0, 0);
    if (now.getHours() >= 22) target.setDate(target.getDate() + 1);
  }
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildShiftHandoverSummary(
  outgoingShift: ShiftCode,
  tasks: OpsTask[],
  activeCrewNames: string[]
): string {
  const done = tasks.filter(t => t.status === 'done').length;
  const blocked = tasks.filter(t => t.status === 'blocked');
  const open = tasks.filter(t => t.status !== 'done');

  const blockedLines =
    blocked.length > 0
      ? blocked.map(b => `- CLANK [${b.level}]: ${b.title} (${b.zone})`).join('\n')
      : '- None reported';

  return [
    `SPURS OPS HANDOVER (${outgoingShift} SHIFT)`,
    `Swished: ${done} | Remaining: ${open.length} | Blocked: ${blocked.length}`,
    `On Floor: ${activeCrewNames.length > 0 ? activeCrewNames.join(', ') : 'None'}`,
    `Escalations:\n${blockedLines}`,
  ].join('\n');
}

export type { LevelTab, OpsTask, ShiftCode };
