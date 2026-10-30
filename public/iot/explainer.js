// ===== explainer.js : 탐지 결과 설명 + 권장 대응 =====
// 지금은 "미리 작성한 설명 템플릿"을 사용합니다. (AI 아님)
// 나중에 생성형 AI를 붙이려면 아래 aiExplainer 를 구현하고 ACTIVE_EXPLAINER 를 바꾸면 됩니다.

const RECOMMENDATIONS = {
  "통신량 급증": "기기의 네트워크 연결을 잠시 끊고, 펌웨어를 최신 버전으로 업데이트하세요. 악성코드 감염(봇넷) 가능성을 점검하세요.",
  "미등록 서버 접속": "공유기 방화벽에서 해당 서버 주소를 차단하고, 기기 비밀번호를 변경하세요. 제조사 공식 서버인지 확인하세요.",
  "비정상 시간대 통신": "해당 시간에 예약 작업이 있었는지 확인하고, 없었다면 기기 접근 기록과 앱 로그인 기록을 확인하세요.",
};

const templateExplainer = {
  name: "규칙 기반 설명 (템플릿)",
  explain: function (device, finding) {
    return {
      summary: device.name + "에서 '" + finding.type + "' 의심 행동이 탐지되었습니다.",
      recommendation: RECOMMENDATIONS[finding.type] || "기기 상태를 점검하세요.",
      source: this.name,
    };
  },
};

// [향후 확장용] 실제 AI 모델이 연결되지 않았으므로 사용하지 않습니다.
const aiExplainer = {
  name: "AI 분석 (미연결)",
  explain: function (device, finding) {
    // 예시: fetch("/api/explain", { method: "POST", body: JSON.stringify({ device, finding }) })
    throw new Error("AI 모델이 연결되지 않았습니다.");
  },
};

const ACTIVE_EXPLAINER = templateExplainer;
