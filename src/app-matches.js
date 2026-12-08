/**
 * app-matches.js
 * 
 * Match recording and display module for E5 Badminton Ladder
 * Handles: match rendering, score submission, score editing, match navigation
 * 
 * Dependencies:
 * - api.js (updateDataToServer, syncDataFromServer)
 * - app.js (data, CATEGORIES, getPlayerName, showPage)
 * - Global: data, CATEGORIES, window namespace
 * 
 * Page-Specific Functions:
 * - renderMatch() - Render "当前比赛" (match) page
 * - renderScore() - Render "报分" (score) page with match dropdown and completed matches
 * - updateScoreForm() - Update score form labels when match selection changes
 * - submitScore() - Handle score submission form
 * - selectMatchForScoring() - Navigate to score page from match card
 * - editScore() - Edit existing match score via prompt
 */

/**
 * Render the "当前比赛" (match) page showing current round groups and matches
 * Displays groups organized by category with match details
 * Provides clickable match cards for scoring
 */
function renderMatch() {
  document.getElementById('home-round').textContent = data.currentRound;
  const container = document.getElementById('home-groups');
  
  let html = '';
  
  Object.keys(CATEGORIES).forEach(cat => {
    let catGroups = [];
    if (data.groups && data.groups.length > 0)
      catGroups = data.groups.filter(g => g.category === cat).sort((a, b) => a.level - b.level);
    if (catGroups.length === 0) return;
    
    html += `<h2 style="color:#4CAF50;margin-top:30px;margin-bottom:15px;">${CATEGORIES[cat]}</h2>`;
    
    const currentRoundMatches = data.matches.filter(m => m.round === data.currentRound);
    
    catGroups.forEach(group => {
      const groupMatches = currentRoundMatches.filter(m => m.groupId === group.id);
      const rankings = group.playerIds.map(id => {
        return { id, name: getPlayerName(id)};
      }).sort((a, b) => b.netScore - a.netScore);

      html += `<div class="card">
        <h2>第 ${group.level} 组 (${group.playerIds.length}人)</h2>
        <table>
          <thead><tr><th>排名</th><th>选手</th></tr></thead>
          <tbody>`;
      
      rankings.forEach((p, i) => {
        html += `<tr><td>${i+1}</td><td>${p.name}</td><td style="text-align:center;"></td></tr>`;
      });

      html += `</tbody></table>`;
      
      if (groupMatches.length > 0) {
        html += `<div class="mt-20"><h3>本组比赛</h3>`;
        groupMatches.forEach(m => {
          const status = m.completed ? 'match-completed' : 'match-pending';
          const score = m.completed ? `${m.score1} : ${m.score2}` : '待比赛';
          const clickHandler = status === 'match-pending' ? ` onclick="selectMatchForScoring('${m.id}')" style="cursor:pointer;"` : '';
          html += `<div class="match-item ${status}"${clickHandler}>
            <span>${m.team1.map(getPlayerName).join(' / ')} vs ${m.team2.map(getPlayerName).join(' / ')}</span>
            <span style="font-weight:bold;">${score}</span>
          </div>`;
        });
        html += `</div>`;
      } else {
        html += `<div class="mt-20"><p style="color:#ff9800;">暂无比赛</p></div>`;
      }
      
      html += `</div>`;
    });
  });
  
  if (!html) {
    html = '<div class="card"><p>暂无分组，请前往管理页面生成分组</p></div>';
  }

  container.innerHTML = html;
}

/**
 * Render the "报分" (score) page
 * Shows pending matches in dropdown and completed matches below
 * Separated by category and group
 */
function renderScore() {
  const select = document.getElementById('score-match');
  let currentRoundMatches = [] ;
  let html = '';
  if(data.matches && data.matches.length > 0)
    currentRoundMatches = data.matches.filter(m => m.round === data.currentRound);
  select.innerHTML = '<option value="">-- 请选择 --</option>';

  Object.keys(CATEGORIES).forEach(cat => {
    const pendingMatchIndicateHead = '<option disabled><strong>' + CATEGORIES[cat];
    const completedMatchIndicateHead = '<div><strong>' + CATEGORIES[cat];
    const groupInCat = data.groups.filter(g => g.category === cat);
    groupInCat.forEach(g => {
      const pendingMatchesInGroup = currentRoundMatches.filter(m => m.groupId === g.id && !m.completed);
      if(pendingMatchesInGroup.length > 0){
        const pendingMatchIndicateHtml = pendingMatchIndicateHead + ' Group ' + g.id.split('-').at(-1) + '</strong></option>';
        select.innerHTML += pendingMatchIndicateHtml;
        pendingMatchesInGroup.forEach(m => {
          select.innerHTML += `<option value="${m.id}">${m.team1.map(getPlayerName).join('/')} vs ${m.team2.map(getPlayerName).join('/')}</option>`;
        });
      }

      const completedMatchesInGroup = currentRoundMatches.filter(m => m.groupId === g.id && m.completed);
      if (completedMatchesInGroup.length > 0){
        const completedMatchIndicateHtml = completedMatchIndicateHead + ' Group ' + g.id.split('-').at(-1) + '</strong></div>';
        html += completedMatchIndicateHtml;
        completedMatchesInGroup.forEach(m => {
        const time = m.timestamp ? new Date(m.timestamp).toLocaleString('zh-CN') : '';
        html += `<div class="match-item match-completed">
            <div>
              <div>${m.team1.map(getPlayerName).join(' / ')} vs ${m.team2.map(getPlayerName).join(' / ')}</div>
              <div style="font-size:12px;color:#666;">${time}</div>
            </div>
            <div>
              <span style="font-weight:bold;color:#4CAF50;">${m.score1} : ${m.score2}</span>
              <button onclick="editScore('${m.id}')" class="btn-warning" style="padding:5px 10px;font-size:12px;margin-left:10px;">修改</button>
            </div>
          </div>`;
        });
      }
    });
  });
  document.getElementById('completed-matches').innerHTML = html || '<p>暂无已完成比赛</p>';
}

/**
 * Update score form labels when match selection changes
 * Shows team names for the selected match
 */
function updateScoreForm() {
  const matchId = document.getElementById('score-match').value;
  const inputs = document.getElementById('score-inputs');
  
  if (!matchId) {
    inputs.classList.add('hidden');
    return;
  }

  const match = data.matches.find(m => m.id === matchId);
  document.getElementById('team1-label').textContent = match.team1.map(getPlayerName).join(' / ') + ' 得分';
  document.getElementById('team2-label').textContent = match.team2.map(getPlayerName).join(' / ') + ' 得分';
  inputs.classList.remove('hidden');
}

/**
 * Submit match score from the score form
 * Validates input, updates local data, syncs to server
 * 
 * @param {Event} e - Form submission event
 */
async function submitScore(e) {
  e.preventDefault();
  const matchId = document.getElementById('score-match').value;
  const score1 = parseInt(document.getElementById('score1').value);
  const score2 = parseInt(document.getElementById('score2').value);

  if (!matchId || isNaN(score1) || isNaN(score2)) {
    alert('请填写完整信息');
    return;
  }

  data.matches = data.matches.map(m => {
    if (m.id === matchId) {
      return { ...m, score1, score2, completed: true, timestamp: Date.now() };
    }
    return m;
  });

  await updateDataToServer('/api/match', { id: matchId, score1, score2, completed: true, timestamp: Date.now() });
  await syncDataFromServer();
  document.getElementById('score-match').value = '';
  document.getElementById('score1').value = '';
  document.getElementById('score2').value = '';
  document.getElementById('score-inputs').classList.add('hidden');
  alert('比分已记录！');
  renderScore();
}

/**
 * Navigate to score page from match card click
 * Updates match dropdown and shows score form for the selected match
 * 
 * @param {string} matchId - Match ID to score
 */
function selectMatchForScoring(matchId) {
  // First, render the score form to populate the dropdown options
  renderScore();

  // Navigate to the score page
  showPage('score');
  
  // Then set the match selection dropdown to the clicked match
  const select = document.getElementById('score-match');
  select.value = matchId;
  updateScoreForm();
}

/**
 * Edit existing match score via prompt dialogs
 * Validates scores before submission
 * 
 * @param {string} matchId - Match ID to edit
 */
async function editScore(matchId) {
  const match = data.matches.find(m => m.id === matchId);
  if (!match) return;

  const newScore1 = prompt(`请输入 ${match.team1.map(getPlayerName).join('/')} 的得分：`, match.score1);
  if (newScore1 === null) return;

  const newScore2 = prompt(`请输入 ${match.team2.map(getPlayerName).join('/')} 的得分：`, match.score2);
  if (newScore2 === null) return;

  const s1 = parseInt(newScore1);
  const s2 = parseInt(newScore2);

  if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
    alert('请输入有效分数');
    return;
  }

  data.matches = data.matches.map(m => {
    if (m.id === matchId) {
      return { ...m, score1: s1, score2: s2, timestamp: Date.now() };
    }
    return m;
  });

  await updateDataToServer('/api/match', { id: matchId, score1: s1, score2: s2, timestamp: Date.now() });
  await syncDataFromServer();
  alert('比分已修改！');
  renderScore();
}
