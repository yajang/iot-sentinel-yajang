import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IoT 이상행동 탐지 관제 시스템" },
      { name: "description", content: "가상 IoT 기기의 통신 패턴을 분석해 이상행동을 탐지하는 보안 시뮬레이션" },
      { property: "og:title", content: "IoT 이상행동 탐지 관제 시스템" },
      { property: "og:description", content: "규칙 기반 IoT 이상행동 탐지 시뮬레이션 대시보드" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

// The dashboard is plain HTML/CSS/JS in public/iot so it can be copied to Replit as-is.
function Index() {
  return (
    <iframe
      src="/iot/index.html"
      title="IoT 이상행동 탐지 관제 시스템"
      className="block h-screen w-full border-0"
    />
  );
}
