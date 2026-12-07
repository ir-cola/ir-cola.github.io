// ===== 隠しミニゲーム: ROCKET CLIMB =====
// ロケットを打ち上げて、燃料が尽きるまでにどこまで上へ行けるかを競う。
//
// 設計の軸（本人の指示）:
//   「長押ししたら加速してスコアが伸びるが操作が難しくなる。
//     チョン押しばかりだと安全だけどスコアは伸びない」
//   これを数値で成立させるため、
//     ・燃料は噴射中だけ減る                → 速いほど「燃料1あたりに進む距離」が伸びる
//     ・曲がる速さは速度が上がるほど鈍る    → 速いほど障害物を避けにくい
//   の2つを組み合わせている。どちらか片方だと駆け引きにならない。
(function () {
    'use strict';

    var modal = document.getElementById('game-modal');
    if (!modal) return;

    var canvas = document.getElementById('game-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = document.getElementById('game-overlay');
    var titleScreen = document.getElementById('game-title-screen');
    var pauseScreen = document.getElementById('game-pause-screen');
    var overScreen = document.getElementById('game-over-screen');
    var rankScreen = document.getElementById('game-ranking-screen');
    var finalScoreEl = document.getElementById('game-final-score');
    var nameInput = document.getElementById('game-name');
    var nameRow = document.getElementById('game-name-row');
    var submitBtn = document.getElementById('game-submit-btn');
    var skipBtn = document.getElementById('game-skip-btn');
    var rankList = document.getElementById('game-ranking-list');
    var rankBack = document.getElementById('game-ranking-back-btn');
    var startBtn = document.getElementById('game-start-btn');
    var modalClose = modal.querySelector('.modal-close');
    var modalBackdrop = modal.querySelector('.modal-backdrop');

    // START ボタンをコメントアウトしている間はミニゲームごと隠す（#minigame でも開かない）。
    // 戻すときは index.html のボタンのコメントを外すだけでよい。
    var gameHidden = !startBtn;

    // ===== 画面 =====
    var W = 400, H = 700;          // スマホくらいの縦長
    canvas.width = W;
    canvas.height = H;

    // ===== チューニング =====
    var ACCEL = 0.085;             // 噴射中の加速
    var DRAG = 0.028;              // 噴射していないときの減速
    var SPEED_MAX = 9.0;
    var TURN_BASE = 0.055;         // 止まっているときの旋回速度（rad/F）
    var TURN_FLOOR = 0.28;         // 最高速でも base の何割は曲がれるか
    var FUEL_MAX = 100;
    var FUEL_BURN = 0.075;         // 噴射1フレームあたり（≒22秒ぶん）
    var HULL_MAX = 100;            // 耐久は数値。ぶつかった速度に応じて削れる
    var IMPACT_BASE = 6;           // 衝突ダメージ = BASE + 速度 * K
    var IMPACT_K = 9.2;            //   → 全速(9.0)で約89、低速(2.0)で約24。全速衝突はほぼ即死
    var HIT_SPEED_MUL = 0.2;       // 衝突で速度が「著しく落ちる」
    var INVULN = 45;
    var ROCKET_R = 7;              // 当たり半径
    var PX_PER_M = 10;             // 10px = 1m
    var BAND = 150;                // 障害物をこの高さごとに生成
    var CAM_Y_RATIO = 0.62;        // ロケットを画面のどのあたりに置くか（下寄り＝上が見える）
    // 重力は「加速度」。vg に毎フレーム足して減衰 0.99 を掛けるので、
    // 地上での落下速度は概ね GRAVITY/(1-0.99) = 3.0 px/F に落ち着く（最大噴射 9.0 に対して1/3）。
    var GRAVITY = 0.03;            // 地上付近の重力。噴射しないと上がらず落ちる
    var GRAVITY_FADE_M = 700;      // この高度で重力がほぼ 0 になる（以降は慣性だけの宇宙空間）
    var CLOUD_LO_M = 140;          // 雲が出始める高度
    var CLOUD_HI_M = 1150;         // 雲を抜ける高度
    var SPACE_M = 2600;            // ここまでで完全に宇宙の色になる
    var RANK_KEY = 'rocket';       // ランキングの区分（旧シューティングのスコアと混ざらないよう別キー）

    // ===== 状態 =====
    var STATE = { TITLE: 0, PLAY: 1, PAUSE: 2, OVER: 3, RANK: 4 };
    var state = STATE.TITLE;
    var rocket, obstacles, stars, clouds, particles;
    var camY, startY, bestY, score, hiScore = 0, bandY, frame, invuln, shake;
    var rafId = null, lastResult = null, submitted = false, lastDmg = null;
    var keys = {}, touch = { left: false, right: false, thrust: false };

    try { hiScore = parseInt(localStorage.getItem('rocketHiScore') || '0', 10) || 0; } catch (e) { hiScore = 0; }

    // ===== 効果音 =====
    var seCache = {};
    function playSE(name) {
        try {
            if (!seCache[name]) {
                seCache[name] = new Audio('assets/game/se_' + name + '.mp3');
                seCache[name].volume = 0.35;
            }
            var a = seCache[name].cloneNode();
            a.volume = 0.35;
            a.play().catch(function () {});
        } catch (e) {}
    }

    // ===== 初期化 =====
    function resetGame() {
        rocket = { x: W / 2, y: -20, angle: 0, speed: 0, vg: 0, fuel: FUEL_MAX, hull: HULL_MAX };
        startY = 0;
        bestY = 0;
        camY = rocket.y - H * CAM_Y_RATIO;
        bandY = camY - BAND;          // 画面の少し上から障害物を敷き始める
        obstacles = [];
        particles = [];
        score = 0;
        frame = 0;
        invuln = 60;                  // 打ち上げ直後は無敵
        shake = 0;
        submitted = false;
        lastDmg = null;
        buildStars();
        buildClouds();
        while (bandY > camY - H * 2) fillBand();
    }

    // 背景の星。ワールド座標で持ち、視差で流す
    function buildStars() {
        stars = [];
        for (var i = 0; i < 120; i++) {
            stars.push({
                x: Math.random() * W,
                y: Math.random() * H * 2,
                z: 0.3 + Math.random() * 0.7,   // 奥行き（小さいほど遠い＝ゆっくり）
                r: 0.6 + Math.random() * 1.4
            });
        }
    }

    // 雲。地上と宇宙のあいだの層にだけ置く（ワールド座標なのでスクロールで流れる）
    function buildClouds() {
        clouds = [];
        var lo = startY - CLOUD_LO_M * PX_PER_M;
        var hi = startY - CLOUD_HI_M * PX_PER_M;
        for (var i = 0; i < 90; i++) {
            clouds.push({
                x: Math.random() * (W + 160) - 80,
                y: hi + Math.random() * (lo - hi),
                s: 0.55 + Math.random() * 1.1,
                a: 0.3 + Math.random() * 0.5,
                seed: Math.random() * 100
            });
        }
        clouds.sort(function (a, b) { return a.s - b.s; });   // 小さい(遠い)ものから描く
    }

    // 高度が上がるほど障害物を増やす
    function fillBand() {
        var alt = Math.max(0, (startY - bandY) / PX_PER_M);
        // 発射直後は邪魔しない。高度とともに少しずつ増やす（増えすぎると避けようがなくなる）
        if (alt < 90) { bandY -= BAND; return; }
        var n = 1 + Math.min(2, Math.floor((alt - 90) / 800));
        if (Math.random() < 0.3) n++;
        for (var i = 0; i < n; i++) {
            var r = 14 + Math.random() * 20;
            obstacles.push({
                x: r + Math.random() * (W - r * 2),
                y: bandY - Math.random() * BAND,
                r: r,
                spin: Math.random() * Math.PI * 2,
                vs: (Math.random() - 0.5) * 0.02,
                seed: Math.random() * 100
            });
        }
        bandY -= BAND;
    }

    function startGame() {
        resetGame();
        state = STATE.PLAY;
        showScreen(null);
        playSE('decide');
        startLoop();
    }

    // ===== 入力 =====
    function thrustHeld() { return !!(keys[' '] || keys['Spacebar'] || touch.thrust); }
    function turnInput() {
        var l = (keys['a'] || keys['A'] || keys['ArrowLeft'] || touch.left) ? 1 : 0;
        var r = (keys['d'] || keys['D'] || keys['ArrowRight'] || touch.right) ? 1 : 0;
        return r - l;
    }

    // ===== 更新 =====
    // dt = 60fps を 1.0 とした倍率。これを全部の増減に掛けることで、
    // 120Hz のモニタでも、タブが重くてコマが飛んでも、同じ速さで進む。
    function update(dt) {
        frame += dt;
        if (invuln > 0) invuln -= dt;
        if (shake > 0) shake *= Math.pow(0.86, dt);
        if (lastDmg) { lastDmg.t -= dt; if (lastDmg.t <= 0) lastDmg = null; }

        // --- 噴射 ---
        var thrusting = thrustHeld() && rocket.fuel > 0;
        if (thrusting) {
            rocket.speed = Math.min(SPEED_MAX, rocket.speed + ACCEL * dt);
            rocket.fuel = Math.max(0, rocket.fuel - FUEL_BURN * dt);
            spawnFlame();
        } else {
            rocket.speed = Math.max(0, rocket.speed - DRAG * dt);
        }

        // --- 旋回。速いほど鈍る（長押しのリスク） ---
        var t = rocket.speed / SPEED_MAX;
        var turnRate = TURN_BASE * (1 - (1 - TURN_FLOOR) * t);
        rocket.angle += turnInput() * turnRate * dt;

        // --- 先端の向きにまっすぐ進む ---
        rocket.x += Math.sin(rocket.angle) * rocket.speed * dt;
        rocket.y -= Math.cos(rocket.angle) * rocket.speed * dt;

        // --- 重力。地上付近だけ効き、高度とともに消える ---
        // 噴射で進む量とは別に落下速度 vg を溜める。地上では噴射し続けないと上がれず、
        // 高度が上がると g≈0 になって、慣性だけで飛ぶ宇宙空間の挙動に変わる。
        var altM = Math.max(0, (startY - rocket.y) / PX_PER_M);
        var g = GRAVITY * Math.max(0, 1 - altM / GRAVITY_FADE_M);
        rocket.vg = (rocket.vg + g * dt) * Math.pow(0.99, dt);
        rocket.y += rocket.vg * dt;

        // --- カメラ・高度 ---
        var targetCam = rocket.y - H * CAM_Y_RATIO;
        camY += (targetCam - camY) * (1 - Math.pow(1 - 0.18, dt));
        if (rocket.y < bestY) bestY = rocket.y;
        score = Math.max(0, Math.floor((startY - bestY) / PX_PER_M));
        while (bandY > camY - H) fillBand();

        // --- 障害物 ---
        for (var i = obstacles.length - 1; i >= 0; i--) {
            var o = obstacles[i];
            o.spin += o.vs * dt;
            if (o.y > camY + H + 120) { obstacles.splice(i, 1); continue; }
            if (invuln <= 0) {
                var dx = rocket.x - o.x, dy = rocket.y - o.y;
                if (dx * dx + dy * dy < (o.r + ROCKET_R) * (o.r + ROCKET_R)) hit(o);
            }
        }

        updateParticles(dt);

        // --- ゲームオーバー判定 ---
        if (rocket.hull <= 0) return gameOver('CRASHED');
        if (rocket.fuel <= 0 && rocket.speed <= 0.05) return gameOver('OUT OF FUEL');
        if (rocket.y > startY - 6) return gameOver('CRASHED');          // 地面に落ちた
        if (rocket.x < -30 || rocket.x > W + 30 || rocket.y > camY + H + 60) return gameOver('LOST');
    }

    function hit(o) {
        // ぶつかった瞬間の速度でダメージが決まる。速く飛ぶほど一撃が重い
        var dmg = Math.round(IMPACT_BASE + rocket.speed * IMPACT_K);
        rocket.speed *= HIT_SPEED_MUL;
        rocket.hull = Math.max(0, rocket.hull - dmg);
        lastDmg = { v: dmg, t: 50 };
        invuln = INVULN;
        shake = Math.min(22, 6 + dmg * 0.18);
        playSE('select');
        for (var i = 0; i < 18; i++) spawnParticle(rocket.x, rocket.y, '#ff8844', 2 + Math.random() * 3);
        // 当たった側へ軽く押し出して、めり込んだまま連続ヒットしないようにする
        var a = Math.atan2(rocket.y - o.y, rocket.x - o.x);
        rocket.x += Math.cos(a) * (o.r + ROCKET_R - Math.hypot(rocket.x - o.x, rocket.y - o.y) + 2);
        rocket.y += Math.sin(a) * 2;
    }

    function spawnFlame() {
        if (Math.random() > 0.5) return;
        var bx = rocket.x - Math.sin(rocket.angle) * 12;
        var by = rocket.y + Math.cos(rocket.angle) * 12;
        spawnParticle(bx, by, Math.random() < 0.5 ? '#ffcc44' : '#ff6622', 2 + Math.random() * 3);
    }
    function spawnParticle(x, y, color, size) {
        var a = Math.random() * Math.PI * 2, s = 0.5 + Math.random() * 1.6;
        particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 22, maxLife: 22, size: size, color: color });
    }
    function updateParticles(dt) {
        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i];
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= Math.pow(0.94, dt); p.vy *= Math.pow(0.94, dt);
            p.life -= dt;
            if (p.life <= 0) particles.splice(i, 1);
        }
    }

    // ===== 描画 =====
    function draw() {
        var sx = shake > 0.5 ? (Math.random() - 0.5) * shake : 0;
        var sy = shake > 0.5 ? (Math.random() - 0.5) * shake : 0;
        ctx.save();
        ctx.translate(sx, sy);

        drawSky();
        drawStars();
        drawClouds();
        drawGround();
        drawObstacles();
        drawParticles();
        drawRocket();

        ctx.restore();
        drawHud();
    }

    // 空の色。地上の青空 → だんだん濃く → 宇宙の黒。高度で止まり木（stop）を補間する
    var SKY_STOPS = [
        { m: 0,    top: '#5aa9e6', bot: '#cfe9fb' },   // 地上: 青空
        { m: 350,  top: '#2f6fb5', bot: '#8cc6ef' },
        { m: 900,  top: '#15356e', bot: '#4a84c0' },   // 雲の上
        { m: 1700, top: '#0a1838', bot: '#152a56' },   // 成層圏
        { m: 2600, top: '#03040c', bot: '#080b1c' }    // 宇宙
    ];
    function skyAt(alt) {
        var a = SKY_STOPS[0], b = SKY_STOPS[SKY_STOPS.length - 1];
        for (var i = 0; i < SKY_STOPS.length - 1; i++) {
            if (alt <= SKY_STOPS[i + 1].m) { a = SKY_STOPS[i]; b = SKY_STOPS[i + 1]; break; }
            a = b = SKY_STOPS[SKY_STOPS.length - 1];
        }
        var t = (b.m === a.m) ? 0 : Math.max(0, Math.min(1, (alt - a.m) / (b.m - a.m)));
        return [mix(a.top, b.top, t), mix(a.bot, b.bot, t)];
    }
    function drawSky() {
        var c = skyAt(score);
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, c[0]);
        g.addColorStop(1, c[1]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }
    function mix(a, b, t) {
        function v(h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }
        var r = Math.round(v(a, 0) + (v(b, 0) - v(a, 0)) * t);
        var gg = Math.round(v(a, 1) + (v(b, 1) - v(a, 1)) * t);
        var bb = Math.round(v(a, 2) + (v(b, 2) - v(a, 2)) * t);
        return 'rgb(' + r + ',' + gg + ',' + bb + ')';
    }

    // 雲。CLOUD_LO_M 〜 CLOUD_HI_M の層にだけ浮いていて、昇ると抜けていく
    function drawClouds() {
        if (!clouds) return;
        for (var i = 0; i < clouds.length; i++) {
            var c = clouds[i];
            var y = c.y - camY;
            if (y < -140 || y > H + 140) continue;
            ctx.save();
            ctx.globalAlpha = c.a;
            ctx.fillStyle = '#ffffff';
            // 円をいくつか重ねてもこもこにする。seed から決めるので毎フレーム同じ形
            for (var k = 0; k < 5; k++) {
                var ox = (Math.sin(c.seed + k * 1.7) * 34) * c.s;
                var oy = (Math.cos(c.seed + k * 2.3) * 9) * c.s;
                var r = (16 + Math.abs(Math.sin(c.seed + k)) * 16) * c.s;
                ctx.beginPath(); ctx.arc(c.x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        }
        ctx.globalAlpha = 1;
    }

    // 地面。打ち上げ地点より下だけに描く
    function drawGround() {
        var gy = startY - camY;
        if (gy > H + 40) return;
        ctx.save();
        // 遠くの山
        ctx.fillStyle = '#2b3a4a';
        ctx.beginPath();
        ctx.moveTo(0, gy);
        for (var x = 0; x <= W; x += 40) {
            ctx.lineTo(x, gy - 18 - Math.abs(Math.sin(x * 0.07)) * 26);
        }
        ctx.lineTo(W, gy); ctx.closePath(); ctx.fill();
        // 地面
        var g = ctx.createLinearGradient(0, gy, 0, gy + 90);
        g.addColorStop(0, '#3d4a35');
        g.addColorStop(1, '#1b2118');
        ctx.fillStyle = g;
        ctx.fillRect(0, gy, W, H);
        // 発射台
        ctx.fillStyle = '#555c66';
        ctx.fillRect(W / 2 - 26, gy - 6, 52, 8);
        ctx.fillStyle = '#3a4049';
        ctx.fillRect(W / 2 - 30, gy - 2, 60, 6);
        ctx.restore();
    }

    function drawStars() {
        // 青空のうちは見えない。高度が上がるにつれて浮かび上がる
        var vis = Math.max(0, Math.min(1, (score - 800) / 1400));
        if (vis <= 0) return;
        for (var i = 0; i < stars.length; i++) {
            var s = stars[i];
            // 視差: 遠い星ほどゆっくり流れる。画面からはみ出したら上へ巻き戻す
            var y = ((s.y - camY * s.z) % (H * 2) + H * 2) % (H * 2) - H * 0.5;
            ctx.globalAlpha = (0.25 + s.z * 0.55) * vis;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(s.x, y, s.r * s.z, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function drawObstacles() {
        for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i];
            var y = o.y - camY;
            if (y < -80 || y > H + 80) continue;
            ctx.save();
            ctx.translate(o.x, y);
            ctx.rotate(o.spin);
            // ごつごつした岩。seed から各頂点の半径を決めるので毎フレーム同じ形になる
            ctx.beginPath();
            for (var k = 0; k < 9; k++) {
                var a = (k / 9) * Math.PI * 2;
                var rr = o.r * (0.78 + 0.3 * Math.abs(Math.sin(o.seed + k * 2.3)));
                var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
                if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            var g = ctx.createLinearGradient(-o.r, -o.r, o.r, o.r);
            g.addColorStop(0, '#6b6f7e');
            g.addColorStop(1, '#2e313c');
            ctx.fillStyle = g;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
        }
    }

    function drawParticles() {
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - camY - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;
    }

    function drawRocket() {
        var y = rocket.y - camY;
        ctx.save();
        ctx.translate(rocket.x, y);
        ctx.rotate(rocket.angle);
        if (invuln > 0 && Math.floor(frame / 4) % 2 === 0) ctx.globalAlpha = 0.45;

        // 噴射炎（機体より先に描いて後ろに回す）
        if (thrustHeld() && rocket.fuel > 0) {
            var len = 10 + rocket.speed * 2.6 + Math.random() * 6;
            var fg = ctx.createLinearGradient(0, 10, 0, 10 + len);
            fg.addColorStop(0, 'rgba(255,230,140,0.95)');
            fg.addColorStop(0.5, 'rgba(255,120,40,0.75)');
            fg.addColorStop(1, 'rgba(255,60,20,0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(-5, 10); ctx.lineTo(5, 10); ctx.lineTo(0, 10 + len);
            ctx.closePath(); ctx.fill();
        }

        // 尾翼
        ctx.fillStyle = '#ff4444';
        ctx.beginPath(); ctx.moveTo(-5, 4); ctx.lineTo(-11, 12); ctx.lineTo(-5, 11); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(5, 4); ctx.lineTo(11, 12); ctx.lineTo(5, 11); ctx.closePath(); ctx.fill();
        // 機体
        var bg = ctx.createLinearGradient(-6, 0, 6, 0);
        bg.addColorStop(0, '#c8ccd8');
        bg.addColorStop(0.45, '#ffffff');
        bg.addColorStop(1, '#8f94a4');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -16); ctx.lineTo(6, -2); ctx.lineTo(6, 11); ctx.lineTo(-6, 11); ctx.lineTo(-6, -2);
        ctx.closePath(); ctx.fill();
        // 先端
        ctx.fillStyle = '#ff4444';
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(6, -2); ctx.lineTo(-6, -2); ctx.closePath(); ctx.fill();
        // 窓
        ctx.fillStyle = '#4fc3f7';
        ctx.beginPath(); ctx.arc(0, 1, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.globalAlpha = 1;
    }

    function drawHud() {
        ctx.save();
        // 青空の上でも白文字が読めるよう、上部に薄い暗幕を敷く
        var hg = ctx.createLinearGradient(0, 0, 0, 92);
        hg.addColorStop(0, 'rgba(0,0,0,0.42)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, W, 92);
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.textBaseline = 'top';

        // 高度
        ctx.fillStyle = '#ffffff';
        ctx.fillText('ALT', 12, 12);
        ctx.font = 'bold 26px "Courier New", monospace';
        ctx.fillText(score + ' m', 12, 26);
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText('BEST ' + hiScore + ' m', 12, 56);

        // 燃料バー
        var bw = 120, bh = 9, bx = W - bw - 12, by = 14;
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText('FUEL', bx, 0);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(bx, by, bw, bh);
        var f = rocket.fuel / FUEL_MAX;
        ctx.fillStyle = f > 0.35 ? '#44ddff' : (f > 0.15 ? '#ffb800' : '#ff4444');
        ctx.fillRect(bx, by, bw * f, bh);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

        // 耐久（数値 + バー）
        var hy = by + 17;
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText('HULL', bx, hy);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(bx + 32, hy + 1, bw - 62, 7);
        var hp = rocket.hull / HULL_MAX;
        ctx.fillStyle = hp > 0.5 ? '#9fe870' : (hp > 0.22 ? '#ffb800' : '#ff4444');
        ctx.fillRect(bx + 32, hy + 1, (bw - 62) * hp, 7);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'right';
        ctx.fillText(Math.ceil(rocket.hull), bx + bw, hy);
        ctx.textAlign = 'left';

        // 速度（長押しの手応えを見せる）
        var sw = 120, sy2 = by + 38;
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText('SPD', bx, sy2);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(bx + 32, sy2 + 1, sw - 32, 7);
        ctx.fillStyle = '#9fe870';
        ctx.fillRect(bx + 32, sy2 + 1, (sw - 32) * (rocket.speed / SPEED_MAX), 7);

        // ぶつかった瞬間のダメージを数字で出す（速度で変わるのが分かるように）
        if (lastDmg) {
            ctx.globalAlpha = Math.min(1, lastDmg.t / 22);
            ctx.fillStyle = '#ff5555';
            ctx.font = 'bold 22px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('-' + lastDmg.v, W / 2, H * 0.3);
            ctx.textAlign = 'left';
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    }

    // ===== ループ =====
    var lastT = 0;
    function loop(now) {
        if (state !== STATE.PLAY) return;
        if (!lastT) lastT = now || performance.now();
        var t = now || performance.now();
        // コマ落ちで一気に進みすぎないよう上限を付ける（タブ復帰時に壁へ突っ込まない）
        var dt = Math.min(3, (t - lastT) / (1000 / 60)) || 1;
        lastT = t;
        update(dt);
        if (state === STATE.PLAY) draw();
        rafId = requestAnimationFrame(loop);
    }
    function startLoop() { lastT = 0; rafId = requestAnimationFrame(loop); }
    function stopLoop() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

    // ===== 画面遷移 =====
    function showScreen(el) {
        [titleScreen, pauseScreen, overScreen, rankScreen].forEach(function (s) {
            if (s) s.hidden = (s !== el);
        });
        if (overlay) overlay.hidden = !el;
    }

    function gameOver(reason) {
        stopLoop();
        state = STATE.OVER;
        draw();
        if (score > hiScore) {
            hiScore = score;
            try { localStorage.setItem('rocketHiScore', String(hiScore)); } catch (e) {}
        }
        lastResult = { score: score, reason: reason };
        if (finalScoreEl) {
            finalScoreEl.textContent = (currentLangIsJa() ? '到達高度 ' : 'Altitude ') + score + ' m　(' + reason + ')';
        }
        if (nameRow) nameRow.hidden = false;
        if (submitBtn) submitBtn.hidden = false;
        if (skipBtn) skipBtn.hidden = false;
        showScreen(overScreen);
    }

    function currentLangIsJa() {
        return !(window.currentLang === 'en');
    }

    function goTitle() {
        stopLoop();
        state = STATE.TITLE;
        showScreen(titleScreen);
        ctx.fillStyle = '#05060f';
        ctx.fillRect(0, 0, W, H);
    }

    // ===== ランキング =====
    function openRanking() {
        stopLoop();
        state = STATE.RANK;
        showScreen(rankScreen);
        if (!rankList) return;
        rankList.innerHTML = '<li class="rank-loading">' + (currentLangIsJa() ? '読み込み中…' : 'Loading...') + '</li>';
        var api = window.GameRanking;
        if (!api || !api.fetchRanking) { rankList.innerHTML = '<li class="rank-loading">-</li>'; return; }
        api.fetchRanking(RANK_KEY, 10).then(function (rows) {
            rankList.innerHTML = '';
            if (!rows || !rows.length) {
                rankList.innerHTML = '<li class="rank-loading">' + (currentLangIsJa() ? 'まだ記録がありません' : 'No records yet') + '</li>';
                return;
            }
            rows.forEach(function (r, i) {
                var li = document.createElement('li');
                var own = lastResult && r.score === lastResult.score;
                li.className = own ? 'rank-own' : '';
                li.innerHTML = '<span class="rank-no">' + (i + 1) + '</span>' +
                    '<span class="rank-name"></span>' +
                    '<span class="rank-score">' + r.score + ' m</span>';
                li.querySelector('.rank-name').textContent = r.name;
                rankList.appendChild(li);
            });
        }).catch(function () {
            rankList.innerHTML = '<li class="rank-loading">-</li>';
        });
    }

    function submitScore() {
        if (submitted || !lastResult) return;
        submitted = true;
        var name = (nameInput && nameInput.value.trim()) || 'ANON';
        var api = window.GameRanking;
        if (api && api.submitScore) api.submitScore(name, lastResult.score, RANK_KEY);
        playSE('decide');
        openRanking();
    }

    // ===== モーダル開閉 =====
    function openGameModal() {
        modal.classList.add('active');
        document.body.style.overflowY = 'hidden';
        goTitle();
        if (location.hash !== '#minigame') history.replaceState(null, '', '#minigame');
    }
    function closeGameModal() {
        stopLoop();
        state = STATE.TITLE;
        modal.classList.remove('active');
        document.body.style.overflowY = '';
        if (location.hash === '#minigame') history.replaceState(null, '', location.pathname);
    }

    // URLハッシュ #minigame でミニゲームを開く（works モーダルの #work- と同方式）
    function checkGameHash() {
        if (gameHidden) return;
        if (location.hash === '#minigame') {
            if (!modal.classList.contains('active')) openGameModal();
        } else if (modal.classList.contains('active')) {
            closeGameModal();
        }
    }
    window.addEventListener('load', checkGameHash);
    window.addEventListener('hashchange', checkGameHash);

    // ===== キー =====
    document.addEventListener('keydown', function (e) {
        if (!modal.classList.contains('active')) return;
        keys[e.key] = true;
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' ||
            e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault();
        if (e.repeat) return;

        if (e.key === 'Escape') {
            if (state === STATE.PLAY) { stopLoop(); state = STATE.PAUSE; showScreen(pauseScreen); }
            else if (state === STATE.PAUSE) { state = STATE.PLAY; showScreen(null); startLoop(); }
            else closeGameModal();
            return;
        }
        if ((e.key === 'Enter' || e.key === 'z' || e.key === 'Z') && state === STATE.TITLE) startGame();
    });
    document.addEventListener('keyup', function (e) { keys[e.key] = false; });

    // ===== ボタン =====
    function on(el, fn) { if (el) el.addEventListener('click', fn); }
    if (startBtn) startBtn.addEventListener('click', openGameModal);
    on(modalClose, closeGameModal);
    on(modalBackdrop, closeGameModal);
    on(document.getElementById('game-title-start'), startGame);
    on(document.getElementById('game-title-ranking'), function () { lastResult = null; openRanking(); });
    on(document.getElementById('game-pause-resume'), function () { state = STATE.PLAY; showScreen(null); startLoop(); });
    on(document.getElementById('game-pause-restart'), startGame);
    on(document.getElementById('game-pause-title'), goTitle);
    on(submitBtn, submitScore);
    on(skipBtn, goTitle);
    on(document.getElementById('game-over-retry-btn'), startGame);
    on(document.getElementById('game-over-title-btn'), goTitle);
    on(rankBack, goTitle);

    // ===== モバイル操作 =====
    function bindHold(id, prop) {
        var el = document.getElementById(id);
        if (!el) return;
        function down(e) { e.preventDefault(); touch[prop] = true; el.classList.add('pressed'); }
        function up(e) { e.preventDefault(); touch[prop] = false; el.classList.remove('pressed'); }
        el.addEventListener('pointerdown', down);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('pointerleave', up);
    }
    bindHold('game-btn-left', 'left');
    bindHold('game-btn-right', 'right');
    bindHold('game-btn-thrust', 'thrust');

    // 外から叩けるように（デバッグ・自動確認用）
    window.rocketGame = { open: openGameModal, close: closeGameModal, start: startGame,
        state: function () { return state; }, peek: function () { return { score: score, rocket: rocket, obstacles: obstacles.length }; } };
})();
