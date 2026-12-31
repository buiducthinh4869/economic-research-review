{
const P = window.BATCH.papers, picks = P.filter(p => p.pick), $ = s => document.querySelector(s);
const main = $('#main'), lead = $('#lead');
const CRIT = ['Sâu sắc','Nghĩ lại, nghĩ sâu hơn','Theory dẫn đường','Rõ ràng, hàm súc','Đáng tin','Tinh tế','Mang đi được','Tổng quát (điểm cộng)'];
const LEVEL = ['Yếu','Đạt','Mạnh'];
const REACT = ['Nghĩ lại','Nghĩ sâu hơn','Không đổi'], CLEAR = ['Mở đầu rõ','Mở đầu chưa rõ'];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Lưu trong trình duyệt của người đọc
const KEY = 'nber-reader-v1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const save = (id, v) => { S[id] = { ...S[id], ...v }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const opened = id => S[id]?.guess !== undefined;

// Vòng 1: bốn tiêu chí đầu không được yếu. "Tổng quát" chỉ là điểm cộng.
const verdict = p => p.pick ? 'pick' : p.c.slice(0, 4).includes(0) ? 'no' : p.track ? 'sep' : 'ok';
const V = { pick: 'Được chọn', ok: 'Đạt vòng 1', sep: 'Đạt vòng 1, chấm riêng', no: 'Không qua vòng 1' };

const lv = n => n === null ? '<dd class="na">Chưa đánh giá</dd>' : `<dd>${LEVEL[n]}<span class="lv" aria-hidden="true">${[0,1,2].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span></dd>`;
const scores = (p, all) => `<dl>${CRIT.map((k, i) => `<div><dt>${k}</dt>${lv(p.c[i])}</div>`).join('')}${all ? ['Phân biệt được','Lập luận đúng mức','Có mạch'].map(k => `<div><dt>${k}</dt>${lv(null)}</div>`).join('') : ''}</dl>`;
const link = p => `https://www.nber.org/papers/${p.id}`;

const views = {
  '': () => {
    lead.innerHTML = `<h1>Năm câu hỏi đáng đọc, dù câu trả lời là gì</h1><p>Paper NBER được chọn theo câu hỏi và thiết kế. Kết quả nằm dưới bìa vàng cho đến khi bạn đoán.</p>`;
    main.innerHTML = `<ol class="picks">${picks.map(p => `<li><a href="#${p.id}"><span class="mini${opened(p.id) ? ' open' : ''}"><span>${p.id}</span><span>${opened(p.id) ? 'Đã mở' : 'Chưa mở'}</span></span><span><span class="q">${p.q}</span><small>${p.t}<br>${p.f}, ${p.d}</small></span></a></li>`).join('')}</ol>`;
  },
  'ca-dot': () => {
    const n = k => P.filter(p => verdict(p) === k).length;
    lead.innerHTML = `<h1>Cả đợt 25 paper</h1><p>${n('pick')} bài được chọn. ${n('ok') + n('sep')} bài khác qua vòng 1, trong đó ${n('sep')} bài lý thuyết, đo lường hoặc phương pháp cần tiêu chí riêng. ${n('no')} bài không qua.</p>`;
    const sel = (id, name, vals) => `<select id="${id}" aria-label="${name}"><option value="">${name}</option>${vals.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
    const tally = k => Object.entries(P.reduce((o, p) => (o[p[k]] = (o[p[k]] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).map(([v, c]) => [v, `${v} (${c})`]);
    main.innerHTML = `<div class="filters"><input id="s" type="search" placeholder="Tìm câu hỏi, tên bài, tác giả" aria-label="Tìm">${sel('ff', 'Mọi lĩnh vực', tally('f'))}${sel('fd', 'Mọi thiết kế', tally('d'))}${sel('fv', 'Mọi mức', Object.entries(V))}</div><p class="count" role="status"></p><div id="rows"></div>`;
    const draw = () => {
      const s = $('#s').value.trim().toLowerCase(), r = P.filter(p => (!s || (p.q + p.t + p.a + p.id).toLowerCase().includes(s)) && (!$('#ff').value || p.f === $('#ff').value) && (!$('#fd').value || p.d === $('#fd').value) && (!$('#fv').value || verdict(p) === $('#fv').value));
      $('.count').textContent = r.length ? `${r.length} bài. Chạm vào câu hỏi để xem lý do.` : 'Không có bài nào khớp. Hãy bỏ bớt một bộ lọc.';
      $('#rows').innerHTML = r.map(p => `<details class="row"><summary><span><span class="q">${p.q}</span><small>${p.f}, ${p.d}</small></span><span class="v ${verdict(p)}">${V[verdict(p)]}</span></summary><div><div><p>${p.n}</p><p><b>${p.t}</b><br>${p.a}</p><p>${p.pick ? `<a href="#${p.id}">Đoán và mở kết quả</a>` : `<a href="${link(p)}">Đọc trên NBER</a>`}</p></div>${scores(p)}</div></details>`).join('');
    };
    main.querySelectorAll('.filters>*').forEach(e => e.addEventListener('input', draw)); draw();
  },
  'tieu-chi': () => {
    lead.innerHTML = `<h1>Câu hỏi trước, kết quả sau cùng</h1><p>Tác giả chọn được câu hỏi và thiết kế. Kết quả là do thực tế trả lời, nên không tính điểm.</p>`;
    const g = (h, d, l) => `<h2>${h}</h2><p>${d}</p><ul>${l.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
    main.innerHTML = `<div class="crit">${
      g('Vòng 1: câu hỏi và theory', 'Yếu ở một trong bốn điểm đầu thì loại.', [['Sâu sắc','Kết quả ngược lại hoặc bằng không thì paper vẫn đáng đọc.'],['Nghĩ lại, nghĩ sâu hơn','Chất vấn một giả định quen dùng, hoặc hỏi khi nào và vì sao điều đó đúng.'],['Theory dẫn đường','Mỗi câu trả lời có thể xảy ra đều có ý nghĩa rõ ràng.'],['Rõ ràng, hàm súc','Nói lại được câu hỏi trong một câu, ngay từ phần đầu.'],['Tổng quát (điểm cộng)','Bỏ tên nước hay tên chính sách đi, câu hỏi vẫn còn. Không dùng để loại, vì có paper sâu chính nhờ gắn với một bối cảnh.']])}${
      g('Vòng 2: thiết kế', 'Dùng để xếp hạng những bài đã qua vòng 1.', [['Đáng tin','Loại được cách giải thích cạnh tranh đáng lo nhất.'],['Phân biệt được','Đủ chính xác để tách các câu trả lời khỏi nhau. Cần toàn văn.'],['Tinh tế','Đơn giản mà trúng, và bối cảnh được chọn có lý do.'],['Mang đi được','Có một ý thiết kế dùng được cho chủ đề khác.']])}${
      g('Vòng 3: lập luận', 'Phân định khi các bài ngang nhau. Cả hai điểm cần toàn văn.', [['Đúng mức','Kết luận không đi xa hơn bằng chứng.'],['Có mạch','Phần sau đẩy lập luận lên, không chỉ thêm outcome.']])}${
      g('Không tính điểm', 'Những điều này không ảnh hưởng tới việc chọn bài.', [['Kết quả và độ mới','Kết quả chỉ để đọc. Độ mới quá tương đối.'],['Tên tác giả, số trích dẫn, nơi đăng','Đó là danh tiếng, không phải câu hỏi.'],['Độ gần với mảng nghiên cứu của bạn','Năm bài phải thuộc ít nhất bốn lĩnh vực.']])}
      <h2>Bản demo này còn thiếu gì</h2><p>Mức đánh giá là phán đoán tạm từ abstract. Lần này người chấm đã thấy kết quả, nên chưa phải chấm mù. Bản chính thức sẽ tách kết quả khỏi abstract trước khi chấm. Lĩnh vực và thiết kế cũng do AI phân loại, không phải mã của NBER.</p></div>`;
  },
  'ghi-chep': () => {
    const r = picks.filter(p => S[p.id]), hit = r.filter(p => S[p.id].guess === p.ans).length, g = r.filter(p => S[p.id].guess >= 0).length;
    lead.innerHTML = `<h1>Ghi chép của bạn</h1><p>${g ? `Bạn đã đoán ${g} bài, ${hit} bài trùng với kết quả. ` : ''}Mọi thứ được lưu trong trình duyệt này, không gửi đi đâu.</p>`;
    main.innerHTML = r.length ? `<ol class="picks">${r.map(p => { const s = S[p.id]; return `<li><a href="#${p.id}"><span class="mini open"><span>${p.id}</span></span><span><span class="q">${p.q}</span><small>${[s.guess >= 0 ? 'Bạn đoán: ' + p.opt[s.guess][0] : '', s.react >= 0 ? 'Sau khi đọc: ' + REACT[s.react].toLowerCase() : '', s.note ? esc(s.note) : ''].filter(Boolean).join('<br>')}</small></span></a></li>`; }).join('')}</ol>` : `<p>Chưa có ghi chép nào. <a href="#">Chọn một câu hỏi</a> và thử đoán kết quả.</p>`;
  }
};

function paper(p) {
  const s = S[p.id] || {}, done = opened(p.id), i = picks.indexOf(p), nx = picks[(i + 1) % picks.length];
  lead.innerHTML = `<h1>${p.q}</h1><p class="by">${p.t}<br>${p.a}</p>`;
  const seg = (k, l) => `<div class="seg" data-k="${k}">${l.map((x, j) => `<button type="button" aria-pressed="${s[k] === j}">${x}</button>`).join('')}</div>`;
  main.innerHTML = `<div class="two"><div>
    <section><h2>Vì sao đáng hỏi</h2><p>${p.why}</p></section>
    <section><h2>Tác giả tìm câu trả lời thế nào</h2><p>${p.how}</p></section>
    <section><h2>Bài học thiết kế</h2><p>${p.lesson}</p></section>
    <section><fieldset><legend><h2>${done ? 'Các khả năng' : 'Bạn đoán kết quả là gì?'}</h2></legend>
      ${p.opt.map((o, j) => `<button type="button" class="opt${s.guess === j ? ' mine' : ''}" data-g="${j}"${done ? ' disabled' : ''}><b>${o[0]}</b><span>${o[1]}</span>${done && (s.guess === j || p.ans === j) ? `<em>${[s.guess === j ? 'Bạn đoán' : '', p.ans === j ? 'Paper tìm thấy' : ''].filter(Boolean).join(', ').replace(', P', ', p')}</em>` : ''}</button>`).join('')}</fieldset>
      ${done ? `<div class="result" tabindex="-1"><h2>Kết quả</h2><p class="big">${p.res}</p><p><b>Cần kiểm khi đọc.</b> ${p.check}</p></div>` : `<div class="seal"><p>Kết quả nằm dưới bìa này</p><button type="button" class="plain" data-g="-1">Mở mà không đoán</button></div>`}</section>
    ${done ? `<section><h2>Sau khi đọc</h2><p>Paper này khiến bạn thế nào, và phần mở đầu có rõ không?</p>${seg('react', REACT)}${seg('clear', CLEAR)}<label for="note">Ghi chú</label><textarea id="note" placeholder="Ý nào bạn muốn mang sang nghiên cứu khác?">${esc(s.note || '')}</textarea></section>` : ''}
    <div class="pager"><a href="#">Cả năm câu hỏi</a><a href="#${nx.id}">Câu hỏi tiếp theo</a></div>
  </div><aside><h2>Đánh giá tạm từ abstract</h2>${scores(p, 1)}<p class="note">Lĩnh vực: ${p.f}. Thiết kế: ${p.d}.</p><p><a href="${link(p)}">Đọc ${p.id} trên NBER</a></p></aside></div>`;
  main.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { save(p.id, { guess: +b.dataset.g }); paper(p); $('.result').focus({ preventScroll: true }); $('.result').scrollIntoView({ block: 'center' }); });
  main.querySelectorAll('.seg button').forEach(b => b.onclick = () => { const box = b.parentNode, j = [...box.children].indexOf(b); save(p.id, { [box.dataset.k]: j }); [...box.children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
  if (done) $('#note').oninput = e => save(p.id, { note: e.target.value });
}

function route() {
  const h = location.hash.slice(1); if (h === 'main') return;
  const p = picks.find(x => x.id === h);
  lead.className = p ? 'wrap paper' : 'wrap';
  p ? paper(p) : (views[h] || views[''])();
  document.title = (p ? p.q : lead.querySelector('h1').textContent) + ' | Tuyển đọc Nghiên cứu Kinh tế';
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + (p || !views[h] ? '' : h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
}
