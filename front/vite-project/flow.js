/* 代码可视化解析：模式识别 + 步骤生成 + SVG 逐帧渲染 */
(function () {
    'use strict';

    var EXAMPLES = [
        {
            label: '链表逆置', kind: 'list',
            code: '#include <stdio.h>\nstruct Node { int data; struct Node *next; };\n\nvoid reverse(struct Node *head) {\n    struct Node *prev = NULL;\n    struct Node *curr = head;\n    while (curr != NULL) {\n        struct Node *next = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = next;\n    }\n    head = prev;\n}'
        },
        {
            label: '指针交换', kind: 'swap',
            code: '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 5, y = 9;\n    swap(&x, &y);\n    printf("x=%d y=%d", x, y);\n    return 0;\n}'
        },
        {
            label: '递归阶乘', kind: 'recursion',
            code: '#include <stdio.h>\nint factorial(int n) {\n    if (n <= 1)\n        return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    printf("%d", factorial(4));\n    return 0;\n}'
        },
        {
            label: '数组求和', kind: 'array',
            code: '#include <stdio.h>\nint main() {\n    int arr[] = {3, 1, 4, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        sum += arr[i];\n    }\n    printf("%d", sum);\n    return 0;\n}'
        }
    ];

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }

    /* ---------- 模式识别 ---------- */
    function detect(code) {
        var c = code.replace(/\s+/g, ' ');
        if (/->next/.test(c) && /prev/.test(c) && /(curr|current|p)/.test(c)) return 'list';
        if (/(swap|exchange)/i.test(c) && /\*\s*(a|b|x|y)/.test(c) && /temp/.test(c)) return 'swap';
        if (/(factorial|fact|fib|递归)/i.test(c) && /return[^;]*\b(factorial|fact|fib)\s*\(/.test(c)) return 'recursion';
        if (/for\s*\(/.test(c) && /\[\s*i\s*\]/.test(c) && /(sum|total|acc)/.test(c)) return 'array';
        return 'generic';
    }

    /* ---------- 步骤生成 ---------- */
    // 从代码里提取节点数值：{1,2,3} 或 a=1,b=2 等，取前 4 个数字
    function extractNums(code, fallback) {
        var m = code.match(/\{\s*([^{}]*)\s*\}/);
        var nums = [];
        if (m) {
            var parts = m[1].split(',');
            parts.forEach(function (p) {
                var n = parseInt(p.trim(), 10);
                if (!isNaN(n) && nums.length < 4) nums.push(n);
            });
        }
        if (nums.length < 2) {
            var all = code.match(/\b\d+\b/g) || [];
            all.forEach(function (x) {
                var n = parseInt(x, 10);
                if (n >= 0 && n < 100 && nums.indexOf(n) < 0 && nums.length < 4) nums.push(n);
            });
        }
        return nums.length >= 2 ? nums : fallback;
    }

    function buildList(code) {
        var vals = extractNums(code, [1, 2, 3]);
        var n = vals.length;
        var next = []; for (var i = 0; i < n - 1; i++) next.push(i + 1); next.push(null);
        var steps = [];
        function push(line, desc, prev, curr, ptr) {
            steps.push({ line: line, desc: desc, draw: {
                kind: 'list', vals: vals.slice(), next: next.slice(),
                prev: prev, curr: curr, ptr: ptr
            }});
        }
        push(5, '初始状态：prev = NULL（琥珀色），curr 指向头结点 ' + vals[0] + '（红色），next 尚未赋值。蓝色箭头是节点原本的 next 指向。', null, 0, null);
        var prev = null, curr = 0;
        for (var k = 0; k < n; k++) {
            var ptr = next[curr];
            push(9, '第 ' + (k + 1) + ' 轮 · 保存后继：next = curr->next，先用 next 记住 ' + (ptr == null ? 'NULL' : vals[ptr]) + '，防止掉头后丢失后面的链表。', prev, curr, ptr);
            next[curr] = prev;
            push(10, '第 ' + (k + 1) + ' 轮 · 掉头：curr->next = prev，把节点 ' + vals[curr] + ' 的箭头从原来的方向改指 prev（绿色弧线是掉头后的反向链接）。', prev, curr, ptr);
            prev = curr;
            push(11, '第 ' + (k + 1) + ' 轮 · prev 前移：prev = curr，现在 prev 指向节点 ' + vals[prev] + '。', prev, curr, ptr);
            curr = ptr;
            var last = (k === n - 1);
            push(12, last ? '第 ' + (k + 1) + ' 轮 · curr 前移：curr = next = NULL，循环结束！此时 prev 指向节点 ' + vals[prev] + '，它就是反转后的新头结点，head = prev。'
                         : '第 ' + (k + 1) + ' 轮 · curr 前移：curr = next，指向节点 ' + (curr == null ? 'NULL' : vals[curr]) + '，准备下一轮。', prev, curr, ptr);
        }
        return { heading: '链表逆置：逐步观察指针变化', steps: steps,
            legend: '蓝线 = 节点原本的 next 指向 ｜ 绿弧线 = 掉头后的反向链接 ｜ 琥珀 = prev ｜ 红 = curr ｜ 青 = next' };
    }

    function buildSwap(code) {
        var m = code.match(/int\s+(\w+)\s*=\s*(\d+)\s*,\s*(\w+)\s*=\s*(\d+)/);
        var a = m ? m[1] : 'x', b = m ? m[3] : 'y';
        var va = m ? parseInt(m[2], 10) : 5, vb = m ? parseInt(m[4], 10) : 9;
        var steps = [];
        function push(line, desc, A, B, temp, hi) {
            steps.push({ line: line, desc: desc, draw: { kind: 'vars', names: [a, b, 'temp'], values: [A, B, temp], hi: hi } });
        }
        push(9, '初始：' + a + ' = ' + va + '，' + b + ' = ' + vb + '。swap 接收的是地址（&' + a + '、&' + b + '），所以函数内部修改能影响外面的变量。', va, vb, '—', -1);
        push(3, '执行 temp = *a：先把 ' + a + ' 的值 ' + va + ' 暂存到 temp，避免被覆盖后丢失。', va, vb, va, 2);
        push(4, '执行 *a = *b：把 ' + b + ' 的值 ' + vb + ' 写入 ' + a + ' 指向的内存，此时 ' + a + ' = ' + vb + '。', vb, vb, va, 0);
        push(5, '执行 *b = temp：把暂存的 ' + va + ' 写回 ' + b + '，交换完成：' + a + ' = ' + vb + '，' + b + ' = ' + va + '。', vb, va, va, 1);
        return { heading: '指针交换：通过地址修改变量', steps: steps,
            legend: '关键点：传指针（&变量）才能修改实参；temp 用来暂存，防止值被覆盖。' };
    }

    function buildRecursion(code) {
        var m = code.match(/(factorial|fact|fib)\s*\(\s*(\d+)\s*\)/);
        var name = m ? m[1] : 'factorial', arg = m ? parseInt(m[2], 10) : 4;
        var steps = [];
        function push(line, desc, stack, result, phase) {
            steps.push({ line: line, desc: desc, draw: { kind: 'stack', stack: stack.slice(), result: result, phase: phase } });
        }
        var stack = [];
        push(8, '调用 ' + name + '(' + arg + ')，把这一层压入调用栈。递归就是不断压栈，直到触达终止条件。', stack, '—', 'down');
        for (var i = arg; i >= 1; i--) {
            stack.push(i);
            if (i <= 1) {
                push(3, name + '(1) 命中终止条件 n <= 1，直接返回 1。这是递归的「出口」，没有它就会无限递归。', stack, 1, 'base');
            } else {
                push(5, name + '(' + i + ') 要算 ' + i + ' × ' + name + '(' + (i - 1) + ')，先压入 ' + name + '(' + (i - 1) + ')。', stack, '—', 'down');
            }
        }
        var acc = 1;
        for (var j = 1; j <= arg; j++) {
            acc *= j;
            var frame = stack.pop();
            push(5, '逐层返回：' + name + '(' + j + ') 这一层算出 ' + j + ' × ' + (acc / j) + ' = ' + acc + '，弹出栈帧。', stack, acc, 'up');
        }
        push(8, '所有栈帧弹完，最终结果 = ' + acc + '。递归的本质是「先递进到底，再逐层回溯计算」。', stack, acc, 'done');
        return { heading: '递归阶乘：调用栈的递进与回溯', steps: steps,
            legend: '左侧是调用栈：压栈 = 递进，弹栈 = 回溯。终止条件（n<=1）是递归的出口。' };
    }

    function buildArray(code) {
        var vals = extractNums(code, [3, 1, 4, 2]);
        var steps = [];
        var sum = 0;
        function push(line, desc, idx, sumVal, done) {
            steps.push({ line: line, desc: desc, draw: { kind: 'array', vals: vals.slice(), idx: idx, sum: sumVal, done: done } });
        }
        push(3, '数组 arr 有 ' + vals.length + ' 个元素：' + vals.join('、') + '。sum 初始为 0，准备从头遍历。', -1, 0, false);
        for (var i = 0; i < vals.length; i++) {
            sum += vals[i];
            push(6, '第 ' + (i + 1) + ' 次：i = ' + i + '，sum += arr[' + i + ']（' + vals[i] + '），累加后 sum = ' + sum + '。', i, sum, false);
        }
        push(8, '循环结束，遍历完 ' + vals.length + ' 个元素，最终 sum = ' + sum + '。', -1, sum, true);
        return { heading: '数组遍历求和：循环如何累加', steps: steps,
            legend: '高亮格子 = 当前访问的 arr[i]；右侧显示 sum 的实时变化。' };
    }

    function buildGeneric(code) {
        var lines = code.split('\n').filter(function (l) { return l.trim() !== ''; });
        var steps = [];
        var vars = {};
        lines.forEach(function (line, i) {
            var desc = '执行第 ' + (i + 1) + ' 行：' + line.trim();
            var m = line.match(/\b(int|char|float|double)\s+(\w+)\s*=\s*([^;,]+)/);
            if (m) {
                vars[m[2]] = m[3].trim();
                desc = '声明变量 ' + m[2] + '，赋值为 ' + m[3].trim() + '。';
            } else if (/if\s*\(/.test(line)) {
                desc = '条件判断：' + line.trim().replace(/^\s*if\s*/, '') + '，根据条件决定是否进入分支。';
            } else if (/for\s*\(|while\s*\(/.test(line)) {
                desc = '进入循环：' + line.trim() + '，大括号内的语句会重复执行。';
            } else if (/return\s+/.test(line)) {
                desc = '返回：' + line.trim() + '，函数执行结束，结果交回调用处。';
            }
            var vk = Object.keys(vars);
            steps.push({ line: i + 1, desc: desc, draw: {
                kind: 'vars', names: vk.length ? vk : ['(暂无变量)'],
                values: vk.map(function (k) { return vars[k]; }), hi: vk.length ? vk.length - 1 : -1
            }});
        });
        if (!steps.length) steps.push({ line: 1, desc: '没有可解析的代码。', draw: { kind: 'vars', names: [], values: [], hi: -1 } });
        return { heading: '逐行解析：代码执行顺序', steps: steps,
            legend: '未匹配到特定算法模板，已按语句逐行拆解。可尝试链表逆置、指针交换、递归、数组求和等示例获得图示演示。' };
    }

    function build(code) {
        var kind = detect(code);
        if (kind === 'list') return buildList(code);
        if (kind === 'swap') return buildSwap(code);
        if (kind === 'recursion') return buildRecursion(code);
        if (kind === 'array') return buildArray(code);
        return buildGeneric(code);
    }

    /* ---------- SVG 渲染 ---------- */
    // 深色玻璃拟态配色：亮色引线 + 深色半透明节点
    var C = {
        prev: '#fbbf24',   // 琥珀
        curr: '#f87171',   // 红
        ptr:  '#34d399',   // 青绿（next）
        edge: '#60a5fa',   // 亮蓝（正向 next 指向）
        back: '#4ade80',   // 亮绿（反向弧线）
        ink:  '#e2e8f0',   // 主文字
        sub:  '#94a3b8',   // 次文字
        dim:  '#64748b',   // 弱文字
        node: 'rgba(30,41,59,.82)',  // 节点填充
        nodeHi: { prev: 'rgba(251,191,36,.16)', curr: 'rgba(248,113,113,.16)', ptr: 'rgba(52,211,153,.16)' }
    };

    function arrow(id, color) {
        return '<marker id="' + id + '" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">' +
            '<path d="M0,0 L9,4.5 L0,9 z" fill="' + color + '"/></marker>';
    }

    function renderList(d) {
        var n = d.vals.length;
        var nodeW = 96, nodeH = 58, gap = 78;
        var totalW = n * nodeW + (n - 1) * gap;
        var startX = Math.max(140, (900 - totalW - 90) / 2);
        var y = 132;
        var nullX = startX + totalW + 62;
        function nx(i) { return startX + i * (nodeW + gap); }
        function cx(i) { return nx(i) + nodeW / 2; }

        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<defs>' + arrow('ah-prev', C.prev) + arrow('ah-curr', C.curr) + arrow('ah-ptr', C.ptr) +
             arrow('ah-edge', C.edge) + arrow('ah-back', C.back) + arrow('ah-null', C.sub) + '</defs>';
        // 标题与图例
        s += '<text x="24" y="26" font-size="14" fill="' + C.ink + '" font-weight="600">链表指针变化演示</text>';
        s += '<text x="876" y="26" font-size="11" fill="' + C.sub + '" text-anchor="end">绿弧线 = 掉头后的反向链接</text>';

        // 三条指针引线
        var ptrs = [
            { name: 'prev', target: d.prev, color: C.prev, my: 52, mark: 'ah-prev', off: -12 },
            { name: 'curr', target: d.curr, color: C.curr, my: 76, mark: 'ah-curr', off: 0 },
            { name: 'ptr',  target: d.ptr,  color: C.ptr,  my: 100, mark: 'ah-ptr', off: 12 }
        ];
        var labelName = { prev: 'prev', curr: 'curr', ptr: 'next' };
        ptrs.forEach(function (p) {
            if (p.target == null) return;
            s += '<text x="24" y="' + (p.my + 5) + '" font-size="13" fill="' + p.color + '" font-weight="600">' + labelName[p.name] + '</text>';
            var tx = cx(p.target) + p.off;
            s += '<path d="M 86 ' + p.my + ' H ' + tx + ' V ' + (y - 12) + '" fill="none" stroke="' + p.color +
                 '" stroke-width="1.8" marker-end="url(#' + p.mark + ')"/>';
        });
        // 未赋值的 next 画到 null 位置（青色）
        if (d.ptr == null) {
            s += '<text x="24" y="105" font-size="13" fill="' + C.ptr + '" font-weight="600">next</text>';
            s += '<path d="M 86 100 H ' + (nullX - 6) + '" fill="none" stroke="' + C.ptr + '" stroke-width="1.6" stroke-dasharray="4 4"/>';
        }
        // prev = NULL 时画长引线到 NULL
        if (d.prev === null) {
            s += '<text x="24" y="57" font-size="13" fill="' + C.prev + '" font-weight="600">prev</text>';
            s += '<path d="M 86 52 H ' + (nullX - 6) + '" fill="none" stroke="' + C.prev + '" stroke-width="1.6"/>';
        }
        // curr = NULL 时
        if (d.curr === null) {
            s += '<text x="24" y="81" font-size="13" fill="' + C.curr + '" font-weight="600">curr</text>';
            s += '<path d="M 86 76 H ' + (nullX - 6) + '" fill="none" stroke="' + C.curr + '" stroke-width="1.6" stroke-dasharray="4 4"/>';
        }

        // 节点间箭头：先画反向绿弧线，再画正向蓝线
        for (var i = 0; i < n; i++) {
            var t = d.next[i];
            if (t == null) {
                // 掉头后 next 置空：在节点下方画一条短虚线指向 NULL，体现"断开"
                if (i < n - 1) {
                    var bx = cx(i);
                    s += '<line x1="' + bx + '" y1="' + (y + nodeH) + '" x2="' + bx + '" y2="' + (y + nodeH + 26) +
                         '" stroke="' + C.dim + '" stroke-width="1.6" stroke-dasharray="4 3"/>';
                    s += '<text x="' + bx + '" y="' + (y + nodeH + 40) + '" font-size="10" fill="' + C.sub + '" text-anchor="middle">NULL</text>';
                }
                continue;
            }
            if (t < i) {
                var x1 = cx(i) - 18, x2 = cx(t) + 18, baseY = y + nodeH + 8;
                s += '<path d="M ' + x1 + ' ' + (y + nodeH) + ' Q ' + ((x1 + x2) / 2) + ' ' + (baseY + 56) + ' ' + x2 + ' ' + (y + nodeH) +
                     '" fill="none" stroke="' + C.back + '" stroke-width="2" marker-end="url(#ah-back)"/>';
            } else if (t > i) {
                s += '<line x1="' + (nx(i) + nodeW) + '" y1="' + (y + nodeH / 2) + '" x2="' + (nx(t) - 6) + '" y2="' + (y + nodeH / 2) +
                     '" stroke="' + C.edge + '" stroke-width="2" marker-end="url(#ah-edge)"/>';
            }
        }
        // 最后一个节点指向 NULL（虚线）
        var lastNext = d.next[n - 1];
        if (lastNext == null) {
            s += '<line x1="' + (nx(n - 1) + nodeW) + '" y1="' + (y + nodeH / 2) + '" x2="' + (nullX - 8) + '" y2="' + (y + nodeH / 2) +
                 '" stroke="' + C.dim + '" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#ah-null)"/>';
        }
        s += '<text x="' + nullX + '" y="' + (y + nodeH / 2 + 5) + '" font-size="14" fill="' + C.sub + '" font-weight="600">NULL</text>';
        // 节点
        for (var j = 0; j < n; j++) {
            var isCurr = (d.curr === j), isPrev = (d.prev === j), isPtr = (d.ptr === j);
            var stroke = isCurr ? C.curr : (isPrev ? C.prev : (isPtr ? C.ptr : 'rgba(96,165,250,.55)'));
            var fill = isCurr ? C.nodeHi.curr : (isPrev ? C.nodeHi.prev : (isPtr ? C.nodeHi.ptr : C.node));
            s += '<rect x="' + nx(j) + '" y="' + y + '" width="' + nodeW + '" height="' + nodeH + '" rx="12" fill="' + fill +
                 '" stroke="' + stroke + '" stroke-width="' + (isCurr || isPrev || isPtr ? 2.6 : 1.8) + '"/>';
            s += '<text x="' + cx(j) + '" y="' + (y + nodeH / 2 + 7) + '" font-size="22" font-weight="700" fill="' + C.ink + '" text-anchor="middle">' + esc(d.vals[j]) + '</text>';
        }
        s += '</svg>';
        return s;
    }

    function renderVars(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<text x="24" y="30" font-size="14" fill="' + C.ink + '" font-weight="600">变量状态</text>';
        var n = d.names.length;
        if (!n) { s += '<text x="450" y="160" font-size="15" fill="' + C.sub + '" text-anchor="middle">暂无变量</text></svg>'; return s; }
        var bw = Math.min(190, 700 / n), gap = 24;
        var total = n * bw + (n - 1) * gap, sx = (900 - total) / 2;
        for (var i = 0; i < n; i++) {
            var x = sx + i * (bw + gap), hi = (d.hi === i);
            s += '<rect x="' + x + '" y="105" width="' + bw + '" height="110" rx="14" fill="' + (hi ? 'rgba(139,92,246,.16)' : C.node) +
                 '" stroke="' + (hi ? '#a78bfa' : 'rgba(148,163,184,.4)') + '" stroke-width="' + (hi ? 2.6 : 1.6) + '"/>';
            s += '<text x="' + (x + bw / 2) + '" y="140" font-size="15" fill="' + C.sub + '" text-anchor="middle">' + esc(d.names[i]) + '</text>';
            s += '<text x="' + (x + bw / 2) + '" y="186" font-size="28" font-weight="700" fill="' + (hi ? '#c4b5fd' : C.ink) +
                 '" text-anchor="middle">' + esc(d.values[i]) + '</text>';
            if (hi) s += '<text x="' + (x + bw / 2) + '" y="240" font-size="11" fill="#a78bfa" text-anchor="middle">↑ 当前操作</text>';
        }
        s += '</svg>';
        return s;
    }

    function renderStack(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<text x="24" y="28" font-size="14" fill="' + C.ink + '" font-weight="600">调用栈</text>';
        s += '<text x="876" y="28" font-size="12" fill="' + C.sub + '" text-anchor="end">结果：' + esc(d.result) + '</text>';
        var st = d.stack;
        if (!st.length) {
            s += '<text x="450" y="170" font-size="15" fill="' + C.sub + '" text-anchor="middle">调用栈已清空</text></svg>'; return s;
        }
        var bw = 150, bh = 46, gap = 10, sx = 120;
        for (var i = 0; i < st.length; i++) {
            var x = sx + i * (bw + gap), y = 210 - i * (bh + gap);
            var top = (i === st.length - 1);
            s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="10" fill="' + (top ? 'rgba(139,92,246,.16)' : C.node) +
                 '" stroke="' + (top ? '#a78bfa' : 'rgba(148,163,184,.4)') + '" stroke-width="' + (top ? 2.4 : 1.5) + '"/>';
            s += '<text x="' + (x + bw / 2) + '" y="' + (y + 29) + '" font-size="15" font-weight="600" fill="' + (top ? '#c4b5fd' : C.ink) + '" text-anchor="middle">n = ' + esc(st[i]) + '</text>';
            if (top) s += '<text x="' + (x + bw / 2) + '" y="' + (y - 8) + '" font-size="11" fill="#a78bfa" text-anchor="middle">栈顶</text>';
        }
        s += '</svg>';
        return s;
    }

    function renderArray(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<text x="24" y="30" font-size="14" fill="' + C.ink + '" font-weight="600">数组遍历</text>';
        s += '<text x="876" y="30" font-size="13" fill="' + C.ptr + '" font-weight="600" text-anchor="end">sum = ' + esc(d.sum) + '</text>';
        var n = d.vals.length, cw = Math.min(110, 620 / n), gap = 12;
        var total = n * cw + (n - 1) * gap, sx = (640 - total) / 2 + 30;
        for (var i = 0; i < n; i++) {
            var x = sx + i * (cw + gap), hi = (d.idx === i);
            s += '<rect x="' + x + '" y="120" width="' + cw + '" height="76" rx="10" fill="' + (hi ? 'rgba(52,211,153,.16)' : C.node) +
                 '" stroke="' + (hi ? C.ptr : 'rgba(96,165,250,.45)') + '" stroke-width="' + (hi ? 2.6 : 1.6) + '"/>';
            s += '<text x="' + (x + cw / 2) + '" y="150" font-size="12" fill="' + C.sub + '" text-anchor="middle">arr[' + i + ']</text>';
            s += '<text x="' + (x + cw / 2) + '" y="182" font-size="24" font-weight="700" fill="' + C.ink + '" text-anchor="middle">' + esc(d.vals[i]) + '</text>';
            if (hi) s += '<text x="' + (x + cw / 2) + '" y="220" font-size="12" fill="' + C.ptr + '" font-weight="600" text-anchor="middle">i = ' + i + '</text>';
        }
        s += '<text x="790" y="165" font-size="13" fill="' + C.sub + '" text-anchor="middle">累计和</text>';
        s += '<rect x="735" y="112" width="110" height="86" rx="12" fill="rgba(139,92,246,.14)" stroke="#a78bfa" stroke-width="2"/>';
        s += '<text x="790" y="168" font-size="30" font-weight="700" fill="#c4b5fd" text-anchor="middle">' + esc(d.sum) + '</text>';
        s += '</svg>';
        return s;
    }

    function renderDraw(d) {
        if (!d) return '';
        if (d.kind === 'list') return renderList(d);
        if (d.kind === 'vars') return renderVars(d);
        if (d.kind === 'stack') return renderStack(d);
        if (d.kind === 'array') return renderArray(d);
        return '';
    }

    /* ---------- 页面控制 ---------- */
    var codeInput = document.getElementById('codeInput');
    var examples = document.getElementById('examples');
    var genBtn = document.getElementById('genBtn');
    var clearBtn = document.getElementById('clearBtn');
    var vizSub = document.getElementById('vizSub');
    var vizHeading = document.getElementById('vizHeading');
    var vizBody = document.getElementById('vizBody');
    var detectHint = document.getElementById('detectHint');
    var codeLines = document.getElementById('codeLines');
    var current = null, idx = 0, timer = null;

    EXAMPLES.forEach(function (ex, i) {
        var b = document.createElement('button');
        b.className = 'ex-btn' + (i === 0 ? ' active' : '');
        b.textContent = ex.label;
        b.onclick = function () {
            codeInput.value = ex.code;
            Array.prototype.forEach.call(examples.children, function (x) { x.classList.remove('active'); });
            b.classList.add('active');
            updateLines();
        };
        examples.appendChild(b);
    });

    function updateLines() {
        var n = codeInput.value.split('\n').filter(function (l) { return l.trim(); }).length;
        codeLines.textContent = n + ' 行';
    }
    codeInput.addEventListener('input', function () {
        updateLines();
        Array.prototype.forEach.call(examples.children, function (x) { x.classList.remove('active'); });
    });

    function buildVizDOM(result) {
        var code = codeInput.value;
        var lines = code.split('\n');
        var codeHTML = lines.map(function (l, i) {
            return '<div class="code-line" data-line="' + (i + 1) + '"><span class="ln">' + (i + 1) + '</span>' + esc(l) + '</div>';
        }).join('');
        vizBody.innerHTML =
            '<div class="code-strip" id="codeStrip">' + codeHTML + '</div>' +
            '<div class="canvas-wrap" id="canvasWrap"></div>' +
            '<div class="vars-bar" id="varsBar"></div>' +
            '<div class="viz-controls">' +
                '<button class="ctrl-btn" id="prevBtn">← 上一步</button>' +
                '<button class="ctrl-btn" id="nextBtn">下一步 →</button>' +
                '<div class="progress"><i id="progressBar"></i></div>' +
                '<button class="auto-btn" id="autoBtn">▶ 自动播放</button>' +
            '</div>' +
            '<div class="desc-box" id="descBox"></div>';
        document.getElementById('prevBtn').onclick = function () { go(idx - 1); };
        document.getElementById('nextBtn').onclick = function () { go(idx + 1); };
        document.getElementById('autoBtn').onclick = toggleAuto;
    }

    function go(i) {
        if (!current) return;
        if (i < 0) i = 0;
        if (i >= current.steps.length) i = current.steps.length - 1;
        idx = i;
        var step = current.steps[idx];
        var total = current.steps.length - 1;
        document.getElementById('stepCount').textContent = '步骤 ' + idx + ' / ' + total;
        document.getElementById('canvasWrap').innerHTML = renderDraw(step.draw);
        var desc = document.getElementById('descBox');
        desc.innerHTML = '<span class="step-tag">STEP ' + idx + '</span>' + esc(step.desc);
        document.getElementById('progressBar').style.width = (total ? (idx / total * 100) : 100) + '%';
        document.getElementById('prevBtn').disabled = (idx === 0);
        document.getElementById('nextBtn').disabled = (idx === total);
        // 代码高亮
        Array.prototype.forEach.call(document.querySelectorAll('.code-line'), function (el) {
            el.classList.toggle('active', parseInt(el.getAttribute('data-line'), 10) === step.line);
        });
        var activeLine = document.querySelector('.code-line.active');
        if (activeLine && activeLine.scrollIntoView) activeLine.scrollIntoView({ block: 'nearest' });
        // 变量条
        var vb = document.getElementById('varsBar');
        if (step.draw && step.draw.kind === 'list') {
            var parts = [];
            if (step.draw.prev != null) parts.push('prev → ' + step.draw.vals[step.draw.prev]);
            else parts.push('prev → NULL');
            if (step.draw.curr != null) parts.push('curr → ' + step.draw.vals[step.draw.curr]);
            else parts.push('curr → NULL');
            if (step.draw.ptr != null) parts.push('next → ' + step.draw.vals[step.draw.ptr]);
            else parts.push('next → 未赋值');
            vb.innerHTML = parts.map(function (p) { return '<span class="var-chip">' + esc(p) + '</span>'; }).join('');
        } else if (step.draw && step.draw.names) {
            vb.innerHTML = step.draw.names.map(function (nm, k) {
                return '<span class="var-chip"><b>' + esc(nm) + '</b> = ' + esc(step.draw.values[k]) + '</span>';
            }).join('');
        } else { vb.innerHTML = ''; }
        // 图例
        vizSub.textContent = current.legend.length > 40 ? current.legend.slice(0, 38) + '…' : current.legend;
        vizSub.title = current.legend;
    }

    function stopAuto() {
        if (timer) { clearInterval(timer); timer = null; }
        var b = document.getElementById('autoBtn');
        if (b) { b.classList.remove('on'); b.textContent = '▶ 自动播放'; }
    }
    function toggleAuto() {
        if (timer) { stopAuto(); return; }
        var b = document.getElementById('autoBtn');
        b.classList.add('on'); b.textContent = '⏸ 暂停';
        if (idx >= current.steps.length - 1) go(0);
        timer = setInterval(function () {
            if (idx >= current.steps.length - 1) { stopAuto(); return; }
            go(idx + 1);
        }, 1300);
    }

    genBtn.onclick = function () {
        var code = codeInput.value.trim();
        if (!code) { detectHint.innerHTML = '⚠️ 请先输入或选择一段示例代码。'; return; }
        stopAuto();
        current = build(code);
        idx = 0;
        vizHeading.textContent = current.heading;
        buildVizDOM(current);
        go(0);
        var nameMap = { list: '链表逆置', swap: '指针交换', recursion: '递归', array: '数组遍历', generic: '逐行解析' };
        var kind = detect(code);
        detectHint.innerHTML = '✅ 已识别为 <b>' + nameMap[kind] + '</b> 模式，共生成 <b>' + current.steps.length + '</b> 个步骤。点击「下一步」逐帧观察，也可用 ← → 方向键翻页。';
    };

    clearBtn.onclick = function () {
        stopAuto();
        current = null; idx = 0;
        codeInput.value = '';
        updateLines();
        Array.prototype.forEach.call(examples.children, function (x) { x.classList.remove('active'); });
        vizHeading.textContent = '—';
        vizSub.textContent = '等待生成';
        vizBody.innerHTML = '<div class="empty-viz"><div class="big">🧭</div>输入代码并点击「生成解析」，<br>这里会逐步演示代码执行过程</div>';
        detectHint.innerHTML = '💡 也可以直接粘贴自己的代码，系统会识别常见算法模式；识别不出时会自动做逐行解析。';
    };

    document.addEventListener('keydown', function (e) {
        if (!current) return;
        if (e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') go(idx + 1);
        if (e.key === 'ArrowLeft') go(idx - 1);
    });

    codeInput.value = EXAMPLES[0].code;
    updateLines();
})();
