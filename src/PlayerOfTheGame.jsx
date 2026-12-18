import React from 'react';
import BorderShine from './BorderShine.jsx';
import { Icon } from './Icons.jsx';
import { DEMO_BALLOT, nomineesFor, readVote, saveVote, voteKey } from './potg.js';
import { HOME_FIXTURES, featuredFixture } from './fixtures.js';
import './PlayerOfTheGame.css';

function VotingFixture({ ballot }) {
  const record = HOME_FIXTURES.find(f => f.id === ballot.fixtureId);
  const fixture = record && featuredFixture(new Date(record.startsAt), [record]);
  if (!fixture) return null;
  return <section className="fixture potg-fixture shine-host" aria-label={`${fixture.home.name} versus ${fixture.away.name}, ${fixture.date}`}>
    <p className="date">{fixture.date}</p>
    <div className="matchup">
      <div className="team"><img src={fixture.home.crest} alt="" /><span>{fixture.home.name}</span></div>
      <div className="versus">VS</div>
      <div className="team"><img src={fixture.away.crest} alt="" /><span>{fixture.away.name}</span></div>
    </div>
    <BorderShine />
  </section>;
}

function PlayerCard({ player, selected, locked, onSelect }) {
  return <label className={`potg-card${selected ? ' is-selected' : ''}${locked ? ' is-locked' : ''}`}>
    <input className="potg-radio" type="radio" name="potg-player" value={player.id} checked={selected} disabled={locked} onChange={() => onSelect(player.id)} aria-label={`Number ${player.number}, ${player.firstName} ${player.surname}`} />
    <span className="potg-number">{player.number}</span>
    <span className="potg-portrait"><img src={player.image} alt="" /></span>
    <span className="potg-name"><span className="potg-first">{player.firstName}</span><span className="potg-surname">{player.surname}</span></span>
    {(!locked || selected) && <span className="potg-indicator" aria-hidden="true">{selected && <svg viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" /></svg>}</span>}
  </label>;
}

export default class PlayerOfTheGame extends React.Component {
  constructor(props) {
    super(props);
    this.ballot = DEMO_BALLOT;
    this.nominees = nomineesFor(this.ballot);
    let voted = null;
    try { voted = readVote(this.ballot, window.localStorage); } catch { /* Submit handles unavailable storage. */ }
    this.state = { selected: voted, voted, error: '' };
  }
  componentDidMount() { window.addEventListener('storage', this.syncVote); }
  componentWillUnmount() { window.removeEventListener('storage', this.syncVote); }
  syncVote = event => {
    if (event.key !== null && event.key !== voteKey(this.ballot)) return;
    try {
      const voted = readVote(this.ballot, window.localStorage);
      this.setState({ voted, selected: voted, error: '' });
    } catch { /* Keep current UI if storage is unavailable. */ }
  };
  select = selected => { if (!this.state.voted && this.ballot.open) this.setState({ selected, error: '' }); };
  submit = () => {
    const { selected, voted } = this.state;
    if (voted || !selected || !this.ballot.open) return;
    try {
      const saved = saveVote(this.ballot, selected, window.localStorage);
      this.setState({ voted: saved, selected: saved, error: '' });
    } catch {
      this.setState({ error: 'UNABLE TO SAVE VOTE. PLEASE TRY AGAIN.' });
    }
  };
  render() {
    const { selected, voted, error } = this.state;
    return <>
      <header className="fixtures-header potg-header">
        <a className="back-link" href="#/" aria-label="Back to Game Day Hub"><Icon name="chevron" /></a>
        <h1 tabIndex={-1} id="potg-title">PLAYER OF THE GAME</h1>
        <img className="page-header-crest" src="/assets/storm.webp" alt="Manchester Storm" />
      </header>
      <div className="hazard" aria-hidden="true" />
      <main className="potg-main" aria-labelledby="potg-title">
        <VotingFixture ballot={this.ballot} />
        <div className="potg-list" role="radiogroup" aria-label="Player of the Game nominees">
          {this.nominees.map(p => <PlayerCard key={p.id} player={p} selected={selected === p.id} locked={!!voted || !this.ballot.open} onSelect={this.select} />)}
        </div>
        <button className={`potg-submit${voted ? ' is-submitted' : ''}`} type="button" disabled={!!voted || !selected || !this.ballot.open} onClick={this.submit}>{voted && <Icon name="photo-check" />}{voted ? 'VOTE SUBMITTED' : 'SUBMIT VOTE'}</button>
        <span className="potg-sr-status" role="status">{voted ? 'VOTE SUBMITTED' : ''}</span>
        {error && <p className="potg-error" role="alert">{error}</p>}
      </main>
    </>;
  }
}
