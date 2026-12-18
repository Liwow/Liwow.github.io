(() => {
    'use strict';

    const paper = '#f1efe7';
    const grain = document.createElement('canvas');
    grain.width = grain.height = 36;
    const grainInk = grain.getContext('2d');
    grainInk.fillStyle = 'rgba(255,255,255,.8)';
    grainInk.beginPath();
    grainInk.arc(18, 18, 1.4, 0, 2 * Math.PI);
    grainInk.fill();
    const lerp = (start, end, fraction) => start + (end - start) * fraction;
    function ease(start, end, time) {
        const f = Math.max(0, Math.min(1, (time - start) / (end - start)));
        return f * f * (3 - 2 * f);
    }


    // 按弧长采样，两个笔尖即使经过回环也会连续移动。
    function proofRoute(segments) {
        const points = [[84, 158]];
        const lengths = [0];
        for (const [cx, cy, dx, dy, ex, ey] of segments) {
            const [x, y] = points.at(-1);
            for (let k = 1; k <= 26; k++) {
                const u = k / 26, v = 1 - u;
                const px = v**3*x + 3*v*v*u*cx + 3*v*u*u*dx + u**3*ex;
                const py = v**3*y + 3*v*v*u*cy + 3*v*u*u*dy + u**3*ey;
                const prior = points.at(-1);
                lengths.push(lengths.at(-1) + Math.hypot(px - prior[0], py - prior[1]));
                points.push([px, py]);
            }
        }
        let i = 1;
        return Array.from({length: 145}, (_, n) => {
            const d = lengths.at(-1) * n / 144;
            while (i < points.length - 1 && lengths[i] < d) i++;
            const f = (d - lengths[i-1]) / (lengths[i] - lengths[i-1]);
            return [lerp(points[i-1][0], points[i][0], f), lerp(points[i-1][1], points[i][1], f)];
        });
    }
    const proofRoutes = [
        proofRoute([[148,158,172,87,253,87], [357,87,411,106,456,135], [478,150,493,158,511,158]]),
        proofRoute([[152,158,165,222,245,222], [299,222,307,166,341,168], [389,171,359,244,324,217],
            [292,192,315,173,350,190], [404,215,441,217,471,181], [483,166,496,158,511,158]]),
    ];
    const teachers = ['V4Pro', 'OSS'];
    const teacherKeys = ['v4', 'oss'];
    const shares = [0,20,50,80,100];
    const hmmt = [65.44,69.41,69.89,69.41,64.97];

    function drawFirstActs(g, t, state) {
        const { ink, muted, green, orange, blue, hair, small, text, line, dot } = g;
        const move = (a,b) => ease(a,b,t);
        const label = (value,x,y,size,color,alpha,max=700) =>
            text(value,x,y,{size,color,alpha,max,align:'center',serif:true});
        const colors = [green,orange];
        const pair = move(9.25,11.85);
        const shrink = move(15.15,18.5);
        const chart = move(19.4,22.2);
        const back = move(27,29.6);
        const score = move(31.6,33.4);
        const revisit = t >= 27;
        const z = revisit ? 1-back : shrink;
        const show = (1-z)*(1-score);
        const names = (1-move(14.9,16.25)+move(28.45,29.4))*(1-move(31.5,32.45));
        const choice = revisit ? 'both' : state.pick;
        const focus = pair>.5 ? choice : state.teacher;
        const end = lerp(520,475,pair);
        const origin = 73;
        if (show>0) {
            proofRoutes.forEach((route,row) => {
                const key = teacherKeys[row], sign = row ? 1 : -1;
                const color = colors[row], chosen = key===focus;
                const alpha = chosen || focus==='both' ? 1 : .25;
                const points = route.map(([x,y],i) => {
                    const u = i/144;
                    const horizontal = origin+(x-84)*(end-origin)/427;
                    const vertical = y+pair*sign*54*ease(.55,1,u);
                    return [lerp(horizontal,46+u*94,z),lerp(vertical,64+row*42,z)];
                });
                const run = 144*(.08+.92*move(0,row?8.5:6.4));
                const tip = Math.min(143,Math.floor(run)), u = run-tip;
                const x = lerp(points[tip][0],points[tip+1][0],u);
                const y = lerp(points[tip][1],points[tip+1][1],u);
                const a = show*alpha;
                line(points,color,a*.49,1.55);
                const written = [...points.slice(0,tip+1),[x,y]];
                line(written,color,.07*a,9);
                line(written,color,a,2.1);
                for (const i of (row ? [36,70,119] : [54,106])) {
                    const [px,py] = points[i];
                    const reach = ease(i-3,i+3,run);
                    dot(px,py,4.4,color,a,true);
                    dot(px,py,2.3,color,a*reach);
                }
                const [tx,ty] = points[Math.floor(144*((t*.27+row*.3)%1))];
                if (run<144) {
                    dot(x,y,12,color,.12*a);
                    dot(x,y,5,color,a,true);
                    dot(x,y,3,color,a);
                } else {
                    dot(tx,ty,4,color,a);
                    dot(tx,ty,1.4,paper,a);
                }
                const main = names*alpha;
                const top = row ? 264 : 40;
                label(teachers[row],154,top,26,color,main,118);
                label(row?'145 steps':'33 steps',270,top+1,17,muted,main,102);
                label(row ? 'Test a second root' : 'Direct proof',431,top,18,color,main*(1-pair),176);
                if (pair>0) {
                    const weight = names*pair;
                    const py = 158+sign*54;
                    dot(end,py,5,color,a*pair,true);
                    if (revisit) {
                        line([[end+7,py],[558,py]],color,weight,1.6);
                        label('0.90',611,py,31,color,weight,110);
                    } else {
                        const join = Array.from({length:36},(_,j)=>{
                            const p = j/35;
                            return [end+8+p*141,lerp(py,158,p*p*(3-2*p))];
                        });
                        line(join,color,a*pair,chosen?3:1.8,chosen?[]:[4,5]);
                        const [jx,jy] = join[Math.floor((t*.6%1)*35)];
                        dot(jx,jy,3.7,color,a*pair);
                    }
                }
            });
            dot(lerp(origin,46,z),lerp(158,64,z),7,ink,show,true);
            dot(lerp(origin,46,z),lerp(158,64,z),2.6,ink,show);
            label('Query',origin,191,18,muted,names,113);
            const intro = names*(1-pair);
            if (intro>0) {
                const join = move(6,8.6);
                line([[520,158],[607,158]],muted,intro,.95);
                line([[520,158],[520+87*join,158]],ink,intro,2);
                dot(520,158,4,ink,intro,true);
                label('Monotonicity',543,105,17,muted,intro,142);
                dot(643,158,small?32:40,green,.075*intro*join);
                dot(643,158,small?28:34,ink,intro,true);
                text('x = 1',643,158,{align:'center',serif:true,italic:true,alpha:intro,size:25,max:57});
                label('Revise',464,227,16,orange,intro*move(4.5,6.4),100);
            }
            if (pair>0) {
                const a = names*pair;
                if (revisit) {
                    label('Method fit',611,48,19,muted,a,163);
                    line([[565,158],[591,158]],hair,a,1.2);
                    line([[631,158],[657,158]],hair,a,1.2);
                    label('=',611,158,24,muted,a);
                } else {
                    const c = choice==='both' ? ink : colors[teacherKeys.indexOf(choice)];
                    dot(629,158,27,c,.09*a);
                    dot(629,158,19,c,a,true);
                    dot(629,158,8,c,a);
                    label('One response',614,91,20,ink,a,178);
                    label(choice==='both' ? 'SFT' : teachers[teacherKeys.indexOf(choice)],629,217,23,c,a,135);
                }
            }
        }
        const shelf = shrink*(1-back);
        if (shelf>0) {
            const count = Number(state.mix)/10;
            const order = [4,7,1,6,9,0,5,3,8,2];
            const a = move(16.4,18.1)*(1-move(27,28.2));
            label('Fixed queries',164,29,22,ink,a,243);
            for (let i=0; i<10; i++) {
                const rank = order.indexOf(i);
                const show = move(15.8+i*.18,17+i*.18)*(1-back);
                const f = rank<count ? move(19.25+rank*.12,20.7+rank*.12) : 0;
                const x = 46+138*Math.floor(i/5), y = 67+42*(i%5);
                dot(x,y,3.4,ink,show,true);
                for (const row of [0,1]) {
                    const opacity = show*(row?f:1-f);
                    if (!opacity) continue;
                    const points = proofRoutes[row].map(([px,py])=>[x+7+(px-84)*.215, y+(py-158)*.134]);
                    line(points,colors[row],opacity,2);
                    dot(...points[Math.floor((t*.38+i*.153)%1*144)],2.9,colors[row],opacity);
                }
            }
            label((100-10*count)+'% V4Pro',96,273,17,green,a*chart,137);
            label(10*count+'% OSS',239,273,17,orange,a*chart,123);
            line([[321,35],[321,277]],hair,a,.75);
            const scale = a*(1-move(19.45,20.7));
            label('420,273',508,99,41,ink,scale);
            label('training questions',508,145,20,muted,scale,265);
            line([[379,186],[637,186]],hair,scale,5);
            line([[379,186],[379+258*382333/420273,186]],blue,scale,5);
            label('Math   382,333',508,226,17,ink,scale,240);
            label('STEM   37,940',508,260,17,muted,scale,240);
            const mix = chart*(1-back);
            if (mix>0) {
                const selected = shares.indexOf(Number(state.mix));
                const y = n => 226-(n-64)*22;
                const pts = shares.map((n,i)=>[390+261*n/100,y(hmmt[i])]);
                label('HMMT',426,38,22,ink,mix,120);
                label(hmmt[selected].toFixed(2)+'%',608,37,30,blue,mix,153);
                for (const n of [65,67.5,70]) {
                    line([[390,y(n)],[651,y(n)]],hair,mix,.9);
                    if (n!==67.5) label(n+'%',357,y(n),14,muted,mix,53);
                }
                const f = move(20.2,23.1);
                const path = pts.map(([px,py])=>[px,lerp(204,py,f)]);
                line(path,blue,mix,2);
                path.forEach(([px,py],i)=>{
                    if (i===selected) {
                        line([[px,py],[px,225]],blue,mix*.5,1,[3,4]);
                        dot(px,py,12,blue,mix*.14);
                    }
                    dot(px,py,i===selected?5.5:3.7,blue,mix,i!==selected);
                    label(shares[i],px,241,15,muted,mix,46);
                });
                label('OSS share (%)',517,277,17,muted,mix,245);
            }
        }
        if (score>0) {
            const end = move(37,39.45);
            const method = state.metric==='method';
            const a = score*(1-end);
            label('Random mix',359,35,19,muted,a,160);
            label('Rubric',600,35,19,blue,a,128);
            const rows = [
                [method?'Method fit':small?'Error-free':'No flagged errors',method?'0.9431':'75.98%',method?'0.9501':'80.81%',green],
                ['Hypothesis steps','5.49%','4.85%',orange],
                ['HMMT','69.41%','67.99%',blue]
            ];
            rows.forEach(([name,from,to,c],i)=>{
                const f = move(32.3+i*1.1,33.7+i*1.1);
                const y = 91+82*i;
                const x = lerp(438,515,f);
                label(name,139,y,22,ink,a,213);
                const step = (i ? 1 : -1)*15;
                label(from,359,y-step,23,muted,a,121);
                line([[438,y-step],[515,y+step]],hair,a,.9);
                const py = y-step+2*f*step;
                line([[438,y-step],[x,py]],c,a*f,2.4);
                dot(438,y-step,4,c,a,true);
                dot(x,py,4.8,c,a*f);
                label(to,604,y+step,26,c,a*f,131);
                if (i===0) {
                    line([[lerp(438,94,end),lerp(y-step,150,end)],[lerp(x,324,end),lerp(py,150,end)]],blue,end,2.1);
                    dot(lerp(438,94,end),lerp(y-step,150,end),4,blue,end);
                }
            });
        }
    }


    function drawLastActs(g, t, state) {
        const { ink, muted, blue, orange, green, hair, text, line, dot, lerp } = g;
        const step = (a, b) => g.ease(a, b, t);
        const label = (str, x, y, opt = {}) => text(str, x, y, { align: 'center', size: 18, serif: true, ...opt });
        const open = step(40, 41.5);
        const write = step(41.2, 45.1);
        const settle = step(44.7, 46.4);
        const read = step(46, 48.1);
        const zoom = step(52.1, 53.4);
        const unpack = step(52.6, 54.0);
        const collapse = step(54.8, 56.4);
        const spread = step(55.9, 58.1);
        const chart = step(58.0, 60.0);
        const transfer = step(63.5, 66.7);
        const arcY = u => 186 + (1 - settle * .63) * (46 * Math.sin(Math.PI * u) - 17 * Math.sin(2 * Math.PI * u));

        if (read < 1) {
            const a = 1 - read;
            const y = lerp(150, 99, open);
            const x = lerp(94, 106, open);
            const width = lerp(324, 610, open);
            const take = settle*(1-read);
            line([[x,y],[width,y]],blue,a*(1-.75*take),2.1);
            dot(width,y,4.5,blue,a*(1-.75*take),true);
            dot(x, y, lerp(3.2, 4.5, open), blue, a);
            label('Reliable proof',x,y-25,{alpha:a*open,size:21,align:'left',color:blue});
            label('Same query',610,74,
                { alpha: a * open, align: 'right', size: 17, color: muted });
            const trace = Array.from({ length: 60 }, (_, i) => {
                const u = write * i / 59;
                return [106 + u * 504, arcY(u)];
            });
            line([[106, y + 5], [106, arcY(0)]], hair, open * a, 1, [3, 4]);
            line(trace,orange,a*open*.1,9);
            line(trace,orange,a*open,2.3);
            dot(106,arcY(0),4,orange,a*open,true);
            label('Alternative proof', 106, 158,
                { alpha: a * open, size: 18, align: 'left', color: orange });
            [.35, .62, 1].forEach((u, i) => {
                const visible = g.ease(u - .13, u, write) * a;
                const x = 106 + u * 504;
                const y = arcY(u);
                dot(x, y, 3.7, orange, visible, true);
                label(['Hypothesis', 'Probe', 'Revise'][i], x, y + 28,
                    { alpha: visible, size: g.small ? 17 : 18, color: ink });
            });
            label('Replace the full response',358,280,{alpha:a*settle,size:20,color:orange});
        }
        const numbers = step(47.0, 48.3) * (1 - step(49.7, 50.25));
        if (numbers > 0) {
            const a = numbers;
            const before = 358;
            const after = 591;
            label('Math responses',358,45,{alpha:a,size:25});
            label('Rubric',before,98,{alpha:a,size:18,color:blue,max:156});
            label('With exploration',after,98,{alpha:a,size:18,color:green,max:200});
            line([[51, 132], [664, 132]], hair, a, 1);
            const rows = [
                [g.small ? 'Zero errors' : 'Zero annotated errors', '80.81%', '81.91%'],
                [g.small ? 'Hypotheses' : 'Hypothesis steps', '4.85%', '6.08%'],
            ];
            rows.forEach(([name, from, to], i) => {
                const top = 166 + 77*i;
                const active = (state.replacement === 'hypothesis') === Boolean(i);
                text(name,46,top,{alpha:a,serif:true,size:19,max:220,color:active ? ink : muted});
                label(from,before,top,{alpha:a,size:26,serif:true,max:132});
                const f = step(47.1+i*.5,48.5+i*.5);
                line([[438,top],[438+66*f,top]],active?green:hair,a,1.6);
                dot(438+66*f,top,3.8,active?green:muted,a);
                label(to, after, top, { alpha: a*f, size: 28, max:152, serif: true, color: active ? green : ink, weight: active ? 700 : 400 });
            });
            line([[51, 284], [664, 284]], hair, a);
        }
        // 保持两组题数相等，用重合的色带表示两种规则都交给 OSS 的题。
        const quota = step(49.95, 50.5) * (1 - step(52.05, 52.8));
        if (quota > 0) {
            const shift = step(50.3, 51.45);
            const overlap = 35379 / 76466;
            const width = 367, left = 266;
            const cut = left + width * overlap;
            label('OSS on 20% of math questions',358,33,{alpha:quota,size:23});
            for (const i of [0,1]) {
                const y = 98 + 111*i;
                const tint = i ? green : blue;
                text(i ? 'Exploration' : 'Score gap',40,y-12,{alpha:quota,size:19,color:tint,serif:true,max:188});
                text('76,466 questions',40,y+13,{alpha:quota,size:16,color:muted,max:190});
                line([[left,y],[cut,y]],tint,quota,12);
                line([[cut,y],[left+width,y]],tint,quota*(1-.77*shift),12);
            }
            for (let j=0;j<28;j++) {
                const x = lerp(left,cut,j/27);
                line([[x,98],[x,98+111*shift]],green,quota*.13,5);
            }
            label('46.27% shared',lerp(left,cut,.5),154,{alpha:quota*shift,size:19,color:ink,max:158});
            label('HMMT     69.41%   →   71.03%',358,269,{alpha:quota*shift,size:25,color:green});
        }
        // 用定位圈把示意探索的一步引向 SSR 标注，随后只按题计数。
        if (t < 54.65) {
            const x = lerp(lerp(106 + 504 * write, 490, read), 358, zoom);
            const y = lerp(lerp(arcY(write), 137, read) - 28 * Math.sin(Math.PI * read), 112, zoom);
            const radius = lerp(4.5, 10, zoom) * (1 - .48 * unpack);
            const opacity = open * (1-read+zoom) * (1-step(53,54));
            dot(x, y, radius, orange, opacity, true);
            dot(x, y, 2.6, orange, opacity);
        }
        if (t >= 51.4 && chart < 1) {
            const legend = step(52.75,54) * (1-step(57.8,58.9));
            const xMarks = [128, 358, 588];
            const names = [['Skill', 'Substitute x = 1'], ['State', 'Candidate root'], ['Route', 'Use equation']];
            line([[lerp(358, 128, unpack), 112], [lerp(358, 588, unpack), 112]], hair, legend, 1.1);
            names.forEach(([name, detail], i) => {
                const x = lerp(358, xMarks[i], unpack);
                const tint = [green,blue,orange][i];
                dot(x,112,9,tint,legend,true);
                dot(x,112,4,tint,legend);
                label(name, x, 78, { alpha: legend * g.ease(.68, 1, unpack), size: 23, color:tint, serif: true });
                label(detail, x, 140, { alpha: legend * g.ease(.78, 1, unpack), size: 17, max:211, color: muted });
            });
            const repeats = step(53.4, 54.3) * (1 - chart);
            const one = step(55.5, 56.4);
            [0, 1, 2].forEach(i => {
                const x = lerp(297 + i * 61, 358, collapse);
                const y = lerp(205 - 16 * Math.sin(Math.PI * collapse), 202, collapse);
                line([[x, y + 8], [358, 224]], hair, repeats * (1 - one) * .62, 1);
                dot(x, y, 3.5, blue, repeats * (1 - one));
            });
            for (const i of [-2, -1, 0, 1, 2]) {
                const x = 358 + i * 95 * spread;
                const y = 202 - 11 * Math.sin(Math.PI * spread);
                const alpha = repeats * one * (i ? spread : 1);
                line([[358,157],[x,y-10]],blue,alpha*.44,1.2);
                line([[x, y + 7], [x, y + 18]], hair, alpha, 1);
                dot(x, y, 6, blue, alpha, true);
                dot(x, y, 2.6, blue, alpha);
                label('Q' + (i + 3), x, y + 34, { alpha: alpha * step(57.0, 58.1), size: 14, color: muted });
            }
            label('Repeated steps on one question', 358, 256, { alpha: repeats * (1 - step(55.2, 55.75)), size: 18 });
            label('One count per question', 358, 274, { alpha: repeats * step(55.8, 56.5), size: 18 });
        }

        if (chart > 0 && transfer < 1) {
            const threshold = Number(state.threshold ?? 20);
            const pairs = supportedPatternDraws[threshold] || supportedPatternDraws[20];
            const mean = i => pairs.reduce((sum, pair) => sum + pair[i], 0) / pairs.length;
            const avg = [mean(0), mean(1)];
            const a = step(58.65,59.9)*(1-step(63.4,65.1));
            const fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
            [169, 542].forEach((x, i) => {
                const color = i ? blue : orange;
                label(i ? 'Random mix' : 'Quality rubric', x, 43, { alpha: a, size: 16, color });
                label(fmt(avg[i]), x, 81, { alpha: a, size: 34, serif: true, color });
            });
            label('Patterns on ≥ ' + threshold + ' questions',358,129,{alpha:a,size:18,color:muted});
            label('+'+(avg[1]-avg[0]).toFixed(1),358,80,{alpha:a*step(59.2,60.4),size:24,color:green});
            const gaps = pairs.map(([rubric, mix]) => mix - rubric);
            const min = Math.min(...gaps), max = Math.max(...gaps);
            const gapY = val => 237 - 61 * (val - min) / (max - min);
            const ruled = gapY(avg[1] - avg[0]);
            const enter = step(58.7, 60.65);
            line([[102, ruled], [617, ruled]], muted, a * .65, 1, [3, 4]);
            text('+' + max, 85, 176, { alpha: a, align: 'right', size: 13, color: muted });
            text('+' + min, 85, 237, { alpha: a, align: 'right', size: 13, color: muted });
            gaps.forEach((value, i) => {
                const local = g.ease(i / 65, .5 + i / 65, enter);
                const px = 105 + 507 * i / 31;
                const x = lerp(358, px, local);
                const y = lerp(200, gapY(value), local);
                line([[x, ruled], [x, y]], blue, a * local * .3, 1.4);
                dot(x, y, 3.5, blue, chart * (1 - transfer) * local);
            });
            label(g.small ? 'Extra patterns · 32 matched draws' : 'Extra patterns in the random mix across 32 matched draws', 358, 282,
                { alpha: a, size: 16, color: muted });
        }
        const test = step(64.5, 66.8);
        if (!test) return;
        const results = {
            HMMT: [2.935606, 1.136364, 5.113636, '33 questions × 32 attempts', 3, 15, 15],
            GPQA: [3.535354, -2.020202, 9.090909, '198 questions', 12, 167, 19],
            IMO: [-3, -7.25, 1.25, '400 questions', 42, 328, 30],
        };
        const benchmark = state.benchmark || 'HMMT';
        const [delta, lo, hi, cohort, ...counts] = results[benchmark];
        const signed = n => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2);
        const pos = n => 358 + 25.7 * n;
        const lift = step(70.2, 72.6);
        const measure = step(65.75, 68.4);
        const y = lerp(178, 125, lift);
        const mid = lerp(358, pos(delta), measure);
        const left = lerp(358, pos(lo), measure), right = lerp(358, pos(hi), measure);
        const color = delta < 0 ? orange : green;
        label(benchmark + ' · ' + cohort, 358, lerp(48, 25, lift), { alpha: test, size: 18, color: muted });
        label(signed(delta) + ' pp', 358, lerp(103, 71, lift), { alpha: test * measure, size: 43, serif: true, color });
        const axis = lerp(26, 257, test);
        line([[358 - axis, y], [358 + axis, y]], hair, test, 1.1);
        [-10,-5,0,5,10].forEach(n => {
            const x = pos(n);
            line([[x, y + 6], [x, y + 12]], hair, test, 1);
            label(n === 0 ? '0' : n > 0 ? '+' + n : '−' + Math.abs(n), x, y + 26, { alpha: test, size: 14, color: muted });
        });
        line([[358, y - 20], [358, y + 12]], muted, test, 1, [2,3]);
        line([[left,y], [right,y]], color, test, 3.5);
        [left,right].forEach(x => line([[x,y-6], [x,y+6]], color, test, 1.3));
        dot(mid,y,14,color,test*.13);
        dot(mid,y,6,color,test);
        label('95% paired CI  [' + signed(lo) + ', ' + signed(hi) + ']', 358, y + 59, { alpha: measure * test, size: 18, color: muted });
        const questionReveal = step(71.5, 75.7);
        const total = counts.reduce((sum,n) => sum+n, 0);
        if (!questionReveal) return;
        let offset = 0;
        counts.forEach((count,group) => {
            const color = [orange,'#858a7b',green][group];
            if (benchmark === 'HMMT') {
                for (let i=0; i<count; i++) {
                    const placement = (offset+i+.5)/total;
                    const f = g.ease(71.4+placement*1.0,74.5+placement*1.0,t);
                    const x = lerp(mid,100+placement*516,f);
                    const py = lerp(y,242,f) - (12+18*placement)*Math.sin(Math.PI*f);
                    dot(x, py, g.small ? 3.4 : 4.2, color, f, group === 1);
                }
            } else {
                const l = lerp(mid,100+516*offset/total,questionReveal);
                const r = lerp(mid,100+516*(offset+count)/total,questionReveal);
                const py = lerp(y,242,questionReveal);
                if (r-l>3) line([[l+1.5,py],[r-1.5,py]],color,questionReveal,7);
            }
            offset += count;
            label(count+' '+['declined','tied','improved'][group],148+group*210,279,
                { alpha: step(74.0,75.6), size: g.small ? 17 : 19, color, weight: 600 });
        });
    }


    window.drawTraceFilm = (canvas, state, t) => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        const dpr = Math.max(1.5, window.devicePixelRatio);
        if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
        if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, w, h);
        const sx = w / 716;
        const sy = h / 310;
        const small = w < 510;
        const scale = Math.min(1.12, Math.max(.63, sx));
        const ink = '#272d2c';
        const grid = ctx.createPattern(grain, 'repeat');
        const pitch = Math.max(10, 16 * scale);
        grid.setTransform(new DOMMatrix().scale(pitch / 36));
        ctx.fillStyle = grid;
        ctx.fillRect(0, 0, w, h);
        const wash = ctx.createRadialGradient(w*.49,h*.34,0,w*.49,h*.34,w*.56);
        wash.addColorStop(0,'#ffffff70');
        wash.addColorStop(1,'#ffffff00');
        ctx.fillStyle = wash;
        ctx.fillRect(0,0,w,h);
        const edge = ctx.createLinearGradient(0, 0, 0, h);
        edge.addColorStop(0, paper);
        edge.addColorStop(.14, 'rgba(241,239,231,0)');
        edge.addColorStop(.86, 'rgba(241,239,231,0)');
        edge.addColorStop(1, paper);
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, h);
        let layer = 1;
        const g = {
            small, ink, paper, green: '#287568', orange: '#b6583c', blue: '#496f81',
            muted: '#525d57', hair: '#bdc2b7', ease, lerp,
            text(value, x, y, { size = 14, color = ink, alpha = 1, align = 'left', serif = false, italic = false, weight = 400, max = 700 } = {}) {
                if (alpha * layer < .012) return;
                ctx.globalAlpha = Math.min(1, alpha * layer);
                ctx.font = (italic ? 'italic ' : '') + weight + ' ' + Math.max(10, size * scale) + 'px ' + (serif ? 'Concrete, Georgia, serif' : 'system-ui, sans-serif');
                ctx.textBaseline = 'middle';
                ctx.textAlign = align;
                ctx.fillStyle = color;
                ctx.fillText(value, x * sx, y * sy, max * sx);
            },
            line(points, color = ink, alpha = 1, width = 1, dash = []) {
                if (alpha * layer < .01 || !points.length) return;
                ctx.globalAlpha = Math.min(1, alpha * layer);
                ctx.strokeStyle = color;
                ctx.lineWidth = width * Math.max(.76, scale);
                ctx.lineJoin = ctx.lineCap = 'round';
                ctx.setLineDash(dash);
                ctx.beginPath();
                ctx.moveTo(points[0][0] * sx, points[0][1] * sy);
                for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0] * sx, points[i][1] * sy);
                ctx.stroke();
            },
            dot(x, y, radius, color = ink, alpha = 1, hollow = false) {
                if (alpha * layer < .01) return;
                ctx.globalAlpha = Math.min(1, alpha * layer);
                ctx.beginPath();
                ctx.arc(x * sx, y * sy, radius * scale, 0, 2 * Math.PI);
                ctx.fillStyle = hollow ? paper : color;
                ctx.fill();
                if (hollow) {
                    ctx.setLineDash([]);
                    ctx.lineWidth = 1.35 * scale;
                    ctx.strokeStyle = color;
                    ctx.stroke();
                }
            },
            rect(x, y, width, height, { fill, stroke, alpha = 1, radius = 0, width: lineWidth = 1 } = {}) {
                if (alpha * layer < .01) return;
                ctx.globalAlpha = Math.min(1, alpha * layer);
                ctx.beginPath();
                ctx.roundRect(x * sx, y * sy, width * sx, height * sy, radius * scale);
                if (fill) { ctx.fillStyle = fill; ctx.fill(); }
                if (stroke) {
                    ctx.setLineDash([]);
                    ctx.strokeStyle = stroke;
                    ctx.lineWidth = lineWidth * scale;
                    ctx.stroke();
                }
            },
        };
        const outro = ease(76.3, 77.9, t);
        const handoff = ease(39.4, 40.6, t);
        if (handoff < 1) {
            layer = 1 - handoff;
            drawFirstActs(g, t, state);
        }
        if (handoff > 0 && outro < 1) {
            layer = handoff * (1 - outro);
            drawLastActs(g, t, state);
        }
        // 回到开场的双路径。这次两条线同色，表示教师相同。
        if (outro > 0) {
            layer = outro;
            const open = ease(76.6, 79.1, t);
            const finish = ease(78.2, 79.7, t);
            for (const [i, route] of proofRoutes.entries()) {
                const points = route.map(([x,y]) => [x+16, 147+(y-158)*open]);
                const tip = Math.floor(144 * open);
                g.line(points,g.blue,.23,1.4);
                g.line(points.slice(0,tip+1),g.blue,1,2.2);
                g.dot(...points[tip],4.5,g.blue);
                g.text(i ? 'Recover after a detour' : 'Prioritize evidence',300,i?254:43,
                    {size:20,serif:true,alpha:open,align:'center',color:g.blue,max:298});
            }
            g.dot(100,147,6,g.blue,1,true);
            g.text('Same teacher',100,184,{size:16,align:'center',color:g.muted,max:144});
            g.line([[533,147],[610,147]],g.hair,finish,1.4);
            g.text('53.78%',607,108,{size:30,serif:true,align:'center',alpha:finish,color:g.green,max:157});
            g.text('changed',607,178,{size:17,align:'center',alpha:finish,color:g.muted});
            g.text('responses',607,202,{size:17,align:'center',alpha:finish,color:g.muted});
        }
        ctx.globalAlpha = 1;
    };
})();
