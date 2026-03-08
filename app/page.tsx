"use client";

import dynamic from "next/dynamic";

const AquariumScene = dynamic(
  () => import("@/components/features/AquariumScene"),
  { ssr: false }
);

export default function Home() {
  return (
    <main style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <AquariumScene />
    </main>
  );
}
