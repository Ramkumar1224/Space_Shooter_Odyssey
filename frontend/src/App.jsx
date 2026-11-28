
import { useState } from "react";
import "./styles/app.css";
import { usePlayer } from "./context/PlayerContext";
import PhaserGame from "./components/PhaserGame";
import VeloopIntro from "./components/VeloopIntro";
import SpaceBackground from "./components/SpaceBackground";

const menuItems = [
  { id: "profile", icon: "👤", label: "Player Profile" },
  { id: "dashboard", icon: "⌂", label: "Dashboard" },
  { id: "campaigns", icon: "🌌", label: "Campaigns" },
  { id: "missions", icon: "◎", label: "Missions" },
  { id: "upgrades", icon: "⬡", label: "Ship Upgrades" },
  { id: "rewards", icon: "✧", label: "Reward Wallet" },
  { id: "battle", icon: "🚀", label: "Battle Arena" }
];

const campaignData = {
  "lost-galaxy": {
    title: "THE LOST GALAXY",
    sector: "SECTOR 01",
    description: "Explore an unknown galaxy and destroy hostile enemy fleets.",
    theme: "lost-galaxy",
    environment: "DEEP SPACE · UNKNOWN GALAXIES",
    missions: [
      {
        title: "Asteroid Hunter",
        description: "Destroy 20 enemy ships.",
        reward: 100,
        icon: "☄️"
      },
      {
        title: "Survivor",
        description: "Survive for 3 minutes.",
        reward: 150,
        icon: "⚡"
      },
      {
        title: "Shield Master",
        description: "Complete a battle without losing a life.",
        reward: 200,
        icon: "🛡️"
      }
    ]
  },

  "asteroid-storm": {
    title: "ASTEROID STORM",
    sector: "SECTOR 02",
    description: "Survive dangerous asteroid fields.",
    theme: "asteroid-storm",
    environment: "DANGER ZONE · ASTEROID BELT",
    missions: [
      {
        title: "Asteroid Dodge",
        description: "Destroy 20 incoming asteroids.",
        reward: 150,
        icon: "☄️"
      },
      {
        title: "Rock Breaker",
        description: "Destroy 40 incoming asteroids.",
        reward: 200,
        icon: "💥"
      },
      {
        title: "Last Stand",
        description: "Destroy 60 incoming asteroids.",
        reward: 250,
        icon: "🛡️"
      }
    ]
  },

  "alien-invasion": {
    title: "ALIEN INVASION",
    sector: "SECTOR 03",
    description: "Defend the universe against alien forces.",
    theme: "alien-invasion",
    environment: "HOSTILE TERRITORY · ALIEN SPACE",
    missions: [
      {
        title: "Alien Hunter",
        description: "Destroy 25 alien ships.",
        reward: 200,
        icon: "👾"
      },
      {
        title: "Survivor",
        description: "Survive for 5 minutes.",
        reward: 300,
        icon: "⏱️"
      },
      {
        title: "Final Boss",
        description: "Destroy 150 alien ships.",
        reward: 500,
        icon: "👑"
      }
    ]
  }
};

const shipData = [
  {
    name: "Nova Fighter",
    level: 1,
    type: "BALANCED FIGHTER",
    description: "Balanced speed, attack and defence.",
    image: "/nova.png",
    price: 0
  },
  {
    name: "Phantom X",
    level: 2,
    type: "SPEED FIGHTER",
    description: "High mobility and stronger weapons.",
    image: "/phantom.png",
    price: 8000
  },
  {
    name: "Titan Destroyer",
    level: 3,
    type: "HEAVY FIGHTER",
    description: "Maximum attack power and armour.",
    image: "/titan.png",
    price: 15000
  }
];

function App() {
  const [battleStarted, setBattleStarted] = useState(false);

  const [claimedMissionIds, setClaimedMissionIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("claimedMissionIds") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [missionHistory, setMissionHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("missionHistory") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [activePage, setActivePage] = useState("dashboard");
  const [selectedCampaign, setSelectedCampaign] = useState("lost-galaxy");
  const [selectedMission, setSelectedMission] = useState(null);
  const [selectedShip, setSelectedShip] = useState("Nova Fighter");
  const [showIntro, setShowIntro] = useState(true);
  const [purchaseMessage, setPurchaseMessage] = useState("");

  const {
    player,
    updateProfile,
    addCredits,
    addXP,
    spendCredits
  } = usePlayer();

  if (showIntro) {
    return (
      <VeloopIntro
        onComplete={() => setShowIntro(false)}
      />
    );
  }

  const currentXP = player.xp || 0;
  const currentLevel = player.level || 1;
  const currentCredits = player.credits || 0;

  const xpIntoLevel = currentXP % 100;
  const xpProgress = xpIntoLevel;
  const nextLevelXP = 100 - xpIntoLevel;

  // Save completed mission and reward history.
  const handleMissionCompleted = (missionId, reward) => {
    if (!missionId || claimedMissionIds.includes(missionId)) {
      return;
    }

    const rewardAmount = Number(reward) || 0;

    const updatedIds = [
      ...claimedMissionIds,
      missionId
    ];

    const historyEntry = {
      id: missionId,
      name: selectedMission?.title || missionId,
      campaign: selectedMission?.campaignTitle || "Campaign",
      credits: rewardAmount,
      completedAt: new Date().toLocaleDateString()
    };

    const updatedHistory = [
      historyEntry,
      ...missionHistory
    ];

    setClaimedMissionIds(updatedIds);
    setMissionHistory(updatedHistory);

    localStorage.setItem(
      "claimedMissionIds",
      JSON.stringify(updatedIds)
    );

    localStorage.setItem(
      "missionHistory",
      JSON.stringify(updatedHistory)
    );

    addCredits(rewardAmount);

    updateProfile({
      missionsCompleted: (player.missionsCompleted || 0) + 1
    });
  };

  // Purchase and equip spaceships.
  const handleShipPurchase = (ship) => {
    const ownedShips = player.purchasedShips || ["Nova Fighter"];
    const balance = player.credits || 0;

    if (ownedShips.includes(ship.name)) {
      setSelectedShip(ship.name);
      setPurchaseMessage(`${ship.name} equipped successfully!`);
      return;
    }

    if (balance < ship.price) {
      const remaining = ship.price - balance;

      setPurchaseMessage(
        `Not enough credits! Current balance: ${balance.toLocaleString()} ✧ | Required: ${ship.price.toLocaleString()} ✧ | You need ${remaining.toLocaleString()} more credits.`
      );

      return;
    }

    if (!spendCredits(ship.price)) {
      setPurchaseMessage("Purchase failed. Please try again.");
      return;
    }

    updateProfile({
      purchasedShips: [
        ...ownedShips,
        ship.name
      ]
    });

    setSelectedShip(ship.name);

    setPurchaseMessage(
      `${ship.name} unlocked and equipped! Remaining balance: ${(balance - ship.price).toLocaleString()} ✧`
    );
  };

  // Update player XP and enemy statistics.
  const handleEnemyDestroyed = () => {
    addXP(10);

    updateProfile({
      enemiesDestroyed: (player.enemiesDestroyed || 0) + 1
    });
  };

  const renderContent = () => {
    switch (activePage) {

      // PLAYER PROFILE
      case "profile":
        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR IDENTITY</p>
                <h2>Player Profile</h2>
                <p>Manage your pilot identity and view your progress.</p>
              </div>

              <span className="status-pill">
                LEVEL {currentLevel}
              </span>
            </div>

            <div className="wallet-card profile-card">
              <div className="profile-avatar">👨‍🚀</div>

              <label htmlFor="pilotName">Player Username</label>

              <input
                id="pilotName"
                className="profile-input"
                value={player.username || ""}
                onChange={(e) =>
                  updateProfile({ username: e.target.value })
                }
                maxLength={20}
              />

              <label htmlFor="pilotRank">Pilot Name</label>

              <input
                id="pilotRank"
                className="profile-input"
                value={player.pilotName || ""}
                onChange={(e) =>
                  updateProfile({ pilotName: e.target.value })
                }
                maxLength={20}
              />
            </div>

            <div className="profile-achievements">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">PILOT PERFORMANCE</p>
                  <h2>My Achievements</h2>
                </div>
              </div>

              <div className="achievement-grid">

                <div className="achievement-card">
                  <span>✧</span>
                  <p>Available Credits</p>
                  <h3>
                    {currentCredits.toLocaleString()}
                  </h3>
                </div>

                <div className="achievement-card">
                  <span>⚡</span>
                  <p>Total Experience</p>
                  <h3>
                    {currentXP.toLocaleString()} XP
                  </h3>
                </div>

                <div className="achievement-card">
                  <span>🏆</span>
                  <p>Player Level</p>
                  <h3>{currentLevel}</h3>
                </div>

                <div className="achievement-card">
                  <span>🚀</span>
                  <p>Owned Spaceships</p>
                  <h3>
                    {(player.purchasedShips || ["Nova Fighter"]).length}
                  </h3>
                </div>

                <div className="achievement-card">
                  <span>🎯</span>
                  <p>Enemies Destroyed</p>
                  <h3>
                    {(player.enemiesDestroyed || 0).toLocaleString()}
                  </h3>
                </div>

                <div className="achievement-card">
                  <span>🌟</span>
                  <p>Missions Completed</p>
                  <h3>
                    {player.missionsCompleted || 0}
                  </h3>
                </div>

              </div>

              <div className="owned-ships-list">
                <h3>MY FLEET</h3>

                <div className="owned-ships-items">
                  {(player.purchasedShips || ["Nova Fighter"]).map((ship) => (
                    <span key={ship} className="owned-ship-tag">
                      🚀 {ship}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      // CAMPAIGNS
      case "campaigns":
        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">EXPLORE THE UNIVERSE</p>
                <h2>Galactic Campaigns</h2>
                <p>Select a sector to discover its missions.</p>
              </div>

              <span className="status-pill">3 SECTORS</span>
            </div>

            <div className="campaign-grid">
              {Object.entries(campaignData).map(([id, campaign]) => (
                <article className="campaign-card" key={id}>
                  <div className="campaign-number">
                    {campaign.sector}
                  </div>

                  <div className="campaign-icon">
                    <img
                      src={
                        id === "lost-galaxy"
                          ? "/lost-galaxy-enemy.png"
                          : id === "asteroid-storm"
                            ? "/asteroid-storm-enemy.png"
                            : "/alien-invasion-enemy.png"
                      }
                      alt={`${campaign.title} enemy`}
                    />
                  </div>

                  <h3>{campaign.title}</h3>
                  <p>{campaign.description}</p>

                  <div className="campaign-details">
                    <span>{campaign.missions.length} MISSIONS</span>
                    <span>EXPLORE SECTOR</span>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => {
                      setSelectedCampaign(id);
                      setSelectedMission(null);
                      setActivePage("sector");
                    }}
                  >
                    ENTER SECTOR ↗
                  </button>
                </article>
              ))}
            </div>
          </section>
        );

      // SECTOR OVERVIEW
      case "sector": {
        const campaign = campaignData[selectedCampaign];

        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  {campaign.sector} · SECTOR OVERVIEW
                </p>

                <h2>{campaign.title}</h2>
                <p>{campaign.description}</p>
              </div>

              <span className="status-pill">
                {campaign.missions.length} MISSIONS
              </span>
            </div>

            <div className="wallet-card">
              <p className="eyebrow">YOUR NEXT DESTINATION</p>

              <h2>{campaign.title}</h2>

              <p>{campaign.description}</p>

              <p>
                Prepare your spaceship and complete the missions
                in this sector to continue your journey.
              </p>

              <button
  className="back-navigation-button"
  onClick={() => setActivePage("missions")}
>
  VIEW SECTOR MISSIONS →
</button>

           <button
  className="back-navigation-button"
  onClick={() => setActivePage("campaigns")}
>
  ← BACK TO CAMPAIGNS
</button>
            </div>
          </section>
        );
      }

      // SECTOR MISSIONS
      case "missions": {
        const campaign = campaignData[selectedCampaign];

        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{campaign.sector}</p>
                <h2>{campaign.title}</h2>
                <p>{campaign.description}</p>
              </div>

            <button
  className="back-navigation-button"
  onClick={() => setActivePage("campaigns")}
>
  ← ALL CAMPAIGNS
</button>

            </div>

            <div className="mission-grid">
              {campaign.missions.map((mission, index) => (
                <article
                  className="info-card mission-detail-card"
                  key={mission.title}
                >
                  <span className="mission-tag">
                    MISSION 0{index + 1}
                  </span>

                  <span className="card-icon">
                    {mission.icon}
                  </span>

                  <h3>{mission.title}</h3>
                  <p>{mission.description}</p>

                  <div className="mission-footer">
                    <span className="reward-label">
                      +{mission.reward} ✧
                    </span>

                    <button
                      className="mission-action"
                      onClick={() => {
                        setSelectedMission({
                          ...mission,
                          campaign: selectedCampaign,
                          campaignTitle: campaign.title,
                          sector: campaign.sector
                        });

                        setActivePage("mission-details");
                      }}
                    >
                      START MISSION ↗
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      }

      // MISSION DETAILS
      case "mission-details":
        return (
          <div className="page-section">
            <div className="page-heading">
              <p className="section-eyebrow">MISSION BRIEFING</p>

              <h1>
                {selectedMission?.title || "Mission Details"}
              </h1>

              <p>
                {selectedMission?.campaignTitle} · {selectedMission?.sector}
              </p>
            </div>

            <div className="mission-detail-card">
              <div className="mission-tag">MISSION OBJECTIVE</div>

              <h2>{selectedMission?.title}</h2>
              <p>{selectedMission?.description}</p>

              <div className="mission-reward">
                <span>MISSION REWARD</span>
                <h3>
                  ✧ {selectedMission?.reward || 0} Credits
                </h3>
              </div>

             <button
  className="back-navigation-button"
  onClick={() => setActivePage("ship-selection")}
>
  SELECT YOUR SHIP →
</button>
<button
  className="back-navigation-button"
  onClick={() => setActivePage("missions")}
>
  ← BACK TO MISSIONS
</button>
            </div>
          </div>
        );

      // SPACESHIP SELECTION
      case "ship-selection":
        return (
          <div className="page-section">
            <div className="page-heading">
              <p className="section-eyebrow">SHIP HANGAR</p>
              <h1>Choose Your Spaceship</h1>
              <p>
                Select or unlock your fighter before entering the mission.
              </p>

              <p className="ship-level">
                AVAILABLE CREDITS: {currentCredits.toLocaleString()} ✧
              </p>
            </div>

            {purchaseMessage && (
              <p className="purchase-message">
                {purchaseMessage}
              </p>
            )}

            <div className="ship-selection-grid">
              {shipData.map((ship) => {
                const owned = (player.purchasedShips || ["Nova Fighter"])
                  .includes(ship.name);

                const remaining = Math.max(
                  0,
                  ship.price - currentCredits
                );

                return (
                  <div
                    key={ship.name}
                    className={`ship-choice-card ${
                      selectedShip === ship.name && owned ? "selected" : ""
                    }`}
                  >
                    <div className="ship-choice-image">
                      <img src={ship.image} alt={ship.name} />
                    </div>

                    <span>{ship.type}</span>
                    <h2>{ship.name}</h2>
                    <p>{ship.description}</p>

                    <p className="ship-level">
                      SHIP LEVEL {ship.level}
                    </p>

                    {owned ? (
                      <button
                        className="ship-select-button"
                        onClick={() => {
                          setSelectedShip(ship.name);
                          setPurchaseMessage(
                            `${ship.name} equipped successfully!`
                          );
                        }}
                      >
                        {selectedShip === ship.name
                          ? "SELECTED ✓"
                          : "EQUIP SHIP"}
                      </button>
                    ) : (
                      <>
                        <p className="price-label">
                          UNLOCK: {ship.price.toLocaleString()} ✧
                        </p>

                        {remaining > 0 && (
                          <p className="price-label">
                            YOU NEED {remaining.toLocaleString()} MORE ✧
                          </p>
                        )}

                        <button
                          className="ship-select-button"
                          onClick={() => handleShipPurchase(ship)}
                        >
                          BUY SHIP
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="ship-start-actions">
              <button
                className="back-navigation-button"
                onClick={() => setActivePage("mission-details")}
              >
                ← BACK
              </button>

              <button
                className="flow-primary-button"
                disabled={
                  !(player.purchasedShips || ["Nova Fighter"])
                    .includes(selectedShip)
                }
                onClick={() => {
                  setBattleStarted(false);
                  setActivePage("battle");
                }}
              >
                START MISSION →
              </button>
            </div>
          </div>
        );

      // BATTLE ARENA
      case "battle":
        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="selected-ship-label">
                  Selected Ship: {selectedShip}
                </p>

                <p className="eyebrow">
                  {selectedMission?.sector || "COMBAT ZONE"}
                </p>

                <h2>
                  {selectedMission?.title || "Battle Arena"}
                </h2>

                <p>
                  {selectedMission?.description ||
                    "Destroy enemy ships and earn your glory!"}
                </p>
              </div>

              <span className="status-pill">
                {battleStarted ? "MISSION LIVE" : "READY FOR BATTLE"}
              </span>
            </div>

            {!battleStarted ? (
              <div className="battle-start-screen">
                <div className="battle-start-icon">🚀</div>

                <h2>READY FOR COMBAT?</h2>

                <p>
                  Your spaceship is ready. Enter the battlefield
                  and destroy enemy fleets.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setBattleStarted(true)}
                >
                  ▶ PLAY NOW
                </button>
              </div>
            ) : (
              <PhaserGame
                selectedShip={selectedShip}
                selectedCampaign={selectedCampaign}
                selectedMission={selectedMission}
                onCoinsCollected={addCredits}
                onEnemyDestroyed={handleEnemyDestroyed}
                onMissionCompleted={handleMissionCompleted}
                onSpendCredits={spendCredits}
              />
            )}
          </section>
        );

      // SHIP HANGAR / UPGRADES
      case "upgrades":
        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">CUSTOMIZE YOUR SPACECRAFT</p>
                <h2>Ship Hangar</h2>
                <p>Purchase and equip your spacecraft.</p>
              </div>

              <span className="status-pill">
                {currentCredits.toLocaleString()} ✧ CREDITS
              </span>
            </div>

            {purchaseMessage && (
              <p className="purchase-message">
                {purchaseMessage}
              </p>
            )}

            <div className="hangar-fleet">
              {shipData.map((ship) => {
                const owned = (player.purchasedShips || ["Nova Fighter"])
                  .includes(ship.name);

                const equipped = selectedShip === ship.name;

                return (
                  <article
                    className={`hangar-ship-card ${
                      equipped && owned ? "active-ship" : ""
                    }`}
                    key={ship.name}
                  >
                    <span className={owned ? "owned-label" : "locked-label"}>
                      {equipped && owned
                        ? "● EQUIPPED"
                        : owned
                          ? "OWNED"
                          : "LOCKED"}
                    </span>

                    <div className="hangar-ship-art">
                      <img src={ship.image} alt={ship.name} />
                    </div>

                    <h3>{ship.name}</h3>
                    <p>{ship.description}</p>

                    <p className="ship-level">
                      LEVEL {ship.level}
                    </p>

                    {owned ? (
                      <button
                        className="ship-select-button"
                        onClick={() => {
                          setSelectedShip(ship.name);
                          setPurchaseMessage(`${ship.name} equipped.`);
                        }}
                      >
                        {equipped ? "EQUIPPED ✓" : "EQUIP SHIP"}
                      </button>
                    ) : (
                      <>
                        <p className="price-label">
                          {ship.price.toLocaleString()} ✧ CREDITS
                        </p>

                        <button
                          className="ship-select-button"
                          onClick={() => handleShipPurchase(ship)}
                        >
                          PURCHASE SHIP
                        </button>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );

      // REWARD WALLET
      case "rewards":
        return (
          <section className="content-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR GALACTIC EARNINGS</p>
                <h2>Reward Wallet</h2>
                <p>Earn credits and continue your journey.</p>
              </div>

              <span className="status-pill">
                LEVEL {currentLevel}
              </span>
            </div>

            <div className="wallet-card">
              <p>TOTAL AVAILABLE CREDITS</p>

              <h3>
                {currentCredits.toLocaleString()} <span>✧</span>
              </h3>

              <small>Your available reward balance.</small>
            </div>

            <div className="xp-card">
              <div className="xp-heading">
                <div>
                  <p className="eyebrow">YOUR EXPERIENCE</p>
                  <h2>Level {currentLevel}</h2>
                </div>

                <span className="xp-total">{currentXP} XP</span>
              </div>

              <div className="xp-progress-track">
                <div
                  className="xp-progress-fill"
                  style={{ width: `${xpProgress}%` }}
                />
              </div>

              <div className="xp-footer">
                <span>{xpIntoLevel} / 100 XP</span>
                <span>{nextLevelXP} XP remaining</span>
              </div>
            </div>

            <div className="wallet-card">
              <p className="eyebrow">DAILY AD REWARDS</p>

              <h2>COMING SOON</h2>

              <p>
                Rewarded advertisements will be available after
                secure ad integration.
              </p>

              <button className="secondary-button" disabled>
                WATCH AD — UNAVAILABLE
              </button>

              <small>Ad rewards are temporarily disabled.</small>
            </div>

            <div className="milestone-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR PROGRESSION JOURNEY</p>
                  <h2>Level Milestones</h2>
                  <p>Reach every 10 levels to earn 50 bonus credits.</p>
                </div>
              </div>

              <div className="milestone-list">
                {[10, 20, 30, 40, 50].map((milestone) => {
                  const achieved = currentLevel >= milestone;

                  return (
                    <article
                      className={`milestone-card ${
                        achieved ? "milestone-achieved" : ""
                      }`}
                      key={milestone}
                    >
                      <div className="milestone-icon">
                        {achieved ? "✓" : "🏆"}
                      </div>

                      <div className="milestone-info">
                        <h3>Level {milestone}</h3>
                        <p>Milestone reward</p>
                      </div>

                      <div className="milestone-reward">
                        <strong>+50 ✧</strong>
                        <small>
                          {achieved ? "ACHIEVED" : "LOCKED"}
                        </small>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );

      // DASHBOARD
      case "dashboard":
        return (
          <>
            <section className="welcome-banner">
              <div className="welcome-copy">
                <p className="eyebrow">WELCOME BACK, PILOT</p>

                <h2>
                  THE GALAXY<br />NEEDS YOU.
                </h2>

                <p className="welcome-description">
                  Gear up, destroy enemy fleets and collect rewards.
                  Your next adventure starts now.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setActivePage("missions")}
                >
                  EXPLORE MISSIONS <span>↗</span>
                </button>
              </div>

              <div className="ship-art" aria-label="Spaceship illustration">
                <div className="planet planet-one" />
                <div className="planet planet-two" />
                <div className="spaceship">🚀</div>
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
              </div>

              <span className="banner-tag">
                SECTOR 07 · DEEP SPACE
              </span>
            </section>

            <section className="stats-grid">
              <article className="stat-card">
                <span className="stat-icon">✧</span>
                <div>
                  <p>REWARD CREDITS</p>
                  <h3>{currentCredits.toLocaleString()}</h3>
                </div>
              </article>

              <article className="stat-card">
                <span className="stat-icon">⚔</span>
                <div>
                  <p>MISSIONS DONE</p>
                  <h3>{player.missionsCompleted || 0}</h3>
                </div>
              </article>

              <article className="stat-card">
                <span className="stat-icon">🏆</span>
                <div>
                  <p>PLAYER LEVEL</p>
                  <h3>{currentLevel}</h3>
                </div>
              </article>
            </section>

            <section className="xp-card">
              <div className="xp-heading">
                <div>
                  <p className="eyebrow">PILOT PROGRESSION</p>
                  <h2>Level {currentLevel}</h2>
                </div>

                <span className="xp-total">{currentXP} XP</span>
              </div>

              <div className="xp-progress-track">
                <div
                  className="xp-progress-fill"
                  style={{ width: `${xpProgress}%` }}
                />
              </div>

              <div className="xp-footer">
                <span>{xpIntoLevel} / 100 XP</span>
                <span>{nextLevelXP} XP to Level {currentLevel + 1}</span>
              </div>
            </section>

            {/* MISSION HISTORY */}
            <section className="content-section mission-history-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR ACHIEVEMENTS</p>
                  <h2>Mission History</h2>
                  <p>Your completed missions and earned rewards.</p>
                </div>

                <span className="status-pill">
                  {missionHistory.length} COMPLETED
                </span>
              </div>

              {missionHistory.length === 0 ? (
                <div className="wallet-card empty-history">
                  <div className="card-icon">🚀</div>

                  <h3>No Missions Completed Yet</h3>

                  <p>
                    Complete your first mission to see your reward
                    history here.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => setActivePage("campaigns")}
                  >
                    EXPLORE CAMPAIGNS →
                  </button>
                </div>
              ) : (
                <div className="mission-history-list">
                  {missionHistory.map((mission, index) => (
                    <article
                      className="mission-history-card"
                      key={`${mission.id}-${index}`}
                    >
                      <div className="history-icon">✓</div>

                      <div className="history-details">
                        <h3>{mission.name}</h3>
                        <p>{mission.campaign}</p>
                        <small>
                          Completed: {mission.completedAt}
                        </small>
                      </div>

                      <div className="history-reward">
                        <strong>
                          +{mission.credits.toLocaleString()} ✧
                        </strong>
                        <small>REWARDED</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        );

      default:
        return (
          <section className="content-section">
            <h2>Page not found</h2>
          </section>
        );
    }
  };

  return (
    <main className="app-shell">
      <SpaceBackground />

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">✦</div>

          <div>
            <h1>SPACE<span>ODYSSEY</span></h1>
            <small>THE GALAXY IS YOURS</small>
          </div>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="side-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => {
                if (item.id === "battle") {
                  setSelectedMission(null);
                  setBattleStarted(false);
                }

                setActivePage(item.id);
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="pilot-mini">
            <div className="avatar">👨‍🚀</div>

            <div>
              <strong>{player.username || "Pilot"}</strong>
              <small>
                {player.pilotName || "Space Explorer"} · Level {currentLevel}
              </small>
            </div>
          </div>

          <p>SPACE SHOOTER ODYSSEY</p>
        </div>
      </aside>

      <div className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">COMMAND CENTER</p>

            <h2>
              {{
                sector: "Sector Overview",
                "mission-details": "Mission Briefing",
                "ship-selection": "Select Spaceship",
                battle: "Battle Arena"
              }[activePage] ||
                menuItems.find((item) => item.id === activePage)?.label}
            </h2>
          </div>

          <div className="topbar-right">
            <div className="online-indicator">
              <span /> PILOT ONLINE
            </div>

            <div className="top-avatar">👨‍🚀</div>
          </div>
        </header>

        <div className="page-content">
          {renderContent()}
        </div>

        <footer className="footer">
          <span>© 2026 SPACE SHOOTER ODYSSEY</span>
          <span>BUILT FOR THE NEXT GENERATION OF PILOTS ✦</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
