
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";

import { getPlayer, savePlayer } from "../services/playerStorage";

const PlayerContext = createContext(null);

function getTodayDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialPlayer() {
  const savedPlayer = getPlayer() || {};

  return {
    ...savedPlayer,
    credits: savedPlayer.credits || 0,
    xp: savedPlayer.xp || 0,
    level: savedPlayer.level || 1,
    missionsCompleted: savedPlayer.missionsCompleted || 0,
    enemiesDestroyed: savedPlayer.enemiesDestroyed || 0,
    purchasedShips: Array.isArray(savedPlayer.purchasedShips)
      ? savedPlayer.purchasedShips
      : ["Nova Fighter"]
  };
}

export function PlayerProvider({ children }) {
  const [player, setPlayer] = useState(getInitialPlayer);

  useEffect(() => {
    savePlayer(player);
  }, [player]);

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

      const claimedRewards = [
        ...(current.claimedLevelRewards || [])
      ];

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

    if ((player.credits || 0) < amount) return false;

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

      if (completedMissionIds.includes(missionId)) {
        return current;
      }

      return {
        ...current,
        credits: (current.credits || 0) + reward,
        missionsCompleted: (current.missionsCompleted || 0) + 1,
        completedMissionIds: [
          ...completedMissionIds,
          missionId
        ]
      };
    });

    return true;
  }, []);

  const watchAdReward = useCallback(() => {
    const today = getTodayDate();

    setPlayer((current) => {
      const watchedToday =
        current.dailyAdDate === today
          ? current.dailyAdCount || 0
          : 0;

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
