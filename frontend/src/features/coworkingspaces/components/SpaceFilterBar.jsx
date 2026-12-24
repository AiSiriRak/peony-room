import { useState } from "react";

import { Button } from "../../../components/Button";

function SpaceFilterBar({
  searchName,
  filters,
  sort,
  onApplyFilters,
  onClearAll,
  onSortChange,
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Local draft state so typing in inputs doesn't fire an API call on every keystroke
  const [draft, setDraft] = useState(filters);

  const activeFilterCount = [
    filters.minCapacity,
    filters.openAfter,
    filters.openBefore,
    filters.closeAfter,
    filters.closeBefore,
  ].filter(Boolean).length;

  const handleToggleOpen = () => {
    if (!isOpen) setDraft(filters); // Sync draft when opening
    setIsOpen((prev) => !prev);
  };

  const handleCapacitySortToggle = () => {
    if (sort === "-maximumCapacity") {
      onSortChange("maximumCapacity"); // High -> Low switches to Low -> High
    } else if (sort === "maximumCapacity") {
      onSortChange("-createdAt"); // Low -> High returns to Neutral
    } else {
      onSortChange("-maximumCapacity"); // Neutral starts at High -> Low
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onApplyFilters(draft);
    setIsOpen(false);
  };

  const handleReset = () => {
    const empty = {
      minCapacity: "",
      openAfter: "",
      openBefore: "",
      closeAfter: "",
      closeBefore: "",
    };
    setDraft(empty);
    onClearAll();
    setIsOpen(false);
  };

  const capacitySortLabel =
    sort === "-maximumCapacity"
      ? "Capacity: High → Low"
      : sort === "maximumCapacity"
        ? "Capacity: Low → High"
        : "Capacity: Default";

  return (
    <div className="w-full bg-white rounded-card border border-dark-pink">
      {/* Top Bar */}
      <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Title + Active Search Chip */}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-h2 font-bold text-dark-pink">
            Co-working Spaces
          </h1>

          {searchName && (
            <span className="bg-light-pink border border-primary-pink px-3 py-1 rounded-full text-small text-black">
              Search: <strong className="text-dark-pink">"{searchName}"</strong>
            </span>
          )}
        </div>

        {/* Right: Sort Buttons + Filter Dropdown Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Neutral Created-At Sort */}
          <button
            type="button"
            onClick={() => onSortChange("-createdAt")}
            className={`px-3 py-2 rounded-button text-small font-medium border transition-colors cursor-pointer ${
              sort === "-createdAt"
                ? "bg-light-pink border-dark-pink text-dark-pink font-semibold"
                : "bg-gray border-dark-gray text-black hover:border-dark-pink"
            }`}
          >
            Newest
          </button>

          {/* Back-and-Forth Capacity Sort */}
          <button
            type="button"
            onClick={handleCapacitySortToggle}
            className={`px-3 py-2 rounded-button text-small font-medium border transition-colors cursor-pointer ${
              sort === "maximumCapacity" || sort === "-maximumCapacity"
                ? "bg-light-pink border-dark-pink text-dark-pink font-semibold"
                : "bg-gray border-dark-gray text-black hover:border-dark-pink"
            }`}
          >
            {capacitySortLabel}
          </button>

          {/* Dropdown Trigger */}
          <button
            type="button"
            onClick={handleToggleOpen}
            className="px-4 py-2 rounded-button text-small font-semibold bg-white border border-dark-pink text-dark-pink hover:bg-light-pink transition-colors cursor-pointer flex items-center gap-2"
          >
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="bg-dark-pink text-white text-xs px-2 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
            <span>{isOpen ? "▲" : "▼"}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Filter Drawer */}
      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="border-t border-dark-gray px-6 py-5 bg-gray/40 flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Minimum Capacity */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="min-capacity"
                className="text-small font-semibold text-dark-pink"
              >
                Minimum Capacity (People)
              </label>
              <input
                id="min-capacity"
                type="number"
                min="1"
                placeholder="e.g. 10"
                value={draft.minCapacity}
                onChange={(e) =>
                  setDraft({ ...draft, minCapacity: e.target.value })
                }
                className="bg-white border border-dark-gray rounded-button px-3 py-2 text-small text-black focus:outline-none focus:border-dark-pink"
              />
            </div>

            {/* 2. Open Time Range */}
            <div className="flex flex-col gap-2">
              <span className="text-small font-semibold text-dark-pink">
                Open Time
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="open-after" className="text-xs text-black/70">
                    After
                  </label>
                  <input
                    id="open-after"
                    type="time"
                    value={draft.openAfter}
                    onChange={(e) =>
                      setDraft({ ...draft, openAfter: e.target.value })
                    }
                    className="bg-white border border-dark-gray rounded-button px-2.5 py-2 text-small text-black focus:outline-none focus:border-dark-pink"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="open-before"
                    className="text-xs text-black/70"
                  >
                    Before
                  </label>
                  <input
                    id="open-before"
                    type="time"
                    value={draft.openBefore}
                    onChange={(e) =>
                      setDraft({ ...draft, openBefore: e.target.value })
                    }
                    className="bg-white border border-dark-gray rounded-button px-2.5 py-2 text-small text-black focus:outline-none focus:border-dark-pink"
                  />
                </div>
              </div>
            </div>

            {/* 3. Close Time Range */}
            <div className="flex flex-col gap-2">
              <span className="text-small font-semibold text-dark-pink">
                Close Time
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="close-after"
                    className="text-xs text-black/70"
                  >
                    After
                  </label>
                  <input
                    id="close-after"
                    type="time"
                    value={draft.closeAfter}
                    onChange={(e) =>
                      setDraft({ ...draft, closeAfter: e.target.value })
                    }
                    className="bg-white border border-dark-gray rounded-button px-2.5 py-2 text-small text-black focus:outline-none focus:border-dark-pink"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="close-before"
                    className="text-xs text-black/70"
                  >
                    Before
                  </label>
                  <input
                    id="close-before"
                    type="time"
                    value={draft.closeBefore}
                    onChange={(e) =>
                      setDraft({ ...draft, closeBefore: e.target.value })
                    }
                    className="bg-white border border-dark-gray rounded-button px-2.5 py-2 text-small text-black focus:outline-none focus:border-dark-pink"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-dark-gray/50">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-button text-small font-medium text-black/70 hover:text-dark-pink cursor-pointer"
            >
              Reset All
            </button>
            <Button type="submit" fullRound hideShadow>
              Apply Filters
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default SpaceFilterBar;
