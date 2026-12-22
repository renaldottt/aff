import { Suspense } from "react";
import GenerateClient from "./GenerateClient";

export default function GeneratePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <GenerateClient />
    </Suspense>
  );
}
