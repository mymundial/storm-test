// Demo configuration. A future admin-controlled fixture can supply these same fields.
export const PLAYERS = {
  '9': { id: '9', number: 9, firstName: 'Kyle', surname: 'Maksimovich', image: '/assets/players/9-kyle-maksimovich-cutout.webp' },
  '23': { id: '23', number: 23, firstName: 'Tim', surname: 'McGauley', image: '/assets/players/23-tim-mcgauley-cutout.webp' },
  '29': { id: '29', number: 29, firstName: 'Brandon', surname: 'Cutler', image: '/assets/players/29-brandon-cutler-cutout.webp' },
  '35': { id: '35', number: 35, firstName: 'Evan', surname: 'Weninger', image: '/assets/players/35-evan-weninger-cutout.webp' },
  '90': { id: '90', number: 90, firstName: 'Drydn', surname: 'Dow', image: '/assets/players/90-drydn-dow-cutout.webp' },
};
export const DEMO_BALLOT = { id: 'demo-potg-1', fixtureId: '2026-12-26-guildford', nomineeIds: ['9', '23', '29', '35', '90'], open: true };
export const voteKey = ballot => `storm.potg.vote.${ballot.id}`;
export function nomineesFor(ballot) {
  return ballot.nomineeIds.map(id => PLAYERS[id]).filter(Boolean).sort((a, b) => a.number - b.number);
}
export function readVote(ballot, storage) {
  const vote = storage.getItem(voteKey(ballot));
  return ballot.nomineeIds.includes(vote) ? vote : null;
}
export function saveVote(ballot, playerId, storage) {
  if (!ballot.open || !ballot.nomineeIds.includes(playerId) || !PLAYERS[playerId]) throw new Error('Invalid vote');
  const existing = readVote(ballot, storage);
  if (existing) return existing;
  storage.setItem(voteKey(ballot), playerId);
  return playerId;
}
