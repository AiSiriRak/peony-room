import { useNavigate } from "react-router-dom";

import { Button } from "../../../components/Button";

function SpaceReservationCard({ reservation, currentUserId }) {
  const navigate = useNavigate();

  const ownerId =
    typeof reservation.user === "object"
      ? reservation.user?._id
      : reservation.user;

  const isOwner = Boolean(
    currentUserId && ownerId && currentUserId === ownerId,
  );

  return (
    <article className="bg-white rounded-card border border-dark-pink p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      {/* Reservation Info */}
      <div className="flex flex-col gap-1 text-small text-black/80">
        <p className="text-body font-bold text-black">
          <span className="text-dark-pink">Reserve Date:</span>{" "}
          {reservation.reserveDate}
        </p>

        <p>
          <span className="font-semibold text-dark-pink">Username:</span>{" "}
          {reservation.user?.name || "—"}
        </p>

        <p>
          <span className="font-semibold text-dark-pink">Email:</span>{" "}
          {reservation.user?.email || "—"}
        </p>
      </div>

      {/* Owner-Only Action */}
      {isOwner && (
        <div className="shrink-0 self-end">
          <Button
            fullRound
            hideShadow
            onClick={() => navigate(`/reservations/${reservation._id}`)}
          >
            View Reservation
          </Button>
        </div>
      )}
    </article>
  );
}

export default SpaceReservationCard;
