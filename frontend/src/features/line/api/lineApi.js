import api from "../../../lib/axios";

export const createLinkCode = async () => {
    const response = await api.post("/line/link-code");
    return response.data;
};

export const getAddLineLink = async () => {
    const response = await api.get("/line/add-friend");
    return response.data;
};
