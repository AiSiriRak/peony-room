import { useNavigate } from "react-router-dom";

import { Button } from "../../../components/Button";

function SpaceCard({ space }) {
  const navigate = useNavigate();

  const spaceId = space._id || space.id;

  const handleBookSpace = () => {
    navigate(`/coworking-spaces/${spaceId}/book`);
  };

  const handleViewDetails = () => {
    navigate(`/coworking-spaces/${spaceId}`);
  };

  return (
    <article
      onClick={handleViewDetails}
      className="bg-white rounded-card overflow-hidden flex flex-col justify-between border border-dark-pink cursor-pointer hover:border-primary-pink transition"
    >
      <div className="p-5 flex-1 flex flex-col sm:flex-row justify-between gap-4">
        {/* Space Name and Details */}
        <div className="min-w-0 flex flex-col gap-1">
          <h2 className="text-h3 font-bold text-black line-clamp-1">
            {space.name}
          </h2>

          {space.address && (
            <p className="text-small text-black/75 line-clamp-2">
              {space.address}
            </p>
          )}

          {/* Space Details */}
          <div className="pt-2 flex flex-col gap-1 text-small text-black/80">
            {(space.openTime || space.closeTime) && (
              <p>
                <span className="font-semibold text-dark-pink">Hours:</span>{" "}
                {space.openTime || "—"} — {space.closeTime || "—"}
              </p>
            )}

            {space.telephoneNumber && (
              <p>
                <span className="font-semibold text-dark-pink">Tel:</span>{" "}
                {space.telephoneNumber}
              </p>
            )}

            {space.maximumCapacity != null && (
              <p>
                <span className="font-semibold text-dark-pink">Capacity:</span>{" "}
                {space.maximumCapacity} people
              </p>
            )}
          </div>
        </div>

        {/* Stacked Bottom-Right Actions */}
        <div className="shrink-0 w-full sm:w-auto flex flex-col items-stretch self-end gap-2">
          <Button
            type="button"
            fullRound
            hideShadow
            color="pink"
            className="w-full whitespace-nowrap px-5 justify-center"
            onClick={(e) => {
              e.stopPropagation();
              handleBookSpace();
            }}
          >
            Book Space
          </Button>
          <Button
            type="button"
            fullRound
            hideShadow
            color="white"
            className="w-full whitespace-nowrap px-5 justify-center"
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetails();
            }}
          >
            View Details
          </Button>
        </div>
      </div>
    </article>
  );
}

export default SpaceCard;
