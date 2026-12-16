import { useState, useEffect, useCallback } from "react";
import {
    getReservation,
    updateReservation,
    deleteReservation,
    deleteInvitation,
} from "../api/reservationApi";

export function useReservationDetail(reserveId) {
    const [reservation, setReservation] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchReservation = useCallback(async () => {
        if (!reserveId) return;
        try {
            setIsLoading(true);
            setError(null);
            const data = await getReservation(reserveId);
            setReservation(data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load reservation"
            );
        } finally {
            setIsLoading(false);
        }
    }, [reserveId]);

    useEffect(() => {
        fetchReservation();
    }, [fetchReservation]);

    const editReservation = async (reserveData) => {
        const updated = await updateReservation(reserveId, reserveData);
        await fetchReservation(); // Re-fetch so populated space, user, cobooker, and invitations stay intact
        return updated;
    };

    const cancelReservation = async () => {
        await deleteReservation(reserveId);
        setReservation(null);
    };

    const removeInvitation = async (invitationId) => {
        await deleteInvitation(invitationId);
        await fetchReservation(); // Refresh cobooker & invitations lists
    };

    return {
        reservation,
        isLoading,
        error,
        refetch: fetchReservation,
        editReservation,
        cancelReservation,
        removeInvitation,
    };
}
