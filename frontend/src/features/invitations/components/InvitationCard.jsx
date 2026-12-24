import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../../components/Button";

import { respondToInvitation } from "../api/invitationApi";
import { formatEnglishDate } from "../../reservations/utils/dateUtils";

const STATUS_PANEL_CLASSES = {
  accepted: "bg-status-accepted-bg text-status-accepted-text",
  pending: "bg-status-pending-bg text-status-pending-text",
  declined: "bg-status-declined-bg text-status-declined-text",
};

export function InvitationCard({
  invitation,
  currentUserId,
  showRecipient,
  onResponded,
}) {
  const navigate = useNavigate();
  const [isResponding, setIsResponding] = useState(false);
  const [respondError, setRespondError] = useState("");

  const normalizedStatus = invitation.status?.toLowerCase();
  const panelClasses =
    STATUS_PANEL_CLASSES[normalizedStatus] || "bg-gray text-black";

  const invitationId = invitation._id || invitation.id;
  const reservation = invitation.reservation || {};
  const reservationId = reservation._id || reservation.id;
  const space = reservation.coworkingSpace || {};

  const inviter = invitation.inviter || reservation.user || {};
  const inviterId = inviter._id || inviter;
  const inviterName = inviter.name || (inviter.email ? "" : "Host");

  const recipient = invitation.recipient || {};
  const recipientId = recipient._id || recipient;
  const recipientEmail = recipient.email || invitation.email;
  const recipientName = recipient.name || (recipientEmail ? "" : "Invitee");

  const isInviter =
    Boolean(currentUserId) && String(inviterId) === String(currentUserId);
  const isRecipient =
    Boolean(currentUserId) && String(recipientId) === String(currentUserId);

  const canRespond = normalizedStatus === "pending" && isRecipient;

  const isClickable =
    Boolean(reservationId) &&
    (normalizedStatus === "accepted" || isInviter || Boolean(showRecipient));

  const handleOpenReservation = () => {
    if (isClickable) {
      navigate(`/reservations/${reservationId}`);
    }
  };

  const handleRespond = async (status) => {
    if (!canRespond || isResponding || !invitationId) return;
    try {
      setIsResponding(true);
      setRespondError("");
      await respondToInvitation(invitationId, status);
      await onResponded?.();
    } catch (err) {
      setRespondError(
        err?.response?.data?.message ||
          `Failed to ${status === "accepted" ? "accept" : "decline"} invitation.`
      );
    } finally {
      setIsResponding(false);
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

      {/* Right Details & Actions Panel */}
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
            <span className="font-semibold text-black">Inviter: </span>
            {inviterName}
            {isInviter && (
              <span className="font-semibold text-black"> (You)</span>
            )}{" "}
            {inviter.email ? (
              <span className="text-dark-pink">
                {inviterName ? `(${inviter.email})` : inviter.email}
              </span>
            ) : null}
          </p>

          <p className="text-small text-black/70 truncate">
            <span className="font-semibold text-black">Invitee: </span>
            {recipientName}
            {isRecipient && (
              <span className="font-semibold text-black"> (You)</span>
            )}{" "}
            {recipientEmail ? (
              <span className="text-dark-pink">
                {recipientName ? `(${recipientEmail})` : recipientEmail}
              </span>
            ) : null}
          </p>

          {respondError && (
            <p className="text-small text-red mt-1">{respondError}</p>
          )}
        </div>

        {(canRespond || isClickable) && (
          <div className="shrink-0 w-full sm:w-auto flex flex-col items-stretch self-end gap-2">
            {/* Accept / Decline Buttons for Recipient's Pending Invitations */}
            {canRespond && (
              <>
                <Button
                  type="button"
                  fullRound
                  hideShadow
                  color="pink"
                  disabled={isResponding}
                  className="w-full whitespace-nowrap px-5 justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRespond("accepted");
                  }}
                >
                  {isResponding ? "Updating..." : "Accept"}
                </Button>
                <Button
                  type="button"
                  fullRound
                  hideShadow
                  color="white"
                  disabled={isResponding}
                  className="w-full whitespace-nowrap px-5 justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRespond("declined");
                  }}
                >
                  Decline
                </Button>
              </>
            )}

            {/* View Reservation Button for Accepted Invitations, Inviter, or Admin View */}
            {isClickable && (
              <Button
                type="button"
                fullRound
                hideShadow
                color="white"
                className="w-full whitespace-nowrap px-5 justify-center"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenReservation();
                }}
              >
                View Reservation
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
