import api from "../../../lib/axios";

const COWORKINGSPACES_BASE = "/coworking-spaces";

export const getCoworkingSpaces = async (params = {}) => {
    const response = await api.get(`${COWORKINGSPACES_BASE}`, { params });
    return response.data;
};

export const getCoworkingSpaceById = async (coworkingSpaceId) => {
    const response = await api.get(
        `${COWORKINGSPACES_BASE}/${coworkingSpaceId}`
    );
    return response.data.data;
};

export const createCoworkingSpace = async (spaceData) => {
    const response = await api.post(`${COWORKINGSPACES_BASE}`, spaceData);
    return response.data.data;
};

export const updateCoworkingSpace = async (coworkingSpaceId, spaceData) => {
    const response = await api.put(
        `${COWORKINGSPACES_BASE}/${coworkingSpaceId}`,
        spaceData
    );
    return response.data.data;
};

export const deleteCoworkingSpace = async (coworkingSpaceId) => {
    const response = await api.delete(
        `${COWORKINGSPACES_BASE}/${coworkingSpaceId}`
    );
    return response.data.success;
};
