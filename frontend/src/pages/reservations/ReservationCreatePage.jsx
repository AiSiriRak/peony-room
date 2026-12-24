import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";

import {
  useReservationCreate,
  ReservationSpaceSummary,
  ReservationDateField,
} from "../../features/reservations";

import ArrowLeftIcon from "../../assets/images/ArrowLeft.svg";

function ReservationCreatePage() {
  const { spaceId } = useParams();
  const navigate = useNavigate();

  const {
    space,
    isLoadingSpace,
    reserveDate,
    todayStr,
    upcomingReservedDates,
    isSelectedDateBlocked,
    isSubmitting,
    error,
    handleDateChange,
    handleSubmit,
  } = useReservationCreate(spaceId);

  if (isLoadingSpace) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-center text-body text-black/60">
        Loading co-working space...
      </div>
    );
  }

  if (!space) {
    return (
      <div className="w-full px-6 py-8 flex flex-col items-start gap-4">
        <p className="text-body text-red">
          {error || "Co-working space not found."}
        </p>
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

  return (
    <div className="w-full px-4 sm:px-8 py-8">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start gap-4">
        <button
          type="button"
          onClick={() => navigate(`/coworking-spaces/${spaceId}`)}
          className="h-10 px-4 rounded-button border border-dark-pink bg-white text-small font-semibold text-dark-pink hover:bg-light-pink transition cursor-pointer flex items-center gap-2 shrink-0"
        >
          <img
            src={ArrowLeftIcon}
            alt="Back"
            className="w-4 h-4 object-contain"
          />
          <span>Back</span>
        </button>

        <div className="w-full max-w-3xl bg-white border border-dark-gray rounded-card p-6 flex flex-col gap-6">
          <div>
            <h1 className="text-h2 font-bold text-dark-pink">
              Book Co-working Space
            </h1>
            <ReservationSpaceSummary space={space} />
          </div>

          {error && (
            <div className="p-3 rounded-button bg-red-50 border border-red-300 text-small text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <ReservationDateField
              reserveDate={reserveDate}
              todayStr={todayStr}
              upcomingReservedDates={upcomingReservedDates}
              isBlocked={isSelectedDateBlocked}
              onChange={handleDateChange}
            />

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
                disabled={isSubmitting || isSelectedDateBlocked || !reserveDate}
                className="h-10 w-full justify-center"
              >
                {isSubmitting ? "Booking..." : "Confirm Booking"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReservationCreatePage;
