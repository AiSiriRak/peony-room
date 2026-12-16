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

    const fetchReservations = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getReservations();
            setReservations(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load reservations"
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const addReservation = async (coSpaceId, reserveData) => {
        const created = await createReservation(coSpaceId, reserveData);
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
        refetch: fetchReservations,
        addReservation,
        removeReservation,
    };
}
