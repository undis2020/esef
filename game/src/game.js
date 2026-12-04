// 정거장 수리 카운터 — 하루 근무 시험판
// 흐름: 출근(공문) → 손님 접수(질문) → 판단(직접 수리 / 이관 / 거절 / 신고) → 진단·수리 → 인도 → … → 퇴근 정산
{
const D = window.GAME_DATA;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const START = 9 * 60;
const DAY = D.dayMinutes;
const FN = f => D.factions[f].name;
const tool = id => D.tools.find(t => t.id === id);
const method = id => D.methods.find(m => m.id === id);
const cause = id => D.causes.find(c => c.id === id);

let S, cur;

function newGame() {
  S = { t: 0, income: 0, spent: 0, i: -1, results: [], later: [], notebook: {},
        rep: Object.fromEntries(Object.keys(D.factions).map(k => [k, 0])) };
  cur = null;
  morning();
}

// ---------- 공통 ----------
function clock(t = S.t) {
  const m = START + Math.min(t, DAY);
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
function hud() {
  scene();
  $("#clock").textContent = clock();
  $("#money").textContent = (S.income - S.spent) + " cr";
  $("#left").textContent = Math.max(0, D.customers.length - S.i - (cur && !cur.done ? 0 : 1));
  const f = $("#timefill");
  f.style.width = Math.min(100, S.t / DAY * 100) + "%";
  f.classList.toggle("late", S.t > DAY * 0.85);
}
function spend(min) { S.t += min; hud(); }
function rep(f, d, why) {
  S.rep[f] = Math.max(-5, Math.min(5, S.rep[f] + d));
  if (cur) cur.changes.push({ f, d, why });
}
function chg(list) {
  return list.map(x => `<span class="chg ${x.d > 0 ? "up" : "down"}">${esc(FN(x.f))} ${x.d > 0 ? "+" : ""}${x.d}</span> <small>${esc(x.why)}</small>`).join("<br>");
}
function render(html, keep) { $("#main").innerHTML = html; scene(); if (!keep) window.scrollTo({ top: 0 }); }
function bind(map) { for (const [id, fn] of Object.entries(map)) { const el = $("#" + id); if (el) el.onclick = fn; } }
function timeUp() {
  if (S.t < DAY) return false;
  if (cur && !cur.done) {
    rep(cur.c.faction, -1, "근무 시간이 끝나 돌려보냄");
    finish("timeout", 0);
  }
  evening();
  return true;
}

// ---------- 장면(카운터) ----------
// 배경 그림(1672x941) 위에 정보 레이어를 얹는다. 위치는 그림 기준 %라서 화면 크기가 바뀌어도 따라간다.
// 세로로 긴 휴대폰 화면이면 세로 그림(tall), 아니면 가로 그림(wide)을 쓴다.
const tallMQ = window.matchMedia("(orientation: portrait) and (max-width: 820px)");
let SC = D.scene.wide, IMG_W = SC.width, IMG_H = SC.height;
const box = ([x, y, w, h]) => `left:${x / IMG_W * 100}%;top:${y / IMG_H * 100}%;width:${w / IMG_W * 100}%;height:${h / IMG_H * 100}%`;
tallMQ.addEventListener("change", () => scene());
const ticket = k => "A-" + String(47 + k).padStart(3, "0");
function scene() {
  const el = $("#scene");
  const layout = tallMQ.matches ? "tall" : "wide";
  if (el.dataset.built !== layout) {
    el.dataset.built = layout;
    SC = D.scene[layout]; IMG_W = SC.width; IMG_H = SC.height;
    el.classList.toggle("tall", layout === "tall");
    el.style.setProperty("--ar", IMG_W / IMG_H);
    el.style.setProperty("--vr", IMG_W / (SC.visibleHeight || IMG_H));
    el.style.setProperty("--k", SC.textScale * 1672 / IMG_W);
    el.innerHTML = `<div class="stage"><img src="${SC.image}" alt="" width="${IMG_W}" height="${IMG_H}">
      <svg class="who" viewBox="0 0 ${IMG_W} ${IMG_H}" preserveAspectRatio="none"><defs><clipPath id="behind"><rect width="${IMG_W}" height="${SC.person.counterTop}"/></clipPath></defs><g id="person" clip-path="url(#behind)"></g></svg>
      <div class="ov term" style="${box(SC.terminal)}"><div class="st"><b id="tSt"></b><small id="tEn"></small></div><div class="nx"><small id="tLbl"></small><b id="tNo"></b><span id="tDev"></span></div></div>
      <div class="ov board" style="${box(SC.board)}"><p id="q0"></p><p id="q1"></p><p id="q2"></p></div>
      <div class="ov note" style="${box(SC.note)};transform:rotate(${SC.noteTilt}deg)"><p id="memo"></p></div></div>`;
  }
  const n = D.customers.length;
  const phase = !S ? "open" : S.over ? "closed" : !cur ? (S.i < 0 ? "open" : "wait") : cur.done ? "hand" : cur.inDiag ? "diag" : "intake";
  const T = { open: ["개점 준비 중", "Opening", "첫 번호 / First"], wait: ["접수 대기 중", "Awaiting Intake", "다음 번호 / Next"],
              intake: ["접수 중", "In Intake", "현재 번호 / Now"], diag: ["진단·수리 중", "Diagnosing", "현재 번호 / Now"],
              hand: ["인도 중", "Handover", "현재 번호 / Now"], closed: ["업무 종료", "Closed", "오늘 마감 / Done"] }[phase];
  const k = cur ? S.i : Math.min(S ? S.i + 1 : 0, n);
  $("#tSt").textContent = T[0]; $("#tEn").textContent = T[1]; $("#tLbl").textContent = T[2];
  $("#tNo").textContent = phase === "closed" ? `${S.results.length}건` : ticket(k);
  $("#tDev").textContent = cur ? cur.c.device.name : "";
  const rows = [];
  if (cur && !S.over) rows.push(`${ticket(S.i)} → 창구 1`);
  for (let j = (cur ? S.i + 1 : k); j < n && rows.length < 3 && !(S && S.over); j++) rows.push(`${ticket(j)} 대기`);
  while (rows.length < 3) rows.push("— —");
  rows.forEach((r, j) => { $("#q" + j).textContent = r; });
  $("#memo").textContent = D.stickyNote;
  const c = cur && !cur.done ? cur.c : null;
  $("#person").innerHTML = c ? personSvg(c) : "";
}
function personSvg(c) {
  const L = c.look, x = 360;
  const hat = L.hat === "helmet" ? `<path d="M${x - 38} 112a38 38 0 0 1 76 0z" fill="#e6f1ec" opacity=".9"/><rect x="${x - 26}" y="96" width="52" height="16" rx="6" fill="#5fd3d6" opacity=".55"/>`
    : L.hat === "cap" ? `<path d="M${x - 30} 100a30 26 0 0 1 60 0z" fill="#2b2e33"/><rect x="${x}" y="96" width="44" height="7" rx="3" fill="#2b2e33"/>`
    : L.hat === "hood" ? `<path d="M${x - 40} 150 q0-70 40-70 q40 0 40 70z" fill="${L.suit}" opacity=".9"/>` : "";
  const tie = L.tie ? `<path d="M${x - 5} 152 l5 30 l5-30z" fill="#c8452c"/>` : "";
  const kid = L.kid ? `<g transform="translate(${x + 95} 0)"><rect x="-22" y="168" width="44" height="60" rx="14" fill="#e9b949"/><circle cy="150" r="20" fill="${L.skin}"/><circle cx="-6" cy="148" r="2.4" fill="#10211f"/><circle cx="6" cy="148" r="2.4" fill="#10211f"/><path d="M-10 128 l4 -10 l6 8 l6 -8 l4 10z" fill="#ff7f62"/></g>` : "";
  const P = SC.person, k = P.scale;
  return `<g transform="translate(${P.x - x * k} ${P.counterTop + 8 - 262 * k}) scale(${k})">
    <ellipse cx="${x}" cy="262" rx="80" ry="10" fill="#000" opacity=".35"/>
    <path d="M${x - 70} 262 q0-112 70-112 q70 0 70 112z" fill="${L.suit}"/>
    <path d="M${x - 70} 262 q0-112 70-112 l0 112z" fill="#000" opacity=".14"/>
    <path d="M${x + 30} 160 q40 20 40 102" stroke="#fff" stroke-width="3" fill="none" opacity=".25"/>
    ${tie}<circle cx="${x}" cy="118" r="34" fill="${L.skin}"/>
    <circle cx="${x - 12}" cy="116" r="3.4" fill="#10211f"/><circle cx="${x + 12}" cy="116" r="3.4" fill="#10211f"/>
    <path d="M${x - 10} 134 q10 5 20 0" stroke="#10211f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${hat}${kid}</g>`;
}

// ---------- 출근 ----------
function morning() {
  hud();
  render(`<h2>출근. 오늘의 공문 두 통</h2>
    <p class="hint">공문은 오늘의 규칙입니다. 손님을 받기 전에 읽어 두세요. 이 시험판은 근무 하루(09:00~17:00)짜리입니다.</p>
    <div class="grid2">${D.memos.map((m, k) => `<div class="card memo ${k ? "earth" : ""}"><h3>${esc(m.from)}</h3><p class="meta">${esc(m.meta)}</p><ol>${m.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ol></div>`).join("")}</div>
    <p class="card" style="margin-top:16px">${esc(D.stockNote)}</p>
    <div class="row"><button id="open" type="button">카운터 열기</button></div>`);
  bind({ open: next });
}

// ---------- 손님 ----------
function next() {
  S.i++;
  if (S.i >= D.customers.length || S.t >= DAY) return evening();
  const c = D.customers[S.i];
  cur = { c, asked: [], marks: {}, log: [], sel: null, found: false, changes: [], arrived: S.t, done: false };
  hud(); intake();
}

function intake() {
  const c = cur.c, left = D.maxQuestions - cur.asked.length;
  render(`<div class="grid2"><div>
      <h2>${esc(c.name)}</h2>
      <div class="say"><b>${esc(c.name)}</b>${esc(c.intro)} ${esc(c.symptom)}</div>
      ${cur.asked.map(q => `<p class="ans"><em>${esc(D.questions.find(x => x.id === q).label)}</em><br>${esc(c.answers[q])}</p>`).join("")}
      <h3 style="margin-top:18px">물어보기 <small>질문 하나에 ${D.questionMinutes}분 · 남은 질문 ${left}개</small></h3>
      <div class="row">${D.questions.map(q => `<button class="ghost" type="button" data-q="${q.id}" ${left <= 0 || cur.asked.includes(q.id) ? "disabled" : ""}>${esc(q.label)}</button>`).join("")}</div>
    </div>
    <div class="card"><h3>접수표</h3><dl class="info">
      <dt>이름</dt><dd>${esc(c.name)}</dd><dt>밝힌 소속</dt><dd>${esc(c.claim)}</dd>
      <dt>맡긴 물건</dt><dd>${esc(c.device.name)}</dd><dt>수리비</dt><dd>${c.price} cr</dd></dl>
      <h3 style="margin-top:16px">어떻게 할까요?</h3>
      <div class="row"><button id="fix" type="button">직접 수리</button><button id="firm" class="ghost" type="button">전문 업체로 넘기기</button></div>
      <div class="row"><button id="refuse" class="danger" type="button">거절</button><button id="report" class="danger" type="button">보안에 신고</button></div>
      <p class="hint">진단 중에도 업체 이관이나 신고로 바꿀 수 있습니다.</p></div></div>`);
  for (const b of document.querySelectorAll("[data-q]")) b.onclick = () => ask(b.dataset.q);
  bind({ fix: diag, firm: firms, refuse, report });
}

function ask(q) {
  if (cur.asked.length >= D.maxQuestions || cur.asked.includes(q)) return;
  cur.asked.push(q); spend(D.questionMinutes);
  if (!timeUp()) intake();
}

// ---------- 판단 ----------
function refuse() {
  rep(cur.c.faction, -1, "수리를 거절당함");
  finish("refuse", 0, cur.c.lines.refuse);
}

function report() {
  const c = cur.c;
  let pay = 0;
  if (c.contraband) {
    pay = cur.found ? 200 : 100;
    rep("station", 1, cur.found ? "증거와 함께 밀수 신고" : "근거 없이 신고했지만 밀수품이 나옴");
    rep(c.faction, -2, "보안과에 넘겨짐");
    S.later.push(`보안과 회신: "${c.device.name} 바닥판에서 밀수품 확인. 포상금 ${pay} cr 지급."`);
  } else {
    rep("station", -1, "괜한 신고로 보안과 시간을 씀");
    rep(c.faction, -1, "죄 없이 신고당함");
  }
  finish("report", pay, c.lines.report);
}

function firms() {
  const c = cur.c;
  render(`<h2>어느 업체로 넘길까요?</h2>
    <p class="hint">수수료는 수리비(${c.price} cr)에서 받습니다. 업체에 넘긴 장비의 결과는 며칠 뒤 손님 반응으로 돌아옵니다.</p>
    <div class="grid2">${D.firms.map(f => `<div class="card"><h3>${esc(f.name)}</h3><p>${esc(f.desc)}</p>
      <p class="hint">기간 ${esc(f.days)} · 수수료 ${Math.round(c.price * f.rate)} cr</p>
      <button type="button" data-f="${f.id}">여기로 넘기기</button></div>`).join("")}</div>
    <div class="row"><button id="back" class="ghost" type="button">돌아가기</button></div>`);
  for (const b of document.querySelectorAll("[data-f]")) b.onclick = () => transfer(b.dataset.f);
  bind({ back: () => (cur.inDiag ? diag() : intake()) });
}

function transfer(id) {
  const c = cur.c, f = D.firms.find(x => x.id === id), pay = Math.round(c.price * f.rate);
  if (c.deadline && id !== "alley") rep(c.faction, -1, `마감 ${c.deadline / 60}시간을 못 맞춤`);
  if (id === "official" && c.faction === "earth") rep("earth", -1, "자치령 정비소에 지구연합 장비를 맡김");
  if (id === "earthco" && c.faction === "auto") rep("auto", -1, "자치령 장비를 지구연합 업체에 맡김");
  if (id === "alley") {
    if (c.faction === "crime") rep("crime", 1, "말 안 해도 알아듣는 업체를 골라 줌");
    else S.later.push({ f: c.faction, d: -1, why: `${c.name}: 뒷골목에서 돌아온 장비에 출처 모를 프로그램이 깔려 있음` });
  }
  if (c.contraband && id === "alley") S.later.push(`${c.device.name}는 뒷골목을 거쳐 조용히 출항했습니다.`);
  finish("transfer", pay, c.lines.transfer, f.name);
}

// ---------- 진단·수리 ----------
function diag() {
  const keep = cur.inDiag;
  cur.inDiag = true;
  const c = cur.c, sel = cur.sel;
  const selName = sel ? c.device.parts.find(p => p.id === sel).name : null;
  render(`<h2>${esc(c.device.name)} 진단</h2>
    <p class="hint">부품을 눌러 고른 뒤 도구를 쓰세요. 도구마다 시간이 듭니다. 원인을 찾으면 그 부품에 맞는 방법으로 수리하세요. 증상이 나타난 부품과 원인 부품이 다를 수 있습니다.</p>
    <div class="grid2">
      <div><div class="fig" id="fig"></div>
        <div class="card" style="margin-top:14px"><h3>도구 <small>${selName ? esc(selName) + "에 사용" : "부품을 먼저 고르세요"}</small></h3>
          <div class="tools">${D.tools.map(t => `<button type="button" data-t="${t.id}" ${sel ? "" : "disabled"}>${esc(t.name)}<span>${t.time}분</span></button>`).join("")}</div></div>
      </div>
      <div><div class="card"><h3>수리 <small>${selName ? "대상: " + esc(selName) : "먼저 부품을 고르세요"}</small></h3>
          <div class="row"><select id="meth" aria-label="수리 방법">${D.methods.map(m => `<option value="${m.id}">${esc(m.name)} (${m.time}분, ${m.cost} cr)${m.note ? " · " + esc(m.note) : ""}</option>`).join("")}</select>
          <button id="doFix" type="button" ${sel ? "" : "disabled"}>수리하기</button></div></div>
        <div class="card" style="margin-top:14px"><h3>작업 기록</h3>
          <div class="say"><b>${esc(c.name)}</b>${esc(c.symptom)}</div>
          <ul class="log">${cur.log.slice().reverse().map(l => `<li class="${l.k}"><time>${l.at}</time>${esc(l.txt)}</li>`).join("") || `<li class="hint">아직 기록이 없습니다.</li>`}</ul></div>
        <div class="row"><button id="firm" class="ghost" type="button">업체로 넘기기</button><button id="report" class="danger" type="button">보안에 신고</button><button id="giveup" class="danger" type="button">못 고치고 돌려보내기</button></div>
      </div></div>`, keep);
  drawParts();
  for (const b of document.querySelectorAll("[data-t]")) b.onclick = () => useTool(b.dataset.t);
  bind({ doFix: () => repair($("#meth").value), firm: firms, report,
         giveup: () => { rep(c.faction, -1, "맡겼는데 못 고침"); finish("fail", 0, c.lines.refuse); } });
  if (cur.lastMethod) $("#meth").value = cur.lastMethod;
}

function drawParts() {
  const s = $("#fig"), c = cur.c;
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight, bw = Math.min(118, W / 5.4), bh = 48;
    const pos = p => [14 + p.at[0] * (W - 28 - bw) / 4, 18 + p.at[1] * (H - 36 - bh) / 2];
    const P = Object.fromEntries(c.device.parts.map(p => [p.id, pos(p)]));
    const wires = c.device.links.map(([a, b]) => {
      const [x1, y1] = P[a], [x2, y2] = P[b];
      return `<path class="wire" d="M${x1 + bw / 2} ${y1 + bh / 2} C${(x1 + x2) / 2 + bw / 2} ${y1 + bh / 2} ${(x1 + x2) / 2 + bw / 2} ${y2 + bh / 2} ${x2 + bw / 2} ${y2 + bh / 2}"/>`;
    }).join("");
    const fs = bw < 96 ? 13 : 15;
    const parts = c.device.parts.map(p => { const [x, y] = P[p.id];
      return `<g class="part ${cur.marks[p.id] || ""} ${cur.sel === p.id ? "sel" : ""}" data-p="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
        <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="9"/><text x="${x + bw / 2}" y="${y + bh / 2}" style="font-size:${fs}px">${esc(p.name)}</text></g>`; }).join("");
    s.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${wires}${parts}</svg>`;
    for (const g of s.querySelectorAll("[data-p]")) {
      const pick = () => { cur.sel = g.dataset.p; diag(); };
      g.onclick = pick;
      g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
    }
  };
  if (window.__partsRO) window.__partsRO.disconnect();
  window.__partsRO = new ResizeObserver(draw);
  window.__partsRO.observe(s);
}

function addLog(txt, k = "") { cur.log.push({ at: clock(), txt, k }); }

function useTool(tid) {
  const c = cur.c, t = tool(tid), p = c.device.parts.find(x => x.id === cur.sel);
  if (!p) return;
  spend(t.time);
  let txt = (c.fault.readings[p.id] || {})[tid] || t.normal;
  const warn = txt.startsWith("!");
  if (warn) txt = txt.slice(1).trim();
  const sus = c.fault.suspicious && c.fault.suspicious.part === p.id && c.fault.suspicious.tools.includes(tid);
  if (sus) cur.found = true;
  addLog(`${t.name} → ${p.name}: ${txt}${sus ? " (수상한 흔적)" : ""}`, sus ? "sus" : warn ? "warn" : "");
  cur.marks[p.id] = warn || cur.marks[p.id] === "warn" ? "warn" : "ok";
  if (!timeUp()) diag();
}

function repair(mid) {
  const c = cur.c, m = method(mid), p = c.device.parts.find(x => x.id === cur.sel);
  if (!p) return;
  cur.lastMethod = mid;
  spend(m.time); S.spent += m.cost;
  const r = c.fault.fixes[`${p.id}:${mid}`] || "wrong";
  if (r === "wrong") {
    addLog(`${m.name} → ${p.name}: 작업은 끝났지만 증상이 그대로다. (부품비 ${m.cost} cr)`, "warn");
    if (!timeUp()) diag();
    return;
  }
  addLog(`${m.name} → ${p.name}: 시험 가동. 증상이 사라졌다.`, "good");
  cur.method = mid;
  deliverRepair(r);
}

function deliverRepair(r) {
  const c = cur.c;
  let pay = c.price, line = c.lines[r] || c.lines.full;
  const late = c.deadline && S.t - cur.arrived > c.deadline;
  if (late) { pay = Math.round(pay / 2); line = c.lines.late || line; rep(c.faction, -1, "마감을 넘김"); }
  else rep(c.faction, 1, r === "full" ? "제대로 고쳐 줌" : "일단 고쳐 줌");
  if (c.tip && !late) { pay += c.tip; }
  if (cur.method === "chip" && c.faction === "earth") rep("earth", -1, "지구연합 공문 위반: 자치령 인증 칩 사용");
  if (r === "temp") S.later.push({ f: c.faction, d: -1, why: `${c.name}: 같은 증상이 다시 나타나 화난 채로 찾아옴 (임시 수리)` });
  if (c.contraband) S.later.push({ f: "station", d: -1, why: `보안과가 출항 드론에서 밀수품을 찾음. 수리 기록에 이 카운터 이름이 있음` });
  const id = c.fault.cause;
  if (r === "full") S.notebook[id] = "full"; else if (!S.notebook[id]) S.notebook[id] = "temp";
  finish(r === "full" ? "fixed" : "temp", pay, line);
}

// ---------- 인도 ----------
const OUT = { fixed: "수리 완료", temp: "수리 완료", transfer: "업체 이관", refuse: "거절", report: "보안 신고", fail: "못 고침", timeout: "시간 초과" };

function finish(outcome, pay, line, extra) {
  const c = cur.c;
  cur.done = true; cur.inDiag = false;
  S.income += pay;
  S.results.push({ name: c.name, device: c.device.name, outcome, pay, extra, real: c.faction, claim: c.claim });
  hud();
  if (outcome === "timeout") return;
  const tipNote = c.tip && (outcome === "fixed" || outcome === "temp") && pay > c.price ? ` (수고비 ${c.tip} cr 포함)` : "";
  render(`<h2>${esc(OUT[outcome])}${extra ? " · " + esc(extra) : ""}</h2>
    ${line ? `<div class="say"><b>${esc(c.name)}</b>${esc(line)}</div>` : ""}
    <div class="card"><p>받은 돈: <b>${pay} cr</b>${esc(tipNote)}</p>
    ${cur.changes.length ? `<p>${chg(cur.changes)}</p>` : `<p class="hint">평판 변화 없음.</p>`}</div>
    <div class="row"><button id="go" type="button">${S.i + 1 >= D.customers.length || S.t >= DAY ? "퇴근하기" : "다음 손님"}</button></div>`);
  bind({ go: next });
}

// ---------- 퇴근 ----------
function evening() {
  if (S.over) return;
  S.over = true;
  cur = null;
  // 남은 손님은 돌려보냄
  const sent = [];
  for (let k = S.i + 1; k < D.customers.length; k++) { const c = D.customers[k]; S.rep[c.faction] = Math.max(-5, S.rep[c.faction] - 1); sent.push(c); }
  const later = S.later.filter(x => typeof x === "object");
  for (const x of later) S.rep[x.f] = Math.max(-5, Math.min(5, S.rep[x.f] + x.d));
  const notes = S.later.filter(x => typeof x === "string");
  hud();
  $("#left").textContent = 0;
  const net = S.income - S.spent;
  render(`<h2>퇴근. 오늘 순수입 ${net} cr</h2>
    <div class="grid2"><div class="card"><h3>오늘 처리한 일</h3>
      <table class="stack"><thead><tr><th>손님</th><th>밝힌 소속</th><th>처리</th><th>받은 돈</th></tr></thead><tbody>
      ${S.results.map(r => `<tr><td>${esc(r.name)}<br><small>${esc(r.device)}</small></td><td>${esc(r.claim)}${r.real === "crime" ? `<br><small>실제: ${esc(FN(r.real))}</small>` : ""}</td><td>${esc(OUT[r.outcome])}${r.extra ? "<br><small>" + esc(r.extra) + "</small>" : ""}</td><td class="n">${r.pay} cr</td></tr>`).join("")}
      ${sent.map(c => `<tr><td>${esc(c.name)}<br><small>${esc(c.device.name)}</small></td><td>${esc(c.claim)}</td><td>못 만나고 돌려보냄 <small>(${esc(FN(c.faction))} −1)</small></td><td class="n">0 cr</td></tr>`).join("")}
      </tbody></table>
      <p>수입 ${S.income} cr − 부품비 ${S.spent} cr = <b>${net} cr</b></p></div>
      <div class="card"><h3>세력별 평판 <small>−5 ~ +5</small></h3><div class="reps">
      ${Object.keys(D.factions).map(k => { const v = S.rep[k], w = Math.abs(v) * 10;
        return `<div class="rep"><span>${esc(FN(k))}</span><span class="bar"><i style="${v >= 0 ? `left:50%;width:${w}%;background:var(--mint)` : `right:50%;width:${w}%;background:var(--warn)`}"></i></span><b>${v > 0 ? "+" : ""}${v}</b></div>`; }).join("")}
      </div></div></div>
    <div class="grid2" style="margin-top:20px"><div class="card"><h3>며칠 안에 일어날 일 <small>미리 보기, 평판에 반영됨</small></h3>
      ${later.length || notes.length ? `<ul class="news">${notes.map(n => `<li>${esc(n)}</li>`).join("")}${later.map(x => `<li>${esc(x.why)} <span class="chg down">${esc(FN(x.f))} ${x.d}</span></li>`).join("")}</ul>` : `<p class="hint">조용한 하루였습니다.</p>`}</div>
      <div class="card"><h3>정비 수첩</h3>${Object.keys(S.notebook).length ? `<ul class="news">${Object.entries(S.notebook).map(([id, v]) => `<li><b>${esc(cause(id).name)}</b>${v === "temp" ? " <small>(임시 수리만 함, 원인은 아직 불확실)</small>" : ""}<br><small>${esc(cause(id).signs)}</small></li>`).join("")}</ul>` : `<p class="hint">오늘 밝혀낸 고장 원인이 없습니다.</p>`}</div></div>
    <div class="row"><button id="again" type="button">처음부터 다시 하기</button></div>
    <p class="hint">시험판은 여기까지입니다. 다음 근무일, 단골 사연, 공구 구입은 다음 버전에서 이어집니다.</p>`);
  bind({ again: newGame });
}

// ---------- 기술 편람 ----------
function manual() {
  $("#manualBody").innerHTML = `<h2>기술 편람</h2><p class="hint">우주 장비의 흔한 고장 원인. 모두 실제 우주 환경에서 일어나는 현상입니다.</p>
    ${D.causes.map(c => `<div class="cause"><h3>${esc(c.name)}${S && S.notebook[c.id] === "full" ? " <small>· 정비 수첩에 기록됨</small>" : ""}</h3>
      <p><span class="k">현상</span>${esc(c.fact)}</p><p><span class="k">증상</span>${esc(c.signs)}</p><p><span class="k">수리</span>${esc(c.fix)}</p></div>`).join("")}`;
  $("#manual").showModal();
}
$("#manualBtn").onclick = manual;

newGame();
}
