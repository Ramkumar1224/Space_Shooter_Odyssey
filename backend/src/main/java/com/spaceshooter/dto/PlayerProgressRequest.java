
package com.spaceshooter.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class PlayerProgressRequest {

    @NotNull
    @Min(0)
    private Integer credits;

    @NotNull
    @Min(0)
    private Integer xp;

    @NotNull
    @Min(1)
    private Integer level;

    @NotNull
    @Min(0)
    private Integer missionsCompleted;

    @NotNull
    @Min(0)
    private Integer enemiesDestroyed;

    @NotNull
    @Min(0)
    private Integer totalScore;

    private List<String> purchasedShips;
    private List<String> completedMissionIds;

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public Integer getXp() {
        return xp;
    }

    public void setXp(Integer xp) {
        this.xp = xp;
    }

    public Integer getLevel() {
        return level;
    }

    public void setLevel(Integer level) {
        this.level = level;
    }

    public Integer getMissionsCompleted() {
        return missionsCompleted;
    }

    public void setMissionsCompleted(Integer missionsCompleted) {
        this.missionsCompleted = missionsCompleted;
    }

    public Integer getEnemiesDestroyed() {
        return enemiesDestroyed;
    }

    public void setEnemiesDestroyed(Integer enemiesDestroyed) {
        this.enemiesDestroyed = enemiesDestroyed;
    }

    public Integer getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Integer totalScore) {
        this.totalScore = totalScore;
    }

    public List<String> getPurchasedShips() {
        return purchasedShips;
    }

    public void setPurchasedShips(List<String> purchasedShips) {
        this.purchasedShips = purchasedShips;
    }

    public List<String> getCompletedMissionIds() {
        return completedMissionIds;
    }

    public void setCompletedMissionIds(List<String> completedMissionIds) {
        this.completedMissionIds = completedMissionIds;
    }
}
