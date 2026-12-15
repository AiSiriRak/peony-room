// API
export {
    getCoworkingSpaces,
    getCoworkingSpaceById,
} from "./api/coworkingSpaceApi";

// Hooks
export {
    useCoworkingSpaces,
    useCoworkingSpace,
} from "./hooks/useCoworkingSpaces";

<<<<<<< HEAD
// Components
export { default as SpaceFilterBar } from "./components/SpaceFilterBar";
export { default as SpaceCard } from "./components/SpaceCard";
export { default as SpacePagination } from "./components/SpacePagination";
export { default as SpaceReservationCard } from "./components/SpaceReservationCard";
||||||| 52059f9
export const getCoworkingSpace = async (coworkingSpaceID) => {
  const response = await axios.get(`${BACKEND_URL}/${coworkingSpaceID}`);

  return response.data.data;
};
=======
export const getCoworkingSpace = async (coworkingSpaceID) => {
    const response = await axios.get(`${BACKEND_URL}/${coworkingSpaceID}`);

    return response.data.data;
};
>>>>>>> origin/feat/frontend/main
