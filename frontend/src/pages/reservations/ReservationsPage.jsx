import { Link } from "react-router-dom";

import { Button } from "../../components/Button";

import { useAuth } from "../../features/auth";
import { useReservations } from "../../features/reservations";

function ReservationsPage() {
  const { user } = useAuth();
  const { reservations, isLoading, error } = useReservations();

  const currentUserId = user?._id || user?.id;
  const ownedCount = reservations.filter(
    (r) => (r.user?._id || r.user) === currentUserId
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h2 font-bold text-dark-pink">My Reservations</h1>
          <p className="text-small text-black/70 mt-1">
            {user?.role === "admin"
              ? `Viewing all ${reservations.length} reservations (Admin)`
              : `Hosted reservations: ${ownedCount} / 3 limit`}
          </p>
        </div>

        <Link to="/coworking-spaces" className="w-full sm:w-auto">
          <Button
            fullRound
            hideShadow
            className="h-10 w-full sm:w-auto justify-center"
          >
            Browse Co-working Spaces
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-button bg-red-50 border border-red-300 text-body text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-12 text-center text-body text-black/60">
          Loading reservations...
        </div>
      ) : reservations.length === 0 ? (
        <div className="bg-white border border-dark-gray rounded-card p-8 text-center flex flex-col items-center gap-4">
          <p className="text-body text-black/70 max-w-md">
            You don&apos;t have any reservations yet. Pick a co-working space to
            book your first session.
          </p>
          <Link to="/coworking-spaces">
            <Button fullRound hideShadow className="h-10 justify-center">
              Explore Spaces
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reservations.map((reservation) => {
            const isOwner =
              (reservation.user?._id || reservation.user) === currentUserId;

            return (
              <Link
                key={reservation._id}
                to={`/reservations/${reservation._id}`}
                className="bg-white border border-dark-gray hover:border-dark-pink rounded-card p-5 flex flex-col justify-between gap-4 transition"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-h3 font-bold text-dark-pink">
                      {reservation.coworkingSpace?.name || "Co-working Space"}
                    </h2>
                    <span
                      className={`shrink-0 px-3 py-1 rounded-full text-small font-semibold ${
                        isOwner
                          ? "bg-light-pink text-dark-pink"
                          : "bg-gray text-black"
                      }`}
                    >
                      {isOwner ? "Host" : "Co-booker"}
                    </span>
                  </div>

                  <p className="text-small text-black/70">
                    {reservation.coworkingSpace?.address}
                  </p>
                </div>

                <div className="border-t border-dark-gray pt-3 flex items-center justify-between text-small">
                  <span className="font-semibold text-black">
                    Date: {reservation.reserveDate}
                  </span>
                  <span className="text-black/70">
                    {reservation.cobooker?.length || 0} co-booker(s)
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ReservationsPage;
