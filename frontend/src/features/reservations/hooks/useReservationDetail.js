import { useState, useEffect, useCallback } from "react";
import {
    getReservation,
    updateReservation,
    deleteReservation,
    sendInvitation,
    deleteInvitation,
    respondToInvitation,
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
        await fetchReservation();
        return updated;
    };

    const cancelReservation = async () => {
        await deleteReservation(reserveId);
        setReservation(null);
    };

    const inviteCobooker = async (email) => {
        const created = await sendInvitation(reserveId, email);
        await fetchReservation();
        return created;
    };

    const removeInvitation = async (invitationId) => {
        await deleteInvitation(invitationId);
        await fetchReservation();
    };

    const respondInvitation = async (invitationId, status) => {
        const updated = await respondToInvitation(invitationId, status);
        await fetchReservation();
        return updated;
    };

    return {
        reservation,
        isLoading,
        error,
        refetch: fetchReservation,
        editReservation,
        cancelReservation,
        inviteCobooker,
        removeInvitation,
        respondInvitation,
    };
}
