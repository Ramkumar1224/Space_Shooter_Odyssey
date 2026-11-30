
package com.spaceshooter.service;

import com.spaceshooter.dto.GuestCreateRequest;
import com.spaceshooter.dto.PlayerProgressRequest;
import com.spaceshooter.dto.PlayerResponse;
import com.spaceshooter.entity.Player;
import com.spaceshooter.repository.PlayerRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class PlayerService {

    private final PlayerRepository playerRepository;

    public PlayerService(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    public List<PlayerResponse> getAllPlayers() {
        return playerRepository.findAll()
                .stream()
                .map(PlayerResponse::new)
                .toList();
    }

    public PlayerResponse getPlayerById(Long id) {
        return playerRepository.findById(id)
                .map(PlayerResponse::new)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Player not found"));
    }

    public PlayerResponse createGuest(GuestCreateRequest request) {

        String username = request.getUsername().trim();
        String pilotName = request.getPilotName().trim();

        String usernameKey = username.toLowerCase(Locale.ROOT);
        String pilotNameKey = pilotName.toLowerCase(Locale.ROOT);

        if (playerRepository.existsByUsernameKey(usernameKey)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Username is already taken");
        }

        if (playerRepository.existsByPilotNameKey(pilotNameKey)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Pilot Name is already taken");
        }

        Player player = new Player();
        player.setUsername(username);
        player.setPilotName(pilotName);

        Player savedPlayer = playerRepository.save(player);

        return new PlayerResponse(savedPlayer);
    }

    public PlayerResponse getPlayerByGuestId(String guestId) {
        return playerRepository.findByGuestId(guestId)
                .map(PlayerResponse::new)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Guest profile not found"));
    }

    @Transactional
    public PlayerResponse updateProgress(
            String guestId,
            PlayerProgressRequest request) {

        Player player = playerRepository.findByGuestId(guestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Guest profile not found"));

        player.setCredits(request.getCredits());
        player.setXp(request.getXp());
        player.setLevel(request.getLevel());
        player.setMissionsCompleted(request.getMissionsCompleted());
        player.setEnemiesDestroyed(request.getEnemiesDestroyed());
        player.setTotalScore(request.getTotalScore());

        if (request.getPurchasedShips() != null) {
            player.setPurchasedShips(request.getPurchasedShips());
        }

        if (request.getCompletedMissionIds() != null) {
            player.setCompletedMissionIds(
                    request.getCompletedMissionIds());
        }

        Player savedPlayer = playerRepository.save(player);

        return new PlayerResponse(savedPlayer);
    }
}
