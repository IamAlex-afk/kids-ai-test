'use strict';

(function () {

  /* ─── AGE CONFIG ─────────────────────────────────────────────────── */
  const AGE_CFG = {
    tiny:  { cell: 42, cols: 9,  rows: 7, speed: 500, wrap: true,  decoys: 1 },
    child: { cell: 38, cols: 10, rows: 8, speed: 390, wrap: true,  decoys: 2 },
    teen:  { cell: 34, cols: 11, rows: 8, speed: 275, wrap: false, decoys: 2 },
    adult: { cell: 30, cols: 12, rows: 9, speed: 215, wrap: false, decoys: 3 },
  };

  const STR = {
    en: { ready:'Get Ready!', spell:'Spell', build:'Build', round:'Round', start:'Start ▶', cont:'Continue →', hint:'Arrows / swipe / buttons. Grab the glowing target!', combo2:'x2 Combo!', combo3:'🔥 On Fire!', combo5:'⚡ Unstoppable!', exit:'Exit', mute:'Sound', done:'DONE', oops:'OOPS' },
    ru: { ready:'Приготовься!', spell:'Собери слово', build:'Собери фразу', round:'Раунд', start:'Старт ▶', cont:'Дальше →', hint:'Стрелки / свайп / кнопки. Хватай светящуюся цель!', combo2:'x2 Комбо!', combo3:'🔥 В огне!', combo5:'⚡ Неудержим!', exit:'Выход', mute:'Звук', done:'ГОТОВО', oops:'ОШИБКИ' },
    de: { ready:'Fertig!', spell:'Buchstabiere', build:'Bilde', round:'Runde', start:'Start ▶', cont:'Weiter →', hint:'Pfeile / Wischen / Tasten. Schnapp das leuchtende Ziel!', combo2:'x2 Kombo!', combo3:'🔥 Brennt!', combo5:'⚡ Unaufhaltbar!', exit:'Verlassen', mute:'Ton', done:'FERTIG', oops:'FEHLER' },
    es: { ready:'¡Listo!', spell:'Deletrea', build:'Construye', round:'Ronda', start:'Comenzar ▶', cont:'Continuar →', hint:'Flechas / desliza / botones. ¡Atrapa el objetivo!', combo2:'¡x2 Combo!', combo3:'🔥 ¡En llamas!', combo5:'⚡ ¡Imparable!', exit:'Salir', mute:'Sonido', done:'HECHO', oops:'ERRORES' },
    fr: { ready:'Prêt !', spell:'Épelle', build:'Construis', round:'Manche', start:'Commencer ▶', cont:'Continuer →', hint:'Flèches / glisse / boutons. Attrape la cible !', combo2:'x2 Combo !', combo3:'🔥 En feu !', combo5:'⚡ Inarrêtable !', exit:'Quitter', mute:'Son', done:'FAIT', oops:'ERREURS' },
    hi: { ready:'तैयार!', spell:'शब्द बनाओ', build:'वाक्य बनाओ', round:'राउंड', start:'शुरू ▶', cont:'आगे →', hint:'तीर / स्वाइप / बटन। चमकते लक्ष्य को पकड़ो!', combo2:'x2 कॉम्बो!', combo3:'🔥 जोश में!', combo5:'⚡ अजेय!', exit:'बाहर जाएं', mute:'साउंड', done:'पूरा', oops:'गलती' },
    id: { ready:'Siap!', spell:'Eja', build:'Buat', round:'Babak', start:'Mulai ▶', cont:'Lanjutkan →', hint:'Panah / gesek / tombol. Ambil target!', combo2:'x2 Kombo!', combo3:'🔥 Membara!', combo5:'⚡ Tak Terhentikan!', exit:'Keluar', mute:'Suara', done:'SELESAI', oops:'SALAH' },
    pt: { ready:'Pronto!', spell:'Soletrar', build:'Construir', round:'Rodada', start:'Iniciar ▶', cont:'Continuar →', hint:'Setas / deslize / botões. Pegue o alvo!', combo2:'x2 Combo!', combo3:'🔥 Em chamas!', combo5:'⚡ Imparável!', exit:'Sair', mute:'Som', done:'FEITO', oops:'ERROS' },
    tr: { ready:'Hazır!', spell:'Yaz', build:'İnşa Et', round:'Tur', start:'Başla ▶', cont:'Devam →', hint:'Oklar / kaydır / düğmeler. Parlayan hedefi yakala!', combo2:'x2 Kombo!', combo3:'🔥 Alev aldı!', combo5:'⚡ Durdurulamaz!', exit:'Çıkış', mute:'Ses', done:'BİTTİ', oops:'HATA' },
    vi: { ready:'Sẵn sàng!', spell:'Đánh vần', build:'Xây dựng', round:'Vòng', start:'Bắt đầu ▶', cont:'Tiếp tục →', hint:'Mũi tên / vuốt / nút. Bắt mục tiêu sáng!', combo2:'x2 Combo!', combo3:'🔥 Bốc lửa!', combo5:'⚡ Không thể cản!', exit:'Thoát', mute:'Âm thanh', done:'XONG', oops:'SAI' },
  };
  function t(lang, key) { return (STR[lang] || STR.en)[key] || key; }

  /* ─── AUDIO ENGINE ────────────────────────────────────────────────── */
  let _actx = null;
  function ac() {
    if (!_actx) { try { _actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} }
    if (_actx && _actx.state === 'suspended') _actx.resume();
    return _actx;
  }
  function tone(freq, start, dur, type, vol) {
    const ctx = ac(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = freq;
    f.type = 'lowpass'; f.frequency.value = Math.min(4200, freq * 5 + 900); f.Q.value = 0.6;
    o.connect(f); f.connect(g); g.connect(ctx.destination);
    const t0 = ctx.currentTime + start;
    g.gain.setValueAtTime(0.001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.start(t0); o.stop(t0 + dur + 0.04);
  }
  let MUTED = false;
  // Via KAT_Store (js/storage.js): tab memory unless device saving is switched on.
  MUTED = !!(window.KAT_Store && window.KAT_Store.get('kat_snake_muted') === '1');
  function setMuted(v) { MUTED = !!v; if (window.KAT_Store) window.KAT_Store.set('kat_snake_muted', MUTED ? '1' : '0'); }

  // Real CC0 sample (Kenney "Music Jingles", 8-Bit set) layered on top of
  // the synth chime for the one moment worth a proper jingle — round
  // complete. Everything else stays pure Web Audio: those fire rapidly
  // (per token eaten) and the tiny synth blips already read fine there.
  const _sampleCache = {};
  function loadSample(url) {
    if (_sampleCache[url]) return _sampleCache[url];
    const ctx = ac(); if (!ctx) return null;
    const p = fetch(url).then(r => r.arrayBuffer()).then(buf => ctx.decodeAudioData(buf)).catch(() => null);
    _sampleCache[url] = p;
    return p;
  }
  function playSample(url, vol) {
    if (MUTED) return;
    const ctx = ac(); if (!ctx) return;
    const p = loadSample(url);
    if (p) p.then(buffer => {
      if (!buffer || MUTED) return;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = vol == null ? 1 : vol;
      src.buffer = buffer; src.connect(g); g.connect(ctx.destination);
      src.start();
    });
  }
  // loadSample() is called from playSample() on first actual use — no
  // eager fetch here, so pages that never touch the game don't pay for
  // network+decode of a jingle they'll never hear.

  const sndPop    = () => { if (MUTED) return; tone(880, 0, 0.07, 'sine', 0.18); tone(1320, 0.03, 0.06, 'triangle', 0.12); };
  const sndError  = () => { if (MUTED) return; tone(200, 0, 0.14, 'sawtooth', 0.13); tone(130, 0.10, 0.18, 'sawtooth', 0.10); };
  const sndStreak = () => { if (MUTED) return; tone(1047, 0, 0.06, 'sine', 0.20); tone(1319, 0.05, 0.06, 'sine', 0.18); };
  const sndWin    = () => { if (MUTED) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.20, 'triangle', 0.16)); playSample('assets/sfx/round-complete.ogg', 0.55); };

  /* ─── HAPTICS ─────────────────────────────────────────────────────── */
  const haptic = (p) => navigator.vibrate && navigator.vibrate(p);

  /* ─── HELPERS ─────────────────────────────────────────────────────── */
  function lerp(a, b, tt) { return a + (b - a) * Math.min(1, Math.max(0, tt)); }

  // Visual complexity tier: tiny/child get a friendlier, calmer, simpler look;
  // teen/adult get the denser cyber/CRT look. Difficulty (speed/decoys) is
  // already handled separately by AGE_CFG.
  function tierFor(age) { return (age === 'teen' || age === 'adult') ? 'cyber' : 'cute'; }

  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function seededRng(seed) {
    let s = seed;
    return () => { s = ((s * 1664525 + 1013904223) | 0) >>> 0; return s / 0xffffffff; };
  }

  /* ─── PARTICLES ───────────────────────────────────────────────────── */
  function spawnBurst(particles, cx, cy, color, count) {
    count = count || 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.9;
      const spd   = 1.8 + Math.random() * 3.2;
      particles.push({ x: cx, y: cy, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, alpha: 1, sz: 2 + Math.random() * 4, color });
    }
  }
  function tickParticles(arr) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i]; p.x += p.vx; p.y += p.vy;
      p.vx *= 0.90; p.vy *= 0.90; p.alpha -= 0.028;
      if (p.alpha <= 0) arr.splice(i, 1);
    }
  }
  function drawParticles(ctx, arr) {
    ctx.save();
    arr.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.shadowBlur = 8; ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore(); ctx.shadowBlur = 0;
  }

  /* ─── FLOATING TEXT ───────────────────────────────────────────────── */
  function spawnFloat(floats, x, y, text, color) {
    floats.push({ x, y, text, color: color || '#ffd700', alpha: 1.3, vy: -1.4 });
  }
  function tickFloats(arr) {
    for (let i = arr.length - 1; i >= 0; i--) {
      arr[i].y += arr[i].vy; arr[i].alpha -= 0.024;
      if (arr[i].alpha <= 0) arr.splice(i, 1);
    }
  }
  function drawFloats(ctx, arr, cell) {
    ctx.save(); ctx.textAlign = 'center';
    arr.forEach(f => {
      const a = Math.min(1, Math.max(0, f.alpha));
      ctx.globalAlpha = a;
      ctx.font = `900 ${Math.round(cell * 0.7)}px system-ui, sans-serif`;
      ctx.shadowBlur = 14; ctx.shadowColor = f.color;
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    });
    ctx.restore(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }

  /* ─── BACKGROUND PRE-RENDER ───────────────────────────────────────── */
  // Per-round accent so consecutive rounds don't all show the identical
  // circuit-board background — cycles through a small on-brand palette,
  // keeping the cute/cyber base tone but rotating the trace/grid colour.
  const BG_ACCENTS_CUTE  = ['129,140,248', '244,114,182', '52,211,153', '251,191,36'];
  const BG_ACCENTS_CYBER = ['34,211,238', '167,139,250', '52,211,153', '248,113,113'];
  function buildBgCanvas(W, H, cell, cols, rows, tier, roundIdx) {
    const isCute = tier === 'cute';
    const bc = document.createElement('canvas');
    bc.width = W; bc.height = H;
    const g = bc.getContext('2d');
    g.fillStyle = isCute ? '#0b0f1e' : '#07080f';
    g.fillRect(0, 0, W, H);

    const palette = isCute ? BG_ACCENTS_CUTE : BG_ACCENTS_CYBER;
    const traceColor = palette[(roundIdx || 0) % palette.length];

    // Grid lines — softer/sparser for young kids, dense circuit-cyan for teen/adult
    g.strokeStyle = `rgba(${traceColor},${isCute ? 0.045 : 0.065})`;
    g.lineWidth = 0.5;
    for (let x = 0; x <= W; x += cell) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += cell) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

    // Circuit traces (seeded per round) — fewer & gentler for young kids
    const rng = seededRng(137 + (roundIdx || 0) * 977);
    const traceCount = isCute ? 5 : 10;
    for (let i = 0; i < traceCount; i++) {
      const gx = (Math.floor(rng() * (cols - 1)) + 0.5) * cell;
      const gy = (Math.floor(rng() * (rows - 1)) + 0.5) * cell;
      const len = (1 + Math.floor(rng() * 3)) * cell;
      const horiz = rng() > 0.5;
      g.strokeStyle = `rgba(${traceColor},${(isCute ? 0.07 : 0.10) + rng() * 0.12})`;
      g.lineWidth = 1.5;
      g.beginPath();
      if (horiz) { g.moveTo(gx, gy); g.lineTo(gx + len, gy); }
      else       { g.moveTo(gx, gy); g.lineTo(gx, gy + len); }
      g.stroke();
      // junction dot
      g.fillStyle = `rgba(${traceColor},${0.25 + rng() * 0.2})`;
      g.beginPath(); g.arc(gx, gy, 2.5, 0, Math.PI * 2); g.fill();
      if (horiz) { g.beginPath(); g.arc(gx + len, gy, 2, 0, Math.PI * 2); g.fill(); }
      else       { g.beginPath(); g.arc(gx, gy + len, 2, 0, Math.PI * 2); g.fill(); }
    }

    // Corner dots — sparser for young kids
    g.fillStyle = `rgba(${traceColor},0.07)`;
    const dotStep = isCute ? cell * 3 : cell * 2;
    for (let x = 0; x <= W; x += dotStep)
      for (let y = 0; y <= H; y += dotStep) {
        g.beginPath(); g.arc(x, y, 1.5, 0, Math.PI * 2); g.fill();
      }

    return bc;
  }

  /* ─── MONITOR HEAD RENDERER ───────────────────────────────────────── */
  function drawMonitor(ctx, cx, cy, cell, dir, now, eating, dead, tier) {
    const isCute = tier === 'cute';
    ctx.save();
    ctx.translate(cx, cy);
    const angle = dir.x > 0 ? 0 : dir.x < 0 ? Math.PI : dir.y > 0 ? Math.PI/2 : -Math.PI/2;
    ctx.rotate(angle);

    const s = cell;
    const mw = s * 0.88, mh = s * 0.70;
    const mx = -mw/2, my = -mh/2 - s * 0.03;

    // Outer glow
    ctx.shadowBlur = dead ? 28 : eating ? 36 : 20;
    ctx.shadowColor = dead ? '#f87171' : eating ? '#ffffff' : '#22d3ee';
    ctx.fillStyle   = dead ? '#1a0808' : '#0a1628';
    ctx.strokeStyle = dead ? '#f87171' : eating ? '#aaffff' : '#22d3ee';
    ctx.lineWidth = 2;
    rrect(ctx, mx, my, mw, mh, isCute ? Math.min(14, s * 0.30) : Math.min(7, s * 0.15));
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    // Screen
    const sw = mw * 0.80, sh = mh * 0.65;
    const sx = -sw/2, sy = my + (mh - sh)/2 + mh * 0.04;

    if (dead) {
      // Static / noise on screen
      ctx.fillStyle = '#0a0000';
      rrect(ctx, sx, sy, sw, sh, 3); ctx.fill();
      for (let n = 0; n < 28; n++) {
        const nx2 = sx + Math.random() * sw;
        const ny2 = sy + Math.random() * sh;
        const bri = Math.random();
        ctx.fillStyle = `rgba(248,113,113,${bri * 0.7})`;
        ctx.fillRect(nx2, ny2, 2 + Math.random() * 4, 1 + Math.random() * 2);
      }
    } else {
      // Normal screen
      const sg = ctx.createRadialGradient(0, sy + sh * 0.4, 0, 0, sy + sh * 0.4, sw * 0.75);
      sg.addColorStop(0, eating ? '#003322' : '#003d55');
      sg.addColorStop(1, '#000d1a');
      ctx.fillStyle = sg;
      rrect(ctx, sx, sy, sw, sh, 3); ctx.fill();

      // Moving scan line
      const scanPos = ((now * 0.055) % sh);
      ctx.fillStyle = `rgba(34,211,238,${eating ? 0.22 : 0.08})`;
      ctx.fillRect(sx, sy + scanPos, sw, 2);

      // Horizontal scan texture
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let sl = 0; sl < sh; sl += 3) ctx.fillRect(sx, sy + sl, sw, 1);

      // Screen border
      ctx.strokeStyle = eating ? 'rgba(100,255,200,0.8)' : 'rgba(34,211,238,0.4)';
      ctx.lineWidth = 1;
      rrect(ctx, sx, sy, sw, sh, 3); ctx.stroke();

      // Eyes
      const blink = Math.sin(now * 0.0028) > 0.92;
      const eyeY = sy + sh * 0.35;
      const eyeX = sw * 0.20;
      const eyeR = Math.max(1.5, s * 0.072);
      ctx.shadowBlur = eating ? 18 : 10;
      ctx.shadowColor = eating ? '#ffff44' : '#00ffff';
      ctx.fillStyle   = eating ? '#ffff66' : '#00ffff';
      [-1, 1].forEach(side => {
        ctx.beginPath();
        ctx.ellipse(side * eyeX, eyeY, eyeR, blink ? Math.max(0.5, eyeR * 0.08) : eyeR, 0, 0, Math.PI * 2);
        ctx.fill();
        // Friendly sparkle highlight for young kids
        if (isCute && !blink) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(side * eyeX - eyeR * 0.35, eyeY - eyeR * 0.35, eyeR * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = eating ? '#ffff66' : '#00ffff';
        }
      });
      ctx.shadowBlur = 0;

      // Mouth — young kids always get a gentle smile, teen/adult only smiles while eating
      ctx.strokeStyle = eating ? 'rgba(255,255,80,0.85)' : (isCute ? 'rgba(0,255,200,0.6)' : 'rgba(0,255,200,0.5)');
      ctx.lineWidth = Math.max(1, s * 0.038);
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (eating) {
        ctx.arc(0, eyeY + eyeR * 3.0, eyeR * 1.4, -Math.PI * 0.75, -Math.PI * 0.25);
      } else if (isCute) {
        ctx.arc(0, eyeY + eyeR * 2.6, eyeR * 1.2, 0.15, Math.PI - 0.15);
      } else {
        ctx.arc(0, eyeY + eyeR * 2.8, eyeR * 1.3, 0.25, Math.PI - 0.25);
      }
      ctx.stroke();
    }

    // Monitor stand
    const standY = my + mh;
    ctx.fillStyle = dead ? '#1a0808' : '#0d2040';
    ctx.strokeStyle = dead ? 'rgba(248,113,113,0.35)' : 'rgba(34,211,238,0.35)';
    ctx.lineWidth = 1;
    ctx.fillRect(-s * 0.065, standY, s * 0.13, s * 0.11);
    ctx.shadowBlur = 4;
    ctx.shadowColor = dead ? '#f87171' : '#22d3ee';
    ctx.fillStyle = dead ? '#120808' : '#0a1525';
    rrect(ctx, -s * 0.28, standY + s * 0.10, s * 0.56, s * 0.09, 2);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  /* ─── KEYBOARD SEGMENT RENDERER ──────────────────────────────────── */
  const KEY_LABELS = ['ESC','F1','TAB','ALT','DEL','←','→','↑','↓','SPC','CTL','F2','END','INS','F3','PgUp'];

  function drawKeySegment(ctx, px, py, cell, idx, alpha, tier) {
    const isCute = tier === 'cute';
    const pad = cell * 0.10;
    const x = px + pad, y = py + pad;
    const w = cell - pad * 2, h = cell - pad * 2;
    const r = isCute ? Math.min(10, cell * 0.30) : Math.min(5, cell * 0.14);

    // Drop shadow (3D depth)
    ctx.fillStyle = `rgba(80,20,130,${alpha * 0.55})`;
    rrect(ctx, x + 1.5, y + 2.5, w, h, r);
    ctx.fill();

    // Keycap face
    const kg = ctx.createLinearGradient(x, y, x, y + h);
    kg.addColorStop(0, `rgba(60,22,110,${alpha})`);
    kg.addColorStop(0.55, `rgba(32,10,70,${alpha})`);
    kg.addColorStop(1,    `rgba(16,4,42,${alpha})`);
    ctx.fillStyle = kg;
    ctx.shadowBlur = 7;
    ctx.shadowColor = `rgba(168,85,247,${alpha * 0.45})`;
    rrect(ctx, x, y, w, h - 1, r);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Border
    ctx.strokeStyle = `rgba(168,85,247,${alpha * 0.72})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Top highlight
    ctx.strokeStyle = `rgba(210,160,255,${alpha * 0.42})`;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + r + 1, y + 1.5);
    ctx.lineTo(x + w - r - 1, y + 1.5);
    ctx.stroke();

    // Left edge highlight
    ctx.strokeStyle = `rgba(180,120,240,${alpha * 0.22})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 1.5, y + r);
    ctx.lineTo(x + 1.5, y + h - r - 1);
    ctx.stroke();

    // Key label — young non-readers get a simple dot instead of illegible key names
    if (isCute) {
      ctx.fillStyle = `rgba(210,160,255,${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(px + cell / 2, py + cell / 2, Math.max(2, cell * 0.09), 0, Math.PI * 2);
      ctx.fill();
    } else if (cell >= 18) {
      const label = KEY_LABELS[idx % KEY_LABELS.length];
      const fs = Math.max(5, Math.round(cell * 0.21));
      ctx.fillStyle = `rgba(195,135,255,${alpha * 0.72})`;
      ctx.font = `700 ${fs}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, px + cell / 2, py + cell / 2 + 1);
    }
  }

  /* ─── CABLE / TAIL RENDERER ───────────────────────────────────────── */
  function smoothPathThrough(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  }

  function drawCable(ctx, centerPts, cell, now) {
    if (centerPts.length < 2) return;
    const baseW = cell * 0.27;
    ctx.save();

    // Outer glow
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(34,211,238,0.10)';
    ctx.lineWidth   = baseW * 2.5;
    ctx.lineCap     = 'round';
    ctx.lineJoin    = 'round';
    ctx.shadowBlur  = 10;
    ctx.shadowColor = '#22d3ee';
    smoothPathThrough(ctx, centerPts);
    ctx.stroke();

    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;

    // Jacket (dark outer layer)
    ctx.strokeStyle = '#071520';
    ctx.lineWidth   = baseW * 1.7;
    smoothPathThrough(ctx, centerPts);
    ctx.stroke();

    // Inner conductor glow
    ctx.strokeStyle = 'rgba(34,211,238,0.60)';
    ctx.lineWidth   = baseW * 0.32;
    smoothPathThrough(ctx, centerPts);
    ctx.stroke();

    // Animated dashed stripe
    ctx.strokeStyle = 'rgba(34,211,238,0.28)';
    ctx.lineWidth   = baseW * 0.15;
    ctx.setLineDash([cell * 0.38, cell * 0.28]);
    ctx.lineDashOffset = -(now * 0.016) % (cell * 0.66);
    smoothPathThrough(ctx, centerPts);
    ctx.stroke();
    ctx.setLineDash([]);

    // Connector rings at junctions
    centerPts.forEach((p, i) => {
      if (i === 0 || i % 2 !== 0) return;
      ctx.fillStyle = 'rgba(34,211,238,0.38)';
      ctx.beginPath(); ctx.arc(p.x, p.y, baseW * 0.52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(34,211,238,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, baseW * 0.80, 0, Math.PI * 2); ctx.stroke();
    });

    ctx.restore();
  }

  /* ─── CRT OVERLAY ─────────────────────────────────────────────────── */
  function drawCRTOverlay(ctx, W, H) {
    // Vignette
    const vg = ctx.createRadialGradient(W/2, H/2, H * 0.3, W/2, H/2, H * 0.82);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Subtle scanlines over everything
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
  }

  /* ─── TOKEN RENDERER ──────────────────────────────────────────────── */
  function drawToken(ctx, tok, cell, isTarget, sizing, now, tier) {
    const isCute = tier === 'cute';
    const x = tok.x * cell, y = tok.y * cell;
    const cx2 = x + cell / 2, cy2 = y + cell / 2;
    ctx.save();

    if (isTarget) {
      // Correct token — holographic data chip
      const pulse = 0.55 + 0.40 * Math.sin(now / 190);
      const color = '#00ff88';

      // Outer halo
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.18 * pulse;
      ctx.shadowBlur  = 24 + 8 * pulse;
      ctx.shadowColor = color;
      ctx.fillStyle   = color;
      ctx.beginPath(); ctx.arc(cx2, cy2, cell * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;

      // Hexagonal ring
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.3 + 0.28 * pulse;
      ctx.shadowBlur = 10; ctx.shadowColor = color;
      const hr = cell * 0.44;
      ctx.beginPath();
      for (let h = 0; h < 6; h++) {
        const ha = (Math.PI / 3) * h - Math.PI / 6 + (now * 0.0008);
        h === 0 ? ctx.moveTo(cx2 + Math.cos(ha) * hr, cy2 + Math.sin(ha) * hr)
                : ctx.lineTo(cx2 + Math.cos(ha) * hr, cy2 + Math.sin(ha) * hr);
      }
      ctx.closePath(); ctx.stroke();
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;

      // Text
      ctx.fillStyle = color;
      ctx.shadowBlur = 14; ctx.shadowColor = color;
    } else {
      // Decoy — softer amber "not it" for young kids, red error/virus for teen/adult
      const dPulse = 0.6 + 0.35 * Math.sin(now / 130 + tok.x);
      const color  = isCute ? '#fb923c' : '#f87171';

      ctx.globalAlpha = 0.38 + 0.12 * dPulse;
      ctx.shadowBlur  = 8; ctx.shadowColor = color;
      // jagged X cross
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      const xr = cell * 0.3;
      ctx.beginPath(); ctx.moveTo(cx2 - xr, cy2 - xr); ctx.lineTo(cx2 + xr, cy2 + xr); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx2 + xr, cy2 - xr); ctx.lineTo(cx2 - xr, cy2 + xr); ctx.stroke();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = color;
      ctx.shadowBlur = 5; ctx.shadowColor = color;
    }

    // Token text
    let fs = Math.round(cell * sizing.baseMult);
    ctx.font = `800 ${fs}px system-ui, sans-serif`;
    while (ctx.measureText(tok.text).width > sizing.maxW && fs > sizing.minFont) {
      fs--; ctx.font = `800 ${fs}px system-ui, sans-serif`;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (isTarget) {
      ctx.fillStyle = '#00ff88';
      ctx.fillText(tok.text, cx2, cy2);
    } else {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#f87171';
      ctx.fillText(tok.text, cx2, cy2);
    }
    ctx.restore();
  }

  /* ═══════════════════════════════════════════════════════════════════
     MAIN GAME CLASS
  ═══════════════════════════════════════════════════════════════════ */
  function KatSnake(container, opts) {
    const age    = AGE_CFG[opts.age] ? opts.age : 'child';
    const cfg    = { ...AGE_CFG[age] };
    const tier   = tierFor(age);
    const lang   = opts.lang || 'en';
    const rounds = opts.rounds || [];

    let userPaused = false, playPace = 1;
    let alive      = true;
    let roundIdx   = 0;
    let rafId      = null;
    let els        = {};
    let cleanupFns = [];
    let currentRound = null;
    let bgCanvas   = null;

    // Visual effects
    let particles  = [];
    let floats     = [];
    let hitStopEnd = 0;
    let flashEnd   = 0;
    let eatingEnd  = 0;

    // Game logic state
    let dir, pendingDir, snake, prevSnake, lastMoveTs, target, decoyList, tick, sess;
    let streak = 0;

    const VEC = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };

    function on(el, ev, fn, o2) { el.addEventListener(ev, fn, o2); cleanupFns.push(() => el.removeEventListener(ev, fn, o2)); }

    function teardown() {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(tick);
      cleanupFns.forEach(fn => { try { fn(); } catch (_) {} });
      cleanupFns = [];
    }
    container.__katSnakeTeardown && container.__katSnakeTeardown();
    container.__katSnakeTeardown = teardown;

    buildFrame();

    rafId = requestAnimationFrame(renderLoop);
    playRound(Math.max(0,Math.min(rounds.length-1,opts.startIndex||0)));

    function renderLoop() { if (!alive) return; draw(); rafId = requestAnimationFrame(renderLoop); }

    /* ─── DOM ─────────────────────────────────────────────────────── */
    function buildFrame() {
      container.classList.add("game-worlds");
      container.innerHTML = `
        <div class="snake-hud">
          <div class="game-score-box">
            <span class="game-score-num" id="sk-score">0</span>
            <span class="game-score-lbl">${t(lang,'done')}</span>
          </div>
          <div class="game-round-info" id="sk-round"></div>
          <div class="game-score-box">
            <span class="game-score-num" id="sk-miss">0</span>
            <span class="game-score-lbl">${t(lang,'oops')}</span>
          </div>
        </div>
        <div class="pf-subhud">
          <button class="pf-icon-btn" id="sk-mute" title="${t(lang,'mute')}">${MUTED ? '🔇' : '🔊'}</button>
          <button class="pf-icon-btn" id="sk-exit" title="${t(lang,'exit')}">✕</button>
        </div>
        <div class="snake-progress" id="sk-progress"></div>
        <div class="snake-canvas-wrap">
          <canvas id="sk-canvas"></canvas>
          <div class="snake-overlay hidden" id="sk-overlay"></div>
        </div>
        <div class="snake-dpad" id="sk-dpad">
          <button class="sk-dbtn sk-dbtn-up"    data-dir="up"    aria-label="Up">▲</button>
          <button class="sk-dbtn sk-dbtn-left"  data-dir="left"  aria-label="Left">◀</button>
          <button class="sk-dbtn sk-dbtn-right" data-dir="right" aria-label="Right">▶</button>
          <button class="sk-dbtn sk-dbtn-down"  data-dir="down"  aria-label="Down">▼</button>
        </div>
        <p class="snake-hint">${t(lang, 'hint')}</p>`;

      els.score    = container.querySelector('#sk-score');
      els.miss     = container.querySelector('#sk-miss');
      els.roundLbl = container.querySelector('#sk-round');
      els.progress = container.querySelector('#sk-progress');
      els.canvas   = container.querySelector('#sk-canvas');
      els.overlay  = container.querySelector('#sk-overlay');
      els.ctx      = els.canvas.getContext('2d');

      on(container.querySelector('#sk-mute'), 'click', (e) => {
        setMuted(!MUTED); e.currentTarget.textContent = MUTED ? '🔇' : '🔊';
      });
      on(container.querySelector('#sk-exit'), 'click', () => {
        teardown();
        if (opts.onExit) opts.onExit();
      });

      // Responsive dimensions — fill container width, and measure the
      // real leftover viewport height (minus every other HUD block)
      // instead of a fixed cap, so fullscreen mode actually uses the
      // full screen on tall phones instead of leaving dead space below.
      cleanupFns.push(window.KAT_Worlds.sessionControls(container, lang, {
        pace(value) { playPace = value; },
      kind: 'snake', hint: t(lang, 'hint'), goal: () => currentRound?.targets[sess?.collected || 0] || rounds[roundIdx]?.targets[0], pause(value) { userPaused = value; },
    }));
      const wrap = container.querySelector('.snake-canvas-wrap');
      const avW = Math.max(240, Math.min(wrap.clientWidth - 2, 1200));
      const avH = Math.max(180, wrap.clientHeight - 2);
      const maxCols={tiny:9,child:11,teen:13,adult:14}[age];
      const minCols=age==='tiny'?7:9;
      const wideCols=Math.min(maxCols+5,Math.round(7*avW/avH));
      const targetCols=Math.max(minCols,wideCols,Math.min(maxCols,Math.floor(avW/(age==='tiny'?52:cfg.cell))));
      cfg.cell = Math.floor(avW / targetCols);
      cfg.cols = Math.max(minCols, Math.floor(avW / cfg.cell));
      cfg.rows = Math.max(7, Math.min(14, Math.floor(avH / cfg.cell)));

      function resizeBoard() {
        const pixelW=Math.max(180,wrap.clientWidth-2),pixelH=Math.max(160,wrap.clientHeight-2);
        const oldCell=cfg.cell;
        // Transpose the grid on orientation changes. This is a bijection: body
        // adjacency, target occupancy, decoys and direction remain consistent.
        const transpose=cfg.cols!==cfg.rows && (pixelW>pixelH)!==(cfg.cols>cfg.rows);
        if(transpose){
          [cfg.cols,cfg.rows]=[cfg.rows,cfg.cols];
          for(const point of new Set([...(snake||[]),...(prevSnake||[]),...(target?[target]:[]),...(decoyList||[])])) [point.x,point.y]=[point.y,point.x];
          if(dir)dir={x:dir.y,y:dir.x};
          if(pendingDir)pendingDir={x:pendingDir.y,y:pendingDir.x};
        }
        cfg.cell=Math.max(12,Math.floor(Math.min(pixelW/cfg.cols,pixelH/cfg.rows)));
        const ratio=cfg.cell/oldCell;
        for(const point of [...particles,...floats]){
          if(transpose){[point.x,point.y]=[point.y,point.x];if('vx' in point)[point.vx,point.vy]=[point.vy,point.vx];}
          point.x*=ratio;point.y*=ratio;
        }
        els.width=cfg.cols*cfg.cell;els.height=cfg.rows*cfg.cell;
        const pixelRatio=Math.min(2,window.devicePixelRatio||1);
        els.canvas.width=Math.round(els.width*pixelRatio);els.canvas.height=Math.round(els.height*pixelRatio);
        els.ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
        els.canvas.style.width='100%';els.canvas.style.maxWidth=els.width+'px';
        bgCanvas=window.KAT_Worlds.board(els.width,els.height,cfg.cell,cfg.cols,cfg.rows,roundIdx);
      }
      resizeBoard();
      cleanupFns.push(window.KAT_Worlds.watchSize(wrap,resizeBoard));

      container.querySelectorAll('.sk-dbtn').forEach(btn =>
        { on(btn, 'pointerdown', (e) => { e.preventDefault(); setDir(btn.dataset.dir); }); on(btn, 'click', e=>{if(e.detail===0)setDir(btn.dataset.dir);}); }
      );
      on(document, 'keydown', (e) => {
        if (userPaused || /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        const map = { ArrowUp:'up', w:'up', W:'up', ArrowDown:'down', s:'down', S:'down', ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right' };
        if (map[e.key]) { e.preventDefault(); setDir(map[e.key]); }
      });
      let tx0 = 0, ty0 = 0;
      on(els.canvas, 'touchstart', (e) => { const t0 = e.changedTouches[0]; tx0 = t0.clientX; ty0 = t0.clientY; }, { passive: true });
      on(els.canvas, 'touchend', (e) => {
        const t0 = e.changedTouches[0];
        const dx = t0.clientX - tx0, dy = t0.clientY - ty0;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 'right' : 'left');
        else setDir(dy > 0 ? 'down' : 'up');
      }, { passive: true });
    }

    /* ─── INPUT ───────────────────────────────────────────────────── */
    function setDir(name) {
      const v = VEC[name];
      if (userPaused || !v || !sess) return;
      if (snake && snake.length > 1 && v.x === -dir.x && v.y === -dir.y) return;
      if (pendingDir !== v) haptic([15]);
      pendingDir = v;
    }

    /* ─── ROUNDS ──────────────────────────────────────────────────── */
    function playRound(idx) {
      roundIdx = idx;
      const round = rounds[idx];
      if (!round) { finishAll(); return; }
      // Fresh background per round — keeps the board from looking
      // identical for the whole session.
      bgCanvas = window.KAT_Worlds.board(cfg.cols * cfg.cell, cfg.rows * cfg.cell, cfg.cell, cfg.cols, cfg.rows, idx);
      const place=window.KAT_Worlds.location(idx,lang);
      els.roundLbl.textContent = `${window.KAT_Worlds.expeditionText(lang,4)} ${idx+1}/${rounds.length} · ${place.icon} ${place.name}`;
      currentRound=round;snake=null;prevSnake=null;sess=null;
      els.canvas.closest('.snake-canvas-wrap').style.background=place.shade;
      renderProgress(round, 0);
      showIntro(round, () => runRound(round));
    }

    function renderProgress(round, n) {
      const label = round.unit === 'letter' ? t(lang, 'spell') : t(lang, 'build');
      const chunks = round.targets.map((tok, i) => i < n ? tok : '·'.repeat(Math.max(1, Math.min(tok.length, 3))));
      els.progress.innerHTML = `<span class="snake-progress-label">${label}:</span> ` +
        chunks.map((c, i) => `<span class="snake-chip ${i < n ? 'done' : ''}">${c}</span>`).join(' ');
    }

    function showIntro(round, cb) {
      els.overlay.classList.remove('hidden');
      els.overlay.innerHTML = `
        <div class="snake-overlay-card" style="backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);">
          <canvas class="gw-level-preview" aria-hidden="true"></canvas>
          <p class="snake-overlay-kicker">${window.KAT_Worlds.location(roundIdx,lang).name}</p>
          <p class="snake-overlay-target">${round.targets.join(round.unit === 'letter' ? ' ' : '  ')}</p>
          <p class="gw-intro-hint">${window.KAT_Worlds.tip(lang,'snake')}</p>
          <button class="btn-primary" id="sk-start-btn">${t(lang, 'start')}</button>
        </div>`;
      window.KAT_Worlds.locationPreview(els.overlay.querySelector('.gw-level-preview'),roundIdx);
      els.overlay.querySelector('#sk-start-btn').addEventListener('click', () => {
        if (!alive) return;
        els.overlay.classList.add('hidden'); cb();
      }, { once: true });
    }

    function emptyCells(occ) {
      const cells = [];
      for (let x = 0; x < cfg.cols; x++)
        for (let y = 0; y < cfg.rows; y++)
          if (!occ.has(x + ',' + y)) cells.push({ x, y });
      return cells;
    }
    function freeCell(occ) {
      const cells = emptyCells(occ);
      return cells.length ? cells[Math.floor(Math.random() * cells.length)] : { x: 0, y: 0 };
    }

    function spawnFood(round) {
      const occ = new Set(snake.map(s => s.x + ',' + s.y));
      target = { ...freeCell(occ), text: round.targets[sess.collected] };
      occ.add(target.x + ',' + target.y);
      const pool = round.decoys || [];
      decoyList = [];
      const n = Math.min(cfg.decoys, pool.length);
      const used = new Set();
      while (decoyList.length < n && used.size < pool.length) {
        const w = pool[Math.floor(Math.random() * pool.length)];
        if (used.has(w)) continue; used.add(w);
        const c = freeCell(occ); decoyList.push({ ...c, text: w }); occ.add(c.x + ',' + c.y);
      }
    }

    function runRound(round) {
      currentRound = round;
      dir = { x: 1, y: 0 }; pendingDir = dir;
      const cx = Math.floor(cfg.cols / 2), cy = Math.floor(cfg.rows / 2);
      snake = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
      prevSnake = snake.map(s => ({ ...s }));
      lastMoveTs = Date.now();
      streak = 0; particles = []; floats = [];
      sess = { collected: 0, misses: 0, speed: Math.max(cfg.speed * 0.55, cfg.speed - roundIdx * 14) };
      spawnFood(round);
      loop(round);
    }

    /* ─── GAME LOOP ───────────────────────────────────────────────── */
    function loop(round) {
      clearTimeout(tick);
      if (!alive) return;
      if (userPaused || document.hidden) { tick = setTimeout(() => loop(round), 100); return; }

      const snapPrev = snake.map(s => ({ ...s }));
      dir = pendingDir;
      const hx = snake[0].x + dir.x, hy = snake[0].y + dir.y;
      let nx = hx, ny = hy;

      if (cfg.wrap) {
        nx = (hx + cfg.cols) % cfg.cols;
        ny = (hy + cfg.rows) % cfg.rows;
      } else if (hx < 0 || hx >= cfg.cols || hy < 0 || hy >= cfg.rows) {
        doFail(round); return;
      }
      if (!cfg.wrap && snake.some((s, i) => i > 0 && s.x === nx && s.y === ny)) {
        doFail(round); return;
      }

      snake.unshift({ x: nx, y: ny });
      lastMoveTs = Date.now();
      prevSnake = [snapPrev[0], ...snapPrev];

      let ate = false;
      if (nx === target.x && ny === target.y) {
        ate = true;
        sess.collected++; streak++;
        hitStopEnd = Date.now() + 45;
        eatingEnd  = Date.now() + 160;
        sndPop(); haptic([50]);
        spawnBurst(particles, nx * cfg.cell + cfg.cell / 2, ny * cfg.cell + cfg.cell / 2, '#00ff88');
        if (streak === 2) spawnFloat(floats, nx * cfg.cell + cfg.cell / 2, ny * cfg.cell, t(lang, 'combo2'), '#ffd700');
        else if (streak === 3) { spawnFloat(floats, nx * cfg.cell + cfg.cell / 2, ny * cfg.cell, t(lang, 'combo3'), '#ff9500'); sndStreak(); }
        else if (streak >= 5 && streak % 5 === 0) { spawnFloat(floats, nx * cfg.cell + cfg.cell / 2, ny * cfg.cell, t(lang, 'combo5'), '#22d3ee'); sndStreak(); }
        onProgress(round);
      } else {
        const di = decoyList.findIndex(d => d.x === nx && d.y === ny);
        if (di >= 0) {
          sess.misses++; streak = 0;
          els.miss.textContent = sess.misses;
          sndError(); haptic([50, 30, 50]);
          flashEnd = Date.now() + 220;
          spawnBurst(particles, nx * cfg.cell + cfg.cell / 2, ny * cfg.cell + cfg.cell / 2, '#f87171', 12);
          decoyList.splice(di, 1);
          if (snake.length > 3) snake.pop();
        }
      }

      if (!ate) { snake.pop(); prevSnake.pop(); }
      if (sess.collected >= round.targets.length) { roundComplete(round); return; }

      const speedMult = Math.max(0.78, 1 - streak * 0.022);
      tick = setTimeout(() => loop(round), sess.speed * speedMult / playPace);
    }

    function onProgress(round) {
      renderProgress(round, sess.collected);
      if (sess.collected < round.targets.length) spawnFood(round);
    }

    function doFail(round) {
      sndError(); haptic([100, 50, 100]); streak = 0;
      flashEnd = Date.now() + 320;
      (snake || []).forEach((seg, i) => {
        if (i % 2 === 0) spawnBurst(particles, seg.x * cfg.cell + cfg.cell / 2, seg.y * cfg.cell + cfg.cell / 2, '#f87171', 6);
      });
      const cx = Math.floor(cfg.cols / 2), cy = Math.floor(cfg.rows / 2);
      snake = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
      prevSnake = snake.map(s => ({ ...s }));
      dir = { x: 1, y: 0 }; pendingDir = dir;
      lastMoveTs = Date.now();
      spawnFood(round);
      tick = setTimeout(() => loop(round), sess.speed / playPace);
    }

    function roundComplete(round) {
      clearTimeout(tick); streak = 0;
      sndWin(); haptic([50, 30, 100]);
      els.score.textContent = roundIdx + 1;
      if (opts.onRoundComplete) opts.onRoundComplete(roundIdx, rounds.length, sess.misses);
      const wordDisplay = round.unit === 'letter' ? round.targets.join('') : round.targets.join(' ');
      els.overlay.classList.remove('hidden');
      els.overlay.innerHTML = `
        <div class="snake-overlay-card" style="backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);">
          <p class="snake-word-reveal snake-word-reveal-${round.unit}">${wordDisplay}</p>
          <p class="snake-overlay-icon">${round.icon || '💡'}</p>
          <p class="snake-overlay-fact">${round.fact || ''}</p>
          ${roundIdx+1<rounds.length?`<p class="gw-next-place">${window.KAT_Worlds.expeditionText(lang,13)}: ${window.KAT_Worlds.location(roundIdx+1,lang).icon} ${window.KAT_Worlds.location(roundIdx+1,lang).name}</p>`:''}
          <button class="btn-primary" id="sk-cont-btn">${t(lang, 'cont')}</button>
        </div>`;
      els.overlay.querySelector('#sk-cont-btn').addEventListener('click', () => {
        if (!alive) return;
        els.overlay.classList.add('hidden'); playRound(roundIdx + 1);
      }, { once: true });

      // The youngest players can't read yet: a "Read to me" button reads the
      // word + fact aloud. Only on a tap (docs/VISUAL-SPEC.md §8), never by itself.
      if ((age === 'tiny' || age === 'child') && window.speakText && window.speechSynthesis) {
        const read = document.createElement('button');
        read.type = 'button';
        read.className = 'btn-read-aloud';
        read.textContent = '🔊 ' + (window.LANG_DATA?.ui?.ui_read_aloud || 'Read to me');
        read.addEventListener('click', () => window.speakText(`${wordDisplay}. ${round.fact || ''}`, read));
        const card = els.overlay.querySelector('.snake-overlay-card');
        card.insertBefore(read, card.querySelector('.btn-primary'));
      }
    }

    function finishAll() { teardown(); if (opts.onAllDone) opts.onAllDone(); }

    /* ─── RENDER ──────────────────────────────────────────────────── */
    function draw() {
      if (!els.ctx) return;
      const ctx  = els.ctx;
      const cell = cfg.cell;
      const W    = els.width, H = els.height;
      const now  = userPaused ? lastMoveTs : Date.now();
      const isDead   = now < flashEnd;
      const isEating = now < eatingEnd;

      // Background (pre-rendered circuit board)
      ctx.drawImage(bgCanvas, 0, 0, W, H);

      // Red flash overlay on error/death
      if (isDead && !window.KAT_Worlds.reducedMotion()) {
        const flashAlpha = 0.08 + 0.10 * Math.sin(now * 0.04);
        ctx.fillStyle = `rgba(248,113,113,${flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
      }

      if (!snake || !prevSnake) {
        tickParticles(particles); drawParticles(ctx, particles);
        tickFloats(floats); drawFloats(ctx, floats, cell);

        return;
      }

      // Interpolation
      const isHitStop = now < hitStopEnd;
      const lerpT = (userPaused || isHitStop) ? 1 : Math.min(1, (now - lastMoveTs) / (sess.speed / playPace));

      // Compute interpolated center positions for each segment
      const iCenters = snake.map((cur, i) => {
        const prev = prevSnake[i] || cur;
        let fx = prev.x, fy = prev.y;
        if (cfg.wrap) {
          if (cur.x - fx >  cfg.cols / 2) fx += cfg.cols;
          if (fx - cur.x >  cfg.cols / 2) fx -= cfg.cols;
          if (cur.y - fy >  cfg.rows / 2) fy += cfg.rows;
          if (fy - cur.y >  cfg.rows / 2) fy -= cfg.rows;
        }
        return {
          x: lerp(fx, cur.x, lerpT) * cell,
          y: lerp(fy, cur.y, lerpT) * cell,
          cx: ((lerp(fx, cur.x, lerpT) * cell + cell / 2) % W + W) % W,
          cy: ((lerp(fy, cur.y, lerpT) * cell + cell / 2) % H + H) % H,
        };
      });

      const art=window.KAT_Worlds;
      art.serpent(ctx,iCenters,cell,dir,{hurt:isDead,eating:isEating});

      // Tokens
      const unit = (currentRound && currentRound.unit) || 'letter';
      const sizing = unit === 'phrase' ? { maxW: cell * 4.6, baseMult: 0.38, minFont: 7 }
                   : unit === 'word'   ? { maxW: cell * 3.2, baseMult: 0.42, minFont: 8 }
                   :                     { maxW: cell * 2.2, baseMult: 0.50, minFont: 10 };

      function drawPickup(tok, good) {
        const x=tok.x*cell+cell/2, y=tok.y*cell+cell/2;
        if(good) {
          art.glow(ctx,x,y,cell*.92,cell*.92,'#ffcf36',.8);
          ctx.strokeStyle='#b8ffe5'; ctx.lineWidth=2;
          ctx.beginPath();ctx.ellipse(x,y,cell*.44,cell*.44,0,0,Math.PI*2);ctx.stroke();
        }
        const width=Math.min(sizing.maxW,W-4);
        // Only shift long labels at the edge. Keep a marker in the actual cell.
        const labelWidth=Math.min(width,Math.max(cell*.7,Array.from(tok.text).length*cell*.32+14));
        const cx=Math.max(labelWidth/2+2,Math.min(W-labelWidth/2-2,x));
        art.token(ctx,cx,y,tok.text,good?'letter':'fake',cell*.35,labelWidth);
        if(Math.abs(cx-x)>2)art.oval(ctx,x,y+cell*.31,cell*.08,cell*.06,good?'#fff875':'#ff7955');
      }
      if(target) drawPickup(target,true);
      (decoyList||[]).forEach(d=>drawPickup(d,false));
      if(!userPaused && !art.reducedMotion()) {
        tickParticles(particles); drawParticles(ctx,particles);
        tickFloats(floats); drawFloats(ctx,floats,cell);
      }

    }

  } // end KatSnake

  function startLevelSelect(container,opts){
    const lang=opts.lang||'en',age=AGE_CFG[opts.age]?opts.age:'child',rounds=opts.rounds||[];
    if(!rounds.length){opts.onAllDone?.();return;}
    const art=window.KAT_Worlds,key=lang+':'+age;
    const saved=window.KAT_Store?.readJSON('kat_snake_levels',{});
    const progress=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
    const completed=new Set((Array.isArray(progress[key])?progress[key]:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<rounds.length));
    function render(){
      container.__katSnakeTeardown?.();container.__katSnakeTeardown=null;
      container.classList.add('game-worlds');
      container.innerHTML=`<button class="pf-icon-btn" id="sk-back-games">← ${t(lang,'exit')}</button><h2 class="gw-picker-title">${art.expeditionText(lang,5)}</h2><p class="snake-hint">${completed.size} / ${rounds.length} · ${t(lang,'done')}</p><div class="gw-level-grid" id="sk-levels"></div>`;
      container.querySelector('#sk-back-games').addEventListener('click',()=>opts.onExit?.());
      const grid=container.querySelector('#sk-levels');
      rounds.forEach((round,i)=>{
        const unlocked=i===0||completed.has(i-1),place=art.location(i,lang),card=document.createElement('button');
        card.className='gw-level-card';card.type='button';card.disabled=!unlocked;
        const preview=document.createElement('canvas');preview.className='gw-level-preview';preview.setAttribute('aria-hidden','true');card.append(preview);art.locationPreview(preview,i);
        const label=document.createElement('strong');label.textContent=`${completed.has(i)?'✓ ':''}${art.expeditionText(lang,4)} ${i+1} · ${place.name}`;card.append(label);
        const info=document.createElement('span');info.textContent=unlocked?round.targets.join(round.unit==='letter'?'':' '):'🔒 '+art.expeditionText(lang,11);card.append(info);
        card.addEventListener('click',()=>new KatSnake(container,{...opts,startIndex:i,onExit:render,onRoundComplete(idx,total,misses){
          completed.add(idx);progress[key]=[...completed];window.KAT_Store?.writeJSON('kat_snake_levels',progress);opts.onRoundComplete?.(idx,total,misses);
        }}));
        grid.append(card);
      });
    }
    render();
  }
  window.KAT_Snake = { start:startLevelSelect };

})();
