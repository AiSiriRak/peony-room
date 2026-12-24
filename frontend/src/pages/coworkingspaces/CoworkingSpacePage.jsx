import { useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "../../components/Button";

import { useAuth } from "../../features/auth";
import {
  useCoworkingSpaces,
  SpaceFilterBar,
  SpaceCard,
  SpacePagination,
} from "../../features/coworkingspaces";

function CoworkingSpacePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [searchParams, setSearchParams] = useSearchParams();

  const name = searchParams.get("name") || "";
  const minCapacity = searchParams.get("minCapacity") || "";
  const openAfter = searchParams.get("openAfter") || "";
  const openBefore = searchParams.get("openBefore") || "";
  const closeAfter = searchParams.get("closeAfter") || "";
  const closeBefore = searchParams.get("closeBefore") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page")) || 1;

  const { spaces, pagination, isLoading, error } = useCoworkingSpaces({
    name,
    minCapacity,
    openAfter,
    openBefore,
    closeAfter,
    closeBefore,
    sort,
    page,
  });

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, String(value));
      else next.delete(key);
    });
    setSearchParams(next, { preventScrollReset: true });
  };

  return (
    <div className="w-full px-6 py-8 flex flex-col gap-6">
      {/* Admin Create Action */}
      {isAdmin && (
        <div className="w-full flex items-center justify-between gap-4">
          <span className="px-3 py-0.5 rounded-full text-xs font-semibold uppercase bg-light-pink text-dark-pink border border-primary-pink">
            Admin View
          </span>
          <Button
            fullRound
            hideShadow
            className="whitespace-nowrap"
            onClick={() => navigate("/coworking-spaces/new")}
          >
            New Co-working Space
          </Button>
        </div>
      )}

      {/* Filter & Sort Controls */}
      <SpaceFilterBar
        searchName={name}
        filters={{
          minCapacity,
          openAfter,
          openBefore,
          closeAfter,
          closeBefore,
        }}
        sort={sort}
        onApplyFilters={(nextFilters) =>
          updateParams({ ...nextFilters, page: 1 })
        }
        onClearAll={() =>
          updateParams({
            name: "",
            minCapacity: "",
            openAfter: "",
            openBefore: "",
            closeAfter: "",
            closeBefore: "",
            page: 1,
          })
        }
        onSortChange={(newSort) => updateParams({ sort: newSort, page: 1 })}
      />

      {/* Initial Loading State (only when no previous results exist) */}
      {isLoading && spaces.length === 0 && (
        <p className="text-body text-black/70">Loading co-working spaces...</p>
      )}

      {/* Error State */}
      {error && (
        <p className="text-body text-red">Failed to load co-working spaces.</p>
      )}

      {/* Empty State */}
      {!isLoading && !error && spaces.length === 0 && (
        <p className="text-body text-black/70">
          No co-working spaces found{name ? ` matching "${name}"` : ""}.
        </p>
      )}

      {/* Results List (stays mounted during page changes to preserve scroll height) */}
      {!error && spaces.length > 0 && (
        <div
          className={`w-full flex flex-col gap-4 transition-opacity duration-150 ${
            isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
          }`}
        >
          {spaces.map((space) => (
            <SpaceCard key={space._id || space.id} space={space} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <SpacePagination
        page={page}
        pagination={pagination}
        onPageChange={(newPage) => updateParams({ page: newPage })}
      />
    </div>
  );
}

export default CoworkingSpacePage;
