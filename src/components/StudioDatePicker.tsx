"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface StudioDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  ariaLabel?: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function parseIsoDate(iso: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function StudioDatePicker({
  value,
  onChange,
  placeholder = "Select date",
  required = false,
  ariaLabel,
}: StudioDatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const initial = parseIsoDate(value) ?? new Date(2026, 11, 3);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const [showYearGrid, setShowYearGrid] = useState(false);
  const [todayIso, setTodayIso] = useState("");

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpen(false);
        setShowYearGrid(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setShowYearGrid(false);
      }
    }
    function handleScrollOrResize() {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const popoverHeight = 340;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < popoverHeight && rect.top > popoverHeight
          ? rect.top - popoverHeight - 8
          : rect.bottom + 8;
      setCoords({
        top,
        left: Math.min(rect.left, window.innerWidth - 300),
      });
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleKey);
      window.addEventListener("scroll", handleScrollOrResize, true);
      window.addEventListener("resize", handleScrollOrResize);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  function openPopover() {
    const now = new Date();
    setTodayIso(toIsoDate(now));
    const base = parseIsoDate(value) ?? now;
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setShowYearGrid(false);
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const popoverHeight = 340;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < popoverHeight && rect.top > popoverHeight
          ? rect.top - popoverHeight - 8
          : rect.bottom + 8;
      setCoords({
        top,
        left: Math.min(rect.left, window.innerWidth - 300),
      });
    }
    setOpen((prev) => !prev);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    // Monday = 0, Sunday = 6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { iso: string; day: number; currentMonth: boolean }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const date = new Date(viewYear, viewMonth - 1, d);
      cells.push({ iso: toIsoDate(date), day: d, currentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      cells.push({ iso: toIsoDate(date), day: d, currentMonth: true });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const date = new Date(viewYear, viewMonth + 1, d);
      cells.push({ iso: toIsoDate(date), day: d, currentMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let yr = 2030; yr >= 1940; yr--) {
      list.push(yr);
    }
    return list;
  }, []);

  const displayText = formatDisplayDate(value);

  return (
    <div ref={containerRef} className="relative w-full">
      {required && (
        <input
          type="text"
          value={value}
          onChange={() => {}}
          required
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
      )}

      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={openPopover}
        className={`w-full px-3.5 py-2.5 bg-surface-container border rounded-md text-left flex items-center justify-between gap-2 transition-colors duration-state-change focus:outline-none ${
          open
            ? "bg-surface border-primary ring-1 ring-primary"
            : "border-outline hover:bg-surface"
        }`}
      >
        <span
          className={`text-body-md tabular-nums truncate ${
            displayText ? "text-on-surface font-mono" : "text-outline-variant"
          }`}
        >
          {displayText || placeholder}
        </span>
        <span
          className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0"
          aria-hidden="true"
        >
          calendar_month
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Date picker"
            style={{ top: coords.top, left: coords.left }}
            className="anim-scale-pop fixed z-[9999] w-72 bg-surface border border-outline rounded-lg shadow-[0_12px_32px_-8px_rgba(24,24,27,0.18)] p-3.5 flex flex-col gap-3"
          >
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowYearGrid((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-surface-container-high font-label text-label-lg text-on-surface transition-colors duration-state-change"
            >
              <span>
                {MONTHS[viewMonth]} {viewYear}
              </span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {showYearGrid ? "expand_less" : "expand_more"}
              </span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="w-7 h-7 rounded-md inline-flex items-center justify-center hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>

          {showYearGrid ? (
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-4 gap-1">
                {MONTHS.map((m, idx) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setViewMonth(idx)}
                    className={`py-1 rounded-md font-label text-label-sm transition-colors duration-state-change ${
                      idx === viewMonth
                        ? "bg-primary-container text-on-primary-container"
                        : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    {m.slice(0, 3)}
                  </button>
                ))}
              </div>
              <div className="border-t border-outline pt-2 grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-1">
                {years.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setViewYear(yr);
                      setShowYearGrid(false);
                    }}
                    className={`py-1.5 rounded-md font-mono text-mono-md tabular-nums transition-colors duration-state-change ${
                      yr === viewYear
                        ? "bg-gradient-to-r from-primary to-primary-end text-on-primary"
                        : "hover:bg-primary-container hover:text-on-primary-container text-on-surface"
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Weekday Labels */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((wd) => (
                  <span
                    key={wd}
                    className="font-label text-label-sm uppercase text-on-surface-variant py-1"
                  >
                    {wd}
                  </span>
                ))}
              </div>

              {/* Day Cells */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((cell) => {
                  const isSelected = cell.iso === value;
                  const isToday = cell.iso === todayIso;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => {
                        onChange(cell.iso);
                        setOpen(false);
                      }}
                      className={`h-8 w-full rounded-md font-label text-label-sm tabular-nums transition-colors duration-state-change ${
                        isSelected
                          ? "bg-gradient-to-r from-primary to-primary-end text-on-primary shadow-xs"
                          : isToday
                            ? "bg-primary-container text-on-primary-container"
                            : cell.currentMonth
                              ? "text-on-surface hover:bg-surface-container-high"
                              : "text-outline-variant hover:bg-surface-container"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Footer Quick Actions */}
          <div className="pt-2.5 border-t border-outline flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-md font-label text-label-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors duration-state-change"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(toIsoDate(new Date()));
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-md font-label text-label-sm bg-primary-container text-on-primary-container hover:opacity-90 transition-opacity duration-state-change"
            >
              Today
            </button>
          </div>
        </div>,
          document.body
        )}
    </div>
  );
}
