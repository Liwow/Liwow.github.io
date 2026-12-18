// 从公开 CSV 嵌入三个阈值的 32 对实测计数，保证 file:// 下也可读取。
const supportedPatternDraws = {
    5: [
        [2774, 2953], [2793, 2983], [2781, 2955], [2784, 2961], [2785, 2954], [2762, 2948], [2776, 2947], [2777, 2961],
        [2788, 2931], [2776, 2951], [2784, 2949], [2792, 2975], [2769, 2967], [2789, 2934], [2774, 2944], [2780, 2962],
        [2790, 2958], [2779, 2945], [2788, 2951], [2784, 2956], [2792, 2962], [2772, 2966], [2787, 2952], [2775, 2941],
        [2776, 2955], [2791, 2967], [2786, 2949], [2785, 2945], [2789, 2934], [2782, 2968], [2784, 2973], [2783, 2945],
    ],
    20: [
        [1668, 1813], [1654, 1802], [1657, 1814], [1659, 1806], [1661, 1816], [1665, 1805], [1663, 1810], [1662, 1813],
        [1671, 1808], [1666, 1795], [1663, 1808], [1662, 1814], [1661, 1801], [1660, 1816], [1661, 1809], [1662, 1810],
        [1659, 1800], [1664, 1804], [1664, 1814], [1654, 1804], [1664, 1802], [1668, 1807], [1671, 1807], [1666, 1811],
        [1663, 1813], [1663, 1813], [1661, 1803], [1655, 1810], [1653, 1799], [1657, 1809], [1661, 1808], [1652, 1810],
    ],
    50: [
        [1140, 1250], [1140, 1241], [1139, 1249], [1145, 1245], [1145, 1242], [1144, 1252], [1149, 1248], [1149, 1247],
        [1146, 1250], [1148, 1249], [1144, 1245], [1142, 1244], [1145, 1251], [1142, 1248], [1145, 1245], [1144, 1236],
        [1142, 1247], [1142, 1253], [1143, 1248], [1144, 1245], [1144, 1252], [1152, 1246], [1142, 1238], [1143, 1248],
        [1146, 1250], [1148, 1252], [1142, 1251], [1141, 1256], [1136, 1252], [1145, 1241], [1144, 1248], [1142, 1252],
    ],
};

(() => {
    'use strict';

    function buttons(labels) {
        return labels.map(label => `<button type="button">${label}</button>`).join('');
    }

    function arrowKeys(group) {
        group.addEventListener('keydown', event => {
            const items = [...group.querySelectorAll('button:not(:disabled)')];
            const index = items.indexOf(event.target);
            if (index < 0) return;
            const destinations = {
                ArrowLeft: (index + items.length - 1) % items.length,
                ArrowRight: (index + 1) % items.length,
                Home: 0,
                End: items.length - 1,
            };
            if (!(event.key in destinations)) return;
            event.preventDefault();
            items[destinations[event.key]].focus();
        });
    }

    function mix(root) {
        // 数据与原交互图 experiments.js 一致。
        const ratios = [0, 20, 50, 80, 100];
        const scores = {
            HMMT: [65.43560606060606, 69.41287878787878, 69.88636363636364, 69.41287878787878, 64.97],
            IMO: [68, 70.5, 65.75, 64.75, 62],
            GPQA: [73.23232323232324, 72.72727272727273, 73.23232323232324, 71.71717171717172, 68.18181818181817],
        };
        root.innerHTML = `
            <div class="pp-top">
                <div class="pp-controls" role="group" aria-label="Benchmark">${buttons(Object.keys(scores))}</div>
                <output class="pp-output" aria-live="polite"></output>
            </div>
            <div class="pp-axis">Student accuracy (%)</div>
            <div class="pp-graph" role="group" aria-label="Results at the five tested OSS shares">
                ${[60, 64, 68, 72, 76].map(tick =>
                    `<div class="pp-gridline" aria-hidden="true" style="--y:${(76 - tick) / 16 * 100}%"><span>${tick}</span></div>`).join('')}
                ${ratios.map(ratio => `<span class="pp-tick" aria-hidden="true" style="--x:${ratio}%">${ratio}</span>`).join('')}
                ${ratios.slice(1).map(() => '<div class="pp-stem" aria-hidden="true"></div>').join('')}
                ${ratios.map(ratio => `<button type="button" class="pp-point" style="--x:${ratio}%"><span></span></button>`).join('')}
            </div>
            <div class="pp-axis pp-x">OSS share of training responses (%)</div>`;

        const controls = root.querySelector('.pp-controls');
        const graph = root.querySelector('.pp-graph');
        const benchmarks = [...controls.children];
        const points = [...root.querySelectorAll('.pp-point')];
        const stems = [...root.querySelectorAll('.pp-stem')];
        const output = root.querySelector('output');
        let benchmark = 'HMMT';
        let selected = 1;
        let displayed = [...scores[benchmark]];
        let animation;

        function draw(values) {
            const width = graph.clientWidth;
            const height = graph.clientHeight;
            const positions = values.map(value => (76 - value) / 16);
            points.forEach((point, index) => point.style.setProperty('--y', `${positions[index] * 100}%`));
            stems.forEach((stem, index) => {
                const dx = (ratios[index + 1] - ratios[index]) * width / 100;
                const dy = (positions[index + 1] - positions[index]) * height;
                stem.style.left = `${ratios[index]}%`;
                stem.style.top = `${positions[index] * 100}%`;
                stem.style.width = `${Math.hypot(dx, dy)}px`;
                stem.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
            });
        }

        function render() {
            benchmarks.forEach(button => button.setAttribute('aria-pressed', button.textContent === benchmark));
            points.forEach((point, index) => {
                const score = scores[benchmark][index].toFixed(2);
                point.setAttribute('aria-pressed', index === selected);
                point.setAttribute('aria-label', `${ratios[index]}% OSS, ${benchmark} accuracy ${score}%`);
                point.firstElementChild.textContent = score;
            });
            output.textContent = `${ratios[selected]}% OSS · ${scores[benchmark][selected].toFixed(2)}% accuracy`;
        }

        controls.addEventListener('click', event => {
            if (!benchmarks.includes(event.target)) return;
            benchmark = event.target.textContent;
            render();
            cancelAnimationFrame(animation);
            const from = [...displayed];
            const target = scores[benchmark];
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                displayed = [...target];
                draw(displayed);
                return;
            }
            const start = performance.now();
            function animate(now) {
                const progress = Math.min(1, Math.max(0, (now - start) / 460));
                displayed = from.map((value, index) => value + (target[index] - value) * (1 - (1 - progress) ** 3));
                draw(displayed);
                if (progress < 1) animation = requestAnimationFrame(animate);
            }
            animation = requestAnimationFrame(animate);
        });
        points.forEach((button, index) => button.addEventListener('click', () => {
            selected = index;
            render();
        }));
        arrowKeys(controls);
        arrowKeys(graph);
        render();
        draw(displayed);
        if ('ResizeObserver' in window) new ResizeObserver(() => draw(displayed)).observe(graph);
        else window.addEventListener('resize', () => draw(displayed));
    }

    function paths(root) {
        const stages = [
            ['Setup', 'Use monotonicity to study the positive roots.', 'Consider whether multiple positive roots might exist.'],
            ['Early reasoning', 'Differentiate and locate the minimum at x = 1.', 'Try numerical examples to probe the multiple-root conjecture.'],
            ['Decision', 'Keep the monotonicity argument and compare the two sides of the minimum.', 'Withdraw the conjecture and turn to monotonicity.'],
            ['Proof', 'The function decreases to zero and then increases. The unique positive root is x = 1.', 'The function decreases to zero and then increases. The unique positive root is x = 1.'],
        ];
        root.innerHTML = `
            <div class="pp-top">
                <div class="pp-controls" role="group" aria-label="Playback">${buttons(['Play', 'Previous', 'Next', 'Replay'])}</div>
                <output class="pp-output" aria-live="polite"></output>
            </div>
            <div class="pp-paths">
                ${['V4Pro', 'OSS'].map((teacher, model) => `
                    <section class="pp-path" data-teacher="${teacher}" aria-label="${teacher} reasoning path">
                        <div class="pp-path-head"><strong>${teacher}</strong><span>${model === 0 ? 33 : 145} steps in the full response</span></div>
                        <ol>${stages.map(([name, first, second]) =>
                            `<li><strong>${name}</strong><span>${model === 0 ? first : second}</span></li>`).join('')}</ol>
                    </section>`).join('')}
            </div>
            <p class="pp-note">Four qualitative stages. The columns do not represent equal numbers of steps. Both responses had a method-match score of 0.9.</p>`;
        const [play, previous, next, replay] = root.querySelectorAll('button');
        const rows = [...root.querySelectorAll('.pp-path ol')];
        const output = root.querySelector('output');
        let index = 0;
        let timer = null;

        function render() {
            rows.forEach(row => {
                [...row.children].forEach((item, stage) => {
                    item.classList.toggle('pp-reached', stage <= index);
                    if (stage === index) item.setAttribute('aria-current', 'step');
                    else item.removeAttribute('aria-current');
                });
            });
            output.textContent = `Stage ${index + 1} of ${stages.length} · ${stages[index][0]}`;
            play.textContent = timer === null ? 'Play' : 'Pause';
            previous.disabled = index === 0;
            next.disabled = index === stages.length - 1;
        }

        function stop() {
            clearInterval(timer);
            timer = null;
        }

        function start() {
            stop();
            if (index === stages.length - 1) index = 0;
            timer = setInterval(() => {
                index++;
                if (index === stages.length - 1) stop();
                render();
            }, 1650);
            render();
        }

        play.addEventListener('click', () => {
            if (timer === null) start();
            else {
                stop();
                render();
            }
        });
        previous.addEventListener('click', () => {
            stop();
            index--;
            if (index === 0) next.focus();
            render();
        });
        next.addEventListener('click', () => {
            stop();
            index++;
            if (index === stages.length - 1) previous.focus();
            render();
        });
        replay.addEventListener('click', () => {
            index = 0;
            start();
        });
        render();
    }

    function entropy(root) {
        const states = ['Established', 'Hypothetical', 'Uncertain', 'Conflicting'];
        const presets = {
            'One state': [0, 0, 0, 0, 0, 0, 0, 0],
            'Two equally': [0, 0, 0, 0, 1, 1, 1, 1],
            'Four equally': [0, 0, 1, 1, 2, 2, 3, 3],
        };
        // 平方和份额对应附录 C 的认知状态熵分解。
        const shares = [['Question', 79.17], ['Teacher', 3.05], ['Interaction and residual', 17.78]];
        root.innerHTML = `
            <div class="pp-entropy">
                <section aria-label="Editable eight-step example">
                    <h3>State entropy in one response</h3>
                    <p class="pp-note">Activate any step to cycle through its state labels.</p>
                    <div class="pp-controls" role="group" aria-label="State distribution presets">${buttons(Object.keys(presets))}</div>
                    <div class="pp-steps" role="group" aria-label="Eight editable steps">
                        ${Array.from({ length: 8 }, (_, index) =>
                            `<button type="button"><small>Step ${index + 1}</small><strong></strong></button>`).join('')}
                    </div>
                    <dl class="pp-counts" aria-label="State counts">${states.map((name, index) =>
                        `<div data-state="${index}"><dt>${name}</dt><dd></dd></div>`).join('')}</dl>
                    <div class="pp-top"><span>Shannon entropy</span><output class="pp-output" aria-live="polite"></output></div>
                </section>
                <section aria-label="Measured variation across paired responses">
                    <h3>What explains entropy variation?</h3>
                    <p class="pp-note">265,562 shared math questions, with one V4Pro and one OSS entropy value per question.</p>
                    <dl class="pp-shares" aria-label="Share of total sum of squares">
                        ${shares.map(([name, share]) => `<div><dt>${name}</dt><dd>${share.toFixed(2)}%</dd>
                            <span class="pp-bar" aria-hidden="true"><i style="width:${share}%"></i></span></div>`).join('')}
                    </dl>
                    <p class="pp-note">Shares use total sum of squares. Mean entropy was 0.441 bits for V4Pro and 0.628 bits for OSS.</p>
                </section>
            </div>`;
        const group = root.querySelector('.pp-controls');
        const stepGroup = root.querySelector('.pp-steps');
        const steps = [...stepGroup.children];
        const counts = [...root.querySelectorAll('.pp-counts dd')];
        const output = root.querySelector('output');
        let distribution = [...presets['Two equally']];

        function render() {
            const frequency = states.map(() => 0);
            distribution.forEach((state, index) => {
                frequency[state]++;
                const button = steps[index];
                button.dataset.state = state;
                button.lastElementChild.textContent = states[state];
                button.setAttribute('aria-label', `Step ${index + 1}: ${states[state]}. Activate to cycle.`);
            });
            frequency.forEach((count, index) => { counts[index].textContent = count; });
            const bits = frequency.filter(Boolean).reduce((sum, count) => {
                const p = count / steps.length;
                return sum - p * Math.log2(p);
            }, 0);
            output.textContent = `${bits.toFixed(2)} bits`;
            [...group.children].forEach(button => button.setAttribute('aria-pressed',
                presets[button.textContent].every((state, index) => distribution[index] === state)));
        }

        [...group.children].forEach(button => button.addEventListener('click', () => {
            distribution = [...presets[button.textContent]];
            render();
        }));
        steps.forEach((button, index) => button.addEventListener('click', () => {
            distribution[index] = (distribution[index] + 1) % states.length;
            render();
        }));
        arrowKeys(group);
        arrowKeys(stepGroup);
        render();
    }

    function coverage(root) {
        const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
        const integer = new Intl.NumberFormat('en-US');
        const y = gap => (210 - gap) / 130 * 100;
        const methods = ['Quality rubric', 'Random mix'];
        const zh = document.documentElement.lang.startsWith('zh');

        root.innerHTML = `
            <div class="pp-coverage-summary">
                <section aria-label="Strictly supported steps">
                    <h3>How often is a step supported?</h3>
                    <p class="pp-note">Share of strictly supported steps, weighting each question equally.</p>
                    <dl class="pp-quality-bars">
                        ${[87.58, 81.89].map((share, index) => `<div data-method="${index}">
                            <dt>${methods[index]}</dt><dd>${share.toFixed(2)}%</dd>
                            <span class="pp-bar" aria-hidden="true"><i style="width:${share}%"></i></span>
                        </div>`).join('')}
                    </dl>
                </section>
                <section aria-label="Distinct patterns meeting the support threshold">
                    <h3>How many patterns recur across questions?</h3>
                    <div class="pp-top pp-threshold">
                        <span>Minimum supporting questions</span>
                        <div class="pp-controls" role="group" aria-label="Minimum supporting questions">${buttons(Object.keys(supportedPatternDraws))}</div>
                    </div>
                    <table class="pp-coverage-table"><caption>${document.documentElement.lang.startsWith("zh") ? "表 4. 不同跨题支持门槛下的模式数" : "Table 4. Pattern counts by cross-question support threshold"}</caption>
                        <thead><tr><th scope="col">Supported steps used</th><th scope="col">Quality rubric</th><th scope="col">Random mix</th></tr></thead>
                        <tbody>
                            <tr class="pp-matched"><th scope="row">Matched · mean of 32</th><td></td><td></td></tr>
                            <tr class="pp-all"><th scope="row">All supported steps</th><td>1,797</td><td>2,251</td></tr>
                        </tbody>
                    </table>
                    <p class="pp-note pp-coverage-scale"></p>
                </section>
            </div>
            <section class="pp-draws" aria-label="Differences across individual matched-step draws">
                <div class="pp-top">
                    <h3>Extra patterns in the random mix, by matched draw</h3>
                    <span class="pp-draw-span"></span>
                </div>
                <div class="pp-draw-plot" aria-hidden="true">
                    ${[90, 130, 170, 210].map(tick =>
                        `<div class="pp-gridline" style="--y:${y(tick)}%"><span>+${tick}</span></div>`).join('')}
                    <div class="pp-draw-mean"></div>
                    <div class="pp-draw-points">${Array.from({ length: 32 }, () => '<span></span>').join('')}</div>
                </div>
                <div class="pp-draw-axis">
                    <label for="paper-coverage-draw">Draw</label>
                    <input id="paper-coverage-draw" type="range" min="1" max="32" value="1">
                    <span aria-hidden="true">32</span>
                </div>
                <output class="pp-output pp-draw-reading" aria-live="polite"></output>
                <p class="pp-note">${zh ? '本分析纳入全池分歧题的 56.48%（71,792 / 127,104 道）。每轮在同一题内匹配获支持的步骤数，两组选集各保留 2,124,245 步。图中统计不同的状态–技能–路线模式。' : 'The analysis includes 56.48% of all questions on which the methods chose different responses (71,792 of 127,104). Each draw matches the number of supported steps within each question, retaining 2,124,245 steps per recipe. Counts refer to distinct State–Skill–Route patterns.'}</p>
            </section>`;

        const group = root.querySelector('.pp-controls');
        const thresholds = [...group.children];
        const slider = root.querySelector('input');
        const points = [...root.querySelector('.pp-draw-points').children];
        const meanLine = root.querySelector('.pp-draw-mean');
        const matched = [...root.querySelectorAll('.pp-matched td')];
        const full = root.querySelector('.pp-all');
        const scale = root.querySelector('.pp-coverage-scale');
        const range = root.querySelector('.pp-draw-span');
        const output = root.querySelector('output');
        let threshold = 20;
        let selected = 0;

        function select(index) {
            selected = index;
            slider.value = index + 1;
            const [quality, mix] = supportedPatternDraws[threshold][index];
            const reading = `Draw ${index + 1} of 32 · Rubric ${integer.format(quality)} · Mix ${integer.format(mix)} · +${mix - quality} patterns`;
            slider.setAttribute('aria-valuetext', reading);
            points.forEach((point, i) => point.classList.toggle('pp-current', i === index));
            output.textContent = reading;
        }

        function render() {
            const values = supportedPatternDraws[threshold];
            const gaps = values.map(([quality, mix]) => mix - quality);
            const average = series => series.reduce((sum, v) => sum + v, 0) / series.length;
            matched.forEach((cell, index) => { cell.textContent = formatter.format(average(values.map(row => row[index]))); });
            full.hidden = threshold !== 20;
            scale.textContent = threshold === 20
                ? (zh
                    ? '用全部获支持的步骤统计时，随机混配比逐题评分多 25.26%（454 种）。两组达标模式的并集中，20.31%（458 / 2,255 种）仅在混配中达标，0.18%（4 / 2,255 种）仅在评分中达标。'
                    : 'With all supported steps, the random mix has 25.26% more patterns than the rubric selection (454 additional patterns). Of the 2,255 patterns meeting the threshold in either selection, 20.31% (458) qualify only in the mix and 0.18% (4) only in the rubric selection.')
                : 'All-step coverage is available only at 20 supporting questions.';
            thresholds.forEach(button => button.setAttribute('aria-pressed', Number(button.textContent) === threshold));
            range.textContent = `Mean +${formatter.format(average(gaps))} · Range +${Math.min(...gaps)} to +${Math.max(...gaps)}`;
            meanLine.style.top = `${y(average(gaps))}%`;
            points.forEach((point, index) => point.style.setProperty('--y', `${y(gaps[index])}%`));
            select(selected);
        }

        thresholds.forEach(button => button.addEventListener('click', () => {
            threshold = Number(button.textContent);
            render();
        }));
        slider.addEventListener('input', () => select(Number(slider.value) - 1));
        points.forEach((point, index) => {
            point.addEventListener('pointermove', event => {
                if (event.pointerType === 'mouse' && index !== selected) select(index);
            });
            point.addEventListener('click', () => select(index));
        });
        arrowKeys(group);
        render();
    }

    function hmmtItems(root) {
        // 公开 CSV 中按题号排列的纯 V4Pro / 20% OSS 混配的完整 32 次计数。
        const counts = [
            [29, 30], [32, 32], [29, 31], [30, 30], [1, 5], [8, 5], [21, 22], [19, 21],
            [1, 1], [31, 32], [29, 28], [29, 29], [25, 23], [17, 24], [0, 0], [13, 19],
            [18, 19], [0, 0], [29, 30], [32, 30], [26, 30], [31, 31], [32, 32], [31, 32],
            [23, 24], [5, 16], [5, 9], [31, 31], [4, 6], [25, 21], [31, 30], [32, 32],
            [22, 28],
        ];
        const signed = value => value > 0 ? `+${value}` : String(value).replace('-', '−');
        const questions = counts.map(([pure, mix], index) => ({ id: index + 1, pure, mix, delta: mix - pure }));
        const groups = Array.from({ length: 16 }, (_, column) => questions.filter(question => question.delta === column - 4));
        root.innerHTML = `
            <p class="pp-hmmt-summary"><span>6 declined</span> · 10 tied · <span>17 improved</span></p>
            <div class="pp-hmmt-plot" role="group" aria-label="HMMT outcomes by question. Use the left and right arrow keys to inspect the dots.">
                ${groups.map((group, column) => `
                    <div class="pp-hmmt-column" data-sign="${Math.sign(column - 4)}">
                        <div class="pp-hmmt-dots">
                            ${group.map(question => `<button type="button" data-question="${question.id}" tabindex="-1"></button>`).join('')}
                        </div>
                        <span class="pp-hmmt-tick" aria-hidden="true">${column % 2 === 0 || column === 15 ? signed(column - 4) : ''}</span>
                    </div>`).join('')}
            </div>
            <p class="pp-note pp-hmmt-axis">Change in correct attempts out of 32 (mix − pure V4Pro)</p>
            <output class="pp-output pp-hmmt-reading" aria-live="polite"></output>`;

        const points = [...root.querySelectorAll('button')];
        const output = root.querySelector('output');
        const read = ({ id, pure, mix, delta }) =>
            `Question ${id} · Pure V4Pro ${pure}/32 · 20% OSS mix ${mix}/32 · Change ${signed(delta)}`;
        let selected;

        function select(point) {
            if (selected) {
                selected.tabIndex = -1;
                selected.setAttribute('aria-pressed', 'false');
            }
            selected = point;
            point.tabIndex = 0;
            point.setAttribute('aria-pressed', 'true');
            output.textContent = point.getAttribute('aria-label');
        }

        points.forEach((point, index) => {
            point.setAttribute('aria-label', read(questions[Number(point.dataset.question) - 1]));
            point.setAttribute('aria-pressed', 'false');
            point.addEventListener('click', () => select(point));
            point.addEventListener('keydown', event => {
                const targets = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: points.length - 1 };
                if (!(event.key in targets)) return;
                event.preventDefault();
                const next = points[Math.min(points.length - 1, Math.max(0, targets[event.key]))];
                select(next);
                next.focus();
            });
        });
        select(points.find(point => point.dataset.question === '1'));
    }

    const plots = { mix, paths, entropy, coverage, 'hmmt-items': hmmtItems };
    for (const root of document.querySelectorAll('[data-paper-plot]')) {
        const draw = plots[root.dataset.paperPlot];
        if (!draw) continue;
        draw(root);
        const figure = root.closest('figure');
        if (figure) figure.setAttribute('data-enhanced', '');
    }
})();
