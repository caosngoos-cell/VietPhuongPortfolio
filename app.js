(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const W = window.WEB, it = matchMedia('(prefers-reduced-motion: reduce)'), chuot = matchMedia('(hover: hover) and (pointer: fine)');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const anh = (m, co) => `anh/${m.f}-${co}.webp`, tl = m => m.w / m.h;
const giay = d => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`;
// bỏ qua nhóm chưa có ảnh; mỗi sản phẩm nhớ mã của mình
const MUC = W.muc.map(g => ({ ...g, sp: g.sp.filter(k => W.sp[k]?.anh.length), vuot: W.sp[g.vuot]?.anh.length ? g.vuot : '' })).filter(g => g.sp.length || g.vuot);
const SP = MUC.flatMap(g => [g.vuot, ...g.sp].filter(Boolean).map(ma => ({ ma, ...W.sp[ma], goi: W.sp[ma].ten || g.ten, nhom: !!g.vuot && ma !== g.vuot }))) /* goi: nhóm để trống tên thì gọi theo tên dự án */, theoMa = Object.fromEntries(SP.map(p => [p.ma, p]));
SP.forEach(p => { const mau = p.anh.find(m => m.mau)?.mau || '#efede7'; p.anh.forEach(m => m.mau ||= mau); }); // ảnh chưa có màu nền thì mượn màu của ảnh cùng nhóm
const dem = ds => { const v = ds.filter(m => m.v).length, a = ds.length - v; return [v && v + ' video', a && a + ' ảnh'].filter(Boolean).join(', '); };
const the = (m, phan, som, alt = '') => { // phan: ảnh chiếm bao nhiêu phần bề rộng cột
  const k = Math.min(1, tl(m));
  return `<img srcset="${anh(m, 's')} ${Math.round(Math.min(m.w, 900 * k))}w, ${anh(m, 'l')} ${Math.round(Math.min(m.w, 2000 * k))}w" sizes="(min-width:800px) ${Math.ceil(phan * 760)}px, ${Math.ceil(phan * 94)}vw" src="${anh(m, 's')}" alt="${esc(alt)}" width="${m.w}" height="${m.h}"${som ? '' : ' loading="lazy"'} decoding="async">`;
};

/* Chia ảnh thành các hàng cao đều nhau, giữ thứ tự, không cắt ảnh. dich: tổng tỉ lệ mong muốn của một hàng */
function xep(ds, dich, he) { // he: mức tránh xếp ảnh dọc cạnh ảnh quá ngang
  const n = ds.length, tot = [0], tu = [0];
  for (let i = 1; i <= n; i++) {
    tot[i] = Infinity;
    for (let j = 1; j <= Math.min(3, i); j++) {
      const r = ds.slice(i - j, i).map(tl), t = r.reduce((a, b) => a + b, 0);
      const gia = tot[i - j] + Math.log(t / dich) ** 2 + he * Math.log(Math.max(...r) / Math.min(...r)) ** 2;
      if (gia < tot[i] - 1e-9) { tot[i] = gia; tu[i] = i - j; }
    }
  }
  const hang = []; for (let i = n; i > 0; i = tu[i]) hang.unshift({ tu: tu[i], den: i, t: ds.slice(tu[i], i).reduce((s, m) => s + tl(m), 0) });
  return hang;
}
const veHang = (ds, dich, ve, he = .25) => xep(ds, dich, he).map(({ tu, den, t }) => { // hàng quá dọc thì thu hẹp lại cho vừa mắt
  const rong = Math.min(1, t / .95);
  return `<div class="hang"${rong < 1 ? ` style="max-width:${Math.round(rong * 100)}%"` : ''}>${ds.slice(tu, den).map((m, k) => ve(m, tu + k, tl(m) / t * rong)).join('')}</div>`;
}).join('');

/* ---------- Bìa ---------- */
const { may, dt } = W.cover, bia = $('.bia'), biaChu = [W.ten, W.phu, W.nghe].filter(Boolean).join(', ');
bia.innerHTML = may || dt
  ? `<h1 class="an">${esc(biaChu)}</h1><picture>${may && dt ? `<source media="(max-width:700px)" srcset="${anh(dt, 'l')}" width="${dt.w}" height="${dt.h}">` : ''}<img src="${anh(may || dt, 'l')}" alt="" width="${(may || dt).w}" height="${(may || dt).h}" fetchpriority="high"></picture>`
  : `<h1><b>${esc(W.ten)}</b> <span>${esc(W.phu)}</span></h1><p>${esc(W.nghe)}</p>`;
const h1 = $('h1', bia), tenBia = $('b', h1); // tên luôn nằm một dòng: cỡ chữ tự co vừa bề ngang cột, tối đa 137px
const vuaTen = () => { h1.style.fontSize = '100px'; h1.style.fontSize = Math.min(137, Math.floor(1000 * $('p', bia).clientWidth / Math.max(1, tenBia.offsetWidth)) / 10) + 'px'; };
if (tenBia) { vuaTen(); addEventListener('resize', vuaTen); document.fonts?.ready.then(vuaTen); }

/* ---------- Các dự án ---------- */
const luoi = $('#san-pham');
const linkWeb = p => p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${MUC.some(g => g.ma === 'game' && g.sp.includes(p.ma)) ? 'Chơi thử' : 'Mở link'} ↗</a>` : '';
const chu = (p, them = linkWeb(p)) => p.ten || them ? `<div class="o-chu"><span>${p.ten ? `<b>${esc(p.ten)}</b>` : ''}</span>${them}</div>` : '';
const tatCa = p => `<a class="mo-ct" href="#/${p.ma}" aria-label="Xem tất cả ${esc(p.goi)}">Xem tất cả</a>`;
const phai = p => p.link ? `<span class="phim-phai">${linkWeb(p)}${tatCa(p)}</span>` : tatCa(p);
const mui = d => `<svg class="mt" viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'}"/></svg>`;

const o = (p, m, phan, som) => `<div class="o" data-ma="${p.ma}" style="--tl:${tl(m).toFixed(4)};--mau:${m.mau}"><a class="o-hinh"${m.v ? ` data-v="${m.f}"` : ''} href="#/${p.ma}${p.anh.length < 2 ? '/1' : ''}" aria-label="Xem ${esc(p.goi)}">${the(m, phan, som)}</a>${chu(p)}</div>`;
// một sản phẩm bày nhiều ảnh ngay ở trang chính, bấm ảnh nào mở to ảnh đó
const bay = (p, n, som) => {
  const mot = (m, i, phan, phu = '') => `<div class="o" data-ma="${p.ma}" style="--tl:${tl(m).toFixed(4)};--mau:${m.mau}"><a class="o-hinh"${m.v ? ` data-v="${m.f}"` : ''} href="#/${p.ma}/${i + 1}" aria-label="${esc(p.goi)}, ${m.v ? 'video' : 'ảnh'} ${i + 1}">${the(m, phan, som)}${phu}</a></div>`, ds = p.anh.slice(0, n), dau = ds[0], sau = ds.slice(1);
  if (!dau.v || tl(dau) > .8 || sau.length < 2) return `<div class="bay">${veHang(ds, 2.6, mot)}${chu(p, phai(p))}</div>`;
  // video dọc đứng đầu thì hiện to một bên, các ảnh còn lại xếp cao bằng nó
  const r = 1 / xep(sau, 1.35, .6).reduce((t, h) => t + 1 / h.t, 0), rong = tl(dau) / (tl(dau) + r);
  return `<div class="bay"><div class="noi" style="--a:${tl(dau).toFixed(4)}fr;--b:${r.toFixed(4)}fr">${mot(dau, 0, rong, `<span class="xem-phim">Xem video ${giay(dau.d)}</span>`)}<div>${xep(sau, 1.35, .6).map(h => `<div class="hang">${sau.slice(h.tu, h.den).map((m, k) => mot(m, h.tu + k + 1, tl(m) / h.t * (1 - rong))).join('')}</div>`).join('')}</div></div>${chu(p, phai(p))}</div>`;
};
// dự án video: mỗi sản phẩm một hàng 4 khung bằng nhau, nhiều hơn 4 thì bấm mũi tên hoặc vuốt ngang
const mui2 = `<span class="vuot-nut"><button type="button" data-vuot="-1" aria-label="Lùi lại">${mui(-1)}</button><button type="button" data-vuot="1" aria-label="Xem thêm">${mui(1)}</button></span>`;
const phim = p => {
  const k = p.anh.some(m => tl(m) < .8) ? .5625 : 1; // có video dọc thì khung dọc 9:16, không thì khung vuông
  return `<div class="phim vuot"><div class="vuot-dau">${chu(p, `<span class="phim-phai">${linkWeb(p)}${mui2}</span>`)}</div>
  <div class="vuot-ray" style="--k:${k}" role="group" aria-label="${esc(p.goi)}">${p.anh.map((m, i) => `<div class="o" data-ma="${p.ma}" style="--mau:${m.mau};--anh:url(${anh(m, 's')})"><a class="o-hinh${Math.abs(tl(m) / k - 1) > .1 ? ' lot' : ''}"${m.v ? ` data-v="${m.f}"` : ''} href="#/${p.ma}/${i + 1}" aria-label="${esc(p.goi)}, ${m.v ? `phát video ${i + 1}, dài ${m.d} giây` : `ảnh ${i + 1}`}">${the(m, .33)}</a></div>`).join('')}</div></div>`;
};
const vuot = p => `<div class="vuot"><div class="vuot-dau">${chu(p, `<span class="vuot-nut"><button type="button" data-vuot="-1" aria-label="Lùi lại">${mui(-1)}</button><button type="button" data-vuot="1" aria-label="Xem tiếp">${mui(1)}</button></span>`)}</div>
  <div class="vuot-ray" tabindex="0" role="group" aria-label="${esc(p.goi)}, vuốt ngang để xem thêm">${p.anh.map((m, i) => `<a class="o-hinh" href="#/${p.ma}/${i + 1}" style="--tl:${tl(m).toFixed(4)};--mau:${m.mau}" aria-label="${esc(p.goi)} ${i + 1}">${the(m, .8, i < 2)}</a>`).join('')}</div></div>`;
// nhóm banner theo màu: mỗi khung một banner nằm trọn, bấm vào thì mở cả nhóm theo chiều dọc
const nhom = p => { const m = p.anh[0]; return `<a class="nhom" href="#/${p.ma}" aria-label="Xem đầy đủ ${dem(p.anh)}, ${esc(p.goi)}"><span class="nhom-hinh" style="--mau:${m.mau};--anh:url(${anh(m, 's')})">${the(m, .5)}</span><span class="nhom-duoi">${p.ten ? `<b>${esc(p.ten)}</b>` : ''}<span class="xem-them">Xem thêm</span></span></a>`; };

// mỗi project một icon nét mảnh, project mới thêm thì dùng hình ngôi sao
const HINH = {
  'su-kien': '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 2.8v4M16 2.8v4M3.5 10h17"/><path d="m12 12.3 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>',
  banner: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.3" cy="9.5" r="1.6"/><path d="m3.5 17 5-4.4 3.3 2.7 3.9-4.3 5 4.8"/>',
  'video-ai': '<path d="M10.5 4.5c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z"/><path d="M18.5 3v4M16.5 5h4M18.5 17v4M16.5 19h4"/>',
  motion: '<circle cx="14" cy="12" r="7.5"/><path d="m12.2 9 4.6 3-4.6 3z"/><path d="M2.5 8.5h3M1.5 12h3M2.5 15.5h3"/>',
  'layout-video': '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9.5 4v16M9.5 12H21"/>',
  branding: '<path d="M11.6 3.5H5a1.5 1.5 0 0 0-1.5 1.5v6.6l8.3 8.3a1.8 1.8 0 0 0 2.5 0l5.6-5.6a1.8 1.8 0 0 0 0-2.5z"/><circle cx="8" cy="8" r="1.4"/>',
  'minh-hoa': '<path d="m4 20 1.2-4.8L16.3 4.1a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.8 18.8z"/><path d="m14 6.4 3.6 3.6"/>',
  game: '<path d="M7.5 7h9a5 5 0 0 1 4.9 4.2l.7 4.2a2.6 2.6 0 0 1-4.6 2l-1.8-2.2H8.3l-1.8 2.2a2.6 2.6 0 0 1-4.6-2l.7-4.2A5 5 0 0 1 7.5 7z"/><path d="M8.3 9.7v3.4M6.6 11.4H10M15 12.5h.01M17.3 10.3h.01"/>'
};
const bieu = ma => `<i class="bt"><svg viewBox="0 0 24 24" aria-hidden="true">${HINH[ma] || '<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>'}</svg></i>`;

luoi.innerHTML = MUC.map((g, gi) => {
  const ds = g.sp.map(k => theoMa[k]), le = ds.filter(p => !g.bay?.[p.ma]);
  const than = g.vuot ? vuot(theoMa[g.vuot]) + `<div class="cac-nhom">${ds.map(nhom).join('')}</div>`
    : ds.flatMap(p => p.anh).filter(m => m.v).length * 2 >= ds.flatMap(p => p.anh).length ? ds.map(phim).join('') // đa số là video
    : ds.filter(p => g.bay?.[p.ma]).map(p => bay(p, g.bay[p.ma], !gi)).join('') + veHang(le.map(p => p.anh[0]), 2, (m, i, phan) => o(le[i], m, phan));
  return `<section class="bo" id="bo-${g.ma}" data-mau="${theoMa[g.vuot || g.sp[0]].anh[0].mau}">${g.ten ? `<h2>${bieu(g.ma)}<span>${esc(g.ten)}</span></h2>` : ''}${g.moTa?.trim() ? `<p class="mo-ta">${esc(g.moTa.trim())}</p>` : ''}${than}</section>`;
}).join('');

$$('.vuot').forEach(v => {
  const ray = $('.vuot-ray', v), nut = $$('[data-vuot]', v), buoc = v.matches('.phim') ? 1.03 : .82; // hàng video: mỗi lần bấm sang hẳn 4 video tiếp theo
  const dau = () => { nut[0].parentNode.hidden = ray.scrollWidth <= ray.clientWidth + 4; nut[0].disabled = ray.scrollLeft < 4; nut[1].disabled = ray.scrollLeft > ray.scrollWidth - ray.clientWidth - 4; };
  nut.forEach(b => b.addEventListener('click', () => ray.scrollBy({ left: b.dataset.vuot * ray.clientWidth * buoc, behavior: it.matches ? 'auto' : 'smooth' })));
  ray.addEventListener('scroll', dau, { passive: true }); addEventListener('resize', dau); dau();
});

/* video xem trước chỉ tải và chạy khi ô nằm trong màn hình */
const thay = new IntersectionObserver(es => es.forEach(e => {
  let v = $('video', e.target);
  if (!e.isIntersecting) return v?.pause();
  if (!v) {
    v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = `video/${e.target.dataset.v}-xem.mp4`;
    v.addEventListener('playing', () => v.classList.add('chay')); e.target.append(v);
  }
  if (!xem.open && !docNhom.open) v.play().catch(() => {});
}), { threshold: .35 });
const xemTruoc = chay => $$('.o-hinh video').forEach(v => { if (!chay) return v.pause(); const b = v.getBoundingClientRect(); if (b.width && b.bottom > 0 && b.top < innerHeight) v.play().catch(() => {}); });

/* rê chuột ngang trên một ô để lướt nhanh các ảnh cùng khổ */
$$('.hang > .o').forEach(e => {
  const hinh = $('.o-hinh', e), ds = theoMa[e.dataset.ma].anh; if (e.closest('.bay,.phim') || ds[0].v) return;
  const cung = ds.filter(m => !m.v && Math.abs(tl(m) / tl(ds[0]) - 1) < .2).slice(0, 7); let lop, vi = 0; if (cung.length < 2) return;
  const doi = n => { if (n === vi) return; vi = n; for (const l of lop) l.forEach((x, k) => x.classList.toggle('hien', k === n)); };
  hinh.addEventListener('pointerenter', () => {
    if (!chuot.matches || lop) return;
    hinh.insertAdjacentHTML('beforeend', cung.slice(1).map(m => `<img class="luot" src="${anh(m, 's')}" alt="">`).join('') + `<span class="vach">${cung.map((_, k) => `<i${k ? '' : ' class="hien"'}></i>`).join('')}</span>`);
    lop = [$$('img', hinh), $$('.vach i', hinh)];
  });
  hinh.addEventListener('pointermove', ev => { if (!lop) return; const b = hinh.getBoundingClientRect(); doi(Math.max(0, Math.min(cung.length - 1, Math.floor((ev.clientX - b.left) / b.width * cung.length)))); });
  hinh.addEventListener('pointerleave', () => lop && doi(0));
});

/* ---------- Thanh dự án, màu nền đổi nhẹ theo dự án đang xem ---------- */
const loc = $('.loc'); loc.innerHTML = MUC.map(g => `<a href="#bo-${g.ma}">${esc(g.ngan || g.ten || 'Project')}</a>`).join('');
const vuaMenu = () => { loc.classList.remove('rong'); loc.classList.toggle('rong', loc.scrollWidth > loc.clientWidth + 1); }; vuaMenu(); addEventListener('resize', vuaMenu); document.fonts?.ready.then(vuaMenu); // nhiều project thì menu dùng cả bề ngang
const theo = new IntersectionObserver(es => es.forEach(e => {
  const a = $(`a[href="#${e.target.id}"]`, loc);
  if (!e.isIntersecting) { a.removeAttribute('aria-current'); if (!$('[aria-current]', loc)) document.documentElement.style.removeProperty('--nen'); return; }
  a.setAttribute('aria-current', 'true'); document.documentElement.style.setProperty('--nen', e.target.dataset.mau);
  loc.scrollTo({ left: a.offsetLeft - (loc.clientWidth - a.offsetWidth) / 2, behavior: it.matches ? 'auto' : 'smooth' });
}), { rootMargin: '-35% 0px -64% 0px' });

/* ---------- Đường dẫn: #/ma và #/ma/so-anh ---------- */
const xem = $('#xem'), docNhom = $('#doc'), cot = $('.doc-cot');
let luoiCua = null; // sản phẩm đang dàn thành lưới
const doc = () => { const m = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?$/), p = m && theoMa[m[1]], a = p && m[2] && p.anh[m[2] - 1]; return { p: p || null, n: a ? +m[2] : p?.anh.length === 1 ? 1 : 0 }; };
const di = (h, thayThe) => { const sau = (history.state?.sau || 0) + (thayThe ? 0 : 1); history[thayThe ? 'replaceState' : 'pushState']({ sau }, '', h || location.href.split('#')[0]); capNhat(); };
const lui = h => history.state?.sau ? history.back() : di(h, true);

const hep = matchMedia('(max-width:700px)');
const chiaHang = (ds, n) => { // mỗi hàng n ảnh, trả về các hàng và tổng tỉ lệ từng hàng
  const hang = []; ds.forEach((m, i) => { if (i % n === 0) hang.push([]); hang.at(-1).push([m, i]); });
  const tong = hang.map(h => h.reduce((t, [m]) => t + tl(m), 0)), cuoi = hang.length - 1;
  if (cuoi && hang[cuoi].length < n) tong[cuoi] = Math.max(tong[cuoi], Math.max(...tong.slice(0, -1)) / 1.6); // hàng cuối thiếu ảnh thì không phình to
  return { hang, tong, cuoi, k: tong.reduce((t, x) => t + 1 / x, 0) };
};
const soCot = p => { // nhóm banner: 4 ảnh một hàng, điện thoại 2. Sản phẩm khác: chọn số ảnh một hàng sao cho ảnh hiện to nhất mà vẫn vừa một màn hình
  const ngang = p.anh.reduce((t, m) => t + tl(m), 0) / p.anh.length;
  if (hep.matches) return !p.nhom && ngang > 1.8 ? 1 : 2;
  if (p.nhom) return 4;
  const to = n => { // tổng diện tích ảnh, trừ điểm nếu hàng cuối chỉ có một ảnh lẻ
    const { hang, tong, k, cuoi } = chiaHang(p.anh, n), w = Math.min(innerWidth - 80, 1320, (innerHeight - 98 - cuoi * 14) / k);
    return w * w * hang.reduce((t, h, i) => t + h.reduce((x, [m]) => x + tl(m), 0) / tong[i] ** 2, 0) * (cuoi && hang[cuoi].length < 2 ? .8 : 1);
  };
  return [3, 4, 5, 6].reduce((a, b) => to(b) > to(a) ? b : a);
};
// bộ có nhiều ảnh ngang: 2 ảnh ngang một hàng, ảnh vuông và dọc gom riêng 4 ảnh một hàng, vẫn theo thứ tự đã xếp
const laNgang = m => tl(m) > 1.2, haiCot = p => !hep.matches && (p.nhom ? p.anh.some(laNgang) : p.anh.filter(laNgang).length * 2 >= p.anh.length);
const chiaHai = ds => {
  const hang = [], cho = { true: [], false: [] };
  ds.forEach((m, i) => { const k = laNgang(m), c = cho[k]; c.push([m, i]); if (c.length === (k ? 2 : 4)) hang.push(c.splice(0)); });
  const le = [...cho.true, ...cho.false].sort((a, b) => a[1] - b[1]); if (le.length) hang.push(le); // ảnh lẻ còn lại nằm chung hàng cuối
  return { hang, tong: hang.map(h => Math.max(h.reduce((t, [m]) => t + tl(m), 0), h.some(([m]) => laNgang(m)) ? 3 : 2.25)), cuoi: 0, k: 1 }; // hàng ít ảnh thì không phình to
};
function moDoc(p) { // dàn cả sản phẩm thành lưới trên nền đen mờ
  luoiCua = p; const hai = haiCot(p), n = hai ? 4 : soCot(p), { hang, tong, cuoi, k } = hai ? chiaHai(p.anh) : chiaHang(p.anh, n); cot.classList.toggle('hai', hai);
  cot.style.setProperty('--k', k.toFixed(4)); cot.style.setProperty('--hang', cuoi);
  cot.innerHTML = hang.map((h, r) => `<div class="doc-hang">${h.map(([m, i]) => `<figure class="m" style="--tl:${tl(m).toFixed(4)};--phan:${(tl(m) / tong[r]).toFixed(5)};--so:${h.length - 1};background-image:url(${anh(m, 's')})">${the(m, tl(m) / tong[r] * (n < 3 ? 1.05 : 1.8), true, `${p.goi}, ${m.v ? 'video' : 'hình'} ${i + 1}`)}
    <button type="button" data-i="${i}" ${m.v ? `class="phat" aria-label="Phát video ${i + 1}, dài ${m.d} giây"><span>${giay(m.d)}</span>` : `aria-label="Phóng to ảnh ${i + 1}">`}</button></figure>`).join('')}</div>`).join('') + (p.chuThich ? `<p class="doc-chu">${esc(p.chuThich)}</p>` : '');
  $('#doc-ten').textContent = `${p.goi}, ${dem(p.anh)}`; if (!docNhom.open) docNhom.showModal(); docNhom.scrollTop = 0;
}
hep.addEventListener('change', () => docNhom.open && moDoc(luoiCua));
// ảnh thì lướt trong cùng sản phẩm; video thì xem liền mạch mọi video của dự án
const cungLoai = (p, m) => (m.v ? MUC.find(g => g.vuot === p.ma || g.sp.includes(p.ma)).sp.map(k => theoMa[k]) : [p]).flatMap(q => q.anh.map((x, i) => ({ m: x, h: `#/${q.ma}/${i + 1}` }))).filter(x => !x.m.v === !m.v);
const tatPhim = () => { const v = $('video', xem); v.pause(); if (v.src) { v.removeAttribute('src'); v.load(); } };
function capNhat() { // #/ma: dàn lưới; #/ma/số: mở to một ảnh, đóng thì về lưới nếu đang mở lưới, không thì về trang chủ
  const { p, n } = doc();
  if (p && !n) { if (xem.open) xem.close(); if (!docNhom.open || luoiCua !== p) moDoc(p); }
  else if (!p && docNhom.open) { docNhom.close(); cot.innerHTML = ''; }
  document.title = p ? `${p.goi} · ${W.ten}` : `${W.ten} ${W.phu}`;
  if (p && n) {
    const m = p.anh[n - 1], a = cungLoai(p, m).map(x => x.m), hinh = $('img', xem), v = $('video', xem), ghiChu = $('.xem-chu', xem);
    xem.style.setProperty('--tl', tl(m).toFixed(4)); xem.style.setProperty('--anh', `url(${anh(m, 's')})`);
    ghiChu.textContent = p.chuThich || ''; ghiChu.hidden = !p.chuThich;
    hinh.hidden = !!m.v; v.hidden = !m.v; $$('[data-lam=x-truoc],[data-lam=x-sau],#xem-so', xem).forEach(e => e.hidden = a.length < 2); $('#xem-so').textContent = `${a.indexOf(m) + 1} / ${a.length}`;
    if (m.v) { hinh.removeAttribute('src'); v.poster = anh(m, 'l'); v.src = `video/${m.f}.mp4`; v.setAttribute('aria-label', `${p.goi}, video ${n}`); v.play().catch(() => {}); }
    else { tatPhim(); hinh.removeAttribute('src'); hinh.src = anh(m, 'l'); hinh.alt = `${p.goi}, hình ${n}`; }
    if (!xem.open) xem.showModal();
    if (!m.v) for (const k of [1, -1]) new Image().src = anh(a[(a.indexOf(m) + k + a.length) % a.length], 'l');
  } else if (xem.open) xem.close();
  xemTruoc(!p);
}
const chuyenAnh = (k, dung) => { const { p, n } = doc(); if (!n) return; const m = p.anh[n - 1], a = cungLoai(p, m), i = a.findIndex(x => x.m === m) + k; if (a.length > 1 && !(dung && i >= a.length)) di(a[(i + a.length) % a.length].h, true); };
$('video', xem).addEventListener('ended', () => chuyenAnh(1, true)); // hết video thì tự chạy video tiếp theo
xem.addEventListener('close', tatPhim);
const LAM = { dong: () => lui(''), 'x-truoc': () => chuyenAnh(-1), 'x-sau': () => chuyenAnh(1), 'x-dong': () => lui(docNhom.open ? '#/' + luoiCua.ma : '') };

document.addEventListener('click', e => {
  const l = e.target.closest('[data-lam]'); if (l) return LAM[l.dataset.lam]();
  const a = e.target.closest('a[href^="#/"]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); return di(a.getAttribute('href')); }
  const b = e.target.closest('.m button');
  if (b) return di(`#/${luoiCua.ma}/${+b.dataset.i + 1}`);
  if (e.target === xem || e.target === $('img', xem)) return LAM['x-dong'](); // bấm vào ảnh hoặc ra vùng tối là đóng
  if (docNhom.contains(e.target) && !e.target.closest('.m,button')) LAM.dong(); // bấm ra vùng tối là đóng
});
docNhom.addEventListener('cancel', e => { if (e.target !== docNhom) return; e.preventDefault(); LAM.dong(); });
xem.addEventListener('cancel', e => { e.preventDefault(); LAM['x-dong'](); });
document.addEventListener('keydown', e => {
  const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || e.altKey || e.ctrlKey || e.metaKey || (e.target.tagName === 'VIDEO' && !e.target.hidden)) return;
  if (xem.open) chuyenAnh(k);
});
let x0 = null, y0 = 0;
xem.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
xem.addEventListener('touchend', e => { if (x0 === null || visualViewport?.scale > 1.05) return; const t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.4) chuyenAnh(dx < 0 ? 1 : -1); x0 = null; });
addEventListener('popstate', capNhat); addEventListener('hashchange', capNhat);

// phóng to ảnh bằng hai ngón rồi đóng lại thì trang trở về cỡ vừa màn hình
xem.addEventListener('close', () => { const m = $('meta[name=viewport]'), cu = m.content; if ((window.visualViewport?.scale || 1) > 1.02) { m.content = cu + ', maximum-scale=1'; setTimeout(() => { m.content = cu; }, 400); } });

/* ---------- Không cho lưu ảnh, video ---------- */
// chặn bấm chuột phải, nhấn giữ, kéo ảnh ra ngoài, Ctrl+S và nút tải trong khung video. Chụp màn hình thì web nào cũng không chặn được
document.addEventListener('contextmenu', e => { if (e.target.closest?.('dialog') || document.elementsFromPoint(e.clientX, e.clientY).some(x => x.matches('img,video,picture,.o-hinh,.nhom'))) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.closest?.('img,video,a')) e.preventDefault(); });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); });
const khoa = v => { v.setAttribute('controlslist', 'nodownload noremoteplayback'); v.disablePictureInPicture = true; };
$$('video').forEach(khoa);

/* ---------- Nút Chỉnh sửa, chỉ chủ web thấy ---------- */
// hiện khi xem trên máy của chủ web, hoặc trên trình duyệt đã mở link có #sua một lần. Trang sửa chỉ chạy trên máy đó nên người khác không sửa được
const taiMay = ['localhost', '127.0.0.1'].includes(location.hostname); let chuWeb = taiMay;
try { if (location.hash === '#sua') { localStorage.setItem('chu-web', '1'); history.replaceState(null, '', location.pathname); } chuWeb ||= localStorage.getItem('chu-web') === '1'; } catch {}
if (chuWeb) document.body.insertAdjacentHTML('beforeend', `<a class="nut-sua" href="http://localhost:${taiMay ? location.port : 4173}/quan-ly.html" target="quan-ly" title="Chỉ mình bạn thấy nút này">Chỉnh sửa</a>`);

/* ---------- Khởi động ---------- */
if (!it.matches) $$('.o-hinh[data-v]').forEach(e => thay.observe(e));
$$('.bo').forEach(b => theo.observe(b));
capNhat();
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) new BroadcastChannel('web-cv').onmessage = () => location.reload(); // đang sửa ở trang quản lý thì web tự cập nhật
})();
