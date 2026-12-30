import * as THREE from "three";
import {
  BOOKS_CATALOG,
  DUMMY_ACCOUNTS,
  FEATURED_SUGGESTIONS,
  searchBooks
} from "./catalog.js";
import {
  borrowBookInSession,
  finishCurrentSession,
  formatDateId,
  getSession,
  isBookBorrowedInSession,
  loginVirtualAccount
} from "./storage.js";
import { createSpiralWorld } from "./world.js";

const STATE = Object.freeze({
  RECEPTION_LOGIN: "RECEPTION_LOGIN",
  FLY_TO_CENTER: "FLY_TO_CENTER",
  LIBRARY_CENTER: "LIBRARY_CENTER",
  FLY_TO_SECTION: "FLY_TO_SECTION",
  BOOK_SECTION: "BOOK_SECTION",
  FLY_TO_LOAN_DESK: "FLY_TO_LOAN_DESK",
  LOAN_DESK: "LOAN_DESK",
  FLY_TO_RECEPTION: "FLY_TO_RECEPTION"
});

const SCENE_LABELS = {
  [STATE.RECEPTION_LOGIN]: "Meja Resepsionis",
  [STATE.FLY_TO_CENTER]: "Melayang Menuju Tengah Library...",
  [STATE.LIBRARY_CENTER]: "Tengah Infinite Spiral Library",
  [STATE.FLY_TO_SECTION]: "Melayang Menuju Section Buku...",
  [STATE.BOOK_SECTION]: "Section Rak Spiral",
  [STATE.FLY_TO_LOAN_DESK]: "Menuju Meja Pemberian Pinjaman...",
  [STATE.LOAN_DESK]: "Meja Pemberian Buku Pinjaman",
  [STATE.FLY_TO_RECEPTION]: "Kembali ke Meja Resepsionis..."
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// DOM references
const dom = {
  canvas: document.getElementById("spiral-canvas"),
  fallback: document.getElementById("webgl-fallback"),
  hudSceneLabel: document.getElementById("hud-scene-label"),
  hudMember: document.getElementById("hud-member-whisper"),

  layerReception: document.getElementById("scene-reception"),
  dummyAccountList: document.getElementById("dummy-account-list"),
  loginForm: document.getElementById("reception-login-form"),
  inputMemberName: document.getElementById("input-member-name"),
  inputMemberId: document.getElementById("input-member-id"),
  receptionFeedback: document.getElementById("reception-feedback"),

  layerCenterSearch: document.getElementById("scene-center-search"),
  searchForm: document.getElementById("floating-search-form"),
  inputBookSearch: document.getElementById("input-book-search"),
  searchSuggestions: document.getElementById("search-suggestions"),
  searchFeedback: document.getElementById("search-air-feedback"),

  layerBookAir: document.getElementById("scene-book-air"),
  airBookBox: document.getElementById("air-book-info"),
  airBookSection: document.getElementById("air-book-section"),
  airBookTitle: document.getElementById("air-book-title"),
  airBookMeta: document.getElementById("air-book-meta"),
  airBookSynopsis: document.getElementById("air-book-synopsis"),
  airBookStatus: document.getElementById("air-book-status"),
  btnBorrowBook: document.getElementById("btn-borrow-book"),
  btnBackToCenter: document.getElementById("btn-back-to-center"),

  layerLoanDesk: document.getElementById("scene-loan-desk"),
  airLoanBox: document.getElementById("air-loan-info"),
  airLoanTitle: document.getElementById("air-loan-title"),
  airLoanBorrower: document.getElementById("air-loan-borrower"),
  airLoanDue: document.getElementById("air-loan-due"),
  airLoanSummary: document.getElementById("air-loan-summary"),
  btnBorrowMore: document.getElementById("btn-borrow-more"),
  btnFinishLoan: document.getElementById("btn-finish-loan")
};

let world;
try {
  world = createSpiralWorld(dom.canvas);
} catch (err) {
  dom.fallback.classList.remove("is-hidden");
  dom.fallback.textContent =
    "Browser tidak dapat menginisialisasi WebGL untuk Infinite Spiral Library. Aktifkan akselerasi grafis browser Anda.";
  throw err;
}

// Application & Camera FSM state
const app = {
  state: STATE.RECEPTION_LOGIN,
  selectedBook: null,
  latestLoan: null,
  pointerX: 0,
  pointerY: 0,
  smoothPointerX: 0,
  smoothPointerY: 0,
  baseCamPos: new THREE.Vector3(),
  baseLookAt: new THREE.Vector3(),
  flight: null
};

// Always start at Reception Desk at initial load as required by specification
const initialReception = world.getReceptionPose();
app.baseCamPos.copy(initialReception.position);
app.baseLookAt.copy(initialReception.lookAt);

// Pre-fill last active member name if any, while still starting at Reception Desk
const existingSession = getSession();
if (existingSession) {
  dom.inputMemberName.value = existingSession.memberName;
  dom.inputMemberId.value = existingSession.memberId;
}

initDummyAccountsUI();
renderSearchSuggestions(FEATURED_SUGGESTIONS.map(findFeaturedBook).filter(Boolean));
bindEvents();
setSceneUI(STATE.RECEPTION_LOGIN);

function findFeaturedBook(query) {
  return searchBooks(query)[0] || null;
}

function isFlying() {
  return (
    app.state === STATE.FLY_TO_CENTER ||
    app.state === STATE.FLY_TO_SECTION ||
    app.state === STATE.FLY_TO_LOAN_DESK ||
    app.state === STATE.FLY_TO_RECEPTION
  );
}

function initDummyAccountsUI() {
  dom.dummyAccountList.innerHTML = "";
  for (const acc of DUMMY_ACCOUNTS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dummy-chip";
    btn.textContent = `${acc.memberName} · ${acc.memberId}`;
    btn.addEventListener("click", () => {
      if (isFlying()) return;
      dom.inputMemberName.value = acc.memberName;
      dom.inputMemberId.value = acc.memberId;
      dom.receptionFeedback.textContent = "";
    });
    dom.dummyAccountList.appendChild(btn);
  }
}

function updateMemberHud() {
  const session = getSession();
  if (!session || app.state === STATE.RECEPTION_LOGIN) {
    dom.hudMember.classList.add("is-hidden");
    dom.hudMember.textContent = "";
    return;
  }
  const count = Array.isArray(session.borrowedBooks) ? session.borrowedBooks.length : 0;
  dom.hudMember.textContent = `${session.memberName} (${session.memberId}) · ${count} Buku Dipinjam`;
  dom.hudMember.classList.remove("is-hidden");
}

function setSceneUI(nextState) {
  app.state = nextState;
  dom.hudSceneLabel.textContent =
    nextState === STATE.BOOK_SECTION && app.selectedBook
      ? `Section ${app.selectedBook.sectionName}`
      : SCENE_LABELS[nextState] || "Infinite Spiral Library";

  dom.layerReception.classList.toggle("is-active", nextState === STATE.RECEPTION_LOGIN);
  dom.layerCenterSearch.classList.toggle("is-active", nextState === STATE.LIBRARY_CENTER);
  dom.layerBookAir.classList.toggle("is-active", nextState === STATE.BOOK_SECTION);
  dom.layerLoanDesk.classList.toggle("is-active", nextState === STATE.LOAN_DESK);

  updateMemberHud();

  if (nextState === STATE.LIBRARY_CENTER) {
    dom.searchFeedback.textContent = "";
    window.setTimeout(() => {
      if (app.state === STATE.LIBRARY_CENTER) {
        dom.inputBookSearch.focus({ preventScroll: true });
      }
    }, 180);
  }
}

// ============================================================================
// Camera Flight Builder (Spline + Quintic Easing + Float & Sway)
// ============================================================================
function avoidLoanBalcony(pt) {
  // Loan Balcony occupies cylinder around (-6.4, -4.8, 0) with radius ~3.3, y in [-5.4, -2.6]
  if (pt.y > -5.8 && pt.y < -2.3) {
    const dx = pt.x - -6.4;
    const dz = pt.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 3.6) {
      // Nudge inward toward the open central spiral shaft (r <= 2.4)
      pt.x *= 0.35;
      pt.z *= 0.35;
    }
  }
  return pt;
}

function startFlight({
  nextFlyState,
  arrivalState,
  posPoints,
  lookStart,
  lookEndFn,
  duration = 2.6,
  swayBoost = 1.0,
  onArrive
}) {
  setSceneUI(nextFlyState);
  const actualDuration = prefersReducedMotion ? duration * 0.65 : duration;
  const posCurve = new THREE.CatmullRomCurve3(posPoints, false, "catmullrom", 0.45);

  app.flight = {
    elapsed: 0,
    duration: actualDuration,
    posCurve,
    lookStart: lookStart.clone(),
    lookEndFn,
    arrivalState,
    swayBoost,
    onArrive
  };
}

function flyReceptionToCenter(currentTime) {
  const startPos = app.baseCamPos.clone();
  const startLook = app.baseLookAt.clone();

  const points = [
    startPos,
    new THREE.Vector3(15.75, 2.38, 0.72),
    new THREE.Vector3(9.80, 2.66, 0.34),
    new THREE.Vector3(0.0, 2.20, 0.0)
  ];

  startFlight({
    nextFlyState: STATE.FLY_TO_CENTER,
    arrivalState: STATE.LIBRARY_CENTER,
    posPoints: points,
    lookStart: startLook,
    lookEndFn: (nowTime) => world.getCenterPose(nowTime, app.smoothPointerX, app.smoothPointerY).lookAt,
    duration: 2.8,
    swayBoost: 1.35
  });
}

function flyCenterToBookSection(book) {
  app.selectedBook = book;
  world.setHeroBook(book);

  const startPos = app.baseCamPos.clone();
  const startLook = app.baseLookAt.clone();
  const targetPose = world.getBookSectionPose(book);
  const theta = targetPose.theta;

  const mid1 = avoidLoanBalcony(
    new THREE.Vector3(
      Math.cos(theta - 0.65) * 2.9,
      THREE.MathUtils.lerp(startPos.y, targetPose.position.y, 0.36) + 0.4,
      Math.sin(theta - 0.65) * 2.9
    )
  );

  const mid2 = avoidLoanBalcony(
    new THREE.Vector3(
      Math.cos(theta - 0.22) * 6.8,
      THREE.MathUtils.lerp(startPos.y, targetPose.position.y, 0.78) + 0.16,
      Math.sin(theta - 0.22) * 6.8
    )
  );

  const verticalDist = Math.abs(targetPose.position.y - startPos.y);
  const duration = THREE.MathUtils.clamp(2.25 + verticalDist * 0.035, 2.25, 3.05);

  populateAirBookTypography(book);

  startFlight({
    nextFlyState: STATE.FLY_TO_SECTION,
    arrivalState: STATE.BOOK_SECTION,
    posPoints: [startPos, mid1, mid2, targetPose.position],
    lookStart: startLook,
    lookEndFn: () => world.getBookSectionPose(book).lookAt,
    duration,
    swayBoost: 1.25
  });
}

function flyBookSectionToLoanDesk() {
  const startPos = app.baseCamPos.clone();
  const startLook = app.baseLookAt.clone();
  world.releaseHeroBook();

  const mid1 = new THREE.Vector3(
    startPos.x * 0.28,
    THREE.MathUtils.lerp(startPos.y, -3.02, 0.42),
    startPos.z * 0.28
  );
  const mid2 = new THREE.Vector3(-0.65, -2.05, 1.35);
  const targetPose = world.getLoanDeskPose();

  startFlight({
    nextFlyState: STATE.FLY_TO_LOAN_DESK,
    arrivalState: STATE.LOAN_DESK,
    posPoints: [startPos, mid1, mid2, targetPose.position],
    lookStart: startLook,
    lookEndFn: () => world.getLoanDeskPose().lookAt,
    duration: 2.55,
    swayBoost: 1.2
  });
}

function flyBackToCenter() {
  world.releaseHeroBook();
  const startPos = app.baseCamPos.clone();
  const startLook = app.baseLookAt.clone();

  const mid1 = new THREE.Vector3(
    startPos.x * 0.42,
    THREE.MathUtils.lerp(startPos.y, 2.2, 0.48),
    startPos.z * 0.42 + 0.75
  );
  const mid2 = new THREE.Vector3(0.35, 1.35, 0.45);

  startFlight({
    nextFlyState: STATE.FLY_TO_CENTER,
    arrivalState: STATE.LIBRARY_CENTER,
    posPoints: [startPos, mid1, mid2, new THREE.Vector3(0, 2.2, 0)],
    lookStart: startLook,
    lookEndFn: (nowTime) => world.getCenterPose(nowTime, app.smoothPointerX, app.smoothPointerY).lookAt,
    duration: 2.35,
    swayBoost: 1.2
  });
}

function flyLoanDeskToReception() {
  world.releaseHeroBook();
  const startPos = app.baseCamPos.clone();
  const startLook = app.baseLookAt.clone();
  const receptionPose = world.getReceptionPose();

  const points = [
    startPos,
    new THREE.Vector3(0.6, 0.65, 1.25),
    new THREE.Vector3(10.2, 2.52, 0.48),
    new THREE.Vector3(15.75, 2.36, 0.70),
    receptionPose.position
  ];

  startFlight({
    nextFlyState: STATE.FLY_TO_RECEPTION,
    arrivalState: STATE.RECEPTION_LOGIN,
    posPoints: points,
    lookStart: startLook,
    lookEndFn: () => receptionPose.lookAt,
    duration: 2.95,
    swayBoost: 1.15,
    onArrive: () => {
      world.syncLoanDeskStack([], false);
    }
  });
}

// ============================================================================
// Diegetic Air Typography Population & 3D Screen Projection
// ============================================================================
function populateAirBookTypography(book) {
  const yearLabel = book.year < 0 ? `${Math.abs(book.year)} SM` : String(book.year);
  const alreadyBorrowed = isBookBorrowedInSession(book.id);

  dom.airBookSection.textContent = `${book.shelfCode} · ${book.sectionName}`;
  dom.airBookTitle.textContent = book.title;
  dom.airBookMeta.textContent = `${book.author} · ${yearLabel}`;
  dom.airBookSynopsis.textContent = book.synopsis;

  if (alreadyBorrowed) {
    dom.airBookStatus.textContent = "✦ Buku ini sudah berada di Meja Pinjaman Anda";
    dom.btnBorrowBook.textContent = "Pinjam Buku";
  } else {
    dom.airBookStatus.textContent = "● Tersedia di Rak Spiral";
    dom.btnBorrowBook.textContent = "Pinjam Buku";
  }
}

function populateLoanDeskTypography(loanResult) {
  const { loan, alreadyBorrowed, session } = loanResult;
  const totalCount = session.borrowedBooks.length;
  const titlesList = session.borrowedBooks.map((b) => b.bookTitle).join(" · ");

  dom.airLoanTitle.textContent = loan.bookTitle;
  dom.airLoanBorrower.textContent = `Peminjam: ${session.memberName} (${session.memberId})`;
  dom.airLoanDue.textContent = alreadyBorrowed
    ? `Buku ini telah tercatat dalam tumpukan pinjaman Anda. Tenggat pengembalian virtual hingga ${formatDateId(loan.dueDate)}.`
    : `Buku telah diserahkan ke meja peminjaman. Tenggat pengembalian virtual hingga ${formatDateId(loan.dueDate)}.`;
  dom.airLoanSummary.textContent = `Total Pinjaman Kunjungan Ini (${totalCount}): ${titlesList}`;
}

function positionFloatingAirElement(el, worldAnchor, elapsed) {
  const screen = world.projectToScreen(worldAnchor);
  if (!screen.visible) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rectW = el.offsetWidth || 380;
  const rectH = el.offsetHeight || 280;
  const isMobile = vw <= 720;

  let targetX = isMobile ? screen.x - rectW * 0.5 : screen.x;
  let targetY = isMobile ? screen.y : screen.y - rectH * 0.48;

  // Keep every word and button strictly inside safe viewport bounds
  const padX = 20;
  const padTop = 74;
  const padBottom = 24;
  targetX = THREE.MathUtils.clamp(targetX, padX, Math.max(padX, vw - rectW - padX));
  targetY = THREE.MathUtils.clamp(targetY, padTop, Math.max(padTop, vh - rectH - padBottom));

  const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.45) * 5.5;
  const floatX = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.92) * 3.0;
  const tiltY = isMobile || prefersReducedMotion ? 0 : -5.5 + Math.sin(elapsed * 0.8) * 1.4;

  el.style.transform = `translate3d(${(targetX + floatX).toFixed(1)}px, ${(targetY + floatY).toFixed(1)}px, 0) perspective(900px) rotateY(${tiltY.toFixed(2)}deg)`;
}

// ============================================================================
// UI Event Handlers
// ============================================================================
function renderSearchSuggestions(books) {
  dom.searchSuggestions.innerHTML = "";
  const slice = books.slice(0, 6);
  for (const book of slice) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "air-suggestion-whisper";
    btn.textContent = book.title;
    btn.addEventListener("click", () => {
      if (isFlying() || app.state !== STATE.LIBRARY_CENTER) return;
      dom.inputBookSearch.value = book.title;
      dom.searchFeedback.textContent = "";
      flyCenterToBookSection(book);
    });
    dom.searchSuggestions.appendChild(btn);
  }
}

function bindEvents() {
  window.addEventListener("pointermove", (e) => {
    app.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    app.pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  });

  // Scene 1: Login Akun Perpustakaan Virtual di Meja Resepsionis
  dom.loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isFlying() || app.state !== STATE.RECEPTION_LOGIN) return;

    const result = loginVirtualAccount(dom.inputMemberName.value, dom.inputMemberId.value);
    if (!result.ok) {
      dom.receptionFeedback.textContent = result.error;
      dom.inputMemberName.focus();
      return;
    }

    dom.receptionFeedback.textContent = "";
    dom.inputBookSearch.value = "";
    renderSearchSuggestions(FEATURED_SUGGESTIONS.map(findFeaturedBook).filter(Boolean));
    world.syncLoanDeskStack([], false);
    flyReceptionToCenter(clock.getElapsedTime());
  });

  // Scene 2: Live whisper filter & Floating Search Submit
  dom.inputBookSearch.addEventListener("input", () => {
    const q = dom.inputBookSearch.value.trim();
    dom.searchFeedback.textContent = "";
    if (!q) {
      renderSearchSuggestions(FEATURED_SUGGESTIONS.map(findFeaturedBook).filter(Boolean));
      return;
    }
    const matches = searchBooks(q);
    if (matches.length > 0) {
      renderSearchSuggestions(matches);
    } else {
      renderSearchSuggestions(FEATURED_SUGGESTIONS.map(findFeaturedBook).filter(Boolean));
    }
  });

  dom.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (isFlying() || app.state !== STATE.LIBRARY_CENTER) return;

    const query = dom.inputBookSearch.value.trim();
    if (!query) {
      dom.searchFeedback.textContent =
        "Ketik judul buku yang ingin dicari, atau sentuh salah satu judul di bawah ini.";
      return;
    }

    const matches = searchBooks(query);
    if (matches.length === 0) {
      dom.searchFeedback.textContent = `“${query}” belum ditemukan di rak spiral — coba 'Bumi Manusia', 'Cosmos', 'Dunia Sophie', atau 'Piranesi'.`;
      return;
    }

    dom.searchFeedback.textContent = "";
    flyCenterToBookSection(matches[0]);
  });

  // Scene 3: Tombol "Pinjam Buku" & aksi sekunder kembali mencari
  dom.btnBorrowBook.addEventListener("click", () => {
    if (isFlying() || app.state !== STATE.BOOK_SECTION || !app.selectedBook) return;

    const loanResult = borrowBookInSession(app.selectedBook);
    if (!loanResult.ok) {
      flyLoanDeskToReception();
      return;
    }

    app.latestLoan = loanResult;
    world.syncLoanDeskStack(loanResult.session.borrowedBooks, !loanResult.alreadyBorrowed);
    populateLoanDeskTypography(loanResult);
    updateMemberHud();
    flyBookSectionToLoanDesk();
  });

  dom.btnBackToCenter.addEventListener("click", () => {
    if (isFlying() || app.state !== STATE.BOOK_SECTION) return;
    flyBackToCenter();
  });

  // Scene 4: Meja Pemberian Buku Pinjaman -> "Pinjam Buku Lagi" & "Selesai"
  dom.btnBorrowMore.addEventListener("click", () => {
    if (isFlying() || app.state !== STATE.LOAN_DESK) return;
    dom.inputBookSearch.value = "";
    renderSearchSuggestions(FEATURED_SUGGESTIONS.map(findFeaturedBook).filter(Boolean));
    flyBackToCenter();
  });

  dom.btnFinishLoan.addEventListener("click", () => {
    if (isFlying() || app.state !== STATE.LOAN_DESK) return;
    const completed = finishCurrentSession();
    if (completed) {
      const total = completed.borrowedBooks?.length || 0;
      dom.receptionFeedback.textContent =
        total > 0
          ? `Kunjungan ${completed.memberName} selesai (${total} buku tercatat di riwayat pinjaman).`
          : "";
    }
    flyLoanDeskToReception();
  });
}

// ============================================================================
// Main Animation Loop (Quintic Spline + Organic Float & Sway)
// ============================================================================
function quinticEaseInOut(u) {
  const t = THREE.MathUtils.clamp(u, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const clock = new THREE.Clock();
const finalCamPos = new THREE.Vector3();
const finalLookAt = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  app.smoothPointerX += (app.pointerX - app.smoothPointerX) * Math.min(1, dt * 3.5);
  app.smoothPointerY += (app.pointerY - app.smoothPointerY) * Math.min(1, dt * 3.5);

  let swayScale = 1.0;

  if (app.flight) {
    app.flight.elapsed += dt;
    const rawU = Math.min(1, app.flight.elapsed / app.flight.duration);
    const easedU = quinticEaseInOut(rawU);

    app.flight.posCurve.getPoint(easedU, app.baseCamPos);
    const targetLook = app.flight.lookEndFn(elapsed);
    app.baseLookAt.lerpVectors(app.flight.lookStart, targetLook, easedU);

    // Bell-curve boost so float & sway feels weightless mid-flight and settles smoothly on arrival
    const flightEnvelope = Math.sin(rawU * Math.PI);
    swayScale = 0.65 + flightEnvelope * app.flight.swayBoost;

    if (rawU >= 1) {
      const doneFlight = app.flight;
      app.flight = null;
      if (typeof doneFlight.onArrive === "function") {
        doneFlight.onArrive();
      }
      setSceneUI(doneFlight.arrivalState);
    }
  } else {
    // Stationary / hover scene poses
    if (app.state === STATE.RECEPTION_LOGIN) {
      const pose = world.getReceptionPose();
      app.baseCamPos.copy(pose.position);
      app.baseLookAt.copy(pose.lookAt);
      app.baseLookAt.x += app.smoothPointerY * 0.05;
      app.baseLookAt.z += app.smoothPointerX * 0.35;
      swayScale = 0.32;
    } else if (app.state === STATE.LIBRARY_CENTER) {
      const pose = world.getCenterPose(elapsed, app.smoothPointerX, app.smoothPointerY);
      app.baseCamPos.copy(pose.position);
      app.baseLookAt.copy(pose.lookAt);
      swayScale = 0.95;
    } else if (app.state === STATE.BOOK_SECTION && app.selectedBook) {
      const pose = world.getBookSectionPose(app.selectedBook);
      app.baseCamPos.lerp(pose.position, Math.min(1, dt * 4));
      app.baseLookAt.lerp(pose.lookAt, Math.min(1, dt * 4));
      swayScale = 0.45;
    } else if (app.state === STATE.LOAN_DESK) {
      const pose = world.getLoanDeskPose();
      app.baseCamPos.lerp(pose.position, Math.min(1, dt * 4));
      app.baseLookAt.lerp(pose.lookAt, Math.min(1, dt * 4));
      swayScale = 0.42;
    }
  }

  // Multi-sine incommensurate Float & Sway offset
  const motionFactor = prefersReducedMotion ? 0.18 : 1.0;
  const amp = swayScale * motionFactor;

  const floatX = Math.sin(elapsed * 0.73) * 0.13 * amp;
  const floatY = Math.sin(elapsed * 1.13 + 0.6) * 0.17 * amp;
  const floatZ = Math.cos(elapsed * 0.61) * 0.11 * amp;
  const swayRoll = Math.sin(elapsed * 0.85 + 0.3) * 0.021 * amp;

  finalCamPos.copy(app.baseCamPos).add(new THREE.Vector3(floatX, floatY, floatZ));
  finalLookAt.copy(app.baseLookAt);

  world.camera.up.set(0, 1, 0);
  world.camera.position.copy(finalCamPos);
  world.camera.lookAt(finalLookAt);
  world.camera.rotateZ(swayRoll);

  world.update(dt, elapsed);

  // Project 3D world anchors for Diegetic Floating Typography (Zero Pop-Up)
  if (app.state === STATE.BOOK_SECTION && app.selectedBook) {
    positionFloatingAirElement(dom.airBookBox, world.heroState.textAnchorWorld, elapsed);
  } else if (app.state === STATE.LOAN_DESK) {
    const loanPose = world.getLoanDeskPose();
    positionFloatingAirElement(dom.airLoanBox, loanPose.textAnchor, elapsed);
  }

  world.render();
}

animate();
