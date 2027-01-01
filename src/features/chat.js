import api from "@/api";

export const chat = async (message) => {
  try {
    const { data } = await api.post(`/api/v1/chat`, {
      message,
    });
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const agentChat = async (message, agent) => {
  try {
    const { data } = await api.post(`/api/v1/chat/agent`, {
      message,
      agent,
    });
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};

export const resumeChat = async (approved, agent) => {
  try {
    const { data } = await api.post(`/api/v1/chat/agent/resume`, {
      approved,
      agent,
    });
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
};
