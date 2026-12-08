// scripts/generateHistoricalRanking.js
// Reads src/data/badminton_ladder_friday.json and outputs scripts/output/historical_ranking.html
// Run: node scripts/generateHistoricalRanking.js

'use strict';

const fs   = require('fs');
const path = require('path');

const DATA_FILE  = path.join(__dirname, '..', 'src', 'data', 'badminton_ladder_friday.json');
const OUTPUT_DIR = path.join(__dirname, 'output');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'historical_ranking.html');

const CATEGORY_LABELS = {
  huitailang: '灰太狼 (Advanced)',
  xiyangyang: '喜羊羊 (Intermediate)',
};

// ── helpers ─────────────────────────────────────────────────────────────────

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getSeasonStartYear(seasonId) {
  const y = parseInt((seasonId || '').split('/')[0], 10);
  return Number.isNaN(y) ? 0 : y;
}

// ── data loading ─────────────────────────────────────────────────────────────

function loadData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function getAllRoundsChronological(data) {
  const rounds = [];
  Object.keys(data.roundHistory)
    .sort((a, b) => getSeasonStartYear(a) - getSeasonStartYear(b))
    .forEach(season => {
      const seasonRounds = data.roundHistory[season];
      if (Array.isArray(seasonRounds)) {
        seasonRounds.forEach(r => rounds.push({ season, round: r.round, rankings: r.rankings }));
      }
    });
  return rounds;
}

function getAllMatchesChronological(data) {
  const matches = [];
  Object.keys(data.matchHistory)
    .sort((a, b) => getSeasonStartYear(a) - getSeasonStartYear(b))
    .forEach(season => {
      const seasonMatches = data.matchHistory[season];
      if (Array.isArray(seasonMatches)) matches.push(...seasonMatches);
    });
  return matches;
}

// ── trajectory building ──────────────────────────────────────────────────────

// Returns { [playerName]: { category, rounds: [{ season, roundNum, pos, change }] } }
// pos uses the same promoted/relegated adjustment as the existing _computeAvgRankForPlayer
function buildPlayerTrajectories(allRounds) {
  const trajectories = {};

  allRounds.forEach(({ season, round, rankings }) => {
    const byCategory = {};
    rankings.forEach(rk => {
      if (!byCategory[rk.category]) byCategory[rk.category] = [];
      byCategory[rk.category].push(rk);
    });

    rankings.forEach(rk => {
      const catPlayers = byCategory[rk.category];
      let pos = catPlayers.findIndex(r => r.name === rk.name) + 1;
      if (rk.change === 'promoted') pos -= 1;
      else if (rk.change === 'relegated') pos += 1;
      pos = Math.max(1, pos);

      if (!trajectories[rk.name]) {
        trajectories[rk.name] = { category: rk.category, rounds: [] };
      }
      trajectories[rk.name].rounds.push({ season, roundNum: round, pos, change: rk.change });
    });
  });

  return trajectories;
}

// Returns { [playerId]: { matches, wins, totalNetScore } }
function buildPlayerMatchStats(allMatches) {
  const stats = {};
  allMatches.forEach(m => {
    if (!m.completed) return;
    [...m.team1, ...m.team2].forEach(id => {
      if (!stats[id]) stats[id] = { matches: 0, wins: 0, totalNetScore: 0 };
    });
    const team1Won = m.score1 > m.score2;
    m.team1.forEach(id => {
      stats[id].matches++;
      stats[id].totalNetScore += (m.score1 - m.score2);
      if (team1Won) stats[id].wins++;
    });
    m.team2.forEach(id => {
      stats[id].matches++;
      stats[id].totalNetScore += (m.score2 - m.score1);
      if (!team1Won) stats[id].wins++;
    });
  });
  return stats;
}

// ── settling-in detection ────────────────────────────────────────────────────

// Counts leading "promoted" rounds at career start (new players join from the bottom).
// Returns the full count even if ALL rounds are promoted (caller checks isStillSettling).
function detectSettlingIn(rounds) {
  let count = 0;
  for (const r of rounds) {
    if (r.change === 'promoted') count++;
    else break;
  }
  return count;
}

// ── ranking signal ────────────────────────────────────────────────────────────

// Weighted average rank: last 5 rounds × 2 weight, earlier rounds × 1
function computeWeightedAvgRank(rounds) {
  if (rounds.length === 0) return null;
  const RECENT_COUNT  = 5;
  const RECENT_WEIGHT = 2;
  const startOfRecent = Math.max(0, rounds.length - RECENT_COUNT);
  let weightedSum = 0, totalWeight = 0;
  rounds.forEach((r, i) => {
    const w = i >= startOfRecent ? RECENT_WEIGHT : 1;
    weightedSum += r.pos * w;
    totalWeight += w;
  });
  return weightedSum / totalWeight;
}

function computeStdDev(rounds) {
  if (rounds.length < 2) return 0;
  const mean = rounds.reduce((s, r) => s + r.pos, 0) / rounds.length;
  return Math.sqrt(rounds.reduce((s, r) => s + (r.pos - mean) ** 2, 0) / rounds.length);
}

// ── confidence assignment ────────────────────────────────────────────────────

function assignConfidence(postSettleRounds, stdDev, isStillSettling) {
  if (isStillSettling || postSettleRounds.length <= 3) return 'low';
  if (postSettleRounds.length >= 8 && stdDev < 2.5)   return 'high';
  return 'medium'; // 4–7 rounds, or 8+ with high variance
}

// ── explanation builder ──────────────────────────────────────────────────────

function buildExplanation({ totalRounds, settleRoundsCount, postSettleRounds, adjustedAvgRank, stdDev, confidence, winRate, avgNetScore, matchCount, wins }) {
  const parts = [];

  if (totalRounds === 0) {
    parts.push(matchCount > 0
      ? `No completed rounds in history. Match record: ${wins}W–${matchCount - wins}L (${(winRate * 100).toFixed(0)}% win rate).`
      : 'No ladder history found.');
    return parts.join(' ');
  }

  if (settleRoundsCount > 0) {
    const word = settleRoundsCount === 1 ? 'round' : 'rounds';
    parts.push(`Joined from the bottom and was promoted ${settleRoundsCount} consecutive ${word} before stabilising — those rounds are excluded as settling-in noise.`);
  }

  const postCount = postSettleRounds.length;
  if (postCount === 0) {
    parts.push('All rounds are still in the settling-in phase; no stable placement data yet.');
  } else {
    const positions = postSettleRounds.map(r => r.pos);
    const minPos = Math.min(...positions), maxPos = Math.max(...positions);
    const rWord = postCount === 1 ? 'round' : 'rounds';

    if (minPos === maxPos) {
      parts.push(`Consistently placed at rank #${minPos} in category across ${postCount} ${rWord}.`);
    } else {
      parts.push(`Ranked #${minPos}–#${maxPos} over ${postCount} post-settle ${rWord} (weighted avg ${adjustedAvgRank.toFixed(1)}).`);
    }

    if (postCount >= 3) {
      const half = Math.floor(postCount / 2);
      const firstAvg  = postSettleRounds.slice(0, half).reduce((s, r) => s + r.pos, 0) / half;
      const secondAvg = postSettleRounds.slice(-half).reduce((s, r) => s + r.pos, 0) / half;
      const delta = firstAvg - secondAvg; // positive = rank number fell = improving
      if (delta > 1.5)       parts.push('Trending upward (improving) in recent rounds.');
      else if (delta < -1.5) parts.push('Trending downward (declining) in recent rounds.');
      else                   parts.push('Rank has been stable in recent rounds.');
    }

    if (stdDev > 3) parts.push('High rank variance — performance fluctuates significantly round to round.');
  }

  if (matchCount > 0) {
    const netStr = avgNetScore >= 0 ? `+${avgNetScore.toFixed(1)}` : avgNetScore.toFixed(1);
    parts.push(`Match record: ${wins}W–${matchCount - wins}L (${(winRate * 100).toFixed(0)}% win rate), avg net ${netStr} pts/match.`);
  }

  const confNote = {
    high:   'High confidence — rank reflects proven long-term performance.',
    medium: 'Medium confidence — ranking is indicative but may refine with more rounds.',
    low:    'Low confidence — insufficient stable data to place precisely.',
  };
  parts.push(confNote[confidence]);

  return parts.join(' ');
}

// ── category ranking ─────────────────────────────────────────────────────────

function rankCategory(players) {
  return [...players].sort((a, b) => {
    if (a.adjustedAvgRank === null && b.adjustedAvgRank === null) return b.winRate - a.winRate;
    if (a.adjustedAvgRank === null) return 1;
    if (b.adjustedAvgRank === null) return -1;
    const diff = a.adjustedAvgRank - b.adjustedAvgRank;
    if (Math.abs(diff) > 0.001) return diff;
    if (Math.abs(a.winRate - b.winRate) > 0.001) return b.winRate - a.winRate;
    return b.avgNetScorePerMatch - a.avgNetScorePerMatch;
  });
}

// ── HTML rendering ────────────────────────────────────────────────────────────

const CONFIDENCE_BADGE = {
  high:   '<span style="color:#2e7d32;font-weight:bold">🟢 High</span>',
  medium: '<span style="color:#e65100;font-weight:bold">🟡 Medium</span>',
  low:    '<span style="color:#c62828;font-weight:bold">🔴 Low</span>',
};

const TH = 'padding:8px 10px;border-bottom:2px solid #ddd;white-space:nowrap;text-align:center;background:#f5f5f5';

function renderCategoryTable(ranked, label) {
  const rows = ranked.map((p, i) => {
    const nameStyle = p.active ? 'font-weight:bold' : 'color:#999';
    const statusTag = p.active
      ? '<span style="font-size:0.75em;color:#4CAF50;margin-left:4px">●Active</span>'
      : '<span style="font-size:0.75em;color:#bbb;margin-left:4px">●Inactive</span>';
    const avgRankStr = p.adjustedAvgRank !== null ? p.adjustedAvgRank.toFixed(2) : '—';
    const winRateStr = p.matchStats.matches > 0 ? `${(p.winRate * 100).toFixed(0)}%` : '—';
    const recordStr  = p.matchStats.matches > 0
      ? `${p.matchStats.wins}W–${p.matchStats.matches - p.matchStats.wins}L` : '—';
    const netStr     = p.matchStats.matches > 0
      ? (p.avgNetScorePerMatch >= 0 ? '+' : '') + p.avgNetScorePerMatch.toFixed(1) : '—';
    const roundsStr  = p.settleRoundsCount > 0
      ? `${p.postSettleRounds.length} <small style="color:#aaa">(+${p.settleRoundsCount} settle)</small>`
      : `${p.postSettleRounds.length}`;
    const bg = i % 2 === 0 ? '#fff' : '#fafafa';

    return `<tr style="background:${bg}">
      <td style="text-align:center;font-size:1.1em;font-weight:bold;padding:8px 10px">${i + 1}</td>
      <td style="padding:8px 10px;min-width:130px"><span style="${nameStyle}">${escapeHtml(p.name)}</span>${statusTag}</td>
      <td style="text-align:center;padding:8px 10px">${roundsStr}</td>
      <td style="text-align:center;padding:8px 10px">${avgRankStr}</td>
      <td style="text-align:center;padding:8px 10px">${recordStr}</td>
      <td style="text-align:center;padding:8px 10px">${winRateStr}</td>
      <td style="text-align:center;padding:8px 10px">${netStr}</td>
      <td style="text-align:center;padding:8px 10px">${CONFIDENCE_BADGE[p.confidence]}</td>
      <td style="padding:8px 10px;font-size:0.82em;color:#555;line-height:1.6;min-width:300px">${escapeHtml(p.explanation)}</td>
    </tr>`;
  }).join('\n');

  return `<section style="margin-bottom:3rem">
    <h2 style="color:#333;border-bottom:3px solid #4CAF50;padding-bottom:8px">${escapeHtml(label)}</h2>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:0.88rem">
        <thead><tr>
          <th style="${TH}">#</th>
          <th style="${TH};text-align:left">Name</th>
          <th style="${TH}">Rounds<br><small>(post-settle)</small></th>
          <th style="${TH}">Avg Rank<br><small>(weighted)</small></th>
          <th style="${TH}">W–L</th>
          <th style="${TH}">Win%</th>
          <th style="${TH}">Net/Match</th>
          <th style="${TH}">Confidence</th>
          <th style="${TH};text-align:left">Explanation</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function renderHtml(ranked, meta) {
  const sections = Object.entries(ranked)
    .map(([cat, players]) => renderCategoryTable(players, CATEGORY_LABELS[cat] || cat))
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>E5 Badminton Ladder — Historical Rankings</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 1500px; margin: 0 auto; padding: 1.5rem; color: #222; }
    h1   { color: #1a1a1a; margin-bottom: 0.5rem; }
    table tbody tr:hover { background: #e8f5e9 !important; }
    .meta { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:6px; padding:1rem 1.5rem; margin-bottom:2rem; font-size:0.9rem; line-height:1.8; }
    .note { background:#fffde7; border:1px solid #ffe082; border-radius:6px; padding:1rem 1.5rem; margin-top:2rem; font-size:0.82rem; line-height:1.8; }
  </style>
</head>
<body>
  <h1>🏸 E5 Badminton Ladder — Historical Rankings</h1>
  <div class="meta">
    <strong>Generated:</strong> ${escapeHtml(meta.generatedAt)}<br>
    <strong>Seasons covered:</strong> ${meta.seasons.map(escapeHtml).join(', ')}<br>
    <strong>Completed rounds:</strong> ${meta.totalRounds}<br>
    <strong>Total historical matches:</strong> ${meta.totalMatches}<br>
    <strong>Players included:</strong> ${meta.totalPlayers} (active + inactive, excludes drop-ins)
  </div>
  ${sections}
  <div class="note">
    <strong>Methodology</strong><br>
    Rankings use a <em>weighted average position in category</em> across all completed rounds.
    The most recent 5 rounds are weighted 2× relative to earlier rounds to favour current form.
    Consecutive <em>promoted</em> rounds at the very start of a career are stripped as a
    <em>settling-in phase</em> — new players always enter from the bottom regardless of skill,
    so those initial rounds do not reflect true level.
    Tiebreakers: win rate → average net score per match.<br><br>
    <strong>Confidence levels —</strong>
    🟢 <strong>High</strong>: 8+ stable post-settle rounds, rank std dev &lt; 2.5.
    🟡 <strong>Medium</strong>: 4–7 post-settle rounds, or 8+ with high variance.
    🔴 <strong>Low</strong>: ≤3 post-settle rounds, or player still settling in.
  </div>
</body>
</html>`;
}

// ── main ──────────────────────────────────────────────────────────────────────

function main() {
  console.log('Loading data from', DATA_FILE);
  const data = loadData();

  const allRounds  = getAllRoundsChronological(data);
  const allMatches = getAllMatchesChronological(data);
  const trajectories      = buildPlayerTrajectories(allRounds);
  const matchStatsByPlayerId = buildPlayerMatchStats(allMatches);

  const playerByName  = {};
  const playerIdByName = {};
  data.players.forEach(p => {
    playerByName[p.name]   = p;
    playerIdByName[p.name] = p.id;
  });

  const ranked = {};

  for (const cat of ['huitailang', 'xiyangyang']) {
    const catPlayers = [];

    for (const [name, traj] of Object.entries(trajectories)) {
      if (traj.category !== cat) continue;

      const player     = playerByName[name];
      // Skip players flagged as drop-ins; they're guests not ladder members
      if (player?.isDropin) continue;

      const playerId   = playerIdByName[name];
      const matchStats = matchStatsByPlayerId[playerId] || { matches: 0, wins: 0, totalNetScore: 0 };
      const winRate    = matchStats.matches > 0 ? matchStats.wins / matchStats.matches : 0;
      const avgNetScorePerMatch = matchStats.matches > 0 ? matchStats.totalNetScore / matchStats.matches : 0;

      const rawSettleCount  = detectSettlingIn(traj.rounds);
      const isStillSettling = rawSettleCount >= traj.rounds.length && traj.rounds.length > 0;
      const settleRoundsCount = rawSettleCount;
      const postSettleRounds  = isStillSettling ? [] : traj.rounds.slice(rawSettleCount);

      const adjustedAvgRank = computeWeightedAvgRank(postSettleRounds);
      const stdDev          = computeStdDev(postSettleRounds);
      const confidence      = assignConfidence(postSettleRounds, stdDev, isStillSettling);

      const explanation = buildExplanation({
        totalRounds: traj.rounds.length,
        settleRoundsCount,
        postSettleRounds,
        adjustedAvgRank,
        stdDev,
        confidence,
        winRate,
        avgNetScore: avgNetScorePerMatch,
        matchCount: matchStats.matches,
        wins: matchStats.wins,
      });

      catPlayers.push({
        name,
        active: player ? player.active : false,
        settleRoundsCount,
        postSettleRounds,
        adjustedAvgRank,
        stdDev,
        matchStats,
        winRate,
        avgNetScorePerMatch,
        confidence,
        explanation,
      });
    }

    ranked[cat] = rankCategory(catPlayers);
  }

  const totalMatches = Object.values(data.matchHistory)
    .reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);

  const meta = {
    generatedAt: new Date().toLocaleString('en-CA'),
    seasons: Object.keys(data.roundHistory)
      .sort((a, b) => getSeasonStartYear(a) - getSeasonStartYear(b)),
    totalRounds:   allRounds.length,
    totalMatches,
    totalPlayers:  Object.values(ranked).reduce((s, arr) => s + arr.length, 0),
  };

  const html = renderHtml(ranked, meta);

  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, html, 'utf8');

  console.log(`\n✅ Report written to: ${OUTPUT_FILE}`);
  for (const [cat, players] of Object.entries(ranked)) {
    const high = players.filter(p => p.confidence === 'high').length;
    const med  = players.filter(p => p.confidence === 'medium').length;
    const low  = players.filter(p => p.confidence === 'low').length;
    console.log(`   ${CATEGORY_LABELS[cat]}: ${players.length} players  (🟢${high} 🟡${med} 🔴${low})`);
  }
}

main();