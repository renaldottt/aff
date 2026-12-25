import { Suspense } from "react";
import SafelinkClient from "./SafelinkClient";

export default function SafelinkPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fff6df]" />}>
      <SafelinkClient />
    </Suspense>
  );
}
