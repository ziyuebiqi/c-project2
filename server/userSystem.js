/* 用户系统 + 专项练习排行榜
 * 挂载方式：在 index.js / server-ollama.js 中 require 后调用 registerRoutes(app)
 * 数据落地：server/data/users.json、server/data/scores.json
 * 验证码：演示模式直接通过接口返回，生产环境把 sendSms 换成真实短信服务商即可。
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SCORES_FILE = path.join(DATA_DIR, 'scores.json');

function ensureDir() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}
function readJson(file, fallback) {
    try {
        ensureDir();
        if (!fs.existsSync(file)) return fallback;
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
        console.error('[userSystem] 读取数据失败', file, e.message);
        return fallback;
    }
}
function writeJson(file, obj) {
    ensureDir();
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, file);
}

const codes = new Map();          // phone -> { code, expires }
const DEFAULT_USER_ID = 'u_demo';

function publicUser(u) {
    return { id: u.id, phone: u.phone, nickname: u.nickname, avatar: u.avatar, createdAt: u.createdAt };
}
function findUserByToken(token) {
    if (!token) return null;
    const users = readJson(USERS_FILE, []);
    return users.find(u => u.token === token) || null;
}
function ensureScore(userId) {
    const all = readJson(SCORES_FILE, {});
    if (!all[userId]) {
        all[userId] = {
            totalAnswered: 0, totalCorrect: 0, topics: {}, lastActive: Date.now(), bestStreak: 0
        };
        writeJson(SCORES_FILE, all);
    }
    return all;
}
function levelOf(answered) {
    if (answered >= 50) return { name: 'C 语言大师', icon: '🏆' };
    if (answered >= 30) return { name: '进阶高手', icon: '🥇' };
    if (answered >= 15) return { name: '熟练学徒', icon: '🥈' };
    if (answered >= 5) return { name: '入门新星', icon: '🥉' };
    return { name: '初出茅庐', icon: '🌱' };
}

function registerRoutes(app) {
    /* ---------- 1. 发送验证码（演示模式） ---------- */
    app.post('/api/user/send-code', (req, res) => {
        const phone = String((req.body && req.body.phone) || '').trim();
        if (!/^1\d{10}$/.test(phone)) {
            return res.status(400).json({ ok: false, error: '请输入正确的 11 位手机号' });
        }
        const code = String(Math.floor(100000 + Math.random() * 900000));
        codes.set(phone, { code, expires: Date.now() + 5 * 60 * 1000 });
        // 生产环境：在这里接入阿里云 / 腾讯云短信服务
        console.log(`[演示验证码] ${phone} -> ${code}（5 分钟内有效）`);
        res.json({ ok: true, demoCode: code, expireIn: 300, message: '验证码已发送（演示模式，验证码直接显示在页面）' });
    });

    /* ---------- 2. 手机号 + 验证码登录 ---------- */
    app.post('/api/user/login', (req, res) => {
        const phone = String((req.body && req.body.phone) || '').trim();
        const code = String((req.body && req.body.code) || '').trim();
        const rec = codes.get(phone);
        if (!/^1\d{10}$/.test(phone)) return res.status(400).json({ ok: false, error: '手机号格式不正确' });
        if (!rec || rec.expires < Date.now()) return res.status(400).json({ ok: false, error: '验证码已过期，请重新获取' });
        if (rec.code !== code) return res.status(400).json({ ok: false, error: '验证码错误' });

        codes.delete(phone);
        const users = readJson(USERS_FILE, []);
        let user = users.find(u => u.phone === phone);
        if (!user) {
            user = {
                id: 'u_' + crypto.randomBytes(6).toString('hex'),
                phone,
                nickname: 'C learner ' + phone.slice(-4),
                avatar: '🧑‍💻',
                token: crypto.randomBytes(16).toString('hex'),
                createdAt: Date.now()
            };
            users.push(user);
            writeJson(USERS_FILE, users);
        }
        ensureScore(user.id);
        res.json({ ok: true, token: user.token, user: publicUser(user) });
    });

    /* ---------- 3. 默认 / 体验登录 ---------- */
    app.post('/api/user/default-login', (req, res) => {
        const users = readJson(USERS_FILE, []);
        let user = users.find(u => u.id === DEFAULT_USER_ID);
        if (!user) {
            user = {
                id: DEFAULT_USER_ID,
                phone: '',
                nickname: '体验学员',
                avatar: '🐣',
                token: crypto.randomBytes(16).toString('hex'),
                createdAt: Date.now()
            };
            users.push(user);
            writeJson(USERS_FILE, users);
        }
        ensureScore(user.id);
        res.json({ ok: true, token: user.token, user: publicUser(user) });
    });

    /* ---------- 4. 修改昵称 ---------- */
    app.post('/api/user/profile', (req, res) => {
        const user = findUserByToken(req.body && req.body.token);
        if (!user) return res.status(401).json({ ok: false, error: '请先登录' });
        const nickname = String((req.body && req.body.nickname) || '').trim().slice(0, 20);
        if (!nickname) return res.status(400).json({ ok: false, error: '昵称不能为空' });
        const users = readJson(USERS_FILE, []);
        const target = users.find(u => u.id === user.id);
        if (target) { target.nickname = nickname; writeJson(USERS_FILE, users); }
        res.json({ ok: true, user: publicUser(Object.assign({}, user, { nickname })) });
    });

    /* ---------- 5. 上报练习成绩（全量快照） ---------- */
    app.post('/api/user/progress', (req, res) => {
        const user = findUserByToken(req.body && req.body.token);
        if (!user) return res.status(401).json({ ok: false, error: '请先登录' });
        const b = req.body || {};
        const totalAnswered = Math.max(0, Number(b.totalAnswered) || 0);
        const totalCorrect = Math.max(0, Number(b.totalCorrect) || 0);
        const topics = (b.topics && typeof b.topics === 'object') ? b.topics : {};
        const all = ensureScore(user.id);
        const cur = all[user.id];
        // 只前进不后退：避免清缓存后覆盖掉更好的历史成绩
        cur.totalAnswered = Math.max(cur.totalAnswered, totalAnswered);
        cur.totalCorrect = Math.max(cur.totalCorrect, totalCorrect);
        Object.keys(topics).forEach(id => {
            const t = topics[id] || {};
            const prev = cur.topics[id] || { answered: 0, correct: 0 };
            cur.topics[id] = {
                answered: Math.max(prev.answered, Number(t.answered) || 0),
                correct: Math.max(prev.correct, Number(t.correct) || 0)
            };
        });
        cur.lastActive = Date.now();
        writeJson(SCORES_FILE, all);
        res.json({ ok: true, stats: cur });
    });

    /* ---------- 6. 排行榜 ---------- */
    app.get('/api/user/leaderboard', (req, res) => {
        const sort = String(req.query.sort || 'score');
        const users = readJson(USERS_FILE, []);
        const scores = readJson(SCORES_FILE, {});
        const list = users.map(u => {
            const s = scores[u.id] || { totalAnswered: 0, totalCorrect: 0, topics: {}, lastActive: 0 };
            const accuracy = s.totalAnswered ? s.totalCorrect / s.totalAnswered : 0;
            const coverage = Math.min(s.totalAnswered / 57, 1);   // 57 = 内置题总量
            const score = Math.round(accuracy * 700 + coverage * 300);
            const lv = levelOf(s.totalAnswered);
            return {
                id: u.id, nickname: u.nickname, avatar: u.avatar,
                answered: s.totalAnswered, correct: s.totalCorrect,
                accuracy: Math.round(accuracy * 1000) / 10,
                topics: Object.keys(s.topics || {}).length,
                lastActive: s.lastActive,
                level: lv.name, levelIcon: lv.icon, score
            };
        });
        const cmp = {
            score: (a, b) => b.score - a.score || b.answered - a.answered,
            accuracy: (a, b) => b.accuracy - a.accuracy || b.answered - a.answered,
            count: (a, b) => b.answered - a.answered || b.accuracy - a.accuracy
        }[sort] || ((a, b) => b.score - a.score);
        list.sort(cmp);
        list.forEach((x, i) => { x.rank = i + 1; });
        const token = String(req.query.token || '');
        const me = findUserByToken(token);
        res.json({
            ok: true, sort, list,
            mine: me ? list.find(x => x.id === me.id) || null : null,
            totalUsers: list.length
        });
    });

    /* ---------- 7. 我的战绩 ---------- */
    app.get('/api/user/me', (req, res) => {
        const user = findUserByToken(String(req.query.token || ''));
        if (!user) return res.status(401).json({ ok: false, error: '请先登录' });
        const all = ensureScore(user.id);
        res.json({ ok: true, user: publicUser(user), stats: all[user.id] });
    });
}

module.exports = { registerRoutes };
