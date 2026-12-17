/* Lõi lịch âm Việt Nam (múi giờ +7) và các phép tính tử vi phổ thông.
   Thuật toán đổi lịch dựa trên phương pháp thiên văn công khai của Hồ Ngọc Đức. */
(function (global) {
  'use strict';
  const TZ = 7;
  const INT = Math.floor;
  const PI = Math.PI;

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let b, c;
    if (jd > 2299160) { const a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function sunLongitudeRad(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L -= PI * 2 * INT(L / (PI * 2));
    return L;
  }
  const getSunLongitude = (jd) => INT(sunLongitudeRad(jd - 0.5 - TZ / 24) / PI * 6);
  const getNewMoonDay = (k) => INT(newMoon(k) + 0.5 + TZ / 24);
  function getLunarMonth11(yy) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k);
    if (getSunLongitude(nm) >= 9) nm = getNewMoonDay(k - 1);
    return nm;
  }
  function getLeapMonthOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i));
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  const cache11 = new Map();
  const m11 = (y) => { if (!cache11.has(y)) cache11.set(y, getLunarMonth11(y)); return cache11.get(y); };

  /** Dương → Âm: {day, month, year, leap, jd} */
  function solar2lunar(dd, mm, yy) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k);
    let a11 = m11(yy), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = m11(yy - 1); }
    else { lunarYear = yy + 1; b11 = m11(yy + 1); }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let leap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapDiff = getLeapMonthOffset(a11);
      if (diff >= leapDiff) { lunarMonth = diff + 10; if (diff === leapDiff) leap = 1; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    const nextStart = getNewMoonDay(INT((monthStart - 2415021.076998695) / 29.530588853 + 0.5) + 1);
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap, jd: dayNumber, monthLength: nextStart - monthStart };
  }
  /** Âm → Dương: [d, m, y] hoặc null nếu không có (vd. tháng nhuận không tồn tại) */
  function lunar2solar(ld, lm, ly, leap) {
    let a11, b11;
    if (lm < 11) { a11 = m11(ly - 1); b11 = m11(ly); } else { a11 = m11(ly); b11 = m11(ly + 1); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lm - 11; if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11);
      let leapMonth = leapOff - 2; if (leapMonth < 0) leapMonth += 12;
      if (leap && lm !== leapMonth) return null;
      if (leap || off >= leapOff) off += 1;
    } else if (leap) return null;
    const monthStart = getNewMoonDay(k + off);
    return jdToDate(monthStart + ld - 1);
  }
  /** Âm → Dương an toàn: nếu tháng chỉ có 29 ngày mà hỏi ngày 30 thì lấy ngày 29 */
  function lunar2solarSafe(ld, lm, ly, leap) {
    let r = lunar2solar(ld, lm, ly, leap);
    if (!r && leap) r = lunar2solar(ld, lm, ly, 0);
    if (!r) return null;
    if (ld === 30) {
      const back = solar2lunar(r[0], r[1], r[2]);
      if (back.day !== 30) { const jd = jdFromDate(r[0], r[1], r[2]) - 1; return jdToDate(jd); }
    }
    return r;
  }
  function leapMonthOfYear(ly) {
    for (let m = 1; m <= 12; m++) if (lunar2solar(1, m, ly, 1)) return m;
    return 0;
  }

  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  const GIO_RANGE = ['23h–1h', '1h–3h', '3h–5h', '5h–7h', '7h–9h', '9h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'];
  const TIET_KHI = ['Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí', 'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ', 'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết', 'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập'];
  const THAN = [
    { n: 'Thanh Long', g: 1 }, { n: 'Minh Đường', g: 1 }, { n: 'Thiên Hình', g: 0 }, { n: 'Chu Tước', g: 0 },
    { n: 'Kim Quỹ', g: 1 }, { n: 'Kim Đường', g: 1 }, { n: 'Bạch Hổ', g: 0 }, { n: 'Ngọc Đường', g: 1 },
    { n: 'Thiên Lao', g: 0 }, { n: 'Huyền Vũ', g: 0 }, { n: 'Tư Mệnh', g: 1 }, { n: 'Câu Trần', g: 0 }];
  const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
  const NAP_AM = ['Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa',
    'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ',
    'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc',
    'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim',
    'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy'];
  const HANH = ['Kim', 'Thủy', 'Mộc', 'Hỏa', 'Thổ']; // vòng tương sinh
  const THANG_AM = ['', 'Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười một', 'Chạp'];

  const canChiYear = (y) => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12];
  const chiOfYear = (y) => (y + 8) % 12;
  const canOfYear = (y) => (y + 6) % 10;
  const dayCan = (jd) => (jd + 9) % 10;
  const dayChi = (jd) => (jd + 1) % 12;
  const canChiDay = (jd) => CAN[dayCan(jd)] + ' ' + CHI[dayChi(jd)];
  const canChiMonth = (lm, ly) => CAN[(ly * 12 + lm + 3) % 10] + ' ' + CHI[(lm + 1) % 12];

  function sunDeg(jd) { return sunLongitudeRad(jd - 0.5 - TZ / 24 + 1) * 180 / PI; } // cuối ngày
  function tietKhi(jd) { return TIET_KHI[INT(sunDeg(jd) / 15)]; }
  /** Có phải ngày bắt đầu tiết khí mới không */
  function tietKhiStart(jd) {
    const a = INT(sunDeg(jd - 1) / 15), b = INT(sunDeg(jd) / 15);
    return a !== b ? TIET_KHI[b] : null;
  }
  /** Chi của tháng theo tiết khí (dùng cho 12 trực) */
  function monthChiByTiet(jd) {
    const d = sunDeg(jd);
    return (INT(((d - 315 + 360) % 360) / 30) + 2) % 12;
  }
  function truc(jd) { return TRUC[(dayChi(jd) - monthChiByTiet(jd) + 12) % 12]; }
  function thanNgay(jd, lunarMonth) {
    const start = ((lunarMonth - 1) % 6) * 2;
    return THAN[(dayChi(jd) - start + 12) % 12];
  }
  /** Giờ hoàng đạo: mảng 12 giờ {chi, range, than, good} */
  function gioTrongNgay(jd) {
    const startByChi = [8, 10, 0, 2, 4, 6];
    const s = startByChi[dayChi(jd) % 6];
    return CHI.map((c, h) => { const t = THAN[(h - s + 12) % 12]; return { chi: c, range: GIO_RANGE[h], than: t.n, good: !!t.g, idx: h }; });
  }
  const gioIndexNow = (hour) => INT(((hour + 1) % 24) / 2);

  // Ngày kỵ theo âm lịch
  const TAM_NUONG = [3, 7, 13, 18, 22, 27];
  const NGUYET_KY = [5, 14, 23];
  // Dương công kỵ nhật (13 ngày/năm, theo âm lịch: [tháng, ngày])
  const DUONG_CONG = [[1, 13], [2, 11], [3, 9], [4, 7], [5, 5], [6, 2], [7, 1], [7, 29], [8, 27], [9, 25], [10, 23], [11, 21], [12, 19]];

  /** Thông tin đầy đủ một ngày dương */
  function dayInfo(d, m, y) {
    const l = solar2lunar(d, m, y);
    const jd = l.jd;
    const than = thanNgay(jd, l.month);
    const bad = [];
    if (TAM_NUONG.includes(l.day)) bad.push('Tam nương');
    if (NGUYET_KY.includes(l.day)) bad.push('Nguyệt kỵ');
    if (DUONG_CONG.some(([mm, dd]) => mm === l.month && dd === l.day)) bad.push('Dương công kỵ');
    return {
      solar: { d, m, y, weekday: new Date(y, m - 1, d).getDay() },
      lunar: l,
      canChiDay: canChiDay(jd), canChiMonth: canChiMonth(l.month, l.year), canChiYear: canChiYear(l.year),
      dayChi: dayChi(jd), dayCan: dayCan(jd),
      than: than.n, hoangDao: !!than.g, truc: truc(jd), tietKhi: tietKhi(jd), tietKhiStart: tietKhiStart(jd),
      badDays: bad, gio: gioTrongNgay(jd),
    };
  }

  // ===== Tuổi, mệnh =====
  function napAm(year) { return NAP_AM[INT(((year - 4) % 60 + 60) % 60 / 2)]; }
  function hanhOfYear(year) { const n = napAm(year); return n.split(' ').pop(); }
  function hanhRelation(a, b) { // quan hệ từ a tới b
    const ia = HANH.indexOf(a), ib = HANH.indexOf(b);
    if (ia === ib) return 'binh';
    if ((ia + 1) % 5 === ib || (ib + 1) % 5 === ia) return 'sinh';
    return 'khac';
  }
  function digitSum(n) { while (n >= 10) n = String(n).split('').reduce((s, c) => s + +c, 0); return n; }
  const CUNG = ['', 'Khảm', 'Khôn', 'Chấn', 'Tốn', '', 'Càn', 'Đoài', 'Cấn', 'Ly'];
  function cungPhi(year, male) {
    const r = digitSum(year % 100);
    let k;
    if (year < 2000) k = male ? 10 - r : 5 + r; else k = male ? 9 - r : 6 + r;
    k = digitSum(k); if (k === 0) k = 9;
    if (k === 5) k = male ? 2 : 8;
    return { num: k, name: CUNG[k], group: [1, 3, 4, 9].includes(k) ? 'Đông tứ mệnh' : 'Tây tứ mệnh' };
  }
  function relCan(a, b) {
    const d = Math.abs(a - b);
    if (d === 5) return { s: 2, t: 'Thiên can tương hợp (' + CAN[a] + ' – ' + CAN[b] + ')' };
    if (d === 6) return { s: 0, t: 'Thiên can tương phá (' + CAN[a] + ' – ' + CAN[b] + ')' };
    return { s: 1, t: 'Thiên can bình hòa (' + CAN[a] + ' – ' + CAN[b] + ')' };
  }
  function relChi(a, b) {
    const pair = CHI[a] + ' – ' + CHI[b];
    if (a !== b && a % 4 === b % 4) return { s: 2, t: 'Địa chi Tam hợp (' + pair + ')' };
    if ((a + b) % 12 === 1) return { s: 2, t: 'Địa chi Lục hợp (' + pair + ')' };
    if (Math.abs(a - b) === 6) return { s: 0, t: 'Địa chi Lục xung (' + pair + ')' };
    if ((a + b) % 12 === 7) return { s: 0, t: 'Địa chi Lục hại (' + pair + ')' };
    if (a === b) return { s: 1, t: 'Cùng địa chi (' + pair + ')' };
    return { s: 1, t: 'Địa chi bình hòa (' + pair + ')' };
  }
  function relMenh(ya, yb) {
    const a = hanhOfYear(ya), b = hanhOfYear(yb), r = hanhRelation(a, b);
    const t = { sinh: 'tương sinh', binh: 'bình hòa', khac: 'tương khắc' }[r];
    return { s: r === 'sinh' ? 2 : r === 'binh' ? 1 : 0, t: 'Mệnh ' + a + ' và ' + b + ': ' + t };
  }
  /** Xem tuổi hợp. mode: 'cuoi' | 'lamAn' */
  function tuoiHop(p1, p2, mode) {
    const items = [];
    items.push(relMenh(p1.year, p2.year));
    items.push(relCan(canOfYear(p1.year), canOfYear(p2.year)));
    items.push(relChi(chiOfYear(p1.year), chiOfYear(p2.year)));
    if (mode === 'cuoi') {
      const c1 = cungPhi(p1.year, p1.male), c2 = cungPhi(p2.year, p2.male);
      const same = c1.group === c2.group;
      items.push({ s: same ? 2 : 0, t: 'Cung phi ' + c1.name + ' (' + c1.group + ') và ' + c2.name + ' (' + c2.group + '): ' + (same ? 'cùng nhóm, hợp' : 'khác nhóm, kém hợp') });
    }
    const max = items.length * 2, sum = items.reduce((s, i) => s + i.s, 0);
    const score = Math.round(sum / max * 100) / 10;
    return { items, score };
  }

  // ===== Vận hạn =====
  const SAO = {
    'La Hầu': { g: 0, ngay: 8, mau: 'vàng', d: 'Sao xấu với nam giới: dễ gặp chuyện thị phi, kiện tụng, buồn phiền; cẩn thận ăn nói và sức khỏe tai mắt.' },
    'Thổ Tú': { g: 1, ngay: 19, mau: 'vàng', d: 'Sao trung bình: dễ có chuyện tiểu nhân quấy phá, đi xa nên cẩn thận; gia đạo cần nhường nhịn.' },
    'Thủy Diệu': { g: 2, ngay: 21, mau: 'đen', d: 'Sao phúc lộc: tài lộc khá, nhưng nên tránh sông nước, nói năng cẩn trọng; nữ cần giữ sức khỏe.' },
    'Thái Bạch': { g: 0, ngay: 15, mau: 'trắng', d: 'Sao xấu về tiền bạc: dễ hao tài, nên tiết kiệm, tránh đầu tư lớn; chú ý sức khỏe.' },
    'Thái Dương': { g: 2, ngay: 27, mau: 'vàng', d: 'Sao tốt, nhất là với nam: công việc thuận, có quý nhân, dễ thăng tiến.' },
    'Vân Hán': { g: 1, ngay: 29, mau: 'đỏ', d: 'Sao trung bình: dễ nóng nảy, có chuyện cãi vã, giấy tờ; nên điềm tĩnh, tránh kiện cáo.' },
    'Kế Đô': { g: 0, ngay: 18, mau: 'vàng', d: 'Sao xấu, nhất là với nữ: dễ buồn phiền, ốm đau, chuyện gia đình không yên; nên làm việc thiện.' },
    'Thái Âm': { g: 2, ngay: 26, mau: 'vàng', d: 'Sao tốt, nhất là với nữ: tiền bạc, danh lợi hanh thông; nữ nên cẩn thận sinh nở, tháng 9 kém.' },
    'Mộc Đức': { g: 2, ngay: 25, mau: 'xanh', d: 'Sao tốt: gia đạo yên vui, làm ăn tiến triển, có tin vui về hôn nhân, con cái.' },
  };
  const SAO_NAM = ['La Hầu', 'Thổ Tú', 'Thủy Diệu', 'Thái Bạch', 'Thái Dương', 'Vân Hán', 'Kế Đô', 'Thái Âm', 'Mộc Đức'];
  const SAO_NU = ['Kế Đô', 'Vân Hán', 'Mộc Đức', 'Thái Âm', 'Thổ Tú', 'La Hầu', 'Thái Dương', 'Thái Bạch', 'Thủy Diệu'];
  const HOANG_OC = ['Nhất Cát', 'Nhì Nghi', 'Tam Địa Sát', 'Tứ Tấn Tài', 'Ngũ Thọ Tử', 'Lục Hoang Ốc'];
  const TAM_TAI = { 0: [2, 3, 4], 4: [2, 3, 4], 8: [2, 3, 4], 2: [8, 9, 10], 6: [8, 9, 10], 10: [8, 9, 10], 11: [5, 6, 7], 3: [5, 6, 7], 7: [5, 6, 7], 5: [11, 0, 1], 9: [11, 0, 1], 1: [11, 0, 1] };

  function tuoiMu(birthLunarYear, year) { return year - birthLunarYear + 1; }
  function kimLau(age) { const r = age % 9; const n = { 1: 'Kim lâu thân (hại bản thân)', 3: 'Kim lâu thê (hại vợ)', 6: 'Kim lâu tử (hại con)', 8: 'Kim lâu súc (hại vật nuôi, tài sản)' }; return n[r] || null; }
  function hoangOc(age) { const t = INT(age / 10), u = age % 10; if (t < 1) return null; const name = HOANG_OC[(t - 1 + u) % 6]; return { name, bad: ['Tam Địa Sát', 'Ngũ Thọ Tử', 'Lục Hoang Ốc'].includes(name) }; }
  function tamTai(birthYear, year) { return TAM_TAI[chiOfYear(birthYear)].includes(chiOfYear(year)); }
  function vanHan(birthYear, male, year) {
    const age = tuoiMu(birthYear, year);
    const saoName = (male ? SAO_NAM : SAO_NU)[((age - 1) % 9 + 9) % 9];
    const bc = chiOfYear(birthYear), yc = chiOfYear(year);
    let thaiTue = null;
    if (bc === yc) thaiTue = 'Năm tuổi – phạm Thái tuế (trực Thái tuế)';
    else if (Math.abs(bc - yc) === 6) thaiTue = 'Xung Thái tuế (tuổi ' + CHI[bc] + ' xung năm ' + CHI[yc] + ')';
    else if ((bc + yc) % 12 === 7) thaiTue = 'Hại Thái tuế (' + CHI[bc] + ' hại ' + CHI[yc] + ')';
    return { age, sao: { name: saoName, ...SAO[saoName] }, thaiTue, tamTai: tamTai(birthYear, year), kimLau: kimLau(age), hoangOc: hoangOc(age) };
  }

  // Ngày lễ
  const LE_DUONG = { '1/1': 'Tết Dương lịch', '14/2': 'Lễ Tình nhân', '8/3': 'Quốc tế Phụ nữ', '30/4': 'Giải phóng miền Nam', '1/5': 'Quốc tế Lao động', '1/6': 'Quốc tế Thiếu nhi', '2/9': 'Quốc khánh', '20/10': 'Phụ nữ Việt Nam', '20/11': 'Nhà giáo Việt Nam', '22/12': 'Thành lập QĐND', '24/12': 'Giáng sinh' };
  const LE_AM = { '1/1': 'Tết Nguyên đán', '2/1': 'Mùng 2 Tết', '3/1': 'Mùng 3 Tết', '15/1': 'Rằm tháng Giêng', '3/3': 'Tết Hàn thực', '10/3': 'Giỗ Tổ Hùng Vương', '15/4': 'Lễ Phật đản', '5/5': 'Tết Đoan ngọ', '15/7': 'Lễ Vu lan', '15/8': 'Tết Trung thu', '9/9': 'Tết Trùng cửu', '23/12': 'Ông Công Ông Táo' };
  function holidays(info) {
    const out = [];
    const s = LE_DUONG[info.solar.d + '/' + info.solar.m]; if (s) out.push(s);
    if (!info.lunar.leap) { const a = LE_AM[info.lunar.day + '/' + info.lunar.month]; if (a) out.push(a); }
    if (info.lunar.month === 12 && info.lunar.day === info.lunar.monthLength) out.push('Giao thừa');
    return out;
  }

  // ===== Lịch vạn niên =====
  /** Ngũ hành nạp âm của ngày (theo can chi ngày) */
  function napAmDay(jd) {
    const i = ((6 * dayCan(jd) - 5 * dayChi(jd)) % 60 + 60) % 60; // vị trí trong vòng Lục thập hoa giáp
    return NAP_AM[INT(i / 2)];
  }
  // Hướng xuất hành theo can ngày
  const HY_THAN = ['Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam', 'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam'];
  const TAI_THAN = ['Đông Nam', 'Đông Nam', 'Chính Đông', 'Chính Đông', 'Chính Bắc', 'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc'];
  function huongXuatHanh(jd) { const c = dayCan(jd); return { hyThan: HY_THAN[c], taiThan: TAI_THAN[c] }; }
  // Giờ xuất hành theo Lý Thuần Phong (Lục diệu: tháng, ngày, giờ âm lịch)
  const LUC_DIEU = [
    { n: 'Đại An', g: 1, d: 'Mọi việc yên ổn, cầu tài thuận lợi, đi đường bình an.' },
    { n: 'Lưu Niên', g: 0, d: 'Việc khó thành, mưu sự chậm trễ, nên kiên nhẫn.' },
    { n: 'Tốc Hỷ', g: 1, d: 'Có tin vui, đi sớm gặp may, cầu tài được.' },
    { n: 'Xích Khẩu', g: 0, d: 'Dễ cãi vã, thị phi; nên giữ lời ăn tiếng nói.' },
    { n: 'Tiểu Cát', g: 1, d: 'Gặp may, có quý nhân giúp đỡ, mọi việc hòa hợp.' },
    { n: 'Tuyệt Lộ', g: 0, d: 'Dễ mất mát, gặp trở ngại; nên tránh đi xa.' },
  ];
  function gioXuatHanh(lunarDay, lunarMonth) {
    return CHI.map((c, h) => ({ chi: c, range: GIO_RANGE[h], ...LUC_DIEU[(lunarMonth - 1 + lunarDay - 1 + h) % 6] }));
  }
  // Việc nên làm / nên tránh theo 12 trực
  const NEN_KIENG = {
    'Kiến': ['Xuất hành, nhậm chức, cầu tài, gặp gỡ', 'Động thổ, đào giếng, an táng'],
    'Trừ': ['Chữa bệnh, cúng giải hạn, dọn dẹp nhà cửa', 'Cưới hỏi, khai trương, đi xa'],
    'Mãn': ['Cầu tài, cúng tế, xuất hành, mở kho', 'Nhậm chức, kiện tụng, an táng'],
    'Bình': ['Sửa sang nhà cửa, đào mương, giao dịch nhỏ', 'Khởi sự việc lớn'],
    'Định': ['Cưới hỏi, nhập trạch, ký kết, mua bán', 'Kiện tụng, đi xa, chữa bệnh'],
    'Chấp': ['Xây dựng, trồng trọt, tuyển người', 'Xuất hành, mở kho, chuyển nhà'],
    'Phá': ['Dỡ nhà cũ, phá bỏ đồ hỏng, chữa bệnh', 'Hầu hết việc lớn: cưới hỏi, khai trương, ký kết'],
    'Nguy': ['Cúng lễ, tu sửa nhỏ', 'Đi thuyền, leo cao, việc lớn'],
    'Thành': ['Khai trương, cưới hỏi, nhập học, nhập trạch, ký kết', 'Kiện tụng, tranh chấp'],
    'Thu': ['Thu nợ, nhập kho, mua sắm, gặt hái', 'An táng, khai trương, xuất hành'],
    'Khai': ['Khai trương, động thổ, cưới hỏi, xuất hành, nhậm chức', 'An táng, chôn cất'],
    'Bế': ['Đắp đê, lấp hố, xây tường, an táng', 'Khai trương, xuất hành, chữa mắt'],
  };
  const CA_DAO = [
    'Uống nước nhớ nguồn.', 'Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.',
    'Một cây làm chẳng nên non,\nBa cây chụm lại nên hòn núi cao.', 'Lá lành đùm lá rách.', 'Ăn quả nhớ kẻ trồng cây.',
    'Có công mài sắt, có ngày nên kim.', 'Anh em như thể tay chân.', 'Thương người như thể thương thân.',
    'Tốt gỗ hơn tốt nước sơn.', 'Một điều nhịn chín điều lành.', 'Gần mực thì đen, gần đèn thì rạng.',
    'Chim có tổ, người có tông.', 'Cây có cội, nước có nguồn.', 'Lời nói chẳng mất tiền mua,\nLựa lời mà nói cho vừa lòng nhau.',
    'Nhiễu điều phủ lấy giá gương,\nNgười trong một nước phải thương nhau cùng.', 'Bầu ơi thương lấy bí cùng,\nTuy rằng khác giống nhưng chung một giàn.',
    'Đói cho sạch, rách cho thơm.', 'Học ăn, học nói, học gói, học mở.', 'Ăn có nhai, nói có nghĩ.', 'Giấy rách phải giữ lấy lề.',
    'Muốn sang thì bắc cầu kiều,\nMuốn con hay chữ thì yêu lấy thầy.', 'Không thầy đố mày làm nên.', 'Tiên học lễ, hậu học văn.',
    'Con có cha như nhà có nóc.', 'Ở hiền gặp lành.', 'Kiến tha lâu cũng đầy tổ.', 'Tấc đất tấc vàng.', 'Người ta là hoa đất.',
    'Một giọt máu đào hơn ao nước lã.', 'Của cho không bằng cách cho.', 'Đi một ngày đàng, học một sàng khôn.',
    'Có chí thì nên.', 'Cẩn tắc vô áy náy.', 'Sống tết, chết giỗ.', 'Chuồn chuồn bay thấp thì mưa,\nBay cao thì nắng, bay vừa thì râm.',
    'Trăng quầng thì hạn, trăng tán thì mưa.', 'Tháng Giêng là tháng ăn chơi.', 'Năng nhặt chặt bị.', 'Chị ngã em nâng.',
    'Đoàn kết thì sống, chia rẽ thì chết.', 'Thuận vợ thuận chồng, tát biển Đông cũng cạn.', 'Mẹ già như chuối chín cây.',
  ];
  /** Toàn bộ thông tin "tờ lịch vạn niên" của một ngày */
  function vanNien(d, m, y) {
    const info = dayInfo(d, m, y), jd = info.lunar.jd;
    const nk = NEN_KIENG[info.truc] || ['', ''];
    return {
      ...info,
      napAm: napAmDay(jd), huong: huongXuatHanh(jd),
      gioXuatHanh: gioXuatHanh(info.lunar.day, info.lunar.month),
      nen: nk[0], kieng: nk[1],
      caDao: CA_DAO[((jd % CA_DAO.length) + CA_DAO.length) % CA_DAO.length],
      tuoiXung: CHI[(info.dayChi + 6) % 12],
    };
  }

  global.Lunar = {
    TZ, CAN, CHI, CON_GIAP, THANG_AM, TRUC, GIO_RANGE, SAO,
    napAmDay, huongXuatHanh, gioXuatHanh, vanNien,
    jdFromDate, jdToDate, solar2lunar, lunar2solar, lunar2solarSafe, leapMonthOfYear,
    canChiYear, canChiDay, canChiMonth, chiOfYear, canOfYear, dayChi, dayCan,
    dayInfo, gioTrongNgay, gioIndexNow, holidays, tietKhi,
    napAm, hanhOfYear, cungPhi, tuoiHop, vanHan, tuoiMu, kimLau, hoangOc, tamTai,
  };
})(typeof window !== 'undefined' ? window : globalThis);
