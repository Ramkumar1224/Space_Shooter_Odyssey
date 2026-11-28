import "../styles/space-background.css";

function SpaceBackground({ theme = "default" }) {
  return (
    <div
      className={`space-background space-background--${theme}`}
      aria-hidden="true"
    >
      <div className="space-background__nebula"></div>
      <div className="space-background__stars"></div>
      <div className="space-background__stars space-background__stars--second"></div>

      <span className="space-asteroid asteroid-one"></span>
      <span className="space-asteroid asteroid-two"></span>
      <span className="space-asteroid asteroid-three"></span>
      <span className="space-asteroid asteroid-four"></span>
      <span className="space-asteroid asteroid-five"></span>
    </div>
  );
}

export default SpaceBackground;