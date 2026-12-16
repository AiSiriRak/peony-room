import api from "../../../lib/axios";

export const getReservations = async () => {
    const response = await api.get("/reservations");
    return response.data.data;
};

export const getReservation = async (reservationId) => {
    const response = await api.get(`/reservations/${reservationId}`);
    return response.data.data;
};

export const createReservation = async (coworkingSpaceId, reserveData) => {
    const response = await api.post(
        `/coworking-spaces/${coworkingSpaceId}/reservations`,
        reserveData
    );
    return response.data.data;
};

export const updateReservation = async (reservationId, reserveData) => {
    const response = await api.put(
        `/reservations/${reservationId}`,
        reserveData
    );
    return response.data.data;
};

export const deleteReservation = async (reservationId) => {
    const response = await api.delete(`/reservations/${reservationId}`);
    return response.data.data;
};

// Used on ReservationDetailPage to create an invitation into the reservation
export const sendInvitation = async (reservationId, email) => {
    const response = await api.post(
        `/reservations/${reservationId}/invitations`,
        {
            email,
        }
    );
    return response.data.data;
};

// Used on ReservationDetailPage to respond to the invitation
export const respondToInvitation = async (invitationId, status) => {
    const response = await api.put(`/invitations/${invitationId}`, { status });
    return response.data.data;
};

// Used on ReservationDetailPage to remove a co-booker or cancel a pending invite
export const deleteInvitation = async (invitationId) => {
    const response = await api.delete(`/invitations/${invitationId}`);
    return response.data.data;
};
