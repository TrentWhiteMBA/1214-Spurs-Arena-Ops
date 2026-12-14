export type ThemeMode = 'SPURS_SILVER' | 'FIESTA_CLASSIC';

export type LevelTab =
  | 'EVENT LEVEL'
  | 'CHARTER'
  | 'PLAZA'
  | 'TERRACE'
  | 'BALCONY'
  | 'HOT SHEET';

export type ShiftCode = 'AM' | 'MID' | 'EVENT';
export type CrewShiftCode = ShiftCode | 'OFF' | 'CALL-IN';
export type DeptCode = 'ARENA OPS' | 'GREG / FURNITURE';

export interface CrewProfile {
  id: string;
  name: string;
  role: 'LEAD' | 'CREW' | 'RIGGER' | 'TECH' | 'MANAGEMENT';
  category: 'LEADS' | 'CREW' | 'SPECIALTY';
  shift: CrewShiftCode;
  callTime: string;
  phone?: string;
  isOnFloor: boolean;
  checkedOutAt?: string;
  isCallInOut?: boolean;
  callInReason?: string;
  replacedBy?: string;
  photoUrl?: string;
}

export interface OpsTask {
  id: string;
  level: LevelTab;
  title: string;
  zone: string;
  dept: DeptCode;
  shift: ShiftCode;
  assignedTo: string | null;
  assignedCrew?: string[];
  status: 'open' | 'claimed' | 'done' | 'blocked';
  dateKey?: string;
  roomTag?: string;
  modNote?: string;
  time?: string;
  assignedShift?: string;
  photoUrl?: string;
}

export interface SeasonGame {
  key: string;
  dateLabel: string;
  monthLabel: string;
  matchup: string;
  time: string;
  venue: string;
  isHome: boolean;
  status: 'FINAL' | 'UPCOMING';
  result?: string;
  weekMode: 'WEEK 1: FINAL' | 'WEEK 2: DRAFT';
}

