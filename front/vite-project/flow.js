/* 代码可视化解析：模式识别 + 步骤生成 + SVG 逐帧渲染 */
(function () {
    'use strict';

    /* 8 个模式，每个模式 3 个可切换示例 */
    var EXAMPLE_GROUPS = [
        {
            kind: 'list', label: '链表逆置',
            items: [
                {
                    title: '三节点逆置',
                    code: '#include <stdio.h>\n// 示例链表：10 → 20 → 30\nstruct Node { int data; struct Node *next; };\n\nvoid reverse(struct Node *head) {\n    struct Node *prev = NULL;\n    struct Node *curr = head;\n    while (curr != NULL) {\n        struct Node *next = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = next;\n    }\n    head = prev;\n}'
                },
                {
                    title: '四节点逆置',
                    code: '#include <stdio.h>\n// 示例链表：5 → 15 → 25 → 35\nstruct Node { int data; struct Node *next; };\n\nvoid reverse(struct Node *head) {\n    struct Node *prev = NULL;\n    struct Node *curr = head;\n    while (curr != NULL) {\n        struct Node *next = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = next;\n    }\n    head = prev;\n}'
                },
                {
                    title: '双节点逆置',
                    code: '#include <stdio.h>\n// 示例链表：8 → 6\nstruct Node { int data; struct Node *next; };\n\nvoid reverse(struct Node *head) {\n    struct Node *prev = NULL;\n    struct Node *curr = head;\n    while (curr != NULL) {\n        struct Node *next = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = next;\n    }\n    head = prev;\n}'
                }
            ]
        },
        {
            kind: 'swap', label: '指针交换',
            items: [
                {
                    title: '交换 x 与 y',
                    code: '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 5, y = 9;\n    swap(&x, &y);\n    printf("x=%d y=%d", x, y);\n    return 0;\n}'
                },
                {
                    title: '交换 m 与 n',
                    code: '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int m = 12, n = 3;\n    swap(&m, &n);\n    printf("m=%d n=%d", m, n);\n    return 0;\n}'
                },
                {
                    title: '交换两门成绩',
                    code: '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int math = 88, english = 66;\n    swap(&math, &english);\n    printf("math=%d english=%d", math, english);\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'recursion', label: '递归',
            items: [
                {
                    title: '阶乘 4!',
                    code: '#include <stdio.h>\nint factorial(int n) {\n    if (n <= 1)\n        return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    printf("%d", factorial(4));\n    return 0;\n}'
                },
                {
                    title: '阶乘 3!',
                    code: '#include <stdio.h>\nint factorial(int n) {\n    if (n <= 1)\n        return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    printf("%d", factorial(3));\n    return 0;\n}'
                },
                {
                    title: '阶乘 5!',
                    code: '#include <stdio.h>\nint factorial(int n) {\n    if (n <= 1)\n        return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    printf("%d", factorial(5));\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'array', label: '数组遍历',
            items: [
                {
                    title: '四元素求和',
                    code: '#include <stdio.h>\nint main() {\n    int arr[] = {3, 1, 4, 2};\n    int sum = 0;\n    for (int i = 0; i < 4; i++) {\n        sum += arr[i];\n    }\n    printf("%d", sum);\n    return 0;\n}'
                },
                {
                    title: '三元素整十累加',
                    code: '#include <stdio.h>\nint main() {\n    int nums[] = {10, 20, 30};\n    int total = 0;\n    for (int i = 0; i < 3; i++) {\n        total += nums[i];\n    }\n    printf("%d", total);\n    return 0;\n}'
                },
                {
                    title: '成绩数组求总分',
                    code: '#include <stdio.h>\nint main() {\n    int score[] = {88, 92, 75, 96};\n    int acc = 0;\n    for (int i = 0; i < 4; i++) {\n        acc += score[i];\n    }\n    printf("%d", acc);\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'array_expr', label: '数组下标',
            items: [
                {
                    title: 'a[2] + a[3]',
                    code: '#include <stdio.h>\nint main() {\n    int a[] = {7, 3, 12, 5, 9};\n    int r = a[2] + a[3];\n    printf("%d", r);\n    return 0;\n}'
                },
                {
                    title: 'b[1] - b[4]',
                    code: '#include <stdio.h>\nint main() {\n    int b[] = {20, 15, 30, 8, 25};\n    int d = b[1] - b[4];\n    printf("%d", d);\n    return 0;\n}'
                },
                {
                    title: 'char 数组 1 字节',
                    code: '#include <stdio.h>\nint main() {\n    char c[] = {10, 20, 30, 40};\n    int r = c[0] + c[3];\n    printf("%d", r);\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'branch', label: '条件分支',
            items: [
                {
                    title: '及格判断（真）',
                    code: '#include <stdio.h>\nint main() {\n    int score = 85;\n    if (score >= 60) {\n        printf("及格");\n    } else {\n        printf("不及格");\n    }\n    return 0;\n}'
                },
                {
                    title: '及格判断（假）',
                    code: '#include <stdio.h>\nint main() {\n    int score = 45;\n    if (score >= 60) {\n        printf("及格");\n    } else {\n        printf("不及格");\n    }\n    return 0;\n}'
                },
                {
                    title: 'switch 走 default',
                    code: '#include <stdio.h>\nint main() {\n    int day = 3;\n    switch (day) {\n        case 1: printf("周一"); break;\n        default: printf("其他");\n    }\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'loop', label: '循环结构',
            items: [
                {
                    title: 'for 累加 1~5',
                    code: '#include <stdio.h>\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) {\n        sum += i;\n    }\n    printf("%d", sum);\n    return 0;\n}'
                },
                {
                    title: 'while 递增计数',
                    code: '#include <stdio.h>\nint main() {\n    int i = 1;\n    while (i <= 4) {\n        printf("%d", i);\n        i++;\n    }\n    return 0;\n}'
                },
                {
                    title: 'for 步长为 2',
                    code: '#include <stdio.h>\nint main() {\n    for (int k = 0; k < 8; k += 2) {\n        printf("%d", k);\n    }\n    return 0;\n}'
                }
            ]
        },
        {
            kind: 'basic', label: '基础语法',
            items: [
                {
                    title: '表达式求值',
                    code: '#include <stdio.h>\nint main() {\n    int a = 5, b = 3;\n    int c = a + b;\n    c = c * 2;\n    printf("%d", c);\n    return 0;\n}'
                },
                {
                    title: '多类型与字节数',
                    code: '#include <stdio.h>\nint main() {\n    int n = 10;\n    double price = 9.5;\n    char grade = 65;\n    double total = price * 2;\n    printf("%.1f", total);\n    return 0;\n}'
                },
                {
                    title: '连续赋值链',
                    code: '#include <stdio.h>\nint main() {\n    int x = 8, y = 2;\n    int z = x / y;\n    x = x + z;\n    y = y * 3;\n    printf("%d %d", x, y);\n    return 0;\n}'
                }
            ]
        }
    ];

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }

    function hexAddr(n) {
        return '0x' + Number(n).toString(16).toUpperCase().padStart(4, '0');
    }

    /* ---------- 模式识别 ---------- */
    function detect(code) {
        var c = code.replace(/\s+/g, ' ');
        if (/->next/.test(c) && /prev/.test(c) && /(curr|current|p)/.test(c)) return 'list';
        if (/(swap|exchange)/i.test(c) && /\*\s*(a|b|x|y)/.test(c) && /temp/.test(c)) return 'swap';
        if (/(factorial|fact|fib|递归)/i.test(c) && /return[^;]*\b(factorial|fact|fib)\s*\(/.test(c)) return 'recursion';
        // 数组下标访问：a[2] + a[3]、int a[]={...}; x=a[2] 等
        var hasIndex = /\b\w+\s*\[\s*\d+\s*\]/.test(c);
        var hasArrDecl = /\b(?:int|char|float|double|long)\s+\w+\s*\[\s*\d*\s*\]\s*=\s*\{/.test(c);
        if (hasIndex && (hasArrDecl || /[+\-*=]/.test(c))) return 'array_expr';
        if (/for\s*\(/.test(c) && /\[\s*i\s*\]/.test(c) && /(sum|total|acc)/.test(c)) return 'array';
        // 分支结构：if / else / switch
        if (/\b(if|switch)\s*\(/.test(c)) return 'branch';
        // 循环结构：for / while / do-while
        if (/\b(for|while|do)\b/.test(c)) return 'loop';
        // 基础语法：变量声明 + 赋值 + 表达式
        if (/\b(int|char|float|double|long|short)\s+\w+\s*=/.test(c)) return 'basic';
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

    /* 受限表达式求值：把变量名换成数值，只保留数字与运算符后计算 */
    function safeEval(expr, vars) {
        if (!expr) return null;
        var e = String(expr).trim();
        // 先把已知变量替换为括号包裹的数值（长名优先）
        var names = Object.keys(vars).sort(function (a, b) { return b.length - a.length; });
        names.forEach(function (n) {
            e = e.replace(new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), '(' + vars[n] + ')');
        });
        // 只接受数字、空白与基本运算符
        if (!/^[\d\s+\-*/%().]+$/.test(e)) return null;
        try { return Function('"use strict";return (' + e + ');')(); }
        catch (err) { return null; }
    }

    /* 提取简单变量声明：int a = 5, b = 3; 返回 {names, values, types} */
    function extractVars(code) {
        var names = [], values = [], types = [];
        var re = /\b(int|char|float|double|long|short)\s+([^;]+);/g, m;
        while ((m = re.exec(code)) !== null) {
            var type = m[1];
            m[2].split(',').forEach(function (part) {
                var mm = part.trim().match(/^(\w+)\s*=\s*(-?[\d.]+)/);
                if (mm && names.indexOf(mm[1]) < 0) {
                    names.push(mm[1]); values.push(Number(mm[2])); types.push(type);
                }
            });
        }
        return { names: names, values: values, types: types };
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

    /* 数组下标访问：同时展示「逻辑数组」与「内存地址」两个维度 */
    function buildArrayExpr(code) {
        var declRe = /\b(int|char|float|double|long)\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}/;
        var decl = code.match(declRe);
        var type = decl ? decl[1] : 'int';
        var name, vals;
        if (decl) {
            name = decl[2];
            vals = decl[3].split(',').map(function (x) { return Number(x.trim()); })
                .filter(function (x) { return !isNaN(x); });
        } else {
            var first = code.match(/\b(\w+)\s*\[\s*(\d+)\s*\]/);
            name = first ? first[1] : 'a';
            vals = [7, 3, 12, 5, 9, 18, 21, 4]; // 未声明时用示例值演示地址换算
        }
        if (!vals.length) vals = [7, 3, 12, 5, 9];

        var sizeMap = { char: 1, int: 4, float: 4, double: 8, long: 4 };
        var size = sizeMap[type] || 4;
        var base = 0x1000;
        var escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var idxRe = new RegExp('\\b' + escaped + '\\s*\\[\\s*(\\d+)\\s*\\]', 'g');
        var oneRe = new RegExp('\\b' + escaped + '\\s*\\[\\s*\\d+\\s*\\]');
        var indices = [], m;
        while ((m = idxRe.exec(code)) !== null) {
            var ix = parseInt(m[1], 10);
            if (indices.indexOf(ix) < 0) indices.push(ix);
        }
        if (!indices.length) indices = [2, 3];
        indices.forEach(function (ix) {
            while (vals.length <= ix) vals.push(vals.length * 3 + 1);
        });

        var lines = code.split('\n');
        var declLine = 1, exprLine = 1, expr = name + '[' + indices[0] + ']';
        lines.forEach(function (l, i) {
            if (decl && l.indexOf(decl[0]) >= 0) declLine = i + 1;
            if (oneRe.test(l)) { exprLine = i + 1; expr = l.trim(); }
        });
        var opM = expr.match(/[+\-*/]/);
        var op = opM ? opM[0] : '+';
        var result = vals[indices[0]];
        for (var k = 1; k < indices.length; k++) {
            if (op === '-') result -= vals[indices[k]];
            else if (op === '*') result *= vals[indices[k]];
            else result += vals[indices[k]];
        }

        var steps = [];
        function push(line, desc, active, read, addr, resultVal, phase, note) {
            steps.push({ line: line, desc: desc, draw: {
                kind: 'array_expr', name: name, type: type, size: size, base: base,
                vals: vals.slice(), indices: indices.slice(), expr: expr,
                active: active, read: read.slice(), addr: addr,
                result: resultVal, phase: phase, note: note,
                declared: !!decl, op: op
            }});
        }

        var initDesc = decl
            ? '识别到数组 ' + name + '：它在内存里是一段连续空间，首元素 &' + name + '[0] 的地址作为基址 ' + hexAddr(base) + '。'
            : '未检测到数组初始化，这里用示例值演示：' + name + ' = [' + vals.join('、') + ']，基址 ' + hexAddr(base) + '。';
        push(declLine, initDesc, null, [], null, null, 'init',
            '&' + name + '[0] = ' + hexAddr(base) + '，每个 ' + type + ' 占 ' + size + ' 字节。');

        var read = [];
        indices.forEach(function (ix) {
            var addr = base + ix * size;
            push(exprLine, '解析 ' + name + '[' + ix + ']：下标不是内存位置，要先换算成地址。',
                ix, read.slice(), addr, null, 'addr',
                '&' + name + '[' + ix + '] = ' + hexAddr(base) + ' + ' + ix + '×' + size + ' = ' + hexAddr(addr));
            read.push(ix);
            push(exprLine, '按地址 ' + hexAddr(addr) + ' 取数据：' + name + '[' + ix + '] = ' + vals[ix] + '。',
                ix, read.slice(), addr, null, 'read',
                '地址 ' + hexAddr(addr) + ' 中的值是 ' + vals[ix] + '。');
        });

        var parts = indices.map(function (ix) { return name + '[' + ix + ']=' + vals[ix]; });
        push(exprLine, '表达式计算完成：' + parts.join('、') + '，结果 = ' + result + '。',
            null, indices.slice(), null, result, 'sum',
            parts.join(' ' + op + ' ') + ' = ' + result);

        return { heading: '数组下标访问：逻辑视图 ↔ 内存地址', steps: steps,
            legend: '左边是程序员看到的数组下标，右边是内存中的连续地址；&a[i] = 基址 + i × 元素字节数。' };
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

    /* 条件分支：if / if-else / switch，演示条件求值与走向 */
    function buildBranch(code) {
        var ev = extractVars(code);
        var vars = {};
        ev.names.forEach(function (n, i) { vars[n] = ev.values[i]; });
        var lines = code.split('\n');
        // 找第一行 if/switch 条件
        var cond = '', condLine = 1, isSwitch = false, swVar = '';
        for (var i = 0; i < lines.length; i++) {
            var im = lines[i].match(/\bif\s*\(([^)]*)\)/);
            var sm = lines[i].match(/\bswitch\s*\(([^)]*)\)/);
            if (im) { cond = im[1].trim(); condLine = i + 1; break; }
            if (sm) { cond = sm[1].trim(); swVar = cond; isSwitch = true; condLine = i + 1; break; }
        }
        if (!cond) cond = 'x >= 60';

        var truthy, condEval;
        if (isSwitch) {
            // switch：取第一个 case 常量，判断是否命中
            var cm = code.match(/\bcase\s+(-?\d+)\s*:/);
            var caseVal = cm ? parseInt(cm[1], 10) : 0;
            var swVal = vars[swVar];
            if (swVal == null) {
                var dm = code.match(new RegExp('\\b' + swVar + '\\s*=\\s*(-?\\d+)'));
                swVal = dm ? parseInt(dm[1], 10) : caseVal;
            }
            truthy = (swVal === caseVal);
            condEval = swVar + ' (' + swVal + ') ' + (truthy ? '==' : '!=') + ' case ' + caseVal;
        } else {
            var val = safeEval(cond, vars);
            if (val == null) {
                // 退化：尝试 a op b
                var rm = cond.match(/(\w+)\s*(>=|<=|==|!=|>|<)\s*(-?\d+)/);
                if (rm) {
                    var a = vars[rm[1]];
                    if (a == null) { var dm2 = code.match(new RegExp('\\b' + rm[1] + '\\s*=\\s*(-?\\d+)')); a = dm2 ? Number(dm2[1]) : 0; }
                    var b = Number(rm[3]);
                    val = ({ '>': a > b, '<': a < b, '>=': a >= b, '<=': a <= b, '==': a == b, '!=': a != b })[rm[2]];
                }
            }
            truthy = !!val;
            // 生成代入后的表达式串
            var subs = cond;
            Object.keys(vars).forEach(function (n) {
                subs = subs.replace(new RegExp('\\b' + n + '\\b', 'g'), String(vars[n]));
            });
            condEval = subs + ' → ' + (truthy ? '真' : '假');
        }

        // 提取 printf 文案作为分支结果
        var prints = [];
        var pm = code.match(/printf\s*\(\s*"([^"]*)"/g) || [];
        pm.forEach(function (p) { var q = p.match(/"([^"]*)"/); if (q) prints.push(q[1]); });
        var trueOut = prints[0] || '执行 if 分支语句';
        var falseOut = prints[1] || (isSwitch ? '执行 default 分支' : '执行 else 分支或跳过');

        var steps = [];
        function push(line, desc, phase, active) {
            steps.push({ line: line, desc: desc, draw: {
                kind: 'branch', vars: vars, names: ev.names.slice(), cond: cond,
                condEval: condEval, truthy: truthy, isSwitch: isSwitch,
                phase: phase, active: active, trueOut: trueOut, falseOut: falseOut,
                condLine: condLine
            }});
        }
        push(2, '初始化变量：' + (ev.names.length ? ev.names.map(function (n, i) { return n + ' = ' + ev.values[i]; }).join('，') : '无局部变量') + '。程序即将进行条件判断。', 'init', null);
        push(condLine, '计算条件 ' + (isSwitch ? swVar : cond) + '：' + condEval + '。条件' + (truthy ? '成立' : '不成立') + '。', 'eval', null);
        if (isSwitch) {
            push(condLine + 1, truthy ? '命中 case ' + prints[0] + '：执行该 case 后的语句「' + trueOut + '」，遇到 break 跳出 switch。'
                                     : '没有匹配的 case，进入 default：' + falseOut + '。', 'branch', truthy ? 'true' : 'false');
        } else {
            push(condLine + 1, truthy ? '条件为真 → 进入 if 分支：' + trueOut + '；else 分支被跳过。'
                                     : '条件为假 → 跳过 if 分支，进入 else：' + falseOut + '。', 'branch', truthy ? 'true' : 'false');
        }
        return { heading: '条件分支：程序如何“做选择”', steps: steps,
            legend: '菱形 = 判断条件；绿色路径 = 条件为真，粉色路径 = 条件为假，高亮的是本次实际执行的分支。' };
    }

    /* 循环结构：for / while，演示循环变量变化与每轮迭代 */
    function buildLoop(code) {
        var fh = code.match(/\bfor\s*\(\s*(?:(int|char|float|double)\s+)?(\w+)\s*=\s*(-?\d+)\s*;\s*([^;]+)\s*;\s*([^)]+)\)/);
        var name, init, cond, update, loopLine;
        var lines = code.split('\n');
        if (fh) {
            name = fh[2]; init = parseInt(fh[3], 10); cond = fh[4].trim(); update = fh[5].trim();
            loopLine = lines.findIndex(function (l) { return /for\s*\(/.test(l); }) + 1;
        } else {
            // while：从声明取初值，从 while 条件取判断，从 ++/+= 取步长
            var ev = extractVars(code);
            name = ev.names[0] || 'i'; init = ev.values[0] != null ? ev.values[0] : 0;
            var wh = code.match(/\bwhile\s*\(([^)]*)\)/);
            cond = wh ? wh[1].trim() : (name + ' < 5');
            update = name + '++';
            loopLine = lines.findIndex(function (l) { return /while\s*\(/.test(l); }) + 1;
        }
        if (!loopLine) loopLine = 1;

        // 模拟迭代（最多 8 轮，防止死循环）
        var vars = {}; vars[name] = init;
        var roundFrames = [], guard = 0, cur = init;
        while (guard < 8) {
            var val = safeEval(cond, vars);
            if (val == null) {
                var rm = cond.match(/(\w+)\s*(>=|<=|==|!=|>|<)\s*(-?\d+)/);
                if (rm) {
                    var b = Number(rm[3]);
                    val = ({ '>': cur > b, '<': cur < b, '>=': cur >= b, '<=': cur <= b, '==': cur == b, '!=': cur != b })[rm[2]];
                } else val = guard < 3;
            }
            if (!val) break;
            roundFrames.push({ before: cur, pass: true });
            // 推算步长
            var delta = 1;
            var inc = update.match(new RegExp('\\b' + name + '\\s*\\+=\\s*(\\d+)'));
            var dec = update.match(new RegExp('\\b' + name + '\\s*-=\\s*(\\d+)'));
            if (/\+\+/.test(update)) delta = 1;
            else if (/--/.test(update)) delta = -1;
            else if (inc) delta = parseInt(inc[1], 10);
            else if (dec) delta = -parseInt(dec[1], 10);
            cur += delta;
            vars[name] = cur;
            guard++;
        }
        var finalVal = cur;

        var steps = [];
        function push(line, desc, phase, round, hist, currentVal) {
            steps.push({ line: line, desc: desc, draw: {
                kind: 'loop', name: name, init: init, cond: cond, update: update,
                phase: phase, round: round, total: roundFrames.length,
                cur: currentVal, final: finalVal, hist: hist.slice(),
                max: Math.max(roundFrames.length, 1)
            }});
        }
        push(loopLine, '循环初始化：' + name + ' = ' + init + '，循环条件是 ' + cond + '，每次执行 ' + update + '。', 'init', 0, [], init);
        var hist = [];
        roundFrames.forEach(function (f, i) {
            hist.push(f.before);
            var nextVal = roundFrames[i + 1] ? roundFrames[i + 1].before : finalVal;
            push(loopLine, '第 ' + (i + 1) + ' 轮：' + name + ' = ' + f.before + '，条件 ' + cond + ' 成立 → 执行循环体' + (fh ? '' : '（累加等）') + '。', 'body', i + 1, hist, f.before);
            hist.push(nextVal);
            push(loopLine, '第 ' + (i + 1) + ' 轮结束：执行 ' + update + '，' + name + ' 变为 ' + nextVal + '。', 'update', i + 1, hist, nextVal);
        });
        push(loopLine, '循环结束：共执行 ' + roundFrames.length + ' 轮，' + name + ' = ' + finalVal + '，条件不再成立，跳出循环。', 'done', roundFrames.length, hist, finalVal);
        return { heading: '循环结构：重复执行与变量变化', steps: steps,
            legend: '菱形 = 循环条件；每轮先判断条件，成立则执行循环体并更新变量，直到条件不成立才退出。' };
    }

    /* 基础语法：变量声明、赋值与表达式求值（逐行模拟） */
    function buildBasic(code) {
        var lines = code.split('\n');
        var order = [], vars = {}, typeOf = {}, steps = [];
        var sizeMap = { char: 1, short: 2, int: 4, long: 4, float: 4, double: 8 };
        function subst(e) {
            var s = String(e);
            Object.keys(vars).sort(function (a, b) { return b.length - a.length; }).forEach(function (n) {
                s = s.replace(new RegExp('\\b' + n + '\\b', 'g'), String(vars[n]));
            });
            return s;
        }
        function calc(raw) {
            var after = subst(raw);
            var v = safeEval(after, {});
            if (v == null || !isFinite(v)) v = Number(after);
            return { after: after, value: isNaN(v) ? 0 : v };
        }
        function snapshot(line, desc, changed, exprInfo) {
            steps.push({ line: line, desc: desc, draw: {
                kind: 'basic', names: order.slice(),
                values: order.map(function (n) { return vars[n]; }),
                types: order.map(function (n) { return typeOf[n] || 'int'; }),
                changed: changed, exprInfo: exprInfo || null
            }});
        }
        lines.forEach(function (l, i) {
            var lineNo = i + 1;
            // 变量声明（含初始化表达式）
            var decl = l.match(/\b(int|char|float|double|long|short)\s+([^;]+);/);
            if (decl) {
                var type = decl[1], changedNames = [];
                decl[2].split(',').forEach(function (part) {
                    var mm = part.trim().match(/^(\w+)\s*=\s*(.+)$/);
                    if (!mm) return;
                    var nm = mm[1], r = calc(mm[2]);
                    if (order.indexOf(nm) < 0) order.push(nm);
                    vars[nm] = r.value; typeOf[nm] = type; changedNames.push(nm);
                });
                if (changedNames.length) {
                    snapshot(lineNo, '声明并初始化变量：' + changedNames.map(function (n) {
                        return n + ' = ' + vars[n] + '（' + typeOf[n] + '，占 ' + (sizeMap[typeOf[n]] || 4) + ' 字节）';
                    }).join('，') + '。变量就是一块有名字的内存空间，声明时确定类型和大小。', changedNames[changedNames.length - 1], null);
                }
                return;
            }
            // 纯赋值语句
            var am = l.match(/^\s*(\w+)\s*=\s*([^;]+);/);
            if (am && vars[am[1]] != null && !/^(printf|return|if|for|while|scanf)$/.test(am[1])) {
                var nm = am[1], raw = am[2].trim(), before = vars[nm];
                var r = calcExpr(raw, vars);
                vars[nm] = r.value;
                snapshot(lineNo, '执行 ' + nm + ' = ' + raw + '：代入变量得 ' + r.subs + ' = ' + r.value +
                    '，把结果写入 ' + nm + '（' + before + ' → ' + r.value + '）。', nm,
                    { name: nm, expr: raw, subs: r.subs, before: before, after: r.value });
            }
        });
        if (!steps.length) {
            snapshot(1, '这段代码没有可拆解的变量声明。试着写 int a = 5; int b = 3; int c = a + b; 看变量如何一步步变化。', null, null);
        }
        function calcExpr(raw, vs) {
            var subs = raw;
            Object.keys(vs).sort(function (a, b) { return b.length - a.length; }).forEach(function (n) {
                subs = subs.replace(new RegExp('\\b' + n + '\\b', 'g'), String(vs[n]));
            });
            var v = safeEval(subs, {});
            if (v == null || !isFinite(v)) v = Number(subs);
            if (isNaN(v)) v = 0;
            return { subs: subs, value: v };
        }
        return { heading: '基础语法：变量、类型与表达式求值', steps: steps,
            legend: '每个卡片是一个变量格子：显示变量名、类型、占用字节和当前值；赋值时高亮被修改的变量并展示表达式代入过程。' };
    }

    function build(code) {
        var kind = detect(code);
        if (kind === 'list') return buildList(code);
        if (kind === 'swap') return buildSwap(code);
        if (kind === 'recursion') return buildRecursion(code);
        if (kind === 'array_expr') return buildArrayExpr(code);
        if (kind === 'array') return buildArray(code);
        if (kind === 'branch') return buildBranch(code);
        if (kind === 'loop') return buildLoop(code);
        if (kind === 'basic') return buildBasic(code);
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

    function renderArrayExpr(d) {
        var n = d.vals.length;
        var H = Math.max(400, 300 + n * 30);
        var memH = Math.max(220, 78 + n * 32);
        var s = '<svg viewBox="0 0 900 ' + H + '" xmlns="http://www.w3.org/2000/svg">';
        s += '<defs>' + arrow('ah-expr-curr', C.curr) + arrow('ah-expr-read', C.ptr) + '</defs>';

        s += '<text x="24" y="30" font-size="15" fill="' + C.ink + '" font-weight="600">数组下标访问：两个维度对照</text>';
        s += '<text x="876" y="30" font-size="11" fill="' + C.sub + '" text-anchor="end">' + esc(d.expr) + '</text>';

        // 面板底色
        s += '<rect x="24" y="54" width="466" height="220" rx="14" fill="rgba(255,255,255,.025)" stroke="rgba(148,163,184,.16)"/>';
        s += '<rect x="510" y="54" width="366" height="' + memH + '" rx="14" fill="rgba(255,255,255,.025)" stroke="rgba(148,163,184,.16)"/>';
        s += '<text x="40" y="82" font-size="13" fill="' + C.ink + '" font-weight="600">① 你看到的数组（逻辑视图）</text>';
        s += '<text x="474" y="82" font-size="10.5" fill="' + C.dim + '" text-anchor="end">下标 i = 第 i 个格子</text>';
        s += '<text x="526" y="82" font-size="13" fill="' + C.ink + '" font-weight="600">② 内存里的样子（地址视图）</text>';
        s += '<text x="526" y="106" font-size="11" fill="' + C.sub + '">' + esc(d.type) + ' 占 ' + d.size + ' 字节 ｜ 基址 &' + esc(d.name) + '[0] = ' + hexAddr(d.base) + '</text>';

        // 逻辑视图格子位置
        var cw = Math.min(76, 430 / n), gap = 8;
        var total = n * cw + (n - 1) * gap;
        var sx = 42 + (430 - total) / 2;
        var ly = 128, lh = 72;
        function lx(i) { return sx + i * (cw + gap); }
        function lcx(i) { return lx(i) + cw / 2; }
        // 内存视图行位置
        var ry0 = 122, rh = 26, rgap = 6;
        function ry(i) { return ry0 + i * (rh + rgap); }

        // 连接线：把被访问的逻辑下标指向对应内存地址
        [].concat(d.read, d.active == null ? [] : [d.active]).forEach(function (i) {
            if (i == null || i < 0 || i >= n) return;
            var isActive = (d.active === i);
            var color = isActive ? C.curr : C.ptr;
            var mark = isActive ? 'url(#ah-expr-curr)' : 'url(#ah-expr-read)';
            var x1 = lcx(i), y1 = ly + lh;
            var x2 = 616, y2 = ry(i) + rh / 2;
            s += '<path d="M ' + x1 + ' ' + y1 + ' C ' + x1 + ' ' + (y1 + 42) + ' ' + (x2 - 54) + ' ' + y2 + ' ' + x2 + ' ' + y2 +
                 '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-dasharray="5 4" marker-end="' + mark + '" opacity="0.9"/>';
        });

        // 逻辑数组
        for (var i = 0; i < n; i++) {
            var active = (d.active === i), read = (d.read.indexOf(i) >= 0);
            var stroke = active ? C.curr : (read ? C.ptr : 'rgba(96,165,250,.5)');
            var fill = active ? 'rgba(248,113,113,.16)' : (read ? 'rgba(52,211,153,.14)' : C.node);
            s += '<text x="' + lcx(i) + '" y="' + (ly - 10) + '" font-size="11" fill="' + (active ? C.curr : C.sub) +
                 '" text-anchor="middle">i = ' + i + '</text>';
            s += '<rect x="' + lx(i) + '" y="' + ly + '" width="' + cw + '" height="' + lh + '" rx="10" fill="' + fill +
                 '" stroke="' + stroke + '" stroke-width="' + (active || read ? 2.6 : 1.5) + '"/>';
            s += '<text x="' + lcx(i) + '" y="' + (ly + 28) + '" font-size="11" fill="' + C.sub + '" text-anchor="middle">' + esc(d.name) + '[' + i + ']</text>';
            s += '<text x="' + lcx(i) + '" y="' + (ly + 56) + '" font-size="21" font-weight="700" fill="' + C.ink + '" text-anchor="middle">' + esc(d.vals[i]) + '</text>';
        }
        s += '<text x="40" y="248" font-size="11" fill="' + C.dim + '">连续存放：' + d.vals.map(function (v, i) { return i + '→' + v; }).join('  ') + '</text>';

        // 内存地址行
        for (var j = 0; j < n; j++) {
            var y = ry(j), act = (d.active === j), rd = (d.read.indexOf(j) >= 0);
            var mStroke = act ? C.curr : (rd ? C.ptr : 'rgba(148,163,184,.32)');
            var mFill = act ? 'rgba(248,113,113,.16)' : (rd ? 'rgba(52,211,153,.14)' : C.node);
            s += '<text x="526" y="' + (y + 18) + '" font-size="11.5" fill="' + (act || rd ? mStroke : C.sub) + '">' + hexAddr(d.base + j * d.size) + '</text>';
            s += '<rect x="620" y="' + y + '" width="94" height="' + rh + '" rx="6" fill="' + mFill + '" stroke="' + mStroke + '" stroke-width="' + (act || rd ? 2.2 : 1.3) + '"/>';
            s += '<text x="667" y="' + (y + 18) + '" font-size="13" fill="' + C.ink + '" text-anchor="middle">' + esc(d.vals[j]) + '</text>';
            s += '<text x="728" y="' + (y + 18) + '" font-size="10.5" fill="' + C.dim + '">+' + (j * d.size) + 'B</text>';
            s += '<text x="864" y="' + (y + 18) + '" font-size="10.5" fill="' + (act || rd ? mStroke : C.dim) + '" text-anchor="end">&' + esc(d.name) + '[' + j + ']</text>';
        }

        // 底部表达式与提示
        var yBar = H - 78;
        s += '<rect x="24" y="' + yBar + '" width="852" height="50" rx="12" fill="rgba(139,92,246,.10)" stroke="rgba(139,92,246,.30)"/>';
        var valueText = d.indices.map(function (ix) { return esc(d.name) + '[' + ix + ']=' + esc(d.vals[ix]); }).join('、');
        s += '<text x="42" y="' + (yBar + 31) + '" font-size="15" fill="' + C.ink + '">' + valueText +
             (d.result != null ? '  <tspan fill="#c4b5fd" font-weight="700">= ' + esc(d.result) + '</tspan>' : '') + '</text>';
        var phaseName = { init: '识别数组', addr: '换算地址', read: '读取内存', sum: '计算完成' }[d.phase] || d.phase;
        s += '<text x="858" y="' + (yBar + 31) + '" font-size="11.5" fill="#c4b5fd" text-anchor="end">' + phaseName + '</text>';
        s += '<text x="24" y="' + (H - 14) + '" font-size="11.5" fill="' + C.sub + '">' + esc(d.note) + '</text>';
        s += '</svg>';
        return s;
    }

    function renderBranch(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<defs>' + arrow('ah-br-y', C.back) + arrow('ah-br-n', C.curr) + '</defs>';
        s += '<text x="24" y="26" font-size="14" fill="' + C.ink + '" font-weight="600">' +
             (d.isSwitch ? 'switch 分支：匹配 case' : 'if / else 分支：条件决定走向') + '</text>';
        var truthy = d.truthy;
        // 条件节点（菱形）
        var cx = 450, cy = 92;
        s += '<polygon points="' + cx + ',' + (cy - 46) + ' ' + (cx + 190) + ',' + cy + ' ' + cx + ',' + (cy + 46) + ' ' + (cx - 190) + ',' + cy + '" fill="rgba(139,92,246,.14)" stroke="#a78bfa" stroke-width="2"/>';
        s += '<text x="' + cx + '" y="' + (cy - 4) + '" font-size="13" fill="' + C.ink + '" text-anchor="middle">' + esc(d.cond.length > 28 ? d.cond.slice(0, 27) + '…' : d.cond) + '</text>';
        s += '<text x="' + cx + '" y="' + (cy + 18) + '" font-size="12" fill="#c4b5fd" text-anchor="middle">' + esc(d.condEval) + '</text>';
        // 两条引线
        var activeYes = d.active === 'true', activeNo = d.active === 'false';
        s += '<text x="255" y="' + (cy - 6) + '" font-size="12" fill="' + (activeYes ? C.back : C.dim) + '" text-anchor="middle" font-weight="600">' + (d.isSwitch ? '命中' : '真') + '</text>';
        s += '<text x="645" y="' + (cy - 6) + '" font-size="12" fill="' + (activeNo ? C.curr : C.dim) + '" text-anchor="middle" font-weight="600">' + (d.isSwitch ? '否则' : '假') + '</text>';
        s += '<path d="M ' + (cx - 190) + ' ' + cy + ' H 210 V 178" fill="none" stroke="' + (activeYes ? C.back : C.dim) +
             '" stroke-width="' + (activeYes ? 2.6 : 1.5) + '" marker-end="url(#ah-br-y)"/>';
        s += '<path d="M ' + (cx + 190) + ' ' + cy + ' H 690 V 178" fill="none" stroke="' + (activeNo ? C.curr : C.dim) +
             '" stroke-width="' + (activeNo ? 2.6 : 1.5) + '" marker-end="url(#ah-br-n)"/>';
        // 左框：if 分支
        s += '<rect x="90" y="180" width="240" height="78" rx="12" fill="' + (activeYes ? 'rgba(74,222,128,.14)' : C.node) +
             '" stroke="' + (activeYes ? C.back : 'rgba(148,163,184,.35)') + '" stroke-width="' + (activeYes ? 2.6 : 1.6) + '"/>';
        s += '<text x="210" y="207" font-size="12" fill="' + (activeYes ? C.back : C.sub) + '" text-anchor="middle" font-weight="600">' + (d.isSwitch ? 'case 分支' : 'if 分支 { }') + '</text>';
        s += '<text x="210" y="236" font-size="13" fill="' + C.ink + '" text-anchor="middle">' + esc(d.trueOut.length > 18 ? d.trueOut.slice(0, 17) + '…' : d.trueOut) + '</text>';
        // 右框：else 分支
        s += '<rect x="570" y="180" width="240" height="78" rx="12" fill="' + (activeNo ? 'rgba(248,113,113,.14)' : C.node) +
             '" stroke="' + (activeNo ? C.curr : 'rgba(148,163,184,.35)') + '" stroke-width="' + (activeNo ? 2.6 : 1.6) + '"/>';
        s += '<text x="690" y="207" font-size="12" fill="' + (activeNo ? C.curr : C.sub) + '" text-anchor="middle" font-weight="600">' + (d.isSwitch ? 'default 分支' : 'else 分支 { }') + '</text>';
        s += '<text x="690" y="236" font-size="13" fill="' + C.ink + '" text-anchor="middle">' + esc(d.falseOut.length > 18 ? d.falseOut.slice(0, 17) + '…' : d.falseOut) + '</text>';
        // 当前走的结果标记
        if (d.active) {
            var bx = activeYes ? 210 : 690, bc = activeYes ? C.back : C.curr;
            s += '<text x="' + bx + '" y="278" font-size="11" fill="' + bc + '" text-anchor="middle" font-weight="600">▶ 本次执行这里</text>';
        }
        s += '</svg>';
        return s;
    }

    function renderLoop(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<defs>' + arrow('ah-lo-back', C.edge) + '</defs>';
        s += '<text x="24" y="26" font-size="14" fill="' + C.ink + '" font-weight="600">循环：判断 → 执行 → 更新 → 再判断</text>';
        s += '<text x="876" y="26" font-size="12" fill="' + C.ptr + '" text-anchor="end">' + esc(d.name) + ' = ' + esc(d.cur) + ' ｜ 共 ' + esc(d.total) + ' 轮</text>';
        // 循环条件菱形
        var cx = 200, cy = 110;
        s += '<polygon points="' + cx + ',' + (cy - 44) + ' ' + (cx + 130) + ',' + cy + ' ' + cx + ',' + (cy + 44) + ' ' + (cx - 130) + ',' + cy + '" fill="rgba(139,92,246,.14)" stroke="#a78bfa" stroke-width="2"/>';
        s += '<text x="' + cx + '" y="' + (cy + 4) + '" font-size="12" fill="' + C.ink + '" text-anchor="middle">' + esc(d.cond.length > 18 ? d.cond.slice(0, 17) + '…' : d.cond) + '</text>';
        // 循环体框
        s += '<path d="M ' + (cx + 130) + ' ' + cy + ' H 400" fill="none" stroke="' + (d.phase === 'body' ? C.back : C.dim) +
             '" stroke-width="' + (d.phase === 'body' ? 2.6 : 1.5) + '" marker-end="url(#ah-lo-back)"/>';
        s += '<text x="360" y="' + (cy - 8) + '" font-size="11" fill="' + (d.phase === 'body' ? C.back : C.dim) + '" text-anchor="middle">成立</text>';
        s += '<rect x="404" y="76" width="200" height="68" rx="12" fill="' + (d.phase === 'body' ? 'rgba(74,222,128,.14)' : C.node) +
             '" stroke="' + (d.phase === 'body' ? C.back : 'rgba(148,163,184,.35)') + '" stroke-width="' + (d.phase === 'body' ? 2.6 : 1.6) + '"/>';
        s += '<text x="504" y="103" font-size="12" fill="' + (d.phase === 'body' ? C.back : C.sub) + '" text-anchor="middle" font-weight="600">循环体 { }</text>';
        s += '<text x="504" y="128" font-size="12" fill="' + C.ink + '" text-anchor="middle">' + esc(d.name) + ' = ' + esc(d.cur == null ? '—' : d.cur) + '</text>';
        // 更新框
        s += '<rect x="664" y="76" width="190" height="68" rx="12" fill="' + (d.phase === 'update' ? 'rgba(34,211,238,.14)' : C.node) +
             '" stroke="' + (d.phase === 'update' ? '#22d3ee' : 'rgba(148,163,184,.35)') + '" stroke-width="' + (d.phase === 'update' ? 2.6 : 1.6) + '"/>';
        s += '<text x="759" y="103" font-size="12" fill="' + (d.phase === 'update' ? '#67e8f9' : C.sub) + '" text-anchor="middle" font-weight="600">更新变量</text>';
        s += '<text x="759" y="128" font-size="12" fill="' + C.ink + '" text-anchor="middle">' + esc(d.update) + '</text>';
        s += '<path d="M 604 110 H 658" fill="none" stroke="' + C.dim + '" stroke-width="1.5" marker-end="url(#ah-lo-back)"/>';
        // 回边
        s += '<path d="M 759 144 V 208 H 200 V 156" fill="none" stroke="' + C.edge + '" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#ah-lo-back)"/>';
        s += '<text x="480" y="202" font-size="11" fill="' + C.edge + '" text-anchor="middle">回到条件判断（下一轮）</text>';
        // 直方图：每轮循环变量的值
        var hist = d.hist.filter(function (v, i, arr) { return i === 0 || v !== arr[i - 1]; });
        s += '<text x="24" y="248" font-size="11.5" fill="' + C.sub + '">' + esc(d.name) + ' 每轮取值：</text>';
        var cells = hist.slice(0, 10);
        cells.forEach(function (v, i) {
            var x = 150 + i * 62;
            s += '<rect x="' + x + '" y="232" width="52" height="30" rx="8" fill="rgba(30,41,59,.8)" stroke="rgba(96,165,250,.5)" stroke-width="1.4"/>';
            s += '<text x="' + (x + 26) + '" y="252" font-size="14" fill="' + C.ink + '" font-weight="600" text-anchor="middle">' + esc(v) + '</text>';
        });
        if (d.phase === 'done') s += '<text x="876" y="252" font-size="11.5" fill="' + C.curr + '" text-anchor="end">条件不成立 → 退出，' + esc(d.name) + ' = ' + esc(d.final) + '</text>';
        s += '</svg>';
        return s;
    }

    function renderBasic(d) {
        var s = '<svg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg">';
        s += '<text x="24" y="26" font-size="14" fill="' + C.ink + '" font-weight="600">变量格子：类型 · 字节 · 当前值</text>';
        var n = d.names.length;
        if (!n) { s += '<text x="450" y="160" font-size="14" fill="' + C.sub + '" text-anchor="middle">没有可展示的变量</text></svg>'; return s; }
        var bw = Math.min(168, 720 / n), gap = 20;
        var total = n * bw + (n - 1) * gap, sx = (900 - total) / 2;
        var sizeMap = { char: 1, short: 2, int: 4, long: 4, float: 4, double: 8 };
        d.names.forEach(function (nm, i) {
            var x = sx + i * (bw + gap), hi = (d.changed === nm);
            var type = d.types[i] || 'int', bytes = sizeMap[type] || 4;
            s += '<rect x="' + x + '" y="70" width="' + bw + '" height="120" rx="14" fill="' + (hi ? 'rgba(139,92,246,.16)' : C.node) +
                 '" stroke="' + (hi ? '#a78bfa' : 'rgba(96,165,250,.5)') + '" stroke-width="' + (hi ? 2.8 : 1.6) + '"/>';
            s += '<text x="' + (x + bw / 2) + '" y="96" font-size="13" fill="' + C.sub + '" text-anchor="middle">' + esc(nm) + '</text>';
            s += '<text x="' + (x + bw / 2) + '" y="120" font-size="11" fill="#67e8f9" text-anchor="middle">' + esc(type) + ' · ' + bytes + ' 字节</text>';
            s += '<text x="' + (x + bw / 2) + '" y="160" font-size="28" font-weight="700" fill="' + (hi ? '#c4b5fd' : C.ink) + '" text-anchor="middle">' + esc(d.values[i]) + '</text>';
            if (hi) s += '<text x="' + (x + bw / 2) + '" y="250" font-size="11" fill="#a78bfa" text-anchor="middle">↑ 本次修改</text>';
        });
        // 表达式求值条
        if (d.exprInfo) {
            var e = d.exprInfo;
            s += '<rect x="24" y="258" width="852" height="34" rx="10" fill="rgba(139,92,246,.10)" stroke="rgba(139,92,246,.3)"/>';
            s += '<text x="40" y="280" font-size="12.5" fill="' + C.ink + '">' + esc(e.name) + ' = ' + esc(e.expr) + ' → 代入 ' + esc(e.subs) +
                 ' = <tspan fill="#c4b5fd" font-weight="700">' + esc(e.after) + '</tspan></text>';
        }
        s += '</svg>';
        return s;
    }

    function renderDraw(d) {
        if (!d) return '';
        if (d.kind === 'list') return renderList(d);
        if (d.kind === 'vars') return renderVars(d);
        if (d.kind === 'stack') return renderStack(d);
        if (d.kind === 'array') return renderArray(d);
        if (d.kind === 'array_expr') return renderArrayExpr(d);
        if (d.kind === 'branch') return renderBranch(d);
        if (d.kind === 'loop') return renderLoop(d);
        if (d.kind === 'basic') return renderBasic(d);
        return '';
    }

    /* ---------- 代码规范化：只整理书写格式，不改变代码含义 ----------
       保护字符串字面量与注释，仅对代码部分做：
       全角转半角 / 合并被空格拆开的运算符 / 规范空格 / 拆开挤在一行的语句 /
       保守补全块内缺失分号 / 统一 4 空格缩进 / 清理多余空行
       绝不修改变量名、数值、运算符含义、语句顺序与控制流。 */
    function maskLiterals(line) {
        var out = '', tokens = [], i = 0, n = line.length;
        while (i < n) {
            var ch = line[i];
            if (ch === '/' && line[i + 1] === '/') {
                tokens.push(line.slice(i)); out += '\x01' + (tokens.length - 1) + '\x01'; break;
            }
            if (ch === '/' && line[i + 1] === '*') {
                var end = line.indexOf('*/', i + 2);
                if (end < 0) { tokens.push(line.slice(i)); out += '\x01' + (tokens.length - 1) + '\x01'; break; }
                tokens.push(line.slice(i, end + 2)); out += '\x01' + (tokens.length - 1) + '\x01'; i = end + 2; continue;
            }
            if (ch === '"' || ch === "'") {
                var q = ch, j = i + 1;
                while (j < n) {
                    if (line[j] === '\\') { j += 2; continue; }
                    if (line[j] === q) { j++; break; }
                    j++;
                }
                tokens.push(line.slice(i, j)); out += '\x01' + (tokens.length - 1) + '\x01'; i = j; continue;
            }
            out += ch; i++;
        }
        return { text: out, tokens: tokens };
    }

    function restoreLiterals(text, tokens) {
        return text.replace(/\x01(\d+)\x01/g, function (_, k) { return tokens[Number(k)] || ''; });
    }

    function normalizeCode(raw) {
        var changes = [], state = { full: false, op: false, split: false, semi: 0, indent: false, blank: false };
        var src = String(raw == null ? '' : raw);
        if (/\r/.test(src)) src = src.replace(/\r\n?/g, '\n');
        if (!src.trim()) return { code: src, changes: changes };

        // 第一步：逐行规范化代码部分
        var step1 = src.split('\n').map(function (line) {
            var m = maskLiterals(line);
            var t = m.text, before = t;

            // 全角字母数字/标点 -> 半角，中文弯引号与顿号 -> 英文
            t = t.replace(/[\uFF01-\uFF5E]/g, function (c) {
                return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
            }).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/、/g, ',');
            if (t !== before) state.full = true;

            // 合并被空格拆开的复合运算符（只保守处理，不插入多余空格）
            t = t.replace(/\s*=\s*=\s*/g, ' == ')
                 .replace(/\s*!\s*=\s*/g, ' != ')
                 .replace(/\s*>\s*=\s*/g, ' >= ')
                 .replace(/\s*<\s*=\s*/g, ' <= ')
                 .replace(/\s*\+\s*=\s*/g, ' += ')
                 .replace(/\s*-\s*=\s*/g, ' -= ')
                 .replace(/\s*\*\s*=\s*/g, ' *= ')
                 .replace(/\s*\/\s*=\s*/g, ' /= ')
                 .replace(/\s*%\s*=\s*/g, ' %= ')
                 .replace(/\s*&\s*&\s*/g, ' && ')
                 .replace(/\s*\|\s*\|\s*/g, ' || ')
                 .replace(/\s*-\s*>\s*/g, '->')
                 .replace(/([A-Za-z0-9_)\]])\s*\+\s*\+/g, '$1++')
                 .replace(/([A-Za-z0-9_)\]])\s*-\s*-/g, '$1--')
                 .replace(/\b(\w+)\s*\[\s*(\w+)\s*\]/g, '$1[$2]');

            before = t;
            // 规范空格：先收括号内侧，再补关键字后的空格；逗号/分号后留一个空格
            t = t.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
                 .replace(/\s*,\s*/g, ', ')
                 .replace(/\s*;/g, '; ')
                 .replace(/\b(if|for|while|switch)\s*\(/g, '$1 (')
                 .replace(/(^|[^=!<>+\-*/%])\s*=\s*(?!=)/g, '$1 = ')
                 .replace(/\s*\{\s*/g, ' {')
                 .replace(/\s+\}/g, '}')
                 .replace(/\}\s*;/g, '};')
                 .replace(/[ \t]{2,}/g, ' ')
                 .replace(/[ \t]+$/, '');
            if (t !== before) state.op = true;
            return restoreLiterals(t, m.tokens);
        });

        // 第二步：把挤在一行的多条语句拆开（for 头部内的分号保留）
        var step2 = [];
        step1.forEach(function (line) {
            var m = maskLiterals(line);
            var t = m.text, forHeaders = [];
            var guarded = t.replace(/\bfor\s*\([^)]*\)/g, function (mm) {
                forHeaders.push(mm);
                return '\x02' + (forHeaders.length - 1) + '\x02';
            });
            var restoreFor = function (s) {
                return s.replace(/\x02(\d+)\x02/g, function (_, k) { return forHeaders[Number(k)] || ''; });
            };
            var parts = guarded.split(';');
            var nonEmpty = parts.filter(function (seg) { return seg.trim(); });
            if (nonEmpty.length > 1) state.split = true;
            parts.forEach(function (seg, pi) {
                var s = seg.trim();
                if (!s) return;
                s = restoreFor(s);
                if (pi < parts.length - 1) s += ';';
                step2.push(restoreLiterals(s, m.tokens));
            });
        });

        // 第三步：拆分紧跟在 { 后或 } 前的代码（数组初始化器的花括号不拆）
        var step3 = [], initDepth = 0;
        step2.forEach(function (line) {
            var m = maskLiterals(line);
            var t = m.text;
            var open = (t.match(/\{/g) || []).length;
            var close = (t.match(/\}/g) || []).length;
            if (initDepth > 0 || /=\s*\{/.test(t)) {
                initDepth = Math.max(0, initDepth + open - close);
                step3.push(restoreLiterals(t, m.tokens));
                return;
            }
            if (/\{[^\s}]/.test(t) || /[^\s{]\}/.test(t)) {
                state.split = true;
                t.replace(/\{/g, '{\n').replace(/\}/g, '\n}').split('\n').forEach(function (piece) {
                    var p = piece.trim();
                    if (p) step3.push(restoreLiterals(p, m.tokens));
                });
            } else {
                step3.push(restoreLiterals(t, m.tokens));
            }
        });

        // 第四步：保守补全块内缺失的分号 + 统一缩进
        var depth = 0, initDepth4 = 0, step4 = [];
        step3.forEach(function (line, idx) {
            var trimmed = line.trim();
            if (!trimmed) { step4.push(''); return; }
            var m = maskLiterals(trimmed);
            var t = m.text.trim();
            if (!t) { step4.push(''); return; }
            var origIndent = line.match(/^ */)[0].length;
            var open = (t.match(/\{/g) || []).length;
            var close = (t.match(/\}/g) || []).length;
            var prevInitDepth = initDepth4;
            var isInitLine = initDepth4 > 0 || /=\s*\{/.test(t);
            if (isInitLine) initDepth4 = Math.max(0, initDepth4 + open - close);
            var nextCode = '';
            for (var k = idx + 1; k < step3.length; k++) {
                if (step3[k].trim()) { nextCode = step3[k].trim(); break; }
            }
            var isControl = /^(if|else|for|while|do|switch|case|default)\b/.test(t) || /^(#|struct\b|union\b|enum\b)/.test(t);
            var isFuncHead = /^(?:int|void|char|float|double|long|short|struct\s+\w+|unsigned|static)\b[^;]*\)\s*\{?\s*$/.test(t);
            if (!isInitLine && depth > 0 && !isControl && !isFuncHead && t.indexOf(';') < 0 &&
                t.indexOf('{') < 0 && t.indexOf('}') < 0) {
                var last = t.charAt(t.length - 1);
                if ((/[\w)\]]/.test(last) || last === '\x01') && !/^\{/.test(nextCode)) {
                    t += ';'; state.semi++;
                }
            } else if (isInitLine && prevInitDepth > 0 && initDepth4 === 0 && depth > 0 &&
                       t.indexOf(';') < 0 && /\}\s*$/.test(t) && !/^\{/.test(nextCode)) {
                t = t.replace(/\}\s*$/, '};'); state.semi++;
            }
            var indent = Math.max(0, depth - (/^\}/.test(t) && !isInitLine ? 1 : 0));
            depth = Math.max(0, depth + open - close);
            if (origIndent !== indent * 4) state.indent = true;
            step4.push(new Array(indent + 1).join('    ') + restoreLiterals(t, m.tokens));
        });

        // 第五步：压缩连续空行与首尾空行
        var step5 = [], blankRun = 0;
        step4.forEach(function (l) {
            if (!l.trim()) {
                blankRun++;
                if (blankRun > 1) state.blank = true;
                if (blankRun <= 1) step5.push('');
            } else { blankRun = 0; step5.push(l); }
        });
        var out = step5.join('\n').replace(/^\n+/, '').replace(/\n+$/, '');
        if (out === src) return { code: src, changes: [] };

        if (state.full) changes.push('全角标点转半角');
        if (state.op) changes.push('规范运算符与关键字空格');
        if (state.split) changes.push('拆开挤在一行的语句');
        if (state.semi) changes.push('补全 ' + state.semi + ' 处缺失分号');
        if (state.indent) changes.push('统一缩进');
        if (state.blank) changes.push('清理多余空行');
        return { code: out, changes: changes };
    }

    /* ---------- 页面控制 ---------- */
    var codeInput = document.getElementById('codeInput');
    var examples = document.getElementById('examples');
    var genBtn = document.getElementById('genBtn');
    var optimizeBtn = document.getElementById('optimizeBtn');
    var optimizeBar = document.getElementById('optimizeBar');
    var clearBtn = document.getElementById('clearBtn');
    var vizSub = document.getElementById('vizSub');
    var vizHeading = document.getElementById('vizHeading');
    var vizBody = document.getElementById('vizBody');
    var detectHint = document.getElementById('detectHint');
    var codeLines = document.getElementById('codeLines');
    var current = null, idx = 0, timer = null, lastBeforeOptimize = null;

    var subExamples = document.getElementById('subExamples');
    var activeGroup = 0, activeItem = 0;

    function renderGroups() {
        examples.innerHTML = '';
        EXAMPLE_GROUPS.forEach(function (g, gi) {
            var b = document.createElement('button');
            b.className = 'ex-btn' + (gi === activeGroup ? ' active' : '');
            b.textContent = g.label;
            b.title = '查看「' + g.label + '」的 3 个示例';
            b.onclick = function () { selectExample(gi, 0); };
            examples.appendChild(b);
        });
    }

    function renderSubExamples() {
        subExamples.innerHTML = '';
        var g = EXAMPLE_GROUPS[activeGroup];
        g.items.forEach(function (it, ii) {
            var b = document.createElement('button');
            b.className = 'sub-ex-btn' + (ii === activeItem ? ' active' : '');
            b.textContent = (ii + 1) + '. ' + it.title;
            b.title = it.title;
            b.onclick = function () { selectExample(activeGroup, ii); };
            subExamples.appendChild(b);
        });
    }

    function hideOptimizeBar() {
        optimizeBar.style.display = 'none';
        optimizeBar.innerHTML = '';
        lastBeforeOptimize = null;
    }

    function selectExample(gi, ii) {
        activeGroup = gi;
        activeItem = ii;
        codeInput.value = EXAMPLE_GROUPS[gi].items[ii].code;
        hideOptimizeBar();
        renderGroups();
        renderSubExamples();
        updateLines();
        genBtn.click();
    }

    function clearActive() {
        Array.prototype.forEach.call(examples.children, function (x) { x.classList.remove('active'); });
        Array.prototype.forEach.call(subExamples.children, function (x) { x.classList.remove('active'); });
    }

    function updateLines() {
        var n = codeInput.value.split('\n').filter(function (l) { return l.trim(); }).length;
        codeLines.textContent = n + ' 行';
    }
    codeInput.addEventListener('input', function () {
        updateLines();
        clearActive();
        hideOptimizeBar();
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
        } else if (step.draw && step.draw.kind === 'array_expr') {
            var d = step.draw, chips = ['<span class="var-chip"><b>' + esc(d.name) + '</b> = [' + d.vals.map(esc).join(', ') + ']</span>'];
            if (d.active != null && d.addr != null) {
                chips.push('<span class="var-chip">&' + esc(d.name) + '[' + d.active + '] = <b>' + hexAddr(d.addr) + '</b></span>');
                chips.push('<span class="var-chip">' + esc(d.name) + '[' + d.active + '] = <b>' + esc(d.vals[d.active]) + '</b></span>');
            }
            if (d.result != null) chips.push('<span class="var-chip">结果 = <b>' + esc(d.result) + '</b></span>');
            vb.innerHTML = chips.join('');
        } else if (step.draw && step.draw.kind === 'loop') {
            var d = step.draw;
            var chips = ['<span class="var-chip">' + esc(d.name) + ' = <b>' + esc(d.cur) + '</b></span>',
                         '<span class="var-chip">条件 <b>' + esc(d.cond) + '</b></span>'];
            if (d.hist && d.hist.length) chips.push('<span class="var-chip">取值 <b>' + d.hist.filter(function (v, i, a) { return i === 0 || v !== a[i - 1]; }).join(' → ') + '</b></span>');
            vb.innerHTML = chips.join('');
        } else if (step.draw && step.draw.kind === 'branch') {
            var d = step.draw;
            var bchips = ['<span class="var-chip">条件 <b>' + esc(d.cond) + '</b></span>',
                          '<span class="var-chip">结果 <b style="color:' + (d.truthy ? '#4ade80' : '#f87171') + '">' + (d.truthy ? '真' : '假') + '</b></span>'];
            if (d.names && d.names.length) bchips.push('<span class="var-chip">' + d.names.map(function (n, i) { return esc(n) + '=' + esc(step.draw.vars[n]); }).join('，') + '</span>');
            vb.innerHTML = bchips.join('');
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
        var nameMap = { list: '链表逆置', swap: '指针交换', recursion: '递归', array_expr: '数组下标与内存地址', array: '数组遍历', branch: '条件分支', loop: '循环结构', basic: '基础语法', generic: '逐行解析' };
        var kind = detect(code);
        detectHint.innerHTML = '✅ 已识别为 <b>' + nameMap[kind] + '</b> 模式，共生成 <b>' + current.steps.length + '</b> 个步骤。点击「下一步」逐帧观察，也可用 ← → 方向键翻页。' +
            (kind === 'generic' ? '<br>💡 若这不是你想要的图示，可先点「优化代码」整理标点、分号与缩进后再试。' : '');
    };

    optimizeBtn.onclick = function () {
        var original = codeInput.value;
        if (!original.trim()) {
            detectHint.innerHTML = '⚠️ 请先输入代码，再点「优化代码」。';
            return;
        }
        var res = normalizeCode(original);
        lastBeforeOptimize = original;
        codeInput.value = res.code;
        updateLines();
        clearActive();
        optimizeBar.style.display = 'flex';
        if (!res.changes.length) {
            optimizeBar.innerHTML = '<span>✨ 代码格式已规范，无需调整，<b>代码含义未作任何改动</b></span>';
        } else {
            optimizeBar.innerHTML = '<span>✅ 已优化 ' + res.changes.length + ' 项：' + esc(res.changes.join('、')) +
                '；<b>只调整书写格式，未改变代码含义</b></span>' +
                '<button class="undo-btn" id="undoBtn">↩ 撤销</button>';
            document.getElementById('undoBtn').onclick = function () {
                if (lastBeforeOptimize == null) return;
                codeInput.value = lastBeforeOptimize;
                hideOptimizeBar();
                updateLines();
                detectHint.innerHTML = '↩ 已恢复优化前的代码，可继续编辑或重新生成解析。';
            };
        }
        genBtn.click();
    };

    clearBtn.onclick = function () {
        stopAuto();
        current = null; idx = 0;
        codeInput.value = '';
        hideOptimizeBar();
        updateLines();
        clearActive();
        vizHeading.textContent = '—';
        vizSub.textContent = '等待生成';
        vizBody.innerHTML = '<div class="empty-viz"><div class="big">🧭</div>输入代码并点击「生成解析」，<br>这里会逐步演示代码执行过程</div>';
        detectHint.innerHTML = '💡 手动输入时若用了全角标点、漏分号或格式较乱，可先点「优化代码」整理格式（只改书写、不改含义），再生成解析。';
    };

    document.addEventListener('keydown', function (e) {
        if (!current) return;
        if (e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') go(idx + 1);
        if (e.key === 'ArrowLeft') go(idx - 1);
    });

    renderGroups();
    selectExample(0, 0);
})();
