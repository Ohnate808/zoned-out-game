// Challenges: a link that gives a friend the same river and the same tiles. No drawing in here.
// The link ends in #c-SEED or #c-SEED-SCORE, so it needs no accounts and no server.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./news.js'));

const CLAUDE_LINK = 'https://claude.ai/artifact/MDgqkiRvqLNpZGkAikCEEz';
// `page` is the address of the app, or nothing when the game is running inside Claude.
const challengeLink = (page, seed, score) => `${page || CLAUDE_LINK}#c-${seed}${score == null ? '' : '-' + score}`;
// Finds a challenge in a link, a whole pasted message, or just its code. Null if there is none.
function readChallenge(text) {
  const m = /#c-(\d{1,8})(?:-(\d{1,6}))?(?!\d)/.exec(text) || /^\s*(\d{1,8})(?:-(\d{1,6}))?\s*$/.exec(text);
  return m && { seed: +m[1], score: m[2] === undefined ? null : +m[2] };
}
// The message that goes with the link. mine and theirs are scores, or null if not known yet.
function challengeText(mine, theirs, headline) {
  if (mine == null) return 'Zoned Out challenge! We both get the same river and the same tiles. Who builds it better?';
  const start = `I scored ${pts(mine)} in Zoned Out${theirs == null ? '' : `, you scored ${pts(theirs)}`}.`;
  const end = theirs == null ? 'You get the same river and the same tiles. Beat that!' : mine > theirs ? 'I win!' : mine < theirs ? 'You win!' : 'It’s a tie!';
  return `${start} ${end}${headline ? `\n“${headline}”` : ''}`;
}

if (typeof module !== 'undefined') module.exports = { CLAUDE_LINK, challengeLink, readChallenge, challengeText };
