import { useState } from "react";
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
    editReservation,
    cancelReservation,
    inviteCobooker,
    removeInvitation,
    respondInvitation,
  } = useReservationDetail(reserveId);

  const [actionSuccess, setActionSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [inviteToRemove, setInviteToRemove] = useState(null);
  const [isRemovingInvite, setIsRemovingInvite] = useState(false);
  const [removeInviteError, setRemoveInviteError] = useState("");

  const [isRespondingInvite, setIsRespondingInvite] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);
  const [declineError, setDeclineError] = useState("");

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

  const pendingInvitation = reservation.invitations?.find(
    (inv) =>
      String(inv.recipient?._id || inv.recipient) === String(currentUserId) &&
      inv.status?.toLowerCase() === "pending"
  );

  const handleAcceptInvitation = async (invitationId) => {
    try {
      setIsRespondingInvite(true);
      setActionError("");
      setActionSuccess("");
      await respondInvitation(invitationId, "accepted");
      setActionSuccess("Invitation accepted! You are now a co-booker.");
    } catch (err) {
      setActionError(
        err?.response?.data?.message || "Failed to accept invitation."
      );
    } finally {
      setIsRespondingInvite(false);
    }
  };

  const handleConfirmDeclineInvitation = async () => {
    if (!pendingInvitation) return;
    try {
      setDeclineError("");
      setIsRespondingInvite(true);
      await respondInvitation(pendingInvitation._id, "declined");
      setIsDeclineModalOpen(false);
      navigate("/invitations");
    } catch (err) {
      setDeclineError(
        err?.response?.data?.message || "Failed to decline invitation."
      );
    } finally {
      setIsRespondingInvite(false);
    }
  };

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
      {actionError && (
        <div className="p-4 rounded-card bg-red-50 border border-red-300 text-body text-red">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div className="p-4 rounded-card bg-white border border-dark-pink text-body text-dark-pink font-medium">
          {actionSuccess}
        </div>
      )}

      {/* Section 1: Reservation & Space Detail Card */}
      <ReservationSpaceCard
        reservation={reservation}
        canManage={canManage}
        pendingInvitation={pendingInvitation}
        isRespondingInvite={isRespondingInvite}
        onAcceptInvite={handleAcceptInvitation}
        onOpenDeclineModal={() => {
          setDeclineError("");
          setIsDeclineModalOpen(true);
        }}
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
        currentUserId={currentUserId}
        canManage={canManage}
        isRespondingInvite={isRespondingInvite}
        onSendInvite={inviteCobooker}
        onRequestCancelInvite={(payload) => {
          setRemoveInviteError("");
          setInviteToRemove(payload);
        }}
        onAcceptInvite={handleAcceptInvitation}
        onRequestDeclineInvite={() => {
          setDeclineError("");
          setIsDeclineModalOpen(true);
        }}
      />

      {/* Decline Invitation Modal (for Recipient) */}
      <ConfirmModal
        isOpen={isDeclineModalOpen}
        title="Decline Invitation"
        message={`Are you sure you want to decline this invitation to\n"${
          reservation.coworkingSpace?.name || "this co-working space"
        }"?`}
        confirmLabel="Decline"
        cancelLabel="Keep"
        isLoading={isRespondingInvite}
        error={declineError}
        onConfirm={handleConfirmDeclineInvitation}
        onClose={() => setIsDeclineModalOpen(false)}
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
