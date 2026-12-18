/* Lịch Gia Đình – giao diện */
(function () {
  'use strict';
  const L = window.Lunar, VK = window.VanKhan;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d, m, y) => `${y}-${pad(m)}-${pad(d)}`;
  const parseIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? [+m[3], +m[2], +m[1]] : null; };
  const todayArr = () => { const t = new Date(); return [t.getDate(), t.getMonth() + 1, t.getFullYear()]; };
  const addDays = ([d, m, y], n) => L.jdToDate(L.jdFromDate(d, m, y) + n);
  const lunarText = (l) => `${l.day}/${l.month}${l.leap ? ' (nhuận)' : ''}`;
  const lunarLong = (l) => `ngày ${l.day} tháng ${L.THANG_AM[l.month]}${l.leap ? ' nhuận' : ''}`;

  // ===== Lưu trữ =====
  // Địa chỉ web chính thức và nơi tải app
  const SITE_URL = 'https://thanducdoan.github.io/lich-gia-dinh/';
  const DL = 'https://github.com/thanducdoan/lich-gia-dinh/releases/latest/download/';
  const THEMES = { do: ['Đỏ son', '#9b1c1c', '#c2410c'], xanh: ['Xanh ngọc', '#0f766e', '#0891b2'], lam: ['Xanh lam', '#1d4ed8', '#4f46e5'], tim: ['Tím', '#6d28d9', '#c026d3'], hong: ['Hồng đào', '#be185d', '#e11d48'], vang: ['Vàng kim', '#a16207', '#c2410c'], toi: ['Nền tối', '#1e2129', '#e0524f'] };
  const DEF = { font: '1', contrast: false, theme: 'do', wTheme: 'do', ten: '', ho: '', namSinh: '', nam: true, diaChi: '', vung: 'bac', nhacTruoc: 3 };
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  let S = Object.assign({}, DEF, load('lgd.settings', {}));
  let G = load('lgd.gio', []);
  const saveS = () => { localStorage.setItem('lgd.settings', JSON.stringify(S)); applySettings(); syncSW(); };
  const saveG = () => { localStorage.setItem('lgd.gio', JSON.stringify(G)); syncSW(); };
  function applySettings() {
    document.documentElement.dataset.font = S.font;
    document.documentElement.dataset.contrast = S.contrast ? '1' : '0';
    document.documentElement.dataset.theme = S.theme || 'do';
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = (THEMES[S.theme] || THEMES.do)[1];
    const AB = window.AndroidBridge; if (AB && AB.setWidgetTheme) try { AB.setWidgetTheme(S.wTheme || 'do'); } catch { /* bản cũ */ }
  }
  applySettings();
  // Số phiên bản luôn hiện trên thanh trên cùng và cuối trang
  const VER = 'v' + (window.APP_VERSION || '');
  document.querySelectorAll('#app-ver, #app-ver2').forEach((e) => (e.textContent = VER));
  document.title = 'Lịch Gia Đình ' + VER;

  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }
  const dlg = $('#dlg');
  function openDlg(html, onMount) { $('#dlg-body').innerHTML = html; dlg.showModal(); onMount && onMount($('#dlg-body')); }
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

  // ===== Giỗ =====
  function nextGio(g, from = todayArr()) {
    const fromJd = L.jdFromDate(...from);
    const ly = L.solar2lunar(...from).year;
    for (const y of [ly - 1, ly, ly + 1]) {
      const r = L.lunar2solarSafe(+g.ngay, +g.thang, y, 0);
      if (r && L.jdFromDate(...r) >= fromJd) return { date: r, lunarYear: y, days: L.jdFromDate(...r) - fromJd };
    }
    return null;
  }
  function gioOnDate(d, m, y) {
    const l = L.solar2lunar(d, m, y);
    return G.filter((g) => { const r = L.lunar2solarSafe(+g.ngay, +g.thang, l.year, 0); return r && r[0] === d && r[1] === m && r[2] === y; });
  }

  // ===== Router =====
  function route() {
    const h = location.hash.replace(/^#\/?/, '') || 'homnay';
    const [tab, qs] = h.split('?');
    const p = Object.fromEntries(new URLSearchParams(qs || ''));
    document.querySelectorAll('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
    clearInterval(clockTimer); keyNav = null;
    if (document.body.classList.contains('widget-mode')) { document.body.classList.remove('widget-mode'); applySettings(); }
    (VIEWS[tab] || VIEWS.homnay)(p);
    view.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ===== Hôm nay =====
  function dayBadges(info) {
    const out = [];
    out.push(info.hoangDao ? `<span class="pill good">Hoàng đạo · ${info.than}</span>` : `<span class="pill bad">Hắc đạo · ${info.than}</span>`);
    info.badDays.forEach((b) => out.push(`<span class="pill bad">${b}</span>`));
    L.holidays(info).forEach((h) => out.push(`<span class="pill gold">${esc(h)}</span>`));
    return out.join(' ');
  }
  let clockTimer = null, keyNav = null;
  document.addEventListener('keydown', (e) => keyNav && keyNav(e));
  /** Đồng hồ thời gian thực: cập nhật mỗi giây, đổi giờ âm, tự sang ngày mới */
  function startClock(info) {
    const day0 = iso(...todayArr());
    const tick = () => {
      const t = new Date(), hi = L.gioIndexNow(t.getHours());
      const c = $('#clock'); if (!c) { clearInterval(clockTimer); return; }
      c.textContent = `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
      const g = info.gio[hi], x = info.gioXuatHanh ? info.gioXuatHanh[hi] : null;
      const gn = $('#gio-now'); if (gn) gn.innerHTML = `Giờ <b>${g.chi}</b>`;
      const nl = $('#now-line');
      if (nl) nl.innerHTML = `Bây giờ là giờ <b>${g.chi}</b> (${g.range}): ${g.good ? '<span class="ok">giờ hoàng đạo</span>' : '<span class="no">giờ hắc đạo</span>'}${x ? ` · xuất hành <b>${x.n}</b> (${x.g ? 'tốt' : 'xấu'})` : ''}.`;
      document.querySelectorAll('.hour[data-h]').forEach((el) => el.classList.toggle('now', +el.dataset.h === hi));
      if (iso(...todayArr()) !== day0) { clearInterval(clockTimer); route(); checkReminders(false); }
    };
    clearInterval(clockTimer); tick(); clockTimer = setInterval(tick, 1000);
  }
  /** Đếm ngược các ngày sắp tới: mùng 1, rằm, Tết, ngày lễ, ngày giỗ */
  function upcomingCard() {
    const t = todayArr(), jd0 = L.jdFromDate(...t), found = {};
    const add = (k, label, d, jd) => { if (!found[k]) found[k] = { label, d, n: jd - jd0 }; };
    for (let i = 1; i <= 400 && Object.keys(found).length < 6; i++) {
      const d = L.jdToDate(jd0 + i), l = L.solar2lunar(...d);
      if (!l.leap && l.day === 1 && l.month === 1) add('tet', 'Tết Nguyên đán', d, jd0 + i);
      else if (l.day === 1) add('m1', 'Mùng 1', d, jd0 + i);
      if (l.day === 15) add('ram', l.month === 1 && !l.leap ? 'Rằm tháng Giêng' : 'Ngày rằm', d, jd0 + i);
      const hs = L.holidays(L.dayInfo(...d)).filter((h) => !/Tết Nguyên đán|Rằm tháng Giêng|Mùng [23] Tết/.test(h));
      if (hs.length) add('le', hs[0], d, jd0 + i);
      const g = gioOnDate(...d)[0]; if (g) add('gio', `Giỗ ${g.quanHe} ${g.ten}`.trim(), d, jd0 + i);
    }
    const items = ['m1', 'ram', 'le', 'gio', 'tet'].filter((k) => found[k]).map((k) => found[k]);
    return `<section class="card no-print"><h2>⏳ Sắp tới</h2><div class="upcoming">${items.map((x) =>
      `<a href="#/homnay?d=${iso(...x.d)}"><small>${esc(x.label)}</small><b>${x.n === 1 ? 'Ngày mai' : `Còn ${x.n} ngày`}</b><small>${THU[new Date(x.d[2], x.d[1] - 1, x.d[0]).getDay()]}, ${x.d[0]}/${x.d[1]}/${x.d[2]}</small></a>`).join('')}</div></section>`;
  }
  /** Hướng dẫn ghim lịch ra màn hình theo từng loại máy */
  function pinCard() {
    const andr = !!window.AndroidBridge, win = location.port === '47815';
    const steps = andr
      ? '<li>Ra màn hình chính, chạm giữ chỗ trống → <b>Tiện ích (Widgets)</b> → <b>Lịch Gia Đình</b>.</li><li>Chọn kiểu: <b>Lịch tuần</b>, <b>Tờ lịch</b>, <b>Đồng hồ lịch</b> hoặc <b>Lịch nhỏ</b> rồi kéo ra màn hình. Đồng hồ chạy theo giờ máy, lịch tự đổi ngày lúc 0 giờ. Màu nền chọn trong Cài đặt.</li>'
      : win
        ? '<li>Bấm <b>Mở lịch để bàn</b>: một tờ lịch nhỏ hiện ở góc màn hình, luôn chạy giờ thật, tự sang ngày mới.</li><li>Chuột phải vào tờ lịch để chọn <b>Luôn nằm trên cùng</b> hoặc <b>Tự mở khi bật máy</b>.</li>'
        : '<li><b>Máy tính</b>: cài app Windows (nút ở dưới) rồi bật "Lịch để bàn"; hoặc bấm <b>Mở lịch mini</b> và ghim cửa sổ.</li><li><b>Android</b>: cài app Android, chạm giữ màn hình chính → Tiện ích → kéo <b>Lịch Gia Đình</b> ra.</li><li><b>iPhone</b>: Safari → Chia sẻ → <b>Thêm vào MH chính</b> (iPhone chưa cho web đặt tiện ích).</li>';
    return `<section class="card no-print"><h2>📌 Ghim lịch ra màn hình</h2><ol>${steps}</ol>
      <p class="small muted">Mở lịch mini theo kiểu (màu nền chọn trong Cài đặt):</p>
      <div class="row">${win ? '<a class="btn" href="/__widget">Mở lịch để bàn</a>' : ''}${Object.entries(KIEU).map(([k, ten]) => `<a class="btn sm plain" href="#/widget?kieu=${k}" target="_blank" rel="noopener">${ten}</a>`).join('')}</div></section>`;
  }
  /** Lịch mini (dùng cho cửa sổ nhỏ / ghim màn hình) */
  const EMOJI = ['🐭', '🐮', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷'];
  const KIEU = { tuan: 'Lịch tuần', to: 'Tờ lịch', dongho: 'Đồng hồ', nho: 'Lịch nhỏ' };
  /** Lịch mini để ghim màn hình: #/widget?kieu=tuan|to|dongho|nho&mau=do|xanh|… */
  function viewWidget(p) {
    const kieu = KIEU[p.kieu] ? p.kieu : 'tuan';
    document.body.classList.add('widget-mode');
    document.documentElement.dataset.theme = THEMES[p.mau] ? p.mau : (S.wTheme || 'do');
    const t = todayArr(), info = L.vanNien(...t), lu = info.lunar, wd = info.solar.weekday;
    const amTxt = `${lu.day}/${lu.month}${lu.leap ? ' nhuận' : ''}`;
    let html;
    if (kieu === 'tuan') {
      const mon = (wd + 6) % 7, start = addDays(t, -mon);
      const days = [...Array(7)].map((_, i) => { const d = addDays(start, i), l = L.solar2lunar(...d); return { d, l, today: i === mon, sun: i === 6 }; });
      html = `<div class="wg wg-tuan">
        <div class="wg-top"><div class="wg-logo">${t[0]}</div>
          <div class="wg-l"><b class="acc">${THU[wd]}</b><div>${t[0]} tháng ${t[1]}, ${t[2]}</div><div>${amTxt}/${lu.year} (ÂL)</div></div>
          <div class="wg-r"><b class="acc">Ngày ${info.canChiDay}</b><div>Tháng ${info.canChiMonth}</div><div>Năm ${info.canChiYear}</div></div></div>
        <div class="wg-strip">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => `<span class="${i === 6 ? 'acc' : ''}">${x}</span>`).join('')}</div>
        <div class="wg-week">${days.map((x) => `<div class="${x.today ? 'on' : ''} ${x.sun ? 'sun' : ''}"><b>${x.d[0]}</b><small class="${x.l.day === 1 || x.l.day === 15 ? 'acc' : ''}">${x.l.day === 1 ? `1/${x.l.month}` : x.l.day}</small></div>`).join('')}</div>
        <div class="wg-gioh"><b>Giờ hoàng đạo</b><span id="clock"></span></div>
        <div class="wg-gio">${info.gio.filter((h) => h.good).map((h) => `<div data-h="${h.idx}" class="hour"><i>${EMOJI[h.idx]}</i><b>${h.chi}</b><small>${h.range.replace(/h–/, '-')}</small></div>`).join('')}</div>
      </div>`;
    } else if (kieu === 'dongho') {
      html = `<div class="wg wg-dongho"><div class="wg-time"><span id="clock-hm"></span><small id="clock-s"></small></div>
        <div class="wg-sep"></div><div><b class="acc">${THU[wd]}</b><div>${t[0]} tháng ${t[1]}, ${t[2]}</div><div class="muted">${amTxt} ÂL · ${info.canChiDay}</div></div><span id="clock" hidden></span></div>`;
    } else {
      const big = kieu === 'to';
      html = `<div class="mini ${big ? '' : 'mini-nho'}">
        <div class="mini-head"><span>${big ? `THÁNG ${t[1]} · ${t[2]}` : `Th ${t[1]}`}</span><span id="clock"></span></div>
        <div class="mini-day ${wd === 0 ? 'sun' : ''}">${t[0]}</div>
        <div class="mini-wd">${THU[wd]}</div>
        <div class="mini-am"><b>${amTxt}</b> âm lịch${big ? ` · ${info.canChiDay}` : ''}</div>
        ${big ? `<div class="mini-gio" id="now-line"></div><div class="mini-foot">${info.hoangDao ? '✓ Hoàng đạo' : 'Hắc đạo'} · ${info.truc}${L.holidays(info).length ? ' · ' + esc(L.holidays(info)[0]) : ''}</div>` : ''}
      </div>`;
    }
    view.innerHTML = html;
    view.firstElementChild.title = 'Lịch Gia Đình – bấm để mở lịch đầy đủ';
    view.firstElementChild.onclick = () => { location.hash = '#/homnay'; };
    startClock({ ...info, gioXuatHanh: null });
    const hm = $('#clock-hm'), ss = $('#clock-s');
    if (hm) { const f = () => { if (!$('#clock-hm')) return clearInterval(tk); const n = new Date(); hm.textContent = `${pad(n.getHours())}:${pad(n.getMinutes())}`; ss.textContent = pad(n.getSeconds()); }; const tk = setInterval(f, 1000); f(); }
  }
  function viewHomNay(p) {
    const [d, m, y] = parseIso(p.d) || todayArr();
    const info = L.vanNien(d, m, y);
    const isToday = iso(d, m, y) === iso(...todayArr());
    const now = new Date(), hourIdx = L.gioIndexNow(now.getHours());
    const prev = iso(...addDays([d, m, y], -1)), next = iso(...addDays([d, m, y], 1));
    const gios = gioOnDate(d, m, y);
    const hello = S.ten ? `<div class="hello">Chào ${esc(S.ten.split(' ').pop())}, chúc một ngày an lành!</div>` : '';
    view.innerHTML = `
      <div class="nav-day no-print">
        <a class="btn plain" href="#/homnay?d=${prev}" aria-label="Ngày trước">‹ Hôm trước</a>
        ${isToday ? '' : `<a class="btn ghost" href="#/homnay">Về hôm nay</a>`}
        <a class="btn plain" href="#/homnay?d=${next}" aria-label="Ngày sau">Hôm sau ›</a>
      </div>
      <div class="grid2">
        <section class="card to-lich" id="to-lich">
          <div class="tl-head"><span>THÁNG ${m} · ${y}</span><span class="tl-clock" id="clock">${isToday ? '' : THU[info.solar.weekday]}</span></div>
          ${hello}
          <div class="tl-day ${info.solar.weekday === 0 ? 'sun' : ''}">${d}</div>
          <div class="tl-wd">${THU[info.solar.weekday]}</div>
          ${L.holidays(info).map((h) => `<div class="tl-le">${esc(h)}</div>`).join('')}
          <div class="tl-am">
            <div><small>THÁNG ${L.THANG_AM[info.lunar.month].toUpperCase()}${info.lunar.leap ? ' NHUẬN' : ''} (${info.lunar.monthLength === 30 ? 'Đủ' : 'Thiếu'})</small><b>${info.lunar.day}</b><small>NĂM ${info.canChiYear.toUpperCase()}</small></div>
            <div class="tl-cc">
              <span>Ngày <b>${info.canChiDay}</b></span><span>Tháng <b>${info.canChiMonth}</b></span>
              <span>Tiết <b>${info.tietKhi}</b></span><span id="gio-now">${isToday ? '' : ''}</span>
            </div>
          </div>
          <p>${dayBadges(info)}</p>
          ${gios.map((g) => `<p class="pill gold">✿ Giỗ ${esc(g.quanHe)} ${esc(g.ten)} · <a href="#/vankhan?bai=gio&id=${g.id}&d=${iso(d, m, y)}">Văn khấn</a></p>`).join('')}
          <blockquote class="tl-cadao">${esc(info.caDao).replace(/\n/g, '<br>')}</blockquote>
          <label class="f no-print" style="max-width:260px;margin:10px auto 0">Xem ngày khác
            <input type="date" id="pick" value="${iso(d, m, y)}"></label>
          <p class="small muted no-print">Vuốt trái/phải (hoặc phím ← →) để lật ngày</p>
        </section>
        <section class="card">
          <h2>Xem ngày ${d}/${m}</h2>
          <dl class="kv">
            <dt>Âm lịch</dt><dd>${lunarLong(info.lunar)} năm ${info.canChiYear}</dd>
            <dt>Ngày</dt><dd>${info.canChiDay} – ${info.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'} (${info.than})</dd>
            <dt>Ngũ hành</dt><dd>${info.napAm}</dd>
            <dt>Trực</dt><dd>${info.truc}</dd>
            <dt class="ok">Nên làm</dt><dd>${info.nen}</dd>
            <dt class="no">Nên tránh</dt><dd>${info.kieng}</dd>
            <dt>Tuổi xung</dt><dd>Tuổi ${info.tuoiXung} nên cẩn thận việc lớn</dd>
            <dt>Ngày kỵ</dt><dd>${info.badDays.length ? info.badDays.join(', ') : 'Không phạm ngày kỵ phổ biến'}</dd>
            <dt>Xuất hành</dt><dd>Hỷ thần: ${info.huong.hyThan} · Tài thần: ${info.huong.taiThan}</dd>
          </dl>
          <p id="now-line"></p>
        </section>
      </div>
      <section class="card">
        <h2>Giờ hoàng đạo</h2>
        <div class="hours">${info.gio.map((h) => `<div class="hour ${h.good ? 'good' : ''} ${isToday && h.idx === hourIdx ? 'now' : ''}" data-h="${h.idx}">
          <b>Giờ ${h.chi}</b><small>${h.range}</small><div class="small">${h.good ? '✓ ' : ''}${h.than}</div></div>`).join('')}</div>
        <p class="small muted">Ô xanh là giờ hoàng đạo (giờ tốt). Ô viền vàng là giờ hiện tại, tự chuyển theo đồng hồ.</p>
      </section>
      <section class="card">
        <h2>Giờ xuất hành (Lý Thuần Phong)</h2>
        <div class="hours">${info.gioXuatHanh.map((h, i) => `<div class="hour ${h.g ? 'good' : ''} ${isToday && i === hourIdx ? 'now' : ''}" data-h="${i}" title="${esc(h.d)}">
          <b>${h.n}</b><small>Giờ ${h.chi} · ${h.range}</small><div class="small">${esc(h.d)}</div></div>`).join('')}</div>
      </section>
      ${isToday ? upcomingCard() : ''}
      ${pinCard()}
      ${(window.AndroidBridge || location.port === '47815') ? '' : `<section class="card no-print">
        <h2>📲 Cài app lên máy</h2>
        <div class="row">
          <a class="btn" href="${DL}LichGiaDinh.apk">Tải app Android (.apk)</a>
          <a class="btn plain" href="${DL}LichGiaDinh.exe">Tải app Windows (.exe)</a>
        </div>
        <p class="small muted">Android: mở tệp vừa tải, cho phép "cài ứng dụng không rõ nguồn gốc" rồi bấm Cài đặt. iPhone: mở trang này bằng Safari → nút Chia sẻ → Thêm vào MH chính.</p>
      </section>`}
      <section class="card no-print">
        <h2>Đổi ngày âm – dương</h2>
        <div class="grid2">
          <div>
            <h3>Dương → Âm</h3>
            <div class="row"><input type="date" id="cv-s" value="${iso(d, m, y)}" style="max-width:220px"><button class="btn sm" id="cv-s-go">Đổi</button></div>
            <p id="cv-s-out" aria-live="polite"></p>
          </div>
          <div>
            <h3>Âm → Dương</h3>
            <div class="fields">
              <label class="f">Ngày<input type="number" id="cv-ld" min="1" max="30" value="${info.lunar.day}"></label>
              <label class="f">Tháng<input type="number" id="cv-lm" min="1" max="12" value="${info.lunar.month}"></label>
              <label class="f">Năm<input type="number" id="cv-ly" value="${info.lunar.year}"></label>
            </div>
            <label class="check"><input type="checkbox" id="cv-leap"> Tháng nhuận</label>
            <button class="btn sm" id="cv-l-go">Đổi</button>
            <p id="cv-l-out" aria-live="polite"></p>
          </div>
        </div>
      </section>`;
    $('#pick').addEventListener('change', (e) => { if (e.target.value) location.hash = '#/homnay?d=' + e.target.value; });
    if (isToday) startClock(info);
    // Lật ngày: vuốt trên điện thoại, phím mũi tên trên máy tính
    let x0 = null;
    $('#to-lich').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    $('#to-lich').addEventListener('touchend', (e) => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 60) location.hash = '#/homnay?d=' + (dx < 0 ? next : prev);
    });
    keyNav = (e) => { if (e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowLeft') location.hash = '#/homnay?d=' + prev; if (e.key === 'ArrowRight') location.hash = '#/homnay?d=' + next; };
    $('#cv-s-go').onclick = () => {
      const a = parseIso($('#cv-s').value); if (!a) return;
      const i = L.dayInfo(...a);
      $('#cv-s-out').innerHTML = `<b>${lunarLong(i.lunar)} năm ${i.canChiYear}</b> (${i.lunar.day}/${i.lunar.month}/${i.lunar.year}${i.lunar.leap ? ' nhuận' : ''}) · <a href="#/homnay?d=${iso(...a)}">Xem ngày</a>`;
    };
    $('#cv-l-go').onclick = () => {
      const ld = +$('#cv-ld').value, lm = +$('#cv-lm').value, ly = +$('#cv-ly').value, leap = $('#cv-leap').checked ? 1 : 0;
      if (!(ld >= 1 && ld <= 30 && lm >= 1 && lm <= 12 && ly > 1800 && ly < 2200)) { $('#cv-l-out').textContent = 'Ngày chưa hợp lệ.'; return; }
      const r = L.lunar2solar(ld, lm, ly, leap);
      if (!r) { const lmLeap = L.leapMonthOfYear(ly); $('#cv-l-out').textContent = leap ? `Năm ${ly} không có tháng ${lm} nhuận${lmLeap ? ` (năm này nhuận tháng ${lmLeap})` : ''}.` : 'Không đổi được ngày này.'; return; }
      const back = L.solar2lunar(...r);
      if (back.day !== ld) { $('#cv-l-out').textContent = `Tháng ${lm} âm năm ${ly} chỉ có ${back.monthLength || 29} ngày.`; return; }
      $('#cv-l-out').innerHTML = `<b>${THU[new Date(r[2], r[1] - 1, r[0]).getDay()]}, ${r[0]}/${r[1]}/${r[2]}</b> · <a href="#/homnay?d=${iso(...r)}">Xem ngày</a>`;
    };
    $('#cv-s-go').click();
  }

  // ===== Lịch tháng =====
  function viewThang(p) {
    const t = todayArr();
    let y = +p.y || t[2], m = +p.m || t[1];
    const first = new Date(y, m - 1, 1);
    const startOffset = (first.getDay() + 6) % 7; // tuần bắt đầu Thứ Hai
    const startJd = L.jdFromDate(1, m, y) - startOffset;
    const pm = m === 1 ? [12, y - 1] : [m - 1, y], nm = m === 12 ? [1, y + 1] : [m + 1, y];
    const cells = [];
    const daysIn = new Date(y, m, 0).getDate();
    const total = Math.ceil((startOffset + daysIn) / 7) * 7;
    const todayIso = iso(...t);
    const lFirst = L.solar2lunar(1, m, y), lLast = L.solar2lunar(daysIn, m, y);
    for (let i = 0; i < total; i++) {
      const [d, mm, yy] = L.jdToDate(startJd + i);
      const info = L.dayInfo(d, mm, yy);
      const ev = L.holidays(info).concat(gioOnDate(d, mm, yy).map((g) => 'Giỗ ' + g.ten));
      const cls = ['cell', mm !== m ? 'out' : '', info.solar.weekday === 0 ? 'sun' : '', iso(d, mm, yy) === todayIso ? 'today' : '', info.hoangDao ? 'hd' : '', gioOnDate(d, mm, yy).length ? 'gio' : ''].join(' ');
      const lt = info.lunar.day === 1 ? `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? 'n' : ''}` : info.lunar.day;
      cells.push(`<button class="${cls}" data-d="${iso(d, mm, yy)}" aria-label="${d}/${mm}, âm ${lunarText(info.lunar)}${info.hoangDao ? ', hoàng đạo' : ''}">
        <span class="s">${d}</span><span class="l ${info.lunar.day === 1 || info.lunar.day === 15 ? 'm1' : ''}">${lt}</span><span class="ev">${esc(ev.join(', '))}</span></button>`);
    }
    view.innerHTML = `<section class="card">
      <div class="month-head">
        <a class="btn plain" href="#/thang?y=${pm[1]}&m=${pm[0]}" aria-label="Tháng trước">‹</a>
        <h2>Tháng ${m} / ${y}<div class="small muted">Âm lịch: ${lFirst.day}/${lFirst.month} – ${lLast.day}/${lLast.month} · năm ${L.canChiYear(lFirst.year)}${lFirst.year !== lLast.year ? ' – ' + L.canChiYear(lLast.year) : ''}</div></h2>
        <a class="btn plain" href="#/thang?y=${nm[1]}&m=${nm[0]}" aria-label="Tháng sau">›</a>
      </div>
      <div class="row no-print" style="justify-content:center;margin-bottom:10px">
        <input type="month" id="mpick" value="${y}-${pad(m)}" style="max-width:200px">
        ${(y !== t[2] || m !== t[1]) ? `<a class="btn ghost sm" href="#/thang">Tháng này</a>` : ''}
        <button class="btn plain sm" id="xls-year">⬇ Excel cả năm ${y}</button>
      </div>
      <div class="cal">
        ${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => `<div class="dow ${i === 6 ? 'sun' : ''}">${x}</div>`).join('')}
        ${cells.join('')}
      </div>
      <div class="legend"><span><span class="dot"></span>Ngày hoàng đạo</span><span><b style="color:var(--red)">Số đỏ</b>: mùng 1, rằm</span><span>✿ Ngày giỗ</span><span>Chạm vào ngày để xem chi tiết</span></div>
    </section>`;
    $('#mpick').addEventListener('change', (e) => { const [yy, mm] = e.target.value.split('-'); if (yy) location.hash = `#/thang?y=${+yy}&m=${+mm}`; });
    view.querySelectorAll('.cell').forEach((c) => c.addEventListener('click', () => showDayDialog(c.dataset.d)));
    $('#xls-year').onclick = () => exportYear(y);
  }
  function showDayDialog(isoDate) {
    const a = parseIso(isoDate), info = L.dayInfo(...a);
    const gios = gioOnDate(...a);
    openDlg(`<h2 style="margin-top:0">${THU[info.solar.weekday]}, ${a[0]}/${a[1]}/${a[2]}</h2>
      <p class="lunar-big"><b>Âm lịch: ${lunarText(info.lunar)}</b> – ngày ${info.canChiDay}</p>
      <p>${dayBadges(info)}</p>
      ${gios.map((g) => `<p>✿ Giỗ ${esc(g.quanHe)} <b>${esc(g.ten)}</b></p>`).join('')}
      <p class="small">Trực ${info.truc} · ${info.tietKhi}<br>Giờ tốt: ${info.gio.filter((h) => h.good).map((h) => h.chi).join(', ')}</p>
      <div class="row"><a class="btn" href="#/homnay?d=${isoDate}" data-close>Xem chi tiết</a><button class="btn plain" data-close>Đóng</button></div>`);
  }

  // ===== Ngày tốt =====
  const VIEC = {
    cuoi: { ten: 'Cưới hỏi', truc: ['Định', 'Thành', 'Khai', 'Mãn'], check: ['kimLau', 'tamTai'], bai: 'cuoi' },
    nhaMoi: { ten: 'Về nhà mới', truc: ['Thành', 'Khai', 'Định', 'Mãn'], check: ['kimLau', 'tamTai'], bai: 'nhapTrach' },
    khaiTruong: { ten: 'Khai trương, mở hàng', truc: ['Khai', 'Mãn', 'Thành', 'Định'], check: ['tamTai'], bai: 'khaiTruong' },
    dongTho: { ten: 'Động thổ, làm nhà', truc: ['Định', 'Thành', 'Khai', 'Trừ'], check: ['kimLau', 'hoangOc', 'tamTai'], bai: 'dongTho' },
    muaXe: { ten: 'Mua xe, tài sản lớn', truc: ['Thành', 'Khai', 'Định', 'Mãn', 'Thu'], check: [], bai: 'thanTai' },
    xuatHanh: { ten: 'Xuất hành, đi xa', truc: ['Khai', 'Thành', 'Định', 'Trừ'], check: [], bai: 'ram' },
    kyKet: { ten: 'Ký kết, giao dịch', truc: ['Thành', 'Khai', 'Định', 'Chấp', 'Mãn'], check: [], bai: 'thanTai' },
  };
  const TRUC_XAU = ['Phá', 'Nguy', 'Bế'];
  function viewNgayTot(p) {
    const t = todayArr();
    const viec = VIEC[p.viec] ? p.viec : 'cuoi';
    const nam = +(p.nam || S.namSinh) || '';
    const tu = parseIso(p.tu) || t;
    const soThang = +p.n || 2;
    view.innerHTML = `<section class="card no-print">
        <h2>Chọn ngày tốt</h2>
        <form id="f" class="fields">
          <label class="f">Việc cần làm<select name="viec">${Object.entries(VIEC).map(([k, v]) => `<option value="${k}" ${k === viec ? 'selected' : ''}>${v.ten}</option>`).join('')}</select></label>
          <label class="f">Năm sinh (âm lịch) người làm<input name="nam" type="number" inputmode="numeric" placeholder="vd. 1990" value="${nam}"><span>Để trống nếu không xét tuổi</span></label>
          <label class="f">Từ ngày<input name="tu" type="date" value="${iso(...tu)}"></label>
          <label class="f">Trong vòng<select name="n">${[1, 2, 3, 6].map((n) => `<option value="${n}" ${n === soThang ? 'selected' : ''}>${n} tháng</option>`).join('')}</select></label>
          <div class="f" style="justify-content:flex-end"><button class="btn">Tìm ngày</button></div>
        </form>
      </section><div id="out"></div>`;
    $('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      location.hash = '#/ngaytot?' + new URLSearchParams({ viec: fd.get('viec'), nam: fd.get('nam'), tu: fd.get('tu'), n: fd.get('n') });
    });
    const cfg = VIEC[viec];
    const out = [];
    let warn = '';
    if (nam && nam > 1900 && nam < 2100) {
      const ly = L.solar2lunar(...tu).year, age = L.tuoiMu(nam, ly);
      const kl = L.kimLau(age), ho = L.hoangOc(age), tt = L.tamTai(nam, ly);
      const lines = [`Tuổi ${L.canChiYear(nam)}, năm ${L.canChiYear(ly)} được ${age} tuổi mụ.`];
      if (cfg.check.includes('kimLau')) lines.push(kl ? `<span class="no">Phạm ${kl}.</span>${viec === 'cuoi' ? ' (Với cưới hỏi, Kim lâu xét theo tuổi cô dâu.)' : ''}` : '<span class="ok">Không phạm Kim lâu.</span>');
      if (cfg.check.includes('hoangOc') && ho) lines.push(ho.bad ? `<span class="no">Phạm ${ho.name} (Hoang ốc xấu).</span>` : `<span class="ok">Hoang ốc: ${ho.name} (tốt).</span>`);
      if (cfg.check.includes('tamTai')) lines.push(tt ? '<span class="no">Năm nay phạm Tam tai.</span>' : '<span class="ok">Không phạm Tam tai.</span>');
      const bad = (cfg.check.includes('kimLau') && kl) || (cfg.check.includes('hoangOc') && ho && ho.bad) || (cfg.check.includes('tamTai') && tt);
      if (bad) lines.push('Nếu phạm hạn, dân gian thường mượn tuổi người khác (người không phạm hạn) đứng ra làm.');
      warn = `<section class="card"><h2>Xét tuổi cho việc ${cfg.ten.toLowerCase()}</h2><p>${lines.join('<br>')}</p></section>`;
    }
    const birthChi = nam ? L.chiOfYear(nam) : -1;
    const startJd = L.jdFromDate(...tu);
    const endJd = startJd + Math.round(soThang * 30.5);
    for (let jd = startJd; jd < endJd; jd++) {
      const a = L.jdToDate(jd), info = L.dayInfo(...a);
      if (!info.hoangDao || info.badDays.length || TRUC_XAU.includes(info.truc)) continue;
      if (birthChi >= 0 && Math.abs(info.dayChi - birthChi) === 6) continue;
      const top = cfg.truc.includes(info.truc);
      out.push({ a, info, top });
    }
    const list = out.filter((x) => x.top).concat(out.filter((x) => !x.top)).sort((x, y) => L.jdFromDate(...x.a) - L.jdFromDate(...y.a));
    $('#out').innerHTML = warn + `<section class="card"><h2>${list.length} ngày tốt cho việc ${cfg.ten.toLowerCase()}</h2>
      <p class="small muted">Đã loại ngày hắc đạo, Tam nương, Nguyệt kỵ, Dương công kỵ, trực Phá/Nguy/Bế${birthChi >= 0 ? ` và ngày xung tuổi ${L.CHI[birthChi]}` : ''}.</p>
      <ul class="list">${list.map(({ a, info, top }) => `<li>
        <div class="date-box"><div class="d">${a[0]}</div><div class="m">th ${a[1]}/${a[2]}</div></div>
        <div class="grow"><b>${THU[info.solar.weekday]}</b> · âm ${lunarText(info.lunar)} · ${info.canChiDay}<br>
          <span class="pill ${top ? 'good' : 'gold'}">${top ? 'Rất tốt' : 'Tốt'}</span> <span class="small">${info.than}, trực ${info.truc} · giờ tốt: ${info.gio.filter((h) => h.good).slice(0, 4).map((h) => h.chi).join(', ')}</span></div>
        <a class="btn plain sm" href="#/vankhan?bai=${cfg.bai}&d=${iso(...a)}">Văn khấn</a>
        <a class="btn plain sm" href="#/homnay?d=${iso(...a)}">Chi tiết</a></li>`).join('') || '<li>Không tìm thấy ngày phù hợp, hãy chọn khoảng dài hơn.</li>'}</ul>
      ${list.length ? '<button class="btn plain sm no-print" id="xls-ngay">⬇ Xuất danh sách ra Excel</button>' : ''}
      <p class="small muted">Kết quả theo quy tắc dân gian phổ biến, chỉ mang tính tham khảo.</p></section>`;
    const xb = $('#xls-ngay');
    if (xb) xb.onclick = () => downloadXlsx(`ngay-tot-${viec}-${iso(...tu)}.xlsx`, [{
      name: 'Ngày tốt ' + cfg.ten, cols: [12, 10, 10, 14, 10, 13, 8, 40],
      rows: [['Ngày dương', 'Thứ', 'Ngày âm', 'Ngày (can chi)', 'Mức', 'Thần', 'Trực', 'Giờ tốt']].concat(list.map(({ a, info, top }) => [
        dmy(a), THU[info.solar.weekday], lunarText(info.lunar), info.canChiDay, top ? 'Rất tốt' : 'Tốt', info.than, info.truc,
        info.gio.filter((h) => h.good).map((h) => `${h.chi} (${h.range})`).join(', ')])),
    }]);
  }

  // ===== Tuổi hợp & vận hạn =====
  function viewTuoi(p) {
    const TABS = [['hop', '💞 Tuổi hợp'], ['duyen', '💗 Tình duyên'], ['han', '⭐ Vận hạn năm'], ['thang', '📆 Vận hạn từng tháng'], ['tuvi', '🔮 Lá số tử vi']];
    const tab = TABS.some(([k]) => k === p.t) ? p.t : 'hop';
    const curYear = L.solar2lunar(...todayArr()).year;
    view.innerHTML = `<div class="row no-print subtabs" style="margin-bottom:12px">
        ${TABS.map(([k, t]) => `<a class="btn sm ${tab === k ? '' : 'plain'}" href="#/tuoi${k === 'hop' ? '' : '?t=' + k}">${t}</a>`).join('')}</div><div id="tv"></div>`;
    const tv = $('#tv');
    if (tab === 'tuvi') return viewTuVi(p, tv);
    if (tab === 'thang') return viewHanThang(p, tv, curYear);
    if (tab === 'duyen') return viewDuyen(p, tv, curYear);
    if (tab === 'hop') {
      const mode = p.mode === 'lamAn' ? 'lamAn' : 'cuoi';
      tv.innerHTML = `<section class="card no-print"><h2>Xem hai tuổi có hợp nhau không</h2>
        <form id="f">
          <div class="row" style="margin-bottom:10px">
            <label class="check"><input type="radio" name="mode" value="cuoi" ${mode === 'cuoi' ? 'checked' : ''}> Lập gia đình</label>
            <label class="check"><input type="radio" name="mode" value="lamAn" ${mode === 'lamAn' ? 'checked' : ''}> Làm ăn chung</label>
          </div>
          <div class="fields">
            <label class="f">Năm sinh người thứ nhất (âm lịch)<input name="a" type="number" inputmode="numeric" required value="${esc(p.a || S.namSinh || '')}"></label>
            <label class="f">Giới tính<select name="ga"><option value="1" ${p.ga !== '0' ? 'selected' : ''}>Nam</option><option value="0" ${p.ga === '0' ? 'selected' : ''}>Nữ</option></select></label>
            <label class="f">Năm sinh người thứ hai (âm lịch)<input name="b" type="number" inputmode="numeric" required value="${esc(p.b || '')}"></label>
            <label class="f">Giới tính<select name="gb"><option value="0" ${p.gb !== '1' ? 'selected' : ''}>Nữ</option><option value="1" ${p.gb === '1' ? 'selected' : ''}>Nam</option></select></label>
          </div>
          <p><button class="btn">Xem kết quả</button></p>
        </form></section><div id="out"></div>`;
      $('#f').addEventListener('submit', (e) => { e.preventDefault(); location.hash = '#/tuoi?' + new URLSearchParams(new FormData(e.target)); });
      const a = +p.a, b = +p.b;
      if (a > 1900 && a < 2100 && b > 1900 && b < 2100) {
        const p1 = { year: a, male: p.ga !== '0' }, p2 = { year: b, male: p.gb === '1' };
        const r = L.tuoiHop(p1, p2, mode);
        const adv = r.score >= 7.5 ? 'Hai tuổi rất hợp nhau. Có thể yên tâm tiến tới.' : r.score >= 5 ? 'Hai tuổi tương đối hợp. Những điểm chưa hợp có thể hóa giải bằng sự thấu hiểu, nhường nhịn.' : 'Hai tuổi có nhiều điểm xung khắc theo quan niệm dân gian. Điều quan trọng vẫn là tình cảm và cách cư xử; có thể chọn ngày giờ tốt để hóa giải.';
        const desc = (x) => `${L.canChiYear(x.year)} (${x.year}) · ${x.male ? 'Nam' : 'Nữ'} · mệnh ${L.napAm(x.year)}${mode === 'cuoi' ? ' · cung ' + L.cungPhi(x.year, x.male).name : ''}`;
        $('#out').innerHTML = `<section class="card"><div class="row"><div class="score">${r.score}<span class="small muted">/10</span></div>
          <div class="grow"><b>${desc(p1)}</b><br><b>${desc(p2)}</b></div></div>
          <ul class="list verdict">${r.items.map((i) => `<li><span class="${i.s === 2 ? 'ok' : i.s === 0 ? 'no' : ''}">${i.s === 2 ? '✓ Tốt' : i.s === 0 ? '✗ Xấu' : '• Bình thường'}</span> ${esc(i.t)}</li>`).join('')}</ul>
          <h3>Lời khuyên</h3><p>${adv}</p><p class="small muted">Xét theo ${mode === 'cuoi' ? 'mệnh, thiên can, địa chi và cung phi' : 'mệnh, thiên can và địa chi'}. Chỉ mang tính tham khảo.</p></section>`;
      }
    } else {
      const nam = +(p.nam || S.namSinh) || '', male = p.g ? p.g === '1' : S.nam, year = +p.y || curYear;
      tv.innerHTML = `<section class="card no-print"><h2>Vận hạn theo tuổi</h2>
        <form id="f" class="fields">
          <label class="f">Năm sinh (âm lịch)<input name="nam" type="number" inputmode="numeric" required value="${nam}"></label>
          <label class="f">Giới tính<select name="g"><option value="1" ${male ? 'selected' : ''}>Nam</option><option value="0" ${!male ? 'selected' : ''}>Nữ</option></select></label>
          <label class="f">Xem cho năm (âm lịch)<input name="y" type="number" value="${year}"></label>
          <input type="hidden" name="t" value="han">
          <div class="f" style="justify-content:flex-end"><button class="btn">Xem</button></div>
        </form></section><div id="out"></div>`;
      $('#f').addEventListener('submit', (e) => { e.preventDefault(); location.hash = '#/tuoi?' + new URLSearchParams(new FormData(e.target)); });
      if (nam > 1900 && nam < 2100 && year >= nam) {
        const v = L.vanHan(nam, male, year);
        const saoCls = v.sao.g === 2 ? 'good' : v.sao.g === 0 ? 'bad' : 'gold';
        const nen = [];
        if (v.sao.g === 0) nen.push('Làm lễ dâng sao giải hạn vào ngày ' + v.sao.ngay + ' âm lịch hằng tháng (hoặc tháng Giêng).');
        if (v.thaiTue) nen.push('Năm có Thái tuế: tránh khởi sự việc quá lớn, nên đi lễ đầu năm, sống điềm đạm.');
        if (v.tamTai) nen.push('Năm Tam tai: tránh làm nhà, cưới hỏi, đầu tư lớn; cẩn thận đi lại.');
        if (v.kimLau) nen.push('Phạm Kim lâu: tránh cưới hỏi, làm nhà trong năm (hoặc mượn tuổi).');
        if (v.hoangOc && v.hoangOc.bad) nen.push('Phạm Hoang ốc (' + v.hoangOc.name + '): không nên làm nhà, có thể mượn tuổi.');
        if (!nen.length) nen.push('Năm tương đối thuận lợi, có thể mạnh dạn làm việc lớn, chọn thêm ngày giờ tốt.');
        nen.push('Giữ gìn sức khỏe, làm việc thiện, hòa thuận trong gia đình.');
        $('#out').innerHTML = `<section class="card">
          <h2>Tuổi ${L.canChiYear(nam)} – ${male ? 'Nam' : 'Nữ'} – năm ${L.canChiYear(year)} (${v.age} tuổi mụ)</h2>
          <p>Sao chiếu mệnh: <span class="pill ${saoCls}">${v.sao.name}</span></p>
          <p>${v.sao.d}</p>
          <dl class="kv">
            <dt>Thái tuế</dt><dd>${v.thaiTue ? `<span class="no">${v.thaiTue}</span>` : '<span class="ok">Không phạm</span>'}</dd>
            <dt>Tam tai</dt><dd>${v.tamTai ? '<span class="no">Phạm Tam tai</span>' : '<span class="ok">Không phạm</span>'}</dd>
            <dt>Kim lâu</dt><dd>${v.kimLau ? `<span class="no">${v.kimLau}</span>` : '<span class="ok">Không phạm</span>'}</dd>
            <dt>Hoang ốc</dt><dd>${v.hoangOc ? `<span class="${v.hoangOc.bad ? 'no' : 'ok'}">${v.hoangOc.name}</span>` : '—'}</dd>
          </dl>
          <h3>Nên làm gì trong năm</h3><ul>${nen.map((x) => `<li>${x}</li>`).join('')}</ul>
          <h3>Giải hạn sao ${v.sao.name}</h3>
          <p>Cúng vào tối ngày <b>${v.sao.ngay} âm lịch</b> hằng tháng (hoặc tháng Giêng), quay mặt về hướng Tây hoặc trời đất. Dùng bài vị và nến màu ${v.sao.mau}, hương, hoa, quả, trầu cau, nước.</p>
          <a class="btn" href="#/vankhan?bai=saoGiaiHan&sao=${encodeURIComponent(v.sao.name)}">Bài khấn dâng sao</a>
          <p class="small muted">Theo quan niệm dân gian, chỉ mang tính tham khảo.</p></section>`;
      }
    }
  }

  // ===== Lá số tử vi, vận hạn tháng, tình duyên =====
  const GIO_OPTS = (sel) => L.CHI.map((c, i) => `<option value="${i}" ${String(sel) === String(i) ? 'selected' : ''}>Giờ ${c} (${L.GIO_RANGE[i]})</option>`).join('');
  /** Ô nhập ngày giờ sinh dùng chung; nhớ lại vào Cài đặt */
  function birthForm(p, t, extra = '', canKhongRo = false) {
    const ns = p.ns || S.ngaySinh || '', gs = p.gs ?? S.gioSinh ?? '', male = p.g ? p.g === '1' : S.nam;
    return `<form id="f" class="fields">
      ${extra}
      <label class="f">Ngày sinh (dương lịch)<input name="ns" type="date" required value="${esc(ns)}"></label>
      <label class="f">Giờ sinh<select name="gs">${canKhongRo ? `<option value="" ${gs === '' ? 'selected' : ''}>Không rõ giờ</option>` : ''}${GIO_OPTS(gs === '' && !canKhongRo ? 0 : gs)}</select></label>
      <label class="f">Giới tính<select name="g"><option value="1" ${male ? 'selected' : ''}>Nam</option><option value="0" ${!male ? 'selected' : ''}>Nữ</option></select></label>
      <input type="hidden" name="t" value="${t}">
      <div class="f" style="justify-content:flex-end"><button class="btn">Xem</button></div>
    </form>`;
  }
  function bindBirth() {
    $('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      S.ngaySinh = fd.get('ns'); S.gioSinh = fd.get('gs'); S.nam = fd.get('g') === '1';
      const a = parseIso(S.ngaySinh); if (a) S.namSinh = String(L.solar2lunar(...a).year);
      saveS();
      location.hash = '#/tuoi?' + new URLSearchParams(fd);
    });
  }
  const TV_GRID = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 4: [2, 1], 9: [2, 4], 3: [3, 1], 10: [3, 4], 2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4] };
  function viewTuVi(p, tv) {
    tv.innerHTML = `<section class="card no-print"><h2>Lá số tử vi</h2>
      ${birthForm(p, 'tuvi', `<label class="f">Họ tên (không bắt buộc)<input name="ten" value="${esc(p.ten || S.ten || '')}"></label>`)}
      <p class="small muted">Lá số an theo Tử vi Đẩu số: 12 cung, 14 chính tinh, các phụ tinh chính, Tứ hóa và đại vận. Lời giải mang tính tham khảo.</p></section><div id="out"></div>`;
    bindBirth();
    const a = parseIso(p.ns); if (!a || p.gs === undefined || p.gs === '') return;
    const male = p.g !== '0';
    const ls = TuVi.laSo({ d: a[0], m: a[1], y: a[2], gio: +p.gs, nam: male });
    const star = (s) => { const t = TuVi.SAO[s] ? TuVi.SAO[s][0] : 0; return `<span class="st ${t > 0 ? 'g' : t < 0 ? 'b' : ''}">${s}</span>`; };
    const cell = (c) => { const [r, col] = TV_GRID[c.pos]; return `<div class="tv-c ${c.pos === ls.menh ? 'menh' : ''}" style="grid-row:${r};grid-column:${col}">
      <div class="tv-h"><b>${c.cung}${c.than ? ' · Thân' : ''}</b><small>${c.can} ${c.chi}</small></div>
      <div class="tv-chinh">${c.chinh.length ? c.chinh.map(star).join('') : '<span class="muted small">Vô chính diệu</span>'}</div>
      <div class="tv-phu">${c.phu.map(star).join('')}</div><small class="tv-dv">${c.daiVan}</small></div>`; };
    const lu = ls.lunar;
    $('#out').innerHTML = `<section class="card"><div class="tv-grid">
        ${ls.cells.map(cell).join('')}
        <div class="tv-center"><h3>${esc(p.ten || 'Lá số tử vi')}</h3>
          <div>Dương lịch: ${a[0]}/${a[1]}/${a[2]} · giờ ${ls.gio}</div>
          <div>Âm lịch: ${lu.day}/${lu.month}${lu.leap ? ' nhuận' : ''} năm ${ls.canChiNam}</div>
          <div>${ls.amDuong} · ${ls.thuan ? 'đại vận đi thuận' : 'đại vận đi nghịch'}</div>
          <div>Bản mệnh: <b>${ls.napAmNam}</b></div>
          <div>Cục: <b>${ls.cuc}</b> · Mệnh chủ: ${ls.menhChu}</div>
          <div class="small muted">Số góc dưới mỗi cung là tuổi bắt đầu đại vận 10 năm.</div></div>
      </div>
      <p class="small muted"><span class="st g">sao tốt</span> <span class="st b">sao xấu</span> · Cung viền đậm là cung Mệnh.</p></section>
      <section class="card"><h2>Giải từng cung</h2>
      ${TuVi.CUNG.map((ten) => { const c = ls.cells.find((x) => x.cung === ten), g = TuVi.giaiCung(c, ls); return `<details class="tv-giai" ${ten === 'Mệnh' ? 'open' : ''}>
        <summary><b>Cung ${ten}</b> (${c.can} ${c.chi})${c.than ? ' – có Thân cư' : ''} <span class="muted small">– ${g.y}</span></summary>
        <p>${g.tong}</p><ul>${g.lines.map((x) => `<li>${star(x.s)} ${esc(x.y)}</li>`).join('')}</ul></details>`; }).join('')}
      <p class="small muted">Tử vi là môn học thuật cổ, kết quả chỉ để tham khảo. Đức năng thắng số: sống tốt, chăm chỉ là quan trọng nhất.</p></section>`;
  }
  function viewHanThang(p, tv, curYear) {
    const nam = +p.y || curYear;
    tv.innerHTML = `<section class="card no-print"><h2>Vận hạn từng tháng</h2>
      ${birthForm(p, 'thang', `<label class="f">Xem cho năm (âm lịch)<input name="y" type="number" value="${nam}"></label>`, true)}
      <p class="small muted">Xét quan hệ của từng tháng với tuổi, với bản mệnh ngày sinh và giờ sinh.</p></section><div id="out"></div>`;
    bindBirth();
    const a = parseIso(p.ns); if (!a) return;
    const r = TuVi.vanHanThang({ d: a[0], m: a[1], y: a[2], gio: p.gs }, nam);
    const tag = { tot: ['good', 'Thuận lợi'], binh: ['gold', 'Bình thường'], xau: ['bad', 'Cần cẩn trọng'] };
    $('#out').innerHTML = `<section class="card"><h2>Tuổi ${r.tuoi} · ngày sinh ${r.canChiNgay} (bản mệnh ${r.nhatChu}) · năm ${L.canChiYear(nam)}</h2>
      <div class="thang-grid">${r.thang.map((t) => `<div class="thang-c ${t.muc}">
        <div class="row"><b>Tháng ${t.thang} (${t.canChi})</b><span class="spacer"></span><span class="pill ${tag[t.muc][0]}">${tag[t.muc][1]}</span></div>
        ${t.batDau ? `<small class="muted">Bắt đầu ${t.batDau[0]}/${t.batDau[1]}/${t.batDau[2]}</small>` : ''}
        <ul>${t.tot.map((x) => `<li class="ok">${esc(x)}</li>`).join('')}${t.xau.map((x) => `<li class="no">${esc(x)}</li>`).join('')}${!t.tot.length && !t.xau.length ? '<li>Tháng bình ổn, không có xung hợp đặc biệt.</li>' : ''}</ul>
        ${t.giai.length ? `<p class="small"><b>Gợi ý:</b> ${t.giai.join(' ')}</p>` : ''}</div>`).join('')}</div>
      <p class="small muted">Theo quan niệm dân gian, chỉ mang tính tham khảo. Muốn giải hạn nhẹ nhàng: giữ tâm an, làm việc thiện, thắp hương gia tiên ngày rằm, mùng một.</p>
      <a class="btn plain" href="#/vankhan?bai=ram">Văn khấn rằm, mùng một</a></section>`;
  }
  function viewDuyen(p, tv, curYear) {
    const a = +p.a || +S.namSinh || '', b = +p.b || '';
    tv.innerHTML = `<section class="card no-print"><h2>Xem tình duyên</h2>
      <form id="f" class="fields">
        <label class="f">Năm sinh của bạn (âm lịch)<input name="a" type="number" required value="${a}"></label>
        <label class="f">Giới tính<select name="ga"><option value="1" ${p.ga !== '0' && (p.ga || S.nam) ? 'selected' : ''}>Nam</option><option value="0" ${p.ga === '0' || (!p.ga && !S.nam) ? 'selected' : ''}>Nữ</option></select></label>
        <label class="f">Năm sinh người ấy (nếu có)<input name="b" type="number" value="${b}"></label>
        <input type="hidden" name="t" value="duyen">
        <div class="f" style="justify-content:flex-end"><button class="btn">Xem</button></div>
      </form></section><div id="out"></div>`;
    $('#f').addEventListener('submit', (e) => { e.preventDefault(); location.hash = '#/tuoi?' + new URLSearchParams(new FormData(e.target)); });
    if (!(a > 1900 && a < 2100)) return;
    const male = p.ga ? p.ga !== '0' : S.nam;
    const d = TuVi.tinhDuyen({ year: a, male }, curYear);
    let hop = '';
    if (b > 1900 && b < 2100) {
      const r = L.tuoiHop({ year: a, male }, { year: b, male: !male }, 'cuoi');
      const d2 = TuVi.tinhDuyen({ year: b, male: !male }, curYear);
      const msg = r.score >= 7.5 ? 'Hai người rất hợp nhau, dễ thấu hiểu và cùng chí hướng.' : r.score >= 5 ? 'Khá hợp. Những điểm khác biệt có thể bù trừ nếu biết lắng nghe, nhường nhịn.' : 'Có nhiều điểm khác nhau. Tình cảm bền hay không nằm ở sự chân thành và bao dung của cả hai.';
      hop = `<h3>Hai người: ${L.canChiYear(a)} và ${L.canChiYear(b)} – ${r.score}/10</h3><p>${msg}</p>
        <ul class="list verdict">${r.items.map((i) => `<li><span class="${i.s === 2 ? 'ok' : i.s === 0 ? 'no' : ''}">${i.s === 2 ? '✓' : i.s === 0 ? '✗' : '•'}</span> ${esc(i.t)}</li>`).join('')}</ul>
        <p><b>Người ấy (mệnh ${d2.hanh}):</b> ${d2.tinhCach}</p>
        ${(() => { const chung = d.nams.filter((x) => d2.nams.some((y) => y.y === x.y)); return chung.length ? `<p><b>Năm thuận cho cả hai:</b> ${chung.map((x) => `${x.y} (${x.canChi})`).join(', ')}.</p>` : ''; })()}`;
    }
    $('#out').innerHTML = `<section class="card"><h2>Tuổi ${L.canChiYear(a)} – mệnh ${d.hanh}</h2>
      <p>${d.tinhCach}</p>
      <dl class="kv"><dt>Đào Hoa</dt><dd>cung ${d.daoHoa} – năm/tháng ${d.daoHoa} dễ có người để ý</dd>
        <dt>Hồng Loan</dt><dd>cung ${d.hongLoan} – năm ${d.hongLoan} dễ có chuyện cưới hỏi</dd>
        <dt>Thiên Hỷ</dt><dd>cung ${d.thienHy} – năm ${d.thienHy} có tin vui</dd></dl>
      <h3>Những năm thuận duyên sắp tới</h3>
      <ul>${d.nams.map((x) => `<li><b>${x.y} (${x.canChi})</b>: ${x.why.join('; ')}</li>`).join('') || '<li>Không có năm nổi bật trong 8 năm tới; duyên đến khi lòng sẵn sàng.</li>'}</ul>
      ${hop}
      <p class="small muted">Theo quan niệm dân gian, chỉ mang tính tham khảo. Muốn xem hai tuổi có nên cưới, dùng mục <a href="#/tuoi">Tuổi hợp</a>; chọn ngày cưới ở mục <a href="#/ngaytot?viec=cuoi">Ngày tốt</a>.</p></section>`;
  }

  // ===== Sổ giỗ =====
  function gioForm(g = {}) {
    return `<h2 style="margin-top:0">${g.id ? 'Sửa ngày giỗ' : 'Thêm ngày giỗ'}</h2>
      <form id="gf" class="fields" style="grid-template-columns:1fr 1fr">
        <label class="f" style="grid-column:1/-1">Tên người mất<input name="ten" required value="${esc(g.ten)}" placeholder="vd. Nguyễn Văn A"></label>
        <label class="f">Quan hệ<input name="quanHe" value="${esc(g.quanHe)}" placeholder="vd. Ông nội" list="qh"></label>
        <label class="f">Năm mất (âm, nếu nhớ)<input name="namMat" type="number" value="${esc(g.namMat)}"></label>
        <label class="f">Ngày giỗ (âm)<input name="ngay" type="number" min="1" max="30" required value="${esc(g.ngay)}"></label>
        <label class="f">Tháng giỗ (âm)<input name="thang" type="number" min="1" max="12" required value="${esc(g.thang)}"></label>
        <label class="f" style="grid-column:1/-1">Ghi chú<input name="ghiChu" value="${esc(g.ghiChu)}" placeholder="Nơi làm giỗ, người lo…"></label>
        <datalist id="qh">${['Cụ cố ông', 'Cụ cố bà', 'Ông nội', 'Bà nội', 'Ông ngoại', 'Bà ngoại', 'Bố', 'Mẹ', 'Bác', 'Chú', 'Cô', 'Anh', 'Chị'].map((x) => `<option value="${x}">`).join('')}</datalist>
        <div class="row" style="grid-column:1/-1"><button class="btn">Lưu</button><button type="button" class="btn plain" data-close>Huỷ</button></div>
      </form>`;
  }
  function editGio(id) {
    const g = G.find((x) => x.id === id) || {};
    openDlg(gioForm(g), (el) => {
      $('#gf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const o = Object.fromEntries(new FormData(e.target));
        o.ngay = +o.ngay; o.thang = +o.thang; o.namMat = o.namMat ? +o.namMat : '';
        if (g.id) Object.assign(g, o); else G.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...o });
        saveG(); dlg.close(); route(); toast('Đã lưu');
      });
    });
  }
  function b64enc(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); return decodeURIComponent(escape(atob(s))); }
  const NATIVE = window.AndroidBridge || null; // có khi chạy trong app Android
  function toB64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function download(name, data, type) {
    if (NATIVE) {
      const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
      NATIVE.saveFile(name, toB64(bytes), type);
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Đã tải tệp ' + name);
  }
  async function copyText(t) {
    if (NATIVE) { NATIVE.copyText(t); return true; }
    try { await navigator.clipboard.writeText(t); return true; } catch { return false; }
  }
  const printPage = () => (NATIVE ? NATIVE.print() : window.print());
  const downloadXlsx = (name, sheets) => download(name, XLSX.build(sheets), XLSX.MIME);
  const dmy = (a) => `${pad(a[0])}/${pad(a[1])}/${a[2]}`;

  // ===== Xuất Excel =====
  function exportYear(y) {
    const rows = [['Ngày dương', 'Thứ', 'Ngày âm', 'Tháng âm', 'Năm âm', 'Ngày (can chi)', 'Tháng (can chi)', 'Năm (can chi)', 'Hoàng/Hắc đạo', 'Thần', 'Trực', 'Tiết khí', 'Giờ tốt', 'Ngày kỵ', 'Ngày lễ', 'Ngày giỗ']];
    const start = L.jdFromDate(1, 1, y), end = L.jdFromDate(31, 12, y);
    for (let jd = start; jd <= end; jd++) {
      const a = L.jdToDate(jd), i = L.dayInfo(...a);
      rows.push([dmy(a), THU[i.solar.weekday], i.lunar.day, i.lunar.month + (i.lunar.leap ? ' (nhuận)' : ''), i.lunar.year, i.canChiDay, i.canChiMonth, i.canChiYear,
        i.hoangDao ? 'Hoàng đạo' : 'Hắc đạo', i.than, i.truc, i.tietKhi + (i.tietKhiStart ? ' (bắt đầu)' : ''),
        i.gio.filter((h) => h.good).map((h) => `${h.chi} (${h.range})`).join(', '), i.badDays.join(', '), L.holidays(i).join(', '),
        gioOnDate(...a).map((g) => `${g.quanHe} ${g.ten}`.trim()).join(', ')]);
    }
    const le = [['Ngày dương', 'Thứ', 'Ngày âm', 'Ngày lễ']];
    rows.slice(1).forEach((r) => { if (r[14]) le.push([r[0], r[1], `${r[2]}/${r[3]}`, r[14]]); });
    downloadXlsx(`lich-am-${y}.xlsx`, [
      { name: `Lịch ${y}`, cols: [12, 10, 8, 11, 8, 14, 14, 14, 13, 12, 8, 14, 46, 22, 22, 26], rows },
      { name: `Ngày lễ ${y}`, cols: [12, 10, 10, 30], rows: le },
    ]);
  }
  function exportGio() {
    const ly0 = L.solar2lunar(...todayArr()).year;
    const so = [['STT', 'Quan hệ', 'Họ tên', 'Ngày giỗ (âm)', 'Tháng giỗ (âm)', 'Năm mất (âm)', 'Lần giỗ tới', 'Ngày dương lần tới', 'Thứ', 'Còn (ngày)', 'Ghi chú']];
    G.map((g) => ({ g, n: nextGio(g) })).sort((a, b) => (a.n ? a.n.days : 1e9) - (b.n ? b.n.days : 1e9)).forEach(({ g, n }, i) => {
      so.push([i + 1, g.quanHe, g.ten, +g.ngay, +g.thang, g.namMat || '', g.namMat && n ? n.lunarYear - g.namMat : '', n ? dmy(n.date) : '', n ? THU[new Date(n.date[2], n.date[1] - 1, n.date[0]).getDay()] : '', n ? n.days : '', g.ghiChu]);
    });
    const lich = [['Năm âm', 'Năm (can chi)', 'Ngày dương', 'Thứ', 'Ngày âm', 'Quan hệ', 'Họ tên', 'Giỗ lần', 'Ghi chú']];
    const ev = [];
    for (const g of G) for (let y = ly0; y < ly0 + 10; y++) {
      const r = L.lunar2solarSafe(+g.ngay, +g.thang, y, 0); if (!r) continue;
      ev.push({ jd: L.jdFromDate(...r), row: [y, L.canChiYear(y), dmy(r), THU[new Date(r[2], r[1] - 1, r[0]).getDay()], `${g.ngay}/${g.thang}`, g.quanHe, g.ten, g.namMat ? y - g.namMat : '', g.ghiChu] });
    }
    ev.sort((a, b) => a.jd - b.jd).forEach((e) => lich.push(e.row));
    downloadXlsx('so-gio.xlsx', [
      { name: 'Sổ giỗ', cols: [6, 14, 26, 13, 14, 13, 11, 18, 10, 10, 30], rows: so },
      { name: 'Lịch giỗ 10 năm', cols: [9, 14, 12, 10, 9, 14, 26, 9, 30], rows: lich },
    ]);
  }
  function mergeGio(list) {
    let n = 0;
    for (const g of list) {
      if (!g || !g.ten || !g.ngay || !g.thang) continue;
      if (G.some((x) => x.ten === g.ten && +x.ngay === +g.ngay && +x.thang === +g.thang)) continue;
      G.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ten: String(g.ten), quanHe: String(g.quanHe || ''), ngay: +g.ngay, thang: +g.thang, namMat: g.namMat ? +g.namMat : '', ghiChu: String(g.ghiChu || '') });
      n++;
    }
    saveG(); return n;
  }
  function makeIcs() {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lich Gia Dinh//VI', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Sổ giỗ'];
    const ly0 = L.solar2lunar(...todayArr()).year;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const n = Math.max(0, +S.nhacTruoc || 0);
    for (const g of G) for (let y = ly0; y < ly0 + 10; y++) {
      const r = L.lunar2solarSafe(+g.ngay, +g.thang, y, 0); if (!r) continue;
      const nx = L.jdToDate(L.jdFromDate(...r) + 1);
      const dt = (a) => `${a[2]}${pad(a[1])}${pad(a[0])}`;
      const lan = g.namMat ? ` (giỗ lần ${y - g.namMat})` : '';
      lines.push('BEGIN:VEVENT', `UID:${g.id}-${y}@lich-gia-dinh`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${dt(r)}`, `DTEND;VALUE=DATE:${dt(nx)}`,
        `SUMMARY:Giỗ ${(g.quanHe ? g.quanHe + ' ' : '') + g.ten}${lan}`.replace(/[,;]/g, '\\$&'),
        `DESCRIPTION:Ngày ${g.ngay} tháng ${g.thang} âm lịch năm ${L.canChiYear(y)}${g.ghiChu ? '. ' + g.ghiChu : ''}`.replace(/[,;]/g, '\\$&'));
      if (n > 0) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Sắp đến ngày giỗ', `TRIGGER:-P${n}D`, 'END:VALARM');
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hôm nay là ngày giỗ', 'TRIGGER:-PT16H', 'END:VALARM', 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }
  function viewGio() {
    const items = G.map((g) => ({ g, n: nextGio(g) })).sort((a, b) => (a.n ? a.n.days : 1e9) - (b.n ? b.n.days : 1e9));
    const notif = 'Notification' in window ? Notification.permission : 'unsupported';
    view.innerHTML = `<section class="card">
      <div class="row"><h2 style="margin:0" class="grow">Sổ giỗ nhà mình (${G.length})</h2><button class="btn" id="add">＋ Thêm ngày giỗ</button></div>
      <ul class="list" style="margin-top:8px">${items.map(({ g, n }) => {
        const lan = g.namMat && n ? ` · giỗ lần ${n.lunarYear - g.namMat}` : '';
        const when = n ? (n.days === 0 ? '<span class="pill bad">Hôm nay</span>' : n.days === 1 ? '<span class="pill bad">Ngày mai</span>' : `<span class="pill ${n.days <= 7 ? 'bad' : 'gold'}">Còn ${n.days} ngày</span>`) : '';
        return `<li><div class="date-box"><div class="d">${g.ngay}/${g.thang}</div><div class="m">âm lịch</div></div>
          <div class="grow"><b>${esc(g.quanHe)} ${esc(g.ten)}</b> ${when}<br>
            <span class="small">${n ? `Năm nay: ${THU[new Date(n.date[2], n.date[1] - 1, n.date[0]).getDay()]}, ${n.date[0]}/${n.date[1]}/${n.date[2]}` : ''}${lan}${g.ghiChu ? ' · ' + esc(g.ghiChu) : ''}</span></div>
          <a class="btn plain sm" href="#/vankhan?bai=gio&id=${g.id}${n ? '&d=' + iso(...n.date) : ''}">Văn khấn</a>
          <button class="btn plain sm" data-edit="${g.id}">Sửa</button><button class="btn plain sm" data-del="${g.id}" aria-label="Xoá">✕</button></li>`;
      }).join('') || '<li class="muted">Chưa có ngày giỗ nào. Bấm "Thêm ngày giỗ" để bắt đầu.</li>'}</ul></section>
      <div class="grid2">
        <section class="card"><h2>Nhắc ngày giỗ</h2>
          <p>Nhắc trước <select id="nhac" style="width:auto">${[0, 1, 2, 3, 5, 7, 10].map((x) => `<option value="${x}" ${+S.nhacTruoc === x ? 'selected' : ''}>${x === 0 ? 'đúng ngày' : x + ' ngày'}</option>`).join('')}</select></p>
          <p><b>Cách chắc chắn nhất:</b> thêm sổ giỗ vào lịch của điện thoại/máy tính (Google Calendar, lịch iPhone, Outlook). Lịch sẽ tự báo kể cả khi không mở app.</p>
          <button class="btn" id="ics" ${G.length ? '' : 'disabled'}>📅 Thêm vào lịch máy (10 năm tới)</button>
          <p class="small muted" style="margin-top:12px">Thông báo của app: ${NATIVE ? (NATIVE.canNotify() ? '<span class="ok">đã bật</span> – điện thoại tự nhắc lúc 7 giờ sáng, kể cả khi không mở app.' : '<button class="btn ghost sm" id="notif">Bật thông báo</button>') : notif === 'granted' ? '<span class="ok">đã bật</span> – app nhắc khi bạn mở app (và chạy nền trên Android nếu trình duyệt hỗ trợ).' : notif === 'unsupported' ? 'trình duyệt này không hỗ trợ.' : `<button class="btn ghost sm" id="notif">Bật thông báo</button>`}</p>
        </section>
        <section class="card"><h2>Chia sẻ & sao lưu</h2>
          <p>Sổ giỗ chỉ lưu trên máy này, người khác không xem được.</p>
          <div class="row">
            <button class="btn" id="share" ${G.length ? '' : 'disabled'}>🔗 Gửi link cho anh chị em</button>
            <button class="btn plain" id="xls" ${G.length ? '' : 'disabled'}>📊 Xuất Excel</button>
            <button class="btn plain" id="exp" ${G.length ? '' : 'disabled'}>⬇ Tải bản sao lưu</button>
            <label class="btn plain">⬆ Mở tệp sao lưu<input type="file" id="imp" accept="application/json,.json" hidden></label>
            <button class="btn plain" id="print" ${G.length ? '' : 'disabled'}>🖨 In sổ giỗ</button>
          </div>
        </section>
      </div>`;
    $('#add').onclick = () => editGio();
    view.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => editGio(b.dataset.edit)));
    view.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
      const g = G.find((x) => x.id === b.dataset.del);
      openDlg(`<h2 style="margin-top:0">Xoá ngày giỗ?</h2><p>Xoá ngày giỗ của <b>${esc(g.quanHe)} ${esc(g.ten)}</b> khỏi sổ. Không hoàn tác được (trừ khi đã tải bản sao lưu).</p>
        <div class="row"><button class="btn" id="yes">Xoá</button><button class="btn plain" data-close>Không</button></div>`, (el) => {
        $('#yes', el).onclick = () => { G = G.filter((x) => x.id !== g.id); saveG(); dlg.close(); route(); toast('Đã xoá'); };
      });
    }));
    $('#nhac').onchange = (e) => { S.nhacTruoc = +e.target.value; saveS(); toast('Đã lưu'); };
    $('#ics').onclick = () => download('so-gio.ics', makeIcs(), 'text/calendar');
    $('#xls').onclick = exportGio;
    const nb = $('#notif');
    if (nb) nb.onclick = async () => {
      if (NATIVE) { NATIVE.requestNotify(); setTimeout(() => { syncNative(); route(); }, 1500); return; }
      const r = await Notification.requestPermission(); if (r === 'granted') { await registerPeriodic(); checkReminders(true); } route();
    };
    $('#share').onclick = async () => {
      const base = S.webUrl || (/^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname : '') || SITE_URL;
      if (!base) { // app cài trên máy (Windows/Android): gửi danh sách dạng chữ + gợi ý gửi tệp Excel
        const text = 'Sổ giỗ nhà mình:\n' + G.map((g) => `- ${g.quanHe} ${g.ten}: ngày ${g.ngay}/${g.thang} âm lịch${g.namMat ? ' (mất năm ' + g.namMat + ')' : ''}`).join('\n');
        if (NATIVE) { NATIVE.shareText('Sổ giỗ nhà mình', text); return; }
        if (await copyText(text)) toast('Đã chép danh sách giỗ, dán vào Zalo/Messenger để gửi'); else toast('Không chép được');
        return;
      }
      const url = base + '?share=' + b64enc(JSON.stringify(G.map(({ ten, quanHe, ngay, thang, namMat, ghiChu }) => ({ ten, quanHe, ngay, thang, namMat, ghiChu }))));
      if (navigator.share) { try { await navigator.share({ title: 'Sổ giỗ nhà mình', text: 'Sổ giỗ của gia đình, mở link để thêm vào máy:', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      if (await copyText(url)) toast('Đã chép link, dán vào Zalo/Messenger để gửi');
      else { openDlg(`<h2 style="margin-top:0">Link sổ giỗ</h2><textarea readonly style="width:100%">${esc(url)}</textarea><button class="btn plain" data-close>Đóng</button>`); }
    };
    $('#exp').onclick = () => download('so-gio-sao-luu.json', JSON.stringify({ app: 'lich-gia-dinh', v: 1, gio: G }, null, 2), 'application/json');
    $('#imp').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { const j = JSON.parse(await f.text()); const n = mergeGio(Array.isArray(j) ? j : j.gio || []); toast(`Đã thêm ${n} ngày giỗ`); route(); }
      catch { toast('Tệp không đúng định dạng'); }
    };
    $('#print').onclick = printPage;
  }

  // ===== Văn khấn =====
  function viewVanKhan(p) {
    const key = VK.BAI[p.bai] ? p.bai : 'ram';
    const bai = VK.BAI[key];
    const g = p.id ? G.find((x) => x.id === p.id) : null;
    const date = parseIso(p.d) || todayArr();
    let info = L.dayInfo(...date);
    // Văn khấn cáo giỗ: ngày trước ngày giỗ
    const curYear = L.solar2lunar(...todayArr()).year;
    const vars = () => {
      const f = $('#vf');
      const v = Object.fromEntries(new FormData(f));
      const a = parseIso(v.d) || date; info = L.dayInfo(...a);
      v.ngayAm = lunarLong(info.lunar);
      v.namAm = info.canChiYear;
      return v;
    };
    view.innerHTML = `<section class="card no-print"><h2>Văn khấn</h2>
      <form id="vf" class="fields">
        <label class="f" style="grid-column:1/-1">Bài khấn (${Object.keys(VK.BAI).length} bài)<select name="bai">${VK.NHOM.map((n) => `<optgroup label="${esc(n)}">${Object.entries(VK.BAI).filter(([, b]) => b.nhom === n).map(([k, b]) => `<option value="${k}" ${k === key ? 'selected' : ''}>${esc(b.ten)}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <label class="f">Ngày khấn (dương lịch)<input type="date" name="d" value="${iso(...date)}"><span id="vk-am"></span></label>
        <label class="f">Tên người khấn<input name="ten" value="${esc(S.ten)}"></label>
        <label class="f">Địa chỉ<input name="diaChi" value="${esc(S.diaChi)}"></label>
        ${(bai.fields || []).map((fk) => {
          if (fk === 'sao') return `<label class="f">Sao chiếu mệnh<select name="sao">${Object.keys(L.SAO).map((s) => `<option ${s === (p.sao || (S.namSinh ? L.vanHan(+S.namSinh, S.nam, curYear).sao.name : '')) ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`;
          const def = { ho: ['Họ của dòng họ', S.ho], nguoiGio: ['Tên người đã khuất', g ? g.ten : ''], quanHe: ['Quan hệ (vd. Hiển khảo / Ông nội)', g ? g.quanHe : ''], viec: [bai.viecLabel || 'Nội dung việc', ''], tenTre: ['Tên cháu bé', ''], noi: [bai.noiLabel || 'Nơi làm lễ', ''] }[fk];
          return def ? `<label class="f">${esc(def[0])}<input name="${fk}" value="${esc(def[1])}"></label>` : '';
        }).join('')}
      </form></section>
      <section class="card">
        <div class="row no-print" style="margin-bottom:10px">
          <button class="btn" id="big">🔍 Đọc chữ thật to</button>
          <button class="btn plain" id="copy">Sao chép</button>
          <button class="btn plain" id="prt">In</button>
        </div>
        <div class="tts no-print" id="tts">
          <div class="row">
            <button class="btn" id="tts-play">🔊 Nghe đọc văn khấn</button>
            <button class="btn plain" id="tts-stop" hidden>⏹ Dừng</button>
          </div>
          <div class="fields" style="margin-top:8px">
            <label class="f">Giọng đọc<select id="tts-voice"><option value="">Đang tìm giọng…</option></select></label>
            <label class="f">Nhịp đọc theo vùng<select id="tts-vung"><option value="bac">Miền Bắc – trang nghiêm</option><option value="trung">Miền Trung – chậm rãi</option><option value="nam">Miền Nam – nhẹ nhàng</option></select></label>
            <label class="f">Tốc độ đọc<select id="tts-toc">${[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((x) => `<option value="${x}">${String(x).replace('.', ',')}×${x === 1 ? ' – bình thường' : x < 1 ? ' – chậm' : ''}</option>`).join('')}</select></label>
            <label class="f">Sắc thái giọng<select id="tts-sac"><option value="tram">Trầm ấm</option><option value="am">Ấm áp</option><option value="thuong">Bình thường</option><option value="sang">Trong sáng</option><option value="cao">Cao, thanh</option></select></label>
          </div>
          <p class="small muted" id="tts-note"></p>
        </div>
        <h2 id="vk-title"></h2>
        <div class="prayer" id="vk-text"></div>
      </section>
      <section class="card"><h2>Sắm lễ</h2>
        <div class="row no-print" style="margin-bottom:8px">${[['bac', 'Miền Bắc'], ['trung', 'Miền Trung'], ['nam', 'Miền Nam']].map(([k, t]) => `<button class="btn ${S.vung === k ? '' : 'plain'} sm" data-vung="${k}">${t}</button>`).join('')}</div>
        ${bai.le ? `<p><b>Riêng lễ này:</b> ${esc(bai.le)}</p>` : ''}
        <p>${VK.SAM_LE[S.vung] || VK.SAM_LE.bac}</p>
        <p class="small muted">Lễ vật quý ở lòng thành, tùy điều kiện từng nhà.</p></section>`;
    const render = () => {
      const v = vars();
      const b = VK.BAI[v.bai];
      if (v.bai !== key) { location.hash = '#/vankhan?' + new URLSearchParams({ bai: v.bai, d: v.d || '' }); return; }
      $('#vk-am').textContent = `Âm lịch: ${v.ngayAm}, năm ${v.namAm}`;
      $('#vk-title').textContent = b.ten;
      if (window.DocKhan && DocKhan.status() !== 'idle') DocKhan.stop();
      $('#vk-text').innerHTML = b.text(v).split('\n').map((ln, i) => `<span class="ln" data-i="${i}">${esc(ln)}</span>`).join('\n');
    };
    $('#vf').addEventListener('input', render);
    $('#vf').addEventListener('change', render);
    render();

    // ----- Nghe đọc văn khấn -----
    const DK = window.DocKhan;
    const playBtns = () => document.querySelectorAll('#tts-play, .reading .tts-play');
    const setUi = (st) => {
      playBtns().forEach((b) => (b.textContent = st === 'speaking' ? '⏸ Tạm dừng' : st === 'paused' ? '▶ Đọc tiếp' : '🔊 Nghe đọc văn khấn'));
      document.querySelectorAll('#tts-stop, .reading .tts-stop').forEach((b) => (b.hidden = st === 'idle'));
    };
    const onLine = (i) => {
      document.querySelectorAll('.ln.speaking').forEach((e) => e.classList.remove('speaking'));
      if (i < 0) return;
      document.querySelectorAll(`.ln[data-i="${i}"]`).forEach((e) => { e.classList.add('speaking'); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    };
    let curLine = 0;
    const ttsOpts = (fromLine) => ({ vung: $('#tts-vung').value, tocDo: $('#tts-toc').value, sacThai: $('#tts-sac').value, voice: $('#tts-voice').value, fromLine, onLine: (i) => { if (i >= 0) curLine = i; onLine(i); }, onEnd: () => setUi('idle') });
    const toggle = () => {
      const st = DK.status();
      if (st === 'speaking') { DK.pause(); setUi('paused'); }
      else if (st === 'paused') { DK.resume(); setUi('speaking'); }
      else { curLine = 0; DK.speak($('#vk-text').textContent.split('\n'), ttsOpts(0)); setUi('speaking'); }
    };
    if (!DK || !DK.supported()) {
      $('#tts').innerHTML = '<p class="small muted">Thiết bị này chưa hỗ trợ đọc bằng giọng nói.</p>';
    } else {
      const tts = S.tts || {};
      $('#tts-vung').value = tts.vung || S.vung || 'bac';
      $('#tts-toc').value = String({ cham: 0.75, vua: 1, nhanh: 1.25 }[tts.toc] || tts.toc || 1);
      if (!$('#tts-toc').value) $('#tts-toc').value = '1';
      $('#tts-sac').value = tts.sac || 'thuong';
      DK.voices().then((list) => {
        const sel = $('#tts-voice'); if (!sel) return;
        if (!list.length) {
          sel.innerHTML = '<option value="">Giọng mặc định của máy</option>';
          if (!DK.native) $('#tts-play').disabled = true; // không có giọng Việt thì đọc sẽ sai giọng
          $('#tts-note').innerHTML = DK.native
            ? 'Máy chưa có giọng tiếng Việt. Vào <b>Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra chuyển văn bản thành giọng nói</b>, chọn Google và tải dữ liệu giọng <b>Tiếng Việt</b>.'
            : 'Máy chưa có giọng tiếng Việt. Trên Windows: <b>Cài đặt → Thời gian và ngôn ngữ → Giọng nói → Thêm giọng nói → Tiếng Việt</b>. Trình duyệt Edge có sẵn giọng HoaiMy, NamMinh tự nhiên khi có mạng.';
          return;
        }
        sel.innerHTML = list.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}${x.local === false ? ' (cần mạng)' : ''}</option>`).join('');
        sel.value = list.some((x) => x.id === tts.voice) ? tts.voice : DK.defaultVoice(list, tts.gioi);
        $('#tts-note').textContent = 'Lời khấn được đọc theo nhịp khấn: câu "Nam mô A Di Đà Phật" đọc đủ 3 lần, câu xưng niệm đọc chậm, nghỉ giữa các đoạn. Dòng đang đọc được tô màu.';
      });
      const save = () => { S.tts = { vung: $('#tts-vung').value, toc: $('#tts-toc').value, sac: $('#tts-sac').value, voice: $('#tts-voice').value }; localStorage.setItem('lgd.settings', JSON.stringify(S)); };
      // Đổi tốc độ / giọng khi đang đọc: đọc tiếp ngay từ dòng hiện tại với cài đặt mới
      ['#tts-vung', '#tts-toc', '#tts-sac', '#tts-voice'].forEach((s) => $(s).addEventListener('change', () => {
        save();
        if (DK.status() === 'speaking') { DK.speak($('#vk-text').textContent.split('\n'), ttsOpts(curLine)); setUi('speaking'); }
        else if (DK.status() === 'paused') { DK.stop(); setUi('idle'); }
      }));
      $('#tts-play').onclick = toggle;
      $('#tts-stop').onclick = () => { DK.stop(); setUi('idle'); };
      window.addEventListener('hashchange', () => { if (DK.status() !== 'idle') DK.stop(); }, { once: true });
    }

    $('#big').onclick = () => {
      const ov = document.createElement('div');
      ov.className = 'reading';
      const canSpeak = DK && DK.supported();
      ov.innerHTML = `<div class="reading-bar">${canSpeak ? '<button class="btn tts-play">🔊 Nghe đọc văn khấn</button><button class="btn plain tts-stop" hidden>⏹ Dừng</button>' : ''}<span class="spacer"></span><button class="btn close">✕ Đóng</button></div><div class="prayer"></div>`;
      $('.prayer', ov).innerHTML = $('#vk-text').innerHTML;
      document.body.appendChild(ov);
      if (canSpeak) { $('.tts-play', ov).onclick = toggle; $('.tts-stop', ov).onclick = () => { DK.stop(); setUi('idle'); }; setUi(DK.status()); }
      $('.close', ov).onclick = () => ov.remove();
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { $('.close', ov).addEventListener('click', () => w.release()); }).catch(() => {});
    };
    $('#copy').onclick = async () => toast(await copyText($('#vk-text').textContent) ? 'Đã sao chép' : 'Không sao chép được');
    $('#prt').onclick = printPage;
    view.querySelectorAll('[data-vung]').forEach((b) => (b.onclick = () => { S.vung = b.dataset.vung; saveS(); const sc = window.scrollY; route(); window.scrollTo(0, sc); }));
  }

  // ===== Cài đặt =====
  const swatches = (name) => Object.entries(THEMES).map(([k, [ten, a, b]]) =>
    `<label><input type="radio" name="${name}" value="${k}"><span><i style="background:linear-gradient(135deg,${a},${b})"></i>${ten}</span></label>`).join('');
  function openSettings() {
    openDlg(`<h2 style="margin-top:0">Cài đặt</h2>
      <form id="sf" class="fields" style="grid-template-columns:1fr 1fr">
        <label class="f">Cỡ chữ<select name="font"><option value="1">Vừa</option><option value="2">Lớn</option><option value="3">Rất lớn</option></select></label>
        <label class="check" style="align-self:end"><input type="checkbox" name="contrast"> Tương phản cao</label>
        <fieldset class="f" style="grid-column:1/-1;border:0;padding:0;margin:0"><legend style="font-weight:600;margin-bottom:6px">Màu giao diện</legend>
          <div class="swatches">${swatches('theme')}</div></fieldset>
        <fieldset class="f" style="grid-column:1/-1;border:0;padding:0;margin:0"><legend style="font-weight:600;margin-bottom:6px">Màu nền tiện ích ghim màn hình</legend>
          <div class="swatches">${swatches('wTheme')}</div><span>Áp dụng cho tiện ích Android và lịch mini. Lịch để bàn Windows: chuột phải → Màu nền.</span></fieldset>
        <label class="f" style="grid-column:1/-1">Tên người khấn<input name="ten" placeholder="Dùng điền sẵn vào văn khấn"></label>
        <label class="f">Họ của dòng họ<input name="ho" placeholder="vd. Nguyễn"></label>
        <label class="f">Năm sinh (âm lịch)<input name="namSinh" type="number"></label>
        <label class="f">Giới tính<select name="nam"><option value="1">Nam</option><option value="0">Nữ</option></select></label>
        <label class="f">Phong tục<select name="vung"><option value="bac">Miền Bắc</option><option value="trung">Miền Trung</option><option value="nam">Miền Nam</option></select></label>
        <label class="f" style="grid-column:1/-1">Địa chỉ<input name="diaChi"></label>
        <label class="f" style="grid-column:1/-1">Địa chỉ web của app (nếu đã đưa lên mạng)<input name="webUrl" type="url" placeholder="https://…"><span>Dùng để tạo link gửi sổ giỗ cho người khác</span></label>
        <p class="small muted" style="grid-column:1/-1">Mọi thông tin chỉ lưu trên máy này.</p>
        <div class="row" style="grid-column:1/-1"><button class="btn">Lưu</button><button type="button" class="btn plain" data-close>Đóng</button></div>
      </form>`, (el) => {
      const f = $('#sf', el);
      f.font.value = S.font; f.contrast.checked = !!S.contrast; f.ten.value = S.ten; f.ho.value = S.ho; f.namSinh.value = S.namSinh;
      f.nam.value = S.nam ? '1' : '0'; f.vung.value = S.vung; f.diaChi.value = S.diaChi; f.webUrl.value = S.webUrl || '';
      f.theme.value = S.theme || 'do'; f.wTheme.value = S.wTheme || 'do';
      f.font.onchange = () => { document.documentElement.dataset.font = f.font.value; };
      f.querySelectorAll('[name=theme]').forEach((r) => (r.onchange = () => { document.documentElement.dataset.theme = f.theme.value; }));
      f.contrast.onchange = () => { document.documentElement.dataset.contrast = f.contrast.checked ? '1' : '0'; };
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        Object.assign(S, { font: f.font.value, contrast: f.contrast.checked, theme: f.theme.value, wTheme: f.wTheme.value, ten: f.ten.value.trim(), ho: f.ho.value.trim(), namSinh: f.namSinh.value, nam: f.nam.value === '1', vung: f.vung.value, diaChi: f.diaChi.value.trim(), webUrl: /^https:\/\//.test(f.webUrl.value.trim()) ? f.webUrl.value.trim().replace(/[?#].*$/, '') : '' });
        saveS(); dlg.close(); route(); toast('Đã lưu cài đặt');
      });
    });
    dlg.addEventListener('close', applySettings, { once: true });
  }
  $('#btn-settings').onclick = openSettings;

  // ===== Nhắc giỗ, service worker =====
  /** App Android: gửi lịch nhắc (13 tháng tới) cho điện thoại tự báo lúc 7 giờ sáng */
  function syncNative() {
    if (!NATIVE) return;
    const n = +S.nhacTruoc || 0, t0 = todayArr(), jd0 = L.jdFromDate(...t0), ly = L.solar2lunar(...t0).year;
    const list = [];
    for (const g of G) for (const y of [ly - 1, ly, ly + 1, ly + 2]) {
      const r = L.lunar2solarSafe(+g.ngay, +g.thang, y, 0); if (!r) continue;
      const jd = L.jdFromDate(...r); if (jd < jd0 || jd > jd0 + 400) continue;
      const who = `${g.quanHe} ${g.ten}`.trim();
      const at = (d) => new Date(d[2], d[1] - 1, d[0], 7, 0, 0).getTime();
      list.push({ id: `${g.id}-${y}-0`, time: at(r), title: 'Hôm nay là ngày giỗ', body: `Giỗ ${who} (${g.ngay}/${g.thang} âm lịch)` });
      if (n > 0) list.push({ id: `${g.id}-${y}-${n}`, time: at(L.jdToDate(jd - n)), title: `Còn ${n} ngày đến ngày giỗ`, body: `Giỗ ${who} vào ${r[0]}/${r[1]}/${r[2]}` });
    }
    try { NATIVE.setReminders(JSON.stringify(list.filter((x) => x.time > Date.now()))); } catch { /* bỏ qua */ }
  }
  async function syncSW() {
    syncNative();
  // App Windows: báo cho máy chủ nội bộ biết cửa sổ app vẫn đang mở
  if (location.hostname === '127.0.0.1' && location.port === '47815') {
    const ping = () => fetch('/__ping', { cache: 'no-store' }).catch(() => {});
    ping(); setInterval(ping, 20000);
  }
    if (!('caches' in window)) return;
    try { const c = await caches.open('lgd-data'); await c.put('/__lgd-data.json', new Response(JSON.stringify({ gio: G, nhacTruoc: +S.nhacTruoc || 0 }), { headers: { 'content-type': 'application/json' } })); } catch { /* bỏ qua */ }
  }
  async function registerPeriodic() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('periodicSync' in reg) await reg.periodicSync.register('nhac-gio', { minInterval: 12 * 60 * 60 * 1000 });
    } catch { /* không hỗ trợ */ }
  }
  async function checkReminders(force) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const n = +S.nhacTruoc || 0;
    const key = 'lgd.notified.' + iso(...todayArr());
    if (!force && localStorage.getItem(key)) return;
    const due = G.map((g) => ({ g, x: nextGio(g) })).filter(({ x }) => x && (x.days === 0 || x.days === n || (x.days <= n && force)));
    localStorage.setItem(key, '1');
    if (!due.length) { if (force) toast('Đã bật thông báo'); return; }
    const body = due.map(({ g, x }) => `${x.days === 0 ? 'Hôm nay' : 'Còn ' + x.days + ' ngày'}: giỗ ${g.quanHe} ${g.ten} (${x.date[0]}/${x.date[1]})`).join('\n');
    try { const reg = await navigator.serviceWorker.ready; reg.showNotification('Nhắc ngày giỗ', { body, icon: 'icons/icon-192.png', tag: 'nhac-gio' }); }
    catch { new Notification('Nhắc ngày giỗ', { body }); }
  }

  // ===== Nhận sổ giỗ được chia sẻ =====
  function handleShare() {
    const sp = new URLSearchParams(location.search);
    const s = sp.get('share'); if (!s) return;
    history.replaceState(null, '', location.pathname + location.hash);
    let list;
    try { list = JSON.parse(b64dec(s)); if (!Array.isArray(list)) throw 0; } catch { toast('Link sổ giỗ bị lỗi'); return; }
    openDlg(`<h2 style="margin-top:0">Sổ giỗ được gửi cho bạn</h2><p>Có ${list.length} ngày giỗ:</p>
      <ul>${list.slice(0, 30).map((g) => `<li>${esc(g.quanHe)} ${esc(g.ten)} – ${+g.ngay}/${+g.thang} âm</li>`).join('')}</ul>
      <div class="row"><button class="btn" id="ok">Thêm vào sổ của tôi</button><button class="btn plain" data-close>Bỏ qua</button></div>`, (el) => {
      $('#ok', el).onclick = () => { const n = mergeGio(list); dlg.close(); location.hash = '#/gio'; route(); toast(`Đã thêm ${n} ngày giỗ`); };
    });
  }

  const VIEWS = { widget: viewWidget, homnay: viewHomNay, thang: viewThang, ngaytot: viewNgayTot, tuoi: viewTuoi, gio: viewGio, vankhan: viewVanKhan };
  route();
  handleShare();
  syncNative();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(() => { syncSW(); if (window.Notification && Notification.permission === 'granted') registerPeriodic(); }).catch(() => {});
  }
  checkReminders(false);
  // Tự làm mới khi qua ngày mới
  let lastDay = iso(...todayArr());
  setInterval(() => { const d = iso(...todayArr()); if (d !== lastDay) { lastDay = d; route(); checkReminders(false); } }, 60000);
})();
