(() => {
    'use strict';
    const nav = document.querySelector('.contents');
    const links = Array.from(nav.querySelectorAll('a'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    let pending = false;
    function highlight() {
        pending = false;
        let current = 0;
        sections.forEach((section, i) => { if (section.getBoundingClientRect().top < 130) current = i; });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
        links.forEach((link, i) => {
            if (i === current) link.setAttribute('aria-current','location');
            else link.removeAttribute('aria-current');
        });
    }
    function schedule() {
        if (!pending) { pending = true; requestAnimationFrame(highlight); }
    }
    addEventListener('scroll', schedule, { passive:true });
    addEventListener('resize', schedule);
    addEventListener('load', highlight);
    highlight();
    const compact = document.querySelector('.compact-nav');
    compact.addEventListener('click', event => { if (event.target.closest('a')) compact.open = false; });
    const dialog = document.querySelector('#image-viewer');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    const destination = dialog.querySelector('img');
    document.querySelectorAll('article figure > img, .study-appendix figure > img').forEach(img => {
        const fig = img.closest('figure');
        const label = 'Enlarge Figure ' + fig.id.replace('fig-','') + (img.dataset.panel || '');
        function show() {
            destination.src = img.src;
            destination.alt = img.alt;
            dialog.querySelector('.viewer-head span').textContent = label.replace('Enlarge ', '');
            dialog.showModal();
        }
        img.dataset.zoom = '';
        img.tabIndex = 0;
        img.setAttribute('role','button');
        img.setAttribute('aria-label',label);
        img.addEventListener('click',show);
        img.addEventListener('keydown',event=>{
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault();show(); }
        });
    });
    dialog.querySelector('button').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click', event=>{
        const box=dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)) dialog.close();
    });
})();

(() => {
    const film = document.querySelector('.trace-film');
    if (!film) return;
    const canvas = film.querySelector('canvas');
    if (!window.drawTraceFilm || !canvas.getContext('2d')) return;
    const range = film.querySelector('.film-track input');
    const play = film.querySelector('.film-play');
    const time = film.querySelector('.film-time');
    const chapters = [...film.querySelectorAll('[data-chapter]')];
    const picker = film.querySelector('.film-chapter-select');
    const options = [...film.querySelectorAll('[data-options]')];
    const title = film.querySelector('h2');
    const scope = film.querySelector('.film-scope');
    const caption = film.querySelector('.film-caption');
    const source = film.querySelector('.film-source');
    const status = film.querySelector('.film-status');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = Number(range.max) / 100;
    const state = { progress: motion.matches ? 6.8 / duration : 0, teacher: 'both', pick: 'both', mix: 20, metric: 'errorFree',
        replacement: 'hypothesis', threshold: 20, benchmark: 'HMMT' };
    const zh = document.documentElement.lang.startsWith('zh');
    const str = (en,cn) => zh ? cn : en;
    const speed = film.querySelector('.film-speed');
    const rates = [1.25,1.5,.75,1];
    let rate = 0;
    const parts = [
        { start: 0, seek: 6.8, title: title.textContent, scope: scope.innerHTML, option: 'teacher', text: str('Read both proofs','对照两份证明'), link: '#sub-2-2' },
        { start: 7.5, seek: 9.9, title: str('One question, one response','同一道题，只保留一份回答'), scope: str('Which reasoning steps will the student see?','选哪份回答，就决定了学生能看到哪些推理步骤。'), option: 'pick', text: str('Selection setup','查看选答设置'), link: '#sec-2' },
        { start: 13, seek: 17.9, title: str('What does a second teacher add?','加入第二位教师，学生表现如何？'), scope: str('Each point represents a student trained on the same 420,273 queries.','每个点代表一名学生。训练题固定，只改变两位教师的回答占比。'), option: 'mix', text: str('Compare five mixtures','比较五种配比'), link: '#fig-1' },
        { start: 19.5, seek: 26.6, title: str('What does the rubric select?','逐题评分选出了怎样的回答？'), scope: str('Compare rubric selection with a random 80:20 mix.','比较按 Rubric 逐题选答与随机 8∶2 混配。'), option: 'metric', text: str('Rubric results','查看评分结果'), link: '#sec-3' },
        { start: 27.5, seek: 33.8, title: str('When should we switch proofs?','哪些题值得换入另一份证明？'), scope: str('Screen for errors, then look for conjectures and backtracking.','先筛选推导可靠的回答，再寻找检验猜想或回溯的过程。'), option: 'replacement', text: str('Replacement rule','查看替换规则'), link: '#sec-4' },
        { start: 39.5, seek: 47.1, title: str('How many questions share a pattern?','同一种推理模式出现在哪些题上？'), scope: str('Compare rubric selection and random mixing across questions.','回到逐题评分与随机混配，比较两份训练集的跨题覆盖。'), option: 'threshold', text: str('32 matched draws','查看 32 次配平抽样'), link: '#fig-8' },
        { start: 48.5, seek: 56.8, title: str('Can diversity guide response selection?','能否用模式多样性来选答？'), scope: str('A separate test selects the more diverse trace within each pair.','另做一组训练，每题选取内部推理模式更多样的回答。'), option: 'benchmark', text: str('Paired results','查看配对结果'), link: '#sec-6' },
        { start: 57.5, seek: 61.6, title: str('What if the teacher stays the same?','固定教师，还需要选答吗？'), scope: str('For each of 5,132 STEM questions, both rules use the same teacher.','在 5,132 道 STEM 题上，固定每道题的教师，再比较两种选法。'), text: str('Same-teacher study','查看同教师对照'), link: '#same-teacher' },
    ];
    // 左列为时间轴秒数，右列为画面进度。转场后留出读数时间。
    const frames = [
        [0,0],[5.65,8.7],[7.1,9.25],[8.5,12],[10.9,15.15],[12.25,18.5],
        [13.25,19.4],[15.55,23.3],[19,27],[20.5,29.6],[22.4,31.6],
        [24.9,36.1],[27,37],[28.2,40],[30.4,45.15],[31,46],[32.35,49.1],
        [34.8,49.7],[35.7,50.5],[37.1,51.45],[39,52.05],[40.3,54.15],
        [42.35,54.8],[44,58],[45.3,60.65],[48,63.4],[50.3,68.4],
        [53.1,70.2],[55.2,75.6],[57,76.3],[58.1,77.9],[59.55,79.7],[62.5,81]
    ];
    // 让相邻段在关键帧处平滑变速，避免切换读数与运动时画面突然加速。
    const slopes = frames.slice(1).map(([t, y], i) => (y - frames[i][1]) / (t - frames[i][0]));
    const speeds = frames.map((_, i) => i === 0 ? slopes[0] : i === slopes.length ? slopes[i-1]
        : 2 / (1/slopes[i-1] + 1/slopes[i]));
    const coverage = { 5: '172.3', 20: '146.4', 50: '103.7' };
    const scores = { 0: '65.44', 20: '69.41', 50: '69.89', 80: '69.41', 100: '64.97' };
    const results = {
        HMMT: ['69.41','72.35','33','15','15','3'],
        GPQA: ['72.73','76.26','198','19','167','12'],
        IMO: ['70.50','67.50','400','30','328','42']
    };
    const lines = [
        [0, () => str('V4Pro goes straight to monotonicity. OSS first tests for another root.','V4Pro 直接分析单调性，OSS 先检验是否还有另一个正根。')],
        [3.8, () => ({both: str('OSS revises its conjecture. Both proofs establish the same unique root.','OSS 撤回多根猜想。两份证明都得到唯一正根 x = 1。'),
            v4: str('V4Pro finds the monotonicity argument early in its 33 steps.','V4Pro 在 33 个标注步骤中，很早就确定了单调性证明。'),
            oss: str('OSS tests numerical examples before revising its conjecture.','OSS 先用数值例子检验多根猜想，再修正推理。')})[state.teacher]],
        [7.5, () => state.pick==='both' ? str('Either proof qualifies. The student sees one complete trace.','两份回答都正确，训练时只保留其中一条完整轨迹。') :
            state.pick==='oss' ? str('Keep OSS, including the conjecture and its revision.','保留 OSS 的完整回答，包括猜想和修正。') : str('Keep the direct proof from V4Pro.','保留 V4Pro 的直接证明。')],
        [11, () => str('Choose one response for each of 420,273 questions.','对 420,273 道题逐题做出选择。')],
        [13.3, () => str('Replace a random subset of V4Pro proofs with OSS proofs.','随机抽一部分题，用 OSS 的回答替换 V4Pro 的回答。')],
        [16.1, () => str('At '+state.mix+'% OSS, the HMMT score is '+scores[state.mix]+'%. V4Pro alone scores 65.44%.','OSS 占 '+state.mix+'% 时，HMMT 为 '+scores[state.mix]+'%。纯 V4Pro 为 65.44%。')],
        [19.5, () => str('Both proofs score 0.90 for method fit. Only OSS tests for a second root.','两份证明的方法匹配分同为 0.90，只有 OSS 检验了多根猜想。')],
        [22.5, () => state.metric==='method' ? str('Method fit improves, but the share of hypothesis steps falls.','方法匹配分提高，假设步骤占比降低。') : str('The share with no flagged errors rises as the share of hypothesis steps falls.','步骤标注零错的回答更多，提出假设的步骤占比更低。')],
        [27.5, () => str('Can we keep the reasoning sound and bring back exploration?','能否在保持推导可靠的同时，补回检验猜想的过程？')],
        [31.4, () => state.replacement==='hypothesis' ? str('Hypothesis steps rise from 4.85% to 6.08% of a math response, on average.','数学回答中，假设步骤的平均占比从 4.85% 升至 6.08%。') : str('The share with no flagged errors rises to 81.91%.','步骤标注零错的回答占比升至 81.91%。')],
        [35.15, () => str('Both use 20% OSS. Fewer than half of those questions overlap.','同样选用 20% 的 OSS 回答，两种规则选中的题目重合不到一半。')],
        [39.5, () => str('SSR describes one step by its skill, state and route.','SSR 用技能、状态和推理路线描述每一步。')],
        [42.5, () => str('Count a pattern once per question, even when it repeats.','同一模式在一道题上出现多次，也只计一次。')],
        [45, () => str('At ≥ '+state.threshold+' questions, the random mix covers '+coverage[state.threshold]+' more patterns on average.','以至少覆盖 '+state.threshold+' 道题为门槛，随机混配平均多覆盖 '+coverage[state.threshold]+' 种模式。')],
        [48.5, () => str('Both students train for 153 updates. The baseline uses a random 80:20 mix.','两组都训练 153 步，对照组使用随机 8∶2 混配。')],
        [51.25, () => { const [mix,diverse] = results[state.benchmark];
            return str('Diversity-first scores '+diverse+'% on '+state.benchmark+', versus '+mix+'% for random mixing.',state.benchmark+' 上，多样性优先为 '+diverse+'%，随机混配为 '+mix+'%。'); }],
        [54.2, () => { const [,,n,up,tie,down] = results[state.benchmark];
            return str('Of '+n+' questions, '+up+' improve, '+tie+' tie and '+down+' decline.',n+' 道题中，'+up+' 道成功率提高，'+tie+' 道持平，'+down+' 道降低。'); }],
        [57.5, () => str('The rules differ on 2,760 questions. Which detours help the next step?','两种规则在 2,760 道题上选了不同回答。一次探索能为后续推导提供什么？')]
    ];

    let chapter = -1;
    let playing = !motion.matches;
    let inView = false;
    const syncMusic = window.filmMusic(speed, 'assets/reasoning-traces.m4a?v=25de2071',
        () => state.progress * duration, () => inView && !document.hidden && playing, () => rates[rate]);
    let frame = 0;
    let previous = 0;
    const stamp = value => Math.floor(value / 60) + ':' + String(Math.floor(value) % 60).padStart(2, '0');

    function textOpacity(t, from, until, width) {
        const edge = Math.min(from === 0 ? 1 : (t - from) / width,
            until === duration ? 1 : (until - t) / width);
        const f = Math.max(0, Math.min(1, edge));
        return f * f * (3 - 2 * f);
    }
    function draw() {
        const t = state.progress * duration;
        const next = parts.findLastIndex(part => part.start <= t + 1e-8);
        const part = parts[next];
        if (next !== chapter) {
            chapter = next;
            title.textContent = part.title;
            scope.innerHTML = part.scope;
            source.textContent = part.text;
            source.href = part.link;
            picker.value = String(next);
            chapters.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)));
            options.forEach(field => { field.hidden = field.dataset.options !== part.option; });
        }
        const cue = lines.findLastIndex(line => line[0] <= t + 1e-8);
        const line = lines[cue][1]();
        if (caption.textContent !== line) caption.textContent = line;
        const fade = textOpacity(t, part.start, parts[next + 1]?.start ?? duration, .42);
        title.style.opacity = scope.style.opacity = String(fade);
        caption.style.opacity = String(textOpacity(t, lines[cue][0], lines[cue + 1]?.[0] ?? duration, .25));
        if (!range.matches(':active')) range.value = Math.round(t * 100);
        range.style.setProperty('--played', (state.progress * 100) + '%');
        const clock = stamp(t/rates[rate]);
        range.setAttribute('aria-valuetext', clock + ', ' + chapters[chapter].textContent);
        time.textContent = clock + ' / ' + stamp(duration/rates[rate]);
        const i = Math.max(1,frames.findIndex(([at]) => at >= t));
        const [a,start] = frames[i-1], [b,end] = frames[i];
        const u = (t-a)/(b-a);
        const scene = start + (end-start)*u*u*(3-2*u)
            + (b-a)*u*(1-u)*((1-u)*speeds[i-1] - u*speeds[i]);
        window.drawTraceFilm(canvas,state,scene);
    }
    speed.addEventListener('click', () => {
        rate = (rate+1)%rates.length;
        speed.textContent = rates[rate]+'×';
        syncMusic();
        draw();
    });
    function updatePlay() {
        syncMusic();
        const label = playing ? str('Pause animation','暂停动画') : state.progress === 1 ? str('Replay animation','重播动画') : str('Play animation','播放动画');
        play.setAttribute('aria-label', label);
        play.title = label;
        play.querySelector('path').setAttribute('d', playing ? 'M3 2H6.5V14H3ZM9.5 2H13V14H9.5Z' : 'M4 2L14 8L4 14Z');
    }
    function animate(now) {
        frame = 0;
        if (!inView || document.hidden || !playing) { previous = 0; return; }
        if (previous) state.progress = Math.min(1, state.progress + rates[rate] * (now - previous) / (duration * 1000));
        previous = now;
        draw();
        if (state.progress === 1) { playing = false; updatePlay(); }
        else frame = requestAnimationFrame(animate);
    }
    function schedule() {
        syncMusic();
        if (!frame && inView && !document.hidden && playing) frame = requestAnimationFrame(animate);
    }
    function hold() {
        playing = false;
        cancelAnimationFrame(frame);
        frame = previous = 0;
        updatePlay();
    }
    const overlay = film.querySelector('.film-transition');
    let dissolve;
    function seekTo(seconds, soften = false) {
        hold();
        if (dissolve) dissolve.cancel();
        if (soften && !motion.matches && canvas.width > 0) {
            overlay.width = canvas.width;
            overlay.height = canvas.height;
            overlay.getContext('2d').drawImage(canvas, 0, 0);
            dissolve = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out' });
        }
        state.progress = Math.max(0, Math.min(1, seconds / duration));
        updatePlay();
        draw();
    }
    function jump(index) {
        seekTo(parts[index].seek, true);
        status.textContent = parts[index].title + ' ' + caption.textContent;
    }
    chapters.forEach((button, i) => button.addEventListener('click', () => jump(i)));
    picker.addEventListener('change', () => jump(Number(picker.value)));
    play.addEventListener('click', () => {
        if (playing) { hold(); return; }
        if (state.progress >= 1) state.progress = 0;
        playing = true;
        previous = 0;
        updatePlay();
        schedule();
    });
    range.addEventListener('input', () => seekTo(Number(range.value) / 100));
    range.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        seekTo(state.progress * duration + rates[rate] * (event.key === 'ArrowRight' ? 1 : -1));
    });
    film.addEventListener('focusin', event => {
        if (event.target.matches('input, select, .film-source')) hold();
    });
    film.querySelector('.film-explore').addEventListener('change', event => {
        const input = event.target;
        const key = input.closest('fieldset').dataset.options;
        state[key] = key === 'threshold' || key === 'mix' ? Number(input.value) : input.value;
        seekTo(parts[chapter].seek, true);
        status.textContent = input.parentElement.textContent.trim() + '. ' + caption.textContent;
    });
    motion.addEventListener('change', () => { hold(); draw(); });
    document.addEventListener('visibilitychange', () => { previous = 0; schedule(); });
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; previous = 0; schedule(); }).observe(film);
    document.fonts.ready.then(draw);
    new ResizeObserver(draw).observe(canvas);
    film.classList.add('film-ready');
    film.querySelector('.film-console').hidden = false;
    draw();
    updatePlay();
})();

(() => {
    function openPanel(hash) {
        const panel = document.getElementById(hash.slice(1))?.closest('details:not(.compact-nav)');
        if (panel) panel.open = true;
    }
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#app-"]');
        if (link) openPanel(link.hash);
    });
    addEventListener('hashchange', () => openPanel(location.hash));
    openPanel(location.hash);
})();
