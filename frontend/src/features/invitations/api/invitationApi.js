import api from "../../../lib/axios";

const INVITATIONS_BASE = "/invitations";
const RESERVATIONS_BASE = "/reservations";

export const getInvitations = async () => {
    const response = await api.get(INVITATIONS_BASE);
    return response.data.data;
};

export const sendInvitation = async (reservationId, email) => {
    const response = await api.post(
        `${RESERVATIONS_BASE}/${reservationId}/invitations`,
        { email }
    );
    return response.data.data;
};

export const respondToInvitation = async (invitationId, status) => {
    const response = await api.put(`${INVITATIONS_BASE}/${invitationId}`, {
        status,
    });
    return response.data.data;
};

export const deleteInvitation = async (invitationId) => {
    const response = await api.delete(`${INVITATIONS_BASE}/${invitationId}`);
    return response.data.data;
};
