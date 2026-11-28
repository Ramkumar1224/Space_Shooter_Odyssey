
import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import SpaceScene from "../game/SpaceGame";

function PhaserGame({
  selectedShip = "Nova Fighter",
  selectedCampaign = "lost-galaxy",
  selectedMission = null,
  onCoinsCollected,
  onEnemyDestroyed,
  onMissionCompleted,
  onSpendCredits
}) {
  const wrapperRef = useRef(null);
  const gameContainer = useRef(null);
  const gameRef = useRef(null);
  const resizeObserverRef = useRef(null);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const callbacksRef = useRef({});

  callbacksRef.current = {
    onCoinsCollected,
    onEnemyDestroyed,
    onMissionCompleted,
    onSpendCredits
  };

  useEffect(() => {
    if (!gameContainer.current) return;

    const sceneData = {
      selectedShip,
      selectedCampaign,
      selectedMission,

      onCoinsCollected: (...args) =>
        callbacksRef.current.onCoinsCollected?.(...args),

      onEnemyDestroyed: (...args) =>
        callbacksRef.current.onEnemyDestroyed?.(...args),

      onMissionCompleted: (...args) =>
        callbacksRef.current.onMissionCompleted?.(...args),

      onSpendCredits: (...args) =>
        callbacksRef.current.onSpendCredits?.(...args)
    };

    class ConfiguredSpaceScene extends SpaceScene {
      init(data) {
        super.init({
          ...sceneData,
          ...(data || {})
        });
      }
    }

    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: gameContainer.current,
      backgroundColor: "#080d1c",
      scene: [ConfiguredSpaceScene],

      scale: {
        mode: Phaser.Scale.RESIZE,
        width: 800,
        height: 600,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },

      render: {
        antialias: true,
        pixelArt: false,
        roundPixels: true
      },

      input: {
        activePointers: 3
      }
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    let resizeFrame;

    const refreshGame = () => {
      if (!gameRef.current) return;

      cancelAnimationFrame(resizeFrame);

      resizeFrame = requestAnimationFrame(() => {
        if (!gameRef.current || !gameContainer.current) return;

        gameRef.current.scale.refresh();
      });
    };

    const handleFullscreenChange = () => {
      const active = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement
      );

      setIsFullscreen(active);
      refreshGame();
    };

    const handleResize = () => {
      refreshGame();
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    document.addEventListener(
      "webkitfullscreenchange",
      handleFullscreenChange
    );

    const resizeObserver = new ResizeObserver(refreshGame);
    resizeObserver.observe(wrapperRef.current);
    resizeObserver.observe(gameContainer.current);
    resizeObserverRef.current = resizeObserver;

    refreshGame();

    return () => {
      cancelAnimationFrame(resizeFrame);

      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);

      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );

      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );

      resizeObserver.disconnect();
      resizeObserverRef.current = null;

      game.destroy(true);
      gameRef.current = null;
    };
  }, [selectedShip, selectedCampaign, selectedMission]);

  const toggleFullscreen = async () => {
    const wrapper = wrapperRef.current;

    if (!wrapper) return;

    const nativeFullscreen =
      document.fullscreenElement ||
      document.webkitFullscreenElement;

    try {
      if (nativeFullscreen) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      } else {
        const requestFullscreen =
          wrapper.requestFullscreen ||
          wrapper.webkitRequestFullscreen;

        if (requestFullscreen) {
          await requestFullscreen.call(wrapper);
        } else {
          setIsFullscreen((current) => !current);
        }
      }
    } catch (error) {
      console.warn("Native fullscreen unavailable. Using CSS fullscreen.", error);
      setIsFullscreen((current) => !current);
    }

    requestAnimationFrame(() => {
      gameRef.current?.scale.refresh();
    });
  };

  return (
    <div
      ref={wrapperRef}
      className={`game-wrapper ${isFullscreen ? "mobile-fullscreen" : ""}`}
    >
      <div className="game-toolbar">
        <button
          type="button"
          className="fullscreen-button"
          onClick={toggleFullscreen}
        >
          {isFullscreen ? "✕ EXIT FULLSCREEN" : "⛶ FULLSCREEN"}
        </button>
      </div>

      <div
        className="game-container"
        ref={gameContainer}
      />
    </div>
  );
}

export default PhaserGame;
