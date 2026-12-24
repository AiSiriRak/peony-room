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
    const [refreshError, setRefreshError] = useState(null);

    useEffect(() => {
        if (!reserveId) return;

        let isMounted = true;

        const loadReservation = async () => {
            try {
                const data = await getReservation(reserveId);
                if (isMounted) {
                    setReservation(data);
                    setError(null);
                    setRefreshError(null);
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
            if (!reserveId) return false;
            try {
                if (!silent) {
                    setIsLoading(true);
                    setError(null);
                }
                const data = await getReservation(reserveId);
                setReservation(data);
                setError(null);
                setRefreshError(null);
                return true;
            } catch (err) {
                const message =
                    err.response?.data?.message ||
                    "Failed to refresh reservation data.";
                if (silent) {
                    setRefreshError(message);
                } else {
                    setError(message);
                }
                return false;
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
        const refreshed = await refetch({ silent: true });
        return { updated, refreshed };
    };

    const cancelReservation = async () => {
        await deleteReservation(reserveId);
        setReservation(null);
    };

    const inviteCobooker = async (email) => {
        const created = await sendInvitation(reserveId, email);
        const refreshed = await refetch({ silent: true });
        return { created, refreshed };
    };

    const removeInvitation = async (invitationId) => {
        await deleteInvitation(invitationId);
        const refreshed = await refetch({ silent: true });
        return { refreshed };
    };

    return {
        reservation,
        isLoading,
        error,
        refreshError,
        refetch,
        editReservation,
        cancelReservation,
        inviteCobooker,
        removeInvitation,
    };
}
