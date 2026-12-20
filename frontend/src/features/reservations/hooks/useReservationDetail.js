import { useState, useEffect, useCallback } from "react";

import {
    getReservation,
    updateReservation,
    deleteReservation,
} from "../api/reservationApi";
import {
    sendInvitation,
    deleteInvitation,
} from "../../invitations/api/invitationApi";

export function useReservationDetail(reserveId) {
    const [reservation, setReservation] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!reserveId) return;

        let isMounted = true;

        const loadReservation = async () => {
            try {
                const data = await getReservation(reserveId);
                if (isMounted) {
                    setReservation(data);
                    setError(null);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load reservation"
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadReservation();

        return () => {
            isMounted = false;
        };
    }, [reserveId]);

    const refetch = useCallback(
        async ({ silent = false } = {}) => {
            if (!reserveId) return;
            try {
                if (!silent) {
                    setIsLoading(true);
                }
                setError(null);
                const data = await getReservation(reserveId);
                setReservation(data);
            } catch (err) {
                if (!silent) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load reservation"
                    );
                }
            } finally {
                if (!silent) {
                    setIsLoading(false);
                }
            }
        },
        [reserveId]
    );

    const editReservation = async (reserveData) => {
        const updated = await updateReservation(reserveId, reserveData);
        await refetch();
        return updated;
    };

    const cancelReservation = async () => {
        await deleteReservation(reserveId);
        setReservation(null);
    };

    const inviteCobooker = async (email) => {
        const created = await sendInvitation(reserveId, email);
        await refetch();
        return created;
    };

    const removeInvitation = async (invitationId) => {
        await deleteInvitation(invitationId);
        await refetch();
    };

    return {
        reservation,
        isLoading,
        error,
        refetch,
        editReservation,
        cancelReservation,
        inviteCobooker,
        removeInvitation,
    };
}
