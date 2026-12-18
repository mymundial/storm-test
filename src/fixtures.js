// Local schedule snapshot, 17 Dec 2026. All times are UK venue face-off times.
// Sources: https://www.manchesterstorm.com/game-centre/fixtures
// and individual ticket links from https://www.manchesterstorm.com/first-game
// Each record can be migrated to Firestore without changing the UI.
export const TEAMS = {
  storm: { name: 'MANCHESTER STORM', crest: '/assets/storm.webp' },
  guildford: { name: 'GUILDFORD FLAMES', crest: '/assets/flames.webp', slug: 'guildford-flames' },
  sheffield: { name: 'SHEFFIELD STEELERS', crest: '/assets/teams/sheffield-steelers.webp', slug: 'sheffield-steelers' },
  coventry: { name: 'COVENTRY BLAZE', crest: '/assets/teams/coventry-blaze.webp', slug: 'coventry-blaze' },
  belfast: { name: 'BELFAST GIANTS', crest: '/assets/teams/belfast-giants.png', slug: 'belfast-giants' },
  nottingham: { name: 'NOTTINGHAM PANTHERS', crest: '/assets/teams/nottingham-panthers.webp', slug: 'nottingham-panthers' },
  cardiff: { name: 'CARDIFF DEVILS', crest: '/assets/teams/cardiff-devils.png', slug: 'cardiff-devils' },
  dundee: { name: 'DUNDEE STARS', crest: '/assets/teams/dundee-stars.png', slug: 'dundee-stars' },
  glasgow: { name: 'GLASGOW CLAN', crest: '/assets/teams/glasgow-clan.webp', slug: 'glasgow-clan' },
  fife: { name: 'FIFE FLYERS', crest: '/assets/teams/fife-flyers.png', slug: 'fife-flyers' },
};
const rows = [
  ['2026-12-26', '19:00', '+00:00', 'guildford', '1F006535E8953E66'],
  ['2027-01-01', '18:00', '+00:00', 'sheffield', '1F0064FBC5A14361'],
  ['2027-01-03', '16:00', '+00:00', 'coventry', '1F006537A7E22BBD'],
  ['2027-01-09', '19:00', '+00:00', 'belfast', '1F006536898F1311'],
  ['2027-01-10', '16:00', '+00:00', 'belfast', '1F006536982118A6'],
  ['2027-01-17', '16:00', '+00:00', 'nottingham', '1F006536DAA240D2'],
  ['2027-01-24', '16:00', '+00:00', 'cardiff', '1F006536DC874412'],
  ['2027-01-28', '19:30', '+00:00', 'dundee', '1F006537ACF73042'],
  ['2027-02-11', '19:30', '+00:00', 'coventry', '1F006537B7723885'],
  ['2027-02-14', '16:00', '+00:00', 'cardiff', '1F006536E1B54745'],
  ['2027-02-19', '19:30', '+00:00', 'guildford', '1F006536E61E49E3'],
  ['2027-02-26', '19:30', '+00:00', 'glasgow', '1F00653783CC1314'],
  ['2027-03-07', '16:00', '+00:00', 'dundee', '1F006537864D1422'],
  ['2027-03-10', '19:00', '+00:00', 'coventry', '1F006537E35965A3'],
  ['2027-03-24', '19:30', '+00:00', 'fife', '1F006537E5FC67F7'],
  ['2027-03-28', '16:00', '+01:00', 'sheffield', '1F00653797291E88'],
  ['2027-04-03', '19:00', '+01:00', 'guildford', '1F0065379CA1227D'],
  ['2027-04-04', '18:00', '+01:00', 'nottingham', '1F0065379F5C24CA'],
];
export const HOME_FIXTURES = rows.map(([date, time, offset, opponentId, eventId]) => ({
  id: `${date}-${opponentId}`, date, time, startsAt: `${date}T${time}:00${offset}`,
  homeId: 'storm', opponentId, venue: 'AO ARENA', status: 'scheduled',
  ticketUrl: `https://www.ticketmaster.co.uk/manchester-storm-vs-${TEAMS[opponentId].slug}-manchester-${date.split('-').reverse().join('-')}/event/${eventId}`,
}));
const ukDate = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long'});
const shortDate = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short'});
const month = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', month: 'long', year: 'numeric'});
const localDay = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'});
const valid = f => f.homeId === 'storm' && f.status === 'scheduled';
const sort = (a,b) => Date.parse(a.startsAt) - Date.parse(b.startsAt);
export function upcomingFixtures(now = new Date(), fixtures = HOME_FIXTURES) {
  return fixtures.filter(f => valid(f) && Date.parse(f.startsAt) > +now).sort(sort);
}
export function faceOff(fixture) {
  const [h,m] = fixture.time.split(':').map(Number);
  return `F/O ${h%12 || 12}:${String(m).padStart(2,'0')}${h>=12?'PM':'AM'}`;
}
export function fixtureDate(fixture) { return shortDate.format(new Date(fixture.startsAt)).replace(/,/g, '').toUpperCase(); }
export function groupFixtures(fixtures) {
  const groups = new Map();
  for (const f of fixtures) {
    const key = f.date.slice(0,7);
    if (!groups.has(key)) groups.set(key, {key, label: month.format(new Date(f.startsAt)).toUpperCase(), fixtures: []});
    groups.get(key).fixtures.push(f);
  }
  return [...groups.values()];
}
export function featuredFixture(now = new Date(), fixtures = HOME_FIXTURES) {
  // Keep the current day's game on the home page until UK midnight. No invented live scores.
  const parts = Object.fromEntries(localDay.formatToParts(now).map(p => [p.type,p.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const f = fixtures.filter(f => valid(f) && f.date >= today).sort(sort)[0];
  if (!f) return null;
  const day = Number(f.date.slice(-2));
  const suffix = day%100>=11 && day%100<=13 ? 'th' : ({1:'st',2:'nd',3:'rd'}[day%10] || 'th');
  const date = ukDate.format(new Date(f.startsAt)).replace(/,/g,'').replace(/\b\d{1,2}\b/,`${day}${suffix}`).toUpperCase();
  return {status: f.date===today ? "TODAY'S GAME" : 'NEXT HOME GAME', date, faceOff: faceOff(f), venue: f.venue, home: TEAMS[f.homeId], away: TEAMS[f.opponentId], accessibleLabel: `${TEAMS[f.homeId].name} versus ${TEAMS[f.opponentId].name}, ${date}, ${faceOff(f)}. Open upcoming fixtures.`};
}
