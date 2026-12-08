/* C 语言专项练习 · 题库数据
 * 每个知识点 3 题：choice（选择）/ fill（填空）/ code（编程）
 * code 行用数组保存，渲染时 join('\n')，避免 HTML 里的转义问题。
 */
(function () {
  'use strict';

  // C 源码中需要出现 \n / \0 时统一用这两个常量拼接，避免转义混乱
  var NL = '\\n';
  var ZERO = '\\0';

  var DATA = [
    /* ================= 基础（入门） ================= */
    {
      id: 'env', group: 'basic', no: '01', title: '开发环境：编译器、编译运行流程',
      desc: '从 .c 源文件到可执行文件：预处理、编译、汇编、链接四步，以及 gcc 常用命令。',
      tags: ['gcc', '编译流程', '可执行文件'],
      questions: [
        {
          type: 'choice', stem: 'C 源文件变成可执行文件，正确的处理顺序是？',
          options: ['A. 编译 → 预处理 → 汇编 → 链接', 'B. 预处理 → 编译 → 汇编 → 链接', 'C. 汇编 → 编译 → 预处理 → 链接', 'D. 链接 → 编译 → 汇编 → 预处理'],
          answer: 'B',
          explanation: 'gcc 的完整流程是：预处理（展开 #include/#define）→ 编译（生成汇编）→ 汇编（生成目标文件 .o）→ 链接（与库合并成可执行文件）。',
          hints: ['#include 是在哪一步被展开的？']
        },
        {
          type: 'fill', stem: '命令 gcc main.c -o main 中，-o 的作用是？',
          answer: '指定输出文件名',
          accept: ['指定输出文件名', '输出文件名', '重命名输出文件', '指定生成的可执行文件名'],
          explanation: '-o 用来指定输出文件名。不加 -o 时 gcc 默认生成 a.out（Windows 常见为 a.exe）。',
          hints: ['想一想不加 -o 时生成的文件叫什么。']
        },
        {
          type: 'code', stem: '写出一个完整 C 程序，在屏幕上输出 Hello, C!（只写核心代码即可）。',
          answer: '使用 #include <stdio.h>，在 main 中调用 printf("Hello, C!")，最后 return 0;',
          refCode: [
            '#include <stdio.h>',
            'int main(void) {',
            '    printf("Hello, C!' + NL + '");',
            '    return 0;',
            '}'
          ],
          explanation: 'printf 声明在 stdio.h 中，必须包含头文件；main 返回 int，正常结束返回 0 表示成功。',
          hints: ['printf 在哪个头文件里声明？']
        }
      ]
    },
    {
      id: 'syntax', group: 'basic', no: '02', title: '基本语法：变量、常量、数据类型、运算符',
      desc: '标识符规则、整型浮点型字符型、const 常量、算术与复合赋值运算符。',
      tags: ['变量', '数据类型', '运算符'],
      questions: [
        {
          type: 'choice', stem: '执行 int x = 5; x += 3; x *= 2; 之后，x 的值是？',
          options: ['A. 8', 'B. 11', 'C. 16', 'D. 13'],
          answer: 'C',
          explanation: 'x += 3 等价于 x = x + 3 → 8；x *= 2 等价于 x = x * 2 → 16。复合赋值运算符优先级很低，右侧整体先算。',
          hints: ['+= 和 *= 分别等价于什么？']
        },
        {
          type: 'choice', stem: '下面哪个是合法的 C 标识符？',
          options: ['A. 2var', 'B. int', 'C. _count', 'D. a-b'],
          answer: 'C',
          explanation: '标识符只能由字母、数字、下划线组成且不能以数字开头，同时不能是关键字。2var 以数字开头，int 是关键字，a-b 含减号。',
          hints: ['关键字能不能当变量名？']
        },
        {
          type: 'fill', stem: '在常见的 32/64 位系统上，sizeof(int) 通常是几个字节？',
          answer: '4',
          explanation: 'C 标准只规定 int 至少 2 字节，主流平台（GCC/MSVC）上 int 为 4 字节。long 在 Windows 是 4 字节，在 Linux 64 位是 8 字节。',
          hints: '写数字即可。'
        }
      ]
    },
    {
      id: 'io', group: 'basic', no: '03', title: '输入输出：printf、scanf',
      desc: '格式控制符、scanf 取地址、常见输入输出陷阱。',
      tags: ['printf', 'scanf', '格式控制'],
      questions: [
        {
          type: 'choice', stem: 'int n; scanf("%d", n); 的问题在于？',
          options: ['A. %d 写成 %i 才对', 'B. 缺少 &，scanf 需要变量地址', 'C. 缺少分号', 'D. 没有任何问题'],
          answer: 'B',
          explanation: 'scanf 要把读入的值写进变量，必须传地址 &n。直接传 n 会把 n 的随机初值当作地址写入，常常导致段错误。数组名本身是地址，不需要 &。',
          hints: ['scanf 要把数据写到哪里？']
        },
        {
          type: 'fill', stem: '让 printf 输出保留两位小数的浮点数，格式控制符应写成 __（如 %.2f）。',
          answer: '%.2f',
          explanation: '%.2f 表示按浮点数输出并保留两位小数；%f 默认保留六位。',
          hints: ['点号后面跟数字表示精度。']
        },
        {
          type: 'code', stem: '读入两个整数，输出它们的和。',
          answer: '定义两个 int 变量，scanf("%d %d", &a, &b)，再 printf("%d", a + b);',
          refCode: [
            '#include <stdio.h>',
            'int main(void) {',
            '    int a, b;',
            '    scanf("%d %d", &a, &b);',
            '    printf("%d' + NL + '", a + b);',
            '    return 0;',
            '}'
          ],
          explanation: 'scanf 中两个 %d 之间的空格会跳过任意空白字符，所以输入用空格或换行分隔都可以。',
          hints: ['别忘了 scanf 里的 &。']
        }
      ]
    },
    {
      id: 'control', group: 'basic', no: '04', title: '流程控制：if、switch、for、while、do-while',
      desc: '分支判断、switch 贯穿、循环三要素与循环边界。',
      tags: ['if', 'switch', 'for', 'while'],
      questions: [
        {
          type: 'choice', stem: 'for (int i = 0; i < 3; i++) 的循环体执行几次？',
          options: ['A. 2 次', 'B. 3 次', 'C. 4 次', 'D. 无限次'],
          answer: 'B',
          explanation: 'i 依次取 0、1、2，条件 i < 3 成立三次；当 i 变成 3 时条件为假，循环结束。',
          hints: ['把 i 的取值一个个列出来。']
        },
        {
          type: 'choice', stem: 'switch 语句的一个 case 分支执行完后没有写 break，会发生什么？',
          options: ['A. 自动跳出 switch', 'B. 编译报错', 'C. 继续贯穿执行后面的 case', 'D. 重新判断一次条件'],
          answer: 'C',
          explanation: 'C 的 switch 具有贯穿（fall-through）特性：没有 break 会继续执行后续 case 的语句，直到遇到 break 或 switch 结束。',
          hints: ['break 的作用是什么？']
        },
        {
          type: 'fill', stem: 'do { ... } while (cond); 的循环体至少执行几次？',
          answer: '1',
          explanation: 'do-while 先执行循环体再判断条件，因此至少执行一次；while 和 for 则可能一次都不执行。',
          hints: ['判断条件在循环体之前还是之后？']
        }
      ]
    },
    {
      id: 'array', group: 'basic', no: '05', title: '数组：一维、二维数组',
      desc: '数组下标从 0 开始、数组初始化、二维数组按行存放、数组名退化为指针。',
      tags: ['一维数组', '二维数组', '下标'],
      questions: [
        {
          type: 'choice', stem: 'int a[5]; 中合法的下标范围是？',
          options: ['A. 1 ~ 5', 'B. 0 ~ 4', 'C. 0 ~ 5', 'D. 1 ~ 4'],
          answer: 'B',
          explanation: 'C 数组下标从 0 开始，长度为 5 时下标是 0~4。访问 a[5] 属于越界，是未定义行为。',
          hints: ['第一个元素的下标是多少？']
        },
        {
          type: 'fill', stem: 'int a[2][3]; 一共可以存放几个 int 元素？',
          answer: '6',
          explanation: '二维数组元素个数 = 行数 × 列数 = 2 × 3 = 6，在内存中按行连续存放。',
          hints: ['2 行 3 列。']
        },
        {
          type: 'code', stem: '读入 5 个整数存入数组，输出其中的最大值。',
          answer: '把第一个元素作为 max 初值，循环读入剩余 4 个并与 max 比较，最后输出 max。',
          refCode: [
            '#include <stdio.h>',
            'int main(void) {',
            '    int a[5], max, i;',
            '    for (i = 0; i < 5; i++) scanf("%d", &a[i]);',
            '    max = a[0];',
            '    for (i = 1; i < 5; i++) if (a[i] > max) max = a[i];',
            '    printf("%d' + NL + '", max);',
            '    return 0;',
            '}'
          ],
          explanation: 'max 初始化成 a[0] 而不是 0，否则输入全为负数时会得到错误结果。',
          hints: ['如果五个数全是负数，max 初值设为 0 还对吗？']
        }
      ]
    },
    {
      id: 'string', group: 'basic', no: '06', title: '字符串基础',
      desc: '字符串以 \\0 结尾、字符数组与指针的区别、sizeof 与 strlen 的差异。',
      tags: ['\\0', 'strlen', '字符数组'],
      questions: [
        {
          type: 'choice', stem: 'char s[] = "abc"; 之后 sizeof(s) 的结果是？',
          options: ['A. 3', 'B. 4', 'C. 5', 'D. 不确定'],
          answer: 'B',
          explanation: '编译器会在字符串字面量末尾自动补一个字符串结束符 \\0，因此数组长度是 4；strlen(s) 才是 3。',
          hints: ['字符串末尾编译器会自动加什么？']
        },
        {
          type: 'fill', stem: 'C 语言中标记字符串结束的字符，写作 __（两个字符：反斜杠和数字 0）。',
          answer: ZERO,
          explanation: '字符串结束符是 ASCII 码为 0 的空字符 \\0。%s、strlen 都靠它判断字符串到哪里结束。',
          hints: ['ASCII 码为 0 的字符。']
        },
        {
          type: 'code', stem: '不使用 strlen，编写一个函数 mystrlen 计算字符串长度。',
          answer: '用指针或下标从首字符开始遍历，遇到 \\0 停止，返回计数。',
          refCode: [
            '#include <stdio.h>',
            'int mystrlen(const char *s) {',
            '    int n = 0;',
            '    while (s[n] != ' + "'" + ZERO + "'" + ') n++;',
            '    return n;',
            '}',
            'int main(void) {',
            '    printf("%d' + NL + '", mystrlen("hello"));',
            '    return 0;',
            '}'
          ],
          explanation: '循环条件不能写成 s[n] != 0 之外的错误边界；遇到 \\0 立即停止，不把结束符计入长度。',
          hints: ['循环什么时候停？']
        }
      ]
    },
    {
      id: 'function', group: 'basic', no: '07', title: '函数：定义、调用、参数、返回值',
      desc: '函数声明与定义、值传递、return、局部变量作用域。',
      tags: ['函数', '值传递', '返回值'],
      questions: [
        {
          type: 'choice', stem: 'C 语言函数调用时，普通参数（非指针）的传递方式是？',
          options: ['A. 按引用传递', 'B. 值传递，形参是实参的副本', 'C. 按地址传递', 'D. 由编译器决定'],
          answer: 'B',
          explanation: 'C 只有值传递。形参拿到的是实参的一份副本，在函数内修改形参不会影响实参；想修改外部变量必须传地址。',
          hints: ['在函数里改形参，外面的变量会变吗？']
        },
        {
          type: 'fill', stem: '函数定义 int add(int a, int b) 中，int 出现在函数名前面表示什么？',
          answer: '返回值类型',
          accept: ['返回值类型', '返回类型', '函数返回值类型'],
          explanation: '函数名前的类型指定返回值类型；不需要返回值的函数写成 void。',
          hints: ['函数执行完交回给调用者的结果是什么类型？']
        },
        {
          type: 'code', stem: '写一个函数 void swap(int *a, int *b) 交换两个整数，并说明为什么传值版本无效。',
          answer: '函数内用临时变量交换 *a 和 *b；调用时传 &x, &y。传值版本只交换了副本，不影响实参。',
          refCode: [
            '#include <stdio.h>',
            'void swap(int *a, int *b) {',
            '    int t = *a; *a = *b; *b = t;',
            '}',
            'int main(void) {',
            '    int x = 3, y = 7;',
            '    swap(&x, &y);',
            '    printf("%d %d' + NL + '", x, y);',
            '    return 0;',
            '}'
          ],
          explanation: 'void swap(int a, int b) 中的 a、b 是副本，函数结束就销毁；必须传地址并在函数内解引用才能修改 main 中的变量。',
          hints: ['形参想要影响实参，必须拿到什么？']
        }
      ]
    },
    {
      id: 'macro', group: 'basic', no: '08', title: '简单宏定义',
      desc: '#define 文本替换的本质、带参数宏的括号陷阱、宏与函数的区别。',
      tags: ['#define', '文本替换', '括号'],
      questions: [
        {
          type: 'choice', stem: '#define S(x) x*x 执行 S(1+2) 后的值是？',
          options: ['A. 9', 'B. 5', 'C. 3', 'D. 编译错误'],
          answer: 'B',
          explanation: '宏是文本替换：S(1+2) 展开为 1+2*1+2，按运算符优先级结果是 5。正确写法是 #define S(x) ((x)*(x))。',
          hints: ['把 1+2 原样代进去，再按优先级算。']
        },
        {
          type: 'fill', stem: '带参数宏中，每个参数在展开式里应该用什么括起来以避免优先级问题？',
          answer: '括号',
          accept: ['括号', '小括号', '()'],
          explanation: '写成 ((x)*(x))：参数加括号、整个表达式也加括号，才能避免与周围运算符发生结合错误。',
          hints: ['就是 ( 和 ) 这两个符号。']
        },
        {
          type: 'code', stem: '定义一个安全的宏 SQUARE(x)，计算 x 的平方。',
          answer: '#define SQUARE(x) ((x) * (x))',
          refCode: [
            '#include <stdio.h>',
            '#define SQUARE(x) ((x) * (x))',
            'int main(void) {',
            '    printf("%d' + NL + '", SQUARE(1 + 2));',
            '    return 0;',
            '}'
          ],
          explanation: '外层括号保证整体作为一个表达式，内层括号保证参数先算。宏没有类型检查，也不会求值一次以上以外的副作用检查，复杂场景优先用 inline 函数。',
          hints: ['参数是表达式时，不加括号会出错。']
        }
      ]
    },

    /* ================= 进阶 ================= */
    {
      id: 'pointer', group: 'advanced', no: '09', title: '指针基础、指针与数组、指针运算',
      desc: '取地址与解引用、指针加减整数按类型缩放、数组名退化为指针。',
      tags: ['*p', '&a', '指针运算'],
      questions: [
        {
          type: 'choice', stem: 'int a = 10, *p = &a; *p = 20; 之后 a 的值是？',
          options: ['A. 10', 'B. 20', 'C. 编译错误', 'D. 随机数'],
          answer: 'B',
          explanation: 'p 保存 a 的地址，*p 表示访问 p 指向的那个对象。给 *p 赋值就是给 a 赋值。',
          hints: ['*p 代表 p 指向的变量本身。']
        },
        {
          type: 'choice', stem: 'int a[5]; int *p = a; 执行 p++ 后，p 的地址增加了多少字节？',
          options: ['A. 1 字节', 'B. 4 字节（一个 int）', 'C. 5 字节', 'D. 20 字节'],
          answer: 'B',
          explanation: '指针加减整数按所指向类型的大小缩放：p+1 的地址 = p 的地址 + sizeof(int)，所以指向数组下一个元素。',
          hints: ['指针运算不是按字节，而是按元素。']
        },
        {
          type: 'code', stem: '用指针（不用下标）遍历数组并求和。',
          answer: '用 int *p = a; 循环 p < a + n，累加 *p 后 p++。',
          refCode: [
            '#include <stdio.h>',
            'int main(void) {',
            '    int a[5] = {1, 2, 3, 4, 5};',
            '    int sum = 0;',
            '    for (int *p = a; p < a + 5; p++) sum += *p;',
            '    printf("%d' + NL + '", sum);',
            '    return 0;',
            '}'
          ],
          explanation: 'a + 5 是数组末尾的下一个位置（合法但不解引用）。循环内 p 依次指向各元素，用 *p 取值。',
          hints: ['a 本身就是首元素地址，a + 5 是尾后位置。']
        }
      ]
    },
    {
      id: 'stringfn', group: 'advanced', no: '10', title: '字符串相关函数、字符指针',
      desc: 'strcpy/strncpy、strcmp、strcat、strlen 与字符指针的常见误用。',
      tags: ['strcpy', 'strcmp', 'char *'],
      questions: [
        {
          type: 'choice', stem: 'char d[5]; char s[] = "hello"; strcpy(d, s); 的问题是？',
          options: ['A. 没有问题', 'B. 目标空间不足，写入越界', 'C. strcpy 不能复制数组', 'D. 缺少 #include <stdio.h>'],
          answer: 'B',
          explanation: '"hello" 需要 6 字节（含 \\0），d 只有 5 字节，strcpy 不做边界检查会写越界。应使用 strncpy 或增大目标数组。',
          hints: ['算一下 "hello" 加上结束符需要几个字节。']
        },
        {
          type: 'fill', stem: 'strcmp(s1, s2) 在两个字符串相等时返回什么值？',
          answer: '0',
          explanation: 'strcmp 相等返回 0；s1 字典序小于 s2 返回负数，大于返回正数。注意不要写成 if (strcmp(a,b)) 来判断相等。',
          hints: ['相等就是零。']
        },
        {
          type: 'code', stem: '用字符指针实现 mystrlen 之外的功能：把字符串 s 中的所有小写字母转成大写。',
          answer: '用 char *p = s; 遍历，若 *p >= a && *p <= z 则 *p -= 32（或 - a + A）。',
          refCode: [
            '#include <stdio.h>',
            'void upper(char *s) {',
            '    for (char *p = s; *p; p++)',
            '        if (*p >= ' + "'" + 'a' + "'" + ' && *p <= ' + "'" + 'z' + "'" + ') *p -= 32;',
            '}',
            'int main(void) {',
            '    char s[] = "hello c";',
            '    upper(s);',
            '    printf("%s' + NL + '", s);',
            '    return 0;',
            '}'
          ],
          explanation: 'for 的条件 *p 在遇到 \\0 时为假，循环结束。传入的是字符数组 s，可写；若传字符串字面量（char *p = "abc"）则修改属于未定义行为。',
          hints: ['循环条件可以直接写 *p。']
        }
      ]
    },
    {
      id: 'struct', group: 'advanced', no: '11', title: '结构体、联合体、枚举',
      desc: 'struct 定义与访问、union 共享内存、enum 常量值。',
      tags: ['struct', 'union', 'enum'],
      questions: [
        {
          type: 'choice', stem: 'struct Student s; struct Student *p = &s; 中，通过指针访问成员应写成？',
          options: ['A. p.name', 'B. p->name', 'C. (*p).name 和 p->name 都可以', 'D. *p.name'],
          answer: 'C',
          explanation: 'p->name 是 (*p).name 的简写，二者等价。p.name 是错误写法，*p.name 会被解析为 *(p.name)。',
          hints: ['-> 运算符就是解引用加成员访问。']
        },
        {
          type: 'fill', stem: 'enum Color { RED, GREEN, BLUE }; 中 RED 的默认值是？',
          answer: '0',
          explanation: '枚举第一个常量默认为 0，后续依次加 1：RED=0, GREEN=1, BLUE=2。也可以显式赋值。',
          hints: ['枚举从几开始？']
        },
        {
          type: 'code', stem: '定义结构体 Student（姓名 char name[20]、成绩 int score），创建一个变量并输出其信息。',
          answer: 'struct Student { char name[20]; int score; }; 然后用 s.name、s.score 访问。',
          refCode: [
            '#include <stdio.h>',
            'struct Student {',
            '    char name[20];',
            '    int score;',
            '};',
            'int main(void) {',
            '    struct Student s = {"Tom", 92};',
            '    printf("%s: %d' + NL + '", s.name, s.score);',
            '    return 0;',
            '}'
          ],
          explanation: '结构体初始化按成员声明顺序用花括号赋值。字符串数组成员用 %s 输出，整型成员用 %d。',
          hints: ['初始化列表的顺序要和成员声明顺序一致。']
        }
      ]
    },
    {
      id: 'pointeradv', group: 'advanced', no: '12', title: '指针数组、数组指针、函数指针',
      desc: '区分 int *p[3]、int (*p)[3]、int (*fp)(int)，理解复杂声明的读法。',
      tags: ['指针数组', '数组指针', '函数指针'],
      questions: [
        {
          type: 'choice', stem: 'int *p[3]; 声明的是什么？',
          options: ['A. 指向含 3 个 int 数组的指针', 'B. 含 3 个 int 指针的数组', 'C. 指向 int 的指针', 'D. 3 个 int 变量'],
          answer: 'B',
          explanation: '[] 优先级高于 *，p 先与 [3] 结合说明它是数组，元素类型是 int *，即指针数组。',
          hints: ['方括号优先于星号。']
        },
        {
          type: 'choice', stem: 'int (*p)[3]; 声明的是什么？',
          options: ['A. 指针数组', 'B. 数组指针，指向含 3 个 int 的数组', 'C. 函数指针', 'D. 二级指针'],
          answer: 'B',
          explanation: '括号改变结合顺序，p 先与 * 结合是指针，指向一个含 3 个 int 的数组。常用于操作二维数组。',
          hints: ['括号里先算 *，所以 p 本质是指针。']
        },
        {
          type: 'code', stem: '定义一个指向「返回 int、接受两个 int 参数」的函数的指针，并用它调用加法函数。',
          answer: 'int (*fp)(int, int) = add; 然后 fp(2, 3)。',
          refCode: [
            '#include <stdio.h>',
            'int add(int a, int b) { return a + b; }',
            'int main(void) {',
            '    int (*fp)(int, int) = add;',
            '    printf("%d' + NL + '", fp(2, 3));',
            '    return 0;',
            '}'
          ],
          explanation: '函数指针声明要与目标函数的返回类型和参数列表完全一致。函数名本身会退化为函数指针，赋值时可省略 &。',
          hints: ['*fp 要括起来，否则就变成返回指针的函数声明了。']
        }
      ]
    },
    {
      id: 'memory', group: 'advanced', no: '13', title: '内存管理：malloc / calloc / realloc / free',
      desc: '堆上动态申请与释放、calloc 自动清零、realloc 扩容、内存泄漏与野指针。',
      tags: ['malloc', 'free', '内存泄漏'],
      questions: [
        {
          type: 'choice', stem: 'malloc 申请内存失败时返回什么？',
          options: ['A. 0 地址以外的随机值', 'B. NULL', 'C. -1', 'D. 抛异常'],
          answer: 'B',
          explanation: 'malloc 失败返回 NULL，必须判空后再使用。C 语言没有异常处理机制。',
          hints: ['C 里表示「空指针」的宏是什么？']
        },
        {
          type: 'fill', stem: 'realloc(p, newSize) 成功后，旧指针 p 可能失效，应该使用什么？',
          answer: '返回的指针',
          accept: ['返回的指针', '新指针', 'realloc 的返回值', '函数返回值'],
          explanation: 'realloc 可能原地扩容，也可能搬到新地址。必须用返回值接收：tmp = realloc(p, n); 成功后再赋给 p，避免失败时丢失原内存。',
          hints: ['realloc 的返回值怎么用？']
        },
        {
          type: 'code', stem: '用 malloc 动态申请 5 个 int 的空间，赋值为 1~5 并输出，最后释放。',
          answer: 'int *p = malloc(5 * sizeof(int)); 判空后赋值，用完后 free(p); p = NULL;',
          refCode: [
            '#include <stdio.h>',
            '#include <stdlib.h>',
            'int main(void) {',
            '    int *p = (int *)malloc(5 * sizeof(int));',
            '    if (!p) return 1;',
            '    for (int i = 0; i < 5; i++) p[i] = i + 1;',
            '    for (int i = 0; i < 5; i++) printf("%d ", p[i]);',
            '    free(p);',
            '    p = NULL;',
            '    return 0;',
            '}'
          ],
          explanation: 'free 后指针变成野指针，应置为 NULL。申请与释放必须配对，否则造成内存泄漏；calloc 会把申请到的内存清零，malloc 不会。',
          hints: ['free 之后最好把指针设成什么？']
        }
      ]
    },
    {
      id: 'preprocess', group: 'advanced', no: '14', title: '预处理：宏、条件编译、头文件规范',
      desc: '#include 与 #define、防止重复包含的 include guard、条件编译调试开关。',
      tags: ['#ifndef', '条件编译', '头文件'],
      questions: [
        {
          type: 'choice', stem: '头文件开头写 #ifndef XXX_H / #define XXX_H / #endif 的目的是？',
          options: ['A. 加快编译', 'B. 防止头文件被重复包含', 'C. 检查语法错误', 'D. 定义全局变量'],
          answer: 'B',
          explanation: 'include guard 防止同一头文件被多次包含导致的重复定义错误。也可用 #pragma once（非标准但主流编译器支持）。',
          hints: ['如果同一个头文件被包含两次，里面的定义会怎样？']
        },
        {
          type: 'fill', stem: '#if defined(DEBUG) 可以简写成什么预处理指令？',
          answer: '#ifdef DEBUG',
          explanation: '#ifdef DEBUG 等价于 #if defined(DEBUG)，常用来包裹调试输出代码。',
          hints: ['ifdef 是 if defined 的缩写。']
        },
        {
          type: 'code', stem: '为一个名为 mylib.h 的头文件写出标准的防重复包含框架。',
          answer: '#ifndef MYLIB_H / #define MYLIB_H / ...头文件内容... / #endif',
          refCode: [
            '#ifndef MYLIB_H',
            '#define MYLIB_H',
            '',
            '/* 函数声明、类型定义放这里 */',
            'int add(int a, int b);',
            '',
            '#endif /* MYLIB_H */'
          ],
          explanation: '宏名通常用文件名大写加下划线，保证唯一。头文件中只放声明，不放变量定义（否则多文件链接时重复定义）。',
          hints: ['#endif 后面可以加注释标明对应的宏。']
        }
      ]
    },

    /* ================= 高级 ================= */
    {
      id: 'multiptr', group: 'advanced', no: '15', title: '多级指针、复杂指针解读',
      desc: '二级指针与指针的指针、右左法则解读复杂声明。',
      tags: ['二级指针', '复杂声明'],
      questions: [
        {
          type: 'choice', stem: 'int **p; 中的 p 是？',
          options: ['A. 指向 int 的指针', 'B. 指向「指向 int 的指针」的指针', 'C. 二维数组', 'D. 两个 int 变量'],
          answer: 'B',
          explanation: 'p 的类型是 int **，*p 是 int *，**p 才是 int。常见用途是在函数里修改调用者的指针变量，或表示指针数组。',
          hints: ['一层一层解引用，看会得到什么。']
        },
        {
          type: 'choice', stem: 'int *(*fp)(int); 的正确解读是？',
          options: ['A. 返回 int* 的函数指针，参数是 int', 'B. 指向 int 的指针数组', 'C. 返回 int 的函数指针', 'D. 二级指针'],
          answer: 'A',
          explanation: '从括号里的 *fp 出发：fp 是指针，指向一个函数；该函数接受 int，返回 int *。复杂声明用「右左法则」从标识符向外螺旋解读。',
          hints: ['先看 (*fp) 里面的部分。']
        },
        {
          type: 'code', stem: '写一个函数 void alloc(int **p)，在内部分配一个 int 并赋值为 100，使调用者的指针指向它。',
          answer: '函数内 *p = malloc(sizeof(int)); **p = 100; 调用时传 &ptr。',
          refCode: [
            '#include <stdio.h>',
            '#include <stdlib.h>',
            'void alloc(int **p) {',
            '    *p = (int *)malloc(sizeof(int));',
            '    if (*p) **p = 100;',
            '}',
            'int main(void) {',
            '    int *ptr = NULL;',
            '    alloc(&ptr);',
            '    if (ptr) { printf("%d' + NL + '", *ptr); free(ptr); }',
            '    return 0;',
            '}'
          ],
          explanation: '要修改 main 里的指针变量 ptr，就必须传它的地址 &ptr（类型 int **），函数内用 *p 才能改到 ptr 本身。',
          hints: ['普通参数传值无法修改实参，这里要传指针的地址。']
        }
      ]
    },
    {
      id: 'datastruct', group: 'advanced', no: '16', title: '自定义数据结构：链表、栈、队列、树',
      desc: '用结构体与指针搭出双向链表、栈、队列、二叉树的基础骨架。',
      tags: ['链表', '栈', '队列', '树'],
      questions: [
        {
          type: 'choice', stem: '与数组相比，单链表在「已知节点位置后插入新节点」时的时间复杂度是？',
          options: ['A. O(n)', 'B. O(1)', 'C. O(log n)', 'D. O(n²)'],
          answer: 'B',
          explanation: '修改几个指针即可完成插入，是 O(1)；但链表不能随机访问，按位置查找是 O(n)。数组的插入需要搬移元素，是 O(n)。',
          hints: ['插入只需要改指针，还是要搬移元素？']
        },
        {
          type: 'fill', stem: '栈的核心特性用四个字母缩写怎么说？',
          answer: 'LIFO',
          accept: ['LIFO', 'lifo', '后进先出'],
          explanation: 'LIFO = Last In First Out（后进先出）。队列则是 FIFO（先进先出）。',
          hints: ['Last In First Out。']
        },
        {
          type: 'code', stem: '定义双向链表节点结构体，并写出头插法插入节点的核心代码。',
          answer: '结构体含 data、prev、next；新节点 next 指向原头，原头 prev 指向新节点，更新头指针。',
          refCode: [
            '#include <stdio.h>',
            '#include <stdlib.h>',
            'typedef struct Node {',
            '    int data;',
            '    struct Node *prev, *next;',
            '} Node;',
            'void pushFront(Node **head, int v) {',
            '    Node *n = (Node *)malloc(sizeof(Node));',
            '    n->data = v; n->prev = NULL; n->next = *head;',
            '    if (*head) (*head)->prev = n;',
            '    *head = n;',
            '}'
          ],
          explanation: '双向链表头插要同时维护新节点和原头节点的 prev 指针。因为要修改 head 本身，参数用二级指针。',
          hints: ['原头节点的 prev 要指向谁？']
        }
      ]
    },
    {
      id: 'memlayout', group: 'advanced', no: '17', title: '内存布局：栈、堆、静态区、代码段',
      desc: '局部变量、malloc 内存、全局变量/字符串字面量、代码各部分别放在哪。',
      tags: ['栈', '堆', '静态区', '代码段'],
      questions: [
        {
          type: 'choice', stem: 'malloc 动态申请的内存位于哪个区域？',
          options: ['A. 栈', 'B. 堆', 'C. 代码段', 'D. 寄存器'],
          answer: 'B',
          explanation: 'malloc/calloc/realloc 从堆（heap）分配内存，需要手动释放；局部变量在栈上，由编译器自动回收。',
          hints: ['需要手动 free 的内存在哪？']
        },
        {
          type: 'choice', stem: '函数内部的普通局部变量（非 static）存放在？',
          options: ['A. 堆', 'B. 静态区', 'C. 栈', 'D. 代码段'],
          answer: 'C',
          explanation: '非 static 局部变量存放在栈帧中，函数返回后自动失效；加 static 后移到静态区，生命周期延长到整个程序运行期。',
          hints: ['函数返回后局部变量就失效了，它存在哪？']
        },
        {
          type: 'fill', stem: '字符串字面量 "hello" 通常存放在只读数据段，它属于广义的哪个区？',
          answer: '静态区',
          accept: ['静态区', '静态存储区', '只读数据段', '数据段'],
          explanation: '字符串字面量在程序加载时就存在，属于静态存储区（通常放在 .rodata 只读段），因此 char *p = "hello"; p[0] = x 是未定义行为。',
          hints: ['它不是运行时才创建的，生命周期贯穿整个程序。']
        }
      ]
    },
    {
      id: 'callback', group: 'advanced', no: '18', title: '函数指针数组、回调函数',
      desc: '把函数指针当参数传递、qsort 比较器、用函数指针数组实现分派表。',
      tags: ['回调函数', 'qsort', '函数指针数组'],
      questions: [
        {
          type: 'choice', stem: '标准库 qsort 的第三个参数（比较函数）本质上是什么？',
          options: ['A. 函数指针（回调）', 'B. 普通 int 值', 'C. 结构体数组', 'D. 字符串'],
          answer: 'A',
          explanation: 'qsort 通过函数指针调用用户提供的比较函数，这叫回调（callback）；比较函数签名是 int (*)(const void *, const void *)。',
          hints: ['把函数当参数传，传的是什么？']
        },
        {
          type: 'fill', stem: '回调函数实现的关键是：把一个什么作为参数传给另一个函数？',
          answer: '函数指针',
          accept: '函数指针',
          explanation: '回调就是「把函数指针传给别人，让别人在合适时机调用它」，常用于排序、事件处理和线程任务。',
          hints: ['函数名会退化成什么？']
        },
        {
          type: 'code', stem: '写出可供 qsort 使用的比较函数，对 int 数组升序排序。',
          answer: 'int cmp(const void *a, const void *b) { return *(const int*)a - *(const int*)b; }',
          refCode: [
            '#include <stdio.h>',
            '#include <stdlib.h>',
            'int cmp(const void *a, const void *b) {',
            '    int x = *(const int *)a, y = *(const int *)b;',
            '    return (x > y) - (x < y);',
            '}',
            'int main(void) {',
            '    int a[5] = {3, 1, 4, 1, 5};',
            '    qsort(a, 5, sizeof(int), cmp);',
            '    for (int i = 0; i < 5; i++) printf("%d ", a[i]);',
            '    return 0;',
            '}'
          ],
          explanation: '比较函数返回负数/0/正数分别表示小于/等于/大于。用 (x>y)-(x<y) 比直接相减更安全，可避免整数溢出。',
          hints: ['比较函数要返回三种情况：小于、等于、大于。']
        }
      ]
    },
    {
      id: 'bit', group: 'advanced', no: '19', title: '位运算、位域',
      desc: '与或非异或、移位、置位/清位/取反技巧，结构体位域的声明。',
      tags: ['位运算', '移位', '位域'],
      questions: [
        {
          type: 'choice', stem: '表达式 1 << 3 的值是？',
          options: ['A. 3', 'B. 6', 'C. 8', 'D. 24'],
          answer: 'C',
          explanation: '左移 n 位相当于乘以 2 的 n 次方（无溢出时）：1 << 3 = 8。右移相当于除以 2 的 n 次方（对负数实现相关）。',
          hints: ['左移一位等于乘 2。']
        },
        {
          type: 'fill', stem: '把整数 x 的第 n 位（从 0 开始）置为 1，表达式是 x | (1 __ n)。',
          answer: '<<',
          explanation: 'x | (1 << n) 把第 n 位置 1；x & ~(1 << n) 把第 n 位清 0；x ^ (1 << n) 翻转第 n 位。',
          hints: ['左移运算符。']
        },
        {
          type: 'code', stem: '写一个函数 isPowerOfTwo(int n)，用位运算判断 n 是否为 2 的幂。',
          answer: 'return n > 0 && (n & (n - 1)) == 0;',
          refCode: [
            '#include <stdio.h>',
            'int isPowerOfTwo(int n) {',
            '    return n > 0 && (n & (n - 1)) == 0;',
            '}',
            'int main(void) {',
            '    printf("%d' + NL + '", isPowerOfTwo(8));',
            '    printf("%d' + NL + '", isPowerOfTwo(10));',
            '    return 0;',
            '}'
          ],
          explanation: '2 的幂的二进制只有一个 1，n-1 会把这个 1 变成 0 并把低位全变 1，按位与结果为 0。必须排除 n <= 0 的情况。',
          hints: ['想一想 8(1000) 和 7(0111) 按位与的结果。']
        }
      ]
    }
  ];

  window.C_PRACTICE_DATA = DATA;
})();
