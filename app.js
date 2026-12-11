/* ==========================================================================
   ESTATE VAULT SIGNET VERIFIER
   Client-side 4-Finger MediaPipe Hands + Tesseract.js OCR + Analog Vault Audio
   ========================================================================== */

// Easy-to-edit Last Will & Testament bequest text displayed upon dual-heir unlock:
const FINAL_MESSAGE = `TO OUR LAWFUL & DESIGNATED HEIRS,

By the twin signets of the Patriarch and Matriarch, the Brass Ledger is hereby unsealed.

All holdings in the Bamboo Singh Chauhan Reserve, and the Gold Circle Archives pass jointly to you.

Witnessed and entered into the Private Ledger this day. You may proceed to the Digital Ledger on the laptop and use the password GOLDCIRCLE.`;

// Dual Scanner Profile Definitions (4-Finger Signet Ciphers — Thumb Excluded)
const PROFILES = {
  titan: {
    id: 'titan',
    scannerLabel: 'SCANNER A // MASSIVE CREST',
    title: 'HEIR 01: LORD / PATRIARCH',
    shortTitle: 'HEIR 01',
    scaleLabel: 'MASSIVE CREST (85%)',
    scaleClass: 'scale-titan',
    bodyClass: 'profile-titan',
    code: ['F', 'R', 'W', 'O'],
    codeString: 'F-R-W-O',
    reticleColor: '#C5A059',
    accentRgb: '197, 160, 89'
  },
  nova: {
    id: 'nova',
    scannerLabel: 'SCANNER B // TINY LOUPE',
    title: 'HEIR 02: LADY / MATRIARCH',
    shortTitle: 'HEIR 02',
    scaleLabel: 'TINY LOUPE (40%)',
    scaleClass: 'scale-nova',
    bodyClass: 'profile-nova',
    code: ['I', 'E', 'O', 'D'],
    codeString: 'I-E-O-D',
    reticleColor: '#E5C989',
    accentRgb: '229, 201, 137'
  }
};

// MediaPipe 4-Finger Landmarks ONLY (Thumb landmark[4] intentionally excluded)
const FOUR_FINGERTIP_INDICES = [8, 12, 16, 20];   // Index, Middle, Ring, Pinky tips
const FOUR_FINGER_DIP_INDICES = [7, 11, 15, 19];  // Distal interphalangeal joints
const FOUR_FINGER_PIP_INDICES = [6, 10, 14, 18];  // Proximal interphalangeal joints

// Skeleton lines excluding thumb chain (1..4) for clean 4-finger crest overlay
const FOUR_FINGER_CONNECTIONS = [
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

/* ==========================================================================
   Web Audio API Mechanical & Analog Vault Synthesizer
   ========================================================================== */
class VaultAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.clockworkTimer = null;
    this.tickParity = false;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.noiseBuffer) {
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.15);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.muted) {
      this.stopClockworkTick();
    }
  }

  // Subtle brass clockwork escapement tick-tock while scanning
  startClockworkTick() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || this.clockworkTimer) return;

    const emitEscapement = () => {
      if (this.muted || !this.ctx) return;
      this.tickParity = !this.tickParity;
      this.playClockworkImpulse(this.tickParity ? 2450 : 1980, 0.018);
    };

    emitEscapement();
    this.clockworkTimer = setInterval(emitEscapement, 540);
  }

  stopClockworkTick() {
    if (this.clockworkTimer) {
      clearInterval(this.clockworkTimer);
      this.clockworkTimer = null;
    }
  }

  playClockworkImpulse(centerFreq = 2200, peakGain = 0.025) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.noiseBuffer) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, now);
    filter.Q.setValueAtTime(10, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    src.start(now);
    src.stop(now + 0.04);
  }

  playMechanicalTick() {
    this.playClockworkImpulse(2850, 0.04);
  }

  // Dull mahogany wooden thud on mismatch ("UNRECOGNIZED HEIR")
  playWoodenThud() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Low damped mahogany body resonance
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Muffled wood transient knock
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(360, now);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.09, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      src.connect(lp);
      lp.connect(nGain);
      nGain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.075);
    }
  }

  // Heavy mechanical brass latch click on verification
  playLatchClick() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Tumbler release click + heavy brass bolt clunk
    this.playClockworkImpulse(3200, 0.08);
    setTimeout(() => this.playClockworkImpulse(1650, 0.09), 75);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.24);

    gain.gain.setValueAtTime(0.0001, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.085);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now + 0.07);
    osc.stop(now + 0.3);
  }

  // Resonant Westminster-style chime + heavy vault bolt unlock on final completion
  playBellNote(freq, delay, duration = 0.85, peakGain = 0.085) {
    if (this.muted || !this.ctx) return;
    const start = this.ctx.currentTime + delay;

    // Fundamental + 2nd & 3rd chime partials for warm grandfather-clock bell tone
    const partials = [
      { ratio: 1.0, amp: peakGain },
      { ratio: 2.0, amp: peakGain * 0.38 },
      { ratio: 3.0, amp: peakGain * 0.14 }
    ];

    partials.forEach((p) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.ratio, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(p.amp, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration / p.ratio);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }

  playWestminsterUnlock() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    // Classic Westminster Quarters 4-note cadence (E5 - D5 - C5 - G4) + deep G3 toll
    this.playBellNote(659.25, 0.00, 0.80, 0.08);
    this.playBellNote(587.33, 0.34, 0.80, 0.08);
    this.playBellNote(523.25, 0.68, 0.85, 0.085);
    this.playBellNote(392.00, 1.02, 1.35, 0.095);
    this.playBellNote(196.00, 1.48, 1.75, 0.07);

    // Heavy vault bolt throw at 1.42s
    setTimeout(() => {
      if (!this.muted) this.playLatchClick();
    }, 1420);
  }
}

/* ==========================================================================
   Application State & DOM References
   ========================================================================== */
const audio = new VaultAudio();

const state = {
  screen: 'boot', // boot | scanner | transition | unlocked
  mode: 'sequential', // sequential | selectable
  startingProfile: 'titan',
  activeProfileId: 'titan',
  completed: {
    titan: false,
    nova: false
  },
  cameraStream: null,
  facingMode: 'environment',
  isMirrored: false,

  // CV & OCR state (4 fingers only)
  handsInstance: null,
  cvReady: false,
  cvBusy: false,
  lastCvTime: 0,
  latestLandmarks: null,
  handAligned: false,
  lastAlignedState: false,

  ocrWorker: null,
  ocrReady: false,
  ocrBusy: false,
  lastOcrTime: 0,
  lockedCanonical: ['', '', '', ''],
  lockedLtr: ['', '', '', ''],
  liveCharsByFinger: ['', '', '', ''],
  detectedChars: ['', '', '', ''],
  lastMismatchThudTime: 0,

  scanActive: false,
  accessGrantedLock: false,
  rafId: null,

  // Hidden triple-tap manual override state
  overrideTapCount: 0,
  overrideTimerId: null
};

// Offscreen canvases for throttled CV & 4-fingertip OCR patches
const cvCanvas = document.createElement('canvas');
const cvCtx = cvCanvas.getContext('2d', { willReadFrequently: false });

const ocrPatchCanvas = document.createElement('canvas');
ocrPatchCanvas.width = 96;
ocrPatchCanvas.height = 96;
const ocrPatchCtx = ocrPatchCanvas.getContext('2d', { willReadFrequently: true });

// DOM Cache
const dom = {
  body: document.body,
  screens: {
    boot: document.getElementById('screen-boot'),
    scanner: document.getElementById('screen-scanner'),
    transition: document.getElementById('screen-transition'),
    unlocked: document.getElementById('screen-unlocked')
  },
  // Boot
  bootStatusTitan: document.getElementById('boot-status-titan'),
  bootStatusNova: document.getElementById('boot-status-nova'),
  bootDiag: document.getElementById('boot-diagnostics'),
  bootDiagText: document.getElementById('boot-diag-text'),
  btnInitScanner: document.getElementById('btn-init-scanner'),

  // Active Scanner
  video: document.getElementById('camera-video'),
  overlayCanvas: document.getElementById('overlay-canvas'),
  hudScannerLabel: document.getElementById('hud-scanner-label'),
  hudSubjectTitle: document.getElementById('hud-subject-title'),
  btnFlipCamera: document.getElementById('btn-flip-camera'),
  btnMuteAudio: document.getElementById('btn-mute-audio'),
  hudOverrideNode: document.getElementById('hud-override-node'),
  handReticleWrap: document.getElementById('hand-reticle-wrap'),
  fingerZones: Array.from(document.querySelectorAll('.finger-zone')),
  telAlignment: document.getElementById('tel-alignment'),
  telScanState: document.getElementById('tel-scan-state'),
  ocrSlots: Array.from(document.querySelectorAll('.ocr-slot')),
  telStatusBanner: document.getElementById('tel-status-banner'),
  telStatusMsg: document.getElementById('tel-status-msg'),
  telEngineTag: document.getElementById('tel-engine-tag'),
  telTargetHint: document.getElementById('tel-target-hint'),
  btnAbortScan: document.getElementById('btn-abort-scan'),

  // Transition
  transitionHeadline: document.getElementById('transition-headline'),
  transitionCipher: document.getElementById('transition-cipher'),
  transitionNextName: document.getElementById('transition-next-name'),
  btnLaunchSecond: document.getElementById('btn-launch-second'),
  btnLaunchSecondText: document.getElementById('btn-launch-second-text'),

  // Final Will / Bequest
  finalMissionText: document.getElementById('final-mission-text'),
  btnResetSystem: document.getElementById('btn-reset-system')
};

const overlayCtx = dom.overlayCanvas.getContext('2d');

/* ==========================================================================
   Navigation & UI Helpers
   ========================================================================== */
function showScreen(name) {
  state.screen = name;
  Object.entries(dom.screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
  });
  dom.body.classList.remove('state-boot', 'state-scanner', 'state-transition', 'state-unlocked');
  dom.body.classList.add(`state-${name}`);
}

function setBootDiagnostic(message, isError = false) {
  dom.bootDiagText.textContent = message;
  dom.bootDiag.classList.toggle('is-error', isError);
}

function updateBootLockBadges() {
  const applyBadge = (el, verified) => {
    el.textContent = verified ? 'AUTHENTICATED' : 'SEALED';
    el.classList.toggle('is-verified', verified);
    el.classList.toggle('is-locked', !verified);
  };
  applyBadge(dom.bootStatusTitan, state.completed.titan);
  applyBadge(dom.bootStatusNova, state.completed.nova);
}

function applyProfileTheme(profileId) {
  const profile = PROFILES[profileId];
  state.activeProfileId = profileId;

  dom.body.classList.remove('profile-titan', 'profile-nova');
  dom.body.classList.add(profile.bodyClass);

  dom.handReticleWrap.classList.remove('scale-titan', 'scale-nova', 'is-detected', 'is-invalid');
  dom.handReticleWrap.classList.add(profile.scaleClass);

  dom.hudScannerLabel.textContent = profile.scannerLabel;
  dom.hudSubjectTitle.textContent = profile.title;
  dom.telTargetHint.textContent = `FOUR FINGERS ONLY (${profile.scaleLabel})`;
}

function setStatusBanner(text, variant = 'normal') {
  dom.telStatusMsg.textContent = text;
  dom.telStatusBanner.classList.remove('is-error', 'is-confirmed');
  if (variant === 'error') {
    dom.telStatusBanner.classList.add('is-error');
  } else if (variant === 'confirmed') {
    dom.telStatusBanner.classList.add('is-confirmed');
  }
}

function resetReadoutUI() {
  state.detectedChars = ['', '', '', ''];
  state.lockedCanonical = ['', '', '', ''];
  state.lockedLtr = ['', '', '', ''];
  state.liveCharsByFinger = ['', '', '', ''];
  state.latestLandmarks = null;
  state.handAligned = false;
  state.lastAlignedState = false;
  state.accessGrantedLock = false;

  dom.telAlignment.textContent = '[AWAITING HAND]';
  dom.telAlignment.className = 'tel-val is-searching';
  dom.telScanState.textContent = 'SCANNING';
  setStatusBanner('PLACE FOUR FINGERS WITHIN THE GILDED CREST', 'normal');

  dom.ocrSlots.forEach((slot, idx) => {
    slot.textContent = '_';
    slot.className = 'ocr-slot';
    const svgChar = document.getElementById(`svg-zone-char-${idx}`);
    if (svgChar) svgChar.textContent = '\u2022';
    if (dom.fingerZones[idx]) {
      dom.fingerZones[idx].classList.remove('is-read', 'is-matched');
    }
  });
}

function updateReadoutUI(chars, targetCode) {
  chars.forEach((ch, idx) => {
    const slot = dom.ocrSlots[idx];
    const zone = dom.fingerZones[idx];
    const svgChar = document.getElementById(`svg-zone-char-${idx}`);

    slot.textContent = ch || '_';
    slot.classList.remove('is-filled', 'is-match', 'is-mismatch');

    if (svgChar) {
      svgChar.textContent = ch || '\u2022';
    }

    if (ch) {
      slot.classList.add('is-filled');
      zone?.classList.add('is-read');
      if (ch === targetCode[idx]) {
        slot.classList.add('is-match');
        zone?.classList.add('is-matched');
      } else {
        slot.classList.add('is-mismatch');
        zone?.classList.remove('is-matched');
      }
    } else {
      zone?.classList.remove('is-read', 'is-matched');
    }
  });
}

/* ==========================================================================
   Camera Management (Rear Priority + Front Fallback)
   ========================================================================== */
async function startCamera(preferredFacing = 'environment') {
  stopCamera();

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('OCULAR SENSOR API UNAVAILABLE (REQUIRES HTTPS)');
  }

  const attempts = preferredFacing === 'environment'
    ? [
        { facing: 'environment', constraints: { video: { facingMode: { exact: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false } },
        { facing: 'environment', constraints: { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false } },
        { facing: 'user', constraints: { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false } },
        { facing: 'unknown', constraints: { video: true, audio: false } }
      ]
    : [
        { facing: 'user', constraints: { video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false } },
        { facing: 'environment', constraints: { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false } },
        { facing: 'unknown', constraints: { video: true, audio: false } }
      ];

  let stream = null;
  let activeFacing = preferredFacing;
  let lastError = null;

  for (const attempt of attempts) {
    try {
      stream = await navigator.mediaDevices.getUserMedia(attempt.constraints);
      activeFacing = attempt.facing;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!stream) {
    throw lastError || new Error('OCULAR PERMISSION DENIED');
  }

  state.cameraStream = stream;
  const trackSettings = stream.getVideoTracks()[0]?.getSettings?.() || {};
  state.facingMode = trackSettings.facingMode || (activeFacing === 'unknown' ? 'environment' : activeFacing);
  state.isMirrored = state.facingMode === 'user';

  dom.video.srcObject = stream;
  dom.video.classList.toggle('is-mirrored', state.isMirrored);

  await new Promise((resolve) => {
    if (dom.video.readyState >= 2) {
      resolve();
    } else {
      dom.video.onloadedmetadata = () => resolve();
    }
  });

  await dom.video.play();
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  dom.video.srcObject = null;
}

/* ==========================================================================
   CV (MediaPipe Hands) & OCR (Tesseract.js) Initialization
   ========================================================================== */
async function initCvAndOcrEngines() {
  if (!state.handsInstance && typeof window.Hands === 'function') {
    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0, // Fast inference for mid-range Android 30+ FPS
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.55
      });
      hands.onResults(onHandsResults);
      state.handsInstance = hands;
      state.cvReady = true;
    } catch (err) {
      console.warn('MediaPipe Hands init failed:', err);
      state.cvReady = false;
    }
  }

  if (!state.ocrWorker && window.Tesseract && typeof window.Tesseract.createWorker === 'function') {
    try {
      dom.telEngineTag.textContent = 'LEDGER LOADING';
      const worker = await window.Tesseract.createWorker('eng');
      await worker.setParameters({
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        tessedit_pageseg_mode: '10'
      });
      state.ocrWorker = worker;
      state.ocrReady = true;
      dom.telEngineTag.textContent = state.cvReady ? 'CV+OCR LIVE' : 'OCR READY';
    } catch (err) {
      console.warn('Tesseract OCR init failed:', err);
      state.ocrReady = false;
      dom.telEngineTag.textContent = state.cvReady ? 'CV ONLY' : 'OPTIC FALLBACK';
    }
  } else {
    dom.telEngineTag.textContent = state.cvReady ? 'CV+OCR LIVE' : 'OPTIC READY';
  }
}

/* ==========================================================================
   4-Finger Alignment Evaluation (Thumb Landmark[4] Ignored)
   ========================================================================== */
function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function evaluateFourFingerAlignment(landmarks) {
  if (!landmarks || landmarks.length < 21) return false;

  const wrist = landmarks[0];
  let extendedCount = 0;

  // Evaluate ONLY the 4 main fingers: Index(8), Middle(12), Ring(16), Pinky(20)
  for (let i = 0; i < 4; i++) {
    const tip = landmarks[FOUR_FINGERTIP_INDICES[i]];
    const pip = landmarks[FOUR_FINGER_PIP_INDICES[i]];
    if (dist2D(wrist, tip) > dist2D(wrist, pip) * 1.05) {
      extendedCount++;
    }
  }

  if (extendedCount < 3) return false;

  // Allow any hand size in frame; only ensure the 4 fingertips remain inside the viewport
  let tipsInFrame = 0;
  for (const idx of FOUR_FINGERTIP_INDICES) {
    const lm = landmarks[idx];
    if (lm.x > 0.02 && lm.x < 0.98 && lm.y > 0.02 && lm.y < 0.98) {
      tipsInFrame++;
    }
  }

  return tipsInFrame >= 3;
}

function onHandsResults(results) {
  state.cvBusy = false;
  if (!state.scanActive || state.accessGrantedLock) return;

  const landmarks = results?.multiHandLandmarks?.[0] || null;
  state.latestLandmarks = landmarks;

  const aligned = evaluateFourFingerAlignment(landmarks);
  state.handAligned = aligned;

  dom.handReticleWrap.classList.toggle('is-detected', aligned);

  if (aligned) {
    dom.telAlignment.textContent = '[VERIFIED]';
    dom.telAlignment.className = 'tel-val is-detected';
    dom.telScanState.textContent = 'SCANNING';

    if (!state.lastAlignedState) {
      audio.playMechanicalTick();
      setStatusBanner('INSPECTING SIGNET INSCRIPTION...', 'normal');
    }
    state.lastAlignedState = true;

    const now = performance.now();
    if (state.ocrReady && !state.ocrBusy && now - state.lastOcrTime >= 350) {
      runFourFingerOcr(landmarks);
    }
  } else {
    dom.telAlignment.textContent = '[AWAITING HAND]';
    dom.telAlignment.className = 'tel-val is-searching';
    dom.telScanState.textContent = 'SCANNING';
    dom.handReticleWrap.classList.remove('is-invalid');
    if (state.lastAlignedState) {
      setStatusBanner('PLACE FOUR FINGERS WITHIN THE GILDED CREST', 'normal');
    }
    state.lastAlignedState = false;
  }
}

/* ==========================================================================
   4-Finger OCR Cropping & Validation (Index, Middle, Ring, Pinky ONLY)
   ========================================================================== */
function extractEnhancedFingertipPatch(landmarks, fingerSlot) {
  const vw = dom.video.videoWidth;
  const vh = dom.video.videoHeight;
  if (!vw || !vh) return null;

  const tip = landmarks[FOUR_FINGERTIP_INDICES[fingerSlot]];
  const dip = landmarks[FOUR_FINGER_DIP_INDICES[fingerSlot]];

  // Center squarely on the distal fingertip pad
  const cx = (tip.x * 0.54 + dip.x * 0.46) * vw;
  const cy = (tip.y * 0.54 + dip.y * 0.46) * vh;

  const dxSeg = (tip.x - dip.x) * vw;
  const dySeg = (tip.y - dip.y) * vh;
  const segPx = Math.hypot(dxSeg, dySeg);
  const angle = Math.atan2(dySeg, dxSeg);

  const cropSize = Math.max(30, segPx * 1.2);
  const halfGrab = Math.round(cropSize * 0.85);
  const sx = Math.max(0, Math.floor(cx - halfGrab));
  const sy = Math.max(0, Math.floor(cy - halfGrab));
  const ex = Math.min(vw, Math.ceil(cx + halfGrab));
  const ey = Math.min(vh, Math.ceil(cy + halfGrab));
  const sw = Math.max(1, ex - sx);
  const sh = Math.max(1, ey - sy);

  const size = 96;
  const half = 48;
  const rx = 26;
  const ry = 28;
  const scale = 52 / cropSize;

  // Draw unclipped rotated region across full 96x96 so local background box-blur has real neighbors
  ocrPatchCtx.fillStyle = '#808080';
  ocrPatchCtx.fillRect(0, 0, size, size);
  ocrPatchCtx.save();
  ocrPatchCtx.translate(half, half);
  ocrPatchCtx.rotate(-(angle + Math.PI / 2));
  ocrPatchCtx.scale(scale, scale);
  ocrPatchCtx.drawImage(dom.video, sx, sy, sw, sh, sx - cx, sy - cy, sw, sh);
  ocrPatchCtx.restore();

  const imgData = ocrPatchCtx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // 1. Ink-aware luminance (0.4R + 0.6G) + integral image + core skin tone estimate
  const lumArr = new Uint8Array(size * size);
  const w1 = size + 1;
  const sat = new Int32Array(w1 * w1);
  const coreHist = new Int32Array(256);
  let coreTotal = 0;

  for (let y = 0; y < size; y++) {
    let rowSum = 0;
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      const idx = p * 4;
      const lum = Math.min(255, Math.max(0, Math.round(0.4 * data[idx] + 0.6 * data[idx + 1])));
      lumArr[p] = lum;
      rowSum += lum;
      sat[(y + 1) * w1 + (x + 1)] = sat[y * w1 + (x + 1)] + rowSum;

      if (Math.abs(x - half) <= 12 && Math.abs(y - half) <= 14) {
        coreHist[lum]++;
        coreTotal++;
      }
    }
  }

  let centerSkin = 175;
  if (coreTotal > 0) {
    const target = Math.max(1, Math.floor(coreTotal * 0.7));
    let acc = 0;
    for (let t = 0; t < 256; t++) {
      acc += coreHist[t];
      if (acc >= target) {
        centerSkin = t;
        break;
      }
    }
  }

  // 2. Local 19x19 background subtraction removes 3D cylinder lighting gradients & dark background edges
  const boxR = 9;
  const diffArr = new Float32Array(size * size);
  const diffHist = new Int32Array(256);
  let diffTotal = 0;

  for (let y = 0; y < size; y++) {
    const y0 = Math.max(0, y - boxR);
    const y1 = Math.min(size - 1, y + boxR);
    const dy = (y - half) / ry;

    for (let x = 0; x < size; x++) {
      const dx = (x - half) / rx;
      const u = Math.hypot(dx, dy);
      if (u >= 1.0) continue;

      const x0 = Math.max(0, x - boxR);
      const x1 = Math.min(size - 1, x + boxR);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sum = sat[(y1 + 1) * w1 + (x1 + 1)] - sat[y0 * w1 + (x1 + 1)] - sat[(y1 + 1) * w1 + x0] + sat[y0 * w1 + x0];
      const bg = sum / area;

      // Reject dark non-skin background outside the finger contour
      if (bg < centerSkin * 0.58) continue;

      const p = y * size + x;
      const diff = Math.max(0, bg - lumArr[p]);
      diffArr[p] = diff;

      if (u <= 0.9) {
        const dBin = Math.min(255, Math.round(diff));
        diffHist[dBin]++;
        diffTotal++;
      }
    }
  }

  let peakDiff = 0;
  if (diffTotal > 0) {
    const topTarget = Math.max(5, Math.floor(diffTotal * 0.006));
    let taken = 0;
    let dSum = 0;
    for (let d = 255; d >= 0; d--) {
      const c = diffHist[d];
      if (c === 0) continue;
      const take = Math.min(c, topTarget - taken);
      dSum += d * take;
      taken += take;
      if (taken >= topTarget) break;
    }
    if (taken > 0) peakDiff = dSum / taken;
  }

  const gray = new Uint8Array(size * size);
  gray.fill(255);

  if (peakDiff >= 11) {
    const noiseFloor = peakDiff * 0.22;
    const inkTop = Math.max(noiseFloor + 8, peakDiff * 0.68);
    const span = inkTop - noiseFloor;

    for (let y = 0; y < size; y++) {
      const dy = (y - half) / ry;
      for (let x = 0; x < size; x++) {
        const dx = (x - half) / rx;
        const u = Math.hypot(dx, dy);
        if (u >= 1.0) continue;

        const diff = diffArr[y * size + x];
        const t = Math.max(0, Math.min(1, (diff - noiseFloor) / span));
        let norm = Math.pow(1 - t, 1.2) * 255;

        if (u > 0.88) {
          const blend = (u - 0.88) / 0.12;
          norm = norm * (1 - blend) + 255 * blend;
        }
        gray[y * size + x] = Math.round(norm);
      }
    }
  }

  // 3. Subtle 3x3 dark-stroke reinforcement to bridge hairline gaps in ballpoint letters (e.g. D/O)
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const p = y * size + x;
      let val = gray[p];
      if (val < 190) {
        const minN = Math.min(
          gray[p - 1],
          gray[p + 1],
          gray[p - size],
          gray[p + size]
        );
        val = Math.round(minN * 0.38 + val * 0.62);
      }
      const idx = p * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  // Clear outer 1px border cleanly to white
  for (let i = 0; i < size; i++) {
    const top = i * 4;
    const bot = ((size - 1) * size + i) * 4;
    const left = (i * size) * 4;
    const right = (i * size + size - 1) * 4;
    [top, bot, left, right].forEach((idx) => {
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
      data[idx + 3] = 255;
    });
  }

  ocrPatchCtx.putImageData(imgData, 0, 0);
  return ocrPatchCanvas;
}

function getScreenFingerOrder(landmarks) {
  return [0, 1, 2, 3].sort((a, b) => {
    const lmA = landmarks[FOUR_FINGERTIP_INDICES[a]];
    const lmB = landmarks[FOUR_FINGERTIP_INDICES[b]];
    const xA = state.isMirrored ? 1 - lmA.x : lmA.x;
    const xB = state.isMirrored ? 1 - lmB.x : lmB.x;
    return xA - xB;
  });
}

async function runFourFingerOcr(landmarks) {
  if (!state.ocrWorker || state.ocrBusy || state.accessGrantedLock) return;

  state.ocrBusy = true;
  state.lastOcrTime = performance.now();

  try {
    const profile = PROFILES[state.activeProfileId];
    const fingerOrder = getScreenFingerOrder(landmarks);

    const canonLockedBefore = state.lockedCanonical.filter(Boolean).length;
    const ltrLockedBefore = state.lockedLtr.filter(Boolean).length;
    const preferLtr = ltrLockedBefore >= canonLockedBefore;

    for (let fingerIdx = 0; fingerIdx < 4; fingerIdx++) {
      if (!state.scanActive || state.accessGrantedLock || !state.handAligned) {
        state.ocrBusy = false;
        return;
      }

      const ltrSlot = fingerOrder.indexOf(fingerIdx);
      // Skip OCR on fingers whose correct code letter is already locked in
      if (!preferLtr && state.lockedCanonical[fingerIdx] !== '') continue;
      if (preferLtr && state.lockedLtr[ltrSlot] !== '') continue;

      const patch = extractEnhancedFingertipPatch(landmarks, fingerIdx);
      if (!patch) continue;

      const res = await state.ocrWorker.recognize(patch);
      // Only capital letters A-Z; discard numeric reads
      const raw = (res?.data?.text || '').toUpperCase().replace(/[^A-Z]/g, '');
      const ch = raw.length > 0 ? raw[0] : '';

      state.liveCharsByFinger[fingerIdx] = ch;

      if (ch && ch === profile.code[fingerIdx]) {
        state.lockedCanonical[fingerIdx] = ch;
      }
      if (ch && ch === profile.code[ltrSlot]) {
        state.lockedLtr[ltrSlot] = ch;
      }
    }

    if (!state.scanActive || state.accessGrantedLock) {
      state.ocrBusy = false;
      return;
    }

    const canonLockedNow = state.lockedCanonical.filter(Boolean).length;
    const ltrLockedNow = state.lockedLtr.filter(Boolean).length;
    const useLtrDisplay = ltrLockedNow >= canonLockedNow;

    const displayChars = useLtrDisplay
      ? [0, 1, 2, 3].map((slot) => state.lockedLtr[slot] || state.liveCharsByFinger[fingerOrder[slot]] || '')
      : [0, 1, 2, 3].map((idx) => state.lockedCanonical[idx] || state.liveCharsByFinger[idx] || '');

    const matchedCount = useLtrDisplay ? ltrLockedNow : canonLockedNow;

    state.detectedChars = displayChars;
    updateReadoutUI(displayChars, profile.code);
    audio.playMechanicalTick();

    const allFilled = displayChars.every((c) => c.length === 1);
    const exactMatch = canonLockedNow === 4 || ltrLockedNow === 4;

    if (exactMatch) {
      grantAccess(false);
    } else if (allFilled && matchedCount === 0) {
      dom.handReticleWrap.classList.add('is-invalid');
      setStatusBanner('UNRECOGNIZED HEIR', 'error');
      const now = performance.now();
      if (now - state.lastMismatchThudTime > 1800) {
        audio.playWoodenThud();
        state.lastMismatchThudTime = now;
      }
    } else {
      dom.handReticleWrap.classList.remove('is-invalid');
      setStatusBanner('INSPECTING SIGNET INSCRIPTION...', 'normal');
    }
  } catch (err) {
    console.warn('OCR cycle error:', err);
  } finally {
    state.ocrBusy = false;
  }
}

/* ==========================================================================
   30+ FPS Render & Throttled CV Loop (4-Finger Canvas Reticles)
   ========================================================================== */
function syncCanvasSize() {
  const rect = dom.overlayCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (dom.overlayCanvas.width !== w || dom.overlayCanvas.height !== h) {
    dom.overlayCanvas.width = w;
    dom.overlayCanvas.height = h;
  }
}

function getCoverTransform(canvasW, canvasH, videoW, videoH) {
  const scale = Math.max(canvasW / videoW, canvasH / videoH);
  const drawnW = videoW * scale;
  const drawnH = videoH * scale;
  const offsetX = (canvasW - drawnW) * 0.5;
  const offsetY = (canvasH - drawnH) * 0.5;
  return { drawnW, drawnH, offsetX, offsetY };
}

function mapLandmarkToCanvas(lm, transform) {
  const nx = state.isMirrored ? 1 - lm.x : lm.x;
  return {
    x: transform.offsetX + nx * transform.drawnW,
    y: transform.offsetY + lm.y * transform.drawnH
  };
}

function drawFourFingerOverlay() {
  syncCanvasSize();
  const w = dom.overlayCanvas.width;
  const h = dom.overlayCanvas.height;
  overlayCtx.clearRect(0, 0, w, h);

  const vw = dom.video.videoWidth;
  const vh = dom.video.videoHeight;
  if (!vw || !vh || !state.latestLandmarks) return;

  const profile = PROFILES[state.activeProfileId];
  const transform = getCoverTransform(w, h, vw, vh);
  const pts = state.latestLandmarks.map((lm) => mapLandmarkToCanvas(lm, transform));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const strokeColor = state.handAligned
    ? 'rgba(73, 158, 116, 0.85)'
    : `rgba(${profile.accentRgb}, 0.62)`;

  overlayCtx.save();
  overlayCtx.strokeStyle = strokeColor;
  overlayCtx.lineWidth = (profile.id === 'titan' ? 2.2 : 1.5) * dpr;

  // Draw 4-finger skeleton (thumb excluded)
  overlayCtx.beginPath();
  for (const [a, b] of FOUR_FINGER_CONNECTIONS) {
    overlayCtx.moveTo(pts[a].x, pts[a].y);
    overlayCtx.lineTo(pts[b].x, pts[b].y);
  }
  overlayCtx.stroke();

  // Draw ONLY 4 fingertip reticles centered on the distal pads (Index, Middle, Ring, Pinky)
  const fingerOrder = getScreenFingerOrder(state.latestLandmarks);
  const canonCount = state.lockedCanonical.filter(Boolean).length;
  const ltrCount = state.lockedLtr.filter(Boolean).length;
  const preferLtr = ltrCount >= canonCount;

  FOUR_FINGERTIP_INDICES.forEach((tipIdx, idx) => {
    const tipPt = pts[tipIdx];
    const dipPt = pts[FOUR_FINGER_DIP_INDICES[idx]];
    const cx = tipPt.x * 0.54 + dipPt.x * 0.46;
    const cy = tipPt.y * 0.54 + dipPt.y * 0.46;
    const segLen = Math.hypot(tipPt.x - dipPt.x, tipPt.y - dipPt.y);

    const ltrSlot = fingerOrder.indexOf(idx);
    const isLocked = preferLtr ? state.lockedLtr[ltrSlot] !== '' : state.lockedCanonical[idx] !== '';

    overlayCtx.strokeStyle = isLocked ? '#499E74' : profile.reticleColor;
    overlayCtx.lineWidth = (isLocked ? 2.6 : 1.8) * dpr;

    const r = Math.max(10 * dpr, segLen * 0.5);
    overlayCtx.beginPath();
    overlayCtx.arc(cx, cy, r, 0, Math.PI * 2);
    overlayCtx.stroke();
  });

  overlayCtx.restore();
}

function scannerLoop(now) {
  if (!state.scanActive) return;

  drawFourFingerOverlay();

  if (
    state.cvReady &&
    state.handsInstance &&
    !state.cvBusy &&
    !state.accessGrantedLock &&
    dom.video.readyState >= 2 &&
    now - state.lastCvTime >= 90
  ) {
    const vw = dom.video.videoWidth;
    const vh = dom.video.videoHeight;
    if (vw > 0 && vh > 0) {
      const targetW = 384;
      const targetH = Math.round((vh / vw) * targetW);
      if (cvCanvas.width !== targetW || cvCanvas.height !== targetH) {
        cvCanvas.width = targetW;
        cvCanvas.height = targetH;
      }
      cvCtx.drawImage(dom.video, 0, 0, targetW, targetH);
      state.cvBusy = true;
      state.lastCvTime = now;
      state.handsInstance.send({ image: cvCanvas }).catch(() => {
        state.cvBusy = false;
      });
    }
  }

  state.rafId = requestAnimationFrame(scannerLoop);
}

/* ==========================================================================
   Scan Lifecycle, Authentication & Dual-Heir Flow
   ========================================================================== */
function beginScannerSession(profileId) {
  applyProfileTheme(profileId);
  resetReadoutUI();
  showScreen('scanner');

  state.scanActive = true;
  state.cvBusy = false;
  state.ocrBusy = false;

  audio.startClockworkTick();
  if (state.rafId) cancelAnimationFrame(state.rafId);
  state.rafId = requestAnimationFrame(scannerLoop);
}

function stopScannerSession() {
  state.scanActive = false;
  audio.stopClockworkTick();
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  overlayCtx.clearRect(0, 0, dom.overlayCanvas.width, dom.overlayCanvas.height);
}

function grantAccess(viaOverride = false) {
  if (state.accessGrantedLock) return;
  state.accessGrantedLock = true;

  const profile = PROFILES[state.activeProfileId];
  state.completed[profile.id] = true;
  updateBootLockBadges();

  state.detectedChars = [...profile.code];
  updateReadoutUI(profile.code, profile.code);

  dom.handReticleWrap.classList.remove('is-invalid');
  dom.handReticleWrap.classList.add('is-detected');
  dom.telAlignment.textContent = '[VERIFIED]';
  dom.telAlignment.className = 'tel-val is-detected';
  dom.telScanState.textContent = 'AUTHENTICATED';
  setStatusBanner(
    viaOverride ? 'BLOODLINE & CIPHER AUTHENTICATED // SEAL' : 'BLOODLINE & CIPHER AUTHENTICATED',
    'confirmed'
  );

  audio.stopClockworkTick();
  audio.playLatchClick();

  setTimeout(() => {
    stopScannerSession();
    const bothDone = state.completed.titan && state.completed.nova;

    if (bothDone) {
      stopCamera();
      dom.finalMissionText.textContent = FINAL_MESSAGE;
      showScreen('unlocked');
      audio.playWestminsterUnlock();
    } else {
      const nextProfileId = state.completed.titan ? 'nova' : 'titan';
      const doneProfile = PROFILES[profile.id];
      const nextProfile = PROFILES[nextProfileId];

      dom.transitionHeadline.innerHTML = `${doneProfile.shortTitle} AUTHENTICATED &mdash;<br>AWAITING ${nextProfile.shortTitle}`;
      dom.transitionCipher.textContent = doneProfile.codeString;
      dom.transitionNextName.textContent = `${nextProfile.title} (${nextProfile.scaleLabel})`;
      dom.btnLaunchSecondText.textContent = `SUMMON ${nextProfile.shortTitle} SCANNER`;
      dom.btnLaunchSecond.dataset.nextProfile = nextProfile.id;

      showScreen('transition');
    }
  }, 1150);
}

/* ==========================================================================
   Event Wiring & Hidden Triple-Tap Override
   ========================================================================== */
function handleOverrideTap() {
  if (!state.scanActive || state.accessGrantedLock) return;
  state.overrideTapCount += 1;

  if (state.overrideTimerId) {
    clearTimeout(state.overrideTimerId);
  }

  if (state.overrideTapCount >= 3) {
    state.overrideTapCount = 0;
    state.overrideTimerId = null;
    grantAccess(true);
    return;
  }

  state.overrideTimerId = setTimeout(() => {
    state.overrideTapCount = 0;
    state.overrideTimerId = null;
  }, 850);
}

function bindEvents() {
  dom.btnInitScanner.addEventListener('click', async () => {
    audio.ensureContext();
    audio.playMechanicalTick();

    dom.btnInitScanner.disabled = true;
    setBootDiagnostic('OPENING BRASS OCULAR SHUTTER...');

    try {
      await startCamera('environment');
      setBootDiagnostic('ENGAGING FOUR-FINGER LEDGER READER...');
      initCvAndOcrEngines();

      beginScannerSession('titan');
    } catch (err) {
      setBootDiagnostic(`OCULAR ERROR: ${err.message || 'PERMISSION REQUIRED'}`, true);
      audio.playWoodenThud();
    } finally {
      dom.btnInitScanner.disabled = false;
    }
  });

  dom.btnLaunchSecond.addEventListener('click', async () => {
    audio.playMechanicalTick();
    const nextId = dom.btnLaunchSecond.dataset.nextProfile || 'nova';
    if (!state.cameraStream) {
      try {
        await startCamera(state.facingMode || 'environment');
      } catch (_) {
        // Proceed gracefully
      }
    }
    beginScannerSession(nextId);
  });

  dom.btnFlipCamera.addEventListener('click', async () => {
    const nextFacing = state.facingMode === 'environment' ? 'user' : 'environment';
    audio.playMechanicalTick();
    try {
      await startCamera(nextFacing);
    } catch (_) {
      audio.playWoodenThud();
    }
  });

  dom.btnMuteAudio.addEventListener('click', () => {
    const nextMute = !audio.muted;
    audio.setMuted(nextMute);
    dom.btnMuteAudio.classList.toggle('is-muted', nextMute);
    if (!nextMute && state.scanActive) {
      audio.startClockworkTick();
      audio.playMechanicalTick();
    }
  });

  // Subtle top-right escutcheon icon: Triple-tap manual override
  dom.hudOverrideNode.addEventListener('click', handleOverrideTap);

  dom.btnAbortScan.addEventListener('click', () => {
    audio.playMechanicalTick();
    stopScannerSession();
    stopCamera();
    setBootDiagnostic('LENS WITHDRAWN // VAULT REMAINING SEALED');
    showScreen('boot');
  });

  dom.btnResetSystem.addEventListener('click', () => {
    audio.playLatchClick();
    state.completed.titan = false;
    state.completed.nova = false;
    updateBootLockBadges();
    setBootDiagnostic('VAULT RESEALED // AWAITING DUAL-HEIR SIGNET');
    showScreen('boot');
  });

  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  updateBootLockBadges();
  bindEvents();
  dom.finalMissionText.textContent = FINAL_MESSAGE;
});
