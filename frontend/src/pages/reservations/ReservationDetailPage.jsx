import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { ConfirmModal } from "../../components/ConfirmModal";

import { useAuth } from "../../features/auth";
import { useReservationDetail } from "../../features/reservations";

function ReservationDetailPage() {
  const { reserveId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    reservation,
    isLoading,
    error,
    editReservation,
    cancelReservation,
    removeInvitation,
  } = useReservationDetail(reserveId);

  const [isEditing, setIsEditing] = useState(false);
  const [reserveDate, setReserveDate] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [inviteToRemove, setInviteToRemove] = useState(null); // { label, invitationId, type }
  const [isRemovingInvite, setIsRemovingInvite] = useState(false);

  const todayStr = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    if (reservation?.reserveDate) {
      setReserveDate(reservation.reserveDate);
    }
  }, [reservation]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center text-body text-black/60">
        Loading reservation details...
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 flex flex-col items-center gap-4">
        <p className="text-body text-red-700">
          {error || "Reservation not found."}
        </p>
        <Link to="/reservations">
          <Button fullRound hideShadow className="h-10 justify-center">
            Back to Reservations
          </Button>
        </Link>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isOwner = (reservation.user?._id || reservation.user) === currentUserId;
  const canManage = isOwner || user?.role === "admin";

  const handleUpdateDate = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setActionError("");
      await editReservation({ reserveDate });
      setIsEditing(false);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to update reservation date."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await cancelReservation();
      navigate("/reservations");
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to cancel reservation."
      );
      setIsDeleteModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmRemoveInvite = async () => {
    if (!inviteToRemove) return;
    try {
      setIsRemovingInvite(true);
      setActionError("");
      await removeInvitation(inviteToRemove.invitationId);
      setInviteToRemove(null);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to remove invitation."
      );
      setInviteToRemove(null);
    } finally {
      setIsRemovingInvite(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
      <div>
        <Link
          to="/reservations"
          className="text-small font-semibold text-dark-pink hover:underline"
        >
          &larr; Back to Reservations
        </Link>
      </div>

      {actionError && (
        <div className="p-3 rounded-button bg-red-50 border border-red-300 text-small text-red-700">
          {actionError}
        </div>
      )}

      {/* Main Reservation Card */}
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
            {isOwner ? "Host" : user?.role === "admin" ? "Admin" : "Co-booker"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body">
          <div>
            <p className="text-small text-black/60">Reserve Date</p>
            <p className="font-bold text-black">{reservation.reserveDate}</p>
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

        {/* Inline Edit Date Form */}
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
                min={todayStr}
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
                  setActionError("");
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

        {/* Host / Admin Action Buttons */}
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
              onClick={() => setIsDeleteModalOpen(true)}
            >
              Cancel Reservation
            </Button>
          </div>
        )}
      </div>

      {/* Co-bookers & Invitations Card */}
      <div className="bg-white border border-dark-gray rounded-card p-6 flex flex-col gap-4">
        <h2 className="text-h3 font-bold text-dark-pink">
          Co-bookers &amp; Invitations
        </h2>

        <div>
          <p className="text-small font-semibold text-black mb-2">
            Confirmed Co-bookers ({reservation.cobooker?.length || 0} /{" "}
            {reservation.coworkingSpace?.maximumCapacity
              ? reservation.coworkingSpace.maximumCapacity - 1
              : "—"}
            )
          </p>

          {reservation.cobooker?.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {reservation.cobooker.map((member) => {
                const acceptedInvite = reservation.invitations?.find(
                  (inv) =>
                    (inv.recipient?._id || inv.recipient) === member._id &&
                    inv.status === "accepted"
                );

                return (
                  <li
                    key={member._id}
                    className="px-4 py-2 rounded-button bg-gray/50 text-small flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-black block truncate">
                        {member.name}
                      </span>
                      <span className="text-black/70 block truncate">
                        {member.email}
                      </span>
                    </div>

                    {canManage && acceptedInvite && (
                      <Button
                        type="button"
                        fullRound
                        hideShadow
                        color="white"
                        className="h-10 shrink-0 justify-center"
                        onClick={() =>
                          setInviteToRemove({
                            label: member.name || member.email,
                            invitationId: acceptedInvite._id,
                            type: "cobooker",
                          })
                        }
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-small text-black/60">No co-bookers yet.</p>
          )}
        </div>

        {reservation.invitations?.length > 0 && (
          <div className="border-t border-dark-gray pt-4">
            <p className="text-small font-semibold text-black mb-2">
              Invitations ({reservation.invitations.length})
            </p>
            <ul className="flex flex-col gap-2">
              {reservation.invitations.map((inv) => (
                <li
                  key={inv._id}
                  className="px-4 py-2 rounded-button border border-dark-gray text-small flex items-center justify-between gap-3"
                >
                  <span className="truncate">
                    To:{" "}
                    <strong>
                      {inv.recipient?.name || inv.recipient?.email}
                    </strong>
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-light-pink text-dark-pink font-semibold capitalize">
                      {inv.status}
                    </span>

                    {canManage && inv.status === "pending" && (
                      <Button
                        type="button"
                        fullRound
                        hideShadow
                        color="white"
                        className="h-10 justify-center"
                        onClick={() =>
                          setInviteToRemove({
                            label:
                              inv.recipient?.name ||
                              inv.recipient?.email ||
                              "recipient",
                            invitationId: inv._id,
                            type: "pending",
                          })
                        }
                      >
                        Cancel Invite
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Cancel Reservation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Cancel Reservation"
        message="Are you sure you want to cancel this reservation? All invitations associated with this booking will also be permanently deleted."
        confirmText={isDeleting ? "Cancelling..." : "Yes, Cancel"}
        cancelText="Keep Reservation"
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />

      {/* Remove Co-booker / Cancel Invite Modal */}
      <ConfirmModal
        isOpen={Boolean(inviteToRemove)}
        title={
          inviteToRemove?.type === "cobooker"
            ? "Remove Co-booker"
            : "Cancel Invitation"
        }
        message={
          inviteToRemove?.type === "cobooker"
            ? `Remove ${inviteToRemove?.label} from this reservation? Their accepted invitation will be deleted and they will lose access to this booking.`
            : `Cancel the pending invitation sent to ${inviteToRemove?.label}?`
        }
        confirmText={isRemovingInvite ? "Removing..." : "Confirm"}
        cancelText="Keep"
        onConfirm={handleConfirmRemoveInvite}
        onCancel={() => setInviteToRemove(null)}
      />
    </div>
  );
}

export default ReservationDetailPage;
