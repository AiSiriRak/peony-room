import api from "../../../lib/axios";

export const getCoworkingSpaces = async (params = {}) => {
    const response = await api.get("/coworking-spaces", { params });
    return response.data;
};

export const getCoworkingSpaceById = async (coworkingSpaceId) => {
    const response = await api.get(`/coworking-spaces/${coworkingSpaceId}`);
    return response.data.data;
};

export const createCoworkingSpace = async (spaceData) => {
    const response = await api.post("/coworking-spaces", spaceData);
    return response.data.data;
};

export const updateCoworkingSpace = async (coworkingSpaceId, spaceData) => {
    const response = await api.put(
        `/coworking-spaces/${coworkingSpaceId}`,
        spaceData
    );
    return response.data.data;
};

export const deleteCoworkingSpace = async (coworkingSpaceId) => {
    const response = await api.delete(`/coworking-spaces/${coworkingSpaceId}`);
    return response.data.success;
};
