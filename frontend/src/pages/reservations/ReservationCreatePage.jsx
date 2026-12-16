import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../../lib/axios";
import { Button } from "../../components/Button";

import { createReservation } from "../../features/reservations";

function ReservationCreatePage() {
  const { spaceId } = useParams();
  const navigate = useNavigate();

  const [space, setSpace] = useState(null);
  const [isLoadingSpace, setIsLoadingSpace] = useState(true);
  const [reserveDate, setReserveDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const todayStr = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    const fetchSpace = async () => {
      try {
        setIsLoadingSpace(true);
        const res = await api.get(`/coworking-spaces/${spaceId}`);
        setSpace(res.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load co-working space details."
        );
      } finally {
        setIsLoadingSpace(false);
      }
    };
    fetchSpace();
  }, [spaceId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reserveDate) {
      setError("Please select a reservation date.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      const created = await createReservation(spaceId, { reserveDate });
      navigate(`/reservations/${created._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create reservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingSpace) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10 text-center text-body text-black/60">
        Loading co-working space...
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to={`/coworking-spaces/${spaceId}`}
          className="text-small font-semibold text-dark-pink hover:underline"
        >
          &larr; Back to Co-working Space
        </Link>
      </div>

      <div className="bg-white border border-dark-gray rounded-card p-6 flex flex-col gap-6">
        <div>
          <h1 className="text-h2 font-bold text-dark-pink">
            Book Co-working Space
          </h1>
          {space && (
            <div className="mt-3 p-4 rounded-button bg-light-pink/50 border border-dark-pink/20 flex flex-col gap-1">
              <p className="text-body font-bold text-black">{space.name}</p>
              <p className="text-small text-black/70">{space.address}</p>
              <p className="text-small text-black/70">
                Hours: {space.openTime} – {space.closeTime} &bull; Max Capacity:{" "}
                {space.maximumCapacity}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-button bg-red-50 border border-red-300 text-small text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="reserveDate"
              className="text-small font-semibold text-black"
            >
              Reservation Date
            </label>
            <input
              id="reserveDate"
              type="date"
              min={todayStr}
              value={reserveDate}
              onChange={(e) => setReserveDate(e.target.value)}
              required
              className="h-10 px-4 rounded-full border border-dark-pink bg-white text-body text-black focus:outline-none focus:ring-2 focus:ring-primary-pink"
            />
            <p className="text-small text-black/60">
              Each co-working space accepts 1 full-day reservation per date.
            </p>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-2">
            <Button
              type="button"
              fullRound
              hideShadow
              color="white"
              className="h-10 w-full justify-center"
              onClick={() => navigate(`/coworking-spaces/${spaceId}`)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              fullRound
              hideShadow
              disabled={isSubmitting}
              className="h-10 w-full justify-center"
            >
              {isSubmitting ? "Booking..." : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReservationCreatePage;
