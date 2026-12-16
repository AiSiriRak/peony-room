import { useEffect, useState } from "react";

import {
    getCoworkingSpaces,
    getCoworkingSpaceById,
} from "../api/coworkingSpaceApi";

// Fetch paginated & filtered list of Co-working Spaces
export function useCoworkingSpaces({
    name,
    minCapacity,
    openAfter,
    openBefore,
    closeAfter,
    closeBefore,
    sort,
    page,
} = {}) {
    const [spaces, setSpaces] = useState([]);
    const [pagination, setPagination] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        async function fetchSpaces() {
            try {
                setIsLoading(true);
                setError(null);

                const params = {};
                if (name) params.name = name;
                if (minCapacity) params["maximumCapacity[gte]"] = minCapacity;
                if (openAfter) params["openTime[gte]"] = openAfter;
                if (openBefore) params["openTime[lte]"] = openBefore;
                if (closeAfter) params["closeTime[gte]"] = closeAfter;
                if (closeBefore) params["closeTime[lte]"] = closeBefore;
                if (sort) params.sort = sort;
                if (page) params.page = page;

                const response = await getCoworkingSpaces(params);

                if (isMounted) {
                    setSpaces(response.data || []);
                    setPagination(response.pagination || {});
                }
            } catch (err) {
                if (isMounted) setError(err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }

        fetchSpaces();

        return () => {
            isMounted = false;
        };
    }, [
        name,
        minCapacity,
        openAfter,
        openBefore,
        closeAfter,
        closeBefore,
        sort,
        page,
    ]);

    return { spaces, pagination, isLoading, error };
}

// Fetch a single Co-working Space by ID (with reservations)
export function useCoworkingSpace(spaceId) {
    const [space, setSpace] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        async function fetchSpace() {
            try {
                setIsLoading(true);
                setError(null);

                const data = await getCoworkingSpaceById(spaceId);

                if (isMounted) {
                    setSpace(data);
                }
            } catch (err) {
                if (isMounted) setError(err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }

        if (spaceId) {
            fetchSpace();
        }

        return () => {
            isMounted = false;
        };
    }, [spaceId]);

    return { space, isLoading, error };
}
