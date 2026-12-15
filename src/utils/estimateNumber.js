const SEQUENCE_STORAGE_KEY = 'ki_estimate_sequence_state';

function readSequenceState() {
  try {
    const raw = localStorage.getItem(SEQUENCE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.year === 'number' &&
      typeof parsed.lastSeq === 'number'
    ) {
      return {
        year: parsed.year,
        lastSeq: parsed.lastSeq,
        issuedNumbers: Array.isArray(parsed.issuedNumbers)
          ? parsed.issuedNumbers
          : [],
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeSequenceState(state) {
  try {
    localStorage.setItem(SEQUENCE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Formats an estimate number as EST_YEAR_ESTSEQUENCENO (e.g. EST_2026_001).
 */
export function formatEstimateNumber(year, seq) {
  return `EST_${year}_${String(seq).padStart(3, '0')}`;
}

/**
 * Returns the active estimate number for the current calendar year,
 * initializing LocalStorage if needed.
 */
export function getInitialEstimateNumber() {
  const currentYear = new Date().getFullYear();
  const state = readSequenceState();

  if (!state || state.year !== currentYear) {
    const issued = state?.issuedNumbers || [];
    let seq = 1;
    while (issued.includes(formatEstimateNumber(currentYear, seq))) {
      seq += 1;
    }
    const nextState = {
      year: currentYear,
      lastSeq: seq,
      issuedNumbers: issued,
    };
    writeSequenceState(nextState);
    return formatEstimateNumber(currentYear, seq);
  }

  return formatEstimateNumber(currentYear, state.lastSeq);
}

/**
 * Marks an estimate number as issued in LocalStorage to prevent duplicates.
 */
export function markEstimateNumberIssued(estimateNumber) {
  if (!estimateNumber) return;
  const currentYear = new Date().getFullYear();
  const state = readSequenceState() || {
    year: currentYear,
    lastSeq: 1,
    issuedNumbers: [],
  };

  if (!state.issuedNumbers.includes(estimateNumber)) {
    state.issuedNumbers.push(estimateNumber);
    writeSequenceState(state);
  }
}

/**
 * Generates and persists the next unique sequential estimate number.
 * Automatically resets sequence to 001 when the calendar year changes.
 */
export function generateNextEstimateNumber(currentEstimateNumber) {
  const currentYear = new Date().getFullYear();
  const state = readSequenceState() || {
    year: currentYear,
    lastSeq: 1,
    issuedNumbers: [],
  };

  const issued = new Set(state.issuedNumbers);
  if (currentEstimateNumber) {
    issued.add(currentEstimateNumber);
  }

  let nextSeq = state.year === currentYear ? state.lastSeq + 1 : 1;
  while (issued.has(formatEstimateNumber(currentYear, nextSeq))) {
    nextSeq += 1;
  }

  const nextNumber = formatEstimateNumber(currentYear, nextSeq);
  writeSequenceState({
    year: currentYear,
    lastSeq: nextSeq,
    issuedNumbers: Array.from(issued),
  });

  return nextNumber;
}
