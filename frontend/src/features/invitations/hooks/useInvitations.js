import { useState, useEffect, useCallback } from "react";

import { getInvitations } from "../api/invitationApi";

export function useInvitations() {
    const [invitations, setInvitations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadInvitations = async () => {
            try {
                const data = await getInvitations();
                if (isMounted) {
                    setInvitations(Array.isArray(data) ? data : []);
                    setError(null);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                            "Failed to load invitations."
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadInvitations();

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
            const data = await getInvitations();
            setInvitations(Array.isArray(data) ? data : []);
        } catch (err) {
            if (!silent) {
                setError(
                    err.response?.data?.message || "Failed to load invitations."
                );
            }
        } finally {
            if (!silent) {
                setIsLoading(false);
            }
        }
    }, []);

    return {
        invitations,
        isLoading,
        error,
        refetch,
    };
}
