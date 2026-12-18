import { useNavigate } from "react-router-dom";

import { Button } from "../../../components/Button";

import { formatEnglishDate } from "../../reservations/utils/dateUtils";

const STATUS_PANEL_CLASSES = {
  accepted: "bg-status-accepted-bg text-status-accepted-text",
  pending: "bg-status-pending-bg text-status-pending-text",
  declined: "bg-status-declined-bg text-status-declined-text",
};

export function InvitationCard({ invitation, showRecipient }) {
  const navigate = useNavigate();

  const normalizedStatus = invitation.status?.toLowerCase();
  const panelClasses =
    STATUS_PANEL_CLASSES[normalizedStatus] || "bg-gray text-black";

  const reservation = invitation.reservation || {};
  const space = reservation.coworkingSpace || {};
  const inviter = invitation.inviter || reservation.user || {};
  const recipient = invitation.recipient || {};
  const recipientEmail = recipient.email || invitation.email;
  const recipientName = recipient.name || (recipientEmail ? "" : "Recipient");
  const reservationId = reservation._id || reservation.id;

  const isClickable =
    Boolean(reservationId) &&
    (normalizedStatus === "pending" ||
      normalizedStatus === "accepted" ||
      Boolean(showRecipient));

  const handleOpenReservation = () => {
    if (isClickable) {
      navigate(`/reservations/${reservationId}`);
    }
  };

  return (
    <div
      onClick={handleOpenReservation}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleOpenReservation();
        }
      }}
      className={`w-full bg-white rounded-card border border-dark-pink overflow-hidden flex flex-col sm:flex-row items-stretch ${
        isClickable ? "cursor-pointer hover:border-primary-pink transition" : ""
      }`}
    >
      {/* Left Full-Height Status Panel */}
      <div
        className={`sm:w-36 px-5 py-3 sm:py-5 border-b sm:border-b-0 sm:border-r border-dark-pink flex items-center justify-center shrink-0 ${panelClasses}`}
      >
        <span className="text-body font-semibold capitalize">
          {invitation.status || "Pending"}
        </span>
      </div>

      {/* Right Details & Link Panel */}
      <div className="flex-1 min-w-0 p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0 flex flex-col gap-1">
          <h3 className="text-h3 font-bold text-black truncate">
            {space.name || "Co-working Space"}
          </h3>

          {reservation.reserveDate && (
            <p className="text-body text-black">
              <span className="font-semibold">Date: </span>
              <span className="text-dark-pink">
                {formatEnglishDate(reservation.reserveDate)} (
                {reservation.reserveDate})
              </span>
              {space.openTime && space.closeTime && (
                <span className="text-black/70">
                  {" "}
                  &bull; {space.openTime} - {space.closeTime}
                </span>
              )}
            </p>
          )}

          {space.address && (
            <p className="text-small text-black/70 truncate">
              <span className="font-semibold text-black">Address: </span>
              {space.address}
            </p>
          )}

          <p className="text-small text-black/70 truncate">
            <span className="font-semibold text-black">Invited by: </span>
            {inviter.name || "Host"}{" "}
            {inviter.email ? (
              <span className="text-dark-pink">({inviter.email})</span>
            ) : null}
          </p>

          {showRecipient && (
            <p className="text-small text-black/70 truncate">
              <span className="font-semibold text-black">Recipient: </span>
              {recipientName}{" "}
              {recipientEmail ? (
                <span className="text-dark-pink">
                  {recipientName ? `(${recipientEmail})` : recipientEmail}
                </span>
              ) : null}
            </p>
          )}
        </div>

        {/* Link Button for Pending & Accepted */}
        {isClickable && (
          <div className="shrink-0 self-start lg:self-end">
            <Button
              type="button"
              fullRound
              hideShadow
              color={normalizedStatus === "pending" ? "pink" : "white"}
              className="whitespace-nowrap px-5"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenReservation();
              }}
            >
              {normalizedStatus === "pending" && !showRecipient
                ? "Review & Respond"
                : "View Reservation"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
