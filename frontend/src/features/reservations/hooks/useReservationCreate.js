import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { getCoworkingSpaceById } from "../../coworkingspaces/api/coworkingSpaceApi";
import { createReservation } from "../api/reservationApi";
import {
    getTodayStr,
    formatEnglishDate,
    extractReservedDates,
} from "../utils/dateUtils";

export function useReservationCreate(spaceId) {
    const navigate = useNavigate();

    const [space, setSpace] = useState(null);
    const [isLoadingSpace, setIsLoadingSpace] = useState(true);
    const [reserveDate, setReserveDate] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const todayStr = getTodayStr();

    useEffect(() => {
        if (!spaceId) return;

        let isMounted = true;

        const fetchSpace = async () => {
            try {
                setIsLoadingSpace(true);
                const data = await getCoworkingSpaceById(spaceId);
                if (isMounted) {
                    setSpace(data);
                    setError("");
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load co-working space details."
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoadingSpace(false);
                }
            }
        };

        fetchSpace();

        return () => {
            isMounted = false;
        };
    }, [spaceId]);

    const reservedDatesSet = useMemo(
        () => extractReservedDates(space),
        [space]
    );

    const upcomingReservedDates = useMemo(
        () =>
            Array.from(reservedDatesSet)
                .filter((d) => d >= todayStr)
                .sort(),
        [reservedDatesSet, todayStr]
    );

    const isSelectedDateBlocked = Boolean(
        reserveDate && reservedDatesSet.has(reserveDate)
    );

    const handleDateChange = (selected) => {
        setReserveDate(selected);
        if (selected && reservedDatesSet.has(selected)) {
            setError(
                `This co-working space is already reserved on ${formatEnglishDate(
                    selected
                )}. Please choose another date.`
            );
        } else {
            setError("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!reserveDate) {
            setError("Please select a reservation date.");
            return;
        }
        if (reservedDatesSet.has(reserveDate)) {
            setError(
                "This co-working space is already reserved for the selected date."
            );
            return;
        }

        try {
            setIsSubmitting(true);
            setError("");
            const created = await createReservation(spaceId, { reserveDate });
            navigate(`/reservations/${created._id || created.id}`);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to create reservation."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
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
    };
}
