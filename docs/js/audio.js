/* Steady audio: 12 original study-music tracks synthesized live with Web Audio, plus UI sounds.
   Nothing is sampled or downloaded, so there is no copyright to clear and it works offline. */
(function () {
  'use strict';
  var KEY = 'steady.audio';
  var S = { on: false, track: 'court', vol: 0.5, sfx: true };
  try { var raw = localStorage.getItem(KEY); if (raw) { var p = JSON.parse(raw); for (var k in S) if (p && p[k] != null) S[k] = p[k]; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
  function degNote(scale, d) { var sc = SCALES[scale], n = sc.length; return sc[((d % n) + n) % n] + 12 * Math.floor(d / n); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* arp patterns index into chord tones [root, 3rd, 5th, octave, 9th, 11th, 2 octaves]; -1 is a rest */
  var P = {
    updown: [0, 1, 2, 3, 2, 1, 2, 1], roll: [0, 2, 1, 3, 2, 1, 3, 2], sparse: [0, -1, 2, -1, 1, -1, 3, -1],
    dream: [0, -1, -1, 2, -1, 3, -1, -1], slow: [0, -1, -1, -1, 2, -1, -1, -1], march: [0, 2, 3, 2, 0, 2, 3, 2],
    waltz: [0, -1, 2, 1, 2, 1], bells: [3, -1, 4, -1, 5, -1, 4, -1], none: []
  };

  var TRACKS = [
    { id: 'court', name: 'Royal Court', emoji: '🏰', desc: 'Harp and flute in a stately hall', root: 50, scale: 'major', bpm: 76, steps: 8, barsPer: 1, prog: [0, 4, 5, 3, 0, 4, 3, 4], arp: P.updown, arpVol: 0.09, arpOct: 1, pad: 0.05, bass: 0.1, bell: 0.05, lead: 0.5, rev: 0.55 },
    { id: 'throne', name: 'Throne Room', emoji: '👑', desc: 'Slow, deep and grand', root: 50, scale: 'minor', bpm: 58, steps: 8, barsPer: 2, prog: [0, 5, 3, 4], arp: P.slow, arpVol: 0.08, arpOct: 1, pad: 0.09, bass: 0.14, bell: 0.06, lead: 0.3, rev: 0.7 },
    { id: 'moon', name: 'Moonlit Garden', emoji: '🌙', desc: 'Night harp with soft bells', root: 57, scale: 'minor', bpm: 60, steps: 8, barsPer: 1, prog: [0, 5, 2, 6], arp: P.dream, arpVol: 0.09, arpOct: 1, pad: 0.05, bass: 0.07, bell: 0.1, lead: 0.2, rev: 0.7 },
    { id: 'library', name: 'Quiet Library', emoji: '📚', desc: 'Gentle notes with soft rain', root: 48, scale: 'major', bpm: 56, steps: 8, barsPer: 1, prog: [0, 5, 3, 4], arp: P.sparse, arpVol: 0.07, arpOct: 1, pad: 0.03, bass: 0.05, bell: 0.02, lead: 0, rev: 0.4, rain: 0.06 },
    { id: 'rain', name: 'Castle Rain', emoji: '🌧️', desc: 'Rain on stone, slow bells', root: 52, scale: 'minor', bpm: 54, steps: 8, barsPer: 2, prog: [0, 5, 6, 3], arp: P.dream, arpVol: 0.05, arpOct: 1, pad: 0.07, bass: 0.08, bell: 0.08, lead: 0, rev: 0.7, rain: 0.1 },
    { id: 'morning', name: 'Morning Courtyard', emoji: '☀️', desc: 'Bright and light for starting work', root: 55, scale: 'major', bpm: 92, steps: 8, barsPer: 1, prog: [0, 3, 4, 0, 5, 3, 4, 4], arp: P.roll, arpVol: 0.09, arpOct: 1, pad: 0.04, bass: 0.08, bell: 0.04, lead: 0.6, rev: 0.45 },
    { id: 'crystal', name: 'Crystal Hall', emoji: '💎', desc: 'Shimmering bells and glass pads', root: 53, scale: 'lydian', bpm: 66, steps: 8, barsPer: 1, prog: [0, 1, 0, 4], arp: P.bells, arpVol: 0.07, arpOct: 1, pad: 0.05, bass: 0.05, bell: 0.22, lead: 0, rev: 0.8 },
    { id: 'deep', name: 'Deep Focus', emoji: '🎯', desc: 'Minimal drone and a slow pulse', root: 48, scale: 'minor', bpm: 50, steps: 8, barsPer: 2, prog: [0, 0, 5, 4], arp: P.slow, arpVol: 0.04, arpOct: 0, pad: 0.08, bass: 0.12, bell: 0.02, lead: 0, pulse: 0.05, rev: 0.5 },
    { id: 'waltz', name: "Minstrel's Waltz", emoji: '🎻', desc: 'A gentle three-beat lute dance', root: 57, scale: 'minor', bpm: 112, steps: 6, barsPer: 1, prog: [0, 3, 4, 0, 5, 3, 4, 0], arp: P.waltz, arpVol: 0.1, arpOct: 1, pad: 0.03, bass: 0.09, bell: 0.03, lead: 0.5, rev: 0.45 },
    { id: 'march', name: 'Royal March', emoji: '🎺', desc: 'Steady and confident, softly', root: 48, scale: 'major', bpm: 100, steps: 8, barsPer: 1, prog: [0, 3, 4, 0], arp: P.march, arpVol: 0.08, arpOct: 1, pad: 0.06, bass: 0.1, bell: 0.03, lead: 0.4, pulse: 0.11, rev: 0.45 },
    { id: 'star', name: 'Starlit Dream', emoji: '✨', desc: 'Floating pads under the night wind', root: 58, scale: 'lydian', bpm: 52, steps: 8, barsPer: 2, prog: [0, 4, 1, 4], arp: P.none, arpVol: 0, arpOct: 1, pad: 0.09, bass: 0.06, bell: 0.18, lead: 0.25, rev: 0.85, wind: 0.05 },
    { id: 'village', name: 'Pixel Village', emoji: '🕹️', desc: '8-bit town theme, cheerful', chip: 1, root: 55, scale: 'major', bpm: 108, steps: 8, barsPer: 1, prog: [0, 4, 5, 3, 0, 3, 4, 0], arp: P.roll, arpVol: 0.06, arpOct: 1, pad: 0, bass: 0.12, bell: 0, lead: 0.7, hat: 0.03, rev: 0.15 },
    { id: 'cavern', name: 'Cavern Chiptune', emoji: '🕳️', desc: 'Mysterious cave, soft square waves', chip: 1, root: 52, scale: 'minor', bpm: 84, steps: 8, barsPer: 1, prog: [0, 5, 3, 4], arp: P.dream, arpVol: 0.07, arpOct: 1, pad: 0, bass: 0.12, bell: 0, lead: 0.5, hat: 0.02, rev: 0.4 },
    { id: 'snow', name: 'Snowy Path', emoji: '❄️', desc: 'Calm retro walk through snow', chip: 1, root: 57, scale: 'dorian', bpm: 92, steps: 8, barsPer: 1, prog: [0, 3, 0, 6], arp: P.updown, arpVol: 0.055, arpOct: 1, pad: 0, bass: 0.1, bell: 0, lead: 0.6, hat: 0.025, rev: 0.3 },
    { id: 'quest', name: 'Quest Menu', emoji: '📜', desc: 'Relaxed 8-bit pause screen', chip: 1, root: 50, scale: 'major', bpm: 72, steps: 8, barsPer: 1, prog: [0, 5, 3, 4], arp: P.sparse, arpVol: 0.06, arpOct: 1, pad: 0, bass: 0.1, bell: 0, lead: 0.4, rev: 0.35 },
    { id: 'arcade', name: 'Arcade Focus', emoji: '👾', desc: 'Steady retro pulse for deep work', chip: 1, root: 48, scale: 'minor', bpm: 120, steps: 8, barsPer: 2, prog: [0, 5, 3, 4], arp: P.march, arpVol: 0.05, arpOct: 1, pad: 0, bass: 0.11, bell: 0, lead: 0.3, hat: 0.03, pulse: 0.07, rev: 0.2 },
    { id: 'neon', name: 'Neon Drop', emoji: '🎧', desc: 'Dance beat, bright synth lead', cat: 'dance', dance: 1, root: 57, scale: 'minor', bpm: 128, steps: 8, barsPer: 1, prog: [0, 5, 2, 6], arp: P.roll, arpVol: 0.05, arpOct: 1, pad: 0.05, bass: 0.16, bell: 0, lead: 0, rev: 0.3 },
    { id: 'drive', name: 'Night Drive', emoji: '🚗', desc: 'Four-on-the-floor, driving bass', cat: 'dance', dance: 1, root: 53, scale: 'minor', bpm: 122, steps: 8, barsPer: 2, prog: [0, 3, 5, 4], arp: P.updown, arpVol: 0.045, arpOct: 1, pad: 0.06, bass: 0.17, bell: 0.02, lead: 0, rev: 0.35 },
    { id: 'rush', name: 'Sky Rush', emoji: '🚀', desc: 'Upbeat festival-style groove', cat: 'dance', dance: 1, root: 55, scale: 'major', bpm: 130, steps: 8, barsPer: 1, prog: [0, 4, 5, 3], arp: P.roll, arpVol: 0.05, arpOct: 1, pad: 0.06, bass: 0.15, bell: 0.03, lead: 0, rev: 0.3 },
    { id: 'dawn', name: 'Peaceful Dawn', emoji: '🌅', desc: 'Warm pads, very slow and calm', cat: 'calm', root: 53, scale: 'major', bpm: 46, steps: 8, barsPer: 2, prog: [0, 3, 4, 0], arp: P.none, arpVol: 0, arpOct: 1, pad: 0.1, bass: 0.07, bell: 0.07, lead: 0.2, rev: 0.85 },
    { id: 'forest', name: 'Forest Calm', emoji: '🌲', desc: 'Soft plucks with a light breeze', cat: 'calm', root: 52, scale: 'dorian', bpm: 58, steps: 8, barsPer: 1, prog: [0, 3, 6, 3], arp: P.sparse, arpVol: 0.07, arpOct: 1, pad: 0.04, bass: 0.05, bell: 0.04, lead: 0, rev: 0.6, wind: 0.04 },
    { id: 'piano', name: 'Gentle Piano', emoji: '🎹', desc: 'Soft solo piano, unhurried', cat: 'musician', piano: 1, root: 48, scale: 'major', bpm: 60, steps: 8, barsPer: 1, prog: [0, 4, 5, 2, 3, 0, 3, 4], arp: P.roll, arpVol: 0.1, arpOct: 1, pad: 0, bass: 0.1, bell: 0, lead: 0, rev: 0.6 },
    { id: 'nocturne', name: 'Night Nocturne', emoji: '🎼', desc: 'Minor-key piano for late study', cat: 'musician', piano: 1, root: 45, scale: 'minor', bpm: 54, steps: 6, barsPer: 1, prog: [0, 5, 3, 4, 0, 2, 3, 4], arp: P.waltz, arpVol: 0.11, arpOct: 1, pad: 0, bass: 0.1, bell: 0, lead: 0, rev: 0.65 },
    { id: 'musicbox', name: 'Music Box', emoji: '🪅', desc: 'Delicate bells, lullaby feel', cat: 'musician', root: 60, scale: 'major', bpm: 70, steps: 8, barsPer: 1, prog: [0, 4, 5, 3], arp: P.bells, arpVol: 0, arpOct: 1, pad: 0, bass: 0, bell: 0.35, lead: 0, rev: 0.7 },
    { id: 'storm', name: 'Rain & Thunder', emoji: '⛈️', desc: 'Heavy rain, rolling thunder', cat: 'nature', root: 48, scale: 'minor', bpm: 50, steps: 8, barsPer: 2, prog: [0], arp: P.none, arpVol: 0, arpOct: 1, pad: 0, bass: 0, bell: 0, lead: 0, rev: 0.7, rain: 0.2, wind: 0.05, thunder: 0.03 },
    { id: 'drizzle', name: 'Soft Rain', emoji: '🌦️', desc: 'Light steady rain on a roof', cat: 'nature', root: 48, scale: 'minor', bpm: 50, steps: 8, barsPer: 2, prog: [0], arp: P.none, arpVol: 0, arpOct: 1, pad: 0, bass: 0, bell: 0, lead: 0, rev: 0.4, rain: 0.1 },
    { id: 'gamma', name: 'Gamma 40 Hz', emoji: '🧠', desc: 'Binaural 40 Hz tone, use headphones', cat: 'focus', gamma: 200, root: 48, scale: 'minor', bpm: 50, steps: 8, barsPer: 2, prog: [0, 5], arp: P.none, arpVol: 0, arpOct: 1, pad: 0.04, bass: 0, bell: 0, lead: 0, rev: 0.6 },
    { id: 'sizzle', name: 'Gamma Sizzle', emoji: '⚡', desc: '40 Hz pulse with crackly static', cat: 'focus', gamma: 220, crackle: 0.5, root: 48, scale: 'minor', bpm: 50, steps: 8, barsPer: 2, prog: [0], arp: P.none, arpVol: 0, arpOct: 1, pad: 0, bass: 0, bell: 0, lead: 0, rev: 0.2, rain: 0.03 },
    { id: 'lake', name: 'Tranquil Lake', emoji: '🌊', desc: 'Flute and harp by still water', root: 50, scale: 'dorian', bpm: 62, steps: 8, barsPer: 1, prog: [0, 3, 0, 6], arp: P.updown, arpVol: 0.08, arpOct: 1, pad: 0.05, bass: 0.07, bell: 0.04, lead: 0.55, rev: 0.7, wind: 0.04 }
  ];
  function trackById(id) { for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].id === id) return TRACKS[i]; return TRACKS[0]; }
  if (!trackById(S.track) || trackById(S.track).id !== S.track) S.track = TRACKS[0].id;

  /* ---------- engine ---------- */
  var ctx = null, master, comp, conv, analyser, sfxOut, noiseBuf;
  var tb = null, cur = null, timer = null, playing = false, nextT = 0, step = 0, notes = 0, suspendedByHide = false, sleepT = null;
  var listeners = [];

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var LITE = document.documentElement.classList.contains('lite');
    try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
    ctx.__lite = LITE;
    master = ctx.createGain(); master.gain.value = 0;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.25;
    comp.connect(master); master.connect(ctx.destination);
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; master.connect(analyser);
    conv = ctx.createConvolver(); conv.buffer = impulse(LITE ? 1.6 : 2.8); conv.connect(comp);
    sfxOut = ctx.createGain(); sfxOut.gain.value = 0.9; sfxOut.connect(ctx.destination);
    var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = (w * 0.6 + last * 6) * 0.5; }
    noiseBuf = b;
    return ctx;
  }
  function impulse(sec) {
    var len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return buf;
  }
  function setMaster() { if (!ctx) return; master.gain.setTargetAtTime(playing ? S.vol * 3.2 : 0, ctx.currentTime, 0.25); }

  /* a per-track bus lets one track fade out cleanly while the next fades in */
  function makeBus(T) {
    var g = ctx.createGain(), send = ctx.createGain(), amb = [];
    g.gain.value = 0.0001; g.gain.setTargetAtTime(1, ctx.currentTime, 0.5);
    send.gain.value = T.rev; g.connect(comp); g.connect(send); send.connect(conv);
    if (T.rain) amb.push(noise(g, 'bandpass', 2600, 0.5, T.rain));
    if (T.wind) amb.push(noise(g, 'bandpass', 320, 0.8, T.wind, true));
    if (T.gamma) {
      var mg = ctx.createChannelMerger(2), bg = ctx.createGain(); bg.gain.value = 0.05; mg.connect(bg); bg.connect(g);
      [T.gamma, T.gamma + 40].forEach(function (f, ch) { var o = ctx.createOscillator(); o.frequency.value = f; o.connect(mg, 0, ch); o.start(); amb.push({ src: o, lfo: null }); });
      if (T.crackle) { var am = ctx.createOscillator(), ag = ctx.createGain(), tg = ctx.createGain(), to = ctx.createOscillator(), lv = ctx.createGain(); to.frequency.value = T.gamma; am.type = 'square'; am.frequency.value = 40; ag.gain.value = 0.5; tg.gain.value = 0.5; lv.gain.value = 0.05; am.connect(ag); ag.connect(tg.gain); to.connect(tg); tg.connect(lv); lv.connect(g); am.start(); to.start(); amb.push({ src: am, lfo: to }); }
    }
    return { g: g, send: send, amb: amb };
  }
  function noise(dest, type, f, q, vol, wobble) {
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    var g = ctx.createGain(); g.gain.value = vol; src.connect(fl); fl.connect(g); g.connect(dest); src.start();
    var lfo = null;
    if (wobble) { lfo = ctx.createOscillator(); lfo.frequency.value = 0.09; var d = ctx.createGain(); d.gain.value = vol * 0.8; lfo.connect(d); d.connect(g.gain); lfo.start(); }
    return { src: src, lfo: lfo };
  }
  function dropBus(b) {
    if (!b) return; b.g.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
    setTimeout(function () { try { b.amb.forEach(function (a) { a.src.stop(); if (a.lfo) a.lfo.stop(); }); b.g.disconnect(); b.send.disconnect(); } catch (e) {} }, 2500);
  }

  /* ---------- instruments ---------- */
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function pluck(f, t, d, v) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = cur.chip ? 'square' : 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = cur.chip ? 0 : 0.3;
    lp.type = 'lowpass'; lp.frequency.value = Math.min(7000, f * (cur.chip ? 4 : 6)); env(g, t, 0.008, v, cur.chip ? Math.min(d, 0.28) : d);
    if (cur.piano) { o.type = 'triangle'; g2.gain.value = 0.45; lp.frequency.value = Math.min(5000, f * 5); g.gain.cancelScheduledValues(t); env(g, t, 0.004, v * 1.3, 1.8); d = 1.8; }
    if (cur.dance) { o.type = 'sawtooth'; g2.gain.value = 0; lp.frequency.value = 3200; env(g, t, 0.004, v, 0.22); d = 0.25; }
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(tb.g); o.start(t); o2.start(t); o.stop(t + d + 0.1); o2.stop(t + d + 0.1);
  }
  function bell(f, t, v) {
    var g = ctx.createGain(); env(g, t, 0.01, v, 3.2); g.connect(tb.g);
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) { var o = ctx.createOscillator(); o.frequency.value = f * p[0]; var pg = ctx.createGain(); pg.gain.value = p[1]; o.connect(pg); pg.connect(g); o.start(t); o.stop(t + 3.4); });
  }
  function padNote(fs, t, d, v) {
    var lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 850;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v / Math.sqrt(fs.length), t + Math.min(1.4, d * 0.4)); g.gain.setValueAtTime(v / Math.sqrt(fs.length), t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.6);
    lp.connect(g); g.connect(tb.g);
    fs.forEach(function (f) { (ctx.__lite ? [0] : [-6, 6]).forEach(function (c) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + d + 0.7); }); });
  }
  function flute(f, t, d, v) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = cur.chip ? 'square' : 'sine'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = cur.chip ? 0 : 0.15;
    lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(tb.g); [o, o2, lfo].forEach(function (x) { x.start(t); x.stop(t + d + 0.05); });
  }
  function bass(f, t, d, v) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = cur.chip ? 'triangle' : 'sine'; o.frequency.value = f; env(g, t, 0.03, v, cur.chip ? Math.min(d, 0.45) : d); o.connect(g); g.connect(tb.g); o.start(t); o.stop(t + d + 0.1);
  }
  function hat(t, v) {
    var src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 6000; env(g, t, 0.002, v, 0.04);
    src.connect(hp); hp.connect(g); g.connect(tb.g); src.start(t, Math.random()); src.stop(t + 0.08);
  }
  function clap(t, v) {
    var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuf; bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.9; env(g, t, 0.003, v, 0.12);
    src.connect(bp); bp.connect(g); g.connect(tb.g); src.start(t, Math.random()); src.stop(t + 0.2);
  }
  function rumble(t) {
    var src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuf; lp.type = 'lowpass'; lp.frequency.value = 140;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
    src.connect(lp); lp.connect(g); g.connect(tb.g); src.loop = true; src.start(t); src.stop(t + 4.4);
  }
  function click(t, v) {
    var src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 3500; env(g, t, 0.001, v, 0.012);
    src.connect(hp); hp.connect(g); g.connect(tb.g); src.start(t, Math.random() * 1.5); src.stop(t + 0.03);
  }
  function thump(t, v) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18); env(g, t, 0.005, v, 0.22); o.connect(g); g.connect(tb.g); o.start(t); o.stop(t + 0.3);
  }

  /* ---------- scheduler ---------- */
  function sched(n, t) {
    var T = cur, sd = 60 / T.bpm / 2, spb = T.steps, bar = Math.floor(n / spb), sib = n % spb;
    var d = T.prog[Math.floor(bar / T.barsPer) % T.prog.length], first = (bar % T.barsPer === 0 && sib === 0), len = T.barsPer * spb * sd;
    function m(deg) { return T.root + degNote(T.scale, deg); }
    if (first) {
      if (T.pad) padNote([hz(m(d)), hz(m(d + 2)), hz(m(d + 4))], t, len, T.pad); if (T.bass) bass(hz(m(d) - 12), t, len * 0.9, T.bass); notes += 2;
    } else if (T.bass && sib === Math.floor(spb / 2) && T.steps === 8 && T.barsPer === 1 && T.bpm > 70) { bass(hz(m(d + 4) - 12), t, sd * 3, T.bass * 0.6); notes++; }
    if (T.pulse && (T.steps === 6 ? sib === 0 : sib % 2 === 0)) { thump(t, sib === 0 ? T.pulse : T.pulse * 0.6); notes++; }
    if (T.dance) {
      if (sib % 2 === 0) thump(t, 0.55); else { hat(t, 0.05); bass(hz(m(d) - 12), t, sd * 0.85, T.bass); }
      if (sib === 2 || sib === 6) clap(t, 0.07); notes += 2;
    }
    if (T.thunder && Math.random() < T.thunder) { rumble(t + Math.random() * sd); notes++; }
    if (T.crackle) for (var ci = 0; ci < 5; ci++) if (Math.random() < T.crackle) { click(t + Math.random() * sd, 0.12 + Math.random() * 0.15); notes++; }
    if (T.hat && sib % 2 === 1) { hat(t, T.hat); notes++; }
    if (T.chip && T.steps === 8 && sib % 2 === 0 && sib > 0) { bass(hz(m(d + (sib === 4 ? 4 : 0)) - 12), t, sd * 1.6, T.bass * 0.8); notes++; }
    var a = T.arp.length ? T.arp[sib % T.arp.length] : -1;
    if (a >= 0 && T.arpVol > 0 && Math.random() > 0.08) { var tones = [d, d + 2, d + 4, d + 7, d + 9, d + 11, d + 14]; pluck(hz(m(tones[a]) + 12 * T.arpOct), t + Math.random() * 0.012, sd * 5, T.arpVol * (sib === 0 ? 1.15 : 0.9)); notes++; }
    if (T.bell && Math.random() < T.bell) { var bd = [0, 2, 4, 7, 9][Math.floor(Math.random() * 5)]; bell(hz(m(d + bd) + 24), t + Math.random() * 0.02, 0.05); notes++; }
    if (T.lead && sib === 0 && bar % 2 === 1 && Math.random() < T.lead) {
      var deg = d + 7 + [0, 2, 4][Math.floor(Math.random() * 3)], cnt = 3 + Math.floor(Math.random() * 3), tt = t + sd;
      for (var i = 0; i < cnt; i++) { var nd = sd * (Math.random() < 0.5 ? 1.6 : 2.4); flute(hz(m(deg) + 12), tt, nd * 1.1, 0.07); notes++; tt += nd; deg += [-2, -1, 1, 2, 0][Math.floor(Math.random() * 5)]; if (deg < d + 4) deg = d + 4; if (deg > d + 11) deg = d + 11; }
    }
  }
  function pump() {
    if (!ctx || !playing || !cur) return;
    if (ctx.state !== 'running') { if (!document.hidden) ctx.resume(); return; }
    var sd = 60 / cur.bpm / 2;
    if (nextT < ctx.currentTime - 0.5) nextT = ctx.currentTime + 0.05;
    while (nextT < ctx.currentTime + 0.4) { sched(step, nextT); nextT += sd; step++; }
  }
  function startTrack() {
    var old = tb; cur = trackById(S.track); tb = makeBus(cur); dropBus(old);
    step = 0; nextT = ctx.currentTime + 0.1; if (!timer) timer = setInterval(pump, 90); pump();
  }

  /* ---------- public controls ---------- */
  function fire() { listeners = listeners.filter(function (f) { try { return f() !== false; } catch (e) { return false; } }); var b = document.getElementById('musicBtn'); if (b) { b.setAttribute('aria-pressed', playing ? 'true' : 'false'); b.setAttribute('aria-label', playing ? 'Pause music' : 'Play music'); b.classList.toggle('on', playing); } }
  function play() {
    if (!ensure()) return false;
    S.on = true; save(); playing = true;
    try { var sb = ctx.createBufferSource(); sb.buffer = ctx.createBuffer(1, 1, 22050); sb.connect(ctx.destination); sb.start(0); } catch (e) {}
    var r = ctx.resume(); if (r && r.then) r.then(function () { nextT = ctx.currentTime + 0.05; pump(); }).catch(function (e) { console.warn('audio resume failed', e); });
    startTrack(); setMaster(); fire(); return true;
  }
  function pause() {
    S.on = false; save(); playing = false; setMaster(); clearTimeout(sleepT); fire();
    setTimeout(function () { if (!playing && timer) { clearInterval(timer); timer = null; if (tb) { dropBus(tb); tb = null; } } }, 900);
  }
  function toggle() { if (playing) pause(); else play(); }
  function select(id) { S.track = trackById(id).id; save(); if (playing) startTrack(); else play(); fire(); }
  function next() { var i = TRACKS.indexOf(trackById(S.track)); select(TRACKS[(i + 1) % TRACKS.length].id); }
  function setVolume(v) { S.vol = Math.max(0, Math.min(1, v)); save(); setMaster(); }
  function setSfx(on) { S.sfx = !!on; save(); fire(); }
  function sleep(min) { clearTimeout(sleepT); if (min > 0) sleepT = setTimeout(pause, min * 60000); }

  /* ---------- UI sounds ---------- */
  function blip(f, t, d, v, type) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; env(g, t, 0.005, v, d); o.connect(g); g.connect(sfxOut); o.start(t); o.stop(t + d + 0.05); }
  function chime(f, t, v) { var g = ctx.createGain(); env(g, t, 0.006, v, 0.9); g.connect(sfxOut); [[1, 1], [2.76, 0.3]].forEach(function (p) { var o = ctx.createOscillator(); o.frequency.value = f * p[0]; var pg = ctx.createGain(); pg.gain.value = p[1]; o.connect(pg); pg.connect(g); o.start(t); o.stop(t + 1); }); }
  function sfx(name) {
    if (!S.sfx || !ensure()) return; if (ctx.state === 'suspended') ctx.resume(); var t = ctx.currentTime + 0.01;
    if (name === 'tap') blip(900, t, 0.05, 0.035, 'triangle');
    else if (name === 'flip') { blip(520, t, 0.05, 0.04, 'triangle'); blip(780, t + 0.05, 0.05, 0.03, 'triangle'); }
    else if (name === 'done') [784, 988, 1175, 1568].forEach(function (f, i) { chime(f, t + i * 0.07, 0.09); });
    else if (name === 'win') [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { chime(f, t + i * 0.1, 0.1); });
  }

  /* ---------- UI ---------- */
  function el(tag, props) {
    var e = document.createElement(tag);
    for (var k in (props || {})) { var v = props[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; if (Array.isArray(c)) c.forEach(function (x) { e.appendChild(x); }); else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  }
  function card() {
    var sec = el('section', { class: 'card musiccard' }), btns = {};
    var playBtn = el('button', { class: 'btn sm', onclick: toggle }), nextBtn = el('button', { class: 'btn sm alt', text: 'Next ⏭', onclick: next });
    var now = el('p', { class: 'small', style: 'margin:6px 0' });
    var cv = el('canvas', { class: 'eq', width: 64, height: 16, 'aria-hidden': 'true' });
    var grid = el('div', { class: 'trkgrid', role: 'group', 'aria-label': 'Choose a track' });
    var CATS = { chip: '🕹️ 8-bit retro RPG (original, Undertale-style)', dance: '🎧 Dance beats (NCS-style, original)', calm: '🌅 Peaceful & tranquil', musician: '🎹 Piano & musician', nature: '⛈️ Rain & storm sounds', focus: '🧠 Gamma 40 Hz & sizzle', royal: '🏰 Royal court' }, shown = {};
    TRACKS.forEach(function (T) { var c = T.cat || (T.chip ? 'chip' : 'royal'); T.__c = c; });
    ['royal', 'chip', 'dance', 'calm', 'musician', 'nature', 'focus'].forEach(function (c) { var list = TRACKS.filter(function (T) { return T.__c === c; }); if (!list.length) return; grid.appendChild(el('h4', { class: 'cat', text: CATS[c] })); list.forEach(function (T) { addBtn(T); }); });
    function addBtn(T) { btns[T.id] = el('button', { class: 'trk', onclick: function () { select(T.id); } }, el('span', { class: 'te', text: T.emoji, 'aria-hidden': 'true' }), el('span', null, el('b', { text: T.name }), el('small', { text: T.desc }))); grid.appendChild(btns[T.id]); }
    var vol = el('input', { type: 'range', min: 0, max: 100, 'aria-label': 'Music volume', oninput: function () { setVolume(this.value / 100); } });
    var sfxBox = el('input', { type: 'checkbox', id: 'sfxbox', onchange: function () { setSfx(this.checked); if (this.checked) sfx('done'); } });
    var sl = el('select', { 'aria-label': 'Sleep timer', onchange: function () { sleep(+this.value); } }, [[0, 'Sleep timer: off'], [15, 'Stop after 15 min'], [30, 'Stop after 30 min'], [60, 'Stop after 60 min']].map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
    function refresh() {
      if (!sec.isConnected) return false;
      var T = trackById(S.track); playBtn.textContent = playing ? '⏸ Pause' : '▶ Play';
      now.textContent = (playing ? 'Now playing: ' : 'Ready: ') + T.emoji + ' ' + T.name;
      for (var id in btns) btns[id].setAttribute('aria-pressed', id === S.track ? 'true' : 'false');
      vol.value = Math.round(S.vol * 100); sfxBox.checked = S.sfx;
    }
    sec.appendChild(el('h3', { text: '🎼 Music & sounds' }));
    sec.appendChild(el('p', { class: 'muted small', text: TRACKS.length + ' original tracks (royal, 8-bit, dance, piano, rain and gamma) played live inside the app. Nothing is copied from any game or artist, so there is no copyright, and it works offline. Gamma tones are a focus aid some people like; research on benefits is early, so treat it as optional. Use headphones for the binaural one.' }));
    sec.appendChild(el('div', { class: 'row', style: 'align-items:center;gap:8px;flex-wrap:wrap' }, playBtn, nextBtn, cv));
    sec.appendChild(now); sec.appendChild(grid);
    sec.appendChild(el('div', { class: 'musicrow' }, el('label', { for: undefined, text: '🔊' }), vol));
    sec.appendChild(el('div', { class: 'musicrow' }, sl, el('label', { class: 'chk' }, sfxBox, ' UI sounds')));
    sec.appendChild(el('details', { class: 'moremusic' }, el('summary', { text: 'More music (opens in your browser)' }),
      el('p', { class: 'small muted', text: 'These are other apps and sites, not part of Steady, and their own rules apply. You may need to sign in.' }),
      el('div', { class: 'row' },
        el('a', { class: 'btn sm alt', href: 'https://www.youtube.com/results?search_query=royal+court+study+music+no+copyright', target: '_blank', rel: 'noopener', text: 'YouTube: royal study music' }),
        el('a', { class: 'btn sm alt', href: 'https://www.youtube.com/audiolibrary', target: '_blank', rel: 'noopener', text: 'YouTube Audio Library' }),
        el('a', { class: 'btn sm alt', href: 'https://open.spotify.com/search/royal%20court%20study%20music', target: '_blank', rel: 'noopener', text: 'Spotify search' }))));
    listeners.push(refresh);
    var g = cv.getContext('2d'), freq = null;
    (function draw() {
      if (!sec.isConnected && sec.__seen) return; sec.__seen = sec.__seen || sec.isConnected;
      g.clearRect(0, 0, 64, 16);
      if (analyser && playing) { freq = freq || new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(freq); }
      for (var i = 0; i < 16; i++) { var v = (analyser && playing && freq) ? freq[2 + i * 3] / 255 : 0.08, h = Math.max(2, Math.round(v * 8) * 2); g.fillStyle = i % 4 === 0 ? '#E8C36A' : '#C9962B'; g.fillRect(i * 4, 16 - h, 3, h); }
      setTimeout(function () { requestAnimationFrame(draw); }, 80);
    })();
    refresh(); return sec;
  }

  /* ---------- wiring ---------- */
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) { if (ctx.state === 'running') { suspendedByHide = true; ctx.suspend(); } }
    else if (suspendedByHide) { suspendedByHide = false; ctx.resume(); }
  });
  /* browsers only allow sound after a tap, so a saved "music on" starts at the first tap */
  document.addEventListener('pointerdown', function first(e) {
    if (e.target.closest && e.target.closest('#musicBtn')) { document.removeEventListener('pointerdown', first, true); return; }
    document.removeEventListener('pointerdown', first, true); if (S.on && !playing) play();
  }, true);
  document.addEventListener('DOMContentLoaded', function () { var b = document.getElementById('musicBtn'); if (b) { b.addEventListener('click', function () { toggle(); sfx('tap'); }); fire(); } });
  if (document.readyState !== 'loading') { var b0 = document.getElementById('musicBtn'); if (b0 && !b0.__w) { b0.__w = 1; b0.addEventListener('click', function () { toggle(); }); fire(); } }

  window.SteadyAudio = {
    tracks: TRACKS, play: play, pause: pause, toggle: toggle, select: select, next: next, setVolume: setVolume, setSfx: setSfx, sfx: sfx, card: card, sleep: sleep,
    state: function () { return { on: S.on, playing: playing, track: S.track, vol: S.vol, sfx: S.sfx }; },
    debug: function () {
      var rms = 0, peak = 0; if (analyser) { var a = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(a); var s = 0; for (var i = 0; i < a.length; i++) { var x = (a[i] - 128) / 128; s += x * x; if (Math.abs(x) > peak) peak = Math.abs(x); } rms = Math.sqrt(s / a.length); }
      return { ctx: ctx ? ctx.state : 'none', time: ctx ? ctx.currentTime : 0, notes: notes, rms: rms, peak: peak, track: cur && cur.id };
    }
  };
})();
