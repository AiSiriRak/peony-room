import api from "../../../lib/axios";

const COWORKINGSPACES_BASE = "/coworking-spaces";
const RESERVATIONS_BASE = "/reservations";

export const getReservations = async () => {
    const response = await api.get(`${RESERVATIONS_BASE}`);
    return response.data.data;
};

export const getReservation = async (reservationId) => {
    const response = await api.get(`${RESERVATIONS_BASE}/${reservationId}`);
    return response.data.data;
};

export const createReservation = async (coworkingSpaceId, reserveData) => {
    const response = await api.post(
        `${COWORKINGSPACES_BASE}/${coworkingSpaceId}/reservations`,
        reserveData
    );
    return response.data.data;
};

export const updateReservation = async (reservationId, reserveData) => {
    const response = await api.put(
        `${RESERVATIONS_BASE}/${reservationId}`,
        reserveData
    );
    return response.data.data;
};

export const deleteReservation = async (reservationId) => {
    const response = await api.delete(`${RESERVATIONS_BASE}/${reservationId}`);
    return response.data.data;
};
