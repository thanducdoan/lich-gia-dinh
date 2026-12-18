/* Đọc văn khấn bằng giọng nói tiếng Việt.
   - Trình duyệt / app Windows: Web Speech API (Edge có giọng HoaiMy, NamMinh tự nhiên khi có mạng).
   - App Android: giọng của máy qua AndroidBridge (Google TTS tiếng Việt).
   Đọc theo nhịp khấn: dòng "(3 lần)" đọc ba lần, câu xưng niệm đọc chậm, nghỉ giữa các đoạn. */
(function (global) {
  'use strict';
  const NATIVE = global.AndroidBridge && global.AndroidBridge.ttsSpeak ? global.AndroidBridge : null;
  const web = !NATIVE && 'speechSynthesis' in global ? global.speechSynthesis : null;

  // Nhịp đọc theo vùng miền: miền Bắc trang nghiêm, miền Trung chậm rãi, miền Nam nhanh và mềm hơn
  const VUNG = {
    bac: { rate: 0.82, pitch: 0.95, pause: 700 },
    trung: { rate: 0.78, pitch: 0.92, pause: 800 },
    nam: { rate: 0.9, pitch: 1.0, pause: 600 },
  };
  // Tốc độ: hệ số nhân với nhịp vùng miền (1 = bình thường). Giữ tên cũ để đọc cài đặt đã lưu.
  const TOC_DO = { cham: 0.75, vua: 1, nhanh: 1.25 };
  const tocDo = (v) => (TOC_DO[v] || (+v > 0 ? +v : 1));
  // Sắc thái giọng: đổi cao độ để có thêm giọng trầm ấm, trong sáng…
  const SAC_THAI = { tram: 0.8, am: 0.9, thuong: 1, sang: 1.12, cao: 1.25 };

  /** Tên dễ hiểu cho giọng: HoaiMy → "Hoài My (nữ)", vi-vn-x-vic-network → "Giọng Google 1" */
  const GG = {};
  function tenGiong(n) {
    if (/hoaimy/i.test(n)) return n.replace(/hoaimy/i, 'Hoài My') + ' – giọng nữ';
    if (/namminh/i.test(n)) return n.replace(/namminh/i, 'Nam Minh') + ' – giọng nam';
    if (/^an$/i.test(n.trim())) return 'An – giọng nữ';
    const m = /vi-vn-x-(\w+)-(local|network)/i.exec(n) || /vi-vn-language/i.exec(n);
    if (m) {
      const code = m[1] || 'mặc định';
      if (!GG[code]) GG[code] = Object.keys(GG).length + 1;
      return `Giọng Google ${GG[code]}${m[2] === 'network' ? ' (chất lượng cao, cần mạng)' : ''}`;
    }
    return n;
  }
  /** Danh sách giọng tiếng Việt: [{id, name, local}] */
  function voices() {
    if (NATIVE) {
      try { return Promise.resolve(JSON.parse(NATIVE.ttsVoices() || '[]').map((v) => ({ ...v, name: tenGiong(v.name || v.id) }))); } catch { return Promise.resolve([]); }
    }
    if (!web) return Promise.resolve([]);
    const pick = () => web.getVoices().filter((v) => /^vi/i.test(v.lang))
      .map((v) => ({ id: v.voiceURI, name: tenGiong(v.name.replace(/^Microsoft\s+/, '').replace(/\s*-\s*Vietnamese.*$/, '').replace(/\s*\(Vietnam\)/, '')), local: v.localService }));
    const now = pick();
    if (now.length || web.getVoices().length) return Promise.resolve(now);
    return new Promise((res) => {
      const t = setTimeout(() => res(pick()), 1500);
      web.addEventListener('voiceschanged', () => { clearTimeout(t); res(pick()); }, { once: true });
    });
  }
  /** Chọn giọng mặc định theo giới tính mong muốn (nữ/nam) */
  function defaultVoice(list, gioi) {
    if (!list.length) return '';
    const female = /hoaimy|my|an\b|nữ|female|vi-vn-x-vic|vi-vn-x-vif|vi-vn-language/i;
    const male = /namminh|minh|nam\b|male|vi-vn-x-vid|vi-vn-x-gft/i;
    const want = gioi === 'nam' ? male : female;
    const natural = list.filter((v) => /natural|online|network/i.test(v.name));
    return ((natural.find((v) => want.test(v.name)) || list.find((v) => want.test(v.name)) || natural[0] || list[0]).id);
  }

  /** Tách văn khấn thành các đoạn đọc: {line, text, rate, pause} */
  function segments(lines) {
    const out = [];
    lines.forEach((raw, i) => {
      let t = raw.replace(/…+|\.{3,}/g, ' ').replace(/\s+/g, ' ').trim();
      if (!t) { out.push({ line: i, text: '', pause: 1 }); return; }
      let times = 1;
      const m = /\((\d+)\s*lần\)\s*$/i.exec(t);
      if (m) { times = Math.min(+m[1], 5); t = t.slice(0, m.index).trim(); }
      const xung = /^(nam mô|con lạy|con kính lạy|cẩn cáo)/i.test(t);
      // Câu dài: tách theo dấu chấm để giọng đọc không bị cắt
      const parts = t.length > 180 ? t.split(/(?<=[.;:!?])\s+/) : [t];
      for (let k = 0; k < times; k++) parts.forEach((p) => out.push({ line: i, text: p, slow: xung, pause: xung ? 0.6 : 0.3 }));
    });
    return out;
  }

  let state = null; // { segs, idx, opts, paused, token }
  function speakSeg(s, o, done) {
    if (!s.text) { setTimeout(done, o.pause * (s.pause || 1)); return; }
    const rate = Math.max(0.3, Math.min(3, o.rate * (s.slow ? 0.85 : 1)));
    if (NATIVE) {
      const id = 'u' + Date.now() + Math.random().toString(36).slice(2, 6);
      pending[id] = () => setTimeout(done, o.pause * s.pause);
      NATIVE.ttsSpeak(id, s.text, rate, o.pitch, o.voice || '');
      return;
    }
    const u = new SpeechSynthesisUtterance(s.text);
    u.lang = 'vi-VN'; u.rate = rate; u.pitch = o.pitch;
    const v = web.getVoices().find((x) => x.voiceURI === o.voice);
    if (v) u.voice = v;
    u.onend = () => setTimeout(done, o.pause * s.pause);
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') setTimeout(done, 200); };
    web.speak(u);
  }
  const pending = {};
  // Android gọi lại khi đọc xong một đoạn
  global.__docKhanDone = (id) => { const f = pending[id]; delete pending[id]; if (f) f(); };

  function next(token) {
    if (!state || state.token !== token || state.paused) return;
    if (state.idx >= state.segs.length) { const o = state.opts; state = null; o.onLine && o.onLine(-1); o.onEnd && o.onEnd(); return; }
    const s = state.segs[state.idx];
    state.opts.onLine && state.opts.onLine(s.line);
    speakSeg(s, state.opts, () => { if (state && state.token === token && !state.paused) { state.idx++; next(token); } });
  }

  /** Bắt đầu đọc. opts: {vung, tocDo (0.5…2), sacThai, voice, onLine(i), onEnd(), fromLine} */
  function speak(lines, opts = {}) {
    stop(true);
    const base = VUNG[opts.vung] || VUNG.bac;
    const k = tocDo(opts.tocDo);
    const o = { ...opts, rate: base.rate * k, pitch: Math.max(0.5, Math.min(2, base.pitch * (SAC_THAI[opts.sacThai] || 1))), pause: base.pause / Math.max(0.6, Math.min(k, 1.6)) };
    const segs = segments(lines);
    const start = Math.max(0, segs.findIndex((s) => s.line >= (opts.fromLine || 0)));
    state = { segs, idx: start, opts: o, paused: false, token: Math.random() };
    next(state.token);
  }
  function pause() {
    if (!state || state.paused) return;
    state.paused = true;
    if (NATIVE) NATIVE.ttsStop(); else web.cancel();
  }
  function resume() {
    if (!state || !state.paused) return;
    state.paused = false; state.token = Math.random();
    next(state.token);
  }
  function stop(silent) {
    const o = state && state.opts;
    state = null;
    Object.keys(pending).forEach((k) => delete pending[k]);
    if (NATIVE) NATIVE.ttsStop(); else if (web) web.cancel();
    if (!silent && o) { o.onLine && o.onLine(-1); o.onEnd && o.onEnd(); }
  }
  const supported = () => !!(NATIVE || web);
  const status = () => (!state ? 'idle' : state.paused ? 'paused' : 'speaking');

  global.addEventListener('pagehide', () => stop(true));
  global.DocKhan = { TOC: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2], SAC_THAI: Object.keys(SAC_THAI), supported, voices, defaultVoice, speak, pause, resume, stop, status, native: !!NATIVE };
})(window);
