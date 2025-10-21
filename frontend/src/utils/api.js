import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth API
export const authAPI = {
  processSession: async (sessionId) => {
    const response = await axios.post(
      `${API}/auth/session`,
      {},
      {
        headers: { 'X-Session-ID': sessionId },
        withCredentials: true
      }
    );
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axios.get(`${API}/auth/me`, {
      withCredentials: true
    });
    return response.data;
  },

  logout: async () => {
    const response = await axios.post(`${API}/auth/logout`, {}, {
      withCredentials: true
    });
    return response.data;
  }
};

// Handoff API
export const handoffAPI = {
  validate: async (handoffText) => {
    const response = await axios.post(
      `${API}/handoffs/validate`,
      { handoff_text: handoffText },
      { withCredentials: true }
    );
    return response.data;
  },

  create: async (handoffData) => {
    const response = await axios.post(
      `${API}/handoffs`,
      handoffData,
      { withCredentials: true }
    );
    return response.data;
  },

  getHistory: async (limit = 50, skip = 0) => {
    const response = await axios.get(
      `${API}/handoffs?limit=${limit}&skip=${skip}`,
      { withCredentials: true }
    );
    return response.data;
  },

  getById: async (sessionId) => {
    const response = await axios.get(
      `${API}/handoffs/${sessionId}`,
      { withCredentials: true }
    );
    return response.data;
  }
};