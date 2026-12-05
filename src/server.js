const express = require('express');
const path = require('path');
const { safeReadJson, safeWriteJson, logToFile, DATA_FILE, ADMIN_CONFIG_FILE, MONDAY_DATA_FILE } = require('./utils/fileUtils');
const { currentDateTime, sortPlayersByRanking, generateGroups, generateMatches, generateGroupsAndMatches, finishRound, autoFillScores, calculatePlayerStats, calculateAllPlayerAvgRankInCat, resetGroupLogic, rearrangeGroups, startNewSeason, normalizeSeasonData, sessionStore, getDataFile } = require('./utils/dataUtils');

// Import route handlers
const playerRoutes = require('./routes/playerRoutes');
const matchRoutes = require('./routes/matchRoutes');
const opensRoutes = require('./routes/opensRoutes');

const app = express();
app.use(express.json());

// Basic CORS to allow front-end requests from file:// or other origins during dev
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// ========== NAMED ROUTE HANDLERS (shared by Friday and Monday) ==========

const mainHandler = (req, res) => {
  const data = normalizeSeasonData(safeReadJson(getDataFile(), { players: [], groups: [], matches: [], currentRound: 1, roundHistory: [], matchHistory: [] }));
  sortPlayersByRanking(data.players);
  res.json(data);
};

const groupingHandler = (req, res) => {
  logToFile('Request to generate groups');
  try {
    const msg = generateGroups();
    res.json({ message: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const generateMatchHandler = (req, res) => {
  logToFile('Request to generate matches');
  try {
    const msg = generateMatches();
    res.json({ message: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const generateGroupsAndMatchesHandler = (req, res) => {
  logToFile('Request to generate groups and matches');
  try {
    const msg = generateGroupsAndMatches();
    res.json({ message: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const finishRoundHandler = (req, res) => {
  logToFile('Request to finish current round');
  try {
    const msg = finishRound();
    res.json({ message: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const calculateAvgRankHandler = (req, res) => {
  logToFile('Request to calculate average rank in category for all players');
  try {
    calculateAllPlayerAvgRankInCat();
    res.json({ message: 'Average rank in category calculated for all players' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const randomScoringHandler = (req, res) => {
  logToFile('Request to do random scoring');
  try {
    const msg = autoFillScores();
    res.json({ message: msg });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const rearrangeGroupsHandler = (req, res) => {
  try {
    const { category, newGroupSizes, currentRound } = req.body;

    if (!category || !newGroupSizes || !Array.isArray(newGroupSizes)) {
      return res.status(400).json({ success: false, message: '参数无效' });
    }

    const data = safeReadJson(getDataFile(), { players: [], groups: [], matches: [], currentRound: 1, roundHistory: [], matchHistory: [] });
    const result = rearrangeGroups(data, category, newGroupSizes, currentRound);

    if (result.success) {
      safeWriteJson(getDataFile(), data);
      res.json({ success: true, message: result.message });
    } else {
      res.status(400).json({ success: false, message: result.message });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const adminHandler = (req, res) => {
  try {
    const adminInfo = safeReadJson(ADMIN_CONFIG_FILE, { username: 'admin', password: 'admin' });
    logToFile(`Admin login attempt: ${req.body.adminName}`);
    if (req.body.adminName === adminInfo.admin.username && req.body.adminPassword === adminInfo.admin.password) {
      res.status(200).json({ authenticated: true });
    } else {
      res.status(401).json({ authenticated: false, error: '用户名或密码错误！' });
    }
  } catch (error) {
    logToFile(`Admin login error: ${error.message}`);
    res.status(500).json({ authenticated: false, error: '服务器错误' });
  }
};

const calculateStatsHandler = (req, res) => {
  logToFile('Request to calculate player stats');
  try {
    calculatePlayerStats();
    res.json({ message: 'Player stats calculated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const resetGroupHandler = (req, res) => {
  logToFile(`Request to reset a group with payload: ${JSON.stringify(req.body)}`);
  const payload = req.body;
  if (!payload || !payload.groupId || !payload.playerIds || !Array.isArray(payload.playerIds)) {
    return res.status(400).json({ error: 'Invalid payload. Required: groupId, playerIds array' });
  }

  try {
    const message = resetGroupLogic(payload.groupId, payload.playerIds);
    res.status(200).json({ message });
  } catch (error) {
    res.status(error.message === 'Group not found' ? 404 : 500).json({ error: error.message });
  }
};

const newSeasonHandler = (req, res) => {
  const { adminName, adminPassword } = req.body;

  if (!adminName || !adminPassword) {
    return res.status(400).json({ success: false, message: '请提供管理员用户名和密码' });
  }

  try {
    const adminInfo = safeReadJson(ADMIN_CONFIG_FILE, { admin: { username: 'admin', password: 'admin' } });
    if (adminName !== adminInfo.admin.username || adminPassword !== adminInfo.admin.password) {
      logToFile(`Unauthorized new season attempt with user: ${adminName}`);
      return res.status(401).json({ success: false, message: '用户名或密码错误，权限不足' });
    }

    logToFile(`New season initiated by admin: ${adminName}`);
    const result = startNewSeason();

    if (result.success) {
      res.json({ success: true, message: result.message });
    } else {
      res.status(400).json({ success: false, message: result.message });
    }
  } catch (error) {
    logToFile(`Error starting new season: ${error.message}`);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ========== FRIDAY ROUTES (/api/*) ==========
app.get('/api/main', mainHandler);
app.put('/api/grouping', groupingHandler);
app.put('/api/generateMatch', generateMatchHandler);
app.put('/api/generateGroupsAndMatches', generateGroupsAndMatchesHandler);
app.put('/api/finishRound', finishRoundHandler);
app.put('/api/calculateAvgRank', calculateAvgRankHandler);
app.put('/api/randomScoring', randomScoringHandler);
app.put('/api/rearrangeGroups', rearrangeGroupsHandler);
app.post('/api/admin', adminHandler);
app.put('/api/calculateStats', calculateStatsHandler);
app.put('/api/resetGroup', resetGroupHandler);
app.put('/api/season/new', newSeasonHandler);

// Mount Friday route modules
app.use('/api/player', playerRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/opens', opensRoutes);

// ========== MONDAY SESSION MIDDLEWARE ==========
// Must be registered before Monday routes so the data-file context is set
app.use('/monday/api', (req, res, next) => {
  sessionStore.run(MONDAY_DATA_FILE, next);
});

// ========== MONDAY ROUTES (/monday/api/*) ==========
app.get('/monday/api/main', mainHandler);
app.put('/monday/api/grouping', groupingHandler);
app.put('/monday/api/generateMatch', generateMatchHandler);
app.put('/monday/api/generateGroupsAndMatches', generateGroupsAndMatchesHandler);
app.put('/monday/api/finishRound', finishRoundHandler);
app.put('/monday/api/calculateAvgRank', calculateAvgRankHandler);
app.put('/monday/api/randomScoring', randomScoringHandler);
app.put('/monday/api/rearrangeGroups', rearrangeGroupsHandler);
app.post('/monday/api/admin', adminHandler);
app.put('/monday/api/calculateStats', calculateStatsHandler);
app.put('/monday/api/resetGroup', resetGroupHandler);
app.put('/monday/api/season/new', newSeasonHandler);

// Mount Monday route modules
app.use('/monday/api/player', playerRoutes);
app.use('/monday/api/match',  matchRoutes);
app.use('/monday/api/opens',  opensRoutes);

// Serve static files — no-cache so phones always get the latest app.js/index.html
app.use(express.static(path.join(__dirname), {
  etag: false,
  maxAge: 0,
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
}));

const PORT = process.env.PORT || 80;

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    logToFile(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
