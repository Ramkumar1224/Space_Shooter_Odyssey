
import Phaser from "phaser";

class SpaceScene extends Phaser.Scene {
  constructor() {
    super("SpaceScene");

    this.score = 0;
    this.lives = 3;
    this.gameOver = false;
    this.invulnerable = false;
    this.projectileHits = 0;
    this.gameOverElements = [];
  }

  init(data = {}) {
    this.selectedShip = data.selectedShip || "Nova Fighter";
    this.selectedMission = data.selectedMission || null;

    this.selectedCampaign =
      this.selectedMission?.campaign ||
      data.selectedCampaign ||
      "lost-galaxy";

    this.onCoinsCollected = data.onCoinsCollected || (() => {});
    this.onEnemyDestroyed = data.onEnemyDestroyed || (() => {});
    this.onMissionCompleted = data.onMissionCompleted || (() => {});
    this.onSpendCredits = data.onSpendCredits || (() => false);

    this.isCampaignBattle = Boolean(this.selectedMission);

    const shipStats = {
      "Nova Fighter": {
        level: 1,
        damage: 1,
        bulletColor: 0x00e5ff,
        hitsPerLife: 3
      },
      "Phantom X": {
        level: 2,
        damage: 2,
        bulletColor: 0xb56cff,
        hitsPerLife: 4
      },
      "Titan Destroyer": {
        level: 3,
        damage: 3,
        bulletColor: 0xffa52b,
        hitsPerLife: 5
      }
    };

    this.shipStats =
      shipStats[this.selectedShip] || shipStats["Nova Fighter"];

    const sectorLevels = {
      "lost-galaxy": 1,
      "asteroid-storm": 2,
      "alien-invasion": 3
    };

    this.sectorLevel = this.isCampaignBattle
      ? sectorLevels[this.selectedCampaign] || 1
      : 1;

    this.sectorEnemyHealth = this.sectorLevel;

    const missionObjectives = {
      "lost-galaxy": {
        "Asteroid Hunter": { type: "kills", target: 20 },
        Survivor: { type: "survive", duration: 180 },
        "Shield Master": { type: "shield", target: 100 }
      },
      "asteroid-storm": {
        "Asteroid Dodge": { type: "kills", target: 20 },
        "Rock Breaker": { type: "kills", target: 40 },
        "Last Stand": { type: "kills", target: 60 }
      },
      "alien-invasion": {
        "Alien Hunter": { type: "kills", target: 25 },
        Survivor: { type: "survive", duration: 300 },
        "Final Boss": { type: "kills", target: 150 }
      }
    };

    this.missionObjective =
      missionObjectives[this.selectedCampaign]?.[
        this.selectedMission?.title
      ] || null;

    this.missionTarget = this.missionObjective?.target || 0;
    this.missionProgress = 0;

    this.missionCompleted = false;
    this.missionFailed = false;
    this.lostLife = false;

    this.missionTimerText = null;
    this.missionProgressText = null;

    this.survivalDuration = 0;
    this.survivalStartTime = 0;
    this.gameOverSurvivalRemaining = 0;

    this.missionId = this.selectedMission
      ? `${this.selectedCampaign}:${this.selectedMission.title}`
      : null;

    const campaignAssets = {
      "lost-galaxy": {
        background: "lost-galaxy-bg",
        enemy: "lost-galaxy-enemy"
      },
      "asteroid-storm": {
        background: "asteroid-storm-bg",
        enemy: "asteroid-storm-enemy"
      },
      "alien-invasion": {
        background: "alien-invasion-bg",
        enemy: "alien-invasion-enemy"
      }
    };

    const assets =
      campaignAssets[this.selectedCampaign] ||
      campaignAssets["lost-galaxy"];

    this.backgroundKey = this.isCampaignBattle
      ? assets.background
      : null;

    this.enemyKey = this.isCampaignBattle
      ? assets.enemy
      : "enemy";
  }

  get w() {
    return this.scale.width || 800;
  }

  get h() {
    return this.scale.height || 600;
  }

  get mobileLayout() {
    return this.h > this.w;
  }

  get hudLeft() {
    return Math.max(14, this.w * 0.025);
  }

  get hudRight() {
    return this.w - this.hudLeft;
  }

get hudTop() {
  return this.mobileLayout
    ? Phaser.Math.Clamp(this.h * 0.07, 38, 55)
    : 55;
}

  get hudFont() {
    return Phaser.Math.Clamp(this.w * 0.027, 16, 25);
  }

  get hudSmallFont() {
    return Phaser.Math.Clamp(this.w * 0.021, 13, 19);
  }

  get hudLineGap() {
    return this.hudFont * 1.65;
  }

  getPlayerWidth() {
    return Phaser.Math.Clamp(
      this.w * (this.mobileLayout ? 0.17 : 0.105),
      58,
      105
    );
  }

  getEnemyWidth() {
    return Phaser.Math.Clamp(
      this.w * (this.mobileLayout ? 0.13 : 0.095),
      58,
      95
    );
  }

  getGameSpeedScale() {
    return Phaser.Math.Clamp(
      Math.min(this.w / 800, this.h / 600),
      0.8,
      1.2
    );
  }

  preload() {
    this.load.on("loaderror", file => {
      console.error("IMAGE LOAD ERROR:", file.key, file.src);
    });

    this.load.image("nova", "/nova.png");
    this.load.image("phantom", "/phantom.png");
    this.load.image("titan", "/titan.png");

    this.load.image("enemy", "/enemy.png");

    this.load.image("lost-galaxy-bg", "/lost-galaxy-bg.png");
    this.load.image("asteroid-storm-bg", "/asteroid-storm-bg.png");
    this.load.image("alien-invasion-bg", "/alien-invasion-bg.png");

    this.load.image("lost-galaxy-enemy", "/lost-galaxy-enemy.png");
    this.load.image("asteroid-storm-enemy", "/asteroid-storm-enemy.png");
    this.load.image("alien-invasion-enemy", "/alien-invasion-enemy.png");
  }

  create() {
    this.score = 0;
    this.lives = 3;
    this.gameOver = false;
    this.invulnerable = false;
    this.projectileHits = 0;
    this.lastShot = 0;
    this.collectedCoins = 0;
    this.gameOverElements = [];

    this.touchPointers = new Map();
    this.touchFiring = false;
    this.movementPointerId = null;

    this.stars = this.add.group();
    this.bullets = this.add.group();
    this.enemyBullets = this.add.group();
    this.enemies = this.add.group();
    this.coins = this.add.group();

    this.createBattleBackground();
    this.createStars();
    this.createPlayer();
    this.createHud();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D,SPACE");

    this.setupTouchControls();

    if (this.game.canvas) {
      this.game.canvas.style.touchAction = "none";
      this.game.canvas.style.userSelect = "none";
      this.game.canvas.style.webkitUserSelect = "none";
    }

    if (this.missionObjective?.type === "survive") {
      this.startSurvivalTimer();
    } else if (this.missionTarget > 0) {
      this.missionProgressText = this.add.text(
        this.hudLeft,
        this.hudTop + this.hudLineGap * 2,
        this.getMissionProgressLabel(),
        this.hudStyle("#7dffb3", this.hudSmallFont)
      ).setDepth(10);
    }

    this.startBattleTimers();

    this.scale.on("resize", this.handleResize, this);

    this.events.once("shutdown", () => {
      this.scale.off("resize", this.handleResize, this);
      this.input.removeAllListeners();
    });
  }

  hudStyle(color, size) {
    return {
      fontSize: `${size}px`,
      color,
      fontStyle: "bold",
      fontFamily: "Arial"
    };
  }

  createBattleBackground() {
    this.cameras.main.setBackgroundColor("#080d1c");

    if (!this.isCampaignBattle) return;

    if (!this.textures.exists(this.backgroundKey)) {
      console.error("BACKGROUND TEXTURE NOT FOUND:", this.backgroundKey);
      return;
    }

    this.backgroundImage = this.add.image(
      this.w / 2,
      this.h / 2,
      this.backgroundKey
    ).setDepth(-20);

    this.resizeBackground();
  }

  resizeBackground() {
    if (!this.backgroundImage?.active) return;

    this.backgroundImage.setPosition(
      this.w / 2,
      this.h / 2
    );

    const scale = Math.max(
      this.w / this.backgroundImage.width,
      this.h / this.backgroundImage.height
    );

    this.backgroundImage.setScale(scale);
  }

  createStars() {
    const count = this.mobileLayout ? 120 : 100;

    for (let i = 0; i < count; i++) {
      const star = this.add.circle(
        Phaser.Math.Between(0, this.w),
        Phaser.Math.Between(0, this.h),
        Phaser.Math.Between(1, 2),
        0xffffff,
        Phaser.Math.FloatBetween(0.3, 1)
      );

      star.speed = Phaser.Math.Between(20, 100);
      star.setDepth(-10);

      this.stars.add(star);
    }
  }

  createPlayer() {
    const shipImages = {
      "Nova Fighter": "nova",
      "Phantom X": "phantom",
      "Titan Destroyer": "titan"
    };

    const imageKey = shipImages[this.selectedShip] || "nova";

    this.player = this.add.image(
      this.w / 2,
      this.h * 0.84,
      imageKey
    );

    this.setPlayerSize();
    this.player.setDepth(5);
  }

  setPlayerSize() {
    if (!this.player?.active) return;

    const width = this.getPlayerWidth();

    this.player.setDisplaySize(width, width * 1.2);
  }

  createHud() {
    this.scoreText = this.add.text(
      this.hudLeft,
      this.hudTop,
      "SCORE: 0",
      this.hudStyle("#00e5ff", this.hudFont)
    ).setDepth(10);

this.livesText = this.add.text(
  this.hudRight,
  this.hudTop,
  "♥ ♥ ♥",
  this.hudStyle("#ff3864", this.hudFont + 5)
)
  .setOrigin(1, 0)
  .setDepth(15);

    this.coinText = this.add.text(
      this.hudLeft,
      this.hudTop + this.hudLineGap,
      "✦ COINS: 0",
      this.hudStyle("#ffd45c", this.hudSmallFont)
    ).setDepth(10);

    this.shieldText = this.add.text(
      this.hudRight,
      this.hudTop + this.hudLineGap,
      "",
      this.hudStyle("#7dffb3", this.hudSmallFont)
    ).setOrigin(1, 0).setDepth(10);

    this.updateShieldText();
  }

  resizeHud() {
    if (!this.scoreText) return;

    this.scoreText
      .setPosition(this.hudLeft, this.hudTop)
      .setFontSize(this.hudFont);

   
this.livesText
  .setPosition(this.hudRight, this.hudTop)
  .setFontSize(this.hudFont + 5)
  .setDepth(15);


    this.coinText
      .setPosition(
        this.hudLeft,
        this.hudTop + this.hudLineGap
      )
      .setFontSize(this.hudSmallFont);

    this.shieldText
      .setPosition(
        this.hudRight,
        this.hudTop + this.hudLineGap
      )
      .setFontSize(this.hudSmallFont);

    if (this.missionTimerText) {
      this.missionTimerText
        .setPosition(
          this.hudLeft,
          this.hudTop + this.hudLineGap * 2
        )
        .setFontSize(this.hudSmallFont);
    }

    if (this.missionProgressText) {
      this.missionProgressText
        .setPosition(
          this.hudLeft,
          this.hudTop + this.hudLineGap * 2
        )
        .setFontSize(this.hudSmallFont);
    }

    this.setPlayerSize();
  }

  handleResize() {
    this.resizeBackground();
    this.resizeHud();
    this.clampPlayer();

    if (this.gameOver) {
      this.repositionGameOver();
    }
  }

 
clampPlayer() {
  if (!this.player?.active) return;

  const halfW = this.player.displayWidth / 2;
  const halfH = this.player.displayHeight / 2;

  this.player.x = Phaser.Math.Clamp(
    this.player.x,
    halfW + 5,
    this.w - halfW - 5
  );

  this.player.y = Phaser.Math.Clamp(
    this.player.y,
    this.mobileLayout ? 85 : this.h * 0.12,
    this.h - halfH - (this.mobileLayout ? 45 : 8)
  );
}


  setupTouchControls() {
    this.input.addPointer(1);

    const isTouchDevice = Boolean(
      this.sys.game.device?.input?.touch
    );

    this.input.on("pointerdown", pointer => {
      const isTouch =
        isTouchDevice ||
        pointer.wasTouch ||
        pointer.event?.pointerType === "touch";

      if (!isTouch || this.gameOver || !this.player?.active) {
        return;
      }

      this.touchPointers.set(pointer.id, pointer);
      this.touchFiring = true;

      if (this.movementPointerId === null) {
        this.movementPointerId = pointer.id;
        this.movePlayerToTouch(pointer);
      }
    });

    this.input.on("pointermove", pointer => {
      if (
        pointer.id !== this.movementPointerId ||
        !this.touchPointers.has(pointer.id) ||
        this.gameOver ||
        !this.player?.active
      ) return;

      this.movePlayerToTouch(pointer);
    });

    const releaseTouch = pointer => {
      this.touchPointers.delete(pointer.id);

      if (pointer.id === this.movementPointerId) {
        this.movementPointerId = null;

        const nextPointer = this.touchPointers.values().next().value;

        if (nextPointer) {
          this.movementPointerId = nextPointer.id;
          this.movePlayerToTouch(nextPointer);
        }
      }

      this.touchFiring = this.touchPointers.size > 0;
    };

    this.input.on("pointerup", releaseTouch);
    this.input.on("pointerupoutside", releaseTouch);
  }

 movePlayerToTouch(pointer) {
  if (!this.player?.active) return;

  const point = this.cameras.main.getWorldPoint(
    pointer.x,
    pointer.y
  );

  const halfW = this.player.displayWidth / 2;
  const halfH = this.player.displayHeight / 2;

  this.player.setPosition(
    Phaser.Math.Clamp(
      point.x,
      halfW + 5,
      this.w - halfW - 5
    ),
    Phaser.Math.Clamp(
      point.y,
      this.mobileLayout ? 85 : this.h * 0.12,
      this.h - halfH - (this.mobileLayout ? 45 : 8)
    )
  );
}

  startBattleTimers() {
    if (!this.enemyTimer) {
      this.enemyTimer = this.time.addEvent({
        delay:
          this.isCampaignBattle &&
          this.selectedCampaign === "alien-invasion"
            ? 1500
            : 1200,
        callback: this.spawnEnemy,
        callbackScope: this,
        loop: true
      });
    }

    if (
      this.isCampaignBattle &&
      this.selectedCampaign === "asteroid-storm" &&
      !this.asteroidTimer
    ) {
      this.asteroidTimer = this.time.addEvent({
        delay: 30000,
        callback: this.spawnAsteroidAttacker,
        callbackScope: this,
        loop: true
      });
    }
  }

  getMissionProgressLabel() {
    if (this.missionObjective?.type === "shield") {
      return `ENEMIES DESTROYED: ${this.missionProgress} / ${this.missionTarget}`;
    }

    if (this.selectedCampaign === "asteroid-storm") {
      return `ASTEROIDS DESTROYED: ${this.missionProgress} / ${this.missionTarget}`;
    }

    if (this.selectedCampaign === "alien-invasion") {
      return `ALIENS DESTROYED: ${this.missionProgress} / ${this.missionTarget}`;
    }

    return `ENEMIES DESTROYED: ${this.missionProgress} / ${this.missionTarget}`;
  }

  startSurvivalTimer() {
    this.survivalDuration = this.missionObjective.duration * 1000;
    this.survivalStartTime = this.time.now;

    this.missionTimerText = this.add.text(
      this.hudLeft,
      this.hudTop + this.hudLineGap * 2,
      "",
      this.hudStyle("#7dffb3", this.hudSmallFont)
    ).setDepth(10);

    this.updateSurvivalLabel(this.missionObjective.duration);
  }

  updateSurvivalLabel(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    this.missionTimerText?.setText(
      `TIME LEFT: ${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    );
  }

  getEnemySize() {
    return Phaser.Math.Clamp(
      this.w * (this.mobileLayout ? 0.13 : 0.095),
      58,
      95
    );
  }

  spawnEnemy() {
    if (
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    if (
      this.isCampaignBattle &&
      this.selectedCampaign === "alien-invasion"
    ) {
      this.spawnAlienPair();
      return;
    }

    const size = this.getEnemySize();

    const enemy = this.add.image(
      Phaser.Math.Between(size, this.w - size),
      -size,
      this.enemyKey
    );

    enemy.setDisplaySize(size, size);
    enemy.health = this.sectorEnemyHealth;
    enemy.speed =
      Phaser.Math.Between(100, 180) * this.getGameSpeedScale();

    enemy.nextShot =
      this.time.now + Phaser.Math.Between(1200, 2400);

    enemy.setDepth(4);
    this.enemies.add(enemy);
  }

  spawnAlienPair() {
    const size = this.getEnemySize();
    const spacing = Math.max(size * 1.5, this.w * 0.12);
    const center = Phaser.Math.Between(
      this.w * 0.25,
      this.w * 0.75
    );

    for (const x of [
      center - spacing / 2,
      center + spacing / 2
    ]) {
      const enemy = this.add.image(
        Phaser.Math.Clamp(x, size, this.w - size),
        -size,
        this.enemyKey
      );

      enemy.setDisplaySize(size, size);
      enemy.health = this.sectorEnemyHealth;
      enemy.speed =
        Phaser.Math.Between(100, 160) * this.getGameSpeedScale();

      enemy.nextShot =
        this.time.now + Phaser.Math.Between(1300, 2200);

      enemy.setDepth(4);
      this.enemies.add(enemy);
    }
  }

  recordMissionKill() {
    if (
      !this.missionObjective ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    if (
      this.missionObjective.type !== "kills" &&
      this.missionObjective.type !== "shield"
    ) return;

    this.missionProgress++;

    this.missionProgressText?.setText(
      this.getMissionProgressLabel()
    );

    if (this.missionObjective.type === "shield") {
      if (
        this.missionProgress >= this.missionTarget &&
        !this.lostLife &&
        this.lives === 3
      ) {
        this.completeMission();
      }

      return;
    }

    if (this.missionProgress >= this.missionTarget) {
      this.completeMission();
    }
  }

  spawnAsteroidAttacker() {
    if (
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    if (!this.textures.exists("asteroid-storm-enemy")) {
      console.error("Asteroid enemy texture missing");
      return;
    }

    const size = Phaser.Math.Clamp(
      this.w * 0.16,
      90,
      130
    );

    const asteroid = this.add.image(
      Phaser.Math.Between(size, this.w - size),
      -size,
      "asteroid-storm-enemy"
    );

    asteroid.setDisplaySize(size, size);
    asteroid.health = this.sectorEnemyHealth;
    asteroid.speed = 75 * this.getGameSpeedScale();
    asteroid.isSpecialAsteroid = true;
    asteroid.nextShot = this.time.now + 1800;

    asteroid.setDepth(4);
    this.enemies.add(asteroid);
  }

  shoot() {
    if (!this.player?.active) return;

    const bullet = this.add.rectangle(
      this.player.x,
      this.player.y - this.player.displayHeight * 0.48,
      this.mobileLayout ? 7 : 8,
      this.mobileLayout ? 25 : 28,
      this.shipStats.bulletColor
    );

    bullet.speed = 600;
    bullet.damage = this.shipStats.damage;

    bullet.setDepth(6);
    bullet.setBlendMode(Phaser.BlendModes.ADD);

    this.bullets.add(bullet);
  }

  enemyShoot(enemy) {
    if (!enemy.active || this.gameOver) return;

    let color = 0xff5733;

    if (
      this.isCampaignBattle &&
      this.selectedCampaign === "alien-invasion"
    ) {
      color = 0x39ff62;
    }

    const projectile = this.add.ellipse(
      enemy.x,
      enemy.y + enemy.displayHeight * 0.45,
      this.mobileLayout ? 11 : 9,
      this.mobileLayout ? 25 : 22,
      color
    );

    projectile.speed = 280;
    projectile.damageType = "normal";

    projectile.setDepth(6);
    projectile.setBlendMode(Phaser.BlendModes.ADD);

    this.enemyBullets.add(projectile);
  }

  asteroidShoot(asteroid) {
    if (!asteroid.active || this.gameOver) return;

    const laser = this.add.rectangle(
      asteroid.x,
      asteroid.y + asteroid.displayHeight * 0.48,
      13,
      44,
      0xffdf36
    );

    laser.speed = 420;
    laser.damageType = "asteroid-laser";

    laser.setDepth(6);
    laser.setBlendMode(Phaser.BlendModes.ADD);

    this.tweens.add({
      targets: laser,
      alpha: 0.35,
      duration: 120,
      yoyo: true,
      repeat: -1
    });

    this.enemyBullets.add(laser);
  }

  dropCoins(x, y) {
    const coin = this.add.container(x, y);

    const glow = this.add.circle(
      0, 0, 14, 0xffc928, 0.25
    );

    const shape = this.add.circle(
      0, 0, 9, 0xffc928
    );

    const star = this.add.text(0, 0, "✦", {
      fontSize: "15px",
      color: "#fff6b0",
      fontStyle: "bold"
    }).setOrigin(0.5);

    coin.add([glow, shape, star]);
    coin.setDepth(7);

    coin.velocityX = Phaser.Math.Between(-140, 140);
    coin.velocityY = Phaser.Math.Between(-100, 20);
    coin.gravity = 240;

    this.coins.add(coin);
  }

  update(time, delta) {
    if (
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    if (this.missionObjective?.type === "survive") {
      const elapsed = time - this.survivalStartTime;

      const remaining = Math.max(
        0,
        Math.ceil((this.survivalDuration - elapsed) / 1000)
      );

      this.updateSurvivalLabel(remaining);

      if (remaining <= 0 && this.lives > 0) {
        this.completeMission();
        return;
      }
    }

    const dt = delta / 1000;
    const speed = 300 * dt;

    if (this.cursors.left.isDown || this.keys.A.isDown) {
      this.player.x -= speed;
    }

    if (this.cursors.right.isDown || this.keys.D.isDown) {
      this.player.x += speed;
    }

    if (this.cursors.up.isDown || this.keys.W.isDown) {
      this.player.y -= speed;
    }

    if (this.cursors.down.isDown || this.keys.S.isDown) {
      this.player.y += speed;
    }

    this.clampPlayer();

    if (
      (this.keys.SPACE.isDown || this.touchFiring) &&
      time > this.lastShot
    ) {
      this.shoot();
      this.lastShot = time + 250;
    }

    for (const star of this.stars.getChildren()) {
      if (!star.active) continue;

      star.y += star.speed * dt;

      if (star.y > this.h) {
        star.y = 0;
        star.x = Phaser.Math.Between(0, this.w);
      }
    }

    for (const bullet of this.bullets.getChildren()) {
      if (!bullet.active) continue;

      bullet.y -= bullet.speed * dt;

      if (bullet.y < -30) {
        bullet.destroy();
      }
    }

    for (const enemy of this.enemies.getChildren()) {
      if (!enemy.active) continue;

      enemy.y += enemy.speed * dt;

      if (enemy.isSpecialAsteroid) {
        if (time >= enemy.nextShot) {
          this.asteroidShoot(enemy);
          enemy.nextShot = time + 2200;
        }
      } else if (
        this.isCampaignBattle &&
        (
          this.selectedCampaign === "lost-galaxy" ||
          this.selectedCampaign === "alien-invasion"
        )
      ) {
        if (time >= enemy.nextShot) {
          this.enemyShoot(enemy);
          enemy.nextShot = time + 1800;
        }
      }

      if (enemy.y > this.h + 50) {
        enemy.destroy();
      }
    }

    for (const projectile of this.enemyBullets.getChildren()) {
      if (!projectile.active) continue;

      projectile.y += projectile.speed * dt;

      if (projectile.y > this.h + 50) {
        projectile.destroy();
      }
    }

    for (const coin of this.coins.getChildren()) {
      if (!coin.active) continue;

      coin.velocityY += 240 * dt;
      coin.x += coin.velocityX * dt;
      coin.y += coin.velocityY * dt;
      coin.velocityX *= Math.pow(0.96, dt * 60);
      coin.rotation += 2 * dt;

      if (coin.y > this.h + 30) {
        coin.destroy();
      }
    }

    this.physicsCheck();
    this.collectCoins();
  }

  physicsCheck() {
    const bullets = this.bullets.getChildren();
    const enemies = this.enemies.getChildren();

    for (const bullet of bullets) {
      if (!bullet.active) continue;

      for (const enemy of enemies) {
        if (!enemy.active) continue;

        if (
          Phaser.Geom.Intersects.RectangleToRectangle(
            bullet.getBounds(),
            enemy.getBounds()
          )
        ) {
          bullet.destroy();

          enemy.health -= bullet.damage || this.shipStats.damage;

          if (enemy.health <= 0) {
            const enemyX = enemy.x;
            const enemyY = enemy.y;

            enemy.destroy();

            this.onEnemyDestroyed(10);

            this.score += 10;
            this.scoreText.setText("SCORE: " + this.score);

            this.recordMissionKill();
            this.dropCoins(enemyX, enemyY);

            if (this.missionCompleted || this.missionFailed) {
              return;
            }
          } else {
            enemy.setTint(0xffffff);

            this.time.delayedCall(100, () => {
              if (enemy.active) enemy.clearTint();
            });
          }

          break;
        }
      }
    }

    if (!this.invulnerable) {
      for (const projectile of this.enemyBullets.getChildren()) {
        if (!projectile.active) continue;

        if (
          Phaser.Geom.Intersects.RectangleToRectangle(
            this.player.getBounds(),
            projectile.getBounds()
          )
        ) {
          projectile.destroy();
          this.registerPlayerHit();
          break;
        }
      }
    }

    if (
      this.missionCompleted ||
      this.missionFailed ||
      this.gameOver
    ) return;

    if (!this.invulnerable) {
      for (const enemy of enemies) {
        if (!enemy.active) continue;

        if (
          Phaser.Geom.Intersects.RectangleToRectangle(
            this.player.getBounds(),
            enemy.getBounds()
          )
        ) {
          enemy.destroy();
          this.loseLife();
          break;
        }
      }
    }
  }

  collectCoins() {
    if (
      this.missionCompleted ||
      this.missionFailed ||
      this.gameOver
    ) return;

    for (const coin of this.coins.getChildren()) {
      if (!coin.active) continue;

      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        coin.x,
        coin.y
      );

      if (distance < Math.max(42, this.player.displayWidth * 0.6)) {
        coin.destroy();

        this.collectedCoins++;

        this.coinText.setText(
          "✦ COINS: " + this.collectedCoins
        );

        this.onCoinsCollected(5);

        const effect = this.add.text(
          this.player.x,
          this.player.y - 35,
          "+5 CREDITS",
          {
            fontSize: `${this.hudSmallFont}px`,
            color: "#ffd45c",
            fontStyle: "bold"
          }
        ).setOrigin(0.5).setDepth(12);

        this.tweens.add({
          targets: effect,
          y: effect.y - 45,
          alpha: 0,
          duration: 650,
          onComplete: () => effect.destroy()
        });
      }
    }
  }

  stopMissionTimers() {
    if (this.enemyTimer) {
      this.enemyTimer.remove();
      this.enemyTimer = null;
    }

    if (this.asteroidTimer) {
      this.asteroidTimer.remove();
      this.asteroidTimer = null;
    }

    if (this.survivalTimer) {
      this.survivalTimer.remove();
      this.survivalTimer = null;
    }
  }

  completeMission() {
    if (this.missionCompleted || this.missionFailed) return;

    this.missionCompleted = true;
    this.stopMissionTimers();

    const reward = this.selectedMission?.reward || 0;

    this.onMissionCompleted(this.missionId, reward);

    this.showResultOverlay(
      "MISSION COMPLETED!",
      "#7dffb3",
      this.getCompletionMessage(),
      `+${reward} CREDITS`,
      "REWARD ADDED TO YOUR WALLET"
    );
  }

  getCompletionMessage() {
    if (this.missionObjective?.type === "survive") {
      const minutes = Math.floor(
        this.missionObjective.duration / 60
      );

      return `YOU SURVIVED FOR ${minutes} MINUTES!`;
    }

    if (this.missionObjective?.type === "shield") {
      return "100 ENEMY SHIPS DESTROYED WITHOUT LOSING A LIFE!";
    }

    if (this.selectedCampaign === "alien-invasion") {
      return `${this.missionTarget} ALIEN SHIPS DESTROYED!`;
    }

    if (this.selectedCampaign === "asteroid-storm") {
      return `${this.missionTarget} ASTEROIDS DESTROYED!`;
    }

    return "OBJECTIVE SUCCESSFULLY COMPLETED";
  }

  showResultOverlay(title, titleColor, message, reward, footer) {
    const centerX = this.w / 2;
    const centerY = this.h / 2;

    this.add.rectangle(
      centerX,
      centerY,
      this.w,
      this.h,
      0x020611,
      0.88
    ).setDepth(20);

    const titleText = this.add.text(
      centerX,
      centerY - this.h * 0.14,
      title,
      {
        fontSize: `${Phaser.Math.Clamp(this.w * 0.055, 25, 42)}px`,
        color: titleColor,
        fontStyle: "bold",
        fontFamily: "Arial",
        align: "center",
        wordWrap: { width: this.w * 0.9 }
      }
    ).setOrigin(0.5).setDepth(21);

    this.add.text(
      centerX,
      centerY - this.h * 0.025,
      message,
      {
        fontSize: `${this.hudSmallFont}px`,
        color: "#ffffff",
        fontFamily: "Arial",
        align: "center",
        wordWrap: { width: this.w * 0.85 }
      }
    ).setOrigin(0.5).setDepth(21);

    this.add.text(
      centerX,
      centerY + this.h * 0.09,
      reward,
      {
        fontSize: `${Phaser.Math.Clamp(this.w * 0.045, 23, 34)}px`,
        color: "#ffd45c",
        fontStyle: "bold",
        fontFamily: "Arial"
      }
    ).setOrigin(0.5).setDepth(21);

    this.add.text(
      centerX,
      centerY + this.h * 0.17,
      footer,
      {
        fontSize: `${this.hudSmallFont}px`,
        color: "#7dffb3",
        fontFamily: "Arial",
        align: "center",
        wordWrap: { width: this.w * 0.85 }
      }
    ).setOrigin(0.5).setDepth(21);
  }

  failMission() {
    if (this.missionCompleted || this.missionFailed) return;

    this.missionFailed = true;
    this.stopMissionTimers();

    this.showResultOverlay(
      "MISSION FAILED!",
      "#ff5555",
      "You lost a life during Shield Master.",
      "TRY AGAIN",
      "DESTROY 100 ENEMY SHIPS WITHOUT LOSING A LIFE"
    );

    this.addRetryButton(this.h * 0.75);
  }

  addRetryButton(y) {
    const retryButton = this.add.text(
      this.w / 2,
      y,
      "↻  TRY AGAIN",
      {
        fontSize: `${Phaser.Math.Clamp(this.w * 0.035, 21, 29)}px`,
        color: "#ffffff",
        backgroundColor: "#087baf",
        padding: {
          left: 25,
          right: 25,
          top: 15,
          bottom: 15
        },
        fontStyle: "bold",
        fontFamily: "Arial"
      }
    )
      .setOrigin(0.5)
      .setDepth(22)
      .setInteractive({ useHandCursor: true });

    retryButton.on("pointerover", () => {
      retryButton.setStyle({ backgroundColor: "#00a8cc" });
    });

    retryButton.on("pointerout", () => {
      retryButton.setStyle({ backgroundColor: "#087baf" });
    });

    retryButton.on("pointerdown", () => {
      this.scene.restart(this.getRestartData());
    });

    this.gameOverElements.push(retryButton);

    return retryButton;
  }

  getRestartData() {
    return {
      selectedShip: this.selectedShip,
      selectedCampaign: this.selectedCampaign,
      selectedMission: this.selectedMission,
      onCoinsCollected: this.onCoinsCollected,
      onEnemyDestroyed: this.onEnemyDestroyed,
      onMissionCompleted: this.onMissionCompleted,
      onSpendCredits: this.onSpendCredits
    };
  }

  updateShieldText() {
    if (!this.shieldText) return;

    this.shieldText.setText(
      `ARMOR: ${this.projectileHits}/${this.shipStats.hitsPerLife}`
    );
  }

  registerPlayerHit() {
    if (
      this.invulnerable ||
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    this.projectileHits++;
    this.updateShieldText();

    if (this.projectileHits >= this.shipStats.hitsPerLife) {
      this.projectileHits = 0;
      this.updateShieldText();
      this.loseLife();
    } else {
      this.player.setTint(0xff7777);

      this.time.delayedCall(120, () => {
        if (this.player?.active) {
          this.player.clearTint();
        }
      });
    }
  }

  loseLife() {
    if (
      this.invulnerable ||
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    this.projectileHits = 0;
    this.updateShieldText();

    this.lostLife = true;
    this.lives--;

    this.livesText.setText(
      "♥ ".repeat(Math.max(0, this.lives)) +
      "♡ ".repeat(3 - Math.max(0, this.lives))
    );

    this.cameras.main.shake(180, 0.008);

    if (this.missionObjective?.type === "shield") {
      this.failMission();
      return;
    }

    this.invulnerable = true;

    this.tweens.add({
      targets: this.player,
      alpha: 0.2,
      duration: 100,
      yoyo: true,
      repeat: 7,
      onComplete: () => {
        if (this.player?.active) {
          this.player.setAlpha(1);
        }
      }
    });

    this.time.delayedCall(1600, () => {
      if (!this.gameOver) {
        this.invulnerable = false;
      }
    });

    if (this.lives <= 0) {
      this.showGameOver();
    }
  }

  addContinueButton(y) {
    const button = this.add.text(
      this.w / 2,
      y,
      "▶ CONTINUE - 50 CREDITS",
      {
        fontSize: `${Phaser.Math.Clamp(this.w * 0.027, 17, 24)}px`,
        color: "#ffffff",
        backgroundColor: "#087baf",
        padding: {
          left: 18,
          right: 18,
          top: 14,
          bottom: 14
        },
        fontStyle: "bold",
        fontFamily: "Arial",
        align: "center"
      }
    )
      .setOrigin(0.5)
      .setDepth(22)
      .setInteractive({ useHandCursor: true });

    button.on("pointerover", () => {
      button.setStyle({ backgroundColor: "#00a8cc" });
    });

    button.on("pointerout", () => {
      button.setStyle({ backgroundColor: "#087baf" });
    });

    button.on("pointerdown", () => {
      this.continueAfterGameOver();
    });

    this.gameOverElements.push(button);
  }

  continueAfterGameOver() {
    if (!this.gameOver) return;

    const paymentSuccessful = this.onSpendCredits(50);

    if (!paymentSuccessful) {
      this.continueMessage?.setText(
        "NOT ENOUGH CREDITS! YOU NEED 50 CREDITS."
      );
      return;
    }

    this.gameOver = false;
    this.lives = 1;
    this.projectileHits = 0;
    this.invulnerable = true;

    this.livesText.setText("♥ ♡ ♡");
    this.updateShieldText();

    this.player.setVisible(true);
    this.player.setAlpha(1);
    this.player.setPosition(this.w / 2, this.h * 0.84);

    if (this.missionObjective?.type === "survive") {
      this.survivalStartTime =
        this.time.now -
        (this.survivalDuration - this.gameOverSurvivalRemaining);
    }

    this.gameOverElements.forEach(element => {
      if (element?.active) element.destroy();
    });

    this.gameOverElements = [];

    this.startBattleTimers();

    this.time.delayedCall(1800, () => {
      if (!this.gameOver && this.player?.active) {
        this.invulnerable = false;
        this.player.setAlpha(1);
      }
    });
  }

  showGameOver() {
    if (
      this.gameOver ||
      this.missionCompleted ||
      this.missionFailed
    ) return;

    this.gameOver = true;
    this.player.setVisible(false);

    if (this.missionObjective?.type === "survive") {
      this.gameOverSurvivalRemaining = Math.max(
        0,
        this.survivalDuration -
        (this.time.now - this.survivalStartTime)
      );
    }

    this.stopMissionTimers();

    this.gameOverElements = [];

    const centerX = this.w / 2;
    const centerY = this.h / 2;

    const overlay = this.add.rectangle(
      centerX,
      centerY,
      this.w,
      this.h,
      0x020611,
      0.9
    ).setDepth(20);

    const title = this.add.text(
      centerX,
      centerY - this.h * 0.22,
      "GAME OVER",
      {
        fontSize: `${Phaser.Math.Clamp(this.w * 0.075, 36, 58)}px`,
        color: "#ff3864",
        fontStyle: "bold",
        fontFamily: "Arial"
      }
    ).setOrigin(0.5).setDepth(21);

    const score = this.add.text(
      centerX,
      centerY - this.h * 0.12,
      "FINAL SCORE: " + this.score,
      {
        fontSize: `${this.hudFont}px`,
        color: "#00e5ff",
        fontFamily: "Arial"
      }
    ).setOrigin(0.5).setDepth(21);

    const coins = this.add.text(
      centerX,
      centerY - this.h * 0.05,
      "COINS COLLECTED: " + this.collectedCoins,
      {
        fontSize: `${this.hudSmallFont}px`,
        color: "#ffd45c",
        fontFamily: "Arial"
      }
    ).setOrigin(0.5).setDepth(21);

    this.continueMessage = this.add.text(
      centerX,
      centerY + this.h * 0.035,
      "Continue the battle with 1 life for 50 credits?",
      {
        fontSize: `${this.hudSmallFont}px`,
        color: "#ffffff",
        fontFamily: "Arial",
        align: "center",
        wordWrap: { width: this.w * 0.85 }
      }
    ).setOrigin(0.5).setDepth(21);

    this.gameOverElements.push(
      overlay,
      title,
      score,
      coins,
      this.continueMessage
    );

    this.addContinueButton(centerY + this.h * 0.14);
    this.addRetryButton(centerY + this.h * 0.26);
  }


repositionGameOver() {
  if (!this.gameOver || !this.gameOverElements?.length) return;

  const centerX = this.w / 2;
  const centerY = this.h / 2;

  const [
    overlay,
    title,
    score,
    coins,
    message,
    continueButton,
    retryButton
  ] = this.gameOverElements;

  if (overlay?.active) {
    overlay
      .setPosition(centerX, centerY)
      .setSize(this.w, this.h);
  }

  if (title?.active) {
    title
      .setPosition(centerX, centerY - this.h * 0.22)
      .setFontSize(`${Phaser.Math.Clamp(this.w * 0.075, 36, 58)}px`);
  }

  if (score?.active) {
    score
      .setPosition(centerX, centerY - this.h * 0.12)
      .setFontSize(`${this.hudFont}px`);
  }

  if (coins?.active) {
    coins
      .setPosition(centerX, centerY - this.h * 0.05)
      .setFontSize(`${this.hudSmallFont}px`);
  }

  if (message?.active) {
    message
      .setPosition(centerX, centerY + this.h * 0.035)
      .setFontSize(`${this.hudSmallFont}px`)
      .setWordWrapWidth(this.w * 0.85);
  }

  if (continueButton?.active) {
    continueButton
      .setPosition(centerX, centerY + this.h * 0.14)
      .setFontSize(`${Phaser.Math.Clamp(this.w * 0.027, 17, 24)}px`);
  }

  if (retryButton?.active) {
    retryButton
      .setPosition(centerX, centerY + this.h * 0.26)
      .setFontSize(`${Phaser.Math.Clamp(this.w * 0.035, 21, 29)}px`);
  }
}

}

export default SpaceScene;
