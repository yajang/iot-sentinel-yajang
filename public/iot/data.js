// ===== data.js : 가상 IoT 기기와 통신 데이터를 만드는 파일 =====
// 기기를 추가/수정하고 싶으면 아래 DEVICE_TEMPLATES 를 고치면 됩니다.

const DEVICE_TEMPLATES = [
  {
    id: "bulb", name: "스마트 전구", icon: "💡",
    avgCount: 12,                       // 평소 1분당 평균 통신 횟수
    servers: ["light.homecloud.kr"],    // 평소 접속하는(등록된) 서버
    activeHours: [6, 24],               // 평소 통신하는 시간대 (6시 ~ 24시)
  },
  {
    id: "cctv", name: "CCTV", icon: "📹",
    avgCount: 120,
    servers: ["stream.safecam.kr", "backup.safecam.kr"],
    activeHours: [0, 24],               // 24시간 작동
  },
  {
    id: "robot", name: "로봇청소기", icon: "🤖",
    avgCount: 25,
    servers: ["api.cleanbot.kr"],
    activeHours: [9, 18],
  },
  {
    id: "lock", name: "스마트 도어락", icon: "🔐",
    avgCount: 6,
    servers: ["auth.doorsafe.kr"],
    activeHours: [0, 24],
  },
  {
    id: "fridge", name: "스마트 냉장고", icon: "🧊",
    avgCount: 18,
    servers: ["iot.coolfridge.kr", "update.coolfridge.kr"],
    activeHours: [0, 24],
  },
];

// 평소 범위 안에서 약간씩 흔들리는 정상 통신 횟수 (평균의 ±20%)
function normalCount(avg) {
  const variation = avg * 0.2;
  return Math.max(0, Math.round(avg + (Math.random() * 2 - 1) * variation));
}

// 처음 상태의 기기 목록을 만든다
function createDevices(simHour) {
  return DEVICE_TEMPLATES.map(function (t) {
    const history = [];
    for (let i = 0; i < 20; i++) history.push(normalCount(t.avgCount));
    return {
      id: t.id, name: t.name, icon: t.icon,
      avgCount: t.avgCount,
      allowedServers: t.servers.slice(),
      activeHours: t.activeHours.slice(),
      currentCount: history[history.length - 1],
      currentServer: t.servers[0],
      lastActiveHour: simHour,
      history: history,              // 최근 20회 통신량 기록 (그래프용)
      status: "정상",
      findings: [],
    };
  });
}

// 정상 상황: 평소 패턴대로 데이터 생성
function generateNormalTick(device, simHour) {
  device.currentCount = normalCount(device.avgCount);
  device.currentServer = device.allowedServers[Math.floor(Math.random() * device.allowedServers.length)];
  // 활동 시간 밖이면 통신하지 않는다고 가정 (정상)
  if (!isInActiveHours(device, simHour)) device.currentCount = 0;
  device.lastActiveHour = simHour;
}

// 이상 상황 시나리오: 어떤 기기에 어떤 이상을 일으킬지 정의
const ATTACK_SCENARIOS = {
  cctv:   { countMultiplier: 6,  server: "185.220.xx.xx (미등록 해외 서버)" },
  bulb:   { countMultiplier: 3.5 },
  robot:  { countMultiplier: 1.2, offHour: 3 },   // 새벽 3시 통신
  lock:   { countMultiplier: 1,  server: "unknown-relay.net (미등록 서버)" },
  // fridge 는 정상 유지 (비교용)
};

function generateAttackTick(device, simHour) {
  const s = ATTACK_SCENARIOS[device.id];
  if (!s) { generateNormalTick(device, simHour); return; }
  device.currentCount = Math.round(normalCount(device.avgCount) * s.countMultiplier);
  device.currentServer = s.server || device.allowedServers[0];
  device.lastActiveHour = s.offHour !== undefined ? s.offHour : simHour;
}

function isInActiveHours(device, hour) {
  return hour >= device.activeHours[0] && hour < device.activeHours[1];
}
