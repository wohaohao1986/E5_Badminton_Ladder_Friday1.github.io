/**
 * app-season.js
 * 
 * Season and history management module for E5 Badminton Ladder
 * Handles: season selection, historical records display, season helpers
 * 
 * Dependencies:
 * - api.js (syncDataFromServer)
 * - app.js (data, CATEGORIES, getPlayerName, renderAdmin)
 * - Global: data, CATEGORIES, expandedPlayers, window namespace
 * 
 * Page-Specific Functions:
 * - renderHistory() - Render history page with season selector and round results
 * - updateRoundHistory() - Update round details when round selection changes
 * - getSeasonLabel() - Format season key to display label (e.g., "2026/27")
 * - getSeasonDateRange() - Format season date range (e.g., "2026年9月 - 2027年5月")
 * - getSeasonStatusLabel() - Format season status display (当前/已结束)
 * - getPlayerSeasonDisplayData() - Gather player statistics for a specific season
 * 
 * State:
 * - selectedSeasonForHistory - Track selected season for history page view
 */

// Season tracking for UI
let selectedSeasonForHistory = null;

/**
 * Get display label for a season key
 * @param {string} seasonKey - Season identifier (e.g., "2026/27")
 * @returns {string} Formatted season label
 */
function getSeasonLabel(seasonKey) {
  return seasonKey || '未知';
}

/**
 * Get formatted date range for a season
 * @param {string} seasonKey - Season identifier (e.g., "2026/27")
 * @returns {string} Date range (e.g., "2026年9月 - 2027年5月")
 */
function getSeasonDateRange(seasonKey) {
  if (!seasonKey) return '';
  const parts = seasonKey.split('/');
  if (parts.length !== 2) return '';
  const startYear = parts[0];
  const endYear = '20' + parts[1];
  return `${startYear}年9月 - ${endYear}年5月`;
}

/**
 * Get formatted status label for a season
 * @param {string} status - Season status ('active' or other)
 * @returns {string} Status label
 */
function getSeasonStatusLabel(status) {
  return status === 'active' ? '(当前)' : '(已结束)';
}

/**
 * Calculate player statistics for a specific season
 * Handles both current season (from live data) and past seasons (from snapshots)
 * @param {Object} player - Player object
 * @param {string} seasonKey - Season identifier
 * @returns {Object} Player stats for the season
 */
function getPlayerSeasonDisplayData(player, seasonKey) {
  if (!player) return null;

  if (seasonKey === data.currentSeason) {
    const seasonRounds = Array.isArray(data.roundHistory?.[seasonKey]) ? data.roundHistory[seasonKey] : [];
    const seasonMatches = Array.isArray(data.matchHistory?.[seasonKey]) ? data.matchHistory[seasonKey] : [];
    // player.ranking is authoritative; round history order diverges for promoted/relegated players
    const currentRanking = typeof player.ranking === 'number' ? player.ranking : '-';
    const roundsPlayed = seasonRounds.filter(round => Array.isArray(round.rankings) && round.rankings.some(r => r.name === player.name && r.category === player.category)).length;
    const playerMatches = seasonMatches.filter(match => match.completed && ((match.team1 || []).includes(player.id) || (match.team2 || []).includes(player.id)));
    const playerMatchesTwentyOne = playerMatches.filter(match => Math.max(match.score1 || 0, match.score2 || 0) === 21);
    const playerMatchesFifteen = playerMatches.filter(match => Math.max(match.score1 || 0, match.score2 || 0) === 15);

    return {
      ranking: currentRanking,
      avgRankInCat: typeof player.avgRankInCat === 'number' ? player.avgRankInCat : '-',
      roundPlayed: roundsPlayed,
      numberOfMatchesTwentyOne: playerMatchesTwentyOne.length,
      winsTwentyOne: playerMatchesTwentyOne.reduce((wins, match) => wins + ((match.team1 || []).includes(player.id)
        ? (match.score1 > match.score2 ? 1 : 0)
        : (match.score2 > match.score1 ? 1 : 0)), 0),
      totalNetScoreTwentyOne: playerMatchesTwentyOne.reduce((total, match) => total + ((match.team1 || []).includes(player.id)
        ? ((match.score1 || 0) - (match.score2 || 0))
        : ((match.score2 || 0) - (match.score1 || 0))), 0),
      numberOfMatchesFifteen: playerMatchesFifteen.length,
      winsFifteen: playerMatchesFifteen.reduce((wins, match) => wins + ((match.team1 || []).includes(player.id)
        ? (match.score1 > match.score2 ? 1 : 0)
        : (match.score2 > match.score1 ? 1 : 0)), 0),
      totalNetScoreFifteen: playerMatchesFifteen.reduce((total, match) => total + ((match.team1 || []).includes(player.id)
        ? ((match.score1 || 0) - (match.score2 || 0))
        : ((match.score2 || 0) - (match.score1 || 0))), 0),
      statusText: player.active ? '参赛' : '未参赛'
    };
  }

  const seasonSnapshot = player.seasonHistory?.[seasonKey];
  if (!seasonSnapshot) {
    return {
      ranking: '-', avgRankInCat: '-', roundPlayed: 0,
      numberOfMatchesTwentyOne: 0, winsTwentyOne: 0, totalNetScoreTwentyOne: 0,
      numberOfMatchesFifteen: 0, winsFifteen: 0, totalNetScoreFifteen: 0,
      statusText: '未参赛'
    };
  }
  return {
    ranking: typeof seasonSnapshot.finalRanking === 'number' ? seasonSnapshot.finalRanking : '-',
    avgRankInCat: typeof seasonSnapshot.avgRankInCat === 'number' ? seasonSnapshot.avgRankInCat : '-',
    roundPlayed: seasonSnapshot.roundsPlayed || 0,
    numberOfMatchesTwentyOne: seasonSnapshot.numberOfMatches || 0,
    winsTwentyOne: seasonSnapshot.wins || 0,
    totalNetScoreTwentyOne: seasonSnapshot.totalNetScore || 0,
    numberOfMatchesFifteen: 0,
    winsFifteen: 0,
    totalNetScoreFifteen: 0,
    statusText: '已结算'
  };
}

/**
 * Render the history page with season selector and round details
 * Displays rankings and match results for selected round
 */
function renderHistory() {
  const container = document.getElementById('history-content');
  if (!container) return;
  
  // Initialize season selector if not already set
  if (!selectedSeasonForHistory && data.seasons) {
    const seasonEntries = Object.entries(data.seasons);
    const populatedSeason = [...seasonEntries]
      .sort(([a], [b]) => b.localeCompare(a)) // most recent first
      .find(([seasonKey]) => {
        const roundHistory = Array.isArray(data.roundHistory?.[seasonKey]) ? data.roundHistory[seasonKey] : [];
        const matchHistory = Array.isArray(data.matchHistory?.[seasonKey]) ? data.matchHistory[seasonKey] : [];
        return roundHistory.length > 0 || matchHistory.length > 0;
      });
    selectedSeasonForHistory = populatedSeason ? populatedSeason[0] : data.currentSeason;
  }
  
  // Add season selector and info
  const seasons = data.seasons || {};
  const seasonKeys = Object.keys(seasons).sort().reverse();
  let html = '';
  
  if (seasonKeys.length > 0) {
    html += `<div style="margin-bottom:20px;padding:15px;background:#f0f7f0;border-radius:6px;">
      <label for="history-season-select" style="font-weight:bold;margin-right:10px;">赛季选择：</label>
      <select id="history-season-select" onchange="selectedSeasonForHistory = this.value; renderHistory()" style="padding:8px 12px;border:1px solid #4CAF50;border-radius:4px;font-size:14px;">`;
    
    seasonKeys.forEach(seasonKey => {
      const season = seasons[seasonKey];
      const label = getSeasonLabel(seasonKey);
      const status = getSeasonStatusLabel(season.status);
      const selected = (selectedSeasonForHistory === seasonKey) ? 'selected' : '';
      html += `<option value="${seasonKey}" ${selected}>📊 ${label} ${status}</option>`;
    });
    
    html += `</select>
      <span style="margin-left:15px;color:#666;font-size:13px;">
        📅 ${getSeasonDateRange(selectedSeasonForHistory)}
      </span>
    </div>`;
  }
  
  // Get history for selected season
  const roundHistoryByKey = data.roundHistory || {};
  const matchHistoryByKey = data.matchHistory || {};
  
  const selectedRoundHistory = Array.isArray(roundHistoryByKey[selectedSeasonForHistory]) ? roundHistoryByKey[selectedSeasonForHistory] : [];
  const selectedMatchHistory = Array.isArray(matchHistoryByKey[selectedSeasonForHistory]) ? matchHistoryByKey[selectedSeasonForHistory] : [];

  const storedFinalRound = data.seasons?.[selectedSeasonForHistory]?.finalRound;

  html += `<div class="card">
    <div class="mb-15">
      <label for="round-select" style="display: block; margin-bottom: 5px; font-weight: bold;">选择轮次</label>
      <select id="round-select" onchange="updateRoundHistory()">
        <option value="">-- 请选择 --</option>
      </select>
    </div>
    <div id="round-history" class="hidden"></div>
  </div>`;

  container.innerHTML = html;

  const select = document.getElementById('round-select');
  const roundHistoryContainer = document.getElementById('round-history');
  if (!select || !roundHistoryContainer) return;

  if (selectedRoundHistory.length === 0 && selectedMatchHistory.length === 0) {
    roundHistoryContainer.classList.remove('hidden');
    roundHistoryContainer.innerHTML = '<div class="card"><p>该赛季暂无历史记录</p></div>';
    return;
  }

  // Only show rounds that actually exist in this season's history
  const roundNumbers = [...new Set(selectedRoundHistory.map(r => r.round))].sort((a, b) => b - a);

  select.innerHTML = '<option value="">-- 请选择 --</option>';
  roundNumbers.forEach(r => {
    select.innerHTML += `<option value="${r}">第${r}轮</option>`;
  });

  if (roundNumbers.length > 0) select.value = String(roundNumbers[0]);
  updateRoundHistory();
}

/**
 * Update round history display when round selection changes
 * Shows rankings and match results for the selected round
 */
function updateRoundHistory(){
  const container = document.getElementById('round-history');
  const roundSelect = document.getElementById('round-select');
  if (!container || !roundSelect) return;
  const round = roundSelect.value;
  
  // Initialize season if not set
  if (!selectedSeasonForHistory && data.currentSeason) {
    selectedSeasonForHistory = data.currentSeason;
  }

  const roundHistoryByKey = data.roundHistory || {};
  const matchHistoryByKey = data.matchHistory || {};
  
  const selectedRoundHistory = Array.isArray(roundHistoryByKey[selectedSeasonForHistory]) ? roundHistoryByKey[selectedSeasonForHistory] : [];
  const selectedMatchHistory = Array.isArray(matchHistoryByKey[selectedSeasonForHistory]) ? matchHistoryByKey[selectedSeasonForHistory] : [];

  const roundHistory = selectedRoundHistory.filter(item => item.round.toString() === round)[0];
  const roundMatches = selectedMatchHistory.filter(m => m.round.toString() === round && m.completed);

  if (!round) {
    container.classList.remove('hidden');
    container.innerHTML = '<div class="card"><p>请选择轮次查看详情</p></div>';
    return;
  }

  if (!roundHistory) {
    container.classList.remove('hidden');
    container.innerHTML = '<div class="card"><p>该轮次暂无历史记录</p></div>';
    return;
  }

  let html = `<div class="card"><h2>第 ${round} 轮</h2>`;

  Object.keys(CATEGORIES).forEach(cat =>{
    const rankings = roundHistory.rankings.filter(item => item.category === cat);
    if (rankings.length === 0) return;
    html += `<h3 style="color:#4CAF50;margin-top:15px;">${CATEGORIES[cat]}</h3>`;
    html += '<table style="margin-bottom:15px;"><thead><tr><th>排名</th><th>选手</th><th style="text-align:center;">组别</th><th style="text-align:center;">净胜分</th><th style="text-align:center;">升降级</th></tr></thead><tbody>';
    rankings.forEach((item, index) => {
          let changeIcon = '';
          if (item.change === 'promoted') changeIcon = '<span style="color:#4CAF50;">↑ 升级</span>';
          else if (item.change === 'relegated') changeIcon = '<span style="color:#f44336;">↓ 降级</span>';
          else changeIcon = '<span style="color:#999;">-</span>';
          
          html += `<tr>
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td style="text-align:center;">第${item.group}组</td>
            <td style="text-align:center;">${item.netScore > 0 ? '+' : ''}${item.netScore}</td>
            <td style="text-align:center;">${changeIcon}</td>
          </tr>`;
        });
    html += '</tbody></table>';
  });

  html += '<h3>比赛结果</h3>';
  roundMatches.forEach(m => {
      const time = m.timestamp ? new Date(m.timestamp).toLocaleString('zh-CN') : '';
      html += `<div class="match-item match-completed">
        <div>
          <div>${m.team1.map(getPlayerName).join(' / ')} vs ${m.team2.map(getPlayerName).join(' / ')}</div>
          <div style="font-size:12px;color:#666;">${time}</div>
        </div>
        <span style="font-weight:bold;">${m.score1} : ${m.score2}</span>
      </div>`;
    });
  html += '</div>';
  container.innerHTML = html;
  container.classList.remove('hidden');
}
