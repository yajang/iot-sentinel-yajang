// ===== charts.js : 외부 라이브러리 없이 canvas 로 그래프 그리기 =====
const STATUS_COLOR = { "정상": "#22c55e", "주의": "#facc15", "위험": "#ef4444" };
const LINE_COLORS = ["#60a5fa", "#f472b6", "#34d399", "#fbbf24", "#a78bfa"];

function prepareCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight || 260;
  canvas.width = w * ratio; canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = "11px sans-serif";
  return { ctx: ctx, w: w, h: h };
}

// 막대 그래프: 현재 통신량(상태 색) vs 평소 평균(회색)
function drawBarChart(canvas, devices) {
  const c = prepareCanvas(canvas), ctx = c.ctx;
  const pad = 30, bottom = c.h - 30;
  const max = Math.max.apply(null, devices.map(function (d) { return Math.max(d.currentCount, d.avgCount); })) * 1.15 || 1;
  const slot = (c.w - pad) / devices.length;
  const bw = Math.min(26, slot / 3);
  ctx.strokeStyle = "#1f2b4d"; ctx.beginPath(); ctx.moveTo(pad, bottom); ctx.lineTo(c.w, bottom); ctx.stroke();
  devices.forEach(function (d, i) {
    const x = pad + slot * i + slot / 2;
    const hAvg = (d.avgCount / max) * (bottom - 10);
    const hCur = (d.currentCount / max) * (bottom - 10);
    ctx.fillStyle = "#475569"; ctx.fillRect(x - bw - 2, bottom - hAvg, bw, hAvg);
    ctx.fillStyle = STATUS_COLOR[d.status]; ctx.fillRect(x + 2, bottom - hCur, bw, hCur);
    ctx.fillStyle = "#dbe4ff"; ctx.textAlign = "center";
    ctx.fillText(d.currentCount, x + 2 + bw / 2, bottom - hCur - 4);
    ctx.fillStyle = "#7c8bb3"; ctx.fillText(d.name, x, bottom + 16);
  });
  ctx.textAlign = "left"; ctx.fillStyle = "#475569"; ctx.fillRect(pad, 4, 10, 10);
  ctx.fillStyle = "#7c8bb3"; ctx.fillText("평소 평균", pad + 14, 13);
  ctx.fillStyle = "#22c55e"; ctx.fillRect(pad + 80, 4, 10, 10);
  ctx.fillStyle = "#7c8bb3"; ctx.fillText("현재 (상태 색)", pad + 94, 13);
}

// 꺾은선 그래프: 각 기기의 최근 20회 통신량
function drawLineChart(canvas, devices, legendEl) {
  const c = prepareCanvas(canvas), ctx = c.ctx;
  const pad = 34, bottom = c.h - 20;
  let max = 1;
  devices.forEach(function (d) { d.history.forEach(function (v) { if (v > max) max = v; }); });
  max *= 1.1;
  ctx.strokeStyle = "#1f2b4d"; ctx.fillStyle = "#7c8bb3";
  for (let g = 0; g <= 4; g++) {
    const y = bottom - (bottom - 10) * g / 4;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(c.w, y); ctx.stroke();
    ctx.fillText(Math.round(max * g / 4), 2, y + 4);
  }
  devices.forEach(function (d, i) {
    const n = d.history.length;
    ctx.strokeStyle = LINE_COLORS[i % LINE_COLORS.length]; ctx.lineWidth = 2; ctx.beginPath();
    d.history.forEach(function (v, j) {
      const x = pad + (c.w - pad) * j / (n - 1);
      const y = bottom - (v / max) * (bottom - 10);
      if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke(); ctx.lineWidth = 1;
  });
  ctx.fillStyle = "#7c8bb3"; ctx.fillText("← 과거", pad, c.h - 4);
  ctx.textAlign = "right"; ctx.fillText("현재 →", c.w, c.h - 4); ctx.textAlign = "left";
  legendEl.innerHTML = devices.map(function (d, i) {
    return '<span><i style="background:' + LINE_COLORS[i % LINE_COLORS.length] + '"></i>' + d.name + "</span>";
  }).join("");
}
