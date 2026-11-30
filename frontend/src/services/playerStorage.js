
const STORAGE_KEY = "space_odyssey_player";
const GUEST_ID_KEY = "space_odyssey_guest_id";

const defaultPlayer = {
  username: "",
  pilotName: "",
  level: 1,
  xp: 0,
  credits: 0,
  missionsCompleted: 0,
  enemiesDestroyed: 0,
  totalScore: 0,
  dailyAdDate: "",
  dailyAdCount: 0,
  claimedLevelRewards: [],
  purchasedShips: ["Nova Fighter"],
  completedMissionIds: []
};

export function getPlayer() {
  try {
    const savedPlayer = localStorage.getItem(STORAGE_KEY);

    if (savedPlayer) {
      const parsedPlayer = JSON.parse(savedPlayer);

      const savedXP = Number.isFinite(parsedPlayer.xp)
        ? parsedPlayer.xp
        : 0;

      return {
        ...defaultPlayer,
        ...parsedPlayer,
        xp: savedXP,
        level: Math.floor(savedXP / 100) + 1
      };
    }
  } catch (error) {
    console.error("Unable to load player data:", error);
  }

  return { ...defaultPlayer };
}

export function savePlayer(player) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
  } catch (error) {
    console.error("Unable to save player data:", error);
  }
}

export function getGuestId() {
  return localStorage.getItem(GUEST_ID_KEY);
}

export function saveGuestId(guestId) {
  localStorage.setItem(GUEST_ID_KEY, guestId);
}

export function clearGuestId() {
  localStorage.removeItem(GUEST_ID_KEY);
}

export function resetPlayer() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(GUEST_ID_KEY);

  return { ...defaultPlayer };
}
