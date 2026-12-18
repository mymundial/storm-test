import React from 'react';
import BorderShine from './BorderShine.jsx';
import { Icon, IconSymbols } from './Icons.jsx';
import { STORE_URLS, SOCIAL_LINKS, FEATURE_LINKS, detectStore } from './config.js';
import { featuredFixture } from './fixtures.js';
import UpcomingFixtures from './UpcomingFixtures.jsx';
import SharePhotos from './SharePhotos.jsx';
import PlayerOfTheGame from './PlayerOfTheGame.jsx';
import AirHockey from './AirHockey.jsx';

const getPage = () => ({ '#/fixtures': 'fixtures', '#/photos': 'photos', '#/potg': 'potg', '#/air-hockey': 'hockey' }[window.location.hash] || 'home');

function Hazard() {
  return <div className="hazard" aria-hidden="true" />;
}

function Header() {
  return <>
    <header className="masthead">
      <img className="brand-crest" src="/assets/storm.webp" alt="Manchester Storm" />
      <h1>GAME DAY<br />HUB</h1>
    </header>
    <Hazard />
  </>;
}

function Team({ team }) {
  return <div className="team"><img src={team.crest} alt="" /><span>{team.name}</span></div>;
}

function FeaturedFixture({ fixture }) {
  if (!fixture) return <a className="fixture shine-host" href="#/fixtures"><p className="match-status">NO UPCOMING HOME FIXTURES</p><BorderShine /></a>;
  return <a className="fixture shine-host" href="#/fixtures" aria-label={fixture.accessibleLabel}>
    <p className="match-status">{fixture.status}</p>
    <p className="date">{fixture.date}</p>
    <p className="venue">{fixture.faceOff} <span>·</span> {fixture.venue}</p>
    <div className="matchup">
      <Team team={fixture.home} />
      <div className="versus">VS</div>
      <Team team={fixture.away} />
    </div>
    <BorderShine />
  </a>;
}

function MenuLabel({ icon, label }) {
  return <><Icon name={icon} className="menu-icon" /><span>{label}</span><Icon name="chevron" className="arrow" /></>;
}

function HomeMenu({ onFeature, onStore }) {
  return <nav className="menu" aria-label="Game day features">
    <a className="menu-button" href="#/fixtures"><MenuLabel icon="calendar" label="UPCOMING FIXTURES" /></a>
    {FEATURE_LINKS.map(({ label, icon }) => label === 'AIR HOCKEY CHALLENGE' ? <a key={label} className="menu-button" href="#/air-hockey"><MenuLabel icon={icon} label={label} /></a> : label === 'SHARE PHOTOS' ? <a key={label} className="menu-button" href="#/photos"><MenuLabel icon={icon} label={label} /></a> : label === 'VOTE FOR POTG' ? <a key={label} className="menu-button" href="#/potg"><MenuLabel icon={icon} label={label} /></a> : <button key={label} className="menu-button" data-feature={label} onClick={() => onFeature(label)}><MenuLabel icon={icon} label={label} /></button>)}
    <button className="menu-button" id="store" onClick={onStore}><MenuLabel icon="bag" label="STORM STORE APP" /></button>
  </nav>;
}

function Footer() {
  return <footer><Hazard /><div className="footer-row">
    <img className="footer-logo footer-storm" src="/assets/storm-wordmark.webp" alt="Manchester Storm" />
    <nav className="socials" aria-label="Manchester Storm social media">
      {SOCIAL_LINKS.map(({ name, icon, url }) => <a key={name} href={url} aria-label={name}><Icon name={icon} /></a>)}
    </nav>
    <div className="footer-arena">
      <img className="footer-logo" src="/assets/ao-arena.webp" alt="AO Arena" onError={(event) => {
        const image = event.currentTarget;
        if (!image.dataset.remoteAttempted) {
          image.dataset.remoteAttempted = 'true';
          image.src = 'https://www.manchesterstorm.com/ao-arena-logo.svg';
        } else {
          image.hidden = true;
          image.nextElementSibling.hidden = false;
        }
      }} />
      <span className="footer-arena-fallback" hidden>AO Arena</span>
    </div>
  </div></footer>;
}

export default class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = { modal: null, page: getPage(), now: new Date() };
    this.dialog = React.createRef();
  }

  componentDidMount() {
    window.addEventListener('hashchange', this.onRouteChange);
    this.timer = window.setInterval(() => this.setState({ now: new Date() }), 15000);
  }

  componentWillUnmount() {
    window.removeEventListener('hashchange', this.onRouteChange);
    window.clearInterval(this.timer);
  }

  onRouteChange = () => {
    if (this.dialog.current?.open) this.closeModal();
    this.setState({ page: getPage(), now: new Date(), modal: null }, () => {
      window.scrollTo(0, 0);
      if (this.state.page === 'fixtures') document.getElementById('fixtures-title')?.focus({ preventScroll: true });
      if (this.state.page === 'photos') document.getElementById('photos-title')?.focus({ preventScroll: true });
      if (this.state.page === 'hockey') document.getElementById('hockey-title')?.focus({ preventScroll: true });
      if (this.state.page === 'potg') document.getElementById('potg-title')?.focus({ preventScroll: true });
    });
  };

  openModal = (modal) => {
    this.setState({ modal }, () => {
      if (!this.dialog.current.open) this.dialog.current.showModal();
    });
  };

  closeModal = () => { this.dialog.current.close(); };

  openStore = () => {
    const url = detectStore(window.navigator);
    if (url) { window.location.href = url; return; }
    this.openModal({ kind: 'store' });
  };

  render() {
    const { modal, page, now } = this.state;
    const isStore = modal?.kind === 'store';
    return <>
      <IconSymbols />
      <div className="hub">
        {page === 'fixtures' ? <UpcomingFixtures now={now} /> : page === 'photos' ? <SharePhotos /> : page === 'potg' ? <PlayerOfTheGame /> : page === 'hockey' ? <AirHockey /> : <>
          <Header />
          <main>
            <FeaturedFixture fixture={featuredFixture(now)} />
            <HomeMenu onFeature={(label) => this.openModal({ kind: 'feature', label })} onStore={this.openStore} />
          </main>
        </>}
        <Footer />
      </div>
      <dialog id="modal" className={isStore ? "shine-host" : undefined} ref={this.dialog} aria-labelledby="modal-title" onClick={(e) => { if (e.target === this.dialog.current) this.closeModal(); }}>
        <button className="close" aria-label="Close" onClick={this.closeModal}>×</button>
        <h2 id="modal-title">{isStore ? <img className="store-logo" src="/assets/storm-store.webp" alt="Storm Store" /> : modal?.label}</h2>
        <div id="modal-content">
          {isStore ? <div>
            <a className="store-link" href={STORE_URLS.ios}>APPLE APP STORE</a>
            <a className="store-link" href={STORE_URLS.android}>GOOGLE PLAY</a>
          </div> : modal ? <p>This feature is not included in the home page prototype.</p> : null}
        </div>
        {isStore && <BorderShine />}
      </dialog>
    </>;
  }
}
