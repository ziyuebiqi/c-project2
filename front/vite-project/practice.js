/* C 语言专项练习 · 页面交互逻辑 */
(function () {
    'use strict';

    var DATA = window.C_PRACTICE_DATA || [];
    var GROUPS = [
        { key: 'basic', roman: 'I', name: '基础 · 入门', sub: 'FOUNDATION · 8 个知识点', items: DATA.slice(0, 8) },
        { key: 'advanced', roman: 'II', name: '进阶 · 提升', sub: 'ADVANCED · 6 个知识点', items: DATA.slice(8, 14) },
        { key: 'expert', roman: 'III', name: '高级 · 突破', sub: 'EXPERT · 5 个知识点', items: DATA.slice(14, 19) }
    ];
    var STORE_KEY = 'cPracticeProgress';
    var TYPE_NAME = { choice: '选择题', fill: '填空题', code: '编程题' };

    var listView = document.getElementById('listView');
    var practiceView = document.getElementById('practiceView');
    var questionBody = document.getElementById('questionBody');
    var qNav = document.getElementById('qNav');
    var tipBox = document.getElementById('tipBox');
    var groupsBox = document.getElementById('groups');

    var currentTopic = null;
    var currentQ = 0;
    var selected = null;
    var answered = false;
    var pendingRandom = false;

    function loadProgress() {
        try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; }
        catch (e) { return {}; }
    }
    var progress = loadProgress();

    function saveProgress() {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) {}
    }
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function linesToText(v) {
        return Array.isArray(v) ? v.join('\n') : String(v || '');
    }
    function topicStat(t) {
        var st = progress[t.id] || {}, done = 0, right = 0;
        Object.keys(st).forEach(function (k) {
            if (st[k] && st[k].correct !== undefined) {
                done++;
                if (st[k].correct) right++;
            }
        });
        return { done: done, right: right };
    }
    function overallStat() {
        var done = 0, right = 0;
        DATA.forEach(function (t) {
            var s = topicStat(t); done += s.done; right += s.right;
        });
        return { done: done, right: right };
    }

    /* ============ 列表视图 ============ */
    function renderGroups() {
        var html = '';
        GROUPS.forEach(function (g) {
            if (!g.items.length) return;
            html += '<div class="section-head">' +
                '<span class="sec-index ' + (g.key === 'advanced' ? 'violet' : g.key === 'expert' ? 'green' : '') + '">' + g.roman + '</span>' +
                '<h2>' + g.name + '</h2><span class="sec-line"></span><p>' + g.sub + '</p></div>';
            html += '<div class="topic-grid">';
            g.items.forEach(function (t) {
                var s = topicStat(t);
                var pct = Math.round(s.done / t.questions.length * 100);
                html += '<div class="topic" data-group="' + g.key + '" data-id="' + esc(t.id) + '">' +
                    '<div class="topic-top"><span class="topic-no">TOPIC ' + t.no + '</span>' +
                    '<span class="progress-pill ' + (s.done === t.questions.length ? 'done' : '') + '">' +
                    (s.done === t.questions.length ? '✓ 已完成' : s.done + ' / ' + t.questions.length + ' 题') + '</span></div>' +
                    '<h3>' + esc(t.title) + '</h3>' +
                    '<p>' + esc(t.desc) + '</p>' +
                    '<div class="tags">' + (t.tags || []).map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</div>' +
                    '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
                    '<div class="topic-foot"><span>点击进入练习</span><span>→</span></div>' +
                    '</div>';
            });
            html += '</div>';
        });
        groupsBox.innerHTML = html;
        Array.prototype.forEach.call(groupsBox.querySelectorAll('.topic'), function (el) {
            el.addEventListener('click', function () { location.hash = el.getAttribute('data-id'); });
        });
    }

    function updateStats() {
        var s = overallStat();
        document.getElementById('statTopics').textContent = DATA.length;
        document.getElementById('statTotal').textContent = DATA.reduce(function (a, t) { return a + t.questions.length; }, 0);
        document.getElementById('statDone').textContent = s.done;
        document.getElementById('statRate').textContent = s.done ? Math.round(s.right / s.done * 100) + '%' : '—';
    }

    function showList() {
        currentTopic = null;
        listView.style.display = 'block';
        practiceView.style.display = 'none';
        renderGroups();
        updateStats();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ============ 练习视图 ============ */
    function showPractice(t) {
        currentTopic = t;
        var st = progress[t.id] || {};
        if (pendingRandom) {
            var pool = [];
            for (var i = 0; i < t.questions.length; i++) {
                if (!(st[i] && st[i].correct !== undefined)) pool.push(i);
            }
            currentQ = pool.length ? pool[Math.floor(Math.random() * pool.length)] : Math.floor(Math.random() * t.questions.length);
            pendingRandom = false;
        } else {
            currentQ = 0;
            for (var j = 0; j < t.questions.length; j++) {
                if (!(st[j] && st[j].correct !== undefined)) { currentQ = j; break; }
            }
        }
        listView.style.display = 'none';
        practiceView.style.display = 'block';
        document.getElementById('crumbTitle').textContent = t.title;
        renderQuestion();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderQNav() {
        if (!currentTopic) return;
        var st = progress[currentTopic.id] || {};
        qNav.innerHTML = currentTopic.questions.map(function (_, i) {
            var cls = 'q-dot';
            if (i === currentQ) cls += ' current';
            else if (st[i] && st[i].correct === true) cls += ' right';
            else if (st[i] && st[i].correct === false) cls += ' wrong';
            return '<div class="' + cls + '" data-i="' + i + '" title="第 ' + (i + 1) + ' 题">' + (i + 1) + '</div>';
        }).join('');
        Array.prototype.forEach.call(qNav.querySelectorAll('.q-dot'), function (el) {
            el.addEventListener('click', function () {
                currentQ = Number(el.getAttribute('data-i'));
                renderQuestion();
            });
        });
        var s = topicStat(currentTopic);
        document.getElementById('sideNote').innerHTML =
            '本知识点共 <b style="color:#fff">' + currentTopic.questions.length + '</b> 题，已作答 <b style="color:#fff">' + s.done +
            '</b> 题，答对 <b style="color:#6ee7b7">' + s.right + '</b> 题。<br>点击上方数字可跳到任意一题；进度自动保存在浏览器本地。';
    }

    function normalize(v) {
        return String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, '');
    }
    function answerMatch(input, q) {
        var a = normalize(input);
        var pool = q.accept || [q.answer];
        if (!Array.isArray(pool)) pool = [pool];
        return pool.some(function (x) { return normalize(x) === a; });
    }

    function renderQuestion() {
        if (!currentTopic) return;
        var t = currentTopic;
        var q = t.questions[currentQ];
        var st = progress[t.id] || {};
        var rec = st[currentQ];
        answered = !!(rec && rec.correct !== undefined);
        selected = rec && rec.choice !== undefined ? rec.choice : null;

        var h = '<div class="q-head"><span class="q-type ' + q.type + '">' + TYPE_NAME[q.type] + '</span>' +
            '<span class="q-count">第 ' + (currentQ + 1) + ' / ' + t.questions.length + ' 题 · ' + esc(t.title) + '</span></div>';
        h += '<div class="q-stem">' + esc(q.stem) + '</div>';
        if (q.code && q.code.length) h += '<pre class="code-box">' + esc(linesToText(q.code)) + '</pre>';

        if (q.type === 'choice') {
            h += '<div class="options" id="options">' + q.options.map(function (o, i) {
                var letter = String.fromCharCode(65 + i);
                var cls = 'opt';
                if (answered) {
                    if (letter === q.answer) cls += ' correct';
                    else if (selected === letter) cls += ' wrong';
                } else if (selected === letter) cls += ' selected';
                return '<button class="' + cls + '" data-v="' + letter + '"' + (answered ? ' disabled' : '') + '>' + esc(o) + '</button>';
            }).join('') + '</div>';
        } else if (q.type === 'fill') {
            h += '<input class="answer-input" id="fillInput" autocomplete="off" placeholder="在这里输入答案…" ' +
                (answered ? 'disabled value="' + esc(rec.input || q.answer) + '"' : 'value="' + esc(rec && rec.input ? rec.input : '') + '"') + '>';
        } else {
            h += '<textarea class="code-editor" id="codeInput" spellcheck="false" placeholder="在这里写你的 C 代码…"' + (answered ? ' readonly' : '') + '>' +
                esc(rec && rec.input ? rec.input : '') + '</textarea>';
        }

        h += '<div class="action-row" id="actionRow">';
        if (!answered) {
            h += '<button class="btn btn-primary btn-sm" id="submitBtn">提交答案</button>';
        } else if (currentQ < t.questions.length - 1) {
            h += '<button class="btn btn-primary btn-sm" id="nextBtn">下一题 →</button>';
        } else {
            h += '<button class="btn btn-primary btn-sm" id="backListBtn">完成 · 返回学习路径</button>';
        }
        h += '<span class="kbd">Ctrl / ⌘ + Enter 提交</span></div>';

        h += '<div class="feedback ' + (answered ? (rec.correct ? 'ok' : 'no') + ' show' : '') + '" id="feedback">';
        if (answered) h += feedbackInner(q, rec);
        h += '</div>';

        questionBody.innerHTML = h;
        tipBox.classList.remove('show');
        tipBox.textContent = '';
        renderQNav();
        bindQuestionEvents(q);
    }

    function feedbackInner(q, rec) {
        var h = '';
        if (q.type === 'code') {
            h += '<h4>' + (rec.correct ? '✓ 已标记为掌握' : '📖 参考答案与要点') + '</h4>';
            h += '<p>' + esc(q.answer) + '</p>';
            if (q.refCode && q.refCode.length) h += '<pre>' + esc(linesToText(q.refCode)) + '</pre>';
            h += '<p style="margin-top:10px">' + esc(q.explanation || '') + '</p>';
            if (!rec.correct) {
                h += '<div class="action-row" style="margin-top:14px">' +
                    '<button class="btn btn-primary btn-sm" id="selfYes">我写对了 ✓</button>' +
                    '<button class="btn btn-ghost btn-sm" id="aiGradeBtn">🤖 让 AI 批改我的代码</button></div>' +
                    '<div id="aiResult" style="margin-top:12px"></div>';
            }
        } else {
            h += '<h4>' + (rec.correct ? '✓ 回答正确' : '✗ 再看一下') + '</h4>';
            var rightText = q.answer;
            if (q.type === 'choice') {
                var opt = q.options['ABCDEFGH'.indexOf(q.answer)] || '';
                rightText = q.answer + '. ' + String(opt).replace(/^[A-Ha-h][\.、]\s*/, '');
            }
            h += '<p><b>正确答案：</b>' + esc(rightText) + '</p>';
            h += '<p style="margin-top:6px">' + esc(q.explanation || '') + '</p>';
        }
        return h;
    }

    function bindQuestionEvents(q) {
        var st = progress[currentTopic.id] || {};
        var rec = st[currentQ];
        JSON.stringify(rec);
        if (q.type === 'choice' && !answered) {
            Array.prototype.forEach.call(document.querySelectorAll('#options .opt'), function (btn) {
                btn.addEventListener('click', function () {
                    selected = btn.getAttribute('data-v');
                    Array.prototype.forEach.call(document.querySelectorAll('#options .opt'), function (b) {
                        b.classList.toggle('selected', b.getAttribute('data-v') === selected);
                    });
                });
            });
        }
        var submit = document.getElementById('submitBtn');
        if (submit) {
            submit.addEventListener('click', function () {
                if (q.type === 'choice') {
                    if (!selected) { alert('请先选择一个答案'); return; }
                    recordAnswer(selected === q.answer, { choice: selected });
                } else if (q.type === 'fill') {
                    var v = document.getElementById('fillInput').value;
                    if (!v.trim()) { alert('请先填写答案'); return; }
                    recordAnswer(answerMatch(v, q), { input: v.trim() });
                } else {
                    var code = document.getElementById('codeInput').value;
                    if (!code.trim()) { alert('请先写代码'); return; }
                    recordAnswer(false, { input: code, codePending: true });
                }
                renderQuestion();
            });
        }
        var next = document.getElementById('nextBtn');
        if (next) next.addEventListener('click', function () { currentQ++; renderQuestion(); });
        var back = document.getElementById('backListBtn');
        if (back) back.addEventListener('click', function () { location.hash = ''; });
        var selfYes = document.getElementById('selfYes');
        if (selfYes) selfYes.addEventListener('click', function () {
            rec.correct = true; rec.codePending = false; saveProgress(); renderQuestion(); updateStats(); reportScore();
        });
        var aiBtn = document.getElementById('aiGradeBtn');
        if (aiBtn) aiBtn.addEventListener('click', function () { aiGrade(q); });
    }

    function recordAnswer(correct, extra) {
        var id = currentTopic.id;
        if (!progress[id]) progress[id] = {};
        var obj = { correct: correct };
        Object.keys(extra || {}).forEach(function (k) { obj[k] = extra[k]; });
        progress[id][currentQ] = obj;
        saveProgress();
        updateStats();
        reportScore();
    }

    /* 成绩上报：登录后同步到排行榜，未登录则提示（不打断练习） */
    var reportHintShown = false;
    function reportScore() {
        var u = window.UserAPI && window.UserAPI.getUser();
        if (!u) {
            if (!reportHintShown) {
                reportHintShown = true;
                var hint = document.getElementById('rankHint');
                if (hint) hint.innerHTML = '💡 <a href="login.html?redirect=practice.html' +
                    (currentTopic ? '%23' + currentTopic.id : '') +
                    '" style="color:#7dd3fc">登录</a>后成绩即可上榜（本机已记录，登录后可补传）';
            }
            return;
        }
        Promise.resolve(window.UserAPI.reportStats(u)).then(function (res) {
            var hint = document.getElementById('rankHint');
            if (hint) {
                hint.innerHTML = '✅ 成绩已' + (res && res.local ? '保存在本机' : '同步到排行榜') +
                    ' · <a href="rank.html" style="color:#7dd3fc">查看排名 →</a>';
            }
        });
    }

    /* ============ 提示 ============ */
    document.getElementById('hintBtn').addEventListener('click', function () {
        if (!currentTopic) return;
        var q = currentTopic.questions[currentQ];
        var hints = q.hints || (q.explanation ? [q.explanation] : ['再仔细读一遍题目。']);
        tipBox.innerHTML = hints.map(function (x) { return '💡 ' + esc(x); }).join('<br>');
        tipBox.classList.add('show');
    });

    /* ============ AI 批改（可选，需启动本地服务） ============ */
    async function aiGrade(q) {
        var btn = document.getElementById('aiGradeBtn');
        var box = document.getElementById('aiResult');
        var code = document.getElementById('codeInput').value;
        if (!code.trim()) return;
        btn.disabled = true; btn.textContent = 'AI 正在批改…';
        box.innerHTML = '<p style="font-size:12.5px;color:rgba(148,163,184,.8)">正在连接本机 AI 服务，请稍候…</p>';
        var prompt = '你是严格的 C 语言阅卷老师。请判断学生的代码是否正确完成下面的题目，只输出一个合法 JSON 对象，不要输出解释文字或代码块。\n' +
            '题目：' + q.stem + '\n参考答案要点：' + q.answer + '\n学生代码：\n' + code +
            '\n输出格式：{"correct": true 或 false, "comment": "简短评语，指出问题或优点"}';
        var urls = [
            { url: 'http://localhost:3000/api/chat', body: { message: prompt, stream: false } },
            { url: 'http://localhost:3001/api/ollama', body: { message: prompt, stream: false } }
        ];
        var reply = null, lastErr = null;
        for (var i = 0; i < urls.length; i++) {
            try {
                var r = await fetch(urls[i].url, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(urls[i].body), signal: AbortSignal.timeout(30000)
                });
                if (!r.ok) throw new Error('HTTP ' + r.status);
                var d = await r.json();
                if (d.reply) { reply = d.reply; break; }
            } catch (e) { lastErr = e; }
        }
        if (!reply) {
            box.innerHTML = '<p style="font-size:12.5px;color:#f9a8d4">AI 服务暂不可用（请先启动 server 目录下的服务）。你仍可对照上方参考答案自行判断。</p>';
            btn.disabled = false; btn.textContent = '🤖 重试 AI 批改';
            return;
        }
        var fb = null;
        try {
            var s = reply.indexOf('{'), e2 = reply.lastIndexOf('}');
            if (s >= 0 && e2 > s) fb = JSON.parse(reply.slice(s, e2 + 1));
        } catch (err) {}
        var ok = fb && (fb.correct === true || fb.correct === 'true');
        box.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + ' show"><h4>' +
            (ok ? '✓ AI 判定：通过' : '✗ AI 判定：还需修改') + '</h4><p>' +
            esc(fb && fb.comment ? fb.comment : reply.slice(0, 300)) + '</p>' +
            (ok ? '<button class="btn btn-primary btn-sm" id="aiAccept" style="margin-top:10px">采纳结果，标记掌握</button>' : '') + '</div>';
        var accept = document.getElementById('aiAccept');
        if (accept) accept.addEventListener('click', function () {
            var rec = progress[currentTopic.id][currentQ];
            rec.correct = true; rec.codePending = false; saveProgress(); renderQuestion(); updateStats(); reportScore();
        });
        btn.disabled = false; btn.textContent = '🤖 重新批改';
    }

    /* ============ 路由与初始化 ============ */
    function route() {
        var id = decodeURIComponent(location.hash.replace(/^#/, ''));
        var t = null;
        for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) { t = DATA[i]; break; }
        if (t) showPractice(t); else showList();
    }
    document.getElementById('crumbBack').addEventListener('click', function () { location.hash = ''; });
    document.getElementById('startFirstBtn').addEventListener('click', function () { location.hash = DATA[0].id; });
    document.getElementById('randomBtn').addEventListener('click', function () {
        pendingRandom = true;
        location.hash = DATA[Math.floor(Math.random() * DATA.length)].id;
    });
    document.getElementById('resetBtn').addEventListener('click', function () {
        if (!currentTopic) return;
        if (!confirm('确定要清空「' + currentTopic.title + '」的作答记录吗？')) return;
        delete progress[currentTopic.id];
        saveProgress();
        currentQ = 0;
        renderQuestion();
        updateStats();
    });
    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            var b = document.getElementById('submitBtn');
            if (b && practiceView.style.display !== 'none') { e.preventDefault(); b.click(); }
        }
    });
    window.addEventListener('hashchange', route);

    /* 顶部用户状态 + 首次进入补传已有成绩 */
    (function initUser(){
        var chip = document.getElementById('userChip');
        var u = window.UserAPI && window.UserAPI.getUser();
        if (u) {
            chip.textContent = (u.avatar || '👤') + ' ' + (u.nickname || '学员');
            chip.title = '退出登录';
            chip.onclick = function(){
                if (confirm('确定退出登录吗？')) { window.UserAPI.logout(); location.reload(); }
            };
            // 之前本机答过的题，登录后补传到榜单
            var s = window.UserAPI.collectStats();
            if (s.totalAnswered > 0) window.UserAPI.reportStats(u).then(function(res){
                var hint = document.getElementById('rankHint');
                if (hint && document.getElementById('listView').style.display !== 'none') {
                    hint.innerHTML = '✅ 已有 ' + s.totalAnswered + ' 道本机成绩已' + (res && res.local ? '保存在本机' : '同步到排行榜') +
                        ' · <a href="rank.html" style="color:#7dd3fc">查看排名 →</a>';
                }
            });
        } else {
            chip.textContent = '👤 未登录 · 点击登录上榜';
            chip.onclick = function(){ location.href = 'login.html?redirect=practice.html'; };
        }
        var hint0 = document.getElementById('rankHint');
        if (!u && hint0) hint0.innerHTML = '💡 <a href="login.html?redirect=practice.html" style="color:#7dd3fc">登录</a>后，答题成绩将计入专项练习排行榜（正确率 + 做题数）。';
    })();

    route();
})();
