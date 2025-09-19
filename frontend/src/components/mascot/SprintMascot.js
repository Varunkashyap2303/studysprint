import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

export default function Seedling() {
  const { RiveComponent } = useRive({
    src: "/mascot/studysprint-tree.riv",
    artboard: "MacBook Air - 1", // 你的 Artboard 名稱
    stateMachines: "State Machine 1", // 你的 State Machine 名稱
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain, // 依容器縮放
      alignment: Alignment.Center,
    }),
  });

  return (
    <div
      style={{
        width: 220,
        height: 160, // 想要顯示的尺寸
        background: "transparent", // 容器透明（保險）
      }}
    >
      <RiveComponent style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
