import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import LoadingIcon from "../../assets/images/Loading.svg";

import { Button } from "../../components/Button";

import { useAuth } from "../../features/auth";
import { useInvitations, InvitationCard } from "../../features/invitations";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "declined", label: "Declined" },
];

function InvitationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { invitations, isLoading, error, refetch } = useInvitations();

  const isAdmin = user?.role === "admin";
  const [adminScope, setAdminScope] = useState("mine"); // "mine" | "all"
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const handleFocus = () => refetch({ silent: true });
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refetch]);

  // 1. Scope invitations first (admins can toggle between their own and system-wide)
  const scopedInvitations = useMemo(() => {
    if (!isAdmin || adminScope === "all") return invitations;

    const currentUserId = user?._id || user?.id;
    const currentEmail = user?.email?.toLowerCase();

    return invitations.filter((inv) => {
      const inviterId =
        inv.inviter?._id ||
        inv.inviter ||
        inv.reservation?.user?._id ||
        inv.reservation?.user;
      const recipientId =
        inv.recipient?._id || inv.recipient || inv.user?._id || inv.user;
      const inviteEmail = (inv.email || inv.recipient?.email)?.toLowerCase();

      return (
        (currentUserId &&
          (String(recipientId) === String(currentUserId) ||
            String(inviterId) === String(currentUserId))) ||
        (currentEmail && inviteEmail === currentEmail)
      );
    });
  }, [invitations, isAdmin, adminScope, user]);

  // 2. Calculate status tab counts within the active scope
  const counts = useMemo(() => {
    return scopedInvitations.reduce(
      (acc, inv) => {
        const status = inv.status?.toLowerCase();
        acc.all += 1;
        if (status && acc[status] !== undefined) {
          acc[status] += 1;
        }
        return acc;
      },
      { all: 0, pending: 0, accepted: 0, declined: 0 }
    );
  }, [scopedInvitations]);

  // 3. Apply status filter
  const filteredInvitations = useMemo(() => {
    if (activeFilter === "all") return scopedInvitations;
    return scopedInvitations.filter(
      (inv) => inv.status?.toLowerCase() === activeFilter
    );
  }, [scopedInvitations, activeFilter]);

  const handleScopeChange = (nextScope) => {
    setAdminScope(nextScope);
    setActiveFilter("all");
    refetch({ silent: true });
  };

  if (isLoading) {
    return (
      <div className="w-full px-6 py-8">
        <p className="text-body text-black/70">Loading invitations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-start gap-4">
        <p className="text-body text-red">{error}</p>
        <Button fullRound hideShadow onClick={() => navigate("/reservations")}>
          Back to Reservations
        </Button>
      </div>
    );
  }

  const pageTitle =
    isAdmin && adminScope === "all"
      ? `All Invitations (${scopedInvitations.length})`
      : `My Invitations (${scopedInvitations.length})`;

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
                ? "Viewing all invitations across all reservations in the system."
                : "Accept or decline pending invitations, or view details for accepted and sent bookings."}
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
              color="white"
              className="whitespace-nowrap"
              onClick={() => navigate("/reservations")}
            >
              My Reservations
            </Button>
          </div>
        </div>

        {/* Status Filter Pills */}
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
      </section>

      {/* Invitations List or Empty State */}
      {filteredInvitations.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filteredInvitations.map((invitation) => (
            <InvitationCard
              key={invitation._id || invitation.id}
              invitation={invitation}
              currentUserId={user?._id || user?.id}
              showRecipient={isAdmin && adminScope === "all"}
              onResponded={() => refetch({ silent: true })}
            />
          ))}
        </div>
      ) : (
        <div className="w-full bg-white rounded-card border border-dark-pink p-10 sm:p-12 flex flex-col items-center justify-center gap-8">
          <img
            src={LoadingIcon}
            alt="No invitations"
            className="w-48 h-48 object-contain"
          />
          <p className="text-body text-black/70">
            {activeFilter === "all"
              ? isAdmin && adminScope === "all"
                ? "There are no invitations in the system yet."
                : "You have no invitations yet."
              : `No ${activeFilter} invitations found.`}
          </p>
        </div>
      )}
    </div>
  );
}

export default InvitationsPage;
