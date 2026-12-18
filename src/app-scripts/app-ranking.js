/**
 * app-ranking.js - Ranking Page UI Module
 * 
 * This module handles ONLY the ranking page display logic:
 * - Displaying player rankings by category
 * - Sorting rankings by different fields
 * 
 * Note: Player enable/disable/ranking edit functions remain in app.js
 * because they're used in multiple contexts (admin + ranking pages)
 * 
 * Dependencies:
 * - api.js (for server calls)
 * - app.js (for shared state: data, CATEGORIES, getSeasonLabel, etc.)
 */

// Ranking sort state - tracks current sort field and direction
let rankingSortState = {};

// Track selected season for ranking view
let selectedSeasonForRanking = null;

/**
 * Toggle sort direction for a ranking column
 * @param {string} cat - Category (huitailang or xiyangyang)
 * @param {string} field - Field to sort by (ranking, avgRank, etc.)
 */
function sortRankingBy(cat, field) {
  if (!rankingSortState[cat]) rankingSortState[cat] = { field: 'ranking', dir: 'asc' };
  if (rankingSortState[cat].field === field) {
    rankingSortState[cat].dir = rankingSortState[cat].dir === 'asc' ? 'desc' : 'asc';
  } else {
    rankingSortState[cat].field = field;
    rankingSortState[cat].dir = 'asc';
  }
  renderRanking();
}

/**
 * Render the entire ranking page with season selector and player tables
 */
function renderRanking() {
  const container = document.getElementById('ranking-list');
  if (!container) return;
  
  let html = '';
  
  // Initialize season selector if not already set
  if (!selectedSeasonForRanking && data?.currentSeason) {
    selectedSeasonForRanking = data.currentSeason;
  }
  
  // Add season selector
  const seasons = data?.seasons || {};
  const seasonKeys = Object.keys(seasons).sort().reverse();
  if (seasonKeys.length > 0) {
    html += `<div style="margin-bottom:20px;padding:15px;background:#f0f7f0;border-radius:6px;">
      <label for="ranking-season-select" style="font-weight:bold;margin-right:10px;">赛季选择：</label>
      <select id="ranking-season-select" onchange="selectedSeasonForRanking = this.value; renderRanking()" style="padding:8px 12px;border:1px solid #4CAF50;border-radius:4px;font-size:14px;">`;
    
    seasonKeys.forEach(seasonKey => {
      const season = seasons[seasonKey];
      const label = getSeasonLabel(seasonKey);
      const status = getSeasonStatusLabel(season.status);
      const selected = (selectedSeasonForRanking === seasonKey) ? 'selected' : '';
      html += `<option value="${seasonKey}" ${selected}>📊 ${label} ${status}</option>`;
    });
    
    html += `</select>
      <span style="margin-left:15px;color:#666;font-size:13px;">
        📅 ${getSeasonDateRange(selectedSeasonForRanking)}
      </span>
    </div>`;
  }

  Object.keys(CATEGORIES || {}).forEach(cat => {
    const catPlayers = (data?.players || []).filter(p => p.category === cat).sort((a, b) => {
      const ra = typeof a.ranking === 'number' ? a.ranking : Infinity;
      const rb = typeof b.ranking === 'number' ? b.ranking : Infinity;
      return ra - rb;
    });
    if (catPlayers.length === 0) return;

    const state = rankingSortState[cat] || { field: 'ranking', dir: 'asc' };
    const indicator = (field) => {
      if (state.field === field) return state.dir === 'asc' ? ' <span style="color:#4CAF50;font-size:11px;">▲</span>' : ' <span style="color:#4CAF50;font-size:11px;">▼</span>';
      return ' <span style="color:#bbb;font-size:11px;">⇅</span>';
    };

    const displaySeasonKey = selectedSeasonForRanking || data?.currentSeason;
    // Sort a display-only copy — original data is never mutated
    const displayPlayers = [...catPlayers].sort((a, b) => {
      const dir = state.dir === 'asc' ? 1 : -1;
      const aSeason = getPlayerSeasonDisplayData(a, displaySeasonKey);
      const bSeason = getPlayerSeasonDisplayData(b, displaySeasonKey);
      if (state.field === 'avgRank') {
        const ra = typeof aSeason.avgRankInCat === 'number' ? aSeason.avgRankInCat : Infinity;
        const rb = typeof bSeason.avgRankInCat === 'number' ? bSeason.avgRankInCat : Infinity;
        return (ra - rb) * dir;
      } else if (state.field === 'win') {
        return (((aSeason.winsTwentyOne || 0) - (bSeason.winsTwentyOne || 0)) || 0) * dir;
      } else if (state.field === 'netScore') {
        return (((aSeason.totalNetScoreTwentyOne || 0) - (bSeason.totalNetScoreTwentyOne || 0)) || 0) * dir;
      } else {
        const ra = typeof aSeason.ranking === 'number' ? aSeason.ranking : Infinity;
        const rb = typeof bSeason.ranking === 'number' ? bSeason.ranking : Infinity;
        return (ra - rb) * dir;
      }
    });

    const catName = CATEGORIES?.[cat] || cat;
    html += `<div style="margin-bottom:30px;">
      <h3 style="color:#333;border-bottom:2px solid #4CAF50;padding-bottom:10px;margin-bottom:15px;">${catName}</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr style="background:#f5f5f5;border-bottom:2px solid #ddd;">
            <th style="padding:12px;text-align:left;cursor:pointer;user-select:none;" onclick="sortRankingBy('${cat}', 'ranking')">排名${indicator('ranking')}</th>
            <th style="padding:12px;text-align:left;">选手名字</th>
            <th style="padding:12px;text-align:center;cursor:pointer;user-select:none;" onclick="sortRankingBy('${cat}', 'avgRank')">平均排名${indicator('avgRank')}</th>
            <th style="padding:12px;text-align:center;cursor:pointer;user-select:none;" onclick="sortRankingBy('${cat}', 'win')">胜数${indicator('win')}</th>
            <th style="padding:12px;text-align:center;cursor:pointer;user-select:none;" onclick="sortRankingBy('${cat}', 'netScore')">净赛差${indicator('netScore')}</th>
            <th style="padding:12px;text-align:center;">比赛数</th>
          </tr>
        </thead>
        <tbody>`;

    displayPlayers.forEach((player, idx) => {
      const season = getPlayerSeasonDisplayData(player, displaySeasonKey);
      if (!season) return;

      const rank = season.ranking === '-' ? '-' : `第 ${season.ranking} 名`;
      const avgRank = typeof season.avgRankInCat === 'number' ? season.avgRankInCat.toFixed(2) : '-';
      const wins = season.winsTwentyOne || 0;
      const netScore = season.totalNetScoreTwentyOne || 0;
      const matches = season.numberOfMatchesTwentyOne || 0;

      html += `<tr style="border-bottom:1px solid #eee;${idx % 2 === 0 ? 'background:#fafafa;' : ''}">
        <td style="padding:12px;font-weight:bold;color:#4CAF50;">${rank}</td>
        <td style="padding:12px;">
          <span style="cursor:pointer;text-decoration:underline;color:#2196F3;" onclick="showPlayerRankingDetails('${escapeHtml(player.id)}')">
            ${escapeHtml(player.name)}
          </span>
        </td>
        <td style="padding:12px;text-align:center;">${avgRank}</td>
        <td style="padding:12px;text-align:center;">${wins}</td>
        <td style="padding:12px;text-align:center;">${netScore > 0 ? '+' : ''}${netScore}</td>
        <td style="padding:12px;text-align:center;">${matches}</td>
      </tr>`;
    });

    html += `</tbody></table></div>`;
  });

  container.innerHTML = html;
}

/**
 * Show player ranking details (helper for future expansion)
 * @param {string} playerId - ID of player
 */
function showPlayerRankingDetails(playerId) {
  const player = window.data?.players.find(p => p.id === playerId);
  if (!player) return;

  document.getElementById('player-ranking-details')?.remove();
  const seasonKey = selectedSeasonForRanking || data?.currentSeason;
  const season = getPlayerSeasonDisplayData(player, seasonKey);
  const rank = season?.ranking === '-' ? '未排名' : `第 ${season.ranking} 名`;
  const avgRank = typeof season?.avgRankInCat === 'number' ? season.avgRankInCat.toFixed(2) : '-';

  const box = document.createElement('div');
  box.id = 'player-ranking-details';
  box.style.cssText = 'position:fixed;top:20px;right:20px;width:min(360px,calc(100% - 40px));background:#fff;border:3px solid #4CAF50;border-radius:8px;padding:16px 20px;box-shadow:0 4px 12px rgba(0,0,0,0.15);z-index:10000;';
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <strong style="font-size:16px;">${escapeHtml(player.name)}</strong>
      <button type="button" onclick="document.getElementById('player-ranking-details')?.remove()" style="border:none;background:none;cursor:pointer;font-size:18px;color:#888;" aria-label="关闭">×</button>
    </div>
    <div style="color:#4CAF50;font-weight:bold;margin-bottom:8px;">${rank}</div>
    <div style="color:#666;font-size:13px;line-height:1.8;">
      平均排名：${avgRank}<br>
      胜数：${season?.winsTwentyOne || 0} &nbsp; 净赛差：${season?.totalNetScoreTwentyOne || 0}<br>
      比赛数：${season?.numberOfMatchesTwentyOne || 0}
    </div>`;
  document.body.appendChild(box);
}
