import * as THREE from "three";

export const HELIX_RADIUS = 13.8;
export const HELIX_PITCH = 9.6;

export function helixY(turn, thetaRad) {
  const twoPi = Math.PI * 2;
  const normTheta = ((thetaRad % twoPi) + twoPi) % twoPi;
  return (turn + normTheta / twoPi) * HELIX_PITCH;
}

export function createSpiralWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x0c0907);
  scene.background = fogColor;
  scene.fog = new THREE.FogExp2(0x0c0907, 0.0215);

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    130
  );

  // Shared materials
  const mats = {
    darkWalnut: new THREE.MeshStandardMaterial({
      color: 0x2b1b12,
      roughness: 0.68,
      metalness: 0.08
    }),
    warmMahogany: new THREE.MeshStandardMaterial({
      color: 0x3f2518,
      roughness: 0.58,
      metalness: 0.1
    }),
    agedBrass: new THREE.MeshStandardMaterial({
      color: 0xc59b52,
      roughness: 0.32,
      metalness: 0.82
    }),
    velvetPad: new THREE.MeshStandardMaterial({
      color: 0x4b191d,
      roughness: 0.88,
      metalness: 0.02
    }),
    emeraldShade: new THREE.MeshStandardMaterial({
      color: 0x1e563f,
      emissive: 0x123826,
      emissiveIntensity: 0.75,
      roughness: 0.28,
      metalness: 0.15
    }),
    amberLampShade: new THREE.MeshStandardMaterial({
      color: 0xd99b43,
      emissive: 0xc97b24,
      emissiveIntensity: 0.9,
      roughness: 0.3,
      metalness: 0.1
    }),
    sconceGlow: new THREE.MeshBasicMaterial({
      color: 0xffd596
    }),
    creamPages: new THREE.MeshStandardMaterial({
      color: 0xf1e6d0,
      roughness: 0.82,
      metalness: 0.02
    }),
    stoneFloor: new THREE.MeshStandardMaterial({
      color: 0x1c1613,
      roughness: 0.76,
      metalness: 0.08
    })
  };

  // Ambient & vertical atrium illumination
  const hemiLight = new THREE.HemisphereLight(0xffdfb0, 0x1a1210, 0.72);
  scene.add(hemiLight);

  const atriumLights = [-24, -12, 0, 12, 24].map((yPos, idx) => {
    const light = new THREE.PointLight(
      idx % 2 === 0 ? 0xffc77d : 0xffb36b,
      36,
      38,
      1.45
    );
    light.position.set(0, yPos, 0);
    scene.add(light);
    return { light, baseOffset: yPos };
  });

  // Infinite Helical Spiral Shelves (19 full turns, ~18,500 instanced books in 1 draw call)
  const spiralGroup = new THREE.Group();
  scene.add(spiralGroup);
  buildInfiniteHelix(spiralGroup, mats);

  // Entrance Reception Foyer & Meja Resepsionis (Turn 0, theta = 0)
  const receptionDeskGroup = buildReceptionFoyer(scene, mats);

  // Meja Pemberian Buku Pinjaman on cantilevered balcony (Turn -1, theta = PI, y = -4.8)
  const { loanDeskGroup, loanStackGroup, loanSpotlight } = buildLoanBalcony(scene, mats);

  // Hero 3D Book & warm section reading spotlight (for BOOK_SECTION)
  const { heroBookGroup, heroCoverMeshes, sectionLight } = buildHeroBook(scene, mats);

  // Floating golden dust motes in the central spiral void
  const dustSystem = buildDustMotes(scene);

  // Active Hero Book state
  const heroState = {
    active: false,
    book: null,
    extractProgress: 0,
    targetProgress: 0,
    shelfOrigin: new THREE.Vector3(),
    hoverOrigin: new THREE.Vector3(),
    textAnchorWorld: new THREE.Vector3(),
    shelfTheta: 0
  };

  // Active Loan Desk Book arrival animation state
  const loanAnim = {
    newestMesh: null,
    dropProgress: 1
  };

  function setHeroBook(book) {
    if (!book) {
      heroState.targetProgress = 0;
      return;
    }
    heroState.book = book;
    heroState.active = true;
    heroState.extractProgress = 0;
    heroState.targetProgress = 1;

    const col = new THREE.Color(book.coverColor || "#5C2420");
    for (const mesh of heroCoverMeshes) {
      mesh.material.color.copy(col);
    }

    const theta = (book.spiralPos.angleDeg * Math.PI) / 180;
    const deckY = helixY(book.spiralPos.turn, theta);
    const row = Math.max(1, Math.min(3, book.spiralPos.shelfRow || 2));
    const shelfY = deckY + 1.18 + (row - 1) * 0.62;

    heroState.shelfTheta = theta;
    heroState.shelfOrigin.set(
      (HELIX_RADIUS - 0.12) * Math.cos(theta),
      shelfY,
      (HELIX_RADIUS - 0.12) * Math.sin(theta)
    );
    heroBookGroup.visible = true;
    sectionLight.intensity = 24;
  }

  function releaseHeroBook() {
    heroState.targetProgress = 0;
  }

  function syncLoanDeskStack(borrowedBooks = [], animateNewest = false) {
    while (loanStackGroup.children.length > 0) {
      const child = loanStackGroup.children.pop();
      loanStackGroup.remove(child);
    }
    loanAnim.newestMesh = null;

    const visibleBooks = borrowedBooks.slice(-6);
    visibleBooks.forEach((item, index) => {
      const bookMesh = createDeskBookMesh(item.coverColor || "#5C2420", mats);
      const baseY = index * 0.085;
      const yawJitter = ((index * 37) % 11 - 5) * 0.035;
      bookMesh.position.set(0, baseY, 0);
      bookMesh.rotation.y = 0.25 + yawJitter;
      bookMesh.userData.restingY = baseY;
      loanStackGroup.add(bookMesh);

      if (animateNewest && index === visibleBooks.length - 1) {
        loanAnim.newestMesh = bookMesh;
        loanAnim.dropProgress = 0;
        bookMesh.position.y = baseY + 0.55;
      }
    });
  }

  function getReceptionPose() {
    return {
      position: new THREE.Vector3(18.55, 1.70, 0.0),
      lookAt: new THREE.Vector3(11.2, 1.44, 0.0)
    };
  }

  function getCenterPose(elapsed = 0, pointerX = 0, pointerY = 0) {
    const panAngle = elapsed * 0.055 + pointerX * 0.36;
    const lookRadius = 12.5;
    const lookY = 4.4 + Math.sin(elapsed * 0.24) * 2.3 - pointerY * 1.8;
    return {
      position: new THREE.Vector3(0, 2.2, 0),
      lookAt: new THREE.Vector3(
        Math.cos(panAngle) * lookRadius,
        lookY,
        Math.sin(panAngle) * lookRadius
      )
    };
  }

  function getBookSectionPose(book, aspect = getAspect()) {
    const theta = (book.spiralPos.angleDeg * Math.PI) / 180;
    const deckY = helixY(book.spiralPos.turn, theta);
    const row = Math.max(1, Math.min(3, book.spiralPos.shelfRow || 2));
    const shelfY = deckY + 1.18 + (row - 1) * 0.62;

    const uRad = new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta));
    const uRight = new THREE.Vector3(-Math.sin(theta), 0, Math.cos(theta));
    const isPortrait = aspect < 0.92;

    if (isPortrait) {
      const hoverPos = uRad.clone().multiplyScalar(12.68).add(new THREE.Vector3(0, shelfY + 0.48, 0));
      const textAnchor = uRad.clone().multiplyScalar(12.58).add(new THREE.Vector3(0, shelfY - 0.34, 0));
      const camPos = uRad.clone().multiplyScalar(8.45).add(new THREE.Vector3(0, shelfY + 0.04, 0));
      const lookAt = uRad.clone().multiplyScalar(12.65).add(new THREE.Vector3(0, shelfY + 0.04, 0));
      return { position: camPos, lookAt, hoverPos, textAnchor, theta };
    }

    const hoverPos = uRad
      .clone()
      .multiplyScalar(12.68)
      .addScaledVector(uRight, -0.56)
      .add(new THREE.Vector3(0, shelfY + 0.04, 0));

    const textAnchor = uRad
      .clone()
      .multiplyScalar(12.58)
      .addScaledVector(uRight, 0.38)
      .add(new THREE.Vector3(0, shelfY + 0.26, 0));

    const camPos = uRad
      .clone()
      .multiplyScalar(9.45)
      .addScaledVector(uRight, 0.16)
      .add(new THREE.Vector3(0, shelfY + 0.02, 0));

    const lookAt = uRad
      .clone()
      .multiplyScalar(12.65)
      .addScaledVector(uRight, 0.14)
      .add(new THREE.Vector3(0, shelfY + 0.02, 0));

    return { position: camPos, lookAt, hoverPos, textAnchor, theta };
  }

  function getLoanDeskPose(aspect = getAspect()) {
    const isPortrait = aspect < 0.92;
    if (isPortrait) {
      return {
        position: new THREE.Vector3(-2.55, -2.80, 0.0),
        lookAt: new THREE.Vector3(-6.35, -3.50, 0.0),
        textAnchor: new THREE.Vector3(-6.15, -3.02, 0.0)
      };
    }
    return {
      position: new THREE.Vector3(-3.18, -2.96, -0.18),
      lookAt: new THREE.Vector3(-6.38, -3.42, -0.12),
      textAnchor: new THREE.Vector3(-6.15, -3.14, -0.06)
    };
  }

  function getAspect() {
    return window.innerWidth / Math.max(window.innerHeight, 1);
  }

  function projectToScreen(worldVec) {
    const projected = worldVec.clone().project(camera);
    return {
      x: (projected.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      visible: projected.z < 1
    };
  }

  function update(dt, elapsed) {
    // Follow camera vertical band with atrium lights so illumination never dims at high/low turns
    const camBand = Math.round(camera.position.y / 12) * 12;
    for (const item of atriumLights) {
      item.light.position.y = camBand + item.baseOffset;
    }

    // Update floating golden dust particles wrapped cleanly around camera height
    updateDustMotes(dustSystem, elapsed, camera.position.y);

    // Update Hero Book extraction & levitation
    if (heroState.active && heroState.book) {
      const speed = heroState.targetProgress > heroState.extractProgress ? 2.4 : 3.2;
      heroState.extractProgress += (heroState.targetProgress - heroState.extractProgress) * Math.min(1, dt * speed);

      const pose = getBookSectionPose(heroState.book, getAspect());
      heroState.hoverOrigin.copy(pose.hoverPos);
      heroState.textAnchorWorld.copy(pose.textAnchor);

      const p = smoothStep(heroState.extractProgress);
      heroBookGroup.position.lerpVectors(heroState.shelfOrigin, heroState.hoverOrigin, p);
      heroBookGroup.position.y += Math.sin(elapsed * 2.1) * 0.045 * p;

      // Rotate book from shelf-spine orientation to slightly angled reader view
      const spineAngle = -pose.theta + Math.PI;
      const openTilt = spineAngle + 0.42 * p + Math.sin(elapsed * 1.3) * 0.04 * p;
      heroBookGroup.rotation.set(0.08 * p, openTilt, Math.sin(elapsed * 1.6) * 0.025 * p);

      // Position spotlight slightly inward from the levitating book
      const lightPos = heroBookGroup.position.clone().multiplyScalar(0.84);
      lightPos.y += 0.65;
      sectionLight.position.copy(lightPos);
      sectionLight.intensity = 26 * p;

      if (heroState.targetProgress === 0 && heroState.extractProgress < 0.015) {
        heroState.active = false;
        heroBookGroup.visible = false;
        sectionLight.intensity = 0;
      }
    }

    // Animate newly borrowed book settling onto the Loan Handover Desk
    if (loanAnim.newestMesh && loanAnim.dropProgress < 1) {
      loanAnim.dropProgress = Math.min(1, loanAnim.dropProgress + dt * 1.8);
      const ease = 1 - Math.pow(1 - loanAnim.dropProgress, 3);
      const restY = loanAnim.newestMesh.userData.restingY || 0;
      loanAnim.newestMesh.position.y = restY + (1 - ease) * 0.55;
    }

    // Subtle warm lamp flicker on Loan Desk
    loanSpotlight.intensity = 15 + Math.sin(elapsed * 3.7) * 0.6;
  }

  function render() {
    renderer.render(scene, camera);
  }

  function handleResize() {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener("resize", handleResize);

  return {
    scene,
    camera,
    renderer,
    receptionDeskGroup,
    loanDeskGroup,
    heroState,
    setHeroBook,
    releaseHeroBook,
    syncLoanDeskStack,
    getReceptionPose,
    getCenterPose,
    getBookSectionPose,
    getLoanDeskPose,
    getAspect,
    projectToScreen,
    update,
    render
  };
}

function smoothStep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function buildInfiniteHelix(parent, mats) {
  const MIN_TURN = -9;
  const MAX_TURN = 9;
  const BAYS_PER_TURN = 28;
  const twoPi = Math.PI * 2;
  const bayArc = (twoPi * HELIX_RADIUS) / BAYS_PER_TURN;

  const activeBays = [];
  for (let turn = MIN_TURN; turn <= MAX_TURN; turn++) {
    for (let b = 0; b < BAYS_PER_TURN; b++) {
      // Leave grand archway portal open at turn 0, theta ~ 0 for Reception Foyer vista
      if (turn === 0 && (b === 0 || b === BAYS_PER_TURN - 1)) {
        continue;
      }
      const theta = (b / BAYS_PER_TURN) * twoPi;
      const y = (turn + b / BAYS_PER_TURN) * HELIX_PITCH;
      activeBays.push({ turn, bayIndex: b, theta, y });
    }
  }

  const bayCount = activeBays.length;

  // 1. Helical walkway floor slabs
  const deckGeo = new THREE.BoxGeometry(2.55, 0.24, bayArc * 1.06);
  const deckInst = new THREE.InstancedMesh(deckGeo, mats.darkWalnut, bayCount);

  // 2. Bookcase back panels & vertical dividers
  const backGeo = new THREE.BoxGeometry(0.22, 3.45, bayArc * 1.03);
  const backInst = new THREE.InstancedMesh(backGeo, mats.darkWalnut, bayCount);

  const pillarGeo = new THREE.BoxGeometry(0.68, 3.55, 0.18);
  const pillarInst = new THREE.InstancedMesh(pillarGeo, mats.warmMahogany, bayCount);

  // 3. Horizontal shelf planks (5 levels per bay: 4 book shelves + top cornice)
  const plankGeo = new THREE.BoxGeometry(0.58, 0.08, bayArc * 1.02);
  const plankInst = new THREE.InstancedMesh(plankGeo, mats.warmMahogany, bayCount * 5);

  // 4. Brass balustrade posts & helical handrail segments
  const postGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.88, 6);
  const postInst = new THREE.InstancedMesh(postGeo, mats.agedBrass, bayCount * 2);

  const railGeo = new THREE.BoxGeometry(0.07, 0.06, bayArc * 1.06);
  const railInst = new THREE.InstancedMesh(railGeo, mats.agedBrass, bayCount);

  // 5. Warm reading sconce globes (every 2nd bay)
  const sconceCount = Math.ceil(bayCount / 2);
  const sconceGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const sconceInst = new THREE.InstancedMesh(sconceGeo, mats.sconceGlow, sconceCount);

  // 6. Thousands of instanced 3D Books (4 rows * 8 books per bay)
  const BOOKS_PER_ROW = 8;
  const ROWS = 4;
  const totalBooks = bayCount * ROWS * BOOKS_PER_ROW;
  const bookGeo = new THREE.BoxGeometry(0.36, 0.44, 0.13);
  const bookMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.65,
    metalness: 0.06
  });
  const bookInst = new THREE.InstancedMesh(bookGeo, bookMat, totalBooks);

  const palette = [
    new THREE.Color(0x6b2720),
    new THREE.Color(0x234252),
    new THREE.Color(0x2c4a3b),
    new THREE.Color(0x5c3a24),
    new THREE.Color(0x4b2333),
    new THREE.Color(0x734b24),
    new THREE.Color(0x2b3048),
    new THREE.Color(0x592b24),
    new THREE.Color(0x3f372e),
    new THREE.Color(0x8a6432)
  ];

  const dummy = new THREE.Object3D();
  let plankIdx = 0;
  let postIdx = 0;
  let sconceIdx = 0;
  let bookIdx = 0;
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const slopeAngle = Math.atan2(HELIX_PITCH, twoPi * HELIX_RADIUS);

  activeBays.forEach((bay, i) => {
    const { theta, y } = bay;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // Walkway deck
    const rDeck = HELIX_RADIUS - 0.52;
    dummy.position.set(rDeck * cos, y - 0.12, rDeck * sin);
    dummy.rotation.set(0, -theta, 0);
    dummy.rotateX(slopeAngle);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    deckInst.setMatrixAt(i, dummy.matrix);

    // Bookcase back wall
    const rBack = HELIX_RADIUS + 0.48;
    dummy.position.set(rBack * cos, y + 1.72, rBack * sin);
    dummy.rotation.set(0, -theta, 0);
    dummy.updateMatrix();
    backInst.setMatrixAt(i, dummy.matrix);

    // Divider pillar
    const rPillar = HELIX_RADIUS + 0.18;
    const edgeTheta = theta + twoPi / (BAYS_PER_TURN * 2);
    dummy.position.set(
      rPillar * Math.cos(edgeTheta),
      y + 1.76,
      rPillar * Math.sin(edgeTheta)
    );
    dummy.rotation.set(0, -edgeTheta, 0);
    dummy.updateMatrix();
    pillarInst.setMatrixAt(i, dummy.matrix);

    // 5 horizontal shelf planks
    const shelfOffsets = [0.92, 1.54, 2.16, 2.78, 3.42];
    for (const sOff of shelfOffsets) {
      const rPlank = HELIX_RADIUS + 0.18;
      dummy.position.set(rPlank * cos, y + sOff, rPlank * sin);
      dummy.rotation.set(0, -theta, 0);
      dummy.updateMatrix();
      plankInst.setMatrixAt(plankIdx++, dummy.matrix);
    }

    // Brass balustrade posts + rail
    const rRail = HELIX_RADIUS - 1.24;
    for (const sub of [-0.25, 0.25]) {
      const subTheta = theta + (sub * twoPi) / BAYS_PER_TURN;
      dummy.position.set(
        rRail * Math.cos(subTheta),
        y + 0.44,
        rRail * Math.sin(subTheta)
      );
      dummy.rotation.set(0, -subTheta, 0);
      dummy.updateMatrix();
      postInst.setMatrixAt(postIdx++, dummy.matrix);
    }

    dummy.position.set(rRail * cos, y + 0.88, rRail * sin);
    dummy.rotation.set(0, -theta, 0);
    dummy.rotateX(slopeAngle);
    dummy.updateMatrix();
    railInst.setMatrixAt(i, dummy.matrix);

    // Sconce globe on alternating pillars
    if (i % 2 === 0 && sconceIdx < sconceCount) {
      const rSconce = HELIX_RADIUS - 0.24;
      dummy.position.set(
        rSconce * Math.cos(edgeTheta),
        y + 3.12,
        rSconce * Math.sin(edgeTheta)
      );
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      sconceInst.setMatrixAt(sconceIdx++, dummy.matrix);
    }

    // Populate 4 shelf rows of varied books
    const rowBaseHeights = [1.18, 1.80, 2.42, 3.04];
    for (let r = 0; r < ROWS; r++) {
      for (let k = 0; k < BOOKS_PER_ROW; k++) {
        const frac = (k + 0.5) / BOOKS_PER_ROW - 0.5;
        const bTheta = theta + frac * (twoPi / BAYS_PER_TURN) * 0.86;
        const hScale = 0.82 + nextRand() * 0.34;
        const thickScale = 0.78 + nextRand() * 0.46;
        const depthPull = (nextRand() - 0.5) * 0.08;
        const rBook = HELIX_RADIUS + 0.12 + depthPull;

        dummy.position.set(
          rBook * Math.cos(bTheta),
          y + rowBaseHeights[r] - (1 - hScale) * 0.18,
          rBook * Math.sin(bTheta)
        );
        dummy.rotation.set((nextRand() - 0.5) * 0.06, -bTheta, 0);
        dummy.scale.set(1, hScale, thickScale);
        dummy.updateMatrix();
        bookInst.setMatrixAt(bookIdx, dummy.matrix);

        const baseCol = palette[Math.floor(nextRand() * palette.length)];
        bookInst.setColorAt(bookIdx, baseCol);
        bookIdx++;
      }
    }
  });

  bookInst.instanceMatrix.needsUpdate = true;
  if (bookInst.instanceColor) bookInst.instanceColor.needsUpdate = true;

  parent.add(deckInst, backInst, pillarInst, plankInst, postInst, railInst, sconceInst, bookInst);
}

function buildReceptionFoyer(scene, mats) {
  const group = new THREE.Group();

  // Reception floor platform extending outward from the spiral archway at x = 12.6..21.2
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 7.6), mats.stoneFloor);
  floor.position.set(16.9, -0.15, 0);
  group.add(floor);

  // Brass inlay threshold frame around the Grand Archway
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), mats.warmMahogany);
  leftPillar.position.set(13.9, 2.5, -2.55);
  const rightPillar = leftPillar.clone();
  rightPillar.position.z = 2.55;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 5.9), mats.warmMahogany);
  lintel.position.set(13.9, 5.1, 0);
  const brassBeam = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 5.95), mats.agedBrass);
  brassBeam.position.set(13.9, 4.74, 0);
  group.add(leftPillar, rightPillar, lintel, brassBeam);

  // Side walls of reception foyer
  const sideWallGeo = new THREE.BoxGeometry(7.5, 5.4, 0.35);
  const leftWall = new THREE.Mesh(sideWallGeo, mats.darkWalnut);
  leftWall.position.set(17.5, 2.6, -3.6);
  const rightWall = leftWall.clone();
  rightWall.position.z = 3.6;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.35, 7.6), mats.darkWalnut);
  ceiling.position.set(17.5, 5.35, 0);
  group.add(leftWall, rightWall, ceiling);

  // Meja Resepsionis (Sculpted walnut & brass desk at x = 16.25, z = 0)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(16.25, 0, 0);

  const deskBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.0, 2.95), mats.warmMahogany);
  deskBody.position.y = 0.5;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 3.16), mats.darkWalnut);
  deskTop.position.y = 1.04;
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.035, 3.19), mats.agedBrass);
  brassTrim.position.y = 1.01;
  const frontPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 2.35), mats.agedBrass);
  frontPlinth.position.set(0.53, 0.5, 0);

  // Open leather guest register ledger on desk
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.85), mats.velvetPad);
  blotter.position.set(0.08, 1.09, 0.0);
  const pageLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.24), mats.creamPages);
  pageLeft.position.set(0.08, 1.11, -0.13);
  pageLeft.rotation.x = 0.03;
  const pageRight = pageLeft.clone();
  pageRight.position.z = 0.13;
  pageRight.rotation.x = -0.03;

  // Classic green banker's desk lamp on the left side of the reception desk
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.04, 16), mats.agedBrass);
  lampBase.position.set(-0.15, 1.10, -1.12);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), mats.agedBrass);
  lampStem.position.set(-0.15, 1.31, -1.12);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.28, 14, 1, false, 0, Math.PI), mats.emeraldShade);
  lampShade.rotation.z = Math.PI * 0.5;
  lampShade.rotation.y = Math.PI * 0.5;
  lampShade.position.set(-0.15, 1.52, -1.12);

  const receptionLight = new THREE.PointLight(0xffcf87, 16, 9, 1.5);
  receptionLight.position.set(0.15, 1.85, -0.65);

  deskGroup.add(
    deskBody,
    deskTop,
    brassTrim,
    frontPlinth,
    blotter,
    pageLeft,
    pageRight,
    lampBase,
    lampStem,
    lampShade,
    receptionLight
  );

  group.add(deskGroup);
  scene.add(group);
  return deskGroup;
}

function buildLoanBalcony(scene, mats) {
  // Cantilevered circular balcony at turn = -1, theta = PI -> y = -4.8
  const balconyY = -4.8;
  const group = new THREE.Group();
  group.position.set(-6.4, balconyY, 0);

  // Circular platform & brass rim
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.35, 0.32, 32), mats.darkWalnut);
  platform.position.y = -0.16;
  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(2.64, 0.045, 10, 40), mats.agedBrass);
  brassRim.rotation.x = Math.PI * 0.5;
  brassRim.position.y = 0.0;
  group.add(platform, brassRim);

  // Curved brass balcony railing around outer arc (leaving bridge side & inner camera view clear)
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * 0.78 + (i / 13) * Math.PI * 1.56;
    // Leave front-facing arc lightly open or low so camera never hits a post
    const r = 2.52;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 8), mats.agedBrass);
    post.position.set(Math.cos(a) * r, 0.38, Math.sin(a) * r);
    group.add(post);
  }

  // Connecting bridge back to the spiral walkway at x = -12.6 (local x = -6.2 .. -2.4)
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 2.1), mats.darkWalnut);
  bridge.position.set(-4.3, -0.14, 0);
  const bridgeTrimL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 0.06), mats.agedBrass);
  bridgeTrimL.position.set(-4.3, 0.78, -1.0);
  const bridgeTrimR = bridgeTrimL.clone();
  bridgeTrimR.position.z = 1.0;
  group.add(bridge, bridgeTrimL, bridgeTrimR);

  // Meja Pemberian Buku Pinjaman (Loan Handover Desk)
  const loanDeskGroup = new THREE.Group();
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.98, 2.35), mats.warmMahogany);
  deskBase.position.y = 0.49;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 2.55), mats.darkWalnut);
  deskTop.position.y = 1.02;
  const deskBrass = new THREE.Mesh(new THREE.BoxGeometry(1.29, 0.035, 2.58), mats.agedBrass);
  deskBrass.position.y = 0.99;

  // Velvet book handover pad (placed on left side of desk in camera view: +Z)
  const handoverPad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.025, 0.92), mats.velvetPad);
  handoverPad.position.set(0.08, 1.07, 0.48);

  // Warm amber table lamp beside the handover pad on far-left end of desk
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.04, 14), mats.agedBrass);
  lBase.position.set(-0.14, 1.08, 0.98);
  const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10), mats.agedBrass);
  lPole.position.set(-0.14, 1.29, 0.98);
  const lShade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 16, 1, true), mats.amberLampShade);
  lShade.position.set(-0.14, 1.52, 0.98);

  const loanSpotlight = new THREE.PointLight(0xffc978, 15, 10, 1.4);
  loanSpotlight.position.set(0.35, 1.95, 0.55);

  // Dynamic stack container for physical borrowed 3D books
  const loanStackGroup = new THREE.Group();
  loanStackGroup.position.set(0.10, 1.09, 0.48);

  loanDeskGroup.add(
    deskBase,
    deskTop,
    deskBrass,
    handoverPad,
    lBase,
    lPole,
    lShade,
    loanSpotlight,
    loanStackGroup
  );

  group.add(loanDeskGroup);
  scene.add(group);
  return { loanDeskGroup: group, loanStackGroup, loanSpotlight };
}

function createDeskBookMesh(hexColor, mats) {
  const book = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: 0.55,
    metalness: 0.08
  });

  const bottomBoard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.52), coverMat);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.056, 0.49), mats.creamPages);
  pages.position.set(0.01, 0.034, 0);
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.52), coverMat);
  topBoard.position.y = 0.068;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.08, 0.52), coverMat);
  spine.position.set(-0.184, 0.034, 0);
  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.082, 0.03), mats.agedBrass);
  goldBand.position.set(-0.185, 0.034, 0.16);

  book.add(bottomBoard, pages, topBoard, spine, goldBand);
  return book;
}

function buildHeroBook(scene, mats) {
  const heroBookGroup = new THREE.Group();
  heroBookGroup.visible = false;

  const coverMat = new THREE.MeshStandardMaterial({
    color: 0x5c2420,
    roughness: 0.48,
    metalness: 0.1
  });

  // Upright book dimensions: depth X = 0.44, height Y = 0.62, thickness Z = 0.11
  const frontCover = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.016), coverMat);
  frontCover.position.z = 0.048;

  const backCover = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.016), coverMat);
  backCover.position.z = -0.048;

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.62, 0.112), coverMat);
  spine.position.x = -0.215;

  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.59, 0.082), mats.creamPages);
  pageBlock.position.x = 0.006;

  // Brass/gold foil spine ribs & cover emblem
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.116), mats.agedBrass);
  rib1.position.set(-0.216, 0.21, 0);
  const rib2 = rib1.clone();
  rib2.position.y = -0.21;
  const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.006), mats.agedBrass);
  frontFrame.position.set(0.01, 0.02, 0.057);

  heroBookGroup.add(frontCover, backCover, spine, pageBlock, rib1, rib2, frontFrame);
  scene.add(heroBookGroup);

  const sectionLight = new THREE.PointLight(0xffd28e, 0, 7.5, 1.4);
  scene.add(sectionLight);

  return {
    heroBookGroup,
    heroCoverMeshes: [frontCover, backCover, spine],
    sectionLight
  };
}

function buildDustMotes(scene) {
  const count = 320;
  const positions = new Float32Array(count * 3);
  const baseData = [];

  for (let i = 0; i < count; i++) {
    const r = 1.2 + Math.random() * 11.4;
    const a = Math.random() * Math.PI * 2;
    const yOff = (Math.random() - 0.5) * 32;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = yOff;
    positions[i * 3 + 2] = Math.sin(a) * r;
    baseData.push({
      r,
      a,
      yOff,
      speed: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xf4cf8e,
    size: 0.075,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  return { points, geo, baseData };
}

function updateDustMotes(dustSystem, elapsed, camY) {
  const posAttr = dustSystem.geo.attributes.position;
  const arr = posAttr.array;
  const span = 32;

  for (let i = 0; i < dustSystem.baseData.length; i++) {
    const d = dustSystem.baseData[i];
    const angle = d.a + elapsed * 0.02;
    let relY = ((d.yOff + elapsed * d.speed - camY) % span + span) % span - span * 0.5;
    arr[i * 3] = Math.cos(angle) * d.r + Math.sin(elapsed * 0.5 + d.phase) * 0.18;
    arr[i * 3 + 1] = camY + relY;
    arr[i * 3 + 2] = Math.sin(angle) * d.r + Math.cos(elapsed * 0.4 + d.phase) * 0.18;
  }

  posAttr.needsUpdate = true;
}
