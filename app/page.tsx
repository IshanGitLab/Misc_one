"use client";

import { useState } from "react";
import FloorPlan from "../components/FloorPlan";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Home() {
  const [floor, setFloor] = useState("floor1");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar floor={floor} onFloorChange={setFloor} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <FloorPlan floor={floor} />
      </main>

      <Footer />
    </div>
  );
}