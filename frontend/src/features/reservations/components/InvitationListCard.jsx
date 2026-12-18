import { useState } from "react";

import { Button } from "../../../components/Button";
import { TextInput } from "../../../components/TextInput";

import LoadingIcon from "../../../assets/images/Loading.svg";

const STATUS_PANEL_CLASSES = {
  accepted: "bg-status-accepted-bg text-status-accepted-text",
  pending: "bg-status-pending-bg text-status-pending-text",
  declined: "bg-status-declined-bg text-status-declined-text",
};

export function InvitationListCard({
  invitations = [],
  currentUserId,
  canManage,
  isRespondingInvite = false,
  onSendInvite,
  onRequestCancelInvite,
  onAcceptInvite,
  onRequestDeclineInvite,
}) {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setInviteError("Please enter a co-booker's registered email.");
      return;
    }

    try {
      setIsSending(true);
      setInviteError("");
      setInviteSuccess("");
      await onSendInvite(trimmed);
      setEmail("");
      setInviteSuccess(`Invitation sent to ${trimmed}.`);
    } catch (err) {
      setInviteError(
        err.response?.data?.message || "Failed to send invitation."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-h2 font-semibold text-dark-pink">
          Invitations ({invitations.length})
        </h2>
      </div>

      {/* Top Email Invite Box (Host / Admin only) */}
      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="w-full bg-white rounded-card border border-dark-pink p-5 sm:px-6 flex flex-col gap-2"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <TextInput
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="Enter co-booker's registered email"
              className="w-full h-10"
            />
            <Button
              type="submit"
              fullRound
              hideShadow
              disabled={isSending}
              className="h-10 shrink-0 justify-center px-6"
            >
              {isSending ? "Inviting..." : "Invite"}
            </Button>
          </div>

          {inviteError && <p className="text-small text-red">{inviteError}</p>}
          {inviteSuccess && (
            <p className="text-small text-dark-pink font-medium">
              {inviteSuccess}
            </p>
          )}
        </form>
      )}

      {/* Each Invitation Split Card: [ Full-Height Status Color | Name Email + Action ] */}
      {invitations.length > 0 ? (
        <div className="flex flex-col gap-3">
          {invitations.map((inv) => {
            const normalizedStatus = inv.status?.toLowerCase();
            const panelClasses =
              STATUS_PANEL_CLASSES[normalizedStatus] || "bg-gray text-black";

            const recipientId = inv.recipient?._id || inv.recipient;
            const isRecipient =
              Boolean(currentUserId && recipientId) &&
              String(recipientId) === String(currentUserId);
            const isPending = normalizedStatus === "pending";

            return (
              <div
                key={inv._id}
                className="w-full bg-white rounded-card border border-dark-pink overflow-hidden flex flex-col sm:flex-row items-stretch"
              >
                {/* Full-Height Left Colored Status Box */}
                <div
                  className={`sm:w-36 px-5 py-3 sm:py-5 border-b sm:border-b-0 sm:border-r border-dark-pink flex items-center justify-center shrink-0 ${panelClasses}`}
                >
                  <span className="text-body font-semibold capitalize">
                    {inv.status || "Pending"}
                  </span>
                </div>

                {/* Right Content Box */}
                <div className="flex-1 min-w-0 p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                    <span className="text-h3 font-bold text-black truncate">
                      {inv.recipient?.name || "Invited User"}
                    </span>
                    <span className="text-body text-dark-pink truncate">
                      {inv.recipient?.email}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  {isPending && (isRecipient || canManage) && (
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                      {/* Recipient Decision Buttons */}
                      {isRecipient && (
                        <>
                          <Button
                            type="button"
                            fullRound
                            hideShadow
                            disabled={isRespondingInvite}
                            className="whitespace-nowrap px-5"
                            onClick={() => onAcceptInvite?.(inv._id)}
                          >
                            {isRespondingInvite ? "Accepting..." : "Accept"}
                          </Button>
                          <Button
                            type="button"
                            fullRound
                            hideShadow
                            color="white"
                            disabled={isRespondingInvite}
                            className="whitespace-nowrap px-5"
                            onClick={() => onRequestDeclineInvite?.(inv)}
                          >
                            Decline
                          </Button>
                        </>
                      )}

                      {/* Host / Admin Cancel Invite Button */}
                      {canManage && !isRecipient && (
                        <Button
                          type="button"
                          fullRound
                          hideShadow
                          color="white"
                          className="whitespace-nowrap"
                          onClick={() =>
                            onRequestCancelInvite({
                              label:
                                inv.recipient?.name ||
                                inv.recipient?.email ||
                                "recipient",
                              invitationId: inv._id,
                              type: "pending",
                            })
                          }
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="w-full bg-white rounded-card border border-dark-pink p-10 sm:p-12 flex flex-col items-center justify-center gap-8">
          <img
            src={LoadingIcon}
            alt="No invitations"
            className="w-48 h-48 object-contain"
          />
          <p className="text-body text-black/70">No invitations sent yet.</p>
        </div>
      )}
    </section>
  );
}
