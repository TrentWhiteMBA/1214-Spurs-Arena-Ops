import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { CrewProfile, CrewShiftCode, SeasonGame } from './spursPulseTypesAndData';
import { ShiftBriefDoc } from './firebaseOpsSync';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedWeeklyPdfResult {
  brief: ShiftBriefDoc;
  importedGames: SeasonGame[];
  updatedRoster: CrewProfile[];
  matchedCrewCount: number;
  rawText: string;
}

const MONTH_INDEX_MAP: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

function resolveYearForMonth(monthAbbr: string, referenceYear: number): number {
  const mIdx = MONTH_INDEX_MAP[monthAbbr.toUpperCase()];
  if (!mIdx) return referenceYear;
  // Spurs season spans Oct-Dec (year N) and Jan-Jun (year N+1)
  return mIdx >= 9 ? Math.min(referenceYear, 2026) : Math.max(referenceYear, 2027);
}

function normalizeToShiftCode(raw: string): CrewShiftCode | null {
  const upper = raw.toUpperCase().trim();
  if (!upper || upper === '-' || upper === '—') return null;
  if (upper.includes('CALL-IN') || upper.includes('CALLED IN') || upper.includes('CALL OUT')) return 'CALL-IN';
  if (/\bOFF\b/.test(upper) || /\bPTO\b/.test(upper) || /\bREQ\b/.test(upper)) return 'OFF';
  if (/\bAM\b/.test(upper) || /3:30\s*A|4:00\s*A|5:00\s*A|6:00\s*A|7:00\s*A|8:00\s*A|9:00\s*A/.test(upper)) {
    return 'AM';
  }
  if (/\bMID\b/.test(upper) || /10:00\s*A|11:00\s*A|12:00\s*P|1:00\s*P|2:00\s*P|3:00\s*P/.test(upper)) {
    return 'MID';
  }
  if (/\bEVENT\b/.test(upper) || /4:00\s*P|5:00\s*P|6:00\s*P|7:00\s*P|EOC/.test(upper)) {
    return 'EVENT';
  }
  return null;
}

function inferIsoKeyFromDateLabel(dateLabel: string, fallbackYear: number): string | null {
  const dmMatch = dateLabel.toUpperCase().match(/\b(\d{1,2})[-/\s]+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/);
  if (dmMatch) {
    const dayNum = parseInt(dmMatch[1], 10);
    const monAbbr = dmMatch[2];
    const monNum = MONTH_INDEX_MAP[monAbbr];
    if (monNum && dayNum >= 1 && dayNum <= 31) {
      const year = resolveYearForMonth(monAbbr, fallbackYear);
      return `${year}-${String(monNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    }
  }

  const mdMatch = dateLabel.toUpperCase().match(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\.?\s+(\d{1,2})\b/);
  if (mdMatch) {
    const monAbbr = mdMatch[1];
    const dayNum = parseInt(mdMatch[2], 10);
    const monNum = MONTH_INDEX_MAP[monAbbr];
    if (monNum && dayNum >= 1 && dayNum <= 31) {
      const year = resolveYearForMonth(monAbbr, fallbackYear);
      return `${year}-${String(monNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    }
  }

  return null;
}

export async function extractPdfTextFromFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Group PDF text items roughly by Y coordinate so table rows remain intact on one line
    const rows: { y: number; items: { x: number; str: string }[] }[] = [];
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const transform = 'transform' in item && Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
      const x = Number(transform[4] || 0);
      const y = Number(transform[5] || 0);
      const existingRow = rows.find(r => Math.abs(r.y - y) <= 4);
      if (existingRow) {
        existingRow.items.push({ x, str: item.str });
      } else {
        rows.push({ y, items: [{ x, str: item.str }] });
      }
    }

    rows.sort((a, b) => b.y - a.y);
    const pageLines = rows.map(r =>
      r.items
        .sort((a, b) => a.x - b.x)
        .map(it => it.str.trim())
        .filter(Boolean)
        .join(' | ')
    );
    pages.push(pageLines.join('\n'));
  }

  return pages.join('\n').trim();
}

export function parseOperationsSchedulePdfText<T extends CrewProfile>(
  rawText: string,
  fileName: string,
  existingRoster: T[]
): ParsedWeeklyPdfResult {
  const normalized = rawText.replace(/\r/g, '');
  const lines = normalized
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const yearMatch = normalized.match(/\b(202[5-9])\b/);
  const baseYear = yearMatch ? parseInt(yearMatch[1], 10) : 2026;

  // 1) Week label
  const weekMatch = normalized.match(/week\s+of\s+([A-Za-z0-9\s\-–/,]+)/i);
  const weekLabel = weekMatch
    ? `WEEK OF ${weekMatch[1].replace(/\|/g, ' ').trim().toUpperCase().slice(0, 60)}`
    : fileName.replace(/\.pdf$/i, '').toUpperCase() || 'WEEKLY OPS SCHEDULE';

  // 2) MOD / Manager on Duty
  const modMatch = normalized.match(/\bMOD\b[:|\-\s]*([^\n]+)/i);
  const mod = modMatch
    ? modMatch[1].replace(/\|/g, ' ').trim().slice(0, 80)
    : 'See Schedule PDF';

  // 3) Extract events/games/date headers (e.g. "14-DEC", "DEC 14", "18-DEC | SPURS VS. PELICANS")
  const dateHeaders = Array.from(
    normalized.matchAll(/\b(\d{1,2}-(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\.?\s+\d{1,2})\b/gi)
  ).map(m => m[1].toUpperCase());

  const eventSnippets: string[] = [];
  const importedGames: SeasonGame[] = [];
  const seenKeys = new Set<string>();

  for (const line of lines) {
    if (
      /SPURS|VS\.?|@|CONCERT|LOVB|RODEO|DISNEY|WRESTLING|HOCKEY|MONSTER|EXPO|TSO|TRANS-SIBERIAN|CIRQUE|UFC/i.test(line) &&
      !/^(DATE|DAY|NAME|CREW|SHIFT|NOTE|TOTAL)\b/i.test(line)
    ) {
      const cleanLine = line.replace(/\s*\|\s*/g, ' • ').trim();
      if (!eventSnippets.includes(cleanLine)) {
        eventSnippets.push(cleanLine);
      }

      const inlineDateMatch = line.match(
        /\b(\d{1,2}-(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\.?\s+\d{1,2})\b/i
      );
      const dateToken = (inlineDateMatch?.[1] || dateHeaders[importedGames.length] || '').toUpperCase();
      const isoKey = dateToken ? inferIsoKeyFromDateLabel(dateToken, baseYear) : null;
      const dedupeKey = isoKey || `pdf-${importedGames.length}-${cleanLine.slice(0, 20)}`;

      if (!seenKeys.has(dedupeKey)) {
        seenKeys.add(dedupeKey);
        const monthAbbrMatch = (dateToken || isoKey || '').match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i);
        const monAbbr = monthAbbrMatch ? monthAbbrMatch[1].toUpperCase() : 'DEC';
        const yr = resolveYearForMonth(monAbbr, baseYear);

        const timeMatch = line.match(/\b(\d{1,2}(?::\d{2})?\s*(?:AM|PM)(?:\s*CT)?)\b/i);
        const cleanMatchup = cleanLine
          .replace(inlineDateMatch?.[0] || '', '')
          .replace(/•+/g, ' ')
          .trim()
          .toUpperCase();

        importedGames.push({
          key: isoKey || `pdf-${Date.now()}-${importedGames.length}`,
          dateLabel: dateToken || `${monAbbr} EVENT`,
          monthLabel: `${monAbbr} ${yr}`,
          matchup: cleanMatchup || cleanLine.toUpperCase(),
          time: timeMatch ? timeMatch[1].toUpperCase() : 'TBD',
          venue: 'Frost Bank Center',
          isHome: !/\bAT\b|@/.test(cleanLine.toUpperCase()),
          status: 'UPCOMING',
          weekMode: 'WEEK 1: FINAL',
        });
      }
    }
  }

  // Fallback if dates exist without recognized event lines
  if (importedGames.length === 0 && dateHeaders.length > 0) {
    Array.from(new Set(dateHeaders)).slice(0, 14).forEach((dateToken, idx) => {
      const isoKey = inferIsoKeyFromDateLabel(dateToken, baseYear);
      const monthAbbrMatch = dateToken.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/i);
      const monAbbr = monthAbbrMatch ? monthAbbrMatch[1].toUpperCase() : 'DEC';
      const yr = resolveYearForMonth(monAbbr, baseYear);
      importedGames.push({
        key: isoKey || `pdf-day-${Date.now()}-${idx}`,
        dateLabel: dateToken,
        monthLabel: `${monAbbr} ${yr}`,
        matchup: `ARENA OPERATIONS • ${dateToken}`,
        time: 'SEE PDF',
        venue: 'Frost Bank Center',
        isHome: true,
        status: 'UPCOMING',
        weekMode: 'WEEK 1: FINAL',
      });
    });
  }

  // 4) Match crew names found in the PDF against existing roster to update shift/call time
  let matchedCrewCount = 0;
  const updatedRoster: CrewProfile[] = existingRoster.map(member => {
    const nameParts = member.name.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const first = nameParts[0] || '';
    const last = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

    const matchingLine = lines.find(l => {
      const low = l.toLowerCase();
      if (low.includes(member.name.toLowerCase())) return true;
      if (first && last && low.includes(`${first} ${last[0]}`) && low.includes(last.slice(0, 3))) return true;
      if (last.length >= 4 && first.length >= 3 && low.includes(last) && low.includes(first.slice(0, 3))) return true;
      return false;
    });

    if (!matchingLine) return member;

    const timeRangeMatch = matchingLine.match(
      /(\d{1,2}(?::\d{2})?\s*[ap]m?\s*[-–]\s*(?:\d{1,2}(?::\d{2})?\s*[ap]m?|eoc)|\d{1,2}:\d{2}\s*(?:AM|PM)|OFF|CALL[-\s]?IN)/i
    );
    const detectedCallTime = timeRangeMatch ? timeRangeMatch[1].toUpperCase().replace(/\s+/g, ' ').trim() : member.callTime;
    const detectedShift = normalizeToShiftCode(detectedCallTime) || normalizeToShiftCode(matchingLine) || member.shift;

    matchedCrewCount += 1;
    return {
      ...member,
      shift: detectedShift,
      callTime: detectedCallTime,
      isCallInOut: detectedShift === 'CALL-IN' ? true : member.isCallInOut,
    };
  });

  const summarySource = eventSnippets.slice(0, 6).join(' • ') || importedGames.map(g => `${g.dateLabel}: ${g.matchup}`).slice(0, 4).join(' • ');

  const brief: ShiftBriefDoc = {
    weekLabel,
    eventSummary: summarySource || `${fileName} (${importedGames.length} dates, ${matchedCrewCount} crew matched)`,
    mod,
    notes: normalized.slice(0, 4000),
  };

  return {
    brief,
    importedGames,
    updatedRoster,
    matchedCrewCount,
    rawText: normalized,
  };
}
