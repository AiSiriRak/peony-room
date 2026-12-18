import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/Button";
import { ReservationDateField } from "./ReservationDateField";
import { getCoworkingSpaceById } from "../../coworkingspaces/api/coworkingSpaceApi";
import {
  formatEnglishDate,
  getTodayStr,
  extractReservedDates,
} from "../utils/dateUtils";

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
  const [fullSpace, setFullSpace] = useState(null);

  const space = useMemo(
    () => reservation.coworkingSpace || {},
    [reservation.coworkingSpace]
  );
  const spaceId = space._id || space.id;
  const todayStr = getTodayStr();

  // Fetch full space object when editing so extractReservedDates gets all reservations
  useEffect(() => {
    if (!isEditing || !spaceId) return;

    let isMounted = true;

    const loadSpace = async () => {
      try {
        const response = await getCoworkingSpaceById(spaceId);
        const data = response?.data?.data || response?.data || response;
        if (isMounted && data) {
          setFullSpace(data);
        }
      } catch {
        // Fallback silently; backend will still validate on submit
      }
    };

    loadSpace();

    return () => {
      isMounted = false;
    };
  }, [isEditing, spaceId]);

  // Extract reserved dates using the exact same helper as useReservationCreate,
  // excluding this reservation's own current date
  const reservedDatesSet = useMemo(() => {
    const dates = extractReservedDates(fullSpace || space);
    if (reservation.reserveDate) {
      dates.delete(reservation.reserveDate);
    }
    return dates;
  }, [fullSpace, space, reservation.reserveDate]);

  const upcomingReservedDates = useMemo(
    () =>
      Array.from(reservedDatesSet)
        .filter((d) => d >= todayStr)
        .sort(),
    [reservedDatesSet, todayStr]
  );

  const isSelectedDateBlocked = Boolean(
    reserveDate && reservedDatesSet.has(reserveDate)
  );

  const handleOpenEdit = () => {
    setReserveDate(reservation.reserveDate || "");
    setEditError("");
    setIsEditing(true);
  };

  const handleDateChange = (selected) => {
    setReserveDate(selected);
    if (selected && reservedDatesSet.has(selected)) {
      setEditError(
        `This co-working space is already reserved on ${formatEnglishDate(
          selected
        )}. Please choose another date.`
      );
    } else {
      setEditError("");
    }
  };

  const handleUpdateDate = async (e) => {
    e.preventDefault();
    if (!reserveDate || isSelectedDateBlocked) return;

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
                  onClick={handleOpenEdit}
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
        <div className="w-full border-t border-dark-pink/30 pt-5">
          <form
            onSubmit={handleUpdateDate}
            className="w-full max-w-3xl mx-auto flex flex-col gap-5"
          >
            <ReservationDateField
              reserveDate={reserveDate}
              todayStr={todayStr}
              upcomingReservedDates={upcomingReservedDates}
              isBlocked={isSelectedDateBlocked}
              onChange={handleDateChange}
            />

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Button
                type="button"
                fullRound
                hideShadow
                color="white"
                className="h-10 w-full justify-center"
                onClick={() => {
                  setIsEditing(false);
                  setReserveDate(reservation.reserveDate || "");
                  setEditError("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                fullRound
                hideShadow
                disabled={
                  isSaving ||
                  isSelectedDateBlocked ||
                  !reserveDate ||
                  reserveDate === reservation.reserveDate
                }
                className="h-10 w-full justify-center"
              >
                {isSaving ? "Saving..." : "Save Date"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
