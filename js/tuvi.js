/* Lá số tử vi 12 cung, vận hạn từng tháng, xem tình duyên.
   Theo cách an sao Tử vi Đẩu số phổ biến ở Việt Nam (an Mệnh, cục, 14 chính tinh, các phụ tinh chính, Tứ hóa, đại vận).
   Lời giải mang tính tham khảo, viết theo hướng nhẹ nhàng, khuyên làm điều thiện. */
(function (global) {
  'use strict';
  const L = global.Lunar;
  const CAN = L.CAN, CHI = L.CHI;
  const mod = (a, n) => ((a % n) + n) % n;

  const CUNG = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'];
  const CUNG_Y = {
    'Mệnh': 'tính cách, dáng vẻ và con đường chung của cả đời',
    'Phụ Mẫu': 'cha mẹ, sự che chở của bề trên, giấy tờ',
    'Phúc Đức': 'phúc của dòng họ, đời sống tinh thần, tuổi thọ',
    'Điền Trạch': 'nhà cửa, đất đai, của để dành',
    'Quan Lộc': 'công việc, sự nghiệp, danh phận',
    'Nô Bộc': 'bạn bè, đồng nghiệp, người giúp việc',
    'Thiên Di': 'đi xa, ra ngoài xã hội, quý nhân bên ngoài',
    'Tật Ách': 'sức khỏe, bệnh tật, tai ách',
    'Tài Bạch': 'tiền bạc, cách kiếm và giữ của',
    'Tử Tức': 'con cái, học trò, người kế tục',
    'Phu Thê': 'vợ chồng, tình duyên',
    'Huynh Đệ': 'anh chị em, người cùng vai',
  };
  const CUC = { Thủy: [2, 'Thủy nhị cục'], Mộc: [3, 'Mộc tam cục'], Kim: [4, 'Kim tứ cục'], Thổ: [5, 'Thổ ngũ cục'], Hỏa: [6, 'Hỏa lục cục'] };

  /** Giải nghĩa sao: [tốt/xấu/trung tính, lời giải] */
  const SAO = {
    'Tử Vi': [1, 'Đế tinh, chủ uy quyền và phúc thọ. Người có Tử Vi thường đứng đắn, có lòng tự trọng, được người nể; gặp khó thường có người nâng đỡ.'],
    'Thiên Cơ': [1, 'Sao mưu trí, khéo léo, nhanh nhạy. Hợp việc cần suy tính, kỹ thuật, tư vấn; nên tránh lo nghĩ quá nhiều.'],
    'Thái Dương': [1, 'Mặt trời, chủ danh tiếng và lòng rộng rãi. Tính thẳng thắn, hay giúp người; đắc vị khi sinh ban ngày.'],
    'Vũ Khúc': [1, 'Tài tinh, chủ tiền bạc và sự cương nghị. Làm ăn chắc chắn, giỏi giữ của; nên mềm mỏng hơn trong giao tiếp.'],
    'Thiên Đồng': [1, 'Phúc tinh, chủ an vui, hiền hòa. Dễ hòa hợp, biết hưởng phúc; cần thêm chí tiến thủ.'],
    'Liêm Trinh': [0.5, 'Sao vừa cứng rắn vừa đa cảm, chủ quyền hành và pháp luật. Có chí lớn; nên giữ ngay thẳng thì tốt.'],
    'Thiên Phủ': [1, 'Kho của, chủ ổn định và hậu đãi. Người điềm đạm, biết lo xa, có của ăn của để.'],
    'Thái Âm': [1, 'Mặt trăng, chủ điền sản và sự dịu dàng. Tình cảm, chu đáo, hợp tích lũy nhà đất; đắc vị khi sinh ban đêm.'],
    'Tham Lang': [0.5, 'Sao đào hoa, đa tài đa nghệ, thích giao du. Khéo ăn nói, có duyên; nên tiết chế ham muốn.'],
    'Cự Môn': [0.5, 'Ám tinh, chủ ăn nói và thị phi. Hợp nghề dùng lời nói (dạy học, luật, bán hàng); cẩn thận lời nói kẻo mang tiếng.'],
    'Thiên Tướng': [1, 'Ấn tinh, chủ sự giúp đỡ và công bằng. Hay bênh vực lẽ phải, được tin cậy.'],
    'Thiên Lương': [1, 'Ấm tinh, chủ che chở, giải nguy. Hiền lành, hay giúp người, thường gặp hung hóa cát.'],
    'Thất Sát': [0.5, 'Tướng tinh, chủ quyết đoán, mạnh mẽ. Dám nghĩ dám làm; nên kiên nhẫn, tránh nóng vội.'],
    'Phá Quân': [0.5, 'Sao đổi mới, phá cũ xây mới. Thích thay đổi, có tài khai phá; cần giữ sự ổn định về tiền bạc.'],
    'Văn Xương': [1, 'Văn tinh, chủ học hành thi cử, chữ nghĩa.'],
    'Văn Khúc': [1, 'Văn tinh, chủ tài năng nghệ thuật, ăn nói.'],
    'Tả Phù': [1, 'Trợ tinh, được người giúp đỡ, có bạn tốt.'],
    'Hữu Bật': [1, 'Trợ tinh, có quý nhân phù trợ, gặp nạn có người cứu.'],
    'Thiên Khôi': [1, 'Quý nhân ban ngày, được bề trên nâng đỡ.'],
    'Thiên Việt': [1, 'Quý nhân ban đêm, gặp may bất ngờ.'],
    'Lộc Tồn': [1, 'Sao lộc, chủ tiền của bền vững, biết giữ gìn.'],
    'Kình Dương': [-1, 'Sát tinh, nóng nảy, dễ va chạm; nên nhẫn nhịn, cẩn thận dao kéo xe cộ.'],
    'Đà La': [-1, 'Sát tinh, chậm trễ, vướng mắc; việc gì cũng nên kiên trì.'],
    'Địa Không': [-1, 'Sát tinh, hao tán, tính toán hay hụt; tránh đầu cơ mạo hiểm.'],
    'Địa Kiếp': [-1, 'Sát tinh, dễ mất mát bất ngờ; nên giữ của, làm việc thiện để giải.'],
    'Thiên Mã': [1, 'Sao di chuyển, đi xa, thay đổi chỗ ở hay công việc thuận lợi.'],
    'Đào Hoa': [0.5, 'Sao duyên dáng, dễ được yêu mến, có duyên tình cảm.'],
    'Hồng Loan': [1, 'Sao hỷ sự, chủ cưới hỏi, tình duyên tốt đẹp.'],
    'Thiên Hỷ': [1, 'Sao vui mừng, có tin vui, sinh con, cưới hỏi.'],
    'Hóa Lộc': [1, 'Thêm lộc, tiền tài và may mắn.'],
    'Hóa Quyền': [1, 'Thêm quyền hành, uy tín, khả năng quyết định.'],
    'Hóa Khoa': [1, 'Thêm danh tiếng, thi cử đỗ đạt, gặp nạn có người giải.'],
    'Hóa Kỵ': [-1, 'Trắc trở, lo lắng, thị phi; nên bình tĩnh, nhẫn nại thì qua.'],
  };
  const CHINH_TINH = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
  // Tứ hóa theo can năm sinh: [Lộc, Quyền, Khoa, Kỵ]
  const TU_HOA = [
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
  ];
  const HOA = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];

  const napAmCC = (can, chi) => L.napAm(1984 + mod(6 * can - 5 * chi, 60));
  const hanh = (napAmName) => napAmName.split(' ').pop();

  /**
   * Lập lá số. b = {d, m, y (dương lịch), gio (0..11, Tý = 0), nam (true/false), ten}
   */
  function laSo(b) {
    const lu = L.solar2lunar(b.d, b.m, b.y);
    const lm = lu.month, ld = lu.day, ly = lu.year, h = b.gio;
    const canY = mod(ly + 6, 10), chiY = mod(ly + 8, 12);
    const duongNam = (canY % 2 === 0) === !!b.nam; // Dương nam, Âm nữ đi thuận
    // Cung Mệnh, Thân
    const thangPos = mod(2 + lm - 1, 12);
    const menh = mod(thangPos - h, 12), than = mod(thangPos + h, 12);
    // Can của 12 cung (Ngũ hổ độn: can tại Dần)
    const canDan = mod((canY % 5) * 2 + 2, 10);
    const canCung = (pos) => mod(canDan + mod(pos - 2, 12), 10);
    // Cục
    const naMenh = napAmCC(canCung(menh), menh);
    const [cucSo, cucTen] = CUC[hanh(naMenh)];
    // Tử Vi
    let x = 0; while ((ld + x) % cucSo) x++;
    const q = (ld + x) / cucSo;
    const tv = mod(2 + q - 1 + (x % 2 ? -x : x), 12);
    const tp = mod(4 - tv, 12);
    const cells = Array.from({ length: 12 }, (_, pos) => ({ pos, chi: CHI[pos], can: CAN[canCung(pos)], cung: '', chinh: [], phu: [], than: pos === than }));
    const put = (name, pos, chinh) => (chinh ? cells[mod(pos, 12)].chinh : cells[mod(pos, 12)].phu).push(name);
    [['Tử Vi', 0], ['Thiên Cơ', -1], ['Thái Dương', -3], ['Vũ Khúc', -4], ['Thiên Đồng', -5], ['Liêm Trinh', -8]].forEach(([n, o]) => put(n, tv + o, true));
    [['Thiên Phủ', 0], ['Thái Âm', 1], ['Tham Lang', 2], ['Cự Môn', 3], ['Thiên Tướng', 4], ['Thiên Lương', 5], ['Thất Sát', 6], ['Phá Quân', 10]].forEach(([n, o]) => put(n, tp + o, true));
    // Phụ tinh
    const pos = {};
    pos['Văn Xương'] = mod(10 - h, 12); pos['Văn Khúc'] = mod(4 + h, 12);
    pos['Tả Phù'] = mod(4 + lm - 1, 12); pos['Hữu Bật'] = mod(10 - (lm - 1), 12);
    const loc = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][canY];
    pos['Lộc Tồn'] = loc; pos['Kình Dương'] = mod(loc + 1, 12); pos['Đà La'] = mod(loc - 1, 12);
    const KV = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [6, 2], [6, 2], [3, 5], [3, 5]][canY];
    pos['Thiên Khôi'] = KV[0]; pos['Thiên Việt'] = KV[1];
    pos['Địa Kiếp'] = mod(11 + h, 12); pos['Địa Không'] = mod(11 - h, 12);
    const tamHop = chiY % 4; // 0: Thân Tý Thìn, 1: Tỵ Dậu Sửu, 2: Dần Ngọ Tuất, 3: Hợi Mão Mùi
    pos['Thiên Mã'] = [2, 11, 8, 5][tamHop];
    pos['Đào Hoa'] = [9, 6, 3, 0][tamHop];
    pos['Hồng Loan'] = mod(3 - chiY, 12); pos['Thiên Hỷ'] = mod(3 - chiY + 6, 12);
    Object.entries(pos).forEach(([n, p]) => put(n, p, false));
    // Tứ hóa
    const all = {}; cells.forEach((c) => [...c.chinh, ...c.phu].forEach((s) => (all[s] = c.pos)));
    TU_HOA[canY].forEach((s, i) => { if (all[s] !== undefined) put(HOA[i], all[s], false); });
    // 12 cung + đại vận
    CUNG.forEach((ten, i) => { cells[mod(menh + i, 12)].cung = ten; });
    cells.forEach((c) => {
      const k = duongNam ? mod(c.pos - menh, 12) : mod(menh - c.pos, 12);
      c.daiVan = cucSo + k * 10;
    });
    const gioTen = CHI[h];
    return {
      lunar: lu, canChiNam: CAN[canY] + ' ' + CHI[chiY], menh, than, cuc: cucTen, cucSo, napAmNam: L.napAm(ly), napAmMenh: naMenh,
      amDuong: (canY % 2 === 0 ? 'Dương ' : 'Âm ') + (b.nam ? 'nam' : 'nữ'), thuan: duongNam, gio: gioTen, cells,
      menhChu: ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'][menh],
    };
  }

  /** Lời giải cho một cung */
  function giaiCung(c, ls) {
    const stars = [...c.chinh, ...c.phu];
    const tot = stars.filter((s) => SAO[s] && SAO[s][0] > 0).length, xau = stars.filter((s) => SAO[s] && SAO[s][0] < 0).length;
    let tong;
    if (!c.chinh.length) tong = 'Cung vô chính diệu (không có chính tinh): mượn sao cung đối diện để xem, việc của cung này hay thay đổi theo hoàn cảnh.';
    else if (tot >= xau + 2) tong = 'Nhiều sao tốt hội tụ: mặt này của cuộc sống khá thuận lợi.';
    else if (xau > tot) tong = 'Có sao xấu: cần cẩn trọng và nhẫn nại ở mặt này; sống thiện lương, chăm làm điều tốt thì hung hóa nhẹ.';
    else tong = 'Tốt xấu đan xen: thành công nhờ cố gắng và biết chọn thời điểm.';
    const lines = stars.map((s) => ({ s, t: SAO[s] ? SAO[s][0] : 0, y: SAO[s] ? SAO[s][1] : '' }));
    return { y: CUNG_Y[c.cung], tong, lines, menh: c.pos === ls.menh, than: c.than };
  }

  // ===== Vận hạn từng tháng =====
  const LUC_HOP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
  const HINH = { 0: [3], 3: [0], 2: [5], 5: [8], 8: [2], 1: [10], 10: [7], 7: [1], 4: [4], 6: [6], 9: [9], 11: [11] };
  const HAI = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8];
  const HANH_CAN = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
  const SINH = { Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim', Kim: 'Thủy', Thủy: 'Mộc' };
  const KHAC = { Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim', Kim: 'Mộc' };

  /** b = {d, m, y, gio}; nam = năm âm lịch cần xem. Trả về 12 tháng âm với điểm và lời khuyên. */
  function vanHanThang(b, nam) {
    const lu = L.solar2lunar(b.d, b.m, b.y);
    const chiY = mod(lu.year + 8, 12);
    const jd = L.jdFromDate(b.d, b.m, b.y);
    const nhatChu = HANH_CAN[L.dayCan(jd)];
    const out = [];
    for (let m = 1; m <= 12; m++) {
      const chiM = mod(m + 1, 12), canM = mod(nam * 12 + m + 3, 10), hanhM = HANH_CAN[canM];
      let diem = 0; const tot = [], xau = [];
      if (LUC_HOP[chiY] === chiM) { diem += 2; tot.push(`tháng ${CHI[chiM]} lục hợp với tuổi ${CHI[chiY]}: dễ được giúp đỡ, việc chung thuận`); }
      if (chiY % 4 === chiM % 4 && chiM !== chiY) { diem += 2; tot.push(`tháng ${CHI[chiM]} tam hợp với tuổi: làm ăn, giao thiệp hanh thông`); }
      if (chiM === chiY) { diem += 0.5; tot.push('tháng trùng chi tuổi: có bạn đồng hành, nhưng chớ chủ quan'); }
      if (mod(chiY + 6, 12) === chiM) { diem -= 2; xau.push(`tháng ${CHI[chiM]} xung tuổi ${CHI[chiY]}: dễ đổi thay, va chạm, đi lại nên cẩn thận`); }
      if ((HINH[chiY] || []).includes(chiM) && chiM !== chiY) { diem -= 1; xau.push('tháng hình tuổi: dễ vướng thị phi, giấy tờ'); }
      if (HAI[chiY] === chiM) { diem -= 1; xau.push('tháng hại tuổi: đề phòng tiểu nhân, lời ra tiếng vào'); }
      if (SINH[hanhM] === nhatChu) { diem += 1; tot.push(`hành ${hanhM} của tháng sinh cho bản mệnh ngày sinh (${nhatChu}): có quý nhân, học hành thuận`); }
      else if (KHAC[hanhM] === nhatChu) { diem -= 1; xau.push(`hành ${hanhM} của tháng khắc bản mệnh ngày sinh (${nhatChu}): dễ mệt mỏi, áp lực`); }
      else if (KHAC[nhatChu] === hanhM) { diem += 0.5; tot.push(`bản mệnh (${nhatChu}) chế ngự được hành tháng (${hanhM}): có cơ hội về tiền bạc`); }
      if (b.gio !== undefined && b.gio !== null && b.gio !== '') {
        const g = +b.gio;
        if (LUC_HOP[g] === chiM || (g % 4 === chiM % 4 && g !== chiM)) { diem += 0.5; tot.push(`giờ sinh ${CHI[g]} hợp tháng: tinh thần tốt`); }
        if (mod(g + 6, 12) === chiM) { diem -= 0.5; xau.push(`giờ sinh ${CHI[g]} xung tháng: nên giữ sức khỏe, ngủ đủ`); }
      }
      const muc = diem >= 2 ? 'tot' : diem <= -1.5 ? 'xau' : 'binh';
      const giai = [];
      if (xau.some((x) => /xung/.test(x))) giai.push('Tránh khởi sự việc lớn, ký kết quan trọng; đi xa thì xem ngày tốt.');
      if (xau.some((x) => /thị phi|tiểu nhân/.test(x))) giai.push('Nói ít làm nhiều, giữ hòa khí, kiểm tra kỹ giấy tờ.');
      if (xau.some((x) => /khắc bản mệnh|giờ sinh/.test(x))) giai.push('Nghỉ ngơi điều độ, giữ ấm, khám sức khỏe khi cần.');
      if (muc === 'xau') giai.push('Rằm, mùng một thắp hương gia tiên, làm việc thiện (phóng sinh, giúp người khó khăn) để lòng an.');
      if (muc === 'tot') giai.push('Tháng thuận: nên bắt đầu việc đã dự tính, gặp gỡ, mở rộng làm ăn.');
      const r = L.lunar2solarSafe(1, m, nam, 0);
      out.push({ thang: m, canChi: CAN[canM] + ' ' + CHI[chiM], diem, muc, tot, xau, giai, batDau: r });
    }
    return { nhatChu, canChiNgay: L.canChiDay(jd), tuoi: CAN[mod(lu.year + 6, 10)] + ' ' + CHI[chiY], thang: out };
  }

  // ===== Tình duyên =====
  /** p = {year (âm), male}; trả về đào hoa, hồng loan, những năm thuận duyên sắp tới */
  function tinhDuyen(p, tuNam) {
    const chiY = mod(p.year + 8, 12);
    const hl = mod(3 - chiY, 12), th = mod(hl + 6, 12), dh = [9, 6, 3, 0][chiY % 4];
    const nams = [];
    for (let y = tuNam; y < tuNam + 8; y++) {
      const c = mod(y + 8, 12); const why = [];
      if (c === hl) why.push('năm Hồng Loan – dễ có tin cưới hỏi');
      if (c === th) why.push('năm Thiên Hỷ – có chuyện vui, hợp cưới hỏi, sinh con');
      if (c === dh) why.push('năm Đào Hoa – có duyên, được nhiều người để ý');
      if (LUC_HOP[chiY] === c) why.push('năm lục hợp tuổi – dễ gặp người hợp ý');
      if (why.length) nams.push({ y, canChi: L.canChiYear(y), why });
    }
    const hanhM = L.hanhOfYear(p.year);
    const TINH = {
      Kim: 'Người mệnh Kim thẳng thắn, giữ lời, yêu ai thì chung thủy nhưng ít nói lời ngọt. Hợp người biết lắng nghe, mềm mỏng.',
      Mộc: 'Người mệnh Mộc hiền hòa, giàu lòng trắc ẩn, coi trọng gia đình. Hợp người vững vàng, biết vun đắp.',
      Thủy: 'Người mệnh Thủy khéo léo, tinh tế, giàu cảm xúc. Hợp người ổn định, đem lại cảm giác an toàn.',
      Hỏa: 'Người mệnh Hỏa nhiệt tình, nồng nhiệt, yêu hết mình nhưng dễ nóng. Hợp người điềm tĩnh, bao dung.',
      Thổ: 'Người mệnh Thổ chân thành, chịu khó, đáng tin cậy. Hợp người vui vẻ, biết làm mới tình cảm.',
    };
    return { hongLoan: CHI[hl], thienHy: CHI[th], daoHoa: CHI[dh], hanh: hanhM, tinhCach: TINH[hanhM], nams };
  }

  global.TuVi = { CUNG, CUNG_Y, SAO, CHINH_TINH, laSo, giaiCung, vanHanThang, tinhDuyen };
})(typeof window !== 'undefined' ? window : globalThis);
