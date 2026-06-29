"use client";

import { useState } from "react";
import FloorPlan from "../components/FloorPlan";

export default function Home() {
  const [floor, setFloor] = useState("floor1");

  return (
    <main style={{ padding: 24 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>NY42 Storage Viewer</h1>

        <select
          value={floor}
          onChange={(e) => setFloor(e.target.value)}
          style={{ padding: 10, fontSize: 16 }}
        >
          <option value="floor1">Floor 1</option>
          <option value="floor2">Floor 2</option>
          <option value="floor3">Floor 3</option>
        </select>
      </div>

      <FloorPlan floor={floor} />
    </main>
  );
}