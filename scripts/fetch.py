"""Tải metadata chính thức của NBER và tạo dữ liệu cho website.

Nguồn: https://data.nber.org/nber_paper_chapter_metadata/tsv/ (NBER cập nhật hằng tuần).
Kết quả:
  db/index.json     mọi working paper, đủ cho tìm kiếm và lọc
  db/abs/<k>.json   abstract và thông tin công bố, chia theo nhóm 500 số
"""
import html, json, re, sys, time, urllib.request, collections, datetime, pathlib

BASES = ["https://data.nber.org/nber_paper_chapter_metadata/tsv/", "https://www2.nber.org/wp_metadata/tsv/"]  # hai địa chỉ NBER công bố
OUT = pathlib.Path(__file__).resolve().parent.parent / "db"

def get(name):
    for k in range(4):
        try:
            q = urllib.request.Request(BASES[k % 2] + name, headers={"User-Agent": "economic-research-review (GitHub Actions, weekly)"})
            raw = urllib.request.urlopen(q, timeout=120).read()
            break
        except Exception as e:
            print(BASES[k % 2] + name, "lần", k + 1, e, (e.read(300) if hasattr(e, "read") else ""), file=sys.stderr); time.sleep(8 * (k + 1))
    else:
        raise SystemExit("Không tải được " + name)
    try: t = raw.decode("utf-8")
    except UnicodeDecodeError: t = raw.decode("cp1252", "replace")
    rows = [l.split("\t") for l in t.replace("\r", "").split("\n") if l]
    print(name, len(rows), rows[0], rows[-1][:2])
    return [[c.strip().strip('"').strip() for c in r] for r in rows[1:] if len(r) > 1]

METHODS = [  # nhận diện tự động qua từ khóa trong tiêu đề và abstract
 ("rct", r"randomi[sz]ed|field experiment|random assignment|randomly assign"),
 ("did", r"differences?[- ]in[- ]differences?|diff-in-diff|event[- ]stud|staggered (adoption|rollout|roll-out|implementation)"),
 ("rdd", r"regression[- ]discontinuit|discontinuity design|regression kink"),
 ("iv", r"instrumental[- ]variable|two-stage least|shift-share|\bbartik\b|as an instrument|instrument for"),
 ("scm", r"synthetic control"),
 ("svy", r"survey experiment|laboratory experiment|lab experiment|vignette|conjoint|online experiment"),
 ("str", r"structural(ly)? (model|estimat)|general equilibrium|quantitative (model|framework)|\bdsge\b|calibrat"),
 ("thy", r"theoretical(ly)?|we (develop|present|propose|construct|build) an? [\w\- ]{0,40}(model|theory)"),
 ("ml", r"machine[- ]learning|large language model|natural language processing|text(ual)? analysis|deep learning|neural network"),
]
REGIONS = [
 ("vn", r"\bviet ?nam"), ("sea", r"southeast asia|indonesia|philippines|thailand|malaysia|singapore|cambodia|myanmar|\blaos\b"),
 ("cn", r"\bchina\b|\bchinese\b"), ("in", r"\bindia\b|\bindian (states?|firms?|villages?|households?|districts?|economy)"), ("jk", r"\bjapan|\bkorea"),
 ("af", r"\bafrica|kenya|uganda|tanzania|ghana|nigeria|ethiopia|malawi|rwanda|zambia|mozambique|senegal"),
 ("la", r"latin america|brazil|mexic|chile\b|colombia|argentin|\bperu\b|ecuador|bolivia"),
 ("eu", r"\beurope|germany|german\b|france|french\b|\bital(y|ian)|spain|sweden|swedish|norw(ay|egian)|denmark|danish|netherlands|united kingdom|britain|england"),
]
JOURNALS = [("AER", r"american economic review(?!: insights)|\baer\b(?!: insights)"), ("QJE", r"quarterly journal of economics"), ("JPE", r"journal of political economy(?!:? ?(micro|macro))"),
 ("ECMA", r"econometrica"), ("ReStud", r"review of economic studies"), ("AER: Insights", r"american economic review: insights|aer: insights"),
 ("AEJ", r"american economic journal"), ("REStat", r"review of economics and statistics"), ("JF", r"journal of finance"), ("JFE", r"journal of financial economics"), ("RFS", r"review of financial studies"),
 ("JEEA", r"journal of the european economic association"), ("EJ", r"economic journal(?!:)"), ("JOLE", r"journal of labor economics"), ("JPubE", r"journal of public economics"),
 ("JDE", r"journal of development economics"), ("JIE", r"journal of international economics"), ("JME", r"journal of monetary economics"), ("JHE", r"journal of health economics"), ("RAND", r"rand journal"),
 ("JUE", r"journal of urban economics"), ("JHR", r"journal of human resources"), ("JEP", r"journal of economic perspectives"), ("JEL", r"journal of economic literature"), ("Science/Nature/PNAS", r"(?:science|nature)(?=\s*(?:[,.(]|vol|$))|proceedings of the national academy of sciences")]
rx = lambda L: [(k, re.compile(p, re.I)) for k, p in L]
METHODS, REGIONS = rx(METHODS), rx(REGIONS)
# Tên tạp chí phải đứng ngay sau dấu câu, để "Management Science" không bị nhận là "Science"
JOURNALS = [(k, re.compile(r"(?:^|[^\w\s&-]\s*|\b(?:in|forthcoming|as)\s+)(?:the\s+)?(?:" + p + ")", re.I)) for k, p in JOURNALS]

def clean(t):
    t = re.sub(r"(\w)-(?:\\n)+(?=[a-z])", r"\1", t)          # nối từ bị ngắt dòng
    t = re.sub(r"(?:\\[nrt])+|\s+", " ", t)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"</?[a-zA-Z][^<>]*>", "", t))).strip()

def multi(rows):
    d = collections.defaultdict(list)
    for r in rows:
        if r[1] and r[1] not in d[r[0]]: d[r[0]].append(r[1])
    return d

def month(s):
    s = s.strip()
    for f in ("%Y-%m-%d", "%B %Y", "%b %Y", "%Y-%m", "%m/%d/%Y", "%d%b%Y", "%Y%m%d", "%Y%m", "%Ym%m"):
        try: d = datetime.datetime.strptime(s, f); return d.year * 100 + d.month
        except ValueError: pass
    m = re.search(r"(19|20)\d\d", s); return int(m[0]) * 100 if m else 0

def main():
    title = {r[0]: clean(r[1]) for r in get("title.tsv")}; date = {r[0]: r[1] for r in get("date.tsv")}
    abst = {r[0]: clean(" ".join(r[1:])) for r in get("abs.tsv")}; auths = multi(get("auths.tsv")); prog = multi(get("prog.tsv")); jel = multi(get("jel.tsv"))
    pub = multi([[r[0], clean(r[1])] for r in get("published.tsv")]); ref = {r[0]: r[1] for r in get("ref.tsv")}
    ids = sorted((i for i in title if re.fullmatch(r"w\d+", i) and i != "w0000"), key=lambda i: int(i[1:]))
    if len(ids) < 30000: raise SystemExit(f"Dữ liệu bất thường: chỉ có {len(ids)} paper")
    A, G = {}, {}; ix = lambda d, k: d.setdefault(k, len(d)); rows, ch = [], collections.defaultdict(dict)
    for i in ids:
        n = int(i[1:]); ab = abst.get(i, ""); text = title[i] + " " + ab; p = "; ".join(pub.get(i, []))
        names = [x.strip() for v in auths.get(i, []) for x in re.split(r"\s*(?:,(?!\s*(?:Jr|Sr|II|III|IV)\b)|;|&|ⓡ| and )\s*", v) if x.strip()]
        bad = {"NULL", "PhD", "Ph.D.", "MD", "M.D.", "CNM", ""}; names = [x for x in names if x not in bad]
        if not names: names = [x.strip() for x in re.split(r"\s*(?:,(?!\s*(?:Jr|Sr|II|III|IV)\b)|;|&|ⓡ| and )\s*", ref.get(i, "")) if x.strip() and x.strip() not in bad]
        j = next((k for k, r in JOURNALS if r.search(p)), "Khác" if p else "")
        rows.append([n, title[i], [ix(A, x) for x in dict.fromkeys(names)], month(date.get(i, "")), [ix(G, x) for x in prog.get(i, [])],
                     " ".join(sorted({x.strip().upper() for v in jel.get(i, []) for x in re.split(r"[,;\s]+", v) if x.strip()})),
                     [k for k, r in METHODS if r.search(text)], [k for k, r in REGIONS if r.search(text)], j])
        if ab or p: ch[n // 500][n] = [ab, p]
    OUT.mkdir(exist_ok=True); (OUT / "abs").mkdir(exist_ok=True)
    dump = lambda f, o: f.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    dump(OUT / "index.json", {"updated": datetime.date.today().isoformat(), "authors": list(A), "programs": list(G), "papers": rows})
    for k, v in ch.items(): dump(OUT / "abs" / f"{k}.json", v)
    print("không tác giả:", [r[0] for r in rows if not r[2]][-12:], sum(not r[2] for r in rows)); print(len(rows), "paper;", len(A), "tác giả; chương trình:", list(G)); print("không rõ ngày:", sum(not r[3] for r in rows), "không abstract:", sum(1 for i in ids if not abst.get(i)))
main()
