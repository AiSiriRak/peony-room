import api from "../../../lib/axios";

export const getCoworkingSpaces = async (params = {}) => {
  const response = await api.get("/coworking-spaces", { params });
  return response.data;
};

export const getCoworkingSpaceById = async (coworkingSpaceId) => {
  const response = await api.get(`/coworking-spaces/${coworkingSpaceId}`);
  return response.data.data;
};