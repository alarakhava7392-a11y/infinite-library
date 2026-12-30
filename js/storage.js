const STORAGE_KEY = "spiral_library_state_v1";

let memoryFallback = {
  currentSession: null,
  loanHistory: []
};

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneFallback(memoryFallback);
    const parsed = JSON.parse(raw);
    return {
      currentSession: parsed && typeof parsed.currentSession === "object" ? parsed.currentSession : null,
      loanHistory: Array.isArray(parsed?.loanHistory) ? parsed.loanHistory : []
    };
  } catch {
    return structuredCloneFallback(memoryFallback);
  }
}

function writeRaw(nextState) {
  memoryFallback = structuredCloneFallback(nextState);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Private mode / quota exceeded: memoryFallback preserves active session safely
  }
}

function structuredCloneFallback(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function generateMemberId(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 9000;
  }
  const num = String(Math.abs(hash) + 1000).slice(0, 4);
  return `SL-2026-${num}`;
}

export function formatDateId(isoString) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date(isoString));
  } catch {
    return isoString.slice(0, 10);
  }
}

export function getSession() {
  return readRaw().currentSession;
}

export function getLoanHistory() {
  return readRaw().loanHistory;
}

export function loginVirtualAccount(rawName, rawMemberId = "") {
  const cleanName = String(rawName || "").replace(/\s+/g, " ").trim().slice(0, 48);
  if (cleanName.length < 2) {
    return { ok: false, error: "Masukkan nama peminjam minimal 2 karakter." };
  }

  const cleanId = String(rawMemberId || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, 20) || generateMemberId(cleanName);

  const state = readRaw();
  const session = {
    memberName: cleanName,
    memberId: cleanId,
    loggedInAt: new Date().toISOString(),
    borrowedBooks: []
  };

  state.currentSession = session;
  writeRaw(state);
  return { ok: true, session };
}

export function borrowBookInSession(book) {
  const state = readRaw();
  if (!state.currentSession) {
    return { ok: false, error: "Sesi akun perpustakaan belum aktif." };
  }

  const existing = state.currentSession.borrowedBooks.find((b) => b.bookId === book.id);
  if (existing) {
    return {
      ok: true,
      alreadyBorrowed: true,
      loan: existing,
      session: state.currentSession
    };
  }

  const now = new Date();
  const due = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const loan = {
    loanId: `LN-${now.getTime()}`,
    bookId: book.id,
    bookTitle: book.title,
    bookAuthor: book.author,
    sectionName: book.sectionName,
    coverColor: book.coverColor,
    memberName: state.currentSession.memberName,
    memberId: state.currentSession.memberId,
    borrowedAt: now.toISOString(),
    dueDate: due.toISOString()
  };

  state.currentSession.borrowedBooks.push(loan);
  state.loanHistory.unshift(loan);
  if (state.loanHistory.length > 50) {
    state.loanHistory.length = 50;
  }

  writeRaw(state);
  return {
    ok: true,
    alreadyBorrowed: false,
    loan,
    session: state.currentSession
  };
}

export function isBookBorrowedInSession(bookId) {
  const session = getSession();
  if (!session || !Array.isArray(session.borrowedBooks)) return false;
  return session.borrowedBooks.some((b) => b.bookId === bookId);
}

export function finishCurrentSession() {
  const state = readRaw();
  const completedSession = state.currentSession;
  state.currentSession = null;
  writeRaw(state);
  return completedSession;
}
