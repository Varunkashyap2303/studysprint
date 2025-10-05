import { useRive, Layout, Fit, Alignment } from "@rive-app/react-canvas";

export default function Seedling() {
  const { RiveComponent } = useRive({
    src: "/mascot/studysprint-tree.riv",
    artboard: "MacBook Air - 1",
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  return (
    <div
      style={{
        width: 220,
        height: 160,
        background: "transparent",
      }}
    >
      <RiveComponent style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
