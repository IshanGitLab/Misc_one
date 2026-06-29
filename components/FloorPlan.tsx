"use client";

import { useEffect, useRef, useState } from "react";

type UnitLock = {
  unitNumber: string;
  lockSerialNumber: string;
  status?: string;
  firmware?: string;
  battery?: string;
};

export default function FloorPlan({ floor }: { floor: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [selectedUnit, setSelectedUnit] = useState<UnitLock | null>(null);

  useEffect(() => {
    async function loadSvg() {
      // Clear previously selected unit
      setSelectedUnit(null);

      // Load selected floor SVG
      const svgResponse = await fetch(`/floorplans/NY42/${floor}.svg`);
      const svgText = await svgResponse.text();

      // Load matching lock JSON
      const lockResponse = await fetch(`/data/NY42/${floor}-locks.json`);
      const lockData: UnitLock[] = await lockResponse.json();

      if (!ref.current) return;

      ref.current.innerHTML = svgText;

      const svg = ref.current.querySelector("svg");
      if (!svg) return;

      svg.style.width = "100%";
      svg.style.height = "80vh";

      const textElements = svg.querySelectorAll("text");

      textElements.forEach((element) => {
        const label = element.textContent?.trim() || "";

        const isUnitLabel = /^[A-Z]?\d{3,4}$/.test(label);

        if (!isUnitLabel) return;

        const textShape = element as SVGTextElement;

        textShape.style.cursor = "pointer";
        textShape.style.fill = "#2563eb";
        textShape.style.fontWeight = "bold";

        textShape.addEventListener("click", () => {
          const foundLock = lockData.find(
            (item) => item.unitNumber === label
          );

          setSelectedUnit(
            foundLock || {
              unitNumber: label,
              lockSerialNumber: "No lock mapped",
            }
          );
        });

        textShape.addEventListener("mouseenter", () => {
          textShape.style.fill = "#dc2626";
        });

        textShape.addEventListener("mouseleave", () => {
          textShape.style.fill = "#2563eb";
        });
      });
    }

    loadSvg();
  }, [floor]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: 20,
      }}
    >
      <div
        ref={ref}
        style={{
          border: "1px solid #ddd",
          overflow: "auto",
          height: "80vh",
        }}
      />

      <div
        style={{
          border: "1px solid #ddd",
          padding: 20,
          borderRadius: 8,
        }}
      >
        <h2>Selected Unit</h2>

        {selectedUnit ? (
          <>
            <h1>{selectedUnit.unitNumber}</h1>

            <hr />

            <p>
              <b>Lock Serial Number</b>
              <br />
              {selectedUnit.lockSerialNumber}
            </p>

            <p>
              <b>Status</b>
              <br />
              {selectedUnit.status ?? "N/A"}
            </p>

            <p>
              <b>Firmware</b>
              <br />
              {selectedUnit.firmware ?? "N/A"}
            </p>

            {/* <p>
              <b>Battery</b>
              <br />
              {selectedUnit.battery ?? "N/A"}
            </p> */}
          </>
        ) : (
          <p>Click a unit label.</p>
        )}
      </div>
    </div>
  );
}