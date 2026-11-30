
import axios from "axios";

const playerApi = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export async function createGuest(username, pilotName) {
  const response = await playerApi.post("/players/guest", {
    username,
    pilotName
  });

  return response.data;
}

export async function getGuest(guestId) {
  const response = await playerApi.get(
    `/players/guest/${guestId}`
  );

  return response.data;
}

export async function saveProgress(guestId, progress) {
  const response = await playerApi.put(
    `/players/guest/${guestId}/progress`,
    progress
  );

  return response.data;
}

export default playerApi;
