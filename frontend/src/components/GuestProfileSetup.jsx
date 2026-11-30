
import { useState } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function GuestProfileSetup() {
  const { createGuest, error } = usePlayer();

  const [username, setUsername] = useState("");
  const [pilotName, setPilotName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const cleanUsername = username.trim();
    const cleanPilotName = pilotName.trim();

    if (cleanUsername.length < 3 || cleanUsername.length > 20) {
      setMessage("Username must contain 3–20 characters.");
      return;
    }

    if (cleanPilotName.length < 3 || cleanPilotName.length > 20) {
      setMessage("Pilot Name must contain 3–20 characters.");
      return;
    }

    try {
      setLoading(true);
      await createGuest(cleanUsername, cleanPilotName);
    } catch (err) {
      const serverMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to create profile. Please try again.";

      setMessage(serverMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="guest-setup">
      <div className="guest-setup-card">
        <h1>SPACE SHOOTER ODYSSEY</h1>
        <p>Create your pilot identity to enter the galaxy.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Enter unique username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            minLength={3}
            maxLength={20}
            required
          />

          <label htmlFor="pilotName">Pilot Name</label>
          <input
            id="pilotName"
            type="text"
            placeholder="Enter unique pilot name"
            value={pilotName}
            onChange={(e) => setPilotName(e.target.value)}
            minLength={3}
            maxLength={20}
            required
          />

          {(message || error) && (
            <p className="guest-error">{message || error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "CREATING PROFILE..." : "ENTER THE GALAXY"}
          </button>
        </form>

        <p className="guest-note">
          Both Username and Pilot Name must be unique.
        </p>
      </div>
    </div>
  );
}
