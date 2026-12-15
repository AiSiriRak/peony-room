import { useEffect, useState } from "react";
import { getCoworkingSpaces } from "../api/coworkingSpaceApi";

export function useCoworkingSpaces({
  name,
  minCapacity,
  openAfter,
  openBefore,
  closeAfter,
  closeBefore,
  sort,
  page,
}) {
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
      } catch (error) {
        if (isMounted) setError(error);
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