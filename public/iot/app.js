// ===== app.js : 전체 흐름을 관리하고 화면을 그리는 파일 =====
// 흐름: 데이터 생성(data.js) → 탐지(detector.js) → 설명(explainer.js) → 화면 표시

let simHour = 14;            // 시뮬레이션 시각 (시)
let simMinute = 0;
let mode = "정상";            // "정상" 또는 "이상"
let rules = Object.assign({}, DEFAULT_RULES);
let devices = createDevices(simHour);
let logs = [];               // 이상행동 탐지 기록
let timer = null;

function $(id) { return document.getElementById(id); }
function levelClass(s) { return s === "위험" ? "danger" : s === "주의" ? "warn" : "ok"; }
function timeText() { return String(simHour).padStart(2, "0") + ":" + String(simMinute).padStart(2, "0"); }

// 한 번의 시뮬레이션 단계: 데이터 생성 → 분석 → 기록 → 화면
function tick() {
  simMinute += 10;
  if (simMinute >= 60) { simMinute = 0; simHour = (simHour + 1) % 24; }
  devices.forEach(function (d) {
    if (mode === "이상") generateAttackTick(d, simHour); else generateNormalTick(d, simHour);
    d.history.push(d.currentCount);
    if (d.history.length > 20) d.history.shift();
  });
  runAnalysis(true);
}

function runAnalysis(addToLog) {
  analyzeAll(devices, rules);
  if (addToLog) {
    devices.forEach(function (d) {
      d.findings.forEach(function (f) {
        logs.unshift({ time: timeText(), device: d.name, type: f.type, level: f.level, reason: f.reason });
      });
    });
    logs = logs.slice(0, 50);
  }
  render();
}

function render() {
  $("simTime").textContent = timeText();
  $("modeLabel").textContent = "현재 모드: " + mode + " 상황";
  const count = { "정상": 0, "주의": 0, "위험": 0 };
  devices.forEach(function (d) { count[d.status]++; });
  $("sTotal").textContent = devices.length;
  $("sOk").textContent = count["정상"];
  $("sWarn").textContent = count["주의"];
  $("sDanger").textContent = count["위험"];

  // 기기 카드
  $("cards").innerHTML = devices.map(function (d) {
    const c = levelClass(d.status);
    return '<div class="card ' + c + '">' +
      "<h3><span>" + d.icon + " " + d.name + '</span><span class="badge ' + c + '">' + d.status + "</span></h3>" +
      "<p>현재 통신: <b>" + d.currentCount + "회</b></p>" +
      "<p>평소 평균: <b>" + d.avgCount + "회</b></p>" +
      "<p>접속 서버: <b>" + d.currentServer + "</b></p>" +
      "<p>탐지 건수: <b>" + d.findings.length + "건</b></p></div>";
  }).join("");

  // 탐지 결과 상세
  let html = "";
  devices.forEach(function (d) {
    d.findings.forEach(function (f) {
      const ex = ACTIVE_EXPLAINER.explain(d, f);
      html += '<div class="result ' + levelClass(f.level) + '">' +
        '<div class="tag">[' + f.level + "] " + d.icon + " " + d.name + " · " + f.type + "</div>" +
        "<div>" + ex.summary + "</div>" +
        "<div><b>판단 이유:</b> " + f.reason + "</div>" +
        "<div><b>권장 대응:</b> " + ex.recommendation + "</div>" +
        '<div class="src">설명 방식: ' + ex.source + "</div></div>";
    });
  });
  $("results").innerHTML = html || '<p class="empty">✅ 현재 의심스러운 행동이 탐지되지 않았습니다.</p>';

  // 기록 표
  $("logBody").innerHTML = logs.length ? logs.map(function (l) {
    const c = l.level === "위험" ? "lv-danger" : "lv-warn";
    return "<tr><td>" + l.time + "</td><td>" + l.device + "</td><td>" + l.type +
      '</td><td class="' + c + '">' + l.level + "</td><td>" + l.reason + "</td></tr>";
  }).join("") : '<tr><td colspan="5" style="color:#7c8bb3">탐지 기록이 없습니다.</td></tr>';

  drawBarChart($("barChart"), devices);
  drawLineChart($("lineChart"), devices, $("legend"));
}

function fillRuleInputs() {
  $("rWarn").value = rules.spikeWarn;
  $("rDanger").value = rules.spikeDanger;
  $("rServer").checked = rules.checkServer;
  $("rTime").checked = rules.checkTime;
}

function startTimer() {
  if (timer) clearInterval(timer);
  timer = setInterval(tick, 3000);   // 3초마다 새 데이터 생성
}

// ----- 버튼 연결 -----
$("btnNormal").onclick = function () { mode = "정상"; tick(); startTimer(); };
$("btnAttack").onclick = function () { mode = "이상"; tick(); startTimer(); };
$("btnReset").onclick = function () {
  mode = "정상"; simHour = 14; simMinute = 0; logs = [];
  rules = Object.assign({}, DEFAULT_RULES);
  devices = createDevices(simHour);
  fillRuleInputs(); runAnalysis(false); startTimer();
};
$("btnApply").onclick = function () {
  const w = parseFloat($("rWarn").value), dg = parseFloat($("rDanger").value);
  if (isNaN(w) || isNaN(dg) || w < 1 || dg < 1) { alert("배수는 1 이상의 숫자로 입력해 주세요."); return; }
  if (dg < w) { alert("'위험' 기준은 '주의' 기준보다 크거나 같아야 합니다."); return; }
  rules.spikeWarn = w; rules.spikeDanger = dg;
  rules.checkServer = $("rServer").checked; rules.checkTime = $("rTime").checked;
  runAnalysis(false);
};
window.addEventListener("resize", function () {
  drawBarChart($("barChart"), devices);
  drawLineChart($("lineChart"), devices, $("legend"));
});

// ----- 시작 -----
fillRuleInputs();
runAnalysis(false);
startTimer();
