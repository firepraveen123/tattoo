"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface SelectOption {
  value: string;
  label: string;
}

interface StudioSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
}

export function StudioSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  ariaLabel,
}: StudioSelectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
  }>({ top: 0, left: 0, width: 220 });

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function updatePosition() {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const estimatedHeight = Math.min(240, options.length * 40 + 16);
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < estimatedHeight && rect.top > estimatedHeight
          ? rect.top - estimatedHeight - 6
          : rect.bottom + 6;
      setCoords({
        top,
        left: rect.left,
        width: rect.width,
      });
    }

    if (open) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleKey);
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, options.length]);

  function toggleMenu() {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const estimatedHeight = Math.min(240, options.length * 40 + 16);
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < estimatedHeight && rect.top > estimatedHeight
          ? rect.top - estimatedHeight - 6
          : rect.bottom + 6;
      setCoords({
        top,
        left: rect.left,
        width: rect.width,
      });
    }
    setOpen((prev) => !prev);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggleMenu}
        className={`w-full px-3.5 py-2.5 bg-surface-container border rounded-md text-left flex items-center justify-between gap-2 transition-colors duration-state-change focus:outline-none ${
          open
            ? "bg-surface border-primary ring-1 ring-primary"
            : "border-outline hover:bg-surface"
        }`}
      >
        <span
          className={`text-body-md truncate ${
            selectedOption ? "text-on-surface" : "text-outline-variant"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          className={`material-symbols-outlined text-[18px] text-on-surface-variant shrink-0 transition-transform duration-state-change ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }}
            className="anim-scale-pop fixed z-[9999] bg-surface border border-outline rounded-lg shadow-[0_12px_32px_-8px_rgba(24,24,27,0.18)] p-1.5 flex flex-col gap-0.5 max-h-60 overflow-y-auto"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-md text-left text-body-md flex items-center justify-between gap-2 transition-colors duration-state-change ${
                    isSelected
                      ? "bg-primary-container text-on-primary-container font-label"
                      : "text-on-surface hover:bg-surface-container-high"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <span
                      className="material-symbols-outlined text-[16px] text-primary shrink-0"
                      aria-hidden="true"
                    >
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}

