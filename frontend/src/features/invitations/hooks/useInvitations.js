import { useState, useEffect, useCallback } from "react";
import { getMyInvitations } from "../api/invitationApi";

export function useInvitations() {
    const [invitations, setInvitations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchInvitations = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getMyInvitations();
            setInvitations(data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load invitations."
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInvitations();
    }, [fetchInvitations]);

    return {
        invitations,
        isLoading,
        error,
        refetch: fetchInvitations,
    };
}
