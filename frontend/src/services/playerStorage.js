
const STORAGE_KEY = "space_odyssey_player";

const defaultPlayer = {
  username: "Space Pilot",
  pilotName: "Rookie",
  level: 1,
  xp: 0,
  credits: 1250,
  missionsCompleted: 8,
  dailyAdDate: "",
  dailyAdCount: 0,
  claimedLevelRewards: [],
};

export function getPlayer() {
  try {
    const savedPlayer = localStorage.getItem(STORAGE_KEY);

    if (savedPlayer) {
      const parsedPlayer = JSON.parse(savedPlayer);

      const savedLevel = Number.isFinite(parsedPlayer.level)
        ? parsedPlayer.level
        : 1;

      const savedXP = Number.isFinite(parsedPlayer.xp)
        ? parsedPlayer.xp
        : Math.max(0, (savedLevel - 1) * 100);

      const claimedRewards = Array.isArray(
        parsedPlayer.claimedLevelRewards
      )
        ? parsedPlayer.claimedLevelRewards
        : Array.from(
            { length: Math.floor(savedLevel / 10) },
            (_, index) => (index + 1) * 10
          );

      return {
        ...defaultPlayer,
        ...parsedPlayer,
        xp: savedXP,
        level: Math.floor(savedXP / 100) + 1,
        claimedLevelRewards: claimedRewards,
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

export function resetPlayer() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...defaultPlayer };
}
