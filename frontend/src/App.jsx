
import heroImg from './assets/hero.png';

function App() {
  return (
    <main>
      <section id="center">
        <div className="hero">
          <img
            src={heroImg}
            className="base"
            width="170"
            height="179"
            alt="Space Shooter Odyssey"
          />
        </div>

        <div>
          <h1>SPACE SHOOTER ODYSSEY</h1>
          <p>Initializing mission...</p>
        </div>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <h2>Mission Control</h2>
          <p>Your space adventure begins here.</p>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </main>
  );
}

export default App;
