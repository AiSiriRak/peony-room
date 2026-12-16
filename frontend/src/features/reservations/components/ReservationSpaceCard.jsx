import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/Button";
import { formatEnglishDate, getTodayStr } from "../utils/dateUtils";

export function ReservationSpaceCard({
  reservation,
  canManage,
  pendingInvitation,
  isRespondingInvite,
  onAcceptInvite,
  onOpenDeclineModal,
  onSaveDate,
  onOpenCancelModal,
}) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [reserveDate, setReserveDate] = useState(reservation.reserveDate || "");
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    if (reservation?.reserveDate) {
      setReserveDate(reservation.reserveDate);
    }
  }, [reservation]);

  const handleUpdateDate = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setEditError("");
      await onSaveDate({ reserveDate });
      setIsEditing(false);
    } catch (err) {
      setEditError(
        err.response?.data?.message || "Failed to update reservation date."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const space = reservation.coworkingSpace || {};

  return (
    <section className="w-full bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Left: Space & Reservation Details */}
        <div className="flex flex-col gap-2">
          <h1 className="text-h2 text-dark-pink font-bold">
            {space.name || "Co-working Space"}
          </h1>

          <p className="text-h3">
            <span className="font-semibold">Reserve Date: </span>
            <span className="font-normal text-dark-pink">
              {formatEnglishDate(reservation.reserveDate)} (
              {reservation.reserveDate})
            </span>
          </p>

          <p className="text-h3">
            <span className="font-semibold">Open Time: </span>
            <span className="font-normal text-dark-pink">
              {space.openTime} - {space.closeTime}
            </span>
          </p>

          <p className="text-h3">
            <span className="font-semibold">Address: </span>
            <span className="font-normal text-dark-pink">{space.address}</span>
          </p>

          {space.telephoneNumber && (
            <p className="text-h3">
              <span className="font-semibold">Tel: </span>
              <span className="font-normal text-dark-pink">
                {space.telephoneNumber}
              </span>
            </p>
          )}

          <p className="text-h3">
            <span className="font-semibold">Maximum Capacity: </span>
            <span className="font-normal text-dark-pink">
              {space.maximumCapacity} people
            </span>
          </p>
        </div>

        {/* Right: Vertical Action Buttons */}
        {!isEditing && (
          <div className="flex flex-col items-stretch shrink-0 self-end gap-2">
            {/* Recipient Decision Actions (when user has a pending invitation) */}
            {pendingInvitation && (
              <>
                <Button
                  fullRound
                  hideShadow
                  disabled={isRespondingInvite}
                  className="whitespace-nowrap justify-center"
                  onClick={() => onAcceptInvite(pendingInvitation._id)}
                >
                  {isRespondingInvite ? "Accepting..." : "Accept Invitation"}
                </Button>

                <Button
                  fullRound
                  hideShadow
                  color="white"
                  disabled={isRespondingInvite}
                  className="whitespace-nowrap justify-center"
                  onClick={onOpenDeclineModal}
                >
                  Decline Invitation
                </Button>
              </>
            )}

            {/* Host / Admin Actions */}
            {canManage && (
              <>
                <Button
                  fullRound
                  hideShadow
                  className="whitespace-nowrap justify-center"
                  onClick={() => setIsEditing(true)}
                >
                  Change Date
                </Button>

                <Button
                  fullRound
                  hideShadow
                  color="white"
                  className="whitespace-nowrap justify-center"
                  onClick={onOpenCancelModal}
                >
                  Cancel Reservation
                </Button>
              </>
            )}

            <Button
              fullRound
              hideShadow
              color="white"
              className="whitespace-nowrap justify-center"
              onClick={() =>
                navigate(pendingInvitation ? "/invitations" : "/reservations")
              }
            >
              {pendingInvitation
                ? "Back to Invitations"
                : "Back to Reservations"}
            </Button>
          </div>
        )}
      </div>

      {editError && (
        <div className="p-3 rounded-button bg-red-50 border border-red-300 text-small text-red">
          {editError}
        </div>
      )}

      {/* Inline Edit Date Form */}
      {isEditing && canManage && (
        <form
          onSubmit={handleUpdateDate}
          className="border-t border-dark-pink/30 pt-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1 flex flex-col gap-1">
            <label
              htmlFor="editReserveDate"
              className="text-small font-semibold text-black"
            >
              New Reservation Date
            </label>
            <input
              id="editReserveDate"
              type="date"
              lang="en-US"
              min={getTodayStr()}
              value={reserveDate}
              onChange={(e) => setReserveDate(e.target.value)}
              required
              className="h-10 px-4 rounded-full border border-dark-pink bg-white text-body text-black focus:outline-none focus:ring-2 focus:ring-primary-pink"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:w-auto">
            <Button
              type="button"
              fullRound
              hideShadow
              color="white"
              className="h-10 w-full justify-center whitespace-nowrap"
              onClick={() => {
                setIsEditing(false);
                setReserveDate(reservation.reserveDate);
                setEditError("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              fullRound
              hideShadow
              disabled={isSaving}
              className="h-10 w-full justify-center whitespace-nowrap"
            >
              {isSaving ? "Saving..." : "Save Date"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
