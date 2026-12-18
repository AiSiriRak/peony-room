import api from "../../../lib/axios";

const LINE_BASE = "/line";

export const createLinkCode = async () => {
    const response = await api.post(`${LINE_BASE}/link-code`);
    return response.data;
};

export const getAddLineLink = async () => {
    const response = await api.get(`${LINE_BASE}/add-friend`);
    return response.data;
};
