
package com.spaceshooter.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "players")
public class Player {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String username;

    @Column(name = "username_key", nullable = false, unique = true)
    private String usernameKey;

    @Column(nullable = false, length = 20)
    private String pilotName;

    @Column(name = "pilot_name_key", nullable = false, unique = true)
    private String pilotNameKey;

    @Column(nullable = false, unique = true, updatable = false)
    private String guestId = UUID.randomUUID().toString();

    private int credits = 0;
    private int xp = 0;
    private int level = 1;
    private int missionsCompleted = 0;
    private int enemiesDestroyed = 0;
    private int totalScore = 0;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_purchased_ships", joinColumns = @JoinColumn(name = "player_id"))
    @OrderColumn(name = "ship_order")
    @Column(name = "ship_name")
    private List<String> purchasedShips = new ArrayList<>(List.of("Nova Fighter"));

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_completed_missions", joinColumns = @JoinColumn(name = "player_id"))
    @OrderColumn(name = "mission_order")
    @Column(name = "mission_id")
    private List<String> completedMissionIds = new ArrayList<>();

    public Player() {
    }

    @PrePersist
    @PreUpdate
    public void updateUniqueKeys() {
        if (username != null) {
            usernameKey = username.trim().toLowerCase(Locale.ROOT);
        }

        if (pilotName != null) {
            pilotNameKey = pilotName.trim().toLowerCase(Locale.ROOT);
        }
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPilotName() {
        return pilotName;
    }

    public void setPilotName(String pilotName) {
        this.pilotName = pilotName;
    }

    public String getGuestId() {
        return guestId;
    }

    public int getCredits() {
        return credits;
    }

    public void setCredits(int credits) {
        this.credits = credits;
    }

    public int getXp() {
        return xp;
    }

    public void setXp(int xp) {
        this.xp = xp;
    }

    public int getLevel() {
        return level;
    }

    public void setLevel(int level) {
        this.level = level;
    }

    public int getMissionsCompleted() {
        return missionsCompleted;
    }

    public void setMissionsCompleted(int missionsCompleted) {
        this.missionsCompleted = missionsCompleted;
    }

    public int getEnemiesDestroyed() {
        return enemiesDestroyed;
    }

    public void setEnemiesDestroyed(int enemiesDestroyed) {
        this.enemiesDestroyed = enemiesDestroyed;
    }

    public int getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(int totalScore) {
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
