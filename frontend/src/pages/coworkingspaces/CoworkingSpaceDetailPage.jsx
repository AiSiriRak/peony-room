import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import LoadingIcon from "../../assets/images/Loading.svg";
import { Button } from "../../components/Button";
import { useAuth } from "../../features/auth";
import {
  useCoworkingSpace,
  deleteCoworkingSpace,
  SpaceReservationCard,
} from "../../features/coworkingspaces";

function CoworkingSpaceDetailPage() {
  const navigate = useNavigate();
  const { coSpaceId } = useParams();
  const { user, isAuthenticated } = useAuth();

  const { space, isLoading, error } = useCoworkingSpace(coSpaceId);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const currentUserId = user?._id || user?.id || null;
  const isAdmin = user?.role === "admin";

  const handleBookClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    navigate(`/coworking-spaces/${space._id}/book`);
  };

  const handleDeleteSpace = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${space.name}"?`
    );
    if (!confirmed) return;

    try {
      setDeleteError("");
      setIsDeleting(true);
      await deleteCoworkingSpace(space._id);
      navigate("/coworking-spaces");
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message || "Failed to delete co-working space."
      );
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full px-6 py-8">
        <p className="text-body text-black/70">Loading co-working space...</p>
      </div>
    );
  }

  if (error || !space) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-start gap-4">
        <p className="text-body text-red">Co-working space not found.</p>
        <Button
          fullRound
          hideShadow
          onClick={() => navigate("/coworking-spaces")}
        >
          Back to Spaces
        </Button>
      </div>
    );
  }

  const reservations = space.reservations || [];

  return (
    <div className="w-full px-6 py-8 flex flex-col gap-8">
      {/* Section 1: Co-working Space Detail Card */}
      <section className="w-full bg-white rounded-card border border-dark-pink p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-h2 text-dark-pink font-bold">{space.name}</h1>

            <p className="text-h3">
              <span className="font-semibold">Address: </span>
              <span className="font-normal text-dark-pink">
                {space.address}
              </span>
            </p>

            <p className="text-h3">
              <span className="font-semibold">Tel: </span>
              <span className="font-normal text-dark-pink">
                {space.telephoneNumber}
              </span>
            </p>

            <p className="text-h3">
              <span className="font-semibold">Open Time: </span>
              <span className="font-normal text-dark-pink">
                {space.openTime} - {space.closeTime}
              </span>
            </p>

            <p className="text-h3">
              <span className="font-semibold">Maximum Capacity: </span>
              <span className="font-normal text-dark-pink">
                {space.maximumCapacity} people
              </span>
            </p>
          </div>

          <div className="flex flex-col items-stretch shrink-0 self-end gap-2">
            <Button fullRound hideShadow onClick={handleBookClick}>
              Book Space
            </Button>

            {isAdmin && (
              <>
                <Button
                  fullRound
                  hideShadow
                  color="white"
                  onClick={() =>
                    navigate(`/coworking-spaces/${space._id}/edit`)
                  }
                >
                  Edit Space
                </Button>
                <Button
                  fullRound
                  hideShadow
                  color="white"
                  disabled={isDeleting}
                  onClick={handleDeleteSpace}
                >
                  {isDeleting ? "Deleting..." : "Delete Space"}
                </Button>
              </>
            )}

            <Button
              fullRound
              hideShadow
              color="white"
              onClick={() => navigate("/coworking-spaces")}
            >
              Back to Spaces
            </Button>
          </div>
        </div>

        {deleteError && <p className="text-small text-red">{deleteError}</p>}
      </section>

      {/* Section 2: Reservations List */}
      <section className="w-full flex flex-col gap-4">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-h2 font-semibold text-dark-pink">
            Reservations ({reservations.length})
          </h2>
        </div>

        {reservations.length === 0 ? (
          <div className="w-full bg-white rounded-card border border-dark-pink p-10 sm:p-12 flex flex-col items-center justify-center gap-8">
            <img
              src={LoadingIcon}
              alt="No reservations"
              className="w-48 h-48 object-contain"
            />
            <p className="text-body text-black/70">
              No reservations for this co-working space yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {reservations.map((reservation) => (
              <SpaceReservationCard
                key={reservation._id}
                reservation={reservation}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CoworkingSpaceDetailPage;
