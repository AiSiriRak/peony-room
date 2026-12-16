import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import LoadingIcon from "../../assets/images/Loading.svg";
import { Button } from "../../components/Button";
import { useInvitations, InvitationCard } from "../../features/invitations";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "declined", label: "Declined" },
];

function InvitationsPage() {
  const navigate = useNavigate();
  const { invitations, isLoading, error } = useInvitations();
  const [activeFilter, setActiveFilter] = useState("all");

  const counts = useMemo(() => {
    return invitations.reduce(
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
  }, [invitations]);

  const filteredInvitations = useMemo(() => {
    if (activeFilter === "all") return invitations;
    return invitations.filter(
      (inv) => inv.status?.toLowerCase() === activeFilter
    );
  }, [invitations, activeFilter]);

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

  return (
    <div className="w-full px-6 py-8 flex flex-col gap-6">
      {/* Page Header & Filter Tabs */}
      <section className="w-full bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-h2 text-dark-pink font-bold">
              My Invitations ({invitations.length})
            </h1>
            <p className="text-body text-black/70 mt-1">
              Open a pending or accepted invitation to view reservation details
              and respond.
            </p>
          </div>

          <Button
            fullRound
            hideShadow
            color="white"
            className="self-start sm:self-center whitespace-nowrap"
            onClick={() => navigate("/reservations")}
          >
            My Reservations
          </Button>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-dark-pink/30 pt-4">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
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
            <InvitationCard key={invitation._id} invitation={invitation} />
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
              ? "You have no invitations yet."
              : `No ${activeFilter} invitations found.`}
          </p>
        </div>
      )}
    </div>
  );
}

export default InvitationsPage;
