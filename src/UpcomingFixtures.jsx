import React from 'react';
import { Icon } from './Icons.jsx';
import { TEAMS, upcomingFixtures, groupFixtures, faceOff, fixtureDate } from './fixtures.js';

function FixtureRow({ fixture }) {
  const opponent = TEAMS[fixture.opponentId];
  return <li className="fixture-row">
    <img className="opponent-crest" src={opponent.crest} alt="" width="42" height="42" loading="lazy" />
    <div className="fixture-info">
      <h3>{opponent.name}</h3>
      <p>{fixtureDate(fixture)} · {faceOff(fixture)}</p>
    </div>
    <a className="ticket-link" href={fixture.ticketUrl} target="_blank" rel="noopener noreferrer"
       aria-label={`Buy tickets for Manchester Storm versus ${opponent.name}, ${fixtureDate(fixture)} (opens Ticketmaster in a new tab)`}>BUY TICKETS</a>
  </li>;
}

export default function UpcomingFixtures({ now }) {
  const groups = groupFixtures(upcomingFixtures(now));
  return <>
    <header className="fixtures-header">
      <a className="back-link" href="#/" aria-label="Back to Game Day Hub"><Icon name="chevron" /></a>
      <h1 tabIndex={-1} id="fixtures-title">UPCOMING FIXTURES</h1>
      <img className="page-header-crest" src="/assets/storm.webp" alt="Manchester Storm" />
    </header>
    <div className="hazard" aria-hidden="true" />
    <main className="fixtures-main" aria-labelledby="fixtures-title">
      {groups.length ? groups.map(group => <section className="fixture-month" key={group.key} aria-labelledby={`month-${group.key}`}>
        <h2 id={`month-${group.key}`}>{group.label}</h2>
        <ul className="fixture-list">{group.fixtures.map(fixture => <FixtureRow fixture={fixture} key={fixture.id} />)}</ul>
      </section>) : <p className="fixture-empty">NO UPCOMING HOME FIXTURES</p>}
      <p className="fixtures-venue">ALL FIXTURES AT THE AO ARENA</p>
    </main>
  </>;
}
