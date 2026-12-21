import { useNavigate } from "react-router-dom";

import { Button } from "../../../components/Button";

import { formatEnglishDate } from "../utils/dateUtils";

const ROLE_PANEL_CLASSES = {
  host: "bg-light-pink text-dark-pink",
  cobooker: "bg-gray text-black",
  admin: "bg-white text-dark-pink",
};

export function ReservationCard({ reservation, isOwner, isCobooker }) {
  const navigate = useNavigate();

  const space = reservation.coworkingSpace || {};
  const host = reservation.user || {};
  const hostName = host.name || host.email || "Host";
  const reservationId = reservation._id || reservation.id;

  const roleKey = isOwner ? "host" : isCobooker ? "cobooker" : "admin";
  const roleLabel = isOwner ? "Host" : isCobooker ? "Co-booker" : "Booking";
  const panelClasses = ROLE_PANEL_CLASSES[roleKey];

  const handleOpenDetail = () => {
    if (reservationId) {
      navigate(`/reservations/${reservationId}`);
    }
  };

  return (
    <div
      onClick={handleOpenDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpenDetail();
        }
      }}
      className="w-full bg-white rounded-card border border-dark-pink overflow-hidden flex flex-col sm:flex-row items-stretch cursor-pointer hover:border-primary-pink transition"
    >
      {/* Left Full-Height Role Panel (matches InvitationCard) */}
      <div
        className={`sm:w-36 px-5 py-3 sm:py-5 border-b sm:border-b-0 sm:border-r border-dark-pink flex items-center justify-center shrink-0 ${panelClasses}`}
      >
        <span className="text-body font-semibold">{roleLabel}</span>
      </div>

      {/* Right Details & Action Button */}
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
            {!isOwner && (
              <>
                <span className="font-semibold text-black">Host: </span>
                {hostName}
                {host.email && host.name ? (
                  <span className="text-dark-pink"> ({host.email})</span>
                ) : null}
                {" \u2022 "}
              </>
            )}
            <span className="font-semibold text-black">Co-bookers: </span>
            {reservation.cobooker?.length || 0}
          </p>
        </div>

        {/* Action Button */}
        <div className="shrink-0 w-full sm:w-auto flex flex-col items-stretch self-end gap-2">
          <Button
            type="button"
            fullRound
            hideShadow
            color={isOwner ? "pink" : "white"}
            className="w-full whitespace-nowrap px-5 justify-center"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDetail();
            }}
          >
            {isOwner ? "Manage Booking" : "View Details"}
          </Button>
        </div>
      </div>
    </div>
  );
}
