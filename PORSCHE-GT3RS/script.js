
/* ==========================================
   PORSCHE 911 GT3 RS
   COMPLETE CINEMATIC WEBSITE ENGINE
========================================== */


/* ==========================================
   GLOBAL UTILITIES
========================================== */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}


/* ==========================================
   SECTION 1 — HERO FRAME ENGINE
========================================== */

const TOTAL_FRAMES = 233;
const IMAGE_FOLDER = "assets/exterior/";

const canvas = document.getElementById("carCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const counter = document.getElementById("frameCounter");
const hero = document.querySelector(".hero");
const storyMessage = document.getElementById("storyMessage");

const images = new Array(TOTAL_FRAMES);

let loadedCount = 0;
let lastDrawnFrame = -1;
let currentHeroProgress = 0;


function loadFrame(index) {
  if (index < 0 || index >= TOTAL_FRAMES) return;
  if (images[index]) return;

  const image = new Image();

  const frameNumber = String(index + 1).padStart(3, "0");

  image.src = `${IMAGE_FOLDER}frame-${frameNumber}.webp`;

  image.onload = () => {
    loadedCount++;

    const targetFrame = Math.round(
      currentHeroProgress * (TOTAL_FRAMES - 1)
    );

    if (index === 0 || index === targetFrame) {
      drawFrame(index);
    }
  };

  image.onerror = () => {
    console.warn(`Frame ${frameNumber} failed to load.`);
  };

  images[index] = image;
}


function drawFrame(index) {
  if (!canvas || !ctx) return;
  if (!images[index] || !images[index].complete) return;

  const image = images[index];

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  const imageRatio = image.width / image.height;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth;
  let drawHeight;

  if (imageRatio > canvasRatio) {
    drawHeight = canvasHeight;
    drawWidth = drawHeight * imageRatio;
  } else {
    drawWidth = canvasWidth;
    drawHeight = drawWidth / imageRatio;
  }

  const x = (canvasWidth - drawWidth) / 2;
  const y = (canvasHeight - drawHeight) / 2;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  ctx.drawImage(
    image,
    x,
    y,
    drawWidth,
    drawHeight
  );

  lastDrawnFrame = index;

  if (counter) {
    counter.textContent =
      `${String(index + 1).padStart(3, "0")} / ${TOTAL_FRAMES}`;
  }
}


function drawNearestFrame(index) {
  if (images[index] && images[index].complete) {
    drawFrame(index);
    return;
  }

  for (let distance = 1; distance < TOTAL_FRAMES; distance++) {
    const before = index - distance;
    const after = index + distance;

    if (
      before >= 0 &&
      images[before] &&
      images[before].complete
    ) {
      drawFrame(before);
      return;
    }

    if (
      after < TOTAL_FRAMES &&
      images[after] &&
      images[after].complete
    ) {
      drawFrame(after);
      return;
    }
  }
}


/* ==========================================
   HERO STORY TEXT
========================================== */

const heroStories = [
  {
    progress: 0,
    text: "BORN FOR THE UNFORGIVING"
  },
  {
    progress: 0.20,
    text: "ENGINEERED WITHOUT COMPROMISE"
  },
  {
    progress: 0.45,
    text: "PRECISION IN EVERY MOVEMENT"
  },
  {
    progress: 0.70,
    text: "BUILT TO PUSH BEYOND LIMITS"
  }
];


function updateHeroStory(progress) {
  if (!storyMessage) return;

  let activeStory = heroStories[0];

  for (const story of heroStories) {
    if (progress >= story.progress) {
      activeStory = story;
    }
  }

  if (storyMessage.textContent !== activeStory.text) {
    storyMessage.textContent = activeStory.text;
  }
}


/* ==========================================
   HERO SCROLL ENGINE
========================================== */

function updateHeroScroll() {
  if (!hero) return;

  const rect = hero.getBoundingClientRect();

  const maxScroll =
    hero.offsetHeight - window.innerHeight;

  if (maxScroll <= 0) return;

  const progress = clamp(
    -rect.top / maxScroll,
    0,
    1
  );

  currentHeroProgress = progress;

  const frameIndex = Math.round(
    progress * (TOTAL_FRAMES - 1)
  );

  if (frameIndex !== lastDrawnFrame) {
    drawNearestFrame(frameIndex);
  }

  updateHeroStory(progress);

  loadFrame(frameIndex);
  loadFrame(frameIndex - 1);
  loadFrame(frameIndex + 1);
  loadFrame(frameIndex - 2);
  loadFrame(frameIndex + 2);
}


/* ==========================================
   HERO FRAME PRELOADER
========================================== */

function preloadFrames() {
  let index = 0;

  function loadBatch() {
    const batchSize = 8;

    for (let i = 0; i < batchSize; i++) {
      if (index >= TOTAL_FRAMES) return;

      loadFrame(index);
      index++;
    }

    if (index < TOTAL_FRAMES) {
      setTimeout(loadBatch, 100);
    }
  }

  loadBatch();
}


/* ==========================================
   SECTION 2 — AERODYNAMICS ENGINE
========================================== */

const aeroSection = document.querySelector(".aero-section");

const aeroScenes = document.querySelectorAll(".aero-scene");

const aeroProgressFill =
  document.getElementById("aeroProgressFill");

const aeroSceneCounter =
  document.getElementById("aeroSceneCounter");

const TOTAL_SCENES = aeroScenes.length;


function updateAeroScroll() {
  if (!aeroSection || TOTAL_SCENES === 0) return;

  const rect = aeroSection.getBoundingClientRect();

  const maxScroll =
    aeroSection.offsetHeight - window.innerHeight;

  if (maxScroll <= 0) return;

  const progress = clamp(
    -rect.top / maxScroll,
    0,
    1
  );

  /*
    The intro only gets a short slice of the scroll
    (about one wheel flick). The remaining scenes
    share the rest of the scroll equally.
  */

  const INTRO_SHARE = 0.04;

  let activeIndex;

  if (progress < INTRO_SHARE) {
    activeIndex = 0;
  } else {
    const restProgress =
      (progress - INTRO_SHARE) / (1 - INTRO_SHARE);

    activeIndex = Math.min(
      1 + Math.floor(restProgress * (TOTAL_SCENES - 1)),
      TOTAL_SCENES - 1
    );
  }

  aeroScenes.forEach((scene, index) => {
    scene.classList.toggle(
      "active",
      index === activeIndex
    );
  });

  if (aeroProgressFill) {
    aeroProgressFill.style.height =
      `${progress * 100}%`;
  }

  if (aeroSceneCounter) {
    aeroSceneCounter.textContent =
      `${String(activeIndex + 1).padStart(2, "0")} / ${String(TOTAL_SCENES).padStart(2, "0")}`;
  }
}


/* ==========================================
   SECTION 3 — EXTERIOR ENGINE
========================================== */

const exteriorSection =
  document.querySelector(".exterior-section");

const exteriorScenes =
  document.querySelectorAll(".exterior-scene");

const exteriorProgressFill =
  document.getElementById("exteriorProgressFill");

const exteriorSceneCounter =
  document.getElementById("exteriorSceneCounter");

const TOTAL_EXTERIOR_SCENES =
  exteriorScenes.length;


function updateExteriorScroll() {
  if (
    !exteriorSection ||
    TOTAL_EXTERIOR_SCENES === 0
  ) {
    return;
  }

  const rect = exteriorSection.getBoundingClientRect();

  const maxScroll =
    exteriorSection.offsetHeight - window.innerHeight;

  if (maxScroll <= 0) return;

  const progress = clamp(
    -rect.top / maxScroll,
    0,
    1
  );

  const activeIndex = Math.min(
    Math.floor(progress * TOTAL_EXTERIOR_SCENES),
    TOTAL_EXTERIOR_SCENES - 1
  );

  exteriorScenes.forEach((scene, index) => {
    scene.classList.toggle(
      "active",
      index === activeIndex
    );
  });

  if (exteriorProgressFill) {
    exteriorProgressFill.style.height =
      `${progress * 100}%`;
  }

  if (exteriorSceneCounter) {
    exteriorSceneCounter.textContent =
      `${String(activeIndex + 1).padStart(2, "0")} / ${String(TOTAL_EXTERIOR_SCENES).padStart(2, "0")}`;
  }
}


/* ==========================================
   SECTION 4 — UNLOCK EXPERIENCE
========================================== */

const unlockSection =
  document.querySelector(".unlock-section");

const unlockProgressFill =
  document.getElementById("unlockProgressFill");

const unlockPercentage =
  document.getElementById("unlockPercentage");

let unlockCompleted = false;


/* ==========================================
   UNLOCK SCROLL ENGINE
========================================== */

function updateUnlockScroll() {
  if (
    !unlockSection ||
    !unlockProgressFill ||
    !unlockPercentage
  ) {
    return;
  }

  const rect = unlockSection.getBoundingClientRect();

  /*
    The progress is based on the complete
    scrollable distance of the 500vh section.
  */

  const maxScroll =
    unlockSection.offsetHeight - window.innerHeight;

  if (maxScroll <= 0) return;

  const rawProgress = clamp(
    -rect.top / maxScroll,
    0,
    1
  );

  /*
    Smooth cinematic easing.
    At the actual end, force progress to 100%.
  */

  const progress = rawProgress >= 1
    ? 1
    : rawProgress * rawProgress * (3 - 2 * rawProgress);

  const percentage = Math.round(progress * 100);

  unlockProgressFill.style.width =
    `${percentage}%`;

  unlockPercentage.textContent =
    `${String(percentage).padStart(2, "0")}%`;


  /*
    ACCESS GRANTED
  */

  if (percentage >= 100) {

    unlockSection.classList.add("unlocked");
    unlockCompleted = true;

  } else {

    unlockSection.classList.remove("unlocked");
    unlockCompleted = false;

  }
}


/* ==========================================
   GLOBAL SCROLL CONTROLLER
========================================== */

let scrollPending = false;


function updateAllScroll() {
  updateHeroScroll();

  updateAeroScroll();

  updateExteriorScroll();

  updateUnlockScroll();
}


window.addEventListener(
  "scroll",
  () => {

    if (!scrollPending) {

      window.requestAnimationFrame(() => {

        updateAllScroll();

        scrollPending = false;

      });

      scrollPending = true;
    }

  },
  { passive: true }
);


/* ==========================================
   INITIALIZATION
========================================== */

window.addEventListener("load", () => {

  preloadFrames();

  updateAllScroll();

  console.log(
    "PORSCHE 911 GT3 RS — ALL ENGINES READY"
  );

});


/* ==========================================
   RESIZE HANDLER
========================================== */

window.addEventListener("resize", () => {

  lastDrawnFrame = -1;

  updateAllScroll();

});



/* ==========================================
   SECTION 5 — INTERIOR SCROLL TIMELINE
   Self-contained engine. Does not touch or
   depend on any other section's code.

   Timeline (share of the section's scroll):
   0   – 15%  Cockpit introduction
   15  – 32%  Steering wheel
   32  – 49%  Bucket seats
   49  – 66%  Instrumentation
   66  – 83%  Center console
   83  – 100% Complete interior
========================================== */

(function () {

  const section = document.querySelector(".interior-section");
  if (!section) return;

  const scenes = Array.from(
    section.querySelectorAll(".interior-scene")
  );

  const progressFill =
    document.getElementById("interiorProgressFill");

  const sceneCounter =
    document.getElementById("interiorSceneCounter");

  const scrollHint =
    section.querySelector(".interior-scroll-hint");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* ---------- helpers ---------- */

  const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

  // smooth ease in/out (smootherstep)
  const ease = (t) => {
    t = clamp01(t);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  const lerp = (a, b, t) => a + (b - a) * t;


  /* ---------- timeline ---------- */

  const STARTS = [0, 0.15, 0.32, 0.49, 0.66, 0.83];
  const ENDS   = [0.15, 0.32, 0.49, 0.66, 0.83, 1];

  // how long each scene's entrance transition lasts
  const ENTER = [0.09, 0.07, 0.08, 0.07, 0.08, 0.07];


  /* ---------- smoothing state ---------- */

  let target = 0;
  let current = 0;
  let running = false;
  let lastTime = 0;


  function readScroll() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight;

    if (total <= 0) return 0;

    // 0 when the section's top touches the bottom of the
    // screen, 1 when its bottom leaves the pinned stage.
    return clamp01((window.innerHeight - rect.top) / total);
  }


  /* ---------- render ---------- */

  function render(p) {

    const enter = scenes.map((_, i) =>
      ease((p - STARTS[i]) / ENTER[i])
    );

    // local life of each scene, 0 → 1
    const life = scenes.map((_, i) =>
      clamp01((p - STARTS[i]) / (ENDS[i] - STARTS[i]))
    );

    scenes.forEach((scene, i) => {

      const img = scene.querySelector(".interior-image");
      const copy = scene.querySelector(".interior-copy");
      const e = enter[i];
      const t = life[i];

      // ----- visibility -----

      const covered =
        i < scenes.length - 1 && enter[i + 1] >= 1;

      const visible =
        (i === 0 || e > 0) && !covered;

      scene.style.visibility = visible ? "visible" : "hidden";

      if (!visible) return;

      // ----- per-scene motion -----

      switch (i) {

        // 0 — COCKPIT: image fades in, slow settle
        case 0: {
          const fade = ease(p / 0.09);
          scene.style.opacity = fade;
          scene.style.clipPath = "none";

          const s = lerp(1.1, 1.0, ease(p / 0.2));
          img.style.transform = `scale(${s})`;
          img.style.filter = "none";
          break;
        }

        // 1 — STEERING WHEEL: crossfade + subtle horizontal drift
        case 1: {
          scene.style.opacity = e;
          scene.style.clipPath = "none";

          const x = (1 - e) * 4 - t * 2.5;
          const s = lerp(1.09, 1.05, t);
          img.style.transform =
            `translate3d(${x}%, 0, 0) scale(${s})`;
          img.style.filter = "none";
          break;
        }

        // 2 — BUCKET SEATS: vertical reveal + zoom
        case 2: {
          scene.style.opacity = 1;
          scene.style.clipPath =
            `inset(${(1 - e) * 100}% 0 0 0)`;

          const s = lerp(1.24, 1.0, ease(t * 1.05));
          const y = (1 - e) * 5;
          img.style.transform =
            `translate3d(0, ${y}%, 0) scale(${s})`;
          img.style.filter = "none";
          break;
        }

        // 3 — INSTRUMENTATION: smooth horizontal pan
        case 3: {
          scene.style.opacity = e;
          scene.style.clipPath = "none";

          const x = (1 - e) * 10 + lerp(3, -3, t);
          img.style.transform =
            `translate3d(${x}%, 0, 0) scale(1.09)`;
          img.style.filter = "none";
          break;
        }

        // 4 — CENTER CONSOLE: cinematic fade + detail reveal
        case 4: {
          scene.style.opacity = e;
          scene.style.clipPath = "none";

          const s = lerp(1.07, 1.0, ease(t * 1.1));
          const blur = (1 - e) * 14;
          const bright = lerp(0.55, 1, e);

          img.style.transform = `scale(${s})`;
          img.style.filter =
            `blur(${blur.toFixed(2)}px) brightness(${bright.toFixed(3)})`;
          break;
        }

        // 5 — COMPLETE INTERIOR: wide shot, slow zoom out, transition out
        case 5: {
          scene.style.opacity = e;
          scene.style.clipPath = "none";

          const s = lerp(1.22, 1.0, ease(t));
          const outFade = ease((p - 0.93) / 0.07);
          const bright = 1 - outFade * 0.85;

          img.style.transform = `scale(${s})`;
          img.style.filter =
            outFade > 0
              ? `brightness(${bright.toFixed(3)})`
              : "none";
          break;
        }

      }

      // ----- copy (heading + description) -----

      const startIn = i === 0 ? 0.05 : STARTS[i] + 0.035;
      const lenIn   = i === 0 ? 0.07 : 0.045;

      const copyIn = ease((p - startIn) / lenIn);

      const copyOut =
        i < scenes.length - 1
          ? 1 - ease((p - (ENDS[i] - 0.02)) / 0.03)
          : 1;

      copy.style.opacity = copyIn * copyOut;
      copy.style.transform =
        `translate3d(0, ${(1 - copyIn) * 28}px, 0)`;

    });


    // ----- progress UI -----

    let active = 0;

    for (let i = 0; i < scenes.length; i++) {
      if (p >= STARTS[i]) active = i;
    }

    if (progressFill) {
      progressFill.style.height = `${p * 100}%`;
    }

    if (sceneCounter) {
      sceneCounter.textContent =
        `${String(active + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    }

    if (scrollHint) {
      scrollHint.style.opacity = 1 - ease((p - 0.9) / 0.08);
    }
  }


  /* ---------- smooth loop ---------- */

  function tick(now) {

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // frame-rate independent easing toward the scroll position
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 7);

    current += (target - current) * k;

    if (Math.abs(target - current) < 0.00005) {
      current = target;
    }

    render(current);

    if (current !== target) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }


  function onScroll() {

    target = readScroll();

    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(tick);
    }
  }


  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", onScroll);

  window.addEventListener("load", () => {
    target = current = readScroll();
    render(current);
  });

  // first paint
  target = current = readScroll();
  render(current);

})();


/* ==========================================
   SECTION 6 — ENGINE SCROLL TIMELINE
   Self-contained engine (700vh section).

   Global timeline:
   0    – 28%   Introduction (darkness → silhouette →
                 typography → reveal)
   28   – 40%   01  The heart
   40   – 52%   02  Six cylinders. One purpose.
   52   – 64%   03  Breathing performance.
   64   – 76%   04  The sound of precision.
   76   – 88%   05  Engineered to respond.
   88   – 100%  06  Pure naturally aspirated.
========================================== */

(function () {

  const section = document.querySelector(".engine-section");
  if (!section) return;

  const scenes = Array.from(
    section.querySelectorAll(".engine-scene")
  );

  const intro = section.querySelector(".engine-intro");
  const introLabel = section.querySelector(".engine-intro-label");
  const introLines = Array.from(
    section.querySelectorAll(".engine-intro-heading .engine-line > span")
  );
  const introText = section.querySelector(".engine-intro-text");
  const introRule = section.querySelector(".engine-intro-rule");

  const progressFill = document.getElementById("engineProgressFill");
  const sceneCounter = document.getElementById("engineSceneCounter");
  const scrollHint = section.querySelector(".engine-scroll-hint");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* ---------- helpers ---------- */

  const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

  const ease = (t) => {
    t = clamp01(t);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  const lerp = (a, b, t) => a + (b - a) * t;

  // eased 0 → 1 between start and start + length
  const win = (p, start, length) => ease((p - start) / length);

  // linear 0 → 1
  const raw = (p, start, length) => clamp01((p - start) / length);


  /* ---------- timeline ---------- */

  const S = [0.28, 0.40, 0.52, 0.64, 0.76, 0.88];
  const E = [0.40, 0.52, 0.64, 0.76, 0.88, 1.00];

  scenes.forEach((scene, i) => {
    scene.style.zIndex = i + 1;
  });

  // copy timing per scene: heading [start, length], description [start, length]
  const COPY = [
    { mode: "rise",   h: [0.285, 0.045], d: [0.318, 0.045] },
    { mode: "left",   h: [0.425, 0.045], d: [0.458, 0.045] },
    { mode: "delay",  h: [0.550, 0.045], d: [0.590, 0.045], a: [0.575, 0.060] },
    { mode: "mask",   h: [0.670, 0.060], d: [0.708, 0.040] },
    { mode: "offset", h: [0.795, 0.045], d: [0.832, 0.045], t: [0.815, 0.070] },
    { mode: "center", h: [0.935, 0.040], d: [0.968, 0.032] }
  ];


  /* ---------- smoothing state ---------- */

  let target = 0;
  let current = 0;
  let running = false;
  let lastTime = 0;


  function readScroll() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight;

    if (total <= 0) return 0;

    return clamp01((window.innerHeight - rect.top) / total);
  }


  /* ---------- intro ---------- */

  function renderIntro(p) {

    if (!intro) return;

    // typography
    const labelIn = win(p, 0.098, 0.030);

    introLabel.style.opacity = labelIn;
    introLabel.style.transform =
      `translate3d(0, ${(1 - labelIn) * 10}px, 0)`;

    // heading — smooth upward mask, line by line
    introLines.forEach((line, idx) => {
      const l = win(p, 0.118 + idx * 0.012, 0.040);
      line.style.transform =
        `translate3d(0, ${(1 - l) * 108}%, 0)`;
    });

    const textIn = win(p, 0.157, 0.030);

    introText.style.opacity = textIn;
    introText.style.transform =
      `translate3d(0, ${(1 - textIn) * 14}px, 0)`;

    // thin line expands slowly
    introRule.style.transform =
      `scaleX(${win(p, 0.162, 0.075)})`;

    // reveal — introduction moves upward and fades
    const out = win(p, 0.182, 0.075);

    intro.style.opacity = 1 - out;
    intro.style.transform =
      `translate3d(0, ${-out * 22}vh, 0)`;
    intro.style.visibility = out >= 1 ? "hidden" : "visible";
  }


  /* ---------- copy ---------- */

  function renderCopy(i, scene, p) {

    const cfg = COPY[i];

    const copy = scene.querySelector(".engine-copy");
    const kicker = scene.querySelector(".engine-kicker");
    const lines = scene.querySelectorAll(".engine-line > span");
    const desc = scene.querySelector(".engine-description");
    const accent = scene.querySelector(".engine-accent");

    const hRaw = raw(p, cfg.h[0], cfg.h[1]);
    const hp = ease(hRaw);
    const dp = win(p, cfg.d[0], cfg.d[1]);

    kicker.style.opacity = hp;

    // heading
    lines.forEach((line, idx) => {

      switch (cfg.mode) {

        case "rise":
          line.style.opacity = hp;
          line.style.transform =
            `translate3d(0, ${(1 - hp) * 28}px, 0)`;
          break;

        case "left":
          line.style.opacity = ease(hRaw - idx * 0.12);
          line.style.transform =
            `translate3d(${-(1 - ease(hRaw - idx * 0.12)) * 90}px, 0, 0)`;
          break;

        case "delay":
          line.style.opacity = hp;
          line.style.transform =
            `translate3d(0, ${(1 - hp) * 16}px, 0)`;
          break;

        case "mask": {
          const l = ease((hRaw - idx * 0.25) / 0.75);
          line.style.opacity = 1;
          line.style.transform =
            `translate3d(0, ${(1 - l) * 108}%, 0)`;
          break;
        }

        case "offset":
          line.style.opacity = hp;
          line.style.transform =
            `translate3d(${(1 - hp) * 44}px, 0, 0)`;
          break;

        case "center":
          line.style.opacity = hp;
          line.style.transform =
            `translate3d(0, ${(1 - hp) * 22}px, 0)`;
          break;
      }

    });

    // accent line beneath heading (scene 03)
    if (accent && cfg.a) {
      accent.style.transform =
        `scaleX(${win(p, cfg.a[0], cfg.a[1])})`;
    }

    // technical line (scene 05)
    if (cfg.t) {
      const ticks = scene.querySelector(".engine-tech-ticks");
      const line = scene.querySelector(".engine-tech-line");
      const labels = scene.querySelector(".engine-tech-labels");

      const tp = win(p, cfg.t[0], cfg.t[1]);

      ticks.style.transform = `scaleX(${tp})`;
      line.style.transform = `scaleX(${tp})`;
      labels.style.opacity = win(p, cfg.t[0] + 0.03, 0.04);
    }

    // description
    desc.style.opacity = dp;
    desc.style.transform =
      cfg.mode === "offset"
        ? `translate3d(${(1 - dp) * 44}px, 0, 0)`
        : `translate3d(0, ${(1 - dp) * 14}px, 0)`;

    // whole block leaves before the next scene arrives
    const out =
      i < scenes.length - 1
        ? win(p, E[i] - 0.018, 0.030)
        : 0;

    copy.style.opacity = 1 - out;
    copy.style.transform =
      `translate3d(0, ${-out * 16}px, 0)`;
  }


  /* ---------- render ---------- */

  function render(p) {

    renderIntro(p);

    const img = scenes.map((scene) =>
      scene.querySelector(".engine-image")
    );

    // entrance progress of scenes 02–06
    const enter = [
      0,
      win(p, 0.40, 0.06),
      win(p, 0.52, 0.06),
      win(p, 0.64, 0.07),
      win(p, 0.76, 0.06),
      win(p, 0.90, 0.07)
    ];

    // exits
    const out1 = win(p, 0.40, 0.06);   // overview moves up + fades
    const out5 = win(p, 0.88, 0.04);   // engineering fades to darkness

    const life = scenes.map((_, i) =>
      raw(p, S[i], E[i] - S[i])
    );


    scenes.forEach((scene, i) => {

      const t = life[i];
      const e = enter[i];

      // ----- visibility -----

      let visible;

      switch (i) {
        case 0: visible = p >= 0.042 && out1 < 1; break;
        case 4: visible = e > 0 && enter[5] < 1 && out5 < 1; break;
        case 5: visible = e > 0; break;
        default: visible = e > 0 && enter[i + 1] < 1;
      }

      scene.style.visibility = visible ? "visible" : "hidden";

      if (!visible) return;

      const im = img[i];

      // ----- per-scene motion -----

      switch (i) {

        // 01 — ENGINE OVERVIEW
        // silhouette from the dark → fades in, 1.12 → 1.0, subtle camera drift
        case 0: {
          const sil = win(p, 0.042, 0.056);
          const full = win(p, 0.20, 0.09);

          const opacity = 0.16 * sil * (1 - full) + full;
          const blur = 6 * (1 - full);
          const bright = lerp(0.55, 1, full);

          const zoom = ease(raw(p, 0.20, 0.20));
          const s = lerp(1.12, 1.0, zoom);
          const x = (s - 1) * 20;      // camera drifts as it pulls in

          scene.style.opacity = 1 - out1;
          scene.style.clipPath = "none";

          im.style.opacity = opacity;
          im.style.transform =
            `translate3d(${x}%, ${-out1 * 5}%, 0) scale(${s})`;
          im.style.filter =
            blur > 0.05 || bright < 0.999
              ? `blur(${blur.toFixed(2)}px) brightness(${bright.toFixed(3)})`
              : "none";
          break;
        }

        // 02 — FLAT-SIX: vertical clip reveal + slow zoom into detail
        case 1: {
          scene.style.opacity = 1;
          scene.style.clipPath =
            e < 1 ? `inset(${(1 - e) * 100}% 0 0 0)` : "none";

          const s = lerp(1.04, 1.20, ease(t));
          im.style.transform =
            `translate3d(0, ${(1 - e) * 4}%, 0) scale(${s})`;
          break;
        }

        // 03 — INTAKE: enters from the right, camera pushes in
        case 2: {
          scene.style.opacity = 1;
          scene.style.clipPath =
            e < 1 ? `inset(0 0 0 ${(1 - e) * 100}%)` : "none";

          const s = lerp(1.05, 1.20, ease(t));
          im.style.transform =
            `translate3d(${(1 - e) * 9}%, 0, 0) scale(${s})`;
          break;
        }

        // 04 — EXHAUST: slow crossfade, left → right, highlights from shadow
        case 3: {
          scene.style.opacity = e;
          scene.style.clipPath = "none";

          const h = win(p, S[3], 0.10);
          const x = lerp(-2.5, 2.5, t);

          im.style.transform =
            `translate3d(${x}%, 0, 0) scale(1.07)`;
          im.style.filter =
            `brightness(${lerp(0.5, 1, h).toFixed(3)}) contrast(${lerp(1.25, 1, h).toFixed(3)})`;
          break;
        }

        // 05 — ENGINEERING: bottom clip reveal, zoom out
        case 4: {
          scene.style.opacity = 1 - out5;
          scene.style.clipPath =
            e < 1 ? `inset(${(1 - e) * 100}% 0 0 0)` : "none";

          const s = lerp(1.16, 1.0, ease(t));
          im.style.transform = `scale(${s})`;
          break;
        }

        // 06 — FINALE: emerges from the center, slow zoom out, fades slightly
        case 5: {
          scene.style.opacity = e;
          scene.style.clipPath =
            e < 1 ? `circle(${(e * 75).toFixed(2)}% at 50% 50%)` : "none";

          const s = lerp(1.22, 1.0, ease(raw(p, 0.90, 0.10)));
          const fade = win(p, 0.95, 0.05);
          const bright = 1 - fade * 0.4;

          im.style.transform = `scale(${s})`;
          im.style.filter =
            fade > 0 ? `brightness(${bright.toFixed(3)})` : "none";
          break;
        }

      }

      renderCopy(i, scene, p);

    });


    // ----- progress UI -----

    let active = 0;

    if (p >= S[0]) {
      for (let i = 0; i < S.length; i++) {
        if (p >= S[i]) active = i + 1;
      }
    }

    if (progressFill) {
      progressFill.style.height = `${p * 100}%`;
    }

    if (sceneCounter) {
      sceneCounter.textContent =
        `${String(active).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    }

    if (scrollHint) {
      scrollHint.style.opacity = 1 - win(p, 0.92, 0.07);
    }
  }


  /* ---------- smooth loop ---------- */

  function tick(now) {

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 7);

    current += (target - current) * k;

    if (Math.abs(target - current) < 0.00005) {
      current = target;
    }

    render(current);

    if (current !== target) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }


  function onScroll() {

    target = readScroll();

    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(tick);
    }
  }


  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", onScroll);

  window.addEventListener("load", () => {
    target = current = readScroll();
    render(current);
  });

  target = current = readScroll();
  render(current);

})();


/* ==========================================
   SECTION 7 — MESA KALLISTER (SIGNATURE)
   Self-contained engine (300vh section).

   Global timeline:
   0    – 33%   Black screen slides in, name appears (dark grey)
   38   – 78%   Scroll fills the name white, left → right
   78   – 86%   Name settles upward
   84   – 97%   Copyright → disclaimer → email
========================================== */

(function () {

  const section = document.querySelector(".signature-section");
  if (!section) return;

  const group = section.querySelector(".signature-group");
  const base = section.querySelector(".signature-base");
  const fill = section.querySelector(".signature-fill");

  const copyright = section.querySelector(".signature-copyright");
  const disclaimer = section.querySelector(".signature-disclaimer");
  const contact = section.querySelector(".signature-contact");
  const email = section.querySelector(".signature-email");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

  const ease = (t) => {
    t = clamp01(t);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  const win = (p, start, length) => ease((p - start) / length);


  let target = 0;
  let current = 0;
  let running = false;
  let lastTime = 0;


  function readScroll() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight;

    if (total <= 0) return 0;

    return clamp01((window.innerHeight - rect.top) / total);
  }


  function render(p) {

    // dark grey name appears out of the black
    base.style.opacity = win(p, 0.22, 0.12);

    // white fill — directly tied to scroll, left → right
    const f = clamp01((p - 0.38) / 0.40);
    const hidden = ((1 - f) * 100).toFixed(3);

    const clip = `inset(0 ${hidden}% 0 0)`;

    fill.style.clipPath = clip;
    fill.style.webkitClipPath = clip;

    // completion — name settles upward
    const settle = win(p, 0.78, 0.08);

    group.style.transform =
      `translate3d(0, ${-settle * 13}vh, 0)`;

    // footer — only once the name is completely filled
    const done = f >= 1;

    const c = done ? win(p, 0.84, 0.045) : 0;
    const d = done ? win(p, 0.875, 0.045) : 0;
    const e = done ? win(p, 0.91, 0.05) : 0;

    copyright.style.opacity = c;
    copyright.style.transform =
      `translate3d(0, ${(1 - c) * 10}px, 0)`;

    disclaimer.style.opacity = d;
    disclaimer.style.transform =
      `translate3d(0, ${(1 - d) * 10}px, 0)`;

    contact.style.opacity = e;
    contact.style.transform =
      `translate3d(0, ${(1 - e) * 10}px, 0)`;

    // the email is only clickable once it is visible
    if (email) {
      email.style.pointerEvents = e > 0.6 ? "auto" : "none";
    }
  }


  function tick(now) {

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // fast easing: follows the scroll without noticeable lag
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 14);

    current += (target - current) * k;

    if (Math.abs(target - current) < 0.00005) {
      current = target;
    }

    render(current);

    if (current !== target) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }


  function onScroll() {

    target = readScroll();

    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(tick);
    }
  }


  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", onScroll);

  window.addEventListener("load", () => {
    target = current = readScroll();
    render(current);
  });

  target = current = readScroll();
  render(current);

})();
