import { useState, useMemo } from "react";

import { formatEnglishDate } from "../utils/dateUtils";

const MONTH_NAMES = [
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

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toDateStr = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
};

export function ReservationDateField({
  reserveDate,
  todayStr,
  upcomingReservedDates,
  isBlocked,
  onChange,
}) {
  const [todayYear, todayMonth] = todayStr.split("-").map(Number);

  const [initialYear, initialMonth] = useMemo(() => {
    const base =
      reserveDate && reserveDate >= todayStr ? reserveDate : todayStr;
    return base.split("-").map(Number);
  }, [reserveDate, todayStr]);

  // Current month being viewed in the calendar
  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth - 1); // 0-indexed

  const reservedSet = useMemo(
    () => new Set(upcomingReservedDates || []),
    [upcomingReservedDates]
  );

  // Build calendar cells (leading blanks + days of month)
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(day);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const canGoPrevMonth =
    viewYear > todayYear ||
    (viewYear === todayYear && viewMonth > todayMonth - 1);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-small font-semibold text-black">
          Reservation Date
        </label>

        {/* Custom English Calendar Card */}
        <div className="border border-dark-pink rounded-card p-4 bg-white">
          {/* Month / Year Header */}
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrevMonth}
              aria-label="Previous month"
              className="h-9 px-3 rounded-button border border-dark-gray text-small font-semibold text-black hover:bg-light-pink disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              &larr; Prev
            </button>

            <span className="text-body font-bold text-dark-pink">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="h-9 px-3 rounded-button border border-dark-gray text-small font-semibold text-black hover:bg-light-pink transition cursor-pointer"
            >
              Next &rarr;
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {WEEKDAYS.map((dayName) => (
              <div
                key={dayName}
                className="py-1 text-small font-semibold text-black/60"
              >
                {dayName}
              </div>
            ))}
          </div>

          {/* Day Buttons */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }

              const dateStr = toDateStr(viewYear, viewMonth, day);
              const isPast = dateStr < todayStr;
              const isReserved = reservedSet.has(dateStr);
              const isDisabled = isPast || isReserved;
              const isSelected = reserveDate === dateStr;

              return (
                <button
                  key={dateStr}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onChange(dateStr)}
                  title={
                    isReserved
                      ? "Already reserved"
                      : isPast
                        ? "Past date"
                        : formatEnglishDate(dateStr)
                  }
                  className={`h-10 rounded-button text-small font-semibold transition flex items-center justify-center ${
                    isSelected
                      ? "bg-dark-pink text-white"
                      : isReserved
                        ? "bg-red-50 text-red-400 line-through cursor-not-allowed"
                        : isPast
                          ? "text-black/30 cursor-not-allowed"
                          : "text-black hover:bg-light-pink hover:text-dark-pink cursor-pointer"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-3 pt-3 border-t border-dark-gray flex flex-wrap items-center gap-4 text-small text-black/70">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-dark-pink inline-block" />
              Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-red-100 border border-red-300 inline-block" />
              Reserved (Unavailable)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border border-dark-gray inline-block" />
              Available
            </span>
          </div>
        </div>

        {/* Selected Date Summary */}
        {reserveDate && !isBlocked ? (
          <p className="text-small font-semibold text-dark-pink">
            Selected Date: {formatEnglishDate(reserveDate)} ({reserveDate})
          </p>
        ) : (
          <p className="text-small text-black/60">
            Select an available date above (1 full-day reservation per date).
          </p>
        )}
      </div>
    </div>
  );
}
