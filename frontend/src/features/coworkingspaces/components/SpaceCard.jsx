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
      className="bg-white rounded-card overflow-hidden flex flex-col justify-between border border-dark-pink cursor-pointer"
    >
      <div className="p-5 flex flex-row gap-2 justify-between">
        {/* Space Name and Address */}
        <div className="flex flex-col p-1">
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

        {/* Link action */}
        <div className="flex flex-col items-stretch shrink-0 self-end gap-2">
          <Button
            fullRound
            hideShadow
            onClick={(e) => {
              e.stopPropagation();
              handleBookSpace();
            }}
          >
            Book Space
          </Button>
          <Button
            fullRound
            hideShadow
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
