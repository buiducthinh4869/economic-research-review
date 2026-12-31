{
const B = window.BATCH, D = window.PICKS, P = B.papers, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const picks = Object.keys(D).map(id => P.find(p => p.id === id)), main = $('#main'), lead = $('#lead');
const CRIT = ['Sâu sắc','Nghĩ lại','Theory','Rõ ràng','Đáng tin','Tinh tế','Mang đi được','Tổng quát'];
const LEVEL = ['Yếu','Đạt','Mạnh'], REACT = ['Nghĩ lại','Nghĩ sâu hơn','Không đổi'], CLEAR = ['Mở đầu rõ','Mở đầu chưa rõ'];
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
const V = { pick: 'Được chọn', ok: 'Đạt vòng 1', sep: 'Đạt, chấm riêng', no: 'Không qua vòng 1' };
const link = p => `https://www.nber.org/papers/${p.id}`;
const lv = n => n === null ? '<dd class="na">Chưa đánh giá</dd>' : `<dd>${LEVEL[n]}<span class="lv" aria-hidden="true">${[0,1,2].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span></dd>`;
const scores = (p, all) => `<dl>${CRIT.map((k, i) => `<div><dt>${k}${i === 7 ? ' (điểm cộng)' : ''}</dt>${lv(p.c[i])}</div>`).join('')}${all ? ['Phân biệt được','Lập luận đúng mức','Có mạch'].map((k, i) => `<div><dt>${k}</dt>${lv(p.x ? p.x[i] : null)}</div>`).join('') : ''}</dl>`;
const bars = (rows, max) => `<div class="bars">${rows.map(([l, v, t, k]) => `<div title="${l}: ${t}"><span>${l}</span><span class="track"><i class="${k ? 'k' : ''}" style="width:${v / max * 72}%"></i><b>${t}</b></span></div>`).join('')}</div>`;

const FIG = {
  w36069: () => { const d = x => `<span class="dot ${x === 1 ? 'f' : x ? 'h' : ''}" role="img" aria-label="${x === 1 ? 'có' : x ? 'một phần' : 'không'}"></span>`;
    return `<table class="dots"><thead><tr><th>So người con với</th><th>Chung gen</th><th>Chung mái nhà</th></tr></thead><tbody>${[['Cha ruột nuôi',1,1],['Anh chị em ruột',1,1],['Cha dượng, cha nuôi',0,1,1],['Anh em họ',.5,0],['Cha mẹ của vợ hoặc chồng',0,0,1]].map(([a, g, h, k]) => `<tr${k ? ' class="k"' : ''}><td>${a}</td><td>${d(g)}</td><td>${d(h)}</td></tr>`).join('')}</tbody></table><div class="key"><span><span class="dot f"></span>Có</span><span><span class="dot h"></span>Ít hơn</span><span><span class="dot"></span>Không</span></div>`; },
  w36063: () => `<div id="taxbars"></div><div class="sl"><label for="pi">Doanh nghiệp tin bao nhiêu phần trăm là sẽ được hoàn thuế?</label><input id="pi" type="range" min="0" max="100" step="5" value="30"><output id="taxout" for="pi"></output></div>`,
  w36064: () => `<svg viewBox="0 0 560 270" role="img" aria-label="Hai gói bảo hiểm có hai ngưỡng tuổi khác nhau, tạo ra khoảng giữa nơi trẻ cùng tuổi chịu quy định khác nhau">
    <rect x="230" y="22" width="130" height="196" fill="var(--hl)"/>
    <text x="0" y="62" font-weight="600">Gói A</text><rect x="80" y="38" width="150" height="40" fill="var(--bar)"/><rect x="232" y="39" width="307" height="38" fill="var(--bg)" stroke="var(--mute)" stroke-width="2"/>
    <text x="155" y="63" text-anchor="middle" style="fill:light-dark(#fff,#111d36)" font-weight="600">Xin duyệt</text><text x="450" y="63" text-anchor="middle">Không cần duyệt</text>
    <text x="0" y="142" font-weight="600">Gói B</text><rect x="80" y="118" width="280" height="40" fill="var(--bar)"/><rect x="362" y="119" width="177" height="38" fill="var(--bg)" stroke="var(--mute)" stroke-width="2"/>
    <text x="220" y="143" text-anchor="middle" style="fill:light-dark(#fff,#111d36)" font-weight="600">Xin duyệt</text><text x="450" y="143" text-anchor="middle">Không cần duyệt</text>
    <text x="295" y="190" text-anchor="middle" font-weight="600">Cùng tuổi,</text><text x="295" y="209" text-anchor="middle" font-weight="600">khác quy định</text>
    <line x1="80" y1="232" x2="540" y2="232" stroke="var(--ink)" stroke-width="2"/><path d="M540 226l10 6-10 6z" fill="var(--ink)"/>
    <text x="80" y="258">Trẻ nhỏ</text><text x="540" y="258" text-anchor="end">Lớn tuổi hơn</text></svg>`,
  w36076: done => `<div class="eq">${[['Nam', done ? 16 : 0], ['Nữ', done ? 46 : 0]].map(([n, e]) => `<div><b>${n}</b><div class="eqr">${done ? `<span class="g" style="width:${96 - e}%">Phần được lợi</span><span class="c solid" style="width:${e}%">${e > 20 ? 'Nỗ lực thêm' : '<span class="tt">Nỗ lực</span>'}</span>` : `<span class="g" style="width:62%">Lương tăng thêm</span><span class="c" style="width:34%">Trừ nỗ lực: ?</span>`}</div></div>`).join('')}</div>`,
  w36077: () => `<div class="chain"><div><b>Cổng xuất khẩu</b><span class="track"><i class="k" style="width:74%"></i><b>Trọn</b></span></div><div><b>Trung gian</b><span class="two-q"><span><b>Ép giá?</b><br>Giữ lại phần thưởng</span><span><b>Làm thêm việc?</b><br>Phân loại, chế biến</span></span></div><div><b>Nông trại</b><span class="track"><i class="k" style="width:37%"></i><b>Khoảng một nửa</b></span></div></div>`
};
const figure = (id, done) => `<figure><h3>${D[id].figT}</h3>${FIG[id](done)}<figcaption>${D[id].figN}</figcaption></figure>`;
function wire() { const r = $('#pi'); if (!r) return; const go = () => { const p = +r.value, t = 20 * (1 - p / 100), f = t.toLocaleString('vi');
  $('#taxbars').innerHTML = bars([['Thuế công bố', 20, '20%', 0], ['Thuế kỳ vọng', t, f + '%', 1]], 20);
  $('#taxout').innerHTML = p ? `Doanh nghiệp xử sự như thể thuế là ${f}%. Ai chạy hồi quy theo mức 20% sẽ chỉ thấy <mark>${100 - p}% phản ứng thật</mark>.` : 'Không ai tin sẽ được hoàn. Thuế công bố là thước đo đúng.'; }; r.oninput = go; go(); }

const tag = id => `<span class="tag${opened(id) ? ' open' : ''}">${opened(id) ? 'Đã mở' : 'Chưa mở'}</span>`;
const meta = p => `<p class="meta">${tag(p.id)}<span>${p.f}</span><span>${p.d}</span><span>${D[p.id].mins} phút</span></p>`;

const scene = (id, words) => { const c = $('#scene'); c.dataset.scene = id; c.dataset.words = words === false ? 'no' : 'yes'; };
const views = {
  '': () => {
    scene('city'); lead.innerHTML = `<div class="hero"><div><h1>Năm câu hỏi đáng đọc, dù câu trả lời là gì</h1><p>Chọn từ 25 working paper NBER theo câu hỏi và thiết kế, không theo kết quả. ${B.label}.</p></div></div>`; const how = `<ul class="how"><li><b>Đọc câu đố</b>Paper chất vấn điều gì, và tách nguyên nhân bằng cách nào.</li><li><b>Đoán kết quả</b>Mỗi câu trả lời đều có một ý nghĩa.</li><li><b>Mở bìa và mang về</b>Một bài học thiết kế cho nghiên cứu của bạn.</li></ul>`;
    const [f, ...r] = picks;
    main.innerHTML = `${how}<a class="card feat" href="#${f.id}"><canvas data-scene="${f.id}" data-low="300" aria-hidden="true"></canvas><div>${meta(f)}<h2 class="q">${m(f.q)}</h2><p class="hk">${D[f.id].hook}</p><p class="take"><b>Bài học thiết kế</b>${D[f.id].lesson[0]}</p><span class="go">Đọc và đoán</span></div></a>
      <div class="grid">${r.map(p => `<a class="card" href="#${p.id}"><canvas data-scene="${p.id}" data-mode="full" data-play="hover" aria-hidden="true"></canvas>${meta(p)}<h2 class="q">${m(p.q)}</h2><p class="hk">${D[p.id].hook}</p><p class="take"><b>Bài học thiết kế</b>${D[p.id].lesson[0]}</p></a>`).join('')}</div>`;
  },
  'ca-dot': () => {
    const by = k => P.filter(p => verdict(p) === k);
    lead.innerHTML = `<h1>Cả đợt 25 paper</h1><p>${by('pick').length} bài được chọn, ${by('ok').length} bài sát nút, ${by('sep').length} bài lý thuyết hoặc đo lường chờ tiêu chí riêng, và ${by('no').length} bài không qua vòng 1.</p>`;
    const sel = (id, name, v) => `<select id="${id}" aria-label="${name}"><option value="">${name}</option>${v.map(([a, l]) => `<option value="${a}">${l}</option>`).join('')}</select>`;
    const tally = k => Object.entries(P.reduce((o, p) => (o[p[k]] = (o[p[k]] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([v, c]) => [v, `${v} (${c})`]);
    main.innerHTML = `<section class="map"><h2>Bài nào mạnh ở đâu</h2><p>Bốn cột đầu là điều kiện cần: ==chỉ cần yếu ở một cột là bị loại==. Chạm vào một bài để xem lý do.</p><div class="lg"><span><i class="l2"></i>Mạnh</span><span><i class="l1"></i>Đạt</span><span><i class="l0"></i>Yếu</span><span><i class="ln"></i>Chưa chấm</span></div>
      <table class="mx"><thead><tr><th>Paper</th>${CRIT.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${Object.keys(V).map(k => `<tr class="grp"><td colspan="9">${V[k]}</td></tr>${by(k).map(p => `<tr><td><button type="button" data-j="${p.id}">${p.id}<span class="tt"> ${p.t}</span></button></td>${p.c.map((n, i) => `<td class="l${n === null ? 'n' : n}" title="${CRIT[i]}: ${n === null ? 'chưa chấm' : LEVEL[n].toLowerCase()}"><span class="vh">${n === null ? 'Chưa chấm' : LEVEL[n]}</span></td>`).join('')}</tr>`).join('')}`).join('')}</tbody></table></section>
      <section><h2>25 câu hỏi</h2><div class="filters"><input id="s" type="search" placeholder="Tìm câu hỏi, tên bài, tác giả" aria-label="Tìm">${sel('ff', 'Mọi lĩnh vực', tally('f'))}${sel('fd', 'Mọi thiết kế', tally('d'))}${sel('fv', 'Mọi mức', Object.entries(V))}</div><p class="count" role="status"></p><div id="rows"></div></section>`.replace(/==(.+?)==/g, '<mark>$1</mark>');
    const draw = () => { const s = $('#s').value.trim().toLowerCase(), g = i => $(i).value;
      const r = P.filter(p => (!s || bare(p.q + p.t + p.a + p.id).toLowerCase().includes(s)) && (!g('#ff') || p.f === g('#ff')) && (!g('#fd') || p.d === g('#fd')) && (!g('#fv') || verdict(p) === g('#fv')));
      $('.count').textContent = r.length ? `${r.length} bài. Chạm vào câu hỏi để xem lý do.` : 'Không có bài nào khớp. Hãy bỏ bớt một bộ lọc.';
      $('#rows').innerHTML = r.map(p => `<details class="row" id="r-${p.id}"><summary><span><span class="q">${m(p.q)}</span><small>${p.f}, ${p.d}</small></span><span class="v ${verdict(p)}">${V[verdict(p)]}</span></summary><div><div><h3>Vì sao xếp như vậy</h3><p>${p.n}</p><h3>Điều đáng học</h3><p>${p.l}</p><p><strong>${p.t}</strong><br>${p.a}</p><p><a href="${p.pick ? '#' + p.id : link(p)}">${p.pick ? 'Đoán và mở kết quả' : 'Đọc trên NBER'}</a></p></div>${scores(p)}</div></details>`).join(''); };
    $$('.filters>*').forEach(e => e.addEventListener('input', draw)); draw();
    $$('[data-j]').forEach(b => b.onclick = () => { $$('.filters>*').forEach(e => e.value = ''); draw(); const r = $('#r-' + b.dataset.j); r.open = true; r.scrollIntoView({ block: 'start' }); r.querySelector('summary').focus({ preventScroll: true }); });
  },
  'tieu-chi': () => {
    lead.innerHTML = `<h1>Câu hỏi trước, kết quả sau cùng</h1><p>Tác giả chọn được câu hỏi và thiết kế. Kết quả là do thực tế trả lời, nên không tính điểm.</p>`;
    const g = (h, d, l) => `<section class="crit"><div><h2>${h}</h2><p style="margin-top:12px">${m(d)}</p></div><ul>${l.map(([a, b, c]) => `<li><b>${a}</b>${m(b)}${c ? `<i>${c}</i>` : ''}</li>`).join('')}</ul></section>`;
    main.innerHTML = g('Vòng 1: câu hỏi và theory', '==Yếu ở một trong bốn điểm đầu thì loại.==', [['Sâu sắc','Kết quả ==ngược lại hoặc bằng không== thì paper vẫn đáng đọc.','Thử: đảo dấu kết quả. Bạn còn muốn kể lại bài này không?'],['Nghĩ lại, nghĩ sâu hơn','Chất vấn một ==giả định quen dùng==, hoặc hỏi khi nào và vì sao điều đó đúng.','Thử: viết ra điều bạn tin trước khi đọc.'],['Theory dẫn đường','==Mỗi câu trả lời== có thể xảy ra đều có ý nghĩa rõ ràng.','Thử: điền câu nếu thấy A thì nghĩa là B cho từng kết quả.'],['Rõ ràng, hàm súc','Nói lại được câu hỏi ==trong một câu==, ngay từ phần đầu.','Rõ khác với dễ. Paper kỹ thuật nặng vẫn có thể có câu hỏi sắc.'],['Tổng quát (điểm cộng)','Bỏ tên nước hay tên chính sách đi, câu hỏi vẫn còn.','Không dùng để loại, vì có paper sâu chính nhờ gắn với một bối cảnh.']])
      + g('Vòng 2: thiết kế', 'Dùng để xếp hạng những bài đã qua vòng 1.', [['Đáng tin','Loại được ==cách giải thích cạnh tranh đáng lo nhất==.'],['Phân biệt được','Đủ chính xác để tách các câu trả lời khỏi nhau.','Cần toàn văn. Khoảng tin cậy quá rộng nghĩa là chưa trả lời gì.'],['Tinh tế','==Đơn giản mà trúng==, và bối cảnh được chọn có lý do.'],['Mang đi được','Có một ý thiết kế dùng được cho chủ đề khác.']])
      + g('Vòng 3: lập luận', 'Phân định khi các bài ngang nhau. Cần toàn văn.', [['Đúng mức','Kết luận ==không đi xa hơn bằng chứng==.'],['Có mạch','Phần sau đẩy lập luận lên, không chỉ thêm outcome.']])
      + g('Không tính điểm', 'Những điều này không ảnh hưởng tới việc chọn bài.', [['Kết quả và độ mới','Kết quả chỉ để đọc. Độ mới quá tương đối.'],['Tên tác giả, số trích dẫn, nơi đăng','Đó là danh tiếng, không phải câu hỏi.'],['Độ gần với mảng nghiên cứu của bạn','Năm bài phải thuộc ít nhất bốn lĩnh vực.']])
      + g('Bản demo còn thiếu', 'Những giới hạn bạn nên biết khi đọc mức đánh giá.', [['Chưa chấm mù','Người chấm là AI và đã thấy kết quả. Bản chính thức sẽ tách kết quả khỏi abstract trước.'],['Phần lớn chỉ dựa vào abstract','Chỉ hai bài được chấm từ bản trích toàn văn: w36063 và w36076.'],['Phân loại do AI làm','Lĩnh vực và thiết kế không phải mã của NBER.']]);
  },
  'ghi-chep': () => {
    const r = picks.filter(p => S[p.id]), g = r.filter(p => S[p.id].guess >= 0), hit = g.filter(p => S[p.id].guess === D[p.id].ans).length;
    lead.innerHTML = `<h1>Ghi chép của bạn</h1><p>${g.length ? `Bạn đã đoán ${g.length} bài, ${hit} bài trùng với kết quả. ` : ''}Mọi thứ được lưu trong trình duyệt này, không gửi đi đâu.</p>`;
    main.innerHTML = r.length ? `<div class="grid">${r.map(p => { const s = S[p.id], d = D[p.id]; return `<a class="card" href="#${p.id}"><h2 class="q">${m(p.q)}</h2><p class="hk">${[s.guess >= 0 ? 'Bạn đoán: ' + d.opt[s.guess][0] : 'Mở mà không đoán', s.guess >= 0 ? 'Paper: ' + d.opt[d.ans][0] : '', s.react >= 0 ? 'Sau khi đọc: ' + REACT[s.react].toLowerCase() : ''].filter(Boolean).join('<br>')}</p>${s.note ? `<p class="take"><b>Ghi chú</b>${esc(s.note)}</p>` : ''}</a>`; }).join('')}</div>` : `<p>Chưa có ghi chép nào. <a href="#">Chọn một câu hỏi</a> và thử đoán kết quả.</p>`;
  }
};

function paper(p) {
  scene(p.id);
  const d = D[p.id], s = S[p.id] || {}, done = opened(p.id), nx = picks[(picks.indexOf(p) + 1) % picks.length], R = d.result;
  lead.innerHTML = `<h1>${m(p.q)}</h1><p class="hook">${d.hook}</p><p class="by"><strong>${p.t}</strong><br>${p.a}</p><ul class="facts"><li>${p.f}</li><li>${p.d}</li><li>Đọc trong ${d.mins} phút</li><li>${d.depth}</li><li><a href="${link(p)}">${p.id} trên NBER</a></li></ul>`;
  const seg = (k, l) => `<div class="seg" data-k="${k}">${l.map((x, j) => `<button type="button" aria-pressed="${s[k] === j}">${x}</button>`).join('')}</div>`;
  const arrow = x => x > 0 ? '▲ Tăng' : '▼ Giảm mạnh';
  main.innerHTML = `<div class="art"><div class="toc">${[['q','Đọc nhanh'],['st','Câu đố'],['fg','Cách tách'],['th','Lo ngại'],['gs',done ? 'Kết quả' : 'Đoán kết quả'],['ls','Bài học thiết kế'],['tm','Thuật ngữ']].map(([i, t]) => `<button type="button" data-to="${i}">${t}</button>`).join('')}</div><div>
    <section id="q"><div class="quick">${d.quick.map(([a, b]) => `<div><h3>${a}</h3><p>${m(b)}</p></div>`).join('')}</div></section>
    <section id="st" class="story"><h2>Câu đố</h2>${d.story.map(x => `<p>${m(x)}</p>`).join('')}</section>
    <section id="fg"><h2>Tác giả tách nguyên nhân thế nào</h2>${figure(p.id, done)}<ol class="steps" style="margin-top:24px">${d.steps.map(([a, b]) => `<li><div><b>${a}</b><p>${m(b)}</p></div></li>`).join('')}</ol></section>
    <section id="th"><h2>Điều có thể sai, và cách xử lý</h2><table class="thr"><thead><tr><th>Lo ngại</th><th>Tác giả làm gì</th></tr></thead><tbody>${d.threats.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table><div class="leftover"><b>Vẫn còn bỏ ngỏ</b><ul>${d.left.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
    <section id="gs"><fieldset><legend><h2>${done ? 'Các khả năng' : 'Bạn đoán kết quả là gì?'}</h2></legend>${d.opt.map((o, j) => `<button type="button" class="opt${done && s.guess === j ? ' mine' : ''}${done && d.ans === j ? ' hit' : ''}" data-g="${j}"${done ? ' disabled' : ''}><b>${o[0]}</b><span>${o[1]}</span>${done ? `<br>${s.guess === j ? '<em>Bạn đoán</em>' : ''}${d.ans === j ? '<em class="y">Paper tìm thấy</em>' : ''}` : ''}</button>`).join('')}</fieldset>
      ${done ? `<div class="res" tabindex="-1" style="margin-top:44px"><h2>Kết quả</h2><p class="big">${m(R.lead)}</p><div class="nums">${R.nums.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
        ${R.chart ? `<figure><h3>${R.chart.t}</h3>${bars(R.chart.rows, R.chart.max)}<figcaption>${R.chart.n}</figcaption></figure>` : ''}
        ${R.pol ? `<figure><h3>Hai chính sách trong mô phỏng</h3><table class="pol"><thead><tr><th>Nếu</th><th>Lợi nhuận nông dân</th><th>Xuất khẩu hàng tốt</th></tr></thead><tbody>${R.pol.map(([a, x, y]) => `<tr><td>${a}</td><td>${arrow(x)}</td><td>${arrow(y)}</td></tr>`).join('')}</tbody></table><figcaption>Abstract cho biết chiều thay đổi, không cho con số.</figcaption></figure>` : ''}
        <h3 style="margin:28px 0 8px;font-size:1.25rem">Đọc kết quả này thế nào</h3><p>${m(R.read)}</p><div class="but"><p><strong>Khoan kết luận vội.</strong> ${m(R.but)}</p></div></div>` : `<div class="seal"><p>Kết quả nằm dưới bìa này</p><button type="button" class="plain" data-g="-1">Mở mà không đoán</button></div>`}</section>
    <section id="ls" class="lesson"><h2>${d.lesson[0]}</h2><p>${d.lesson[1]}</p><b>Làm theo trong ba bước</b><ol style="margin-top:6px">${d.recipe.map(x => `<li>${x}</li>`).join('')}</ol><p class="vn"><b>Thử nghĩ với Việt Nam.</b> ${d.vn} <span style="opacity:.75">(Gợi ý của trang này, không phải của tác giả.)</span></p></section>
    <section id="tm" class="terms"><h2>Thuật ngữ</h2>${d.terms.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</section>
    ${done ? `<section><h2>Sau khi đọc</h2><p>Paper này khiến bạn thế nào, và phần mở đầu có rõ không?</p>${seg('react', REACT)}${seg('clear', CLEAR)}<label for="note">Ghi chú</label><textarea id="note" placeholder="Ý nào bạn muốn mang sang nghiên cứu khác?">${esc(s.note || '')}</textarea><button type="button" class="plain" id="redo">Che lại kết quả</button></section>` : ''}
    <details class="scorebox"><summary>Xem mức đánh giá theo từng tiêu chí</summary>${scores(p, 1)}<p class="note">Nguồn đã đọc: ${d.src}. Mức đánh giá do AI chấm tạm.</p></details>
    <div class="pager" style="margin-top:40px"><a href="#">Cả năm câu hỏi</a><a href="#${nx.id}">${bare(nx.q)}</a></div></div></div>`;
  wire();
  $$('[data-to]').forEach(b => b.onclick = () => $('#' + b.dataset.to).scrollIntoView({ block: 'start' }));
  $$('[data-g]').forEach(b => b.onclick = async () => { save(p.id, { guess: +b.dataset.g }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { b.classList.add('mine'); $('.seal').scrollIntoView({ block: 'center' }); await $('.seal').animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(900px) rotateX(-78deg)', opacity: .1 }], { duration: 480, easing: 'ease-in' }).finished; } paper(p); mountScenes(); $('.res').focus({ preventScroll: true }); $('#gs').scrollIntoView({ block: 'start' }); });
  $$('.seg button').forEach(b => b.onclick = () => { const x = b.parentNode, c = [...x.children]; save(p.id, { [x.dataset.k]: c.indexOf(b) }); c.forEach(y => y.setAttribute('aria-pressed', y === b)); });
  if (done) { $('#note').oninput = e => save(p.id, { note: e.target.value }); $('#redo').onclick = () => { delete S[p.id].guess; store(); paper(p); $('#gs').scrollIntoView(); }; }
}

function route() {
  const h = location.hash.slice(1); if (h === 'main') return;
  scene('city', false);
  const p = picks.find(x => x.id === h);
  p ? paper(p) : (views[h] || views[''])(); if (!p) wire();
  document.title = bare(p ? p.q : lead.querySelector('h1').textContent) + ' | Tuyển đọc Nghiên cứu Kinh tế';
  $$('nav a').forEach(a => a.getAttribute('href') === '#' + (p || !views[h] ? '' : h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const low = !h || p || !views[h]; $('.cover').classList.toggle('tall', !!low); $('#scene').dataset.low = low ? 300 : 190;
  scrollTo(0, 0); mountScenes(); bar();
}
const bar = () => { const h = document.documentElement; $('#prog').style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`; };
addEventListener('scroll', bar, { passive: true });
addEventListener('hashchange', route); route();
}
