import { useState, useEffect } from "react";
import { Button } from "../../../components/Button";
import { formatEnglishDate, getTodayStr } from "../utils/dateUtils";

export function ReservationSpaceCard({
  reservation,
  isOwner,
  canManage,
  onSaveDate,
  onOpenCancelModal,
}) {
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

  return (
    <div className="bg-white border border-dark-gray rounded-card p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-dark-gray pb-4">
        <div>
          <span className="text-small font-semibold text-dark-pink">
            Reservation #{reservation._id}
          </span>
          <h1 className="text-h2 font-bold text-black mt-1">
            {reservation.coworkingSpace?.name || "Co-working Space"}
          </h1>
        </div>
        <span className="self-start sm:self-center px-3 py-1 rounded-full text-small font-semibold bg-light-pink text-dark-pink">
          {isOwner ? "Host" : canManage ? "Admin" : "Co-booker"}
        </span>
      </div>

      {editError && (
        <div className="p-3 rounded-button bg-red-50 border border-red-300 text-small text-red-700">
          {editError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body">
        <div>
          <p className="text-small text-black/60">Reserve Date</p>
          <p className="font-bold text-black">
            {formatEnglishDate(reservation.reserveDate)} (
            {reservation.reserveDate})
          </p>
        </div>
        <div>
          <p className="text-small text-black/60">Operating Hours</p>
          <p className="font-semibold text-black">
            {reservation.coworkingSpace?.openTime} –{" "}
            {reservation.coworkingSpace?.closeTime}
          </p>
        </div>
        <div>
          <p className="text-small text-black/60">Address</p>
          <p className="text-black">{reservation.coworkingSpace?.address}</p>
        </div>
        <div>
          <p className="text-small text-black/60">Host</p>
          <p className="text-black">
            {reservation.user?.name} ({reservation.user?.email})
          </p>
        </div>
      </div>

      {isEditing && canManage && (
        <form
          onSubmit={handleUpdateDate}
          className="border-t border-dark-gray pt-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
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
              className="h-10 w-full justify-center"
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
              className="h-10 w-full justify-center"
            >
              {isSaving ? "Saving..." : "Save Date"}
            </Button>
          </div>
        </form>
      )}

      {canManage && !isEditing && (
        <div className="border-t border-dark-gray pt-4 grid grid-cols-2 gap-3">
          <Button
            type="button"
            fullRound
            hideShadow
            color="white"
            className="h-10 w-full justify-center"
            onClick={() => setIsEditing(true)}
          >
            Change Date
          </Button>
          <Button
            type="button"
            fullRound
            hideShadow
            className="h-10 w-full justify-center"
            onClick={onOpenCancelModal}
          >
            Cancel Reservation
          </Button>
        </div>
      )}
    </div>
  );
}
