
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json"
  }
});

export const analyzeRequest = async (request) => {
  const response = await API.post("/api/analyze", {
    request
  });

  return response.data;
};
