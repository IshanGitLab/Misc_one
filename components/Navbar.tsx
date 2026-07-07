"use client";

import Image from "next/image";

const FLOORS = [
  { value: "floor1", label: "Floor 1" },
  { value: "floor2", label: "Floor 2" },
  { value: "floor3", label: "Floor 3" },
];

type Props = {
  floor: string;
  onFloorChange: (floor: string) => void;
};

export default function Navbar({ floor, onFloorChange }: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-3">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Prime Storage"
            width={40}
            height={40}
            className="rounded-md"
            priority
          />
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-wide">Prime Storage</p>
            <p className="text-xs text-muted">NY42 · Storage Viewer</p>
          </div>
        </div>

        <nav
          aria-label="Select floor"
          className="flex items-center gap-1 rounded-full border border-border bg-surface-raised p-1"
        >
          {FLOORS.map((f) => {
            const isActive = f.value === floor;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => onFloorChange(f.value)}
                aria-pressed={isActive}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive
                    ? "bg-accent text-[#0a0f1c]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}