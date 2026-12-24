const FILES = [];
function addFile(f) { FILES.push(f); }
{
const $ = s => document.querySelector(s), view = $("#view");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CLIP = `<svg viewBox="0 0 24 60"><path d="M7 16v30a5 5 0 0 0 10 0V10a7 7 0 0 0-14 0v34"/></svg>`;
const pic = (src, alt = "") => src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : `<span class="ph">사진 자리</span>`;
const spi = h => h.replace(/\|\|(.+?)\|\|/g, '<button class="spi" aria-label="가려진 글, 눌러서 보기">$1</button>');
const mark = s => spi(esc(s)).replace(/==(.+?)==/g, '<span class="hl">$1</span>').replace(/~~(.+?)~~/g, "<s>$1</s>");
const FOLDER = (n = "") => `<svg class="fo" viewBox="0 0 68 58" aria-hidden="true"><path d="M2 54V5q0-3 3-3h17l6 9h28q4 0 4 5v2M2 54l7-33q1-4 5-4h48q5 0 4 5l-6 30q-1 4-5 4H5q-3 0-3-2z"/>${n ? `<text x="35" y="42" text-anchor="middle">${esc(n)}</text>` : ""}</svg>`;
const PAGE = `<svg class="pg" viewBox="0 0 14 18" aria-hidden="true"><path d="M1 1h8l4 4v12H1zM9 1v4h4"/></svg>`;
const two = i => String(i + 1).padStart(2, "0");
// 폴더 속 가지. 다이얼과 서류 안에서 똑같이 씁니다.
const tree = (id, tabs, cols) => { const rows = Math.ceil(tabs.length / cols); return `<ul class="tree" style="--r:${rows}">${tabs.map((t, i) => `<li class="${(i + 1) % rows === 0 || i === tabs.length - 1 ? "end" : ""}"><a href="#${esc(id)}-${i + 1}">${PAGE}<span>${esc(t)}</span></a></li>`).join("")}</ul>`; };
const fileOf = id => FILES.find(f => f.id === id);
let song = null, live = {};

const tape = (s, i) => `<svg viewBox="0 0 240 152" aria-hidden="true"><rect x="1" y="1" width="238" height="150" rx="9" fill="#2b2926"/><rect x="14" y="12" width="212" height="98" rx="5" class="lab"/><path d="M26 44h188" stroke="#1f1d1a55"/><text x="28" y="36" font-size="${/^[ -~가-힣\s]+$/.test(s.title) ? 33 : 24}" style="font-family:var(--pen)" fill="#1f1d1a">${esc(s.title)}</text><rect x="52" y="56" width="136" height="42" rx="21" fill="#2b2926"/><rect x="98" y="64" width="44" height="26" fill="#5c564d"/>${[74, 166].map(x => `<g class="reel"><circle cx="${x}" cy="77" r="15" fill="#efece2"/><path d="M${x} 64v7M${x} 83v7M${x - 13} 77h7M${x + 6} 77h7" stroke="#2b2926" stroke-width="4"/></g>`).join("")}<path d="M50 151l9-27h122l9 27" fill="#3a3733" stroke="#1f1d1a"/><circle cx="82" cy="138" r="4" fill="#dcdad4"/><circle cx="158" cy="138" r="4" fill="#dcdad4"/></svg>`;

const stampCards = (list, slots = 0) => `<div class="album">${list.map(s => `<figure><div class="stp">${s.img ? `<img src="${esc(s.img)}" alt="">` : '<span class="ph" style="flex:1;aspect-ratio:auto">그림 자리</span>'}<b>${esc(s.title)}</b></div><span class="pm">${esc(s.mark || "SIlv")}<br>${esc(s.date.slice(2))}</span><figcaption>${esc(s.why)}</figcaption></figure>`).join("")}${'<div class="slot">빈자리</div>'.repeat(slots)}</div>`;
const film = list => `<ul class="film">${list.map(x => `<li>${x.img ? `<img src="${esc(x.img)}" alt="">` : ""}<time>${esc(x.date)}</time><p>${esc(x.text)}</p></li>`).join("")}</ul>`;
// 제작 일지: 작품마다 한 칸. 가장 최근 소식이 위에 크게, 그 아래로 지난 기록이 날짜순으로 이어집니다.
const byDate = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));
const logGroups = () => { const m = new Map(); SITE.log.forEach(x => { const k = x.file && fileOf(x.file) ? x.file : ""; if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m].map(([k, l]) => [k, l.sort(byDate)]).sort((a, b) => byDate(a[1][0], b[1][0])); };
const logFilm = () => `<ul class="film log">${logGroups().map(([k, [top, ...old]]) => `<li>${k ? `<a class="fl" href="#${esc(k)}">${esc(fileOf(k).name)} 파일 열기</a>` : '<span class="fl">공통 소식</span>'}${top.img ? `<img src="${esc(top.img)}" alt="">` : ""}<time>${esc(top.date)}</time><p>${esc(top.text)}</p>${old.length ? `<ol class="hist">${old.map(x => `<li><time>${esc(x.date)}</time><span>${esc(x.text)}</span></li>`).join("")}</ol>` : ""}</li>`).join("")}</ul>`;

// 블록 종류. 새 종류가 필요하면 여기에 하나 추가합니다.
const BLOCKS = {
  cover: b => `<div class="cover${"img" in b ? "" : " solo"}"><div><div class="marks">${b.stamp ? `<span class="stampmark">${esc(b.stamp)}</span>` : ""}${b.adult ? '<span class="r19" title="성인 작품">19</span>' : ""}</div><h1>${esc(b.title)}</h1><p class="tl">${esc(b.tagline)}</p><p class="body">${esc(b.body)}</p></div>${"img" in b ? `<div class="clip">${CLIP}${pic(b.img, b.alt)}</div>` : ""}</div>`,
  form: b => `<dl class="form" style="margin:0">${b.rows.map((r, i) => `<div class="${r.wide ? "w" : ""}"><dt>${esc(r.k)}</dt><dd class="${r.pen ? "pen" : ""}">${r.live ? `<mark data-live="${esc(r.live)}" data-base="${esc(r.v)}">${esc(live[r.live] || r.v)}</mark>` : spi(esc(r.v))}${r.small ? `<small>${esc(r.small)}</small>` : ""}</dd></div>`).join("")}</dl>`,
  note: b => `<p class="note${b.pen ? " pen" : ""}">${spi(esc(b.text))}</p>`,
  tapes: b => `<div class="tapes">${b.songs.map((s, i) => `<button class="tape" data-song="${esc(s.src || "")}" data-i="${i}" ${s.src ? "" : "disabled"} aria-label="${esc(s.title)} 재생">${tape(s, i)}<span class="ct"><span>${esc(s.from)}</span><span>${esc(s.time)}</span></span></button>`).join("")}</div>`,
  callout: b => { const li = side => `<ul class="notes" data-side="${side}">${b.points.map((p, i) => p.side === side ? `<li data-p="${i}"><i>${i + 1}</i><b>${esc(p.t)}</b><p>${esc(p.d)}</p></li>` : "").join("")}</ul>`;
    return `<div class="co">${li("left")}<div class="pic">${pic(b.img, b.alt)}${b.points.map((p, i) => `<span class="dot" data-d="${i}" style="left:${+p.x}%;top:${+p.y}%">${i + 1}</span>`).join("")}</div>${li("right")}<svg></svg></div>`; },
  flip: b => `<div class="flips ${b.size === "large" ? "large" : ""}">${b.items.map(x => `<button class="flip" aria-pressed="false" data-a="${esc(x.la)}" data-b="${esc(x.lb)}"><span class="im">${pic(x.a, x.la)}${pic(x.b, x.lb)}</span><span class="cap"><b>${esc(x.name)}</b><span class="st">${esc(x.la)}</span></span></button>`).join("")}</div>`,
  people: b => `<div class="people">${b.items.map(x => `<div><div class="im">${pic(x.img, x.name)}</div><h3>${esc(x.name)}</h3><small>${esc(x.role)}</small><p>${esc(x.text)}</p></div>`).join("")}</div>`,
  photos: b => `<div class="photos">${b.items.map(x => `<figure><div class="clip">${CLIP}${pic(x.img, x.cap)}</div><figcaption>${esc(x.cap)}</figcaption></figure>`).join("")}</div>`,
  draft: b => `<ul class="draft">${b.items.map(x => `<li><p>${mark(x.text)}</p><svg viewBox="0 0 70 14" preserveAspectRatio="none"><path d="M8 7h54M55 2l7 5-7 5"/></svg><div class="nt">${mark(x.note)}</div></li>`).join("")}</ul>`,
  film: b => film(b.items),
  stamps: (b, f) => stampCards(SITE.stamps.filter(s => s.file === f.id), 1),
  links: b => `<div class="links">${b.items.map(x => x.url ? `<a href="${esc(x.url)}">${esc(x.t)}</a>` : `<span>${esc(x.t)}</span>`).join("")}</div>`,
};

let shown = "";
function sheet(id, no, name, blocks, f) {
  const known = blocks.filter(b => BLOCKS[b.type] || b.html), many = known.length > 1;
  view.innerHTML = `<article class="file${many ? "" : " one"}">${many ? `<nav class="side" aria-label="${esc(name)} 폴더 속"><p>${FOLDER()}<b>${esc(name)}</b></p>${tree(id, known.map(b => b.tab || b.title), 1)}</nav>` : ""}<div class="sheet">${known.map((b, i) => `<section class="b" id="b-${i + 1}">${b.type === "cover" ? "" : `<h2>${FOLDER(many ? two(i) : no)}<span>${esc(b.title)}</span></h2>${b.sub ? `<p class="sub">${esc(b.sub)}</p>` : ""}`}${b.spoil ? `<div class="sp"><button class="spb"><b>눌러서 보기</b></button><div class="spc" inert>` : ""}${b.html || BLOCKS[b.type](b, f)}${b.spoil ? "</div></div>" : ""}</section>`).join("")}<p class="foot">SIlv</p></div></article>`;
  shown = id; bgmFor(id);
  view.querySelectorAll("img").forEach(m => m.onerror = () => m.outerHTML = pic(""));
  lines(); paint(); spy(); fitTapes(); document.fonts?.ready.then(fitTapes);
}
// 긴 곡 제목은 라벨 안에 들어가게 글자를 줄이고, 그래도 넘치면 자간을 좁힙니다.
function fitTapes() {
  view.querySelectorAll(".tape text").forEach(t => {
    t.removeAttribute("textLength"); t.removeAttribute("lengthAdjust"); const base = +(t.dataset.fs ||= t.getAttribute("font-size")), max = 186;
    t.setAttribute("font-size", base); const w = t.getComputedTextLength(); if (!w || w <= max) return;
    t.setAttribute("font-size", Math.max(base * .68, base * max / w).toFixed(1));
    if (t.getComputedTextLength() > max) { t.setAttribute("textLength", max); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
  });
}

function lines() {
  if (innerWidth <= 760) return;
  view.querySelectorAll(".co").forEach(c => {
    const o = c.getBoundingClientRect();
    c.querySelector(":scope>svg").innerHTML = [...c.querySelectorAll("[data-p]")].map(li => {
      const n = li.getBoundingClientRect(), d = c.querySelector(`[data-d="${li.dataset.p}"]`).getBoundingClientRect(), L = li.parentNode.dataset.side === "left";
      const x1 = (L ? n.right : n.left) - o.left, y1 = n.top - o.top, x2 = (L ? d.left : d.right) - o.left, y2 = d.top + d.height / 2 - o.top, k = x1 + (L ? 18 : -18);
      return `<path d="M${x1} ${y1.toFixed(1)}H${k}L${L ? k + 14 : k - 14} ${y2.toFixed(1)}H${x2}"/>`;
    }).join("");
  });
}

// 다이얼
let pos = null, stopDial = () => {};
function dial() {
  const fs = SITE.groups.slice().reverse().flatMap(g => FILES.filter(f => f.group === g).sort((a, b) => String(a.no).localeCompare(b.no)).map(f => { const c = f.blocks.find(b => b.type === "cover") || {}; return { id: f.id, no: f.no, name: f.name, g, img: c.img, ds: c.tagline, tabs: f.blocks.map(b => b.tab).filter(Boolean) }; }));
  const it = [{ id: "log", no: "A", name: "제작 일지", g: "기록", img: SITE.log.find(x => x.img)?.img, ds: SITE.log.slice().sort(byDate)[0]?.text || "", tabs: [] }, { id: "stamps", no: "B", name: "기념 우표첩", g: "기록", img: SITE.stamps.find(x => x.img)?.img, fit: "meet", ds: "기념 그림과 에셋을 모아 둔 앨범입니다.", tabs: stampFolders().map(x => x.tab) }, ...fs];
  const n = it.length, STEP = Math.max(24, Math.min(40, 220 / n)), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (pos === null) pos = Math.min(2, n - 1);
  view.innerHTML = `<div class="dial"><svg></svg><div class="pan"><div class="tg"><h1><a><b class="scr"></b><span class="sr"></span></a></h1></div></div></div>`;
  const box = $(".dial"), svg = box.firstChild, pan = $(".pan"), W = box.clientWidth, small = W < 620, H = small ? Math.max(540, innerHeight - 62) : box.clientHeight;
  const HH = small ? 104 : 112, R = small ? W * .34 : Math.min(W * .28, (H - HH - 128) / 2), cx = W / 2, BIG = small ? 40 : Math.min(76, R * .24), LG = BIG * .62 + 10, cy = HH + R + LG + BIG * .5 + 8;
  const scr = pan.querySelector(".scr"), tag = pan.querySelector(".tg a"); bgmFor("home");
  box.style.setProperty("--sv", cy + R + 18 + "px");
  const P = (r, d) => { const a = d * Math.PI / 180; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; };
  // 눈금은 한 벌만: 칸 가운데마다 긴 눈금이 오도록 간격을 맞춥니다. 이음매는 작품이 없는 뒤쪽에 둡니다.
  const ticks = () => { const per = 2 * Math.max(3, Math.round(STEP / 4)), d = STEP / per, seam = (n - 1) * STEP / 2 + 180, out = [];
    for (let k = Math.ceil((seam - 360) / d); k * d < seam - d * .5; k++) { const t = k * d, m = ((k % per) + per) % per; out.push(`M${P(R * (m === 0 ? .9 : m === per / 2 ? .95 : .975), t)}L${P(R, t)}`); } return out.join(""); };
  const arc = (r, a, b) => `M${P(r, a)}A${r} ${r} 0 0 1 ${P(r, b)}`, big = BIG, tight = R < 260, sm = tight ? 20 : 26, pr = R * .52;
  Object.assign(pan.style, { left: "16px", right: "16px", top: "14px", height: HH - 14 + "px" }); box.style.height = Math.max(H, cy + R + 30) + "px";
  svg.innerHTML = `<defs><clipPath id="pc"><circle r="${pr}"/></clipPath></defs><g transform="translate(${cx} ${cy})"><g class="ln" stroke-width=".9">${[.55, .57, .59, .61, .63, .65].map(k => `<circle r="${R * k}"/>`).join("")}<circle r="${R}" stroke-width="1.2"/></g>
<a class="plate" aria-label="고른 폴더 열기" tabindex="-1"><circle r="${pr}" fill="#1c1b1a"/><g clip-path="url(#pc)">${it.map((x, i) => x.img ? `<image data-m="${i}" href="${esc(x.img)}" x="${-pr}" y="${-pr * 1.19}" width="${pr * 2}" height="${pr * 2.38}" preserveAspectRatio="xMidYMid ${x.fit || "slice"}" opacity="0"/>` : `<g data-m="${i}" opacity="0"><g fill="none" stroke="#f1ede2" stroke-width=".8">${[.25, .5, .75].map(k => `<circle r="${pr * k}"/>`).join("")}<path d="M${-pr} 0H${pr}M0 ${-pr}V${pr}"/></g></g>`).join("")}</g></a>
<g class="wh"><path class="ln knurl" d="${ticks()}"/>${it.map((x, i) => { const a = i * STEP, h = STEP / 2, f = i === 0 || it[i - 1].g !== x.g, l = i === n - 1 || it[i + 1].g !== x.g;
    return `<g data-i="${i}">${f ? `<path id="gp${i}" d="${arc(R * .71, a - h + 2, a + 60)}" fill="none"/><text class="gr" font-size="${tight ? 17 : 24}"><textPath href="#gp${i}">${esc(x.g)}</textPath></text><path class="ln" d="M${P(R * .69, a - h + .6)}L${P(R, a - h + .6)}"/>` : ""}<path class="ln" stroke-width="${R * .032}" d="${arc(R * .85, a - h + (f ? 1.6 : -.1), a + h - (l ? 1.6 : -.1))}"/><g transform="rotate(${a})"><circle class="dt" cx="${R}" r="${small ? 4 : 5}" fill="#1f1d1a"/><g transform="translate(${R + LG} 0) rotate(90)"><a href="#${esc(x.id)}" aria-label="${esc(x.name)}"><rect class="hit" x="-44" y="-30" width="88" height="60" rx="4"/><text class="no" text-anchor="middle" dominant-baseline="central" font-size="${sm}">${esc(x.no)}</text></a></g></g></g>`; }).join("")}</g></g>`;
  // 바퀴는 따로 떼어 CSS로 돌립니다. 휴대폰에서 매번 다시 그리지 않아 가볍습니다.
  const whl = document.createElementNS("http://www.w3.org/2000/svg", "svg"), wg = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const S = Math.ceil(R + LG + BIG + 20); whl.setAttribute("class", "whl"); whl.setAttribute("width", 2 * S); whl.setAttribute("height", 2 * S); wg.setAttribute("transform", `translate(${S} ${S})`); wg.append(svg.querySelector(".wh")); whl.append(wg); box.insertBefore(whl, pan); Object.assign(whl.style, { left: cx - S + "px", top: cy - S + "px", width: 2 * S + "px", height: 2 * S + "px" });
  const wh = whl.querySelector(".wh"), gs = [...wh.querySelectorAll(":scope>[data-i]")]; let tgt = pos, cur = -1, raf = 0, idle = 0;
  const cl = v => Math.max(0, Math.min(n - 1, v));
  function paintDial() {
    whl.style.transform = `rotate(${(-90 - pos * STEP).toFixed(2)}deg)`;
    gs.forEach((g, i) => { const d = Math.abs(i - pos) * STEP; g.style.display = d > 118 ? "none" : ""; g.classList.toggle("far", d > 70); });
    const c = Math.round(cl(pos)), still = Number.isInteger(tgt) && Math.abs(tgt - pos) < .3 && !box.classList.contains("drag"); still ? settle(it[c].name) : spin(it[c].name); scr.classList.toggle("spin", !still); if (c === cur) return; if (cur >= 0) click(); cur = c; const x = it[c];
    gs.forEach((g, i) => { g.classList.toggle("sel", i === c); g.querySelector(".no").setAttribute("font-size", i === c ? big : sm); g.querySelector(".no").style.fontSize = (i === c ? big : sm) + "px"; g.querySelector(".dt").setAttribute("r", (small ? 4 : 5) * (i === c ? 2 : 1)); });
    svg.querySelectorAll("[data-m]").forEach(m => m.style.opacity = +m.dataset.m === c ? 1 : 0);
    svg.querySelector(".plate").setAttribute("href", "#" + x.id);
    tag.href = "#" + x.id; tag.querySelector(".sr").textContent = x.name; tag.setAttribute("aria-label", x.name);
  }
  // 글자 섞기: 돌리는 동안 아무 글자나 섞여 나오다가, 멈추면 이름으로 맞춰집니다.
  const POOL = "ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허고노도로모보소오조초코토포호구누두루무부수우주추범혁헌달락금록", rg = () => POOL[Math.random() * POOL.length | 0];
  const gl = (ch, ok) => `<i class="${ok ? "ok" : /[가-힣]/.test(ch) ? "kr" : ""}"${ok ? "" : ` style="transform:${Math.random() < .3 ? "scaleX(-1) " : ""}rotate(${(Math.random() * 12 - 6).toFixed(1)}deg) translateY(${(Math.random() * 6 - 3).toFixed(1)}px)"`}>${esc(ch)}</i>`;
  let sT = 0, sOK = "", sLen = 0;
  const cnt = nm => Math.min(10, Math.max(6, [...nm].length + 3));
  function spin(nm) { sOK = ""; sLen = cnt(nm); if (calm) { scr.innerHTML = [...nm].map(c => gl(c, 1)).join(""); return; } if (sT) return; const f = () => { scr.innerHTML = Array.from({ length: sLen }, () => gl(rg())).join(""); }; f(); sT = setInterval(f, 45); }
  function settle(nm) { if (sOK === nm) return; sOK = nm; clearInterval(sT); sT = 0; const ch = [...nm]; if (calm) { scr.innerHTML = ch.map(c => gl(c, 1)).join(""); return; }
    const from = sLen || cnt(nm), t0 = performance.now(), dur = 90 + ch.length * 45;
    const f = () => { if (sOK !== nm) return; const p = Math.min(1, (performance.now() - t0) / dur), lock = Math.floor(p * ch.length + (p === 1)), len = Math.round(from + (ch.length - from) * Math.min(1, p * 1.4));
      scr.innerHTML = Array.from({ length: Math.max(len, ch.length) }, (_, k) => k < lock ? gl(ch[k], 1) : gl(rg())).join(""); if (p < 1) setTimeout(f, 30); else sLen = ch.length; };
    f(); }
  function tick() { const d = tgt - pos; if (calm || Math.abs(d) < .002) { pos = tgt; raf = 0; paintDial(); return; } pos += d * .16; paintDial(); raf = requestAnimationFrame(tick); }
  const go = v => { tgt = v; if (!raf) raf = requestAnimationFrame(tick); };
  let dn = null, moved = 0;
  const ang = e => { const b = box.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - cy, e.clientX - b.left - cx) * 180 / Math.PI; };
  box.onpointerdown = e => { if (e.target.closest(".pan") || e.button) return; dn = { a: ang(e), p: pos }; moved = 0; };
  box.onpointermove = e => { if (!dn) return; let d = ang(e) - dn.a; d -= Math.round(d / 360) * 360; moved = Math.max(moved, Math.abs(d)); if (moved > 2) { if (!box.classList.contains("drag")) { box.classList.add("drag"); box.setPointerCapture(e.pointerId); } go(Math.max(-.35, Math.min(n - .65, dn.p - d / STEP))); } };
  box.onpointerup = box.onpointercancel = () => { if (!dn) return; dn = null; box.classList.remove("drag"); if (moved > 2) { go(Math.round(cl(tgt))); if (!raf) paintDial(); } };
  box.ondragstart = e => e.preventDefault();
  box.onclick = e => { const g = e.target.closest("[data-i]"); if (moved > 2 && e.target.closest(".plate")) return e.preventDefault(); if (e.target.closest(".wh a") && g) { if (moved > 2) return e.preventDefault(); if (+g.dataset.i !== cur) { e.preventDefault(); go(+g.dataset.i); } } };
  box.addEventListener("wheel", e => { if (small || e.target.closest(".pan")) return; const d = e.deltaY || e.deltaX; if (e.ctrlKey || (d > 0 ? tgt >= n - 1 : tgt <= 0)) return; e.preventDefault(); go(cl(tgt + Math.max(-.6, Math.min(.6, d / 160)))); clearTimeout(idle); idle = setTimeout(() => go(Math.round(tgt)), 130); }, { passive: false });
  const key = e => { if (e.target.closest?.("input") || e.altKey || e.metaKey || e.ctrlKey) return; const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(cl(Math.round(tgt) + d)); } else if (e.key === "Enter" && !e.target.closest?.("a,button")) location.hash = it[cur].id; };
  addEventListener("keydown", key); stopDial = () => { removeEventListener("keydown", key); cancelAnimationFrame(raf); clearInterval(sT); sOK = "-"; clearTimeout(idle); pos = Math.round(cl(tgt)); stopDial = () => {}; };
  paintDial();
}

let seen;
function spy() { seen?.disconnect(); const bs = [...view.querySelectorAll(".side a")]; if (!bs.length) return;
  seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) bs.forEach((b, i) => b.classList.toggle("on", "b-" + (i + 1) === e.target.id)); }), { rootMargin: "-25% 0px -65% 0px" });
  view.querySelectorAll("section.b").forEach(s => seen.observe(s)); }

// 기념 우표를 작품별 폴더로 나눕니다. 작품을 정하지 않은 우표는 공통 폴더로 갑니다.
function stampFolders() {
  const has = s => s.file && fileOf(s.file), out = FILES.map(f => ({ tab: f.name, list: SITE.stamps.filter(s => s.file === f.id) })), etc = SITE.stamps.filter(s => !has(s));
  if (etc.length) out.push({ tab: "공통", list: etc });
  const full = out.filter(x => x.list.length); return full.length ? full : [{ tab: "기념 우표첩", list: [] }];
}
function route(first) {
  const raw = location.hash.slice(1) || "home", m = raw.match(/^(.+)-(\d+)$/), id = !fileOf(raw) && m && (fileOf(m[1]) || m[1] === "stamps") ? m[1] : raw, sec = id === raw ? 0 : +m[2], f = fileOf(id);
  const same = shown === id && first !== true;
  if (!same) {
    stopDial(); seen?.disconnect(); shown = "";
    if (f) sheet(id, f.no, f.name, f.blocks, f);
    else if (id === "stamps") sheet(id, "B", "기념 우표첩", stampFolders().map(x => ({ tab: x.tab, title: x.tab, html: stampCards(x.list, SITE.emptySlots) })));
    else if (id === "log") sheet(id, "A", "제작 일지", [{ title: "제작 일지", html: logFilm() }]);
    else dial();
    document.body.classList.toggle("in", !!shown);
  }
  const el = sec && $("#b-" + sec);
  if (el) { const go = () => el.scrollIntoView({ behavior: same && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "auto" }); go(); if (!same) view.querySelectorAll("img").forEach(m => m.addEventListener("load", go, { once: true })); if (!same) setTimeout(() => view.querySelectorAll("img").forEach(m => m.removeEventListener("load", go)), 1500); }
  else if (first !== true) { scrollTo(0, 0); view.focus({ preventScroll: true }); }
}

// 노래
const au = new Audio(), ic = { play: '<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z"/></svg>', pause: '<svg viewBox="0 0 20 20"><path d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>' };
const mm = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
function paint() {
  $("#bar").hidden = !song; $("#bar-play").innerHTML = au.paused ? ic.play : ic.pause; $("#bar-play").setAttribute("aria-label", au.paused ? "재생" : "일시정지");
  view.querySelectorAll(".tape").forEach(t => { const on = !!song && t.dataset.song === song.src; t.classList.toggle("on", on); t.classList.toggle("play", on && !au.paused); });
  view.querySelectorAll("[data-live]").forEach(m => m.textContent = live[m.dataset.live] || m.dataset.base);
}
// 배경음악: 고른 작품의 노래가 흐릅니다. 브라우저 규칙상 첫 클릭이나 키 입력 뒤에 소리가 납니다.
const ls2 = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const PV = window.name === "silv-preview" && parent !== window; // 편집기 미리보기에서는 노래를 틀지 않습니다.
let bgm = ls2.get("silv-bgm") !== "off" && !PV, want = "", wait = 0, touched = false;
const songsOf = id => { const f = fileOf(id); return f ? f.blocks.flatMap(b => b.songs || []).filter(s => s.src) : []; };
function bgmFor(id) { want = id; clearTimeout(wait); wait = setTimeout(bgmGo, 500); }
// 첫 화면 노래: SITE.bgm에 적힌 곡(한 곡 또는 여러 곡). 여러 곡이면 차례로 흐르고 끝나면 처음으로. 비어 있으면 목록 맨 위 작품의 첫 곡입니다.
let fromHome = false;
function homeList() { const all = FILES.flatMap(f => songsOf(f.id).map(s => ({ s, f }))), raw = [].concat(SITE.bgm || []).filter(Boolean);
  const l = raw.map(x => { const src = typeof x === "string" ? x : x.src; return all.find(y => y.s.src === src) || { s: { src, title: (typeof x === "object" && x.title) || "" }, f: { name: "" } }; }).filter(x => x.s.src);
  return l.length ? l : all.slice(0, 1); }
function homeSong() { return homeList()[0]; }
function bgmGo() {
  if (!bgm || PV) return; if (!touched) return bgmTry(); const list = want === "home" ? [] : songsOf(want);
  if (!list.length) { if (!song) { const h = homeSong(); if (h) play(h.s, h.f.name, true); } else if (au.paused) au.play().catch(() => {}); return; }
  if (song && list.includes(song)) { if (au.paused) au.play().catch(() => {}); return; }
  play(list[0], fileOf(want).name);
}
// 다이얼 눈금 소리: 파일 없이 브라우저에서 만듭니다. 소리를 꺼 두면 나지 않습니다.
let actx = null, lastClick = 0;
function click() {
  if (!touched || ls2.get("silv-bgm") === "off" || document.body.classList.contains("pv")) return;
  const now = performance.now(); if (now - lastClick < 45) return; lastClick = now;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
    const t = actx.currentTime, n = actx.createBuffer(1, actx.sampleRate * .03, actx.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 6;
    const src = actx.createBufferSource(), bp = actx.createBiquadFilter(), g = actx.createGain();
    src.buffer = n; bp.type = "bandpass"; bp.frequency.value = 2600 + Math.random() * 500; bp.Q.value = 2.5; g.gain.value = .55;
    src.connect(bp).connect(g).connect(actx.destination); src.start(t);
    const o = actx.createOscillator(), og = actx.createGain(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .04);
    og.gain.setValueAtTime(.22, t); og.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(og).connect(actx.destination); o.start(t); o.stop(t + .06);
  } catch {}
}
// 처음 들어왔을 때 바로 틀어 봅니다. 브라우저가 허락하면(전에 이 사이트에서 소리를 들은 적이 있는 경우 등) 그대로 흐르고, 막히면 첫 클릭을 기다립니다.
function bgmTry() {
  if (song || PV) return; const h = want !== "home" && songsOf(want).length ? { f: fileOf(want), s: songsOf(want)[0] } : homeSong(); if (!h) return;
  const { f, s } = h; au.src = s.src; const hm = want === "home" || !songsOf(want).length;
  au.play().then(() => { touched = true; fromHome = hm; song = s; live = s.live || {}; $("#bar-title").textContent = s.title; $("#bar-from").textContent = f.name; paint(); sndUI(); }).catch(() => { if (!song) au.removeAttribute("src"); });
}
function sndUI() { const b = $("#snd"), on = !!song && !au.paused; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "배경 음악 멈춤" : "배경 음악 재생"); b.classList.toggle("wait", bgm && !touched); }
$("#snd").onclick = e => { e.stopPropagation(); touched = true; const on = !!song && !au.paused; bgm = !on; ls2.set("silv-bgm", bgm ? "on" : "off"); if (bgm) { if (song) au.play().catch(() => {}); else bgmGo(); } else au.pause(); sndUI(); };
["play", "pause"].forEach(e => au.addEventListener(e, sndUI));
const first = e => { if (e.target.closest?.("#snd")) return; touched = true; removeEventListener("pointerdown", first, true); removeEventListener("keydown", first, true); if (!e.target.closest?.(".tape")) bgmGo(); sndUI(); };
addEventListener("pointerdown", first, true); addEventListener("keydown", first, true);
function play(s, name, home = false) { fromHome = home; song = s; live = s.live || {}; au.src = s.src; $("#bar-title").textContent = s.title; $("#bar-from").textContent = name; au.play().catch(() => {}); paint(); }
["play", "pause"].forEach(e => au.addEventListener(e, paint));
au.addEventListener("error", () => { if (song) $("#bar-from").textContent = "파일을 불러오지 못했습니다"; });
au.addEventListener("timeupdate", () => { $("#bar-seek").value = au.duration ? au.currentTime / au.duration * 1000 : 0; $("#bar-time").textContent = mm(au.currentTime) + " / " + mm(au.duration); });
au.addEventListener("ended", () => { if (fromHome) { const l = homeList(), i = l.findIndex(x => x.s.src === song?.src); const n = l[(i + 1) % l.length]; return play(n.s, n.f.name, true); } for (const f of FILES) for (const b of f.blocks) if (b.songs) { const list = b.songs.filter(s => s.src), i = list.indexOf(song); if (i >= 0) return play(list[(i + 1) % list.length], f.name); } });
$("#bar-play").onclick = () => au.paused ? au.play().catch(() => {}) : au.pause();
$("#bar-seek").oninput = e => { if (au.duration) au.currentTime = e.target.value / 1000 * au.duration; };
$("#bar-close").onclick = () => { au.pause(); song = null; live = {}; paint(); };

view.addEventListener("click", e => {
  const sb = e.target.closest(".spb"), si = e.target.closest(".spi");
  if (sb) { const w = sb.parentNode; w.classList.add("open"); w.querySelector(".spc").inert = false; sb.remove(); lines(); fitTapes(); return; }
  if (si) { si.classList.toggle("on"); return; }
  const t = e.target.closest(".tape"), p = e.target.closest(".flip");
  if (t) { const f = fileOf(shown), s = f.blocks.flatMap(b => b.songs || []).find(s => s.src === t.dataset.song); if (song === s) $("#bar-play").click(); else play(s, f.name); }
  if (p) { const on = p.getAttribute("aria-pressed") !== "true"; p.setAttribute("aria-pressed", on); p.querySelector(".st").textContent = on ? p.dataset.b : p.dataset.a; }
});
view.addEventListener("load", lines, true);
let w0 = innerWidth; addEventListener("resize", () => { if (innerWidth === w0) return; w0 = innerWidth; $(".dial") ? (stopDial(), dial()) : lines(); });
addEventListener("hashchange", route);
sndUI();

// 편집기 미리보기. 편집기 안에서 열렸을 때만 켜집니다.
if (window.name === "silv-preview" && parent !== window) {
  const M = {}; document.body.classList.add("pv");
  addEventListener("message", e => {
    const d = e.data; if (e.source !== parent || !d || d.silv !== 1) return;
    (d.media || []).forEach(([p, b]) => { if (M[p]) URL.revokeObjectURL(M[p]); M[p] = URL.createObjectURL(b); });
    const fix = v => typeof v === "string" ? M[v] || (/^(img|audio)\//.test(v) ? d.base + v : v) : Array.isArray(v) ? v.map(fix) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
    if (d.site) { Object.keys(SITE).forEach(k => delete SITE[k]); Object.assign(SITE, fix(d.site)); FILES.splice(0, FILES.length, ...fix(d.files)); }
    const y = scrollY; if (d.go) history.replaceState(null, "", "#" + d.go);
    shown = ""; route(true); if (!d.go) scrollTo(0, y); else if (!/-\d+$/.test(d.go)) scrollTo(0, 0);
  });
  parent.postMessage({ silvReady: 1 }, "*");
} else Promise.all(SITE.files.map(n => new Promise(r => { const s = document.createElement("script"); s.src = `files/${n}.js`; s.onload = s.onerror = r; document.body.append(s); }))).then(() => { route(true); document.fonts?.ready.then(lines); });
}
