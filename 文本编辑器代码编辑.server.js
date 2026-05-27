const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data.json');

function initData() {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = { scores: [], settings: {} };
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
}
initData();

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 上传分数
app.post('/api/score', (req, res) => {
  const { deviceId, nickname, score } = req.body;
  if (!deviceId || score === undefined) return res.status(400).json({ error: 'missing' });
  const data = readData();
  const finalNick = nickname || `玩家${deviceId.slice(-4)}`;
  data.scores.push({ deviceId, nickname: finalNick, score: Math.floor(score), timestamp: Date.now() });
  if (data.scores.length > 200) data.scores = data.scores.slice(-200);
  writeData(data);
  res.json({ success: true });
});

// 获取排行榜
app.get('/api/leaderboard', (req, res) => {
  const data = readData();
  const top = [...data.scores]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(entry => ({ nickname: entry.nickname, score: entry.score }));
  res.json(top);
});

// 保存设置
app.post('/api/settings', (req, res) => {
  const { deviceId, settings } = req.body;
  if (!deviceId) return res.status(400).json({ error: 'no deviceId' });
  const data = readData();
  data.settings[deviceId] = settings;
  writeData(data);
  res.json({ success: true });
});

// 获取设置
app.get('/api/settings/:deviceId', (req, res) => {
  const { deviceId } = req.params;
  const data = readData();
  res.json({ settings: data.settings[deviceId] || null });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));