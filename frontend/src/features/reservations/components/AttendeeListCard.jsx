import { Button } from "../../../components/Button";

export function AttendeeListCard({
  host,
  cobookers = [],
  invitations = [],
  maximumCapacity,
  canManage,
  onRequestRemoveCobooker,
}) {
  const totalAttendees = (host ? 1 : 0) + cobookers.length;

  return (
    <section className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-h2 font-semibold text-dark-pink">
          Attendees ({totalAttendees}
          {maximumCapacity ? ` / ${maximumCapacity}` : ""})
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {/* Host Split Card */}
        {host && (
          <div className="w-full bg-white rounded-card border border-dark-pink overflow-hidden flex flex-col sm:flex-row items-stretch">
            {/* Full-Height Left Colored Role Box */}
            <div className="sm:w-36 px-5 py-3 sm:py-5 bg-light-pink text-dark-pink border-b sm:border-b-0 sm:border-r border-dark-pink flex items-center justify-center shrink-0">
              <span className="text-body font-semibold">Host</span>
            </div>

            {/* Right Content Box */}
            <div className="flex-1 min-w-0 p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <span className="text-h3 font-bold text-black truncate">
                  {host.name}
                </span>
                <span className="text-body text-dark-pink truncate">
                  {host.email}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Co-booker Split Cards */}
        {cobookers.map((member) => {
          const acceptedInvite = invitations.find(
            (inv) =>
              String(inv.recipient?._id || inv.recipient) ===
                String(member._id) && inv.status === "accepted"
          );

          return (
            <div
              key={member._id}
              className="w-full bg-white rounded-card border border-dark-pink overflow-hidden flex flex-col sm:flex-row items-stretch"
            >
              {/* Full-Height Left Colored Role Box */}
              <div className="sm:w-36 px-5 py-3 sm:py-5 bg-gray text-black border-b sm:border-b-0 sm:border-r border-dark-pink flex items-center justify-center shrink-0">
                <span className="text-body font-semibold">Co-booker</span>
              </div>

              {/* Right Content Box */}
              <div className="flex-1 min-w-0 p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                  <span className="text-h3 font-bold text-black truncate">
                    {member.name}
                  </span>
                  <span className="text-body text-dark-pink truncate">
                    {member.email}
                  </span>
                </div>

                {canManage && acceptedInvite && (
                  <Button
                    type="button"
                    fullRound
                    hideShadow
                    color="white"
                    className="self-start sm:self-center shrink-0"
                    onClick={() =>
                      onRequestRemoveCobooker({
                        label: member.name || member.email,
                        invitationId: acceptedInvite._id,
                        type: "cobooker",
                      })
                    }
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
