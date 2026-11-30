
package com.spaceshooter.dto;

import com.spaceshooter.entity.Player;
import java.util.List;

public class PlayerResponse {

    private Long id;
    private String guestId;
    private String username;
    private String pilotName;
    private int credits;
    private int xp;
    private int level;
    private int missionsCompleted;
    private int enemiesDestroyed;
    private int totalScore;
    private List<String> purchasedShips;
    private List<String> completedMissionIds;

    public PlayerResponse(Player player) {
        this.id = player.getId();
        this.guestId = player.getGuestId();
        this.username = player.getUsername();
        this.pilotName = player.getPilotName();
        this.credits = player.getCredits();
        this.xp = player.getXp();
        this.level = player.getLevel();
        this.missionsCompleted = player.getMissionsCompleted();
        this.enemiesDestroyed = player.getEnemiesDestroyed();
        this.totalScore = player.getTotalScore();
        this.purchasedShips = player.getPurchasedShips();
        this.completedMissionIds = player.getCompletedMissionIds();
    }

    public Long getId() {
        return id;
    }

    public String getGuestId() {
        return guestId;
    }

    public String getUsername() {
        return username;
    }

    public String getPilotName() {
        return pilotName;
    }

    public int getCredits() {
        return credits;
    }

    public int getXp() {
        return xp;
    }

    public int getLevel() {
        return level;
    }

    public int getMissionsCompleted() {
        return missionsCompleted;
    }

    public int getEnemiesDestroyed() {
        return enemiesDestroyed;
    }

    public int getTotalScore() {
        return totalScore;
    }

    public List<String> getPurchasedShips() {
        return purchasedShips;
    }

    public List<String> getCompletedMissionIds() {
        return completedMissionIds;
    }
}
