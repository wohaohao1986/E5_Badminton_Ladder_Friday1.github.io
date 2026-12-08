const express = require('express');
const { safeReadJson, safeWriteJson, logToFile } = require('../utils/fileUtils');
const { getCategories, currentDateTime, rerankPlayer, sortPlayersByRanking, calculatePlayerAvgRankInCat, getDataFile } = require('../utils/dataUtils');
const { ERROR_CODES } = require('../constants/errorCodes');
const { sendError } = require('../utils/errorResponses');
const router = express.Router();

// Helper: load and init store
function loadStore() {
  return safeReadJson(getDataFile(), { players: [], groups: [], matches: [] });
}

// Helper: save store
function saveStore(store) {
  safeWriteJson(getDataFile(), store);
}

// Helper: validate payload
function requirePayload(req, res) {
  const payload = req.body;
  if (!payload || Object.keys(payload).length === 0) {
    sendError(res, 400, ERROR_CODES.EMPTY_PAYLOAD, '请求体不能为空');
    return null;
  }
  return payload;
}

// POST: Add a new player
router.post('/', (req, res) => {
  const payload = requirePayload(req, res);
  if (!payload) return;

  const playersStore = loadStore();
  const newP = payload;
  const exists = playersStore.players.find(p => p.id === newP.id || p.name === newP.name);
  if (!exists) {
    const catPlayers = playersStore.players.filter(p => p.category === newP.category && p.active);
    const rankedPlayersInCat = catPlayers.filter(p => typeof p.ranking === 'number');
    newP.ranking = rankedPlayersInCat.length + 1; // set rank to last
    newP.returnCurrentRound = false; // default to false
    playersStore.players.push(newP);
    logToFile(`Request to Add a new player, name: ${newP.name}, category: ${getCategories()[newP.category]}`);
    const message = checkAndPromptGroupingMessage(newP.category, playersStore);
    saveStore(playersStore);
    sortPlayersByRanking();
    res.status(201).json({ message });
  } else {
    res.status(201).json({ message: '该选手已存在，无法添加' });
  }
});

// PUT: Update an existing player
router.put('/', (req, res) => {
  const payload = requirePayload(req, res);
  if (!payload) return;

  const playersStore = loadStore();
  const playerIndex = playersStore.players.findIndex(p => p.id === payload.id);
  if (playerIndex === -1) {
    logToFile(`Player not found for update, client send: ${JSON.stringify(payload)}`);
    return sendError(res, 404, ERROR_CODES.PLAYER_NOT_FOUND, 'Player not found');
  }

  let msg = '';
  const currentPlayer = playersStore.players[playerIndex];

  // Category change
  if ('category' in payload) {
    const oldCategory = currentPlayer.category;
    const playerName = currentPlayer.name;
    logToFile(`Player ${playerName}, category changed from ${getCategories()[oldCategory]} to ${getCategories()[payload.category]}`);
    changePlayerCategory(playerIndex, payload.category);
    cleanupCategories(oldCategory, payload.category);
    let updatedPlayer = loadStore().players.find(p => p.id === payload.id);
    msg += `选手${updatedPlayer.name}已从${getCategories()[oldCategory]}移至${getCategories()[payload.category]}分组\n`;
    msg += `平均排名为${updatedPlayer.avgRankInCat}，现排在第${updatedPlayer.ranking}名\n`;
    msg += `请重新生成${getCategories()[oldCategory]}和${getCategories()[payload.category]}分组\n`;
    msg += checkAndPromptGroupingMessage(oldCategory);
    msg += checkAndPromptGroupingMessage(payload.category);
  }

  // Ranking change
  if ('ranking' in payload) {
    logToFile(`Player ${playersStore.players[playerIndex].name}, ranking changed to ${payload.ranking}`);
    const playerName = playersStore.players[playerIndex].name;
    const playerCategory = playersStore.players[playerIndex].category;
    rerankPlayer(playerIndex, payload.ranking, null);
    cleanupCategories(playerCategory);
    msg += `${playerName} 已调整为第 ${payload.ranking} 名！`;
  }

  // Active status change
  if ('active' in payload) {
    const playerName = playersStore.players[playerIndex].name;
    const playerCategory = playersStore.players[playerIndex].category;
    
    if (payload.active === true) {
      logToFile(`Player ${playerName} activated`);
      logToFile(`Player activated in category ${playerCategory}`);
      playersStore.players[playerIndex].isAbsent = false;
      msg = `选手${playerName}平均排名为${playersStore.players[playerIndex].avgRankInCat}\n`;
    } else {
      logToFile(`Player ${playerName} deactivated`);
      msg = `选手${playerName}已被设为不活跃\n`;
    }
    const rankingResult = rerankPlayer(playerIndex, null, payload.active);
    cleanupCategories(playerCategory);
    
    // Reload store after rerankPlayer modifies data on disk
    const updatedStore = loadStore();
    const updatedPlayer = updatedStore.players.find(p => p.id === payload.id);
    msg += `现排在第 ${updatedPlayer.ranking} 名！`;
    msg += checkAndPromptGroupingMessage(playerCategory);

    logToFile('Player updated successfully');
    return res.status(200).json({
      message: msg,
      rankingInfo: { rank: updatedPlayer.ranking, ...(rankingResult || {}) }
    });
  }

  // Absent current round status change
  if ('isAbsent' in payload) {
    const playerName = playersStore.players[playerIndex].name;
    playersStore.players[playerIndex].isAbsent = Boolean(payload.isAbsent);
    const statusLabel = payload.isAbsent ? '仅缺席比赛或家属替换' : '取消比赛缺席';
    logToFile(`Player ${playerName} absent status: ${statusLabel}`);
    saveStore(playersStore);
    msg += `${playerName} ${statusLabel}`;
  }

  logToFile('Player updated successfully');
  res.status(200).json({ message: msg || 'OK' });
});

// Remove a player
router.put('/delete', (req, res) => {
  const payload = requirePayload(req, res);
  if (!payload) return;
  const playerId = payload.id;
  logToFile(`Received delete request for playerId: ${playerId}`);

  let playersStore = loadStore();
  const player = playersStore.players.find(p => p.id === playerId);
  if (!player) return sendError(res, 404, ERROR_CODES.PLAYER_NOT_FOUND, 'Player not found');

  playersStore.players = playersStore.players.filter(p => p.id !== playerId);
  saveStore(playersStore);

  // Re-rank, remove groups/matches
  cleanupCategories(player.category);
  sortPlayersByRanking();
  logToFile(`Player ${player.name} deleted successfully`);
  const msg = `选手${player.name}已被删除\n请重新生成${getCategories()[player.category]}分组`;
  res.status(201).json({ message: msg });
});

// Helper: common cleanup after category changes
function cleanupCategories(...categories) {
  const data = loadStore();
  categories.forEach(category => {
    data.matches = data.matches.filter(m => !m.id.includes(category));
    data.groups = data.groups.filter(g => g.category !== category);
  });
  saveStore(data);
}

function changePlayerCategory(playerIndex, newCategory) {
  const data = loadStore();
  data.players[playerIndex].category = newCategory;
  saveStore(data);
  calculatePlayerAvgRankInCat(data.players[playerIndex].name);
  rerankPlayer(playerIndex, null, data.players[playerIndex].active, true);
}

// Helper function to check category counts
function checkAndPromptGroupingMessage(category, store = null) {
  const playersStore = store || loadStore();
  const activePlayers = playersStore.players.filter(p => p.active && p.category === category);
  const total = activePlayers.length;

  let message = '';
  
  if (total < 4) {
    message = `${getCategories()[category]}只有${total}人，至少需要4人才能分组`;
  }
  else if (total === 7 || total === 6 || total === 11) {
    message = `${getCategories()[category]}现有人数无法分组（${total}人），建议调整至4、5、8、10人或更多`;
  }
  else {
    message = `${getCategories()[category]}现有${total}人参赛\n可以生成分组了，请在分组管理中点击"生成本轮分组"按钮`;
  }
  return message;
}

module.exports = router;
