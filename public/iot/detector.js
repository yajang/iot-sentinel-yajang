// ===== detector.js : 규칙 기반 이상행동 탐지 =====
// 각 규칙은 기기의 "평소 행동"과 "현재 행동"을 비교합니다.

const DEFAULT_RULES = {
  spikeWarn: 2.0,      // 평소의 2배 이상이면 '주의'
  spikeDanger: 4.0,    // 평소의 4배 이상이면 '위험'
  checkServer: true,   // 미등록 서버 접속 탐지
  checkTime: true,     // 평소와 다른 시간대 통신 탐지
};

// 기기 하나를 분석해서 발견된 이상행동 목록(findings)을 돌려준다
function detectDevice(device, rules) {
  const findings = [];

  // 규칙 1: 통신 횟수 급증
  const ratio = device.avgCount > 0 ? device.currentCount / device.avgCount : 0;
  if (ratio >= rules.spikeDanger || ratio >= rules.spikeWarn) {
    const level = ratio >= rules.spikeDanger ? "위험" : "주의";
    findings.push({
      type: "통신량 급증",
      level: level,
      reason: "현재 통신 " + device.currentCount + "회로 평소 평균(" + device.avgCount +
        "회)의 " + ratio.toFixed(1) + "배입니다. (" + level + " 기준: " +
        (level === "위험" ? rules.spikeDanger : rules.spikeWarn) + "배 이상)",
    });
  }

  // 규칙 2: 등록되지 않은 서버 접속
  if (rules.checkServer && device.allowedServers.indexOf(device.currentServer) === -1) {
    findings.push({
      type: "미등록 서버 접속",
      level: "위험",
      reason: "'" + device.currentServer + "'에 접속했습니다. 등록된 서버: " + device.allowedServers.join(", "),
    });
  }

  // 규칙 3: 평소와 다른 시간대 통신
  if (rules.checkTime && device.currentCount > 0 && !isInActiveHours(device, device.lastActiveHour)) {
    findings.push({
      type: "비정상 시간대 통신",
      level: "주의",
      reason: device.lastActiveHour + "시에 통신이 발생했습니다. 평소 활동 시간: " +
        device.activeHours[0] + "시 ~ " + device.activeHours[1] + "시",
    });
  }

  return findings;
}

// 발견된 이상행동 중 가장 높은 단계를 기기 상태로 정한다
function decideStatus(findings) {
  if (findings.some(function (f) { return f.level === "위험"; })) return "위험";
  if (findings.length > 0) return "주의";
  return "정상";
}

// 모든 기기를 분석
function analyzeAll(devices, rules) {
  devices.forEach(function (d) {
    d.findings = detectDevice(d, rules);
    d.status = decideStatus(d.findings);
  });
}
