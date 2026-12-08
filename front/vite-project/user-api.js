/* 用户系统前端公共模块：登录状态、成绩上报、排行榜
 * 双服务探测：3001（Ollama 服务）优先，3000（在线模型服务）兜底。
 * 未启动后端时自动使用 localStorage 本地榜，保证页面永不白屏。
 */
(function () {
    'use strict';
    var BASES = ['http://localhost:3001', 'http://localhost:3000'];
    var USER_KEY = 'cPracticeUser';
    var LOCAL_RANK_KEY = 'cPracticeLocalRank';

    function getUser() {
        try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }
        catch (e) { return null; }
    }
    function setUser(u) {
        if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
        else localStorage.removeItem(USER_KEY);
    }
    function logout() { setUser(null); }

    async function request(path, opts, timeoutMs) {
        var lastErr = null;
        for (var i = 0; i < BASES.length; i++) {
            try {
                var r = await fetch(BASES[i] + path, Object.assign({
                    headers: { 'Content-Type': 'application/json' }
                }, opts || {}));
                if (!r.ok) throw new Error('HTTP ' + r.status);
                var d = await r.json();
                if (d && d.ok === false) { lastErr = new Error(d.error || '请求失败'); continue; }
                return d;
            } catch (e) { lastErr = e; }
        }
        throw lastErr || new Error('服务不可用');
    }
    function post(path, body) {
        return request(path, { method: 'POST', body: JSON.stringify(body || {}) });
    }

    /* ---------- 本地降级榜（后端未启动时使用） ---------- */
    function localRank() {
        var map = {};
        try { map = JSON.parse(localStorage.getItem(LOCAL_RANK_KEY) || '{}'); } catch (e) {}
        var list = Object.keys(map).map(function (id) {
            var x = map[id], acc = x.answered ? Math.round(x.correct / x.answered * 1000) / 10 : 0;
            return {
                id: id, nickname: x.nickname || '本地学员', avatar: x.avatar || '🧑‍💻',
                answered: x.answered || 0, correct: x.correct || 0, accuracy: acc,
                topics: Object.keys(x.topics || {}).length, lastActive: x.lastActive || 0,
                level: '本机学员', levelIcon: '💾',
                score: Math.round(acc * 7 + Math.min((x.answered || 0) / 57, 1) * 300),
                local: true
            };
        });
        list.sort(function (a, b) { return b.score - a.score || b.answered - a.answered; });
        list.forEach(function (x, i) { x.rank = i + 1; });
        return list;
    }
    function saveLocalStats(user, stats) {
        var map = {};
        try { map = JSON.parse(localStorage.getItem(LOCAL_RANK_KEY) || '{}'); } catch (e) {}
        var prev = map[user.id] || { answered: 0, correct: 0, topics: {} };
        map[user.id] = {
            nickname: user.nickname, avatar: user.avatar,
            answered: Math.max(prev.answered, stats.totalAnswered || 0),
            correct: Math.max(prev.correct, stats.totalCorrect || 0),
            topics: stats.topics || {}, lastActive: Date.now()
        };
        localStorage.setItem(LOCAL_RANK_KEY, JSON.stringify(map));
    }

    /* 从 practice.js 的 localStorage 进度汇总出全量快照 */
    function collectStats() {
        var progress = {};
        try { progress = JSON.parse(localStorage.getItem('cPracticeProgress') || '{}'); } catch (e) {}
        var totalAnswered = 0, totalCorrect = 0, topics = {};
        Object.keys(progress).forEach(function (id) {
            var st = progress[id] || {}, a = 0, c = 0;
            Object.keys(st).forEach(function (k) {
                if (st[k] && st[k].correct !== undefined) { a++; if (st[k].correct) c++; }
            });
            if (a) { totalAnswered += a; totalCorrect += c; topics[id] = { answered: a, correct: c }; }
        });
        return { totalAnswered: totalAnswered, totalCorrect: totalCorrect, topics: topics };
    }

    async function reportStats(user) {
        if (!user) return { ok: false, local: false };
        var stats = collectStats();
        saveLocalStats(user, stats);
        try {
            var d = await post('/api/user/progress', Object.assign({ token: user.token }, stats), 6000);
            return { ok: true, stats: d.stats, local: false };
        } catch (e) {
            return { ok: true, stats: stats, local: true };   // 本地已记录，不影响练习
        }
    }

    async function leaderboard(sort, user) {
        var token = user ? user.token : '';
        try {
            var d = await request('/api/user/leaderboard?sort=' + encodeURIComponent(sort || 'score') +
                '&token=' + encodeURIComponent(token), {}, 6000);
            return { ok: true, list: d.list, mine: d.mine, totalUsers: d.totalUsers, online: true };
        } catch (e) {
            var list = localRank();
            var mine = user ? list.find(function (x) { return x.id === user.id; }) || null : null;
            return { ok: true, list: list, mine: mine, totalUsers: list.length, online: false };
        }
    }

    var LOCAL_CODES_KEY = 'cPracticeLocalCodes';
    var LOCAL_USERS_KEY = 'cPracticeLocalUsers';

    function localUsers() {
        try { return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]'); } catch (e) { return []; }
    }
    function uid() { return 'u_' + Math.random().toString(36).slice(2, 10); }

    async function sendCode(phone) {
        try {
            var d = await post('/api/user/send-code', { phone: phone });
            return d;   // 演示模式返回 demoCode
        } catch (e) {
            var code = String(Math.floor(100000 + Math.random() * 900000));
            var map = {};
            try { map = JSON.parse(localStorage.getItem(LOCAL_CODES_KEY) || '{}'); } catch (e2) {}
            map[phone] = { code: code, expires: Date.now() + 300000 };
            localStorage.setItem(LOCAL_CODES_KEY, JSON.stringify(map));
            return { ok: true, demoCode: code, expireIn: 300, local: true };
        }
    }
    async function login(phone, code) {
        try {
            var d = await post('/api/user/login', { phone: phone, code: code });
            var user = Object.assign({}, d.user, { token: d.token });
            setUser(user);
            return user;
        } catch (e) {
            var map = {};
            try { map = JSON.parse(localStorage.getItem(LOCAL_CODES_KEY) || '{}'); } catch (e2) {}
            var rec = map[phone];
            if (!rec || rec.expires < Date.now()) throw new Error('验证码已过期，请重新获取');
            if (rec.code !== code) throw new Error('验证码错误');
            var users = localUsers();
            var user = users.find(function (u) { return u.phone === phone; });
            if (!user) {
                user = { id: uid(), phone: phone, nickname: 'C learner ' + phone.slice(-4), avatar: '🧑‍💻',
                    token: uid() + uid(), createdAt: Date.now(), local: true };
                users.push(user);
                localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
            }
            setUser(user);
            return user;
        }
    }
    async function defaultLogin() {
        try {
            var d = await post('/api/user/default-login', {});
            var user = Object.assign({}, d.user, { token: d.token });
            setUser(user);
            return user;
        } catch (e) {
            var users = localUsers();
            var user = users.find(function (u) { return u.id === 'u_demo'; });
            if (!user) {
                user = { id: 'u_demo', phone: '', nickname: '体验学员', avatar: '🐣',
                    token: uid() + uid(), createdAt: Date.now(), local: true };
                users.push(user);
                localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
            }
            setUser(user);
            return user;
        }
    }

    window.UserAPI = {
        getUser: getUser, setUser: setUser, logout: logout,
        sendCode: sendCode, login: login, defaultLogin: defaultLogin,
        reportStats: reportStats, collectStats: collectStats,
        leaderboard: leaderboard, localRank: localRank
    };
})();
