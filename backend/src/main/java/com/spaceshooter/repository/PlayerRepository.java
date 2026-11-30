
package com.spaceshooter.repository;

import com.spaceshooter.entity.Player;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlayerRepository extends JpaRepository<Player, Long> {

    Optional<Player> findByGuestId(String guestId);

    boolean existsByUsernameKey(String usernameKey);

    boolean existsByPilotNameKey(String pilotNameKey);
}
