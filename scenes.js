// Cảnh nền tự vẽ bằng canvas. Mỗi cảnh: build(w, h, R) trả về hàm vẽ theo thời gian t (giây).
// R là vùng đặt chủ thể: nửa phải trên màn rộng, phần dưới trên điện thoại.
{
const TAU = Math.PI * 2;
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, w * DPR); c.height = Math.max(1, h * DPR); const x = c.getContext('2d'); x.scale(DPR, DPR); f(x); return c; };
const DPR = Math.min(1.6, window.devicePixelRatio || 1);
const vgrad = (c, h, ...s) => { const g = c.createLinearGradient(0, 0, 0, h); s.forEach(([p, k]) => g.addColorStop(p, k)); return g; };
const sprites = {};
const dot = (c, x, y, r, rgb, a = 1) => { // đốm sáng
  const s = sprites[rgb] ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(255,255,255,1)`); g.addColorStop(.16, `rgba(${rgb},1)`); g.addColorStop(.42, `rgba(${rgb},.28)`); g.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return k; })();
  c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
const haze = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const grid = (c, w, h, rgb, a, s = 34) => { c.strokeStyle = `rgba(${rgb},${a})`; c.lineWidth = 1; c.beginPath(); for (let x = .5; x < w; x += s) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = .5; y < h; y += s) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); };
const GOLD = '255,196,72', CYAN = '96,205,255', WARM = '255,176,96', ROSE = '255,132,150', MINT = '120,235,200';

const WORDS = [['KỲ VỌNG',9],['CÂU HỎI',10],['THUẾ QUAN',6],['DI TRUYỀN',6],['PHÚC LỢI',7],['THIẾT KẾ',8],['TĂNG TRƯỞNG',7],['CƠ CHẾ',7],['LAO ĐỘNG',6],['CÀ PHÊ',4],['RDD',5],['MEDICARE',4],['CARBON',4],['TÍN DỤNG',4],['LẠM PHÁT',5],['TỶ GIÁ',4],['CÔNG ĐOÀN',3],['ĐỔI MỚI',5],['NÔNG DÂN',4],['THEORY',5],['DID',4],['IV',4],['RCT',5],['HÔN NHÂN',3],['AI',5],['TRUNG GIAN',4],['LƯƠNG TỐI THIỂU',5],['MÔI TRƯỜNG',4],['THỦ TỤC',4],['QUỐC HỘI',3],['ĐỒNG TIỀN',3],['ĐIỆN',3],['DỮ LIỆU',5],['ĐỐI CHỨNG',5],['RỦI RO',3],['CHẤT LƯỢNG',4],['NỖ LỰC',4],['GIA ĐÌNH',4],['DỰ BÁO',3],['STARTUP',3]];

function skyline(c, w, y0, r, hmin, hmax, body, lit, alpha) {
  let x = -10; const tw = [];
  while (x < w) { const bw = 26 + r() * 58, bh = hmin + r() * r() * (hmax - hmin); const g = c.createLinearGradient(x, 0, x + bw, 0); g.addColorStop(0, body[0]); g.addColorStop(1, body[1]); c.fillStyle = g; c.fillRect(x, y0 - bh, bw, bh);
    if (r() > .7) c.fillRect(x + bw / 2 - 1, y0 - bh - 18 * r() - 8, 2, 26); if (r() > .75) { c.beginPath(); c.moveTo(x, y0 - bh); c.lineTo(x + bw, y0 - bh - 16); c.lineTo(x + bw, y0 - bh); c.fill(); }
    const sx = 5 + (r() * 3 | 0), sy = 7 + (r() * 3 | 0), p = .16 + r() * .42;
    for (let a = x + 4; a < x + bw - 4; a += sx) for (let b = y0 - bh + 7; b < y0 - 4; b += sy) if (r() < p) { c.fillStyle = `rgba(${lit[r() * lit.length | 0]},${alpha * (.35 + r() * .65)})`; c.fillRect(a, b, sx - 2.4, sy - 4); if (r() < .012) tw.push([a, b]); }
    x += bw + (r() > .8 ? 10 * r() : 0); }
  return tw;
}

const SC = {
  city(w, h, R, opt = {}) {
    const r = rng(7), wide = R.x > 0, y0 = h - Math.min(110, h * .17); let tw = [];
    const bg = layer(w, h, c => {
      c.fillStyle = vgrad(c, h, [0, '#040822'], [.45, '#0a2150'], [.78, '#1d5f7d'], [1, '#0a1a38']); c.fillRect(0, 0, w, h);
      haze(c, w * .72, y0, Math.max(w * .5, 320), '120,220,210', .34); haze(c, w * .3, y0 + 10, w * .4, '255,190,110', .14);
      skyline(c, w, y0, r, 40, Math.min(210, h * .34), ['#12305c', '#0d2347'], ['150,200,235', '255,220,160'], .35);
      tw = skyline(c, w, y0, r, 24, Math.min(300, h * .46), ['#0a1836', '#060f26'], ['255,206,120', '255,232,180', '170,215,245'], .95);
      const snap = document.createElement('canvas'); snap.width = c.canvas.width; snap.height = c.canvas.height; snap.getContext('2d').drawImage(c.canvas, 0, 0);
      c.fillStyle = '#071430'; c.fillRect(0, y0, w, h - y0); c.save(); c.translate(0, y0 * 2); c.scale(1, -1); c.globalAlpha = .42; c.beginPath(); c.rect(0, y0 - (h - y0), w, h - y0); c.clip(); c.drawImage(snap, 0, 0, w, h); c.restore();
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(5,12,34,${.2 + r() * .4})`; c.fillRect(r() * w - 40, y0 + r() * (h - y0), 60 + r() * 160, 1.5); }
      // mây chữ: từ khóa của chính 25 paper
      const box = [], put = opt.words === false ? [] : WORDS.slice().sort((a, b) => b[1] - a[1]), top = wide ? 74 : R.y, bot = y0 - Math.min(150, h * .22), k = wide ? Math.min(1.15, w / 1250) : .72;
      c.textBaseline = 'top'; c.shadowColor = 'rgba(120,200,255,.55)'; c.shadowBlur = 12;
      for (const pass of [1, .62]) for (const [t, s] of put) { const f = (8 + s * s * .44) * k * pass; c.font = `600 ${f}px BeVietnam,sans-serif`; const tw2 = c.measureText(t).width, th = f * 1.12;
        for (let n = 0; n < 90; n++) { const cx = R.x + R.w * (.5 + (r() - .5) * .98), cy = top + (bot - top) * r(), e = ((cx - R.x - R.w / 2) / (R.w * .53)) ** 2 + ((cy - (top + bot) / 2) / ((bot - top) * .6)) ** 2, x = cx - tw2 / 2, y = cy;
          if (e > 1 || x < R.x + (wide ? w * .055 : 4) || x + tw2 > w - 12 || y + th > bot + 30 || box.some(b => x < b[2] + 5 && x + tw2 > b[0] - 5 && y < b[3] + 1 && y + th > b[1] - 1)) continue;
          box.push([x, y, x + tw2, y + th]); c.fillStyle = `rgba(255,255,255,${pass < 1 ? .5 + r() * .2 : .72 + s * .028})`; c.fillText(t, x, y); break; } }
      c.shadowBlur = 0;
    });
    return (c, t) => { c.drawImage(bg, 0, 0, w, h); c.globalCompositeOperation = 'lighter';
      tw.forEach(([x, y], i) => dot(c, x, y, 7, GOLD, .35 + .4 * Math.sin(t * 1.3 + i * 2)));
      const n = Math.round(w / 13), A = Math.min(64, h * .1), m = y0 - Math.min(120, h * .19); for (let i = 0; i <= n; i++) { const x = i / n * w, u = x / 210 - t * .22, y = m - A * Math.sin(u) - i / n * 40, p = .5 + .5 * Math.sin(i * .6 - t * 2.4); dot(c, x, y, 5 + p * 6, GOLD, .5 + p * .5); }
      c.globalCompositeOperation = 'source-over'; };
  },

  w36063(w, h, R) { // cảng đêm: tiền thuế đi ra, một phần quay lại
    const r = rng(11), y0 = h - Math.min(120, R.h * .3), s = Math.min(R.w / 560, R.h / 420, 1.25), X = R.x + R.w * .5, bg = layer(w, h, c => {
      c.fillStyle = vgrad(c, h, [0, '#030a1f'], [.6, '#0b2c58'], [.86, '#1c5d86'], [1, '#05132b']); c.fillRect(0, 0, w, h); grid(c, w, y0, '110,190,255', .055);
      haze(c, X + 120 * s, y0, 380 * s, '255,170,90', .34); skyline(c, w, y0, r, 8, 46, ['#0a1d40', '#081731'], ['255,206,120'], .8);
      for (const cx of [-250, 235]) { c.save(); c.translate(X + cx * s, y0); c.scale(s, s); c.strokeStyle = '#0a1a38'; c.lineWidth = 7; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-16, -190); c.moveTo(26, 0); c.lineTo(16, -190); c.moveTo(-20, -90); c.lineTo(20, -90); c.moveTo(-100, -186); c.lineTo(110, -186); c.moveTo(0, -232); c.lineTo(0, -186); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -230); c.lineTo(-96, -188); c.moveTo(0, -230); c.lineTo(106, -188); c.moveTo(-60, -186); c.lineTo(-60, -140); c.stroke(); c.restore(); }
      c.fillStyle = vgrad(c, h, [0, '#0d3a62'], [y0 / h, '#0f436c'], [1, '#040e22']); c.fillRect(0, y0, w, h - y0);
      c.save(); c.translate(X, y0 + 16 * s); c.scale(s, s); const col = [['#c8553d', '#8f3628'], ['#e0a13a', '#a06f1f'], ['#2f7fa8', '#1d5676'], ['#d7dde6', '#97a2b3'], ['#3f9a86', '#27685a']];
      const hs = [3, 4, 5, 5, 4, 5, 4, 3]; hs.forEach((n, i) => { for (let j = 0; j < n; j++) { const q = col[r() * 5 | 0], x = -196 + i * 44, y = -58 - j * 23; c.fillStyle = q[0]; c.fillRect(x, y, 42, 21); c.fillStyle = q[1]; c.fillRect(x, y + 15, 42, 6); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (let k = 5; k < 42; k += 6) { c.beginPath(); c.moveTo(x + k, y + 1); c.lineTo(x + k, y + 20); c.stroke(); } } });
      c.fillStyle = '#e8edf4'; c.fillRect(162, -140, 46, 104); c.fillStyle = '#b6c1d1'; c.fillRect(162, -140, 10, 104); c.fillRect(154, -148, 62, 9); c.fillStyle = '#ffcf7a'; for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) c.fillRect(177 + b * 10, -130 + a * 21, 6, 8);
      const g = c.createLinearGradient(0, -38, 0, 24); g.addColorStop(0, '#9e3b2d'); g.addColorStop(.55, '#7a2a22'); g.addColorStop(.56, '#111b36'); g.addColorStop(1, '#0a1124'); c.fillStyle = g; c.beginPath(); c.moveTo(-262, -44); c.lineTo(-206, -37); c.lineTo(222, -37); c.lineTo(214, 24); c.lineTo(-216, 24); c.closePath(); c.fill(); c.restore();
    });
    const pts = Array.from({ length: 70 }, () => [r() * w, y0 + 14 + r() * (h - y0), 20 + r() * 80, r() * 6]);
    const A = [X - R.w * .44, y0 - 30 * s], B = [X + R.w * .42, y0 - 215 * s], arc = (u, k) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - Math.sin(u * Math.PI) * k * s];
    return (c, t) => { c.drawImage(bg, 0, 0, w, h); c.globalCompositeOperation = 'lighter'; pts.forEach(([x, y, l, p]) => { c.fillStyle = `rgba(255,190,110,${.05 + .1 * (1 + Math.sin(t * 1.4 + p))})`; c.fillRect(x + Math.sin(t * .6 + p) * 8, y, l, 1.6); });
      for (let i = 0; i < 26; i++) { const u = (i / 26 + t * .055) % 1, [x, y] = arc(u, 150); dot(c, x, y, 8, CYAN, .85 * Math.sin(u * Math.PI)); if (i % 2) { const [a, b] = arc(1 - u, 88); dot(c, a, b, 10, GOLD, Math.sin(u * Math.PI)); } }
      dot(c, B[0], B[1], 30 + 4 * Math.sin(t * 2), GOLD, .9); c.globalCompositeOperation = 'source-over'; };
  },

  w36069(w, h, R) { // chuỗi xoắn và ngôi nhà
    const r = rng(5), y0 = h - Math.min(70, R.h * .17), s = Math.min(R.w / 520, R.h / 420, 1.25), hx = R.x + R.w * .7, X = R.x + R.w * .27, bg = layer(w, h, c => {
      c.fillStyle = vgrad(c, h, [0, '#0b0820'], [.6, '#2a1744'], [.9, '#5a2b50'], [1, '#150b26']); c.fillRect(0, 0, w, h); grid(c, w, y0, '255,150,190', .04);
      for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,235,240,${r() * .6})`; c.fillRect(r() * w, r() * y0 * .8, 1.4, 1.4); }
      haze(c, hx, y0 - 60 * s, 300 * s, '255,176,96', .5); c.fillStyle = '#120a22'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y0 + 8); c.quadraticCurveTo(w * .5, y0 - 16, w, y0 + 6); c.lineTo(w, h); c.fill();
      c.save(); c.translate(hx, y0); c.scale(s, s); c.fillStyle = '#1d1233'; c.fillRect(-92, -128, 184, 130); c.fillStyle = '#2b1a49'; c.fillRect(20, -128, 72, 130); c.fillStyle = '#0e0719'; c.beginPath(); c.moveTo(-116, -122); c.lineTo(0, -214); c.lineTo(116, -122); c.fill(); c.fillRect(48, -204, 20, 50);
      const win = (x, y, a, b) => { c.shadowColor = 'rgba(255,180,90,.9)'; c.shadowBlur = 26; const g = c.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, '#ffe3a3'); g.addColorStop(1, '#ffab4f'); c.fillStyle = g; c.fillRect(x, y, a, b); c.shadowBlur = 0; };
      win(-70, -98, 78, 62); win(-10, -168, 22, 22); c.fillStyle = '#0e0719'; c.fillRect(38, -72, 34, 72);
      const man = (x, y, k) => { c.fillStyle = '#1b0f2c'; c.beginPath(); c.arc(x, y - 30 * k, 7 * k, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 11 * k, y); c.quadraticCurveTo(x - 11 * k, y - 22 * k, x, y - 22 * k); c.quadraticCurveTo(x + 11 * k, y - 22 * k, x + 11 * k, y); c.fill(); };
      man(-50, -36, 1.25); man(-24, -36, 1.05); man(-4, -36, .8); c.fillStyle = '#1b0f2c'; c.fillRect(-32, -98, 2, 62); c.restore();
    });
    return (c, t) => { c.drawImage(bg, 0, 0, w, h); c.globalCompositeOperation = 'lighter'; const N = 44, top = R.y + 26, L = y0 - 26 - top, W = 62 * s;
      for (let i = 0; i < N; i++) { const u = i / (N - 1), y = top + L * u, f = u * 9.5 + t * .55, x = X + (u - .5) * -46 * s, a = Math.sin(f), b = Math.cos(f), e = Math.min(1, u * 6, (1 - u) * 6); if (i % 2 === 0) { c.strokeStyle = `rgba(255,170,190,${.22 * e})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + a * W, y); c.lineTo(x - a * W, y); c.stroke(); }
        dot(c, x + a * W, y, (8 + b * 4) * s + 3, ROSE, (.65 + b * .35) * e); dot(c, x - a * W, y, (8 - b * 4) * s + 3, CYAN, (.65 - b * .35) * e); }
      dot(c, hx - 32 * s, y0 - 68 * s, 120 * s, WARM, .1 + .04 * Math.sin(t * 1.7)); c.globalCompositeOperation = 'source-over'; };
  },

  w36064(w, h, R) { // tường giấy tờ giữa người bệnh và thuốc
    const r = rng(23), y0 = h - Math.min(60, R.h * .15), s = Math.min(R.w / 540, R.h / 400, 1.25), X = R.x + R.w * .5, bx = X + 205 * s, bg = layer(w, h, c => {
      c.fillStyle = vgrad(c, h, [0, '#031516'], [.65, '#0a3a3c'], [1, '#04191b']); c.fillRect(0, 0, w, h); grid(c, w, h, '120,235,200', .06); haze(c, bx, y0 - 70 * s, 260 * s, '120,235,200', .42); haze(c, X, y0, 300 * s, '255,240,210', .16);
      c.fillStyle = '#031011'; c.fillRect(0, y0, w, h - y0);
      [[-150, 26], [-86, 40], [-20, 52], [46, 44], [108, 30]].forEach(([x, n], k) => { for (let i = 0; i < n; i++) { const o = (r() - .5) * 9, y = y0 - 4 - i * 4.5 * s, v = 205 + r() * 45 | 0; c.save(); c.translate(X + (x + o) * s, y); c.rotate((r() - .5) * .025); c.fillStyle = `rgb(${v},${v - 3},${v - 14})`; c.fillRect(-30 * s, 0, 60 * s, 3.3 * s); c.fillStyle = 'rgba(0,30,32,.35)'; c.fillRect(-30 * s, 2.4 * s, 60 * s, 1.4 * s); if (r() > .86) { c.fillStyle = ['#e2573b', '#f3c921', '#4bb8a0'][r() * 3 | 0]; c.fillRect(24 * s, -.5, 11 * s, 3.4 * s); } c.restore(); } });
      c.save(); c.translate(bx, y0); c.scale(s, s); const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#b8591c'); g.addColorStop(.3, '#ffae5e'); g.addColorStop(1, '#a34a12'); c.fillStyle = g; c.fillRect(-33, -92, 66, 92); c.fillStyle = '#f4f7f6'; c.fillRect(-37, -114, 74, 24); c.fillStyle = 'rgba(0,40,40,.18)'; for (let i = -34; i < 36; i += 6) c.fillRect(i, -114, 2, 24); c.fillStyle = '#fffaf0'; c.fillRect(-33, -72, 66, 46); c.fillStyle = '#0b3a3c'; c.fillRect(-24, -62, 40, 5); c.fillRect(-24, -52, 30, 3); c.fillRect(-24, -45, 34, 3); c.restore();
      c.save(); c.translate(X - 222 * s, y0); c.scale(s * 1.25, s * 1.25); c.fillStyle = '#8fcfc2'; c.beginPath(); c.arc(0, -56, 9, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-13, 0); c.lineTo(-11, -36); c.quadraticCurveTo(0, -52, 11, -36); c.lineTo(13, 0); c.lineTo(3, 0); c.lineTo(0, -16); c.lineTo(-3, 0); c.fill(); c.restore();
    });
    const F = Array.from({ length: 9 }, () => [r(), r(), r() * 6, .6 + r() * .7]);
    return (c, t) => { c.drawImage(bg, 0, 0, w, h);
      F.forEach(([a, b, p, k]) => { const u = (b + t * .035 * k) % 1, x = X + (a - .5) * 330 * s + Math.sin(t + p) * 16, y = R.y + u * (y0 - R.y - 230 * s) + 10; c.save(); c.translate(x, y); c.rotate(Math.sin(t * .9 + p) * .5); c.scale(k * s, k * s * (.55 + .45 * Math.abs(Math.cos(t * .7 + p)))); c.globalAlpha = Math.sin(u * Math.PI) * .9; c.fillStyle = '#eef3ee'; c.fillRect(-17, -22, 34, 44); c.fillStyle = '#5f8583'; for (let i = 0; i < 5; i++) c.fillRect(-11, -14 + i * 7, i === 4 ? 12 : 22, 2.2); c.restore(); });
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const u = (i / 22 + t * .045) % 1, x = X + (-222 + 427 * u) * s, y = y0 - (70 + Math.sin(u * Math.PI) * 215 + Math.sin(u * 26) * 6) * s; dot(c, x, y, 9, MINT, .9 * Math.sin(u * Math.PI)); } c.globalCompositeOperation = 'source-over'; };
  },

  w36076(w, h, R) { // đồng tiền cận cảnh: tiền công và giờ làm
    const r = rng(41), M = Math.min(R.w * .46, R.h * .56), bg = layer(w, h, c => { c.fillStyle = vgrad(c, h, [0, '#0c0705'], [.6, '#22130c'], [1, '#080403']); c.fillRect(0, 0, w, h); haze(c, R.x + R.w * .6, R.y + R.h * .4, M * 2.2, '210,120,60', .3); });
    const coin = (q, tone, ring, mid, art) => layer(q * 2, q * 2, c => { c.translate(q, q); const g = c.createRadialGradient(-q * .4, -q * .5, q * .1, 0, 0, q); g.addColorStop(0, tone[0]); g.addColorStop(.5, tone[1]); g.addColorStop(1, tone[2]); c.fillStyle = g; c.beginPath(); c.arc(0, 0, q * .985, 0, TAU); c.fill();
      c.save(); c.clip(); for (let i = 0; i < 900; i++) { c.fillStyle = r() > .5 ? `rgba(20,10,4,${r() * .22})` : `rgba(255,225,180,${r() * .13})`; const a = r() * TAU, d = Math.sqrt(r()) * q; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * q * .03, 1 + r() * q * .012, r() * 3, 0, TAU); c.fill(); } c.restore();
      c.lineWidth = q * .045; c.strokeStyle = tone[2]; c.beginPath(); c.arc(0, 0, q * .955, 0, TAU); c.stroke(); c.lineWidth = q * .028; c.strokeStyle = tone[0]; c.beginPath(); c.arc(-q * .006, -q * .008, q * .93, 2.6, 5.6); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 0, q * .9, 0, TAU); c.lineWidth = q * .012; c.stroke();
      const emb = f => { c.save(); c.translate(q * .012, q * .016); c.fillStyle = c.strokeStyle = 'rgba(15,6,2,.75)'; f(); c.restore(); c.save(); c.translate(-q * .008, -q * .01); c.fillStyle = c.strokeStyle = tone[0]; f(); c.restore(); c.fillStyle = c.strokeStyle = tone[1]; f(); };
      c.textAlign = 'center'; c.textBaseline = 'middle'; emb(() => { c.font = `600 ${q * .13}px SourceSerif,serif`; [...ring].forEach((ch, i) => { const a = -Math.PI / 2 + (i - (ring.length - 1) / 2) * .158; c.save(); c.rotate(a + Math.PI / 2); c.fillText(ch, 0, -q * .78); c.restore(); }); });
      emb(() => { c.font = `600 ${q * .5}px SourceSerif,serif`; c.fillText(mid, 0, q * .4); }); emb(() => art(c, q)); });
    const scale = (c, q) => { c.lineWidth = q * .035; c.beginPath(); c.moveTo(0, -q * .56); c.lineTo(0, -q * .06); c.moveTo(-q * .3, -q * .44); c.lineTo(q * .3, -q * .44); c.moveTo(-q * .14, -q * .05); c.lineTo(q * .14, -q * .05); c.stroke(); for (const x of [-.3, .3]) { c.beginPath(); c.arc(x * q, -q * .27, q * .13, 0, Math.PI); c.fill(); c.lineWidth = q * .012; c.beginPath(); c.moveTo((x - .12) * q, -q * .27); c.lineTo(x * q, -q * .44); c.lineTo((x + .12) * q, -q * .27); c.stroke(); } };
    const clock = (c, q) => { c.lineWidth = q * .04; c.beginPath(); c.arc(0, -q * .28, q * .27, 0, TAU); c.moveTo(0, -q * .28); c.lineTo(0, -q * .46); c.moveTo(0, -q * .28); c.lineTo(q * .13, -q * .2); c.stroke(); };
    const A = coin(M, ['#ffd0a0', '#b8683a', '#4a2110'], 'TIỀN LƯƠNG MỖI GIỜ', '+1', scale), B = coin(M * .86, ['#e6e9e6', '#8d9790', '#333a38'], 'NỖ LỰC MỖI GIỜ', '60′', clock), C = coin(M * .7, ['#ffe39a', '#c08f2c', '#4f3508'], 'PHÚC LỢI CÒN LẠI', '?', () => {});
    const D = Array.from({ length: 34 }, () => [r(), r(), r() * 6, 1 + r() * 4]);
    return (c, t) => { c.drawImage(bg, 0, 0, w, h); const at = (im, q, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 34; c.shadowOffsetX = 10; c.shadowOffsetY = 18; c.drawImage(im, -q, -q, q * 2, q * 2); c.restore(); const g = c.createLinearGradient(x - q + ((t * .12 + q / 99) % 1.6 - .3) * q * 2, y - q, x - q + ((t * .12 + q / 99) % 1.6 - .05) * q * 2, y + q * .3); g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(.5, 'rgba(255,240,210,.2)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, q * .98, 0, TAU); c.fill(); };
      at(B, M * .86, R.x + R.w * .73, R.y + R.h * .33, .16 + Math.sin(t * .22) * .05); at(A, M, R.x + R.w * .4, R.y + R.h * .56, -.14 + Math.sin(t * .18 + 1) * .05); at(C, M * .7, R.x + R.w * .84, R.y + R.h * .86, .1 + Math.sin(t * .2 + 2) * .06);
      c.globalCompositeOperation = 'lighter'; D.forEach(([a, b, p, q]) => dot(c, R.x + a * R.w, R.y + ((b - t * .012 * q / 3) % 1 + 1) % 1 * R.h, q * 2, WARM, .25 + .25 * Math.sin(t + p))); c.globalCompositeOperation = 'source-over'; };
  },

  w36077(w, h, R) { // từ đồi cà phê tới cảng
    const r = rng(17), y0 = R.y + R.h * .42, s = Math.min(R.w / 540, R.h / 420, 1.3), px = R.x + R.w * .8, bg = layer(w, h, c => {
      c.fillStyle = vgrad(c, h, [0, '#0a1020'], [Math.max(.05, y0 / h - .3), '#23324a'], [y0 / h, '#c9743a'], [1, '#0a1410']); c.fillRect(0, 0, w, h); haze(c, px, y0, 340 * s, '255,190,100', .75);
      for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,240,220,${r() * .5})`; c.fillRect(r() * w, r() * y0 * .5, 1.3, 1.3); }
      skyline(c, w, y0 + 8, r, 4, 30 * s, ['#3b2a34', '#2c2029'], ['255,214,140'], .9);
      const rid = [['#4a3a3a', 0, 14], ['#2f3f34', 36, 24], ['#1f3a2a', 84, 34], ['#142b1e', 146, 42], ['#0a1a12', 220, 40]];
      rid.forEach(([k, o, a], j) => { const f = x => y0 + 10 + o * s * (R.h / 420) ** .3 + Math.sin(x / (170 - j * 12) + j * 1.9) * a * s * .7 + Math.sin(x / 71 + j) * a * .22 * s; c.fillStyle = k; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, f(x)); c.lineTo(w, h); c.fill();
        if (j > 1) for (let q = 0; q < 5; q++) for (let x = r() * 12; x < w; x += (9 + j * 3.4) * s) { const y = f(x) + (12 + q * (10 + j * 5)) * s; const d = (3 + j * 1.5) * s; c.fillStyle = ['#2f5c3c', '#28513a', '#1f4630'][r() * 3 | 0]; c.globalAlpha = .75; c.beginPath(); c.arc(x, y, d, 0, TAU); c.fill(); if (r() > .5) { c.globalAlpha = .95; c.fillStyle = '#d8452f'; c.beginPath(); c.arc(x + d * .4, y - d * .2, d * .3, 0, TAU); c.fill(); } } c.globalAlpha = 1; });
      c.save(); c.translate(R.x + R.w * .2, R.y + R.h * .97); c.scale(s * 1.5, s * 1.5); c.fillStyle = '#050c08'; c.beginPath(); c.arc(0, -62, 8, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -66, 19, 4.4, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(0, -80); c.lineTo(10, -66); c.lineTo(-10, -66); c.fill(); c.beginPath(); c.moveTo(-14, 6); c.lineTo(-12, -40); c.quadraticCurveTo(0, -58, 12, -40); c.lineTo(15, 6); c.fill(); c.fillStyle = '#3a2314'; c.beginPath(); c.ellipse(20, -14, 17, 11, 0, 0, Math.PI); c.fill(); c.fillStyle = '#c23f2b'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(7 + i * 2.4, -15 - r() * 4, 2.8, 0, TAU); c.fill(); } c.restore();
    });
    const P = [[R.x + R.w * .27, R.y + R.h * .84], [R.x + R.w * .75, R.y + R.h * .92], [R.x + R.w * .3, R.y + R.h * .55], [px, y0 + 4]], bz = u => { const v = 1 - u; return [0, 1].map(i => v ** 3 * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u ** 3 * P[3][i]); };
    return (c, t) => { c.drawImage(bg, 0, 0, w, h); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = (i / 46 + t * .03) % 1, [x, y] = bz(u); dot(c, x, y, (13 - u * 7) * s, u > .5 ? GOLD : WARM, Math.min(1, u * 8, (1 - u) * 8) * (.55 + u * .45)); } dot(c, px, y0 + 2, (52 + 5 * Math.sin(t * 1.6)) * s, GOLD, .8); c.globalCompositeOperation = 'source-over'; };
  }
};

// Gắn cảnh vào canvas. Chỉ chạy khi nhìn thấy; tôn trọng tùy chọn giảm chuyển động.
const still = matchMedia('(prefers-reduced-motion: reduce)'); let live = [];
const io = new IntersectionObserver(es => es.forEach(e => { const L = live.find(l => l.el === e.target); if (L) L.on = e.isIntersecting; }));
const ro = new ResizeObserver(es => es.forEach(e => { const L = live.find(l => l.el === e.target); if (L) size(L); }));
function size(L) { const w = L.el.clientWidth, h = L.el.clientHeight; if (!w || !h || (L.w === w && L.h === h)) return; L.w = w; L.h = h; L.el.width = w * DPR; L.el.height = h * DPR; L.c = L.el.getContext('2d'); const m = +L.el.dataset.low || 0;
  const R = L.el.dataset.mode === 'full' ? { x: 0, y: 0, w, h } : w > 900 ? { x: w * .5, y: 62, w: w * .47, h: h - 62 } : { x: 0, y: h - m, w, h: m };
  L.f = SC[L.el.dataset.scene](w, h, R, { words: L.el.dataset.words !== 'no' }); paint(L, L.el.dataset.t ? +L.el.dataset.t : 3); }
function paint(L, t) { L.c.setTransform(DPR, 0, 0, DPR, 0, 0); L.f(L.c, t); }
let last = 0; function tick(n) { if (n - last > 33 && !document.hidden) { last = n; if (!still.matches) live.forEach(L => L.f && L.on && (!L.hover || L.el.closest('.card')?.matches(':hover,:focus-visible')) && paint(L, 3 + n / 1000)); } requestAnimationFrame(tick); } requestAnimationFrame(tick);
window.mountScenes = () => { live.forEach(l => { io.unobserve(l.el); ro.unobserve(l.el); }); live = [...document.querySelectorAll('canvas[data-scene]')].map(el => ({ el, on: true, hover: el.dataset.play === 'hover' })); live.forEach(L => { size(L); io.observe(L.el); ro.observe(L.el); }); };
Promise.all(['600 20px BeVietnam', '600 20px SourceSerif'].map(f => document.fonts.load(f, 'Aệ'))).catch(() => {}).then(() => { live.forEach(L => { L.w = 0; size(L); }); });
}
