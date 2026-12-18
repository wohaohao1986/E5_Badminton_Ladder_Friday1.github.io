/**
 * app-admin.js
 * 
 * Admin panel UI and player management module for E5 Badminton Ladder
 * Handles: player management, group generation, round completion, season management
 * 
 * Dependencies:
 * - api.js (updateDataToServer, syncDataFromServer, sendAuthenticatedRequest, addDataToServer)
 * - app.js (data, CATEGORIES, getPlayerName, renderMatch, renderScore, renderHistory, renderRanking, hasAnyMatchStarted, expandedPlayers, getSeasonLabel, getSeasonDateRange, promptForAdminCredentials)
 * - app-groups.js (showGroupPlayerSelector)
 * - Global: data, CATEGORIES, expandedPlayers, window namespace
 * 
 * Page-Specific Functions:
 * - renderAdmin() - Render admin panel with player list, groups, and statistics
 * - togglePlayerButtons() - Toggle visibility of player action buttons
 * - changePlayerCategory() - Change player's category
 * - addPlayer() - Add new player to system
 * - deletePlayer() - Delete player from system
 * - togglePlayerActive() - Enable/disable player status
 * - togglePlayerAbsent() - Mark player as absent
 * - editPlayerRanking() - Edit player ranking position
 * - resetPlayersInGroup() - Reset players in a specific group
 * - generateGroups() - Generate groups for current round
 * - generateMatches() - Generate matches for current round
 * - generateGroupsAndMatches() - Generate both groups and matches
 * - finishRound() - Complete round with auto-ranking
 * - startNewSeason() - Start a new tournament season
 * - showRankingInfoBox() - Display player enable/disable result box
 * - autoFillScores() - Auto-fill scores (testing)
 * - calculatePlayerStats() - Recalculate player statistics (testing)
 */

/**
 * Render the admin panel with player list, groups, and statistics
 */
function renderAdmin() {
  document.getElementById('player-count').textContent = data.players.length;
  const activePlayers = data.players.filter(p => p.active);
  document.getElementById('active-count').textContent = activePlayers.length;
  
  let html = '';
  Object.keys(CATEGORIES).forEach(cat => {
    const catPlayers = data.players.filter(p => p.category === cat).sort((a, b) => a.ranking - b.ranking);
    if (catPlayers.length === 0) return;
    
    html += `<h3 style="color:#4CAF50;margin-top:20px;margin-bottom:10px;">${CATEGORIES[cat]}</h3>`;
    catPlayers.forEach((p, index) => {
      const statusClass = p.active ? '' : 'player-inactive';
      const statusBtn = p.active 
        ? `<button onclick="togglePlayerActive('${p.id}')" class="btn-warning" style="padding:5px 10px;font-size:12px;">停用</button>`
        : `<button onclick="togglePlayerActive('${p.id}')" class="btn-info" style="padding:5px 10px;font-size:12px;">启用</button>`;
      const absentCheckbox = !p.active
        ? `<span onclick="event.stopPropagation();togglePlayerAbsent('${p.id}')" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;user-select:none;" title="仅缺席比赛或家属替换">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border:2px solid ${p.isAbsent ? '#fff' : '#795548'};border-radius:3px;background:${p.isAbsent ? '#795548' : '#fff'};color:#fff;font-size:13px;flex-shrink:0;">${p.isAbsent ? '✓' : ''}</span>
            <span style="font-size:12px;color:${p.isAbsent ? '#fff' : '#555'};">仅缺席比赛或家属替换</span>
          </span>`
        : '';
      const backgroundColor = p.isAbsent ? '#795548' : (p.isDropin ? '#E1BEE7' : '#C8E6C9');
      const isExpanded = expandedPlayers.has(p.id);
      const toggleIcon1 = isExpanded ? '▼' : '▶';
      
      const textColor = p.isAbsent ? 'color:#fff!important;' : '';

      html += `<div class="ranking-item ${statusClass}" style="background-color:${backgroundColor}!important;flex-direction:column;align-items:flex-start;" onclick="togglePlayerButtons('${p.id}', event)">
        <div style="display:flex;align-items:center;gap:10px;width:100%;">
          <span style="font-weight:bold;min-width:40px;${textColor}">#${p.ranking}</span>
          <span style="flex:1;cursor:pointer;display:flex;align-items:center;gap:8px;${textColor}"><span style="font-size:14px;width:16px;display:inline-block;text-align:center;">${toggleIcon1}</span>${p.name}</span>
          ${absentCheckbox}
        </div>
        <fieldset style="display:${isExpanded ? 'block' : 'none'};border:none;padding:0;margin:10px 0 0 0;padding-left:60px;" class="player-buttons-${p.id}" onclick="event.stopPropagation();">
          <button onclick="changePlayerCategory('${p.id}')" class="btn-info" style="padding:5px 10px;font-size:12px;margin-right:5px;">改类别</button>
          <button onclick="editPlayerRanking('${p.id}')" class="btn-info" style="padding:5px 10px;font-size:12px;margin-right:5px;">改排名</button>
          ${statusBtn}
          <button onclick="deletePlayer('${p.id}')" class="btn-danger" style="padding:5px 10px;font-size:12px;">删除</button>
        </fieldset>
      </div>`;
    });
  });
  document.getElementById('player-ranking-list').innerHTML = html || '<p>暂无选手</p>';

  if (data && data.groups && data.groups.length > 0) {
    html = '<h3>当前分组</h3>';
    Object.keys(CATEGORIES).forEach(cat => {
      const catGroups = data.groups.filter(g => g.category === cat).sort((a, b) => a.level - b.level);
      if (catGroups.length === 0) return;
      html += `<h4 style="color:#4CAF50;margin-top:15px;">${CATEGORIES[cat]}</h4>`;
      catGroups.forEach(g => {
        html += `<div style="padding:10px;background:#f5f5f5;border-radius:6px;margin-bottom:8px;">
          <strong>第 ${g.level} 组（${g.playerIds.length}人）：</strong>${g.playerIds.map(getPlayerName).join('、')}
        </div>`;
      });
    });
    document.getElementById('current-groups').innerHTML = html;
    
    // Add rearrange buttons for each category with groups
    let buttonsHtml = '';
    Object.keys(CATEGORIES).forEach(cat => {
      const catGroups = data.groups.filter(g => g.category === cat);
      if (catGroups.length > 0) {
        buttonsHtml += `<button onclick="showRearrangeGroupsModal('${cat}')" class="btn-info" style="margin-right:10px;margin-top:10px;">重新排列${CATEGORIES[cat]}组</button>`;
      }
    });
    if (buttonsHtml) {
      document.getElementById('current-groups').innerHTML += '<div style="margin-top:15px;">' + buttonsHtml + '</div>';
    }
  } else {
    document.getElementById('current-groups').innerHTML = '';
  }

  const currentMatches = data && data.matches ? data.matches.filter(m => m.round === data.currentRound) : [];
  const currentGroups = data && data.groups ? data.groups : [];
  const currentSeason = data.currentSeason || '未知';
  
  document.getElementById('stat-round').textContent = data.currentRound;
  document.getElementById('stat-players').textContent = data.players.length;
  document.getElementById('stat-active').textContent = activePlayers.length;
  document.getElementById('stat-groups').textContent = currentGroups.length;
  document.getElementById('stat-matches').textContent = currentMatches.length;
  document.getElementById('stat-completed').textContent = currentMatches.filter(m => m.completed).length;
  
  // Add season info and new season button
  const seasonCard = document.getElementById('season-card');
  if (seasonCard) {
    const dateRange = getSeasonDateRange(currentSeason);
    seasonCard.innerHTML = `
      <h2>赛季管理</h2>
      <p style="margin-bottom: 10px;">
        <strong>当前赛季：</strong> 
        <span style="color:#4CAF50;font-size:16px;font-weight:bold;">${currentSeason}</span>
        <span style="color:#666;margin-left:10px;">${dateRange}</span>
      </p>
      <button onclick="startNewSeason()" class="btn-danger" style="margin-top:10px;">
        🚀 启动新赛季（管理员）
      </button>
    `;
  }
}

/**
 * Toggle visibility of player action buttons
 * @param {string} playerId - ID of player
 * @param {Event} event - Click event
 */
function togglePlayerButtons(playerId, event) {
  event.preventDefault();
  if (expandedPlayers.has(playerId)) {
    expandedPlayers.delete(playerId);
  } else {
    expandedPlayers.add(playerId);
  }
  renderAdmin();
}

/**
 * Change player's category (huitailang ↔ xiyangyang)
 * @param {string} id - Player ID
 */
async function changePlayerCategory(id) {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法修改选手类别');
    return;
  }

  const player = data.players.find(p => p.id === id);
  if (!player) return;
  
  const catKeys = Object.keys(CATEGORIES);
  const catChoices = catKeys.map((k, i) => `${i + 1} - ${CATEGORIES[k]}`).join('\n');
  const newCat = prompt(`${player.name} 当前类别：${CATEGORIES[player.category]}\n\n请输入新类别：\n${catChoices}`);

  const catMap = Object.fromEntries(catKeys.map((k, i) => [String(i + 1), k]));
  const selectedCat = catMap[newCat];
  
  if (!selectedCat) {
    alert('无效的类别');
    return;
  }
  
  if (selectedCat === player.category) {
    alert('类别未改变');
    return;
  }
  
  const serverRes = await updateDataToServer('/api/player', {id: id, category: selectedCat});
  await syncDataFromServer();
  alert(serverRes.message);
  renderAdmin();
  renderMatch();
}

/**
 * Add new player to the system
 */
async function addPlayer() {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法添加选手');
    return;
  }

  const category = document.getElementById('new-player-category').value;
  const name = document.getElementById('new-player-name').value.trim();
  const isDropin = document.getElementById('dropin-checkbox').checked;
  if (!name) {
    alert('请输入选手姓名');
    return;
  }
  const newPlayer = { 
    id: `player-${Date.now()}`, 
    name, 
    active: true,
    category: category,
    isDropin: isDropin,
    numberOfMatchesTwentyOne: 0,
    winsTwentyOne: 0,
    totalNetScoreTwentyOne: 0,
    numberOfMatchesFifteen: 0,
    winsFifteen: 0,
    totalNetScoreFifteen: 0
  };
  
  const response = await addDataToServer('/api/player', newPlayer);
  if (response) {
    alert(response.message);
  }
  await syncDataFromServer();
  document.getElementById('new-player-name').value = '';
  renderAdmin();
}

/**
 * Delete player from the system (requires admin auth)
 * @param {string} id - Player ID
 */
async function deletePlayer(id) {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法删除选手');
    return;
  }

  if (!confirm('确定要删除这名选手吗？')) return;
  alert('删除选手需要管理员身份');
  try {
    const result = await sendAuthenticatedRequest('/api/player/delete', { id: id });
    alert(result.message);
    await syncDataFromServer();
    renderAdmin();
    renderMatch();
  } catch (err) {
    console.error('Server delete failed:', err);
  }
}

/**
 * Toggle player active/inactive status
 * @param {string} id - Player ID
 */
async function togglePlayerActive(id) {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法启用/停用选手');
    return;
  }

  const player = data.players.find(p => p.id === id);
  const newActiveStatus = !player.active;

  const response = await updateDataToServer('/api/player/', { id, active: newActiveStatus });
  showRankingInfoBox(player, response);
  await syncDataFromServer();
  renderAdmin();
  renderMatch();
  renderScore();
}

/**
 * Display styled info box showing result of enable/disable operation
 * Auto-removes after 6 seconds; previous box is dismissed first
 * @param {Object} player - Player object
 * @param {Object} response - Server response with ranking info
 */
function showRankingInfoBox(player, response) {
  document.getElementById('ranking-info-box')?.remove();

  const info = response?.rankingInfo || {};
  const { rank, reason, neighborAbove, neighborAboveRank, neighborBelow, neighborBelowRank, avgRankInCat } = info;

  let rankLine = '';
  let reasonLine = '';
  let rankColor = '#2196F3';

  if (reason === 'deactivated') {
    rankLine = '已停用';
    reasonLine = '选手已被设为不活跃';
    rankColor = '#f44336';
  } else if (reason === 'restored') {
    rankLine = `已启用 → 第 ${rank} 名`;
    if (neighborAbove && neighborBelow) {
      reasonLine = `恢复至上轮位置（位于 ${neighborAbove} #${neighborAboveRank} 和 ${neighborBelow} #${neighborBelowRank} 之间）`;
    } else if (neighborAbove) {
      reasonLine = `恢复至上轮位置（位于 ${neighborAbove} #${neighborAboveRank} 之后）`;
    } else if (neighborBelow) {
      reasonLine = `恢复至上轮位置（位于 ${neighborBelow} #${neighborBelowRank} 之前）`;
    } else {
      reasonLine = '恢复至上轮位置';
    }
    rankColor = '#4CAF50';
  } else if (reason === 'activate_new') {
    rankLine = `已启用 → 第 ${rank} 名`;
    reasonLine = avgRankInCat !== '-' && avgRankInCat !== undefined ? `按平均排名 ${avgRankInCat.toFixed(2)} 分配` : '按新选手最后排名分配';
    rankColor = '#4CAF50';
  } else if (reason === 'avgRank') {
    rankLine = `已启用 → 第 ${rank} 名`;
    reasonLine = typeof avgRankInCat === 'number'
      ? `按平均排名 ${avgRankInCat.toFixed(2)} 分配`
      : '按平均排名分配';
    rankColor = '#4CAF50';
  } else if (reason === 'noHistory') {
    rankLine = `已启用 → 第 ${rank} 名`;
    reasonLine = '按新选手或无历史排名规则分配';
    rankColor = '#4CAF50';
  } else {
    rankLine = '操作完成';
    reasonLine = '';
  }

  const html = `
    <div id="ranking-info-box" style="position:fixed;top:80px;left:50%;transform:translateX(-50%);background:#fff;border:3px solid ${rankColor};border-radius:8px;padding:15px 20px;box-shadow:0 4px 12px rgba(0,0,0,0.15);z-index:10000;width:min(420px,calc(100% - 40px));box-sizing:border-box;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div style="font-weight:bold;color:${rankColor};font-size:16px;margin-bottom:5px;">${escapeHtml(player.name)} ${rankLine}</div>
        <button type="button" onclick="document.getElementById('ranking-info-box')?.remove()" style="border:none;background:none;cursor:pointer;font-size:18px;color:#888;padding:0 2px;" aria-label="关闭">×</button>
      </div>
      <div style="color:#666;font-size:13px;">${escapeHtml(reasonLine)}</div>
      <div style="color:#999;font-size:11px;margin-top:8px;text-align:right;">6秒后自动关闭</div>
    </div>`;
  
  document.body.insertAdjacentHTML('beforeend', html);
  setTimeout(() => document.getElementById('ranking-info-box')?.remove(), 6000);
}

/**
 * Toggle player absent status (for already inactive players)
 * @param {string} id - Player ID
 */
async function togglePlayerAbsent(id) {
  const player = data.players.find(p => p.id === id);
  const newAbsentStatus = !player.isAbsent;

  const response = await updateDataToServer('/api/player/', { id, isAbsent: newAbsentStatus });
  await syncDataFromServer();
  renderAdmin();
}

/**
 * Edit player ranking position (requires match not started)
 * @param {string} playerId - Player ID
 */
async function editPlayerRanking(playerId) {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法修改排名');
    return;
  }

  const player = data.players.find(p => p.id === playerId);
  if (player.active === false) {
    alert('选手未参赛，无法修改排名');
    return;
  }
  const currentRank = player.ranking;
  const activePlayersInCategory = data.players.filter(p => p.category === player.category && typeof p.ranking === 'number');
  const newRank = prompt(`${player.name} 当前排名：第 ${currentRank} 名\n\n请输入新排名（1-${activePlayersInCategory.length}）：`);
  if (!newRank) return;
  
  const newRankNum = parseInt(newRank);
  if (isNaN(newRankNum) || newRankNum < 1 || newRankNum > activePlayersInCategory.length) {
    alert('无效的排名');
    return;
  }
  
  if (newRankNum === currentRank) {
    alert('排名未改变');
    return;
  }

  const result = await sendAuthenticatedRequest('/api/player/', { id: playerId, ranking: newRankNum });
  if (result) {
    alert(result.message);
    await syncDataFromServer();
    alert('请注意：修改排名后需要重新生成分组和比赛！');
    renderAdmin();
    renderMatch();
  }
}

/**
 * Reset players in a specific group
 */
async function resetPlayersInGroup() {
  const groups = data.groups;
  
  if (groups.length === 0) {
    alert('没有可用的分组');
    return;
  }

  const result = await showGroupPlayerSelector(groups);
  if (!result) return;

  const response = await sendAuthenticatedRequest('/api/resetGroup', {
    groupId: result.groupId,
    playerIds: result.playerIds
  });
  
  alert(response.message || '分组已重置');
  await syncDataFromServer();
  renderAdmin();
}

/**
 * Generate groups for current round
 */
async function generateGroups() {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法修改');
    return;
  }
  const rep = await sendAuthenticatedRequest('/api/grouping', {});
  alert(rep.message);
  await syncDataFromServer();
  renderAdmin();
  renderMatch();
  renderScore();
}

/**
 * Generate matches for current round
 */
async function generateMatches() {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法修改');
    return;
  }
  const rep = await sendAuthenticatedRequest('/api/generateMatch', {});
  alert(rep.message);
  await syncDataFromServer();
  renderMatch();
  renderScore();
}

/**
 * Generate both groups and matches for current round
 * Validates player counts in each category
 */
async function generateGroupsAndMatches() {
  if (hasAnyMatchStarted()) {
    alert('比赛已开始，无法修改');
    return;
  }
  Object.keys(CATEGORIES).forEach(cat => {
    const activePlayers = data.players.filter(p => p.active && p.category === cat);
    const total = activePlayers.length;
    
    if (total < 4 || total === 0 || total === 6 || total === 11) 
      return alert(`当前 ${CATEGORIES[cat]} 类别的选手人数为 ${total}，不适合进行分组和比赛，建议调整选手数量后再生成分组和比赛`);
  });
  const rep = await sendAuthenticatedRequest('/api/generateGroupsAndMatches', {});
  alert(rep.message);
  await syncDataFromServer();
  renderAdmin();
  renderMatch();
  renderScore();
}

/**
 * Complete current round with auto-ranking
 * Checks all matches are completed before finishing
 */
async function finishRound() {
  const currentMatches = data.matches.filter(m => m.round === data.currentRound);
  if (currentMatches.length === 0) {
    alert('本轮还没有比赛');
    return;
  }
  
  const incomplete = currentMatches.filter(m => !m.completed);
  if (incomplete.length > 0) {
    const msg = `还有 ${incomplete.length} 场比赛未完成。\n\n如果这些比赛不打了，请报分为 0:0\n如果打了但没打完，请报实际分数（如 15:12）`;
    alert(msg);
    return;
  }

  const msg = await sendAuthenticatedRequest('/api/finishRound', {});
  alert(msg.message);
  await syncDataFromServer();
  renderAdmin();
  renderMatch();
  renderHistory();
  renderRanking();
}

/**
 * Start a new tournament season (requires admin auth)
 * Saves average rankings, resets matches, groups, rounds
 */
async function startNewSeason() {
  const confirmed = confirm(
    '启动新赛季将：\n' +
    '1. 保存所有选手的平均排名\n' +
    '2. 重置所有比赛数据\n' +
    '3. 清空分组和本轮次数\n\n' +
    '确定要启动新赛季吗？'
  );
  
  if (!confirmed) return;
  
  const credentials = await promptForAdminCredentials();
  if (!credentials) return;
  
  try {
    const response = await updateDataToServer('/api/season/new', {
      adminName: credentials.name,
      adminPassword: credentials.password
    });
    
    if (response && response.success) {
      alert('✅ ' + response.message);
      await syncDataFromServer();
      renderAdmin();
      renderMatch();
      renderHistory();
      renderRanking();
    } else {
      alert('❌ 启动失败：' + (response?.message || '未知错误'));
    }
  } catch (error) {
    console.error('Error starting new season:', error);
    alert('❌ 启动失败：' + error.message);
  }
}

/**
 * Calculate average ranking for all players (test helper)
 */
async function calculateAvgRanking() {
  const response = await sendAuthenticatedRequest('/api/calculateAvgRank', {});
  alert(response.message);
  await syncDataFromServer();
  renderRanking();
}

/**
 * Calculate player statistics (test helper)
 */
async function calculatePlayerStats() {
  await sendAuthenticatedRequest('/api/calculateStats', {});
  await syncDataFromServer();
  renderRanking();
}

/**
 * Auto-fill scores with random results (test helper)
 */
async function autoFillScores() {
  if (!confirm('确定要为所有未完成的比赛随机生成分数吗？')) return;

  const result = await sendAuthenticatedRequest('/api/randomScoring', {});
  alert(result.message);
  
  await syncDataFromServer();
  renderScore();
}
