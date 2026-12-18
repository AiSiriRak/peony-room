import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { ConfirmModal } from "../../components/ConfirmModal";

import { useAuth } from "../../features/auth";
import {
  useCoworkingSpace,
  deleteCoworkingSpace,
  SpaceReservationCard,
} from "../../features/coworkingspaces";

import LoadingIcon from "../../assets/images/Loading.svg";

function CoworkingSpaceDetailPage() {
  const navigate = useNavigate();
  const { spaceId } = useParams();
  const { user, isAuthenticated } = useAuth();

  const { space, isLoading, error } = useCoworkingSpace(spaceId);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const currentUserId = user?._id || user?.id || null;
  const isAdmin = user?.role === "admin";
  const resolvedSpaceId = space?._id || space?.id || spaceId;

  const handleBookClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    navigate(`/coworking-spaces/${resolvedSpaceId}/book`);
  };

  const handleConfirmDelete = async () => {
    try {
      setDeleteError("");
      setIsDeleting(true);
      await deleteCoworkingSpace(resolvedSpaceId);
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
    <div className="w-full px-16 py-12 flex flex-col gap-8">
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
                    navigate(`/coworking-spaces/${resolvedSpaceId}/edit`)
                  }
                >
                  Edit Space
                </Button>
                <Button
                  fullRound
                  hideShadow
                  color="white"
                  onClick={() => {
                    setDeleteError("");
                    setIsDeleteModalOpen(true);
                  }}
                >
                  Delete Space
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

      {/* Delete Confirmation Pop-up */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Co-working Space"
        message={`Are you sure you want to delete\n"${space.name}"?\nThis action cannot be undone.`}
        confirmLabel="Delete Space"
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}

export default CoworkingSpaceDetailPage;
