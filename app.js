{
const B = window.BATCH, D = window.PICKS, P = B.papers, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const picks = Object.keys(D).map(id => P.find(p => p.id === id)), main = $('#main'), lead = $('#lead');
const CRIT = ['Chiều sâu','Phản biện','Lý thuyết','Rõ ràng','Tin cậy','Tinh gọn','Khả dụng','Tổng quát'];
const LEVEL = ['Yếu','Đạt','Mạnh'], REACT = ['Xem xét lại nhận định','Hiểu sâu hơn cơ chế','Không thay đổi'], CLEAR = ['Rõ ràng','Chưa rõ ràng'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const m = s => s.replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const bare = s => s.replace(/==|\*\*/g, '');

const KEY = 'nber-reader-v1'; let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const save = (id, v) => { S[id] = { ...S[id], ...v }; store(); };
const opened = id => S[id]?.guess !== undefined;

// Vòng 1: bốn tiêu chí đầu không được yếu. "Tổng quát" chỉ là điểm cộng.
const verdict = p => p.pick ? 'pick' : p.c.slice(0, 4).includes(0) ? 'no' : p.track ? 'sep' : 'ok';
const V = { pick: 'Tuyển chọn', ok: 'Đạt vòng 1', sep: 'Đạt vòng 1, đánh giá riêng', no: 'Không đạt vòng 1' };
const link = p => `https://www.nber.org/papers/${p.id}`;
const lv = n => n === null ? '<dd class="na">Chưa đánh giá</dd>' : `<dd>${LEVEL[n]}<span class="lv" aria-hidden="true">${[0,1,2].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span></dd>`;
const scores = (p, all) => `<dl>${CRIT.map((k, i) => `<div><dt>${k}${i === 7 ? ' (bổ sung)' : ''}</dt>${lv(p.c[i])}</div>`).join('')}${all ? ['Độ chính xác','Lập luận tương xứng','Kết cấu lập luận'].map((k, i) => `<div><dt>${k}</dt>${lv(p.x ? p.x[i] : null)}</div>`).join('') : ''}</dl>`;
const bars = (rows, max) => `<div class="bars">${rows.map(([l, v, t, k]) => `<div title="${l}: ${t}"><span>${l}</span><span class="track"><i class="${k ? 'k' : ''}" style="width:${v / max * 72}%"></i><b>${t}</b></span></div>`).join('')}</div>`;

const FIG = {
  w36069: () => { const d = x => `<span class="dot ${x === 1 ? 'f' : x ? 'h' : ''}" role="img" aria-label="${x === 1 ? 'có' : x ? 'một phần' : 'không'}"></span>`;
    return `<table class="dots"><thead><tr><th>Quan hệ với người con</th><th>Chung gen</th><th>Chung môi trường</th></tr></thead><tbody>${[['Cha ruột',1,1],['Anh chị em ruột',1,1],['Cha dượng, cha nuôi',0,1,1],['Anh em họ',.5,0],['Cha mẹ vợ hoặc chồng',0,0,1]].map(([a, g, h, k]) => `<tr${k ? ' class="k"' : ''}><td>${a}</td><td>${d(g)}</td><td>${d(h)}</td></tr>`).join('')}</tbody></table><div class="key"><span><span class="dot f"></span>Có</span><span><span class="dot h"></span>Một phần</span><span><span class="dot"></span>Không</span></div>`; },
  w36063: () => `<div id="taxbars"></div><div class="sl"><label for="pi">Xác suất hoàn thuế theo kỳ vọng của nhà nhập khẩu</label><input id="pi" type="range" min="0" max="100" step="5" value="30"><output id="taxout" for="pi"></output></div>`,
  w36064: () => `<svg viewBox="0 0 560 270" role="img" aria-label="Hai chương trình bảo hiểm (CT A, CT B) có hai ngưỡng tuổi khác nhau, tạo ra khoảng giữa nơi trẻ cùng tuổi chịu quy định khác nhau">
    <rect x="230" y="22" width="130" height="196" fill="var(--hl)"/>
    <text x="0" y="62" font-weight="600">CT A</text><rect x="80" y="38" width="150" height="40" fill="var(--bar)"/><rect x="232" y="39" width="307" height="38" fill="var(--bg)" stroke="var(--mute)" stroke-width="2"/>
    <text x="155" y="63" text-anchor="middle" style="fill:light-dark(#fff,#111d36)" font-weight="600">Cần phê duyệt</text><text x="450" y="63" text-anchor="middle">Không cần phê duyệt</text>
    <text x="0" y="142" font-weight="600">CT B</text><rect x="80" y="118" width="280" height="40" fill="var(--bar)"/><rect x="362" y="119" width="177" height="38" fill="var(--bg)" stroke="var(--mute)" stroke-width="2"/>
    <text x="220" y="143" text-anchor="middle" style="fill:light-dark(#fff,#111d36)" font-weight="600">Cần phê duyệt</text><text x="450" y="143" text-anchor="middle">Không cần phê duyệt</text>
    <text x="295" y="190" text-anchor="middle" font-weight="600">Cùng độ tuổi,</text><text x="295" y="209" text-anchor="middle" font-weight="600">khác quy định</text>
    <line x1="80" y1="232" x2="540" y2="232" stroke="var(--ink)" stroke-width="2"/><path d="M540 226l10 6-10 6z" fill="var(--ink)"/>
    <text x="80" y="258">Tuổi thấp</text><text x="540" y="258" text-anchor="end">Tuổi cao</text></svg>`,
  w36076: done => `<div class="eq">${[['Nam', done ? 16 : 0], ['Nữ', done ? 46 : 0]].map(([n, e]) => `<div><b>${n}</b><div class="eqr">${done ? `<span class="g" style="width:${96 - e}%">Phúc lợi ròng</span><span class="c solid" style="width:${e}%">${e > 20 ? 'Chi phí nỗ lực' : '<span class="tt">Nỗ lực</span>'}</span>` : `<span class="g" style="width:62%">Mức tăng lương</span><span class="c" style="width:34%">Chi phí nỗ lực: ?</span>`}</div></div>`).join('')}</div>`,
  w36077: () => `<div class="chain"><div><b>Cổng xuất khẩu</b><span class="track"><i class="k" style="width:74%"></i><b>100%</b></span></div><div><b>Trung gian</b><span class="two-q"><span><b>Quyền lực mua</b><br>Giữ lại phần chênh lệch</span><span><b>Tự nâng cấp</b><br>Bù đắp chi phí thực</span></span></div><div><b>Cổng nông trại</b><span class="track"><i class="k" style="width:37%"></i><b>≈ 50%</b></span></div></div>`
};
const figure = (id, done) => `<figure><h3>Hình 1. ${D[id].figT}</h3>${FIG[id](done)}<figcaption>${D[id].figN}</figcaption></figure>`;
function wire() { const r = $('#pi'); if (!r) return; const go = () => { const p = +r.value, t = 20 * (1 - p / 100), f = t.toLocaleString('vi');
  $('#taxbars').innerHTML = bars([['Thuế áp dụng', 20, '20%', 0], ['Thuế kỳ vọng', t, f + '%', 1]], 20);
  $('#taxout').innerHTML = p ? `Với xác suất hoàn thuế ${p}%, thuế kỳ vọng là ${f}%. Hồi quy theo thuế áp dụng thu được độ co giãn bằng <mark>${100 - p}% giá trị thực</mark>.` : 'Khi xác suất hoàn thuế bằng 0, thuế áp dụng trùng với thuế kỳ vọng.'; }; r.oninput = go; go(); }

const tag = id => `<span class="tag${opened(id) ? ' open' : ''}">${opened(id) ? 'Đã xem kết quả' : 'Chưa xem kết quả'}</span>`;
const meta = p => `<p class="meta">${tag(p.id)}<span>${p.f}</span><span>${p.d}</span></p>`;

const scene = (id, words) => { const c = $('#scene'); c.dataset.scene = id; c.dataset.words = words === false ? 'no' : 'yes'; };
const views = {
  '': () => {
    scene('city'); lead.innerHTML = `<div class="hero"><div><p class="kick">Số ${B.label.toLowerCase()}</p><h1>Tuyển chọn nghiên cứu kinh tế theo câu hỏi và thiết kế</h1><p>Năm nghiên cứu được phân tích chi tiết từ đợt tháng 11/2026 của NBER. Tiêu chí tuyển chọn là chất lượng của câu hỏi và thiết kế nghiên cứu, không phụ thuộc vào kết quả.</p></div></div>`; const how = `<ul class="how"><li><b>1. Câu hỏi và nhận dạng</b>Đọc bối cảnh, câu hỏi nghiên cứu và chiến lược nhận dạng.</li><li><b>2. Dự đoán</b>Ghi lại dự đoán của mình trước khi xem kết quả.</li><li><b>3. Kết quả và bài học</b>Đối chiếu dự đoán và rút ra bài học về thiết kế.</li></ul>`;
    const [f, ...r] = picks;
    main.innerHTML = `${how}<h2 class="sec">Năm nghiên cứu tuyển chọn</h2><a class="card feat" href="#${f.id}"><canvas data-scene="${f.id}" data-low="300" aria-hidden="true"></canvas><div>${meta(f)}<h2 class="q">${f.vt}</h2><p class="en">${f.t}</p><p class="rq"><b>Câu hỏi nghiên cứu</b>${m(f.q)}</p><p class="take"><b>Bài học về thiết kế</b>${D[f.id].lesson[0]}</p><span class="go">Đọc chi tiết</span></div></a>
      <div class="grid">${r.map(p => `<a class="card" href="#${p.id}"><canvas data-scene="${p.id}" data-mode="full" data-play="hover" aria-hidden="true"></canvas>${meta(p)}<h2 class="q">${p.vt}</h2><p class="en">${p.t}</p><p class="rq"><b>Câu hỏi nghiên cứu</b>${m(p.q)}</p><p class="take"><b>Bài học về thiết kế</b>${D[p.id].lesson[0]}</p></a>`).join('')}</div><section class="new"><div class="nh"><h2 class="sec">Mới công bố</h2><a href="#kho">Mở kho nghiên cứu</a></div><div id="fresh"><p class="none">Đang tải…</p></div></section>`;
    KHO.load().then(d => { const f = $('#fresh'); if (!f) return; f.innerHTML = d.papers.slice(0, 8).map(KHO.row).join(''); KHO.rows(f); }).catch(() => { const f = $('#fresh'); if (f) f.innerHTML = '<p class="none">Không tải được danh sách mới. Hãy tải lại trang.</p>'; });
  },
  'ca-dot': () => {
    const by = k => P.filter(p => verdict(p) === k);
    lead.innerHTML = `<h1>Đánh giá ${P.length} nghiên cứu</h1><p>Tháng 11 và 12/2026. Gồm ${by('pick').length} nghiên cứu tuyển chọn, ${by('ok').length} nghiên cứu đạt vòng 1, ${by('sep').length} nghiên cứu lý thuyết hoặc phương pháp cần đánh giá riêng và ${by('no').length} nghiên cứu không đạt vòng 1.</p>`;
    const sel = (id, name, v) => `<select id="${id}" aria-label="${name}"><option value="">${name}</option>${v.map(([a, l]) => `<option value="${a}">${l}</option>`).join('')}</select>`;
    const tally = k => Object.entries(P.reduce((o, p) => (o[p[k]] = (o[p[k]] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([v, c]) => [v, `${v} (${c})`]);
    main.innerHTML = `<section class="map"><h2>Tổng hợp đánh giá theo tiêu chí</h2><p>Bốn tiêu chí đầu là điều kiện bắt buộc: ==nghiên cứu có một tiêu chí ở mức yếu sẽ không đạt vòng 1==. Chọn mã số để xem nhận xét.</p><div class="lg"><span><i class="l2"></i>Mạnh</span><span><i class="l1"></i>Đạt</span><span><i class="l0"></i>Yếu</span><span><i class="ln"></i>Chưa đánh giá</span></div>
      <table class="mx"><thead><tr><th>Nghiên cứu</th>${CRIT.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${Object.keys(V).map(k => `<tr class="grp"><td colspan="9">${V[k]}</td></tr>${by(k).map(p => `<tr><td><button type="button" data-j="${p.id}">${p.id}<span class="tt"> ${p.vt}</span></button></td>${p.c.map((n, i) => `<td class="l${n === null ? 'n' : n}" title="${CRIT[i]}: ${n === null ? 'chưa đánh giá' : LEVEL[n].toLowerCase()}"><span class="vh">${n === null ? 'Chưa đánh giá' : LEVEL[n]}</span></td>`).join('')}</tr>`).join('')}`).join('')}</tbody></table></section>
      <section><h2>Danh sách chi tiết</h2><div class="filters"><input id="s" type="search" placeholder="Tìm theo tiêu đề, câu hỏi hoặc tác giả" aria-label="Tìm">${sel('ff', 'Tất cả lĩnh vực', tally('f'))}${sel('fd', 'Tất cả phương pháp', tally('d'))}${sel('fb', 'Tất cả thời gian', [['Tháng 12/2026','Tháng 12/2026'],['Tháng 11/2026','Tháng 11/2026']])}${sel('fv', 'Tất cả kết quả xếp loại', Object.entries(V))}</div><p class="count" role="status"></p><div id="rows"></div></section>`.replace(/==(.+?)==/g, '<mark>$1</mark>');
    const draw = () => { const s = $('#s').value.trim().toLowerCase(), g = i => $(i).value;
      const r = [...P].reverse().filter(p => (!s || bare(p.vt + p.q + p.t + p.a + p.id).toLowerCase().includes(s)) && (!g('#ff') || p.f === g('#ff')) && (!g('#fd') || p.d === g('#fd')) && (!g('#fb') || (p.b || B.label) === g('#fb')) && (!g('#fv') || verdict(p) === g('#fv')));
      $('.count').textContent = r.length ? `${r.length} nghiên cứu. Chọn tiêu đề để xem nhận xét.` : 'Không có nghiên cứu phù hợp. Hãy bỏ bớt điều kiện lọc.';
      $('#rows').innerHTML = r.map(p => `<details class="row" id="r-${p.id}"><summary><span><span class="q">${p.vt}</span><small class="en">${p.t}</small><span class="rq2">${m(p.q)}</span><small>${p.a}</small><small>${p.f}. ${p.d}. ${p.b || B.label}.</small></span><span class="v ${verdict(p)}">${V[verdict(p)]}</span></summary><div><div><h3>Nhận xét</h3><p>${p.n}</p><h3>Bài học về thiết kế</h3><p>${p.l}</p><p><a href="${p.pick ? '#' + p.id : link(p)}">${p.pick ? 'Xem phân tích chi tiết' : 'Xem trên NBER'}</a></p></div>${scores(p)}</div></details>`).join(''); };
    $$('.filters>*').forEach(e => e.addEventListener('input', draw)); draw();
    $$('[data-j]').forEach(b => b.onclick = () => { $$('.filters>*').forEach(e => e.value = ''); draw(); const r = $('#r-' + b.dataset.j); r.open = true; r.scrollIntoView({ block: 'start' }); r.querySelector('summary').focus({ preventScroll: true }); });
  },
  'kho': () => {
    lead.innerHTML = `<h1>Kho nghiên cứu NBER</h1><p id="khon">Toàn bộ working paper của NBER từ năm 1973, cập nhật hằng tuần.</p>`;
    KHO.render(main);
  },
  'tieu-chi': () => {
    lead.innerHTML = `<h1>Tiêu chí đánh giá</h1><p>Đánh giá ưu tiên câu hỏi nghiên cứu, tiếp đến là thiết kế và lập luận. Kết quả nghiên cứu không được tính điểm.</p>`;
    const g = (h, d, l) => `<section class="crit"><div><h2>${h}</h2><p style="margin-top:12px">${m(d)}</p></div><ul>${l.map(([a, b, c]) => `<li><b>${a}</b>${m(b)}${c ? `<i>${c}</i>` : ''}</li>`).join('')}</ul></section>`;
    main.innerHTML = g('Vòng 1. Câu hỏi và lý thuyết', 'Điều kiện bắt buộc. ==Nghiên cứu có một trong bốn tiêu chí đầu ở mức yếu sẽ bị loại.==', [['Chiều sâu','Nghiên cứu có giá trị ==bất kể chiều của kết quả==, kể cả khi kết quả bằng không.','Phép thử: đảo dấu kết quả và xem xét liệu nghiên cứu còn đáng đọc.'],['Phản biện','Xem xét lại một ==giả định được sử dụng phổ biến==, hoặc xác định điều kiện và cơ chế để giả định đó đúng.','Phép thử: ghi lại nhận định của người đọc trước khi đọc.'],['Lý thuyết','==Mỗi kết quả có thể xảy ra== đều có diễn giải lý thuyết rõ ràng.','Phép thử: hoàn thành mệnh đề “nếu quan sát A thì hàm ý B” cho từng kết quả.'],['Rõ ràng','Câu hỏi được phát biểu ==trong một câu== ngay ở phần mở đầu.','Tiêu chí xét tính rõ ràng của câu hỏi, không xét độ phức tạp kỹ thuật.'],['Tổng quát (bổ sung)','Câu hỏi vẫn có ý nghĩa khi bỏ tên quốc gia hoặc tên chính sách.','Không dùng để loại, vì một số nghiên cứu có giá trị nhờ gắn với bối cảnh cụ thể.']])
      + g('Vòng 2. Thiết kế nghiên cứu', 'Dùng để xếp hạng các nghiên cứu đạt vòng 1.', [['Tin cậy','Loại trừ được ==cách giải thích thay thế quan trọng nhất==.'],['Độ chính xác','Ước lượng đủ chính xác để phân biệt các kết quả có thể xảy ra.','Cần đọc toàn văn.'],['Tinh gọn','Thiết kế ==đơn giản và nhắm đúng== vấn đề nhận dạng; việc chọn bối cảnh có căn cứ.'],['Khả dụng','Có ý tưởng thiết kế áp dụng được cho chủ đề khác.']])
      + g('Vòng 3. Lập luận', 'Dùng để phân định các nghiên cứu ngang nhau. Cần đọc toàn văn.', [['Lập luận tương xứng','Kết luận ==không vượt quá phạm vi bằng chứng==.'],['Kết cấu lập luận','Các phần sau phát triển lập luận của phần trước, thay vì chỉ bổ sung biến kết quả.']])
      + g('Yếu tố không tính điểm', 'Các yếu tố không ảnh hưởng tới việc tuyển chọn.', [['Kết quả và tính mới','Kết quả chỉ được trình bày để tham khảo. Tính mới có tính tương đối.'],['Tác giả, trích dẫn và nơi công bố','Các yếu tố này phản ánh danh tiếng, không phản ánh chất lượng câu hỏi.'],['Mức độ gần với lĩnh vực của người đọc','Năm nghiên cứu tuyển chọn phải thuộc ít nhất bốn lĩnh vực.']])
      + g('Hạn chế của phiên bản hiện tại', 'Cần lưu ý khi sử dụng kết quả đánh giá.', [['Phạm vi đánh giá','Tháng 11/2026 gồm 25 nghiên cứu của một đợt phát hành. Tháng 12/2026 gồm 20 nghiên cứu được chọn sơ bộ từ 149 nghiên cứu của tháng.'],['Đánh giá chưa được thực hiện mù','Đánh giá do AI thực hiện khi đã biết kết quả. Phiên bản chính thức sẽ tách kết quả khỏi abstract trước khi đánh giá.'],['Nguồn chủ yếu là abstract','Các tiêu chí cần toàn văn được ghi “Chưa đánh giá” khi không đủ thông tin.'],['Phân loại không chính thức','Lĩnh vực và phương pháp do AI phân loại, không phải mã của NBER.']]);
  },
  'ghi-chep': () => {
    const r = picks.filter(p => S[p.id]), g = r.filter(p => S[p.id].guess >= 0), hit = g.filter(p => S[p.id].guess === D[p.id].ans).length;
    lead.innerHTML = `<h1>Ghi chú đọc</h1><p>${g.length ? `Đã ghi ${g.length} dự đoán, trong đó ${hit} dự đoán trùng với kết quả nghiên cứu. ` : ''}Ghi chú được lưu trong trình duyệt của thiết bị này và không được gửi ra ngoài.</p>`;
    main.innerHTML = r.length ? `<div class="grid">${r.map(p => { const s = S[p.id], d = D[p.id]; return `<a class="card" href="#${p.id}"><h2 class="q">${p.vt}</h2><p class="hk">${[s.guess >= 0 ? 'Dự đoán: ' + d.opt[s.guess][0] : 'Không ghi dự đoán', s.guess >= 0 ? 'Kết quả: ' + d.opt[d.ans][0] : '', s.react >= 0 ? 'Đánh giá sau khi đọc: ' + REACT[s.react].toLowerCase() : ''].filter(Boolean).join('<br>')}</p>${s.note ? `<p class="take"><b>Ghi chú</b>${esc(s.note)}</p>` : ''}</a>`; }).join('')}</div>` : `<p>Chưa có ghi chú. <a href="#">Chọn một nghiên cứu</a> để bắt đầu.</p>`;
    if (KHO.saved.size) { main.insertAdjacentHTML('beforeend', '<section class="new"><h2 class="sec">Danh sách đã lưu</h2><div id="fresh"><p class="none">Đang tải…</p></div></section>'); KHO.load().then(d => { const f = $('#fresh'); if (!f) return; f.innerHTML = d.papers.filter(p => KHO.saved.has(p.n)).map(KHO.row).join(''); KHO.rows(f); }); }
  }
};

function paper(p) {
  scene(p.id);
  const d = D[p.id], s = S[p.id] || {}, done = opened(p.id), nx = picks[(picks.indexOf(p) + 1) % picks.length], R = d.result;
  lead.innerHTML = `<p class="kick">${p.f}. ${p.d}.</p><h1>${p.vt}</h1><p class="rqh"><b>Câu hỏi nghiên cứu</b>${m(p.q)}</p><p class="by"><em>${p.t}</em><br>${p.a}</p><ul class="facts"><li>NBER Working Paper ${p.id.slice(1)}</li><li>${B.label}</li><li><a href="${link(p)}">Xem trên NBER</a></li></ul>`;
  const seg = (k, l) => `<div class="seg" data-k="${k}">${l.map((x, j) => `<button type="button" aria-pressed="${s[k] === j}">${x}</button>`).join('')}</div>`;
  const arrow = x => x > 0 ? '▲ Tăng' : '▼ Giảm mạnh';
  main.innerHTML = `<div class="art"><div class="toc">${[['q','Tóm lược'],['st','1. Bối cảnh và vấn đề'],['fg','2. Dữ liệu và nhận dạng'],['th','3. Thách thức và cách xử lý'],['gs',done ? '4. Kết quả' : '4. Dự đoán kết quả'],['ls','5. Bài học về thiết kế'],['tm','6. Thuật ngữ']].map(([i, t]) => `<button type="button" data-to="${i}">${t}</button>`).join('')}</div><div>
    <section id="q"><h2>Tóm lược</h2><div class="quick">${d.quick.map(([a, b]) => `<div><h3>${a}</h3><p>${m(b)}</p></div>`).join('')}</div></section>
    <section id="st" class="story"><h2>1. Bối cảnh và vấn đề nghiên cứu</h2><p class="hsub">${d.heads[0]}</p>${d.story.map(x => `<p>${m(x)}</p>`).join('')}</section>
    <section id="fg"><h2>2. Dữ liệu và chiến lược nhận dạng</h2><p class="hsub">${d.heads[1]}</p>${figure(p.id, done)}<h3 class="sub">Các bước nhận dạng</h3><ol class="steps">${d.steps.map(([a, b]) => `<li><div><b>${a}</b><p>${m(b)}</p></div></li>`).join('')}</ol></section>
    <section id="th"><h2>3. Thách thức nhận dạng và cách xử lý</h2><p class="hsub">${d.heads[2]}</p><h3 class="cap">Bảng 1. Các vấn đề nhận dạng và cách xử lý của tác giả</h3><table class="thr"><thead><tr><th>Vấn đề</th><th>Cách xử lý của tác giả</th></tr></thead><tbody>${d.threats.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table><div class="leftover"><b>Hạn chế còn lại</b><ul>${d.left.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
    <section id="gs"><fieldset><legend><h2>4. ${done ? 'Dự đoán và kết quả' : 'Dự đoán kết quả'}</h2></legend>${done ? '' : '<p>Chọn kết quả được cho là hợp lý nhất. Kết quả của nghiên cứu hiển thị sau khi dự đoán được ghi lại.</p>'}${d.opt.map((o, j) => `<button type="button" class="opt${done && s.guess === j ? ' mine' : ''}${done && d.ans === j ? ' hit' : ''}" data-g="${j}"${done ? ' disabled' : ''}><b>${o[0]}</b><span>${o[1]}</span>${done ? `<br>${s.guess === j ? '<em>Dự đoán của bạn</em>' : ''}${d.ans === j ? '<em class="y">Kết quả của nghiên cứu</em>' : ''}` : ''}</button>`).join('')}</fieldset>
      ${done ? `<div class="res" tabindex="-1" style="margin-top:44px"><h3 class="sub">Kết quả chính</h3><p class="big">${m(R.lead)}</p><div class="nums">${R.nums.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
        ${R.chart ? `<figure><h3>Hình 2. ${R.chart.t}</h3>${bars(R.chart.rows, R.chart.max)}<figcaption>${R.chart.n}</figcaption></figure>` : ''}
        ${R.pol ? `<figure><h3>Bảng 2. Kết quả mô phỏng của hai chính sách</h3><table class="pol"><thead><tr><th>Chính sách</th><th>Lợi nhuận nông dân</th><th>Xuất khẩu chất lượng cao</th></tr></thead><tbody>${R.pol.map(([a, x, y]) => `<tr><td>${a}</td><td>${arrow(x)}</td><td>${arrow(y)}</td></tr>`).join('')}</tbody></table><figcaption>Abstract nêu chiều thay đổi, không nêu độ lớn.</figcaption></figure>` : ''}
        <h3 class="sub">Diễn giải</h3><p>${m(R.read)}</p><div class="but"><p><strong>Lưu ý khi diễn giải.</strong> ${m(R.but)}</p></div></div>` : `<div class="seal"><p>Kết quả được ẩn cho đến khi dự đoán được ghi lại</p><button type="button" class="plain" data-g="-1">Xem kết quả không cần dự đoán</button></div>`}</section>
    <section id="ls" class="lesson"><h2>5. Bài học về thiết kế nghiên cứu</h2><h3>${d.lesson[0]}</h3><p>${d.lesson[1]}</p><b>Quy trình áp dụng</b><ol style="margin-top:6px">${d.recipe.map(x => `<li>${x}</li>`).join('')}</ol><p class="vn"><b>Gợi mở cho bối cảnh Việt Nam.</b> ${d.vn} <span style="opacity:.75">(Đề xuất của người biên soạn, không phải của tác giả.)</span></p></section>
    <section id="tm" class="terms"><h2>6. Thuật ngữ</h2>${d.terms.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</section>
    ${done ? `<section><h2>Ghi chú đọc</h2><p class="lbl">Tác động của nghiên cứu tới nhận định ban đầu</p>${seg('react', REACT)}<p class="lbl">Mức độ rõ ràng của phần mở đầu</p>${seg('clear', CLEAR)}<label for="note">Ghi chú</label><textarea id="note" placeholder="Ý tưởng, câu hỏi hoặc điểm cần kiểm tra khi đọc toàn văn">${esc(s.note || '')}</textarea><button type="button" class="plain" id="redo">Ẩn lại kết quả</button></section>` : ''}
    <details class="scorebox"><summary>Đánh giá chi tiết theo tiêu chí</summary>${scores(p, 1)}<p class="note">Nguồn: ${d.src} Đánh giá sơ bộ do AI thực hiện.</p></details>
    <div class="pager" style="margin-top:40px"><a href="#">Danh sách tuyển chọn</a><a href="#${nx.id}"><small>Nghiên cứu tiếp theo</small>${nx.vt}</a></div></div></div>`;
  wire();
  $$('[data-to]').forEach(b => b.onclick = () => $('#' + b.dataset.to).scrollIntoView({ block: 'start' }));
  $$('[data-g]').forEach(b => b.onclick = async () => { save(p.id, { guess: +b.dataset.g }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { b.classList.add('mine'); $('.seal').scrollIntoView({ block: 'center' }); await $('.seal').animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(900px) rotateX(-78deg)', opacity: .1 }], { duration: 480, easing: 'ease-in' }).finished; } paper(p); mountScenes(); $('.res').focus({ preventScroll: true }); $('#gs').scrollIntoView({ block: 'start' }); });
  $$('.seg button').forEach(b => b.onclick = () => { const x = b.parentNode, c = [...x.children]; save(p.id, { [x.dataset.k]: c.indexOf(b) }); c.forEach(y => y.setAttribute('aria-pressed', y === b)); });
  if (done) { $('#note').oninput = e => save(p.id, { note: e.target.value }); $('#redo').onclick = () => { delete S[p.id].guess; store(); paper(p); $('#gs').scrollIntoView(); }; }
}

function route() {
  const h = location.hash.slice(1).split('?')[0]; if (h === 'main') return;
  scene('city', false);
  const p = picks.find(x => x.id === h);
  p ? paper(p) : (views[h] || views[''])(); if (!p) wire();
  document.title = bare(p ? p.vt : lead.querySelector('h1').textContent) + ' | Tuyển đọc Nghiên cứu Kinh tế';
  $$('nav a').forEach(a => a.getAttribute('href') === '#' + (p || !views[h] ? '' : h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const low = !h || p || !views[h]; $('.cover').classList.toggle('tall', !!low); $('#scene').dataset.low = low ? 300 : 190;
  scrollTo(0, 0); mountScenes(); bar();
}
const bar = () => { const h = document.documentElement; $('#prog').style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`; };
addEventListener('scroll', bar, { passive: true });
addEventListener('hashchange', route); route();
}
