
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";

import {
  getPlayer,
  savePlayer,
  getGuestId,
  saveGuestId,
  clearGuestId,
  resetPlayer
} from "../services/playerStorage";

import {
  createGuest as createGuestApi,
  getGuest,
  saveProgress
} from "../services/playerApi";

const PlayerContext = createContext(null);

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const defaultPlayer = {
  username: "",
  pilotName: "",
  credits: 0,
  xp: 0,
  level: 1,
  missionsCompleted: 0,
  enemiesDestroyed: 0,
  totalScore: 0,
  purchasedShips: ["Nova Fighter"],
  completedMissionIds: [],
  claimedLevelRewards: [],
  dailyAdDate: "",
  dailyAdCount: 0
};

export function PlayerProvider({ children }) {
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasGuest, setHasGuest] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadGuest() {
      const guestId = getGuestId();

      if (!guestId) {
        if (active) {
          setLoading(false);
          setHasGuest(false);
        }
        return;
      }

      try {
        const serverPlayer = await getGuest(guestId);
        const localPlayer = getPlayer();

        const loadedPlayer = {
          ...defaultPlayer,
          ...localPlayer,
          ...serverPlayer,
         purchasedShips: Array.isArray(serverPlayer.purchasedShips)
  ? [...new Set(["Nova Fighter", ...serverPlayer.purchasedShips])]
  : ["Nova Fighter"],
          completedMissionIds: Array.isArray(serverPlayer.completedMissionIds)
            ? serverPlayer.completedMissionIds
            : [],
          claimedLevelRewards: Array.isArray(localPlayer.claimedLevelRewards)
            ? localPlayer.claimedLevelRewards
            : []
        };

        if (active) {
          setPlayer(loadedPlayer);
          setHasGuest(true);
          savePlayer(loadedPlayer);
        }
      } catch (err) {
        if (active) {
          if (err.response?.status === 404) {
            clearGuestId();
            setHasGuest(false);
            setPlayer(null);
          } else {
            setError("Unable to connect to the server. Please try again.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGuest();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (player) {
      savePlayer(player);
    }
  }, [player]);

  // Automatically save game progress to PostgreSQL.
  useEffect(() => {
    if (loading || !hasGuest || !player) return;

    const guestId = getGuestId();

    if (!guestId) return;

    const timeoutId = setTimeout(async () => {
      try {
        await saveProgress(guestId, {
          credits: player.credits,
          xp: player.xp,
          level: player.level,
          missionsCompleted: player.missionsCompleted,
          enemiesDestroyed: player.enemiesDestroyed,
          totalScore: player.totalScore,
          purchasedShips: player.purchasedShips || ["Nova Fighter"],
          completedMissionIds: player.completedMissionIds || []
        });
      } catch (err) {
        console.error("Unable to save game progress:", err);
      }
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [player, loading, hasGuest]);

  const createGuest = useCallback(async (username, pilotName) => {
    setError("");

    try {
      const serverPlayer = await createGuestApi(username, pilotName);

      resetPlayer();
      saveGuestId(serverPlayer.guestId);

      const newPlayer = {
        ...defaultPlayer,
        ...serverPlayer
      };

      setPlayer(newPlayer);
      setHasGuest(true);

      return newPlayer;
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Unable to create guest profile. Please try again.";

      setError(message);
      throw err;
    }
  }, []);

  function updateProfile(details) {
    setPlayer((current) => ({
      ...current,
      ...details
    }));
  }

  const addCredits = useCallback((amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;

    setPlayer((current) => ({
      ...current,
      credits: (current.credits || 0) + amount
    }));
  }, []);

  const addXP = useCallback((amount) => {
    if (!Number.isFinite(amount) || amount <= 0) return;

    setPlayer((current) => {
      const oldXP = current.xp || 0;
      const newXP = oldXP + amount;
      const oldLevel = Math.floor(oldXP / 100) + 1;
      const newLevel = Math.floor(newXP / 100) + 1;
      const claimedRewards = [...(current.claimedLevelRewards || [])];
      let bonusCredits = 0;

      for (
        let milestone = Math.ceil((oldLevel + 1) / 10) * 10;
        milestone <= newLevel;
        milestone += 10
      ) {
        if (!claimedRewards.includes(milestone)) {
          bonusCredits += 50;
          claimedRewards.push(milestone);
        }
      }

      return {
        ...current,
        xp: newXP,
        level: newLevel,
        credits: (current.credits || 0) + bonusCredits,
        claimedLevelRewards: claimedRewards
      };
    });
  }, []);

  function spendCredits(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    if ((player?.credits || 0) < amount) return false;

    setPlayer((current) => ({
      ...current,
      credits: (current.credits || 0) - amount
    }));

    return true;
  }

  const addEnemyDestroyed = useCallback((amount = 1) => {
    if (!Number.isInteger(amount) || amount <= 0) return;

    setPlayer((current) => ({
      ...current,
      enemiesDestroyed: (current.enemiesDestroyed || 0) + amount
    }));
  }, []);

  const completeMission = useCallback((missionId, reward = 0) => {
    if (!missionId) return false;

    setPlayer((current) => {
      const completedMissionIds = current.completedMissionIds || [];

      if (completedMissionIds.includes(missionId)) return current;

      return {
        ...current,
        credits: (current.credits || 0) + reward,
        missionsCompleted: (current.missionsCompleted || 0) + 1,
        completedMissionIds: [...completedMissionIds, missionId]
      };
    });

    return true;
  }, []);

  const watchAdReward = useCallback(() => {
    const today = getTodayDate();

    setPlayer((current) => {
      const watchedToday =
        current.dailyAdDate === today ? current.dailyAdCount || 0 : 0;

      if (watchedToday >= 10) return current;

      return {
        ...current,
        credits: (current.credits || 0) + 10,
        dailyAdDate: today,
        dailyAdCount: watchedToday + 1
      };
    });
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        player,
        loading,
        hasGuest,
        error,
        createGuest,
        updateProfile,
        addCredits,
        addXP,
        spendCredits,
        addEnemyDestroyed,
        completeMission,
        watchAdReward
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("usePlayer must be used inside PlayerProvider");
  }

  return context;
}
