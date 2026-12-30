import api from "@/api";

export const connectGoogle = async () => {
  try {
    const { data } = await api.get(`/api/v1/integrations/google/connect`);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const connectInstagram = async () => {
  try {
    const { data } = await api.get(`/api/v1/integrations/instagram/connect`);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const disconnectGoogle = async () => {
  try {
    const { data } = await api.get(`/api/v1/integrations/google/disconnect`);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const disconnectInstagram = async () => {
  try {
    const { data } = await api.get(`/api/v1/integrations/instagram/disconnect`);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const getIntegrations = async () => {
  try {
    const { data } = await api.get(`/api/v1/integrations/all`);
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};
