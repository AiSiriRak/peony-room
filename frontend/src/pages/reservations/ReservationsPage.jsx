import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";

import { useAuth } from "../../features/auth";
import { useReservations, ReservationCard } from "../../features/reservations";

import LoadingIcon from "../../assets/images/Loading.svg";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "host", label: "Host" },
  { key: "cobooker", label: "Co-booker" },
];

function ReservationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { reservations, isLoading, error, refetch } = useReservations();

  useEffect(() => {
    const handleFocus = () => refetch({ silent: true });
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refetch]);

  const isAdmin = user?.role === "admin";
  const currentUserId = user?._id || user?.id;

  const [adminScope, setAdminScope] = useState("mine"); // "mine" | "all"
  const [activeFilter, setActiveFilter] = useState("all");

  const isUserHost = useCallback(
    (reservation) => {
      const ownerId = reservation.user?._id || reservation.user;
      return Boolean(
        currentUserId && String(ownerId) === String(currentUserId)
      );
    },
    [currentUserId]
  );

  const isUserCobooker = useCallback(
    (reservation) => {
      if (!currentUserId || !Array.isArray(reservation.cobooker)) return false;
      return reservation.cobooker.some((cb) => {
        const cbId = cb?._id || cb?.user?._id || cb?.user || cb;
        return String(cbId) === String(currentUserId);
      });
    },
    [currentUserId]
  );

  // 1. Scope reservations first (admins can toggle between their own and all users)
  const scopedReservations = useMemo(() => {
    if (!isAdmin || adminScope === "all") return reservations;
    return reservations.filter((r) => isUserHost(r) || isUserCobooker(r));
  }, [reservations, isAdmin, adminScope, isUserHost, isUserCobooker]);

  // 2. Count both hosted and co-booked reservations toward the 3-reservation limit
  const totalUserReservationsCount = useMemo(() => {
    return reservations.filter((r) => isUserHost(r) || isUserCobooker(r))
      .length;
  }, [reservations, isUserHost, isUserCobooker]);

  // 3. Calculate role filter pill counts within active scope
  const counts = useMemo(() => {
    return scopedReservations.reduce(
      (acc, r) => {
        acc.all += 1;
        if (isUserHost(r)) acc.host += 1;
        if (isUserCobooker(r)) acc.cobooker += 1;
        return acc;
      },
      { all: 0, host: 0, cobooker: 0 }
    );
  }, [scopedReservations, isUserHost, isUserCobooker]);

  // 4. Apply role filter
  const filteredReservations = useMemo(() => {
    if (activeFilter === "all") return scopedReservations;
    if (activeFilter === "host") {
      return scopedReservations.filter((r) => isUserHost(r));
    }
    return scopedReservations.filter((r) => isUserCobooker(r));
  }, [scopedReservations, activeFilter, isUserHost, isUserCobooker]);

  const handleScopeChange = (nextScope) => {
    setAdminScope(nextScope);
    setActiveFilter("all");
    refetch({ silent: true });
  };

  if (isLoading) {
    return (
      <div className="w-full px-6 py-8">
        <p className="text-body text-black/70">Loading reservations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-start gap-4">
        <p className="text-body text-red">{error}</p>
        <Button
          fullRound
          hideShadow
          onClick={() => navigate("/coworking-spaces")}
        >
          Browse Co-working Spaces
        </Button>
      </div>
    );
  }

  const pageTitle =
    isAdmin && adminScope === "all"
      ? `All Reservations (${scopedReservations.length})`
      : `My Reservations (${scopedReservations.length})`;

  return (
    <div className="w-full px-6 py-8 flex flex-col gap-6">
      {/* Page Header & Filter Tabs */}
      <section className="w-full bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-h2 text-dark-pink font-bold">{pageTitle}</h1>
              {isAdmin && (
                <span className="px-3 py-0.5 rounded-full text-xs font-semibold uppercase bg-light-pink text-dark-pink border border-primary-pink">
                  Admin View
                </span>
              )}
            </div>
            <p className="text-body text-black/70 mt-1">
              {isAdmin && adminScope === "all"
                ? "Viewing all reservations across all co-working spaces."
                : `Reservations: ${totalUserReservationsCount} / 3 limit`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start">
            {/* Admin Scope Switcher */}
            {isAdmin && (
              <div className="inline-flex rounded-full border border-dark-pink bg-light-pink/40 p-1">
                <button
                  type="button"
                  onClick={() => handleScopeChange("mine")}
                  className={`px-3.5 py-1 rounded-full text-small font-semibold transition cursor-pointer ${
                    adminScope === "mine"
                      ? "bg-dark-pink text-white"
                      : "text-dark-pink hover:bg-light-pink"
                  }`}
                >
                  Mine
                </button>
                <button
                  type="button"
                  onClick={() => handleScopeChange("all")}
                  className={`px-3.5 py-1 rounded-full text-small font-semibold transition cursor-pointer ${
                    adminScope === "all"
                      ? "bg-dark-pink text-white"
                      : "text-dark-pink hover:bg-light-pink"
                  }`}
                >
                  All Users
                </button>
              </div>
            )}

            <Button
              fullRound
              hideShadow
              className="whitespace-nowrap"
              onClick={() => navigate("/coworking-spaces")}
            >
              Browse Co-working Spaces
            </Button>
          </div>
        </div>

        {/* Role Filter Pills (shown when viewing own reservations or for regular users) */}
        {(!isAdmin || adminScope === "mine") && (
          <div className="flex flex-wrap items-center gap-2 border-t border-dark-pink/30 pt-4">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.key);
                    refetch({ silent: true });
                  }}
                  className={`px-4 py-1.5 rounded-full text-small font-semibold border transition cursor-pointer ${
                    isActive
                      ? "bg-primary-pink text-black border-dark-pink"
                      : "bg-white text-dark-pink border-dark-pink/40 hover:bg-light-pink"
                  }`}
                >
                  {tab.label} ({counts[tab.key]})
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Reservations List or Empty State */}
      {filteredReservations.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filteredReservations.map((reservation) => (
            <ReservationCard
              key={reservation._id || reservation.id}
              reservation={reservation}
              isOwner={isUserHost(reservation)}
              isCobooker={isUserCobooker(reservation)}
            />
          ))}
        </div>
      ) : (
        <div className="w-full bg-white rounded-card border border-dark-pink p-10 sm:p-12 flex flex-col items-center justify-center gap-8">
          <img
            src={LoadingIcon}
            alt="No reservations"
            className="w-48 h-48 object-contain"
          />
          <p className="text-body text-black/70">
            {isAdmin && adminScope === "all"
              ? "There are no reservations in the system yet."
              : activeFilter === "all"
                ? "You don't have any reservations yet. Pick a co-working space to book your first session."
                : `No ${activeFilter} reservations found.`}
          </p>
          {(!isAdmin || adminScope === "mine") && activeFilter === "all" && (
            <Button
              fullRound
              hideShadow
              onClick={() => navigate("/coworking-spaces")}
            >
              Explore Spaces
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default ReservationsPage;
