import { useState, useEffect, useCallback } from "react";

import {
    getReservations,
    createReservation,
    deleteReservation,
} from "../api/reservationApi";

export function useReservations() {
    const [reservations, setReservations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadReservations = async () => {
            try {
                const data = await getReservations();
                if (isMounted) {
                    setReservations(Array.isArray(data) ? data : []);
                    setError(null);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load reservations"
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadReservations();

        return () => {
            isMounted = false;
        };
    }, []);

    const refetch = useCallback(async ({ silent = false } = {}) => {
        try {
            if (!silent) {
                setIsLoading(true);
            }
            setError(null);
            const data = await getReservations();
            setReservations(Array.isArray(data) ? data : []);
        } catch (err) {
            if (!silent) {
                setError(
                    err.response?.data?.message || "Failed to load reservations"
                );
            }
        } finally {
            if (!silent) {
                setIsLoading(false);
            }
        }
    }, []);

    const addReservation = async (spaceId, reserveData) => {
        const created = await createReservation(spaceId, reserveData);
        setReservations((prev) => [created, ...prev]);
        return created;
    };

    const removeReservation = async (reserveId) => {
        await deleteReservation(reserveId);
        setReservations((prev) => prev.filter((r) => r._id !== reserveId));
    };

    return {
        reservations,
        isLoading,
        error,
        refetch,
        addReservation,
        removeReservation,
    };
}
