"use client";

import { useEffect, useRef, useState } from "react";

type UnitLock = {
  unitNumber: string;
  lockSerialNumber: string;
  status?: string;
  firmware?: string;
  battery?: string;
};

const LABEL_COLOR = "#1e2a44"; // navy, readable on the light blueprint sheet
const LABEL_HOVER_COLOR = "#5c8a1e"; // brand green
const LABEL_SELECTED_COLOR = "#b45309"; // amber, marks the active selection

const FLOOR_LABELS: Record<string, string> = {
  floor1: "Floor 1",
  floor2: "Floor 2",
  floor3: "Floor 3",
};

function statusStyles(status?: string) {
  const normalized = (status ?? "").toLowerCase();

  if (normalized.includes("lock") || normalized.includes("online")) {
    return { dot: "bg-success", text: "text-success", label: status ?? "Unknown" };
  }
  if (
    normalized.includes("offline") ||
    normalized.includes("error") ||
    normalized.includes("fault")
  ) {
    return { dot: "bg-danger", text: "text-danger", label: status ?? "Unknown" };
  }
  if (normalized) {
    return { dot: "bg-warning", text: "text-warning", label: status };
  }
  return { dot: "bg-muted", text: "text-muted", label: "N/A" };
}

export default function FloorPlan({ floor }: { floor: string }) {
  const svgHostRef = useRef<HTMLDivElement>(null);
  const labelElementsRef = useRef<Map<string, SVGTextElement>>(new Map());
  const [selectedUnit, setSelectedUnit] = useState<UnitLock | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSvg() {
      setLoading(true);
      setSelectedUnit(null);
      labelElementsRef.current.clear();

      const svgResponse = await fetch(`/floorplans/NY42/${floor}.svg`);
      const svgText = await svgResponse.text();

      const lockResponse = await fetch(`/data/NY42/${floor}-locks.json`);
      const lockData: UnitLock[] = await lockResponse.json();

      if (!svgHostRef.current) return;

      svgHostRef.current.innerHTML = svgText;

      const svg = svgHostRef.current.querySelector("svg");
      if (!svg) return;

      svg.style.width = "100%";
      svg.style.height = "100%";
      svg.style.display = "block";

      const textElements = svg.querySelectorAll("text");

      textElements.forEach((element) => {
        const label = element.textContent?.trim() || "";
        const isUnitLabel = /^[A-Z]?\d{3,4}$/.test(label);
        if (!isUnitLabel) return;

        const textShape = element as SVGTextElement;
        labelElementsRef.current.set(label, textShape);

        textShape.style.cursor = "pointer";
        textShape.style.fill = LABEL_COLOR;
        textShape.style.fontWeight = "bold";
        textShape.style.transition = "fill 120ms ease";

        textShape.addEventListener("click", () => {
          labelElementsRef.current.forEach((el) => {
            el.style.fill = LABEL_COLOR;
          });
          textShape.style.fill = LABEL_SELECTED_COLOR;

          const foundLock = lockData.find((item) => item.unitNumber === label);
          setSelectedUnit(
            foundLock || {
              unitNumber: label,
              lockSerialNumber: "No lock mapped",
            }
          );
        });

        textShape.addEventListener("mouseenter", () => {
          if (textShape.style.fill !== LABEL_SELECTED_COLOR) {
            textShape.style.fill = LABEL_HOVER_COLOR;
          }
        });

        textShape.addEventListener("mouseleave", () => {
          if (textShape.style.fill !== LABEL_SELECTED_COLOR) {
            textShape.style.fill = LABEL_COLOR;
          }
        });
      });

      setLoading(false);
    }

    loadSvg();
  }, [floor]);

  const status = statusStyles(selectedUnit?.status);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      {/* Blueprint panel */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            {FLOOR_LABELS[floor] ?? floor} · Blueprint
          </p>
          <p className="text-xs text-muted">Click a unit label to inspect its lock</p>
        </div>

        <div className="relative h-[75vh] bg-white">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
              Loading floor plan…
            </div>
          )}
          <div ref={svgHostRef} className="h-full w-full overflow-auto p-4" />
        </div>
      </div>

      {/* Unit detail / access-terminal panel */}
      <aside className="h-fit rounded-2xl border border-border bg-surface p-6 shadow-xl lg:sticky lg:top-24">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">
          Selected Unit
        </p>

        {selectedUnit ? (
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-4xl font-bold tracking-tight text-foreground">
                {selectedUnit.unitNumber}
              </h2>
              <span className={`flex items-center gap-2 text-xs font-medium ${status.text}`}>
                <span className={`h-2 w-2 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>

            <hr className="my-4 border-border" />

            <dl className="space-y-4">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">
                  Lock Serial Number
                </dt>
                <dd className="mt-1 rounded-lg border border-border bg-surface-raised px-3 py-2 font-mono text-sm">
                  {selectedUnit.lockSerialNumber}
                </dd>
              </div>

              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Firmware</dt>
                <dd className="mt-1 rounded-lg border border-border bg-surface-raised px-3 py-2 font-mono text-sm">
                  {selectedUnit.firmware ?? "N/A"}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted">
              ?
            </div>
            <p className="max-w-[220px] text-sm text-muted">
              Click a unit label on the floor plan to view its lock details.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}