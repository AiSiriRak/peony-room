import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { ConfirmModal } from "../../components/ConfirmModal";

import { useAuth } from "../../features/auth";
import {
  useReservationDetail,
  ReservationSpaceCard,
  AttendeeListCard,
  InvitationListCard,
} from "../../features/reservations";

function ReservationDetailPage() {
  const { reserveId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    reservation,
    isLoading,
    error,
    refreshError,
    refetch,
    editReservation,
    cancelReservation,
    inviteCobooker,
    removeInvitation,
  } = useReservationDetail(reserveId);

  useEffect(() => {
    const handleFocus = () => refetch({ silent: true });
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [refetch]);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [inviteToRemove, setInviteToRemove] = useState(null);
  const [isRemovingInvite, setIsRemovingInvite] = useState(false);
  const [removeInviteError, setRemoveInviteError] = useState("");

  if (isLoading) {
    return (
      <div className="w-full px-6 py-8">
        <p className="text-body text-black/70">
          Loading reservation details...
        </p>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-start gap-4">
        <p className="text-body text-red">
          {error || "Reservation not found."}
        </p>
        <Button fullRound hideShadow onClick={() => navigate("/reservations")}>
          Back to Reservations
        </Button>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isOwner =
    Boolean(currentUserId) &&
    String(reservation.user?._id || reservation.user) === String(currentUserId);
  const canManage = isOwner || user?.role === "admin";

  const handleConfirmDelete = async () => {
    try {
      setDeleteError("");
      setIsDeleting(true);
      await cancelReservation();
      navigate("/reservations");
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message || "Failed to cancel reservation."
      );
      setIsDeleting(false);
    }
  };

  const handleConfirmRemoveInvite = async () => {
    if (!inviteToRemove) return;
    try {
      setRemoveInviteError("");
      setIsRemovingInvite(true);
      await removeInvitation(inviteToRemove.invitationId);
      setInviteToRemove(null);
    } catch (err) {
      setRemoveInviteError(
        err?.response?.data?.message || "Failed to remove invitation."
      );
    } finally {
      setIsRemovingInvite(false);
    }
  };

  return (
    <div className="w-full px-6 py-8 flex flex-col gap-8">
      {refreshError && (
        <div className="w-full rounded-card border border-dark-pink bg-light-pink p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-small text-dark-pink font-medium">
            Your change was saved, but the latest reservation data could not be
            reloaded.
          </p>
          <Button
            type="button"
            fullRound
            hideShadow
            color="white"
            className="shrink-0 self-start sm:self-center"
            onClick={() => refetch({ silent: true })}
          >
            Reload Data
          </Button>
        </div>
      )}

      {/* Section 1: Reservation & Space Detail Card */}
      <ReservationSpaceCard
        reservation={reservation}
        canManage={canManage}
        onSaveDate={editReservation}
        onOpenCancelModal={() => {
          setDeleteError("");
          setIsDeleteModalOpen(true);
        }}
      />

      {/* Section 2: Attendees List (Host + Co-bookers) */}
      <AttendeeListCard
        host={reservation.user}
        cobookers={reservation.cobooker}
        invitations={reservation.invitations}
        maximumCapacity={reservation.coworkingSpace?.maximumCapacity}
        canManage={canManage}
        onRequestRemoveCobooker={(payload) => {
          setRemoveInviteError("");
          setInviteToRemove(payload);
        }}
      />

      {/* Section 3: Invitations List */}
      <InvitationListCard
        invitations={reservation.invitations}
        canManage={canManage}
        onSendInvite={inviteCobooker}
        onRequestCancelInvite={(payload) => {
          setRemoveInviteError("");
          setInviteToRemove(payload);
        }}
      />

      {/* Cancel Reservation Modal (for Host / Admin) */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Cancel Reservation"
        message={`Are you sure you want to cancel this reservation?\nAll invitations associated with this booking will also be deleted.`}
        confirmLabel="Cancel Reservation"
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => setIsDeleteModalOpen(false)}
      />

      {/* Remove Co-booker / Cancel Invite Modal (for Host / Admin) */}
      <ConfirmModal
        isOpen={Boolean(inviteToRemove)}
        title={
          inviteToRemove?.type === "cobooker"
            ? "Remove Co-booker"
            : "Cancel Invitation"
        }
        message={
          inviteToRemove?.type === "cobooker"
            ? `Remove "${inviteToRemove?.label}" from this reservation?\nTheir accepted invitation will be deleted.`
            : `Cancel the pending invitation sent to "${inviteToRemove?.label}"?`
        }
        confirmLabel={
          inviteToRemove?.type === "cobooker"
            ? "Remove Co-booker"
            : "Cancel Invitation"
        }
        isLoading={isRemovingInvite}
        error={removeInviteError}
        onConfirm={handleConfirmRemoveInvite}
        onClose={() => setInviteToRemove(null)}
      />
    </div>
  );
}

export default ReservationDetailPage;
