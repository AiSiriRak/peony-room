import api from "../../../lib/axios";

export const getMyInvitations = async () => {
    const response = await api.get("/invitations");
    return response.data.data || [];
};
