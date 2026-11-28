
import { useMemo } from "react";
import "../styles/veloop-intro.css";

function VeloopIntro({ onComplete }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 100 }, (_, index) => ({
        id: index,
        left: `${(index * 37 + 13) % 100}%`,
        top: `${(index * 61 + 7) % 100}%`,
        size: `${1 + (index % 3)}px`,
        delay: `${(index % 12) * 0.35}s`,
        duration: `${2 + (index % 5)}s`,
      })),
    []
  );

  return (
    <main className="veloop-intro">
      <div className="intro-grid" />
      <div className="intro-glow intro-glow-one" />
      <div className="intro-glow intro-glow-two" />

      <div className="intro-stars">
        {stars.map((star) => (
          <span
            key={star.id}
            className="intro-star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <div className="background-asteroids" aria-hidden="true">
        <span className="small-rock rock-one" />
        <span className="small-rock rock-two" />
        <span className="small-rock rock-three" />
        <span className="small-rock rock-four" />
        <span className="small-rock rock-five" />
        <span className="small-rock rock-six" />
      </div>

      <header className="landing-header">
        <div className="landing-brand">
          <span className="brand-name">VELOOP</span>
          <span className="brand-category">REWARDS</span>
        </div>
      </header>

      <section className="landing-content">
        <div className="orbital-stage">
          <div className="orbit-coordinate coordinate-one">
            <span>ORBITAL SYSTEM</span>
            <strong>01 / 07</strong>
          </div>

          <div className="orbit-coordinate coordinate-two">
            <span>DEEP SPACE</span>
            <strong>V-2049</strong>
          </div>

          <svg
            className="orbital-svg"
            viewBox="0 0 720 440"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="A large asteroid travelling inside a glowing orbital ring"
          >
            <defs>
              <linearGradient
                id="orbitGradient"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#65E8DE" stopOpacity="0.1" />
                <stop offset="45%" stopColor="#65E8DE" stopOpacity="1" />
                <stop offset="100%" stopColor="#65E8DE" stopOpacity="0.2" />
              </linearGradient>

              <filter id="orbitGlow">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <path
                id="innerAsteroidPath"
                d="M 570 220 A 210 92 0 1 1 150 220 A 210 92 0 1 1 570 220"
              />
            </defs>

            {/* Outer stationary orbital ring */}
            <ellipse
              cx="360"
              cy="220"
              rx="295"
              ry="155"
              fill="none"
              stroke="url(#orbitGradient)"
              strokeWidth="1.8"
              filter="url(#orbitGlow)"
            />

            {/* Inner stationary orbit guide */}
            <ellipse
              cx="360"
              cy="220"
              rx="245"
              ry="115"
              fill="none"
              stroke="#65E8DE"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="3 9"
            />

            {/* Outer technical orbit */}
            <ellipse
              cx="360"
              cy="220"
              rx="325"
              ry="180"
              fill="none"
              stroke="#65E8DE"
              strokeOpacity="0.12"
              strokeWidth="1"
              strokeDasharray="2 12"
            />

            {/* Small stationary orbit markers */}
            <circle cx="65" cy="220" r="4" fill="#65E8DE" />
            <circle cx="655" cy="220" r="4" fill="#65E8DE" />
            <circle cx="360" cy="65" r="3" fill="#65E8DE" />
            <circle cx="360" cy="375" r="3" fill="#65E8DE" />

            {/* Main realistic asteroid moves along the inner orbit */}
            <g className="main-asteroid-orbit">
              <animateMotion
                dur="34s"
                repeatCount="indefinite"
                rotate="0"
              >
                <mpath href="#innerAsteroidPath" />
              </animateMotion>

              {/* Independent asteroid rotation */}
            <g className="main-asteroid-spin">
  <image
    href="/asteroid-realistic.png"
    x="-110"
    y="-100"
    width="220"
    height="200"
    preserveAspectRatio="xMidYMid meet"
  />
</g>
            </g>

            {/* Small orbiting debris */}
            <circle className="orbit-debris debris-one" cx="190" cy="145" r="4" />
            <circle className="orbit-debris debris-two" cx="520" cy="295" r="3" />
            <circle className="orbit-debris debris-three" cx="550" cy="125" r="5" />
          </svg>

          <div className="orbit-caption">
            <span className="orbit-caption-dot" />
            EXPLORING THE UNKNOWN
          </div>
        </div>

        <div className="landing-hero">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            YOUR UNIVERSE STARTS HERE
          </div>

          <h1>
            Your next adventure
            <br />
            is <span>out there.</span>
          </h1>

          <p className="hero-description">
            Explore. Discover. Experience.
            <br className="desktop-break" />
            A universe of possibilities is waiting for you.
          </p>

          <button className="explore-button" onClick={onComplete}>
            <span>Start exploring</span>
            <span className="explore-arrow">→</span>
          </button>
        </div>
      </section>

      <footer className="landing-footer">
        <span className="footer-line" />
        <p>EXPLORE <i>·</i> DISCOVER <i>·</i> EXPERIENCE</p>
        <span className="footer-line" />
      </footer>
    </main>
  );
}

export default VeloopIntro;
