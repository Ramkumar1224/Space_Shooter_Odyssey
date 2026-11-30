
package com.spaceshooter.controller;

import com.spaceshooter.dto.GuestCreateRequest;
import com.spaceshooter.dto.PlayerProgressRequest;
import com.spaceshooter.dto.PlayerResponse;
import com.spaceshooter.service.PlayerService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

;

@RestController
@RequestMapping("/api/players")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
public class PlayerController {

    private final PlayerService playerService;

    public PlayerController(PlayerService playerService) {
        this.playerService = playerService;
    }

    @PostMapping("/guest")
    public ResponseEntity<PlayerResponse> createGuest(
            @Valid @RequestBody GuestCreateRequest request) {

        PlayerResponse player = playerService.createGuest(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(player);
    }

    @GetMapping("/guest/{guestId}")
    public PlayerResponse getPlayerByGuestId(
            @PathVariable String guestId) {

        return playerService.getPlayerByGuestId(guestId);
    }

    @PutMapping("/guest/{guestId}/progress")
    public PlayerResponse updateProgress(
            @PathVariable String guestId,
            @Valid @RequestBody PlayerProgressRequest request) {

        return playerService.updateProgress(guestId, request);
    }
}
