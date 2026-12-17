/* Văn khấn cổ truyền, điền sẵn thông tin.
   v = { ngayAm, namAm, ten, diaChi, ho, nguoiGio, quanHe, sao, viec, tenTre, noi } */
(function (global) {
  'use strict';
  const MO = 'Nam mô A Di Đà Phật! (3 lần)';
  const LAY = 'Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.';
  const KET = 'Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin chứng giám.\nCẩn cáo!\nNam mô A Di Đà Phật! (3 lần)';
  const D = (s, d) => (s && String(s).trim()) || d || '……………';
  const THAN_NHA = [
    'Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.',
    'Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.',
  ];
  const TIEN = (v) => `Con kính lạy các cụ Tổ khảo, Tổ tỷ, Bá thúc, Cô di, Huynh đệ và toàn thể hương linh nội ngoại họ ${D(v.ho, '……')}.`;
  const tin = (v) => `Tín chủ (chúng) con là: ${D(v.ten)}\nNgụ tại: ${D(v.diaChi)}`;
  const hom = (v) => `Hôm nay là ${v.ngayAm} năm ${v.namAm}.`;
  const ngoTai = (v) => D(v.diaChi);
  /** Ghép một bài khấn theo khuôn chung */
  function khan(v, { mo = true, lay = [], body = '', ket = KET }) {
    return [mo ? MO : '', LAY, ...lay, '', tin(v), hom(v), '', body.trim(), ket].filter((x, i) => x !== '' || i > 2).join('\n').replace(/\n{3,}/g, '\n\n');
  }
  const LE_GIO = 'Mâm cỗ mặn hoặc chay, hương, hoa, đèn nến, trầu cau, rượu, nước, hoa quả, vàng mã.';

  const NHOM = ['Giỗ chạp, tang lễ', 'Rằm, mùng một', 'Tết và lễ trong năm', 'Việc lớn trong nhà', 'Trẻ nhỏ', 'Giải hạn', 'Đi lễ chùa, đền, đình'];
  const BAI = {
    // ===== Giỗ chạp, tang lễ =====
    gio: {
      nhom: NHOM[0], ten: 'Khấn ngày giỗ (chính giỗ)', fields: ['ho', 'nguoiGio', 'quanHe'], le: LE_GIO,
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Chính ngày giỗ của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Năm qua tháng lại, vừa ngày giỗ đến. Ngậm ngùi nhớ đến công ơn sinh thành dưỡng dục, con cháu chúng con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả và các thứ cúng dâng, bày lên trước án, kính dâng.

Kính mời hương linh ${D(v.nguoiGio)} về hâm hưởng lễ vật. Cúi xin phù hộ độ trì cho con cháu được bình an, khỏe mạnh, mọi việc hanh thông, gia đạo hưng long.

Kính mời các cụ Tổ khảo, Tổ tỷ, chư vị Tiên linh nội ngoại cùng về hâm hưởng.` }),
    },
    caoGio: {
      nhom: NHOM[0], ten: 'Khấn cáo giỗ (Tiên thường – trước ngày giỗ một hôm)', fields: ['ho', 'nguoiGio', 'quanHe'], le: 'Hương, hoa, quả, trầu cau, rượu, nước; có nhà làm mâm cơm nhỏ.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày Tiên thường, trước ngày giỗ của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Nhân ngày mai là chính giỗ, con cháu chúng con thành tâm sửa biện lễ vật, hương hoa trà quả, dâng lên trước án.

Con xin kính cáo chư vị Tôn thần cai quản trong khu vực, cho phép hương linh ${D(v.nguoiGio)} cùng chư vị Tiên linh được về hâm hưởng lễ vật, phù hộ độ trì cho con cháu được mạnh khỏe, bình an.` }),
    },
    gioDau: {
      nhom: NHOM[0], ten: 'Khấn giỗ đầu (Tiểu tường – tròn một năm)', fields: ['ho', 'nguoiGio', 'quanHe'], le: LE_GIO,
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày giỗ đầu (Tiểu tường) của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Thấm thoắt đã tròn một năm kể từ ngày ${D(v.nguoiGio)} khuất núi. Thương nhớ khôn nguôi, con cháu chúng con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, dâng lên trước linh vị.

Kính mời hương linh về hâm hưởng, chứng giám lòng thành của con cháu. Cúi xin phù hộ cho toàn gia được bình an, mạnh khỏe, mọi việc hanh thông.

Kính mời các cụ Tổ khảo, Tổ tỷ nội ngoại cùng về hâm hưởng.` }),
    },
    gioHet: {
      nhom: NHOM[0], ten: 'Khấn giỗ hết (Đại tường – tròn hai năm, hết tang)', fields: ['ho', 'nguoiGio', 'quanHe'], le: LE_GIO + ' Thường chuẩn bị thêm lễ để hóa quần áo tang (nếu có).',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày giỗ hết (Đại tường) của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Thời gian thấm thoắt, nay đã mãn tang. Con cháu chúng con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, kính dâng trước linh vị, làm lễ trừ phục.

Kính mời hương linh ${D(v.nguoiGio)} về hâm hưởng. Từ nay xin được thờ cùng các cụ Tổ tiên. Cúi xin phù hộ độ trì cho con cháu mạnh khỏe, gia đạo yên vui.` }),
    },
    tuanChung: {
      nhom: NHOM[0], ten: 'Khấn cúng 49 ngày (Chung thất)', fields: ['ho', 'nguoiGio', 'quanHe'], le: 'Mâm cỗ (thường là cỗ chay), hương, hoa, quả, đèn nến, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Phật A Di Đà, Đức Bồ Tát Quán Thế Âm, Đức Bồ Tát Địa Tạng Vương.', ...THAN_NHA, TIEN(v)], body: `Là ngày lễ Chung thất (49 ngày) của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Con cháu chúng con thương nhớ khôn nguôi, thành tâm sửa biện hương hoa, phẩm oản, lễ vật, dâng lên trước linh vị.

Cúi xin chư Phật, chư Bồ Tát từ bi gia hộ cho hương linh ${D(v.nguoiGio)} được siêu sinh Tịnh độ, thoát mọi khổ đau. Kính mời hương linh về hâm hưởng và phù hộ cho con cháu được bình an.` }),
    },
    tramNgay: {
      nhom: NHOM[0], ten: 'Khấn cúng 100 ngày (Tốt khốc)', fields: ['ho', 'nguoiGio', 'quanHe'], le: LE_GIO,
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày lễ Tốt khốc (100 ngày) của ${D(v.quanHe, '')} ${D(v.nguoiGio)}.

Từ nay con cháu thôi khóc, chỉ còn lòng thương nhớ khôn nguôi. Chúng con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, dâng lên trước linh vị.

Kính mời hương linh ${D(v.nguoiGio)} về hâm hưởng. Cúi xin phù hộ cho con cháu được bình an, mạnh khỏe, gia đạo hòa thuận.` }),
    },
    taoMo: {
      nhom: NHOM[0], ten: 'Khấn tảo mộ, Thanh minh (tại mộ)', fields: ['ho', 'nguoiGio', 'quanHe', 'noi'], noiLabel: 'Nghĩa trang / khu mộ',
      le: 'Hương, hoa, quả, trầu cau, rượu, nước, vàng mã; thêm lễ nhỏ khấn Thổ thần khu mộ.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy ngài Sơn thần, Thổ địa, chư vị Tôn thần cai quản khu mộ này.'], body: `Nhân tiết Thanh minh, con cháu chúng con đến khu mộ tại ${D(v.noi)} để phần mộ của ${D(v.quanHe, '')} ${D(v.nguoiGio)} được sửa sang sạch sẽ.

Con kính dâng lễ vật, hương hoa, cúi xin chư vị Tôn thần chứng giám, che chở cho phần mộ được yên ổn, vững bền.

Kính mời hương linh ${D(v.nguoiGio)} về hâm hưởng lễ vật, phù hộ cho con cháu được mạnh khỏe, bình an, làm ăn thuận lợi.` }),
    },

    // ===== Rằm, mùng một =====
    ram: {
      nhom: NHOM[1], ten: 'Khấn gia tiên ngày rằm, mùng một', fields: ['ho'], le: 'Hương, hoa, quả, trầu cau, rượu, nước. Có thể thêm mâm cơm.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Tín chủ con thành tâm sửa biện hương hoa, lễ vật, trà quả, thắp nén tâm hương, dâng lên trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại cùng về hâm hưởng. Cúi xin phù hộ cho cả nhà được an khang thịnh vượng, mọi sự tốt lành, công việc hanh thông.` }),
    },
    thoCong: {
      nhom: NHOM[1], ten: 'Khấn Thổ công (Táo quân) ngày rằm, mùng một', le: 'Hương, hoa, quả, trầu cau, rượu, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân.', 'Con kính lạy ngài Bản gia Thổ địa Long mạch Tôn thần.', 'Con kính lạy các ngài Ngũ phương, Ngũ thổ, Phúc đức chính thần.'], body: `Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Cúi xin chư vị Tôn thần thương xót, phù hộ độ trì cho gia đình con được bình an, mọi việc thuận lợi, bốn mùa không hạn ách, tám tiết được an vui.` }),
    },
    thanTai: {
      nhom: NHOM[1], ten: 'Khấn Thần Tài – Thổ Địa (hằng ngày, rằm, mùng một)', le: 'Hương, hoa tươi, quả, nước, rượu; ngày vía Thần Tài (10 tháng Giêng) thêm heo quay, cá lóc nướng (miền Nam).',
      text: (v) => khan(v, {
        lay: ['Con kính lạy ngài Thần Tài vị tiền, ngài Thổ Địa cùng chư vị Tôn thần cai quản trong nhà.'], body: `Tín chủ con thành tâm sửa biện hương hoa, trà quả, lễ vật dâng lên trước án.

Cúi xin chư vị Tôn thần thương xót, phù hộ cho gia đình con buôn bán hanh thông, làm ăn phát đạt, tài lộc dồi dào, an khang thịnh vượng.` }),
    },
    coHon: {
      nhom: NHOM[1], ten: 'Khấn cúng cô hồn (mùng 2 và 16 âm lịch, cúng ngoài trời)', le: 'Cháo trắng loãng, gạo muối, bỏng ngô, khoai luộc, bánh kẹo, nước, hương, vàng mã, quần áo giấy. Đặt mâm ngoài cửa.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Đại Bi Quán Thế Âm Bồ Tát.', 'Con kính lạy ngài Tiêu Diện Đại Sĩ, ngài Thổ địa, Thổ công cai quản nơi đây.'], body: `Tín chủ con thành tâm sửa biện cháo hoa, gạo muối, hương hoa, phẩm vật, bày ra trước cửa.

Kính mời các vong linh cô hồn không nơi nương tựa, các hương linh lang thang quanh vùng, đến đây thụ hưởng lễ vật, được no đủ. Cúi xin các vong linh phù hộ cho gia chủ được bình an, buôn bán hanh thông, không bị quấy nhiễu.`, ket: 'Nam mô Đại Bi Quán Thế Âm Bồ Tát! (3 lần)' }),
    },

    // ===== Tết và lễ trong năm =====
    ramGieng: {
      nhom: NHOM[2], ten: 'Khấn rằm tháng Giêng (Tết Nguyên tiêu)', fields: ['ho'], le: 'Mâm cỗ (mặn hoặc chay), hương, hoa, quả, trầu cau, rượu, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày rằm tháng Giêng, Tết Nguyên tiêu, ngày đầu tiên trăng tròn của năm mới.

Tín chủ con thành tâm sửa biện hương hoa, lễ vật, mâm cỗ, kính dâng trước án. Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng.

Cúi xin phù hộ cho cả nhà trong năm mới được mạnh khỏe, bình an, làm ăn phát đạt, vạn sự như ý.` }),
    },
    hanThuc: {
      nhom: NHOM[2], ten: 'Khấn Tết Hàn thực (mùng 3 tháng 3)', fields: ['ho'], le: 'Bánh trôi, bánh chay, hương, hoa, quả, nước.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Nhân Tết Hàn thực, tín chủ con thành tâm làm bánh trôi, bánh chay cùng hương hoa, lễ vật, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng. Cúi xin phù hộ cho gia đình được mạnh khỏe, mọi việc êm thuận, tròn đầy.` }),
    },
    doanNgo: {
      nhom: NHOM[2], ten: 'Khấn Tết Đoan ngọ (mùng 5 tháng 5)', fields: ['ho'], le: 'Rượu nếp, bánh tro (bánh gio), hoa quả (mận, vải, dưa hấu), chè kê, hương, hoa.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Nhân Tết Đoan ngọ, tín chủ con thành tâm sửa biện rượu nếp, bánh tro, hương hoa, phẩm vật, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng. Cúi xin phù hộ cho cả nhà khỏe mạnh, trừ mọi tà khí, bệnh tật, mùa màng tươi tốt.` }),
    },
    vuLan: {
      nhom: NHOM[2], ten: 'Khấn gia tiên rằm tháng Bảy (Vu lan)', fields: ['ho'], le: 'Mâm cỗ (nhiều nhà làm cỗ chay), hương, hoa, quả, trầu cau, rượu, nước, vàng mã, quần áo giấy.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày rằm tháng Bảy, ngày lễ Vu lan báo hiếu, ngày xá tội vong nhân.

Tín chủ con nhớ đến công đức sinh thành của Tổ tiên, ông bà, cha mẹ, thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, kính dâng trước án.

Kính mời các cụ Tổ tiên nội ngoại cùng về hâm hưởng. Cúi xin phù hộ cho con cháu được bình an, mạnh khỏe, hiếu thảo, gia đạo hưng thịnh.` }),
    },
    chungSinh: {
      nhom: NHOM[2], ten: 'Khấn cúng chúng sinh rằm tháng Bảy (ngoài trời)', le: 'Cháo trắng, gạo muối, bỏng, khoai, mía, bánh kẹo, nước, hương, quần áo giấy, tiền vàng. Cúng ngoài sân hoặc trước cửa.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Đại Bi Quán Thế Âm Bồ Tát.', 'Con kính lạy ngài Diện Nhiên Đại Sĩ, chư vị Tôn thần cai quản nơi đây.'], body: `Nhân dịp Trung nguyên, ngày xá tội vong nhân, tín chủ con thành tâm sửa biện cháo hoa, gạo muối, phẩm vật, hương hoa.

Kính mời các vong linh cô hồn, những người khuất mặt khuất mày không nơi nương tựa, đến đây thụ hưởng lễ vật, được no lòng ấm dạ, sớm được siêu thoát. Cúi xin phù hộ cho gia chủ được bình an, mọi sự tốt lành.`, ket: 'Nam mô Đại Bi Quán Thế Âm Bồ Tát! (3 lần)' }),
    },
    trungThu: {
      nhom: NHOM[2], ten: 'Khấn gia tiên rằm tháng Tám (Trung thu)', fields: ['ho'], le: 'Bánh nướng, bánh dẻo, hoa quả (bưởi, hồng, na), hương, hoa, trà.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Nhân dịp rằm tháng Tám, Tết Trung thu, tín chủ con thành tâm sửa biện bánh trái, hương hoa, phẩm vật, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng. Cúi xin phù hộ cho cả nhà đoàn viên, sum họp, con cháu học hành tấn tới, mạnh khỏe.` }),
    },
    ongTao: {
      nhom: NHOM[2], ten: 'Khấn tiễn ông Công ông Táo (23 tháng Chạp)', le: 'Mũ ông Công (hai mũ ông, một mũ bà), áo, hia bằng giấy, cá chép (sống hoặc giấy), hương, hoa, quả, trầu cau, rượu, mâm cơm hoặc xôi, gà.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân.'], body: `Nhân ngày 23 tháng Chạp, ngài lên chầu Ngọc Hoàng Thượng đế, tín chủ con thành tâm sửa biện hương hoa, lễ vật, mũ áo, xiêm hài, cá chép, kính dâng trước án.

Trong năm qua, gia đình con có điều gì lầm lỗi, sơ suất, cúi xin ngài bao dung, tâu bày điều tốt lên Thượng đế. Cầu xin ngài phù hộ cho cả nhà năm mới được mạnh khỏe, bình an, làm ăn phát đạt, vạn sự tốt lành.` }),
    },
    tatNien: {
      nhom: NHOM[2], ten: 'Khấn lễ tất niên (cuối năm)', fields: ['ho'], le: 'Mâm cỗ tất niên, bánh chưng (bánh tét), hương, hoa, mâm ngũ quả, trầu cau, rượu, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Năm cũ sắp qua, năm mới sắp đến. Tín chủ con thành tâm sửa biện hương hoa, lễ vật, mâm cỗ tất niên, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng, chứng giám lòng thành. Cảm tạ ơn che chở phù hộ trong năm qua. Cúi xin năm mới phù hộ cho cả nhà mạnh khỏe, bình an, vạn sự như ý.` }),
    },
    giaoThuaNgoai: {
      nhom: NHOM[2], ten: 'Khấn Giao thừa ngoài trời', le: 'Đặt bàn ngoài sân: gà luộc, xôi, bánh chưng, hương, hoa, quả, trầu cau, rượu, nước, vàng mã, mũ áo quan Hành khiển.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Đương lai Hạ sinh Di Lặc Tôn Phật.', 'Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.', `Con kính lạy ngài Cựu niên Đương cai Hành khiển, ngài Thiên quan, Phán quan năm cũ; ngài Tân niên Đương cai Hành khiển, ngài Thiên quan, Phán quan năm ${v.namAmMoi || 'mới'}.`, ...THAN_NHA.slice(1)], body: `Phút giao thừa đã đến, năm cũ qua đi, năm mới bắt đầu. Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Kính tiễn quan Hành khiển năm cũ, kính đón quan Hành khiển năm mới về cai quản nhân gian. Cúi xin chư vị Tôn thần giáng lâm, chứng giám, phù hộ cho cả nhà năm mới được an khang thịnh vượng, mọi sự hanh thông.` }),
    },
    giaoThuaTrong: {
      nhom: NHOM[2], ten: 'Khấn Giao thừa trong nhà', fields: ['ho'], le: 'Mâm cỗ, bánh chưng, mâm ngũ quả, hương, hoa, trầu cau, rượu, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Giờ phút giao thừa, năm mới đã đến. Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về ăn Tết cùng con cháu. Cúi xin phù hộ cho toàn gia năm mới mạnh khỏe, bình an, làm ăn phát đạt, con cháu học hành tấn tới.` }),
    },
    mung1Tet: {
      nhom: NHOM[2], ten: 'Khấn gia tiên sáng mùng Một Tết', fields: ['ho'], le: 'Mâm cỗ ngày Tết, bánh chưng, mứt, mâm ngũ quả, hương, hoa, trầu cau, rượu, nước.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Là ngày đầu Xuân năm mới. Tín chủ con thành tâm sửa biện hương hoa, lễ vật, mâm cỗ ngày Tết, kính dâng trước án.

Kính mời chư vị Tôn thần, các cụ Tổ tiên nội ngoại về hâm hưởng, cùng con cháu đón Xuân. Cúi xin phù hộ cho cả nhà năm mới an khang thịnh vượng, vạn sự cát tường.` }),
    },
    hoaVang: {
      nhom: NHOM[2], ten: 'Khấn lễ hóa vàng (tạ năm, mùng 3 – mùng 4 Tết)', fields: ['ho'], le: 'Mâm cỗ, hương, hoa, quả, trầu cau, rượu, nước, vàng mã để hóa.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, TIEN(v)], body: `Những ngày Tết vừa qua, con cháu được đón rước Tổ tiên về ăn Tết cùng gia đình. Nay lễ Tết đã xong, tín chủ con thành tâm sửa biện lễ vật, kim ngân, làm lễ tạ, hóa vàng tiễn Tổ tiên.

Kính mời các cụ Tổ tiên nội ngoại về hâm hưởng, nhận lễ vật. Cúi xin phù hộ cho con cháu cả năm được bình an, mạnh khỏe, làm ăn thuận lợi.` }),
    },

    // ===== Việc lớn trong nhà =====
    nhapTrach: {
      nhom: NHOM[3], ten: 'Khấn về nhà mới (nhập trạch)', le: 'Bếp lửa (hoặc bếp than), hương, hoa, quả, trầu cau, rượu, nước, gạo, muối, xôi, gà, vàng mã.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.', 'Con kính lạy ngài Đông trù Tư mệnh Táo phủ Thần quân, các ngài Thần linh, Thổ địa cai quản trong khu vực này.'], body: `Tín chủ con đã chọn được ngày lành tháng tốt, dọn về nhà mới tại: ${ngoTai(v)}. Nay thành tâm sửa biện hương hoa lễ vật, dâng lên trước án, kính cáo chư vị Tôn thần.

Cúi xin chư vị Tôn thần chấp thuận cho gia đình con được nhập trạch, cư ngụ lâu dài, phù hộ cho cả nhà được bình an, mạnh khỏe, làm ăn phát đạt.` }),
    },
    nhapTrachGiaTien: {
      nhom: NHOM[3], ten: 'Khấn mời gia tiên về nhà mới', fields: ['ho'], le: 'Hương, hoa, quả, mâm cơm, rượu, nước, vàng mã. Khấn sau khi đã khấn Thổ công nhà mới.',
      text: (v) => khan(v, {
        lay: [TIEN(v)], body: `Gia đình con đã dọn về nhà mới tại: ${ngoTai(v)}. Nay thành tâm sửa biện hương hoa, lễ vật, kính mời các cụ Tổ tiên nội ngoại về nhà mới an vị.

Cúi xin các cụ chứng giám, che chở cho con cháu được an cư lạc nghiệp, mạnh khỏe, gia đạo hưng long.` }),
    },
    dongTho: {
      nhom: NHOM[3], ten: 'Khấn động thổ, làm nhà', fields: ['viec'], viecLabel: 'Công trình (vd. ngôi nhà 3 tầng)', le: 'Gà luộc, xôi, hoa quả, trầu cau, rượu, nước, hương, vàng mã, mũ áo Thổ thần; cuốc, xẻng để động thổ.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Thổ địa, Long mạch cùng các vị Thần linh cai quản trong khu vực này.'], body: `Tín chủ con khởi tạo ${D(v.viec, 'ngôi nhà')} tại: ${ngoTai(v)}. Chọn được ngày lành, thành tâm sửa biện hương hoa lễ vật, kính cáo chư vị Tôn thần cho phép được động thổ.

Cúi xin chư vị Tôn thần chứng giám, phù hộ cho công việc được thuận lợi, thợ thuyền an toàn, công trình mau hoàn tất, gia đình an khang.` }),
    },
    catNoc: {
      nhom: NHOM[3], ten: 'Khấn đổ mái, cất nóc', fields: ['viec'], viecLabel: 'Công trình', le: 'Gà luộc, xôi, hoa quả, trầu cau, rượu, nước, hương, vàng mã.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Thổ địa, Long mạch cai quản nơi đây.'], body: `Tín chủ con đang xây dựng ${D(v.viec, 'ngôi nhà')} tại: ${ngoTai(v)}. Hôm nay là ngày lành, gia đình làm lễ đổ mái (cất nóc).

Thành tâm sửa biện hương hoa lễ vật, kính cáo chư vị Tôn thần. Cúi xin phù hộ cho việc đổ mái được thuận lợi, an toàn, công trình bền vững, gia đình an cư lạc nghiệp.` }),
    },
    khaiTruong: {
      nhom: NHOM[3], ten: 'Khấn khai trương, mở hàng', fields: ['viec'], viecLabel: 'Cửa hàng / công ty', le: 'Heo quay hoặc gà luộc, xôi, hoa quả, hương, hoa, trầu cau, rượu, nước, vàng mã.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Thần Tài, ngài Thổ Địa cùng chư vị Tôn thần cai quản trong khu vực.'], body: `Tín chủ con chọn được ngày lành tháng tốt, khai trương ${D(v.viec, 'cửa hàng')} tại: ${ngoTai(v)}. Thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả dâng lên trước án.

Cúi xin chư vị Tôn thần phù hộ cho việc buôn bán được thuận lợi, khách hàng đông vui, tài lộc dồi dào, mọi việc hanh thông.` }),
    },
    xeMoi: {
      nhom: NHOM[3], ten: 'Khấn cúng xe mới', fields: ['viec'], viecLabel: 'Loại xe, biển số', le: 'Hương, hoa, quả, trầu cau, rượu, nước, xôi, gà (tùy), vàng mã. Đặt mâm trước đầu xe.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần, ngài Bản cảnh Thành hoàng, ngài Thổ địa, ngài Táo quân cùng các vị Thần linh cai quản nơi đây.'], body: `Gia đình con vừa mua được ${D(v.viec, 'chiếc xe mới')}. Nay chọn ngày lành, thành tâm sửa biện hương hoa, lễ vật, kính cáo chư vị Tôn thần.

Cúi xin chư vị Tôn thần chứng giám, phù hộ cho chủ xe và người đi trên xe luôn thượng lộ bình an, đi đến nơi về đến chốn, mọi việc hanh thông.` }),
    },
    anHoi: {
      nhom: NHOM[3], ten: 'Khấn gia tiên lễ ăn hỏi (dạm ngõ)', fields: ['ho', 'viec'], viecLabel: 'Tên đôi trẻ', le: 'Lễ ăn hỏi do nhà trai mang đến (trầu cau, bánh, chè, rượu…), hương, hoa.',
      text: (v) => khan(v, {
        lay: [TIEN(v)], body: `Hôm nay gia đình con tổ chức lễ ăn hỏi cho con cháu là ${D(v.viec)}. Thành tâm dâng lễ vật lên trước án, kính cáo Tổ tiên.

Cúi xin các cụ chứng giám, phù hộ cho hai cháu được tình duyên tốt đẹp, mọi việc thuận lợi, sớm nên duyên vợ chồng.` }),
    },
    cuoi: {
      nhom: NHOM[3], ten: 'Khấn gia tiên ngày cưới', fields: ['ho', 'viec'], viecLabel: 'Tên cô dâu, chú rể', le: 'Hương, hoa, quả, trầu cau, rượu, bánh, mâm cỗ (tùy nhà).',
      text: (v) => khan(v, {
        lay: [TIEN(v)], body: `Nhân ngày lành, gia đình con tổ chức lễ thành hôn cho con cháu là ${D(v.viec)}. Thành tâm sửa biện hương hoa lễ vật, kính cáo Tổ tiên.

Cúi xin các cụ chứng giám, phù hộ cho đôi trẻ trăm năm hạnh phúc, thuận vợ thuận chồng, sớm có con cháu đầy đàn, gia đạo hưng thịnh.` }),
    },
    xuatHanh: {
      nhom: NHOM[3], ten: 'Khấn xuất hành, đi xa', le: 'Hương, hoa, quả, nước. Khấn trước khi lên đường.',
      text: (v) => khan(v, {
        lay: [...THAN_NHA, 'Con kính lạy Tổ tiên nội ngoại.'], body: `Tín chủ con chọn được ngày lành, xuất hành đi ${D(v.viec, 'xa')}. Thành tâm thắp nén tâm hương, kính cáo chư vị Tôn thần và Tổ tiên.

Cúi xin phù hộ cho con đi đường thượng lộ bình an, công việc thuận lợi, đi đến nơi về đến chốn.` }),
      fields: ['viec'], viecLabel: 'Đi đâu, làm việc gì',
    },

    // ===== Trẻ nhỏ =====
    dayThang: {
      nhom: NHOM[4], ten: 'Khấn cúng đầy tháng (cúng mụ)', fields: ['ho', 'tenTre'], le: 'Mâm cúng 12 bà Mụ và Đức Ông: 12 phần nhỏ (chè, xôi, bánh, trầu cau) + 1 phần lớn; gà, xôi, hoa, quả, hương, vàng mã, giấy hài, giấy mũ.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Ông, mười hai bà Mụ, chư vị Tiên bà.', ...THAN_NHA, TIEN(v)], body: `Vợ chồng chúng con sinh được con là ${D(v.tenTre)}, nay vừa tròn một tháng. Gia đình con thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Cúi xin Đức Ông, mười hai bà Mụ phù hộ cho cháu ${D(v.tenTre)} ăn ngoan chóng lớn, hay ăn hay ngủ, mẹ tròn con vuông, khỏe mạnh, bình an.` }),
    },
    thoiNoi: {
      nhom: NHOM[4], ten: 'Khấn thôi nôi (đầy năm)', fields: ['ho', 'tenTre'], le: 'Mâm cúng như đầy tháng; thêm mâm đồ vật cho bé chọn (bút, sách, thước, tiền…).',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Ông, mười hai bà Mụ, chư vị Tiên bà.', ...THAN_NHA, TIEN(v)], body: `Con của chúng con là ${D(v.tenTre)} nay vừa tròn một năm tuổi. Gia đình thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án, tạ ơn chư vị đã che chở cho cháu trong năm qua.

Cúi xin tiếp tục phù hộ cho cháu ${D(v.tenTre)} hay ăn chóng lớn, khỏe mạnh, thông minh, ngoan ngoãn, gặp nhiều may mắn.` }),
    },

    // ===== Giải hạn =====
    saoGiaiHan: {
      nhom: NHOM[5], ten: 'Khấn dâng sao giải hạn', fields: ['sao'], le: 'Bài vị, nến (số lượng và màu theo sao), hương, hoa, quả, trầu cau, rượu, nước, tiền vàng. Cúng buổi tối, quay về hướng sao.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Hiệu Thiên chí tôn Kim Quyết Ngọc Hoàng Thượng đế.', 'Con kính lạy Đức Trung Thiên Tinh chúa Bắc cực Tử Vi Tràng Sinh Đại đế.', 'Con kính lạy Đức Tả Nam Tào Lục Ty Duyên Thọ Tinh quân, Đức Hữu Bắc Đẩu Cửu Hàm Giải Ách Tinh quân.', `Con kính lạy Đức ${D(v.sao, '……')} Tinh quân.`], body: `Tín chủ con thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả, đốt nén tâm hương, dâng lên trước án, thắp đèn làm lễ cúng dâng sao ${D(v.sao, '……')} giải hạn cho bản mệnh.

Cúi xin chư vị Tinh quân giáng hạ, chứng giám lòng thành, phù hộ độ trì cho con được tai qua nạn khỏi, bản mệnh bình an, gặp nhiều may mắn, vạn sự tốt lành.` }),
    },
    tamTai: {
      nhom: NHOM[5], ten: 'Khấn cúng giải hạn Tam tai', le: 'Hương, hoa, quả, trầu cau, rượu, nước, gạo muối, tiền vàng; một ít tóc, móng tay của người phạm hạn (theo phong tục), cúng ngoài ngã ba đường hoặc trước sân.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Hoàng thiên Hậu thổ chư vị Tôn thần.', 'Con kính lạy ngài Đương niên Hành khiển, ngài Hành binh chi thần cùng chư vị Tôn thần cai quản trong năm.'], body: `Tín chủ con năm nay gặp hạn Tam tai. Nay thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án, làm lễ giải hạn.

Cúi xin chư vị Tôn thần thương xót, giải trừ tai ương, ban cho con được bình an, mạnh khỏe, công việc thuận lợi, gia đạo yên vui.` }),
    },
    thaiTue: {
      nhom: NHOM[5], ten: 'Khấn lễ Thái tuế đầu năm (năm tuổi, xung tuổi)', le: 'Hương, hoa, quả, trầu cau, nước, tiền vàng, sớ (nếu cúng tại chùa, đền).',
      text: (v) => khan(v, {
        lay: [`Con kính lạy ngài Đương niên Thái tuế Chí đức Tôn thần năm ${v.namAm}.`, 'Con kính lạy chư vị Tôn thần cai quản trong năm.'], body: `Tín chủ con năm nay phạm Thái tuế. Thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án, cầu an đầu năm.

Cúi xin ngài Thái tuế độ lượng, che chở cho con cả năm được mạnh khỏe, bình an, tránh mọi thị phi, tai ách, công việc hanh thông.` }),
    },

    // ===== Đi lễ chùa, đền, đình =====
    lePhat: {
      nhom: NHOM[6], ten: 'Khấn lễ Phật tại chùa', fields: ['noi'], noiLabel: 'Tên chùa', le: 'Lễ chay: hương, hoa (sen, huệ), quả, oản, xôi chè. Không dâng lễ mặn, không đặt tiền vàng mã lên ban Phật.',
      text: (v) => khan(v, {
        mo: true, lay: ['Con kính lạy Đức Phật Thích Ca Mâu Ni, Đức Phật A Di Đà, chư Phật mười phương, chư Đại Bồ Tát, chư Hiền Thánh Tăng.'], body: `Con đến chùa ${D(v.noi)}, thành tâm dâng hương hoa, phẩm vật, lễ bái trước Tam bảo.

Con xin sám hối những lỗi lầm đã gây ra từ thân, khẩu, ý. Cúi xin chư Phật, chư Bồ Tát từ bi gia hộ cho con và gia đình được thân tâm an lạc, phúc thọ khang ninh, mọi việc tốt lành, tâm bồ đề kiên cố.`, ket: 'Nam mô Bổn Sư Thích Ca Mâu Ni Phật! (3 lần)' }),
    },
    ducOng: {
      nhom: NHOM[6], ten: 'Khấn Đức Ông (Đức Chúa Ông) tại chùa', fields: ['noi'], noiLabel: 'Tên chùa', le: 'Có thể dâng lễ mặn (ở ban Đức Ông), hương, hoa, quả, oản.',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Đức Ông Tu Đạt Đa Tôn giả, Già Lam Chân Tể, cùng chư vị Hộ pháp Thiện thần.'], body: `Con đến chùa ${D(v.noi)}, thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Cúi xin Đức Ông chứng giám, phù hộ cho con và gia đình được bình an, mạnh khỏe, công việc hanh thông, tâm đạo vững bền.` }),
    },
    thanhMau: {
      nhom: NHOM[6], ten: 'Khấn Thánh Mẫu tại đền, phủ', fields: ['noi'], noiLabel: 'Tên đền / phủ', le: 'Hương, hoa, quả, trầu cau, rượu, nước, oản, xôi; lễ vàng mã, sớ (tùy nơi).',
      text: (v) => khan(v, {
        lay: ['Con kính lạy Tam tòa Thánh Mẫu: Mẫu Thượng Thiên, Mẫu Thượng Ngàn, Mẫu Thoải.', 'Con kính lạy chư vị Thánh Chầu, Thánh Hoàng, Thánh Cô, Thánh Cậu.'], body: `Con đến ${D(v.noi)}, thành tâm sửa biện hương hoa, lễ vật, kính dâng trước án.

Cúi xin Thánh Mẫu từ bi, chứng giám lòng thành, phù hộ cho con và gia đình được sức khỏe dồi dào, tài lộc hanh thông, gia đạo bình an, mọi điều như ý.` }),
    },
    thanhHoang: {
      nhom: NHOM[6], ten: 'Khấn Thành hoàng tại đình làng', fields: ['noi'], noiLabel: 'Tên đình / làng', le: 'Hương, hoa, quả, trầu cau, rượu, xôi, gà (tùy lệ làng), vàng mã.',
      text: (v) => khan(v, {
        lay: [`Con kính lạy ngài Bản cảnh Thành hoàng làng ${D(v.noi, '……')}.`, 'Con kính lạy chư vị Tôn thần, Thổ địa cai quản trong làng.'], body: `Con thành tâm sửa biện hương hoa, lễ vật, đến đình kính dâng trước án.

Cúi xin ngài Thành hoàng chứng giám, che chở cho dân làng được an cư, mùa màng tươi tốt; phù hộ cho gia đình con được mạnh khỏe, bình an, làm ăn thuận lợi.` }),
    },
  };

  const SAM_LE = {
    bac: 'Miền Bắc: hương, hoa (hoa huệ, hoa cúc), mâm ngũ quả, trầu cau, rượu, nước, vàng mã. Ngày giỗ có mâm cỗ mặn: xôi, gà luộc, giò lụa, canh măng hoặc canh bóng, nem rán, các món xào.',
    trung: 'Miền Trung: hương, hoa, trầu cau, rượu, nước, đèn nến, hoa quả. Mâm cỗ thường có bánh tét hoặc bánh ít, thịt heo luộc, nem, tré, chả, canh, xôi chè.',
    nam: 'Miền Nam: hương, hoa (cúc vàng, vạn thọ), mâm ngũ quả (mãng cầu, dừa, đu đủ, xoài, sung), trà, rượu, đèn. Mâm cỗ thường có thịt kho trứng, canh khổ qua, chả giò, gỏi, xôi, chè.',
  };

  global.VanKhan = { BAI, NHOM, SAM_LE };
})(window);
