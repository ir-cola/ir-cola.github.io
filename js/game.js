// ===== 東方風シューティングミニゲーム =====
(function () {
    var modal = document.getElementById('game-modal');
    if (!modal) return;

    // DOM
    var modalClose = modal.querySelector('.modal-close');
    var modalBackdrop = modal.querySelector('.modal-backdrop');
    var canvas = document.getElementById('game-canvas');
    var ctx = canvas.getContext('2d');
    var overlay = document.getElementById('game-overlay');
    var titleScreen = document.getElementById('game-title-screen');
    var diffScreen = document.getElementById('game-difficulty-screen');
    var overScreen = document.getElementById('game-over-screen');
    var rankingScreen = document.getElementById('game-ranking-screen');
    var finalScoreEl = document.getElementById('game-final-score');
    var nameInput = document.getElementById('game-name');
    var startBtn = document.getElementById('game-start-btn');
    // START ボタンをコメントアウトしている間はミニゲームごと隠す（#minigame でも開かない）。
    // 戻すときは index.html のボタンのコメントを外すだけでよい。
    var gameHidden = !startBtn;
    var submitBtn = document.getElementById('game-submit-btn');
    var skipBtn = document.getElementById('game-skip-btn');
    var rankingList = document.getElementById('game-ranking-list');
    var rankingBtns = document.getElementById('game-ranking-btns');
    var rankingTabs = document.getElementById('game-ranking-tabs');
    var practiceScreen = document.getElementById('game-practice-screen');
    var practiceResultScreen = document.getElementById('game-practice-result-screen');
    var practiceDiffSelect = document.getElementById('practice-diff-select');
    var practiceResultTitle = document.getElementById('practice-result-title');
    var practiceBackBtn = document.getElementById('practice-back-btn');
    var difficultyBackBtn = document.getElementById('difficulty-back-btn');
    var pauseScreen = document.getElementById('game-pause-screen');
    var continueScreen = document.getElementById('game-continue-screen');

    // Canvas & Field size (東方スタイル: 左にフィールド、右にHUD)
    var CANVAS_W = 640, CANVAS_H = 480;
    var FIELD_X = 32, FIELD_Y = 16;
    var W = 384, H = 448; // game field size
    var HUD_X = FIELD_X + W + 24;
    var HUD_W = CANVAS_W - HUD_X - 16;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    // ===== Sprites =====
    var sprites = {};
    // HPバー着色用オフスクリーンキャンバス（source-atop が他描画に波及しないよう隔離）
    var hpTintCanvas = null;
    function loadSprite(key, src) {
        var img = new Image();
        img.src = src;
        img.onerror = function () { sprites[key] = null; };
        sprites[key] = img;
    }
    function isSpriteReady(key) {
        var img = sprites[key];
        return img && img.complete && img.naturalWidth > 0;
    }
    loadSprite('bulletS', 'assets/game/bullet_small.png');
    loadSprite('bulletM', 'assets/game/bullet_medium.png');
    loadSprite('bulletL', 'assets/game/bullet_large.png');
    loadSprite('bulletWedge', 'assets/game/bullet_wedge.png');
    loadSprite('bulletIce', 'assets/game/bullet_ice.png');
    loadSprite('bulletSeal', 'assets/game/bullet_seal.png');
    loadSprite('bulletStar', 'assets/game/bullet_star.png');
    loadSprite('bulletStarSmall', 'assets/game/bullet_small_star.png');
    loadSprite('bulletPlayer', 'assets/game/bullet_player_main.png');
    loadSprite('items', 'assets/game/items.png');
    loadSprite('bombOrb', 'assets/game/bomb_orb.png');
    loadSprite('optionOrb', 'assets/game/option_orb.png');  // 自機オプション（白黒陰陽玉）
    loadSprite('magicCircle', 'assets/game/boss_magic_circle.png');
    loadSprite('deleteEffect', 'assets/game/bullet_delete_effect.png');
    loadSprite('bossHpBar', 'assets/game/boss_hpbar.png');

    // ===== 自機・敵キャラのスプライト（あとで assets/game/ に PNG を配置して差し替え）=====
    // 各 PNG が無い間は loadSprite の onerror で null になり、従来の図形描画にフォールバックする。
    //   単一画像     : frameW=0 のまま（画像全体を1フレーム扱い）。アスペクト比は保持して描画。
    //   横並びアニメ : frameW>0 と frames>1 を素材に合わせて設定。animFps>0 でループ再生。
    //   player は drawW/drawH（描画ピクセル）、敵は drawScale（当たり半径 e.size への倍率）で大きさ指定。
    var CHAR_SPRITES = {
        player:      { frameW: 0, frameH: 0, frames: 1, animFps: 0, drawW: 44, drawH: 44 },
        enemySmall:  { frameW: 0, frameH: 0, frames: 1, animFps: 0, drawScale: 3.0 },
        enemyMedium: { frameW: 0, frameH: 0, frames: 1, animFps: 0, drawScale: 2.6 },
        enemyLarge:  { frameW: 0, frameH: 0, frames: 1, animFps: 0, drawScale: 2.4 },
        boss:        { frameW: 0, frameH: 0, frames: 1, animFps: 0, drawScale: 3.2 }
    };
    loadSprite('player', 'assets/game/player.png');
    loadSprite('enemySmall', 'assets/game/enemy_small.png');
    loadSprite('enemyMedium', 'assets/game/enemy_medium.png');
    loadSprite('enemyLarge', 'assets/game/enemy_large.png');
    loadSprite('bossChar', 'assets/game/boss.png');

    // キャラスプライトを中央(cx,cy)に描画。targetH を省略すると素材のアスペクト比を保持。
    // frameW>0 のときは横並びシートの frames/animFps に従ってフレームを切り出す。
    function drawCharSprite(img, cfg, cx, cy, targetW, targetH) {
        var fw = (cfg.frameW && cfg.frameW > 0) ? cfg.frameW : img.naturalWidth;
        var fh = (cfg.frameH && cfg.frameH > 0) ? cfg.frameH : img.naturalHeight;
        var frames = cfg.frames || 1;
        var idx = 0;
        if (frames > 1 && cfg.animFps > 0) {
            idx = Math.floor(frame / Math.max(1, Math.round(60 / cfg.animFps))) % frames;
        }
        var sx = idx * fw;
        var dw = targetW;
        var dh = (targetH != null) ? targetH : targetW * (fh / fw);
        ctx.drawImage(img, sx, 0, fw, fh, cx - dw / 2, cy - dh / 2, dw, dh);
    }
    // Sprite layout: small=16x16 x9, medium=64x32 x8, large=128x64 x8, wedge/ice/seal=16x16 x9
    // Colors: 0=red,1=orange,2=yellow,3=green,4=cyan,5=blue,6=purple,7=gray (8=white for 9-sprites)
    var BULLET_COLORS = { red: 0, orange: 1, yellow: 2, green: 3, cyan: 4, blue: 5, purple: 6, gray: 7 };

    // ===== Sound Effects =====
    var seAudio = {};
    function loadSE(key, src) {
        try {
            var a = new Audio(src);
            a.preload = 'auto';
            a.volume = 0.4;
            seAudio[key] = a;
        } catch (e) {}
    }
    loadSE('decide', 'assets/game/se_decide.mp3');
    loadSE('select', 'assets/game/se_select.mp3');
    function playSE(key) {
        var a = seAudio[key]; if (!a) return;
        // 決定音は「キー処理で再生→そのキーが起こす click ハンドラでも再生」の二重再生を防ぐため短時間デバウンス
        // （選択音は連続ナビで重ねたいのでデバウンスしない）
        if (key === 'decide') {
            var now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
            if (playSE._lastDecide && now - playSE._lastDecide < 70) return;
            playSE._lastDecide = now;
        }
        // cloneNode で都度新しいインスタンスを再生 → 同じSEが重なっても前の音が途切れない
        try {
            var node = a.cloneNode();
            node.volume = a.volume;
            node.play().catch(function(){});
        } catch (e) {
            try { a.currentTime = 0; a.play().catch(function(){}); } catch (e2) {}
        }
    }

    // ===== Constants =====
    var PLAYER_SPEED = 4;
    var PLAYER_SLOW_SPEED = 1.8;
    var PLAYER_SIZE = 10;
    var PLAYER_HITBOX = 2;
    var FIRE_INTERVAL = 4;
    // 自機オプション（永夜抄ホーミングアミュレット参照）：両側のオプションが追尾弾を発射
    var OPTION_INTERVAL = 10;   // オプションの追尾弾発射間隔（フレーム）
    var HOMING_SPEED = 7.5;     // 追尾弾の速度
    var HOMING_TURN = 0.13;     // 1フレームあたりの最大旋回角(rad)。大きいほど強追尾
    var HOMING_LIFE = 100;      // 追尾弾の寿命(フレーム)
    // 陰陽玉シート(option_orb.png 240x840, 7行×大小)のうち最下段の白黒(大)を切り出して使用
    var OPTION_ORB_SRC = { sx: 22, sy: 742, sw: 75, sh: 75 };
    var MAX_LIVES = 3;          // 初期残機（HUD最低表示数も兼ねる）
    var LIFE_CAP = 8;            // 残機の上限（1UP取得で増えるが上限あり）
    var MAX_BOMBS = 2;
    var MIN_POWER = 100;
    var MAX_POWER = 400;
    var INVINCIBLE_FRAMES = 180;
    // 本家準拠の弾当たり判定: bulletType ごとにヒット半径(b.size 倍率)を返す
    function bulletHitRadius(b) {
        var s = b.size || 4;
        var t = b.bulletType || 'small';
        if (t === 'star') return s * 0.55;   // 大きめ星弾は中央コアのみ（先端は判定なし）
        if (t === 'wedge') return s * 0.42;  // 楔弾は中央の丸い芯のみ（外側の ( 部分は判定なし）
        if (t === 'seal') return s * 0.45;   // 札弾はグラフィックより気持ち小さめ
        if (t === 'ice') return s * 0.55;    // 氷弾は本体細め
        return s * 0.7;                      // 丸弾 (small/medium/large)
    }
    var BOMB_DURATION = 60;
    var ITEM_ATTRACT_RADIUS = 36;
    var ITEM_AUTO_COLLECT_Y = 100;
    var GRAZE_RADIUS = 24;

    // 東方準拠の難易度設計。Normal を基準(=1.0)に、弾速・密度・発射頻度・自機狙い精度を段階的に。
    //  bullets     : リング/バラマキ系の弾数倍率（密度）
    //  fireRateMul : 発射間隔の倍率（小さいほど速射。間隔 = 基準F × fireRateMul）
    //  speed       : 弾速倍率
    //  aimedCount  : 自機狙い弾の本数（1/3/5/7）
    //  wayCount    : way系連射弾の基準本数（3/5/7/9）。way5/fan 等は +2 して使う
    var DIFF = {
        easy:    { bullets: 0.55, fireRateMul: 1.50, speed: 0.82, aimedCount: 1, wayCount: 3, label: 'Easy' },
        normal:  { bullets: 1.00, fireRateMul: 1.00, speed: 1.00, aimedCount: 3, wayCount: 5, label: 'Normal' },
        hard:    { bullets: 1.45, fireRateMul: 0.74, speed: 1.18, aimedCount: 5, wayCount: 7, label: 'Hard' },
        lunatic: { bullets: 1.95, fireRateMul: 0.60, speed: 1.35, aimedCount: 7, wayCount: 9, label: 'Lunatic' }
    };

    // 滝(topAimed)の弾速グラデーション設定（難易度非依存・固定）。
    // 発射順に弾速を WF_V0(最初/最遅) → WF_VMAX(最後/最速) へ線形に上げる（各弾は等速）。
    // 後発の速い弾が先発の遅い弾を追い越し、プレイフィールド中央(y≈224)あたりで最後の弾が最初の弾を追い越す。
    // 間隔は WF_INTERVAL 固定（間隔は重視せず、追い越し位置を優先した値）。
    var WF_V0 = 3.0, WF_VMAX = 7.0, WF_INTERVAL = 2;

    // グミ撃ち(topAimedHeavy)設定：中型9体・自機狙い7発バースト×3回。
    // 各バーストは1発目で自機方向を固定（以降プレイヤーが動いても同じ向き）。バースト内は弾速が遅→速グラデーション
    // （GM_V0→GM_VMAX、滝より速め）。6発目(index5)が撃たれた時に次バーストが始まる＝バースト同士が1発ぶん重なる。
    // 敵は左右どちらかから順に上から出現して発射タイミングをずらし、退場(降下)は全員同じ age で一斉。
    var GM_V0 = 2.5, GM_VMAX = 5.0;                          // バースト内グラデーション弾速（遅→速。滝とは独立した固定値、大弾）
    var GUMMI_SHOT_INT = 5, GUMMI_BURSTS = 3, GUMMI_BURST_SHOTS = 7, GUMMI_STAGGER = 4;
    var GUMMI_NEXT_BURST_AT = (GUMMI_BURST_SHOTS - 2) * GUMMI_SHOT_INT; // 6発目(index5)=5×INT で次バースト開始
    var GUMMI_SCHEDULE = (function () {
        var arr = [];
        for (var b = 0; b < GUMMI_BURSTS; b++) {
            var bs = b * GUMMI_NEXT_BURST_AT;
            for (var s = 0; s < GUMMI_BURST_SHOTS; s++) {
                arr.push({ t: bs + s * GUMMI_SHOT_INT, burst: b, shot: s, grad: s / (GUMMI_BURST_SHOTS - 1) });
            }
        }
        arr.sort(function (a, b2) { return a.t - b2.t; });
        return arr;
    })();

    // 稲妻(zCurve)のバースト射撃：グミ撃ち似だが全弾同速（グラデーションなし）。中弾・紫(index2)・自機狙い5発バースト×2回。
    // 各バーストは1発目で自機方向を固定（以降プレイヤーが動いても同じ向き）。出現(y>0)から LN_FIRE_DELAY 後に発射開始。
    // LN_BURST_GAP=バースト間の撃つ間隔。
    var LN_SPEED = 4.5, LN_SHOT_INT = 6, LN_BURSTS = 2, LN_BURST_SHOTS = 5, LN_BURST_GAP = 57, LN_FIRE_DELAY = 30;
    var LN_SCHEDULE = (function () {
        var arr = [];
        for (var b = 0; b < LN_BURSTS; b++) {
            var bs = b * LN_BURST_GAP;
            for (var s = 0; s < LN_BURST_SHOTS; s++) arr.push({ t: bs + s * LN_SHOT_INT, burst: b, shot: s });
        }
        arr.sort(function (a, c) { return a.t - c.t; });
        return arr;
    })();

    // 横断(crossing)設定：小型が左右から各15体、上部を高さ・出現タイミングをランダムに、まっすぐ平行に高速横断。
    // 出現後 CROSS_FIRE_DELAY フレームで一度だけ下向き±60°の扇（wayCount+2＝5/7/9/11way）を速めの小弾で放つ。
    var CROSS_PER_SIDE = 15, CROSS_SPEED = 4.0, CROSS_FIRE_DELAY = 15, CROSS_BULLET_SPEED = 3.3;

    // ===== State =====
    var state = 'TITLE';
    var animId = null;
    var titleAnimId = null;
    var frame = 0;
    var score = 0;
    var graze = 0;
    var lives = 0;
    var bombs = 0;
    var power = MIN_POWER;
    var usedContinue = false;
    var continueDeathPos = { x: 0, y: 0 };
    var invTimer = 0;
    var fireTimer = 0;
    var optionTimer = 0;
    var bombTimer = 0;
    var diff = DIFF.normal;
    var diffKey = 'normal';
    var waveTimer = 0;
    var waveIndex = 0;
    var bossActive = false;
    var boss = null;
    var bossInterval = 1200;
    var preBoss = false;
    var rankingFrom = 'title';
    var lastResult = null; // 直近プレイの結果 { name, score, difficulty }。クリア後ランキングで「その時の結果」表示に使う
    var menuIndex = 0;
    var practiceMode = false;
    var practicePatternKey = null;

    var player = { x: W / 2, y: H - 60 };
    var pBullets = [];
    var enemies = [];
    var eBullets = [];
    var items = [];
    var particles = [];
    var deleteEffects = []; // bullet delete animations
    var bombOrbs = []; // 夢想封印オーブ

    var keys = {};

    // ===== Background Particles (東方風) =====
    var bgParticles = [];
    var titleParticles = [];

    function initBgParticles() {
        bgParticles = [];
        for (var i = 0; i < 25; i++) {
            bgParticles.push({
                x: Math.random() * W, y: Math.random() * H,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -0.2 - Math.random() * 0.4,
                size: 1 + Math.random() * 2,
                alpha: 0.08 + Math.random() * 0.15,
                color: Math.random() > 0.6 ? '#ff4444' : '#882244'
            });
        }
    }

    function initTitleParticles() {
        titleParticles = [];
        var colors = ['#ff4444', '#ff6666', '#cc2244', '#ff8888', '#dd3355', '#aa2233'];
        for (var i = 0; i < 45; i++) {
            titleParticles.push({
                x: Math.random() * CANVAS_W, y: Math.random() * CANVAS_H,
                vx: (Math.random() - 0.5) * 0.6,
                vy: -0.5 - Math.random() * 0.8,
                size: 2 + Math.random() * 5,
                alpha: 0.1 + Math.random() * 0.3,
                phase: Math.random() * Math.PI * 2,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    function updateBgParticles(arr, bw, bh) {
        bw = bw || W; bh = bh || H;
        for (var i = 0; i < arr.length; i++) {
            var p = arr[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.phase !== undefined) {
                p.x += Math.sin(p.phase + frame * 0.01) * 0.2;
            }
            if (p.y < -10) { p.y = bh + 10; p.x = Math.random() * bw; }
            if (p.x < -10) p.x = bw + 10;
            if (p.x > bw + 10) p.x = -10;
        }
    }

    function drawBgParticles(arr) {
        for (var i = 0; i < arr.length; i++) {
            var p = arr[i];
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function drawGameBg() {
        var grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#0a0812');
        grd.addColorStop(0.5, '#0e0a18');
        grd.addColorStop(1, '#0a0812');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
        drawBgParticles(bgParticles);
    }

    function drawTitleBackground() {
        var grd = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        grd.addColorStop(0, '#1a0e28');
        grd.addColorStop(0.4, '#241232');
        grd.addColorStop(0.7, '#1e0c28');
        grd.addColorStop(1, '#120818');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        drawBgParticles(titleParticles);

        // Title text (パーティクルの手前に描画、大きく表示)
        ctx.save();
        ctx.textAlign = 'center';
        var tx = CANVAS_W / 2, ty = CANVAS_H * 0.24;
        ctx.font = 'bold 54px "Courier New", monospace';
        // 赤いグロー（外側）を二重で
        ctx.shadowColor = '#ff3030';
        ctx.shadowBlur = 26;
        ctx.fillStyle = '#ff5a5a';
        ctx.fillText('SHOOTING', tx, ty);
        ctx.fillText('SHOOTING', tx, ty);
        // 明るい芯（白）を重ねて視認性UP
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff2f2';
        ctx.fillText('SHOOTING', tx, ty);
        ctx.restore();
    }

    // ===== Player =====
    function updatePlayer() {
        var slow = keys['ShiftLeft'] || keys['ShiftRight'] || mobileKeys.slow;
        var spd = slow ? PLAYER_SLOW_SPEED : PLAYER_SPEED;
        var dx = 0, dy = 0;

        if (keys['ArrowLeft']) dx = -1;
        if (keys['ArrowRight']) dx = 1;
        if (keys['ArrowUp']) dy = -1;
        if (keys['ArrowDown']) dy = 1;

        // スライドパッド（アナログ入力）が操作中なら上書き
        if (mobileAxis.x !== 0 || mobileAxis.y !== 0) {
            dx = mobileAxis.x;
            dy = mobileAxis.y;
        } else if (dx !== 0 && dy !== 0) {
            // キーボードの対角移動を正規化
            dx *= 0.707; dy *= 0.707;
        }

        // アナログでも最大1に正規化
        var mag = Math.sqrt(dx * dx + dy * dy);
        if (mag > 1) { dx /= mag; dy /= mag; }

        player.x += dx * spd;
        player.y += dy * spd;
        if (player.x < PLAYER_SIZE) player.x = PLAYER_SIZE;
        if (player.x > W - PLAYER_SIZE) player.x = W - PLAYER_SIZE;
        if (player.y < PLAYER_SIZE) player.y = PLAYER_SIZE;
        if (player.y > H - PLAYER_SIZE) player.y = H - PLAYER_SIZE;

        if (invTimer > 0) invTimer--;

        // Fire: PCは Z 押下、タッチ端末は自動発射
        if (keys['KeyZ'] || isTouchDevice) {
            fireTimer++;
            if (fireTimer >= FIRE_INTERVAL) {
                fireTimer = 0;
                firePlayerShot();
            }
            optionTimer++;
            if (optionTimer >= OPTION_INTERVAL) {
                optionTimer = 0;
                fireOptionAmulets();
            }
        } else {
            fireTimer = FIRE_INTERVAL - 1;
            optionTimer = OPTION_INTERVAL - 1; // 押した瞬間に撃てるよう待機
        }

        // Bomb（夢想封印）
        if ((keys['KeyX'] || mobileKeys.bomb) && bombTimer <= 0 && bombs > 0) {
            bombs--;
            launchBombOrbs();
        }
        if (bombTimer > 0) bombTimer--;

        attractItems(slow);
    }

    function firePlayerShot() {
        var slow = keys['ShiftLeft'] || keys['ShiftRight'] || mobileKeys.slow;
        var lvl = Math.floor(power / 100);
        var bx = player.x, by = player.y - PLAYER_SIZE;

        if (lvl <= 1) {
            pBullets.push({ x: bx, y: by, vx: 0, vy: -10, w: 3, h: 14 });
        } else if (lvl === 2) {
            pBullets.push({ x: bx - 5, y: by, vx: 0, vy: -10, w: 3, h: 14 });
            pBullets.push({ x: bx + 5, y: by, vx: 0, vy: -10, w: 3, h: 14 });
        } else if (lvl === 3) {
            if (slow) {
                // 低速時: 集中ショット
                pBullets.push({ x: bx, y: by, vx: 0, vy: -10, w: 4, h: 16 });
                pBullets.push({ x: bx - 6, y: by, vx: -0.1, vy: -10, w: 3, h: 14 });
                pBullets.push({ x: bx + 6, y: by, vx: 0.1, vy: -10, w: 3, h: 14 });
            } else {
                pBullets.push({ x: bx, y: by, vx: 0, vy: -10, w: 3, h: 14 });
                pBullets.push({ x: bx - 10, y: by, vx: -0.5, vy: -10, w: 3, h: 12 });
                pBullets.push({ x: bx + 10, y: by, vx: 0.5, vy: -10, w: 3, h: 12 });
            }
        } else {
            if (slow) {
                // 低速時: 高威力集中ショット
                pBullets.push({ x: bx - 3, y: by, vx: 0, vy: -10, w: 4, h: 16 });
                pBullets.push({ x: bx + 3, y: by, vx: 0, vy: -10, w: 4, h: 16 });
                pBullets.push({ x: bx - 8, y: by, vx: -0.1, vy: -10, w: 3, h: 14 });
                pBullets.push({ x: bx + 8, y: by, vx: 0.1, vy: -10, w: 3, h: 14 });
                pBullets.push({ x: bx - 13, y: by + 2, vx: -0.2, vy: -10, w: 3, h: 12 });
                pBullets.push({ x: bx + 13, y: by + 2, vx: 0.2, vy: -10, w: 3, h: 12 });
            } else {
                pBullets.push({ x: bx - 4, y: by, vx: 0, vy: -10, w: 4, h: 16 });
                pBullets.push({ x: bx + 4, y: by, vx: 0, vy: -10, w: 4, h: 16 });
                pBullets.push({ x: bx - 14, y: by, vx: -0.6, vy: -10, w: 3, h: 12 });
                pBullets.push({ x: bx + 14, y: by, vx: 0.6, vy: -10, w: 3, h: 12 });
                pBullets.push({ x: bx - 22, y: by + 4, vx: -1.2, vy: -9, w: 3, h: 10 });
                pBullets.push({ x: bx + 22, y: by + 4, vx: 1.2, vy: -9, w: 3, h: 10 });
            }
        }
    }

    // 自機オプションの位置オフセット（自機中心からの相対。dy<0=前方）。
    // 通常時：両側に展開（従来どおり）。低速時：前方に台形配置（前に2・斜め後ろに2）。
    // Power Lv3以上で2対(4基)、それ未満で1対(2基)。
    function getOptionOffsets() {
        var lvl = Math.floor(power / 100); // 1..4
        var slow = keys['ShiftLeft'] || keys['ShiftRight'] || mobileKeys.slow;
        if (slow) {
            // 前方の2個（狭め・前）＋斜め後ろの2個（広め・後ろ）＝台形
            var arr = [{ dx: -9, dy: -16 }, { dx: 9, dy: -16 }];
            if (lvl >= 3) { arr.push({ dx: -19, dy: -3 }, { dx: 19, dy: -3 }); }
            return arr;
        }
        var arr = [{ dx: -24, dy: 6 }, { dx: 24, dy: 6 }];
        if (lvl >= 3) { arr.push({ dx: -40, dy: 15 }, { dx: 40, dy: 15 }); }
        return arr;
    }

    // 両側オプションから追尾アミュレットを発射（初速は真上、以降は最近接の敵/ボスへ旋回）
    function fireOptionAmulets() {
        var offs = getOptionOffsets();
        for (var k = 0; k < offs.length; k++) {
            pBullets.push({
                x: player.x + offs[k].dx, y: player.y + offs[k].dy,
                vx: 0, vy: -HOMING_SPEED, w: 5, h: 16,
                homing: true, speed: HOMING_SPEED, turn: HOMING_TURN,
                life: HOMING_LIFE, rot: 0, dmg: 0.75  // 追尾弾は通常ショットの0.75ダメージ
            });
        }
    }

    // 追尾弾のターゲット（最近接の敵/ボス）を返す。いなければ null。
    function findHomingTarget(x, y) {
        var best = null, bd = Infinity;
        for (var i = 0; i < enemies.length; i++) {
            var e = enemies[i];
            if (e.y < -5) continue;
            var dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy;
            if (d < bd) { bd = d; best = { x: e.x, y: e.y }; }
        }
        if (boss && !boss.entering) {
            var bx = boss.x - x, by = boss.y - y, db = bx * bx + by * by;
            if (db < bd) { bd = db; best = { x: boss.x, y: boss.y }; }
        }
        return best;
    }

    function drawPlayer() {
        if ((invTimer > 0 || bombTimer > 0) && Math.floor(frame / 4) % 2 === 0) return;
        var slow = keys['ShiftLeft'] || keys['ShiftRight'] || mobileKeys.slow;

        ctx.save();
        ctx.translate(player.x, player.y);

        // オプション（白黒陰陽玉）を両側に描画。スプライトが無ければ簡易オーブにフォールバック
        var oOffs = getOptionOffsets();
        var orbReady = isSpriteReady('optionOrb');
        for (var oi = 0; oi < oOffs.length; oi++) {
            var o = oOffs[oi];
            if (orbReady) {
                var os = 16;
                var sc = OPTION_ORB_SRC;
                ctx.drawImage(sprites.optionOrb, sc.sx, sc.sy, sc.sw, sc.sh, o.dx - os / 2, o.dy - os / 2, os, os);
            } else {
                ctx.fillStyle = '#fff';
                ctx.beginPath(); ctx.arc(o.dx, o.dy, 4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'rgba(255,68,68,0.95)';
                ctx.beginPath(); ctx.arc(o.dx, o.dy, 4, -Math.PI / 2, Math.PI / 2); ctx.fill();
                ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.arc(o.dx, o.dy, 4, 0, Math.PI * 2); ctx.stroke();
            }
        }

        if (isSpriteReady('player')) {
            var pc = CHAR_SPRITES.player;
            drawCharSprite(sprites.player, pc, 0, 0, pc.drawW, pc.drawH);
        } else {
            // フォールバック：白い三角＋赤い噴射
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(0, -PLAYER_SIZE);
            ctx.lineTo(-PLAYER_SIZE * 0.8, PLAYER_SIZE * 0.5);
            ctx.lineTo(0, PLAYER_SIZE * 0.2);
            ctx.lineTo(PLAYER_SIZE * 0.8, PLAYER_SIZE * 0.5);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = 'rgba(255,68,68,0.7)';
            ctx.beginPath();
            ctx.arc(0, PLAYER_SIZE * 0.4, 3 + Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        if (slow) {
            ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(0, 0, PLAYER_HITBOX + 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,68,68,0.15)';
            ctx.beginPath();
            ctx.arc(0, 0, ITEM_ATTRACT_RADIUS, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(255,68,68,0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, PLAYER_HITBOX, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // (bombフラッシュは夢想封印オーブに置き換え)
    }

    // ===== Player Bullets =====
    function updatePBullets() {
        for (var i = pBullets.length - 1; i >= 0; i--) {
            var b = pBullets[i];
            if (b.homing) {
                // 最近接の敵/ボスへ、旋回角を制限して緩やかに追尾（永夜抄アミュレット風）
                var t = findHomingTarget(b.x, b.y);
                if (t) {
                    var desired = Math.atan2(t.y - b.y, t.x - b.x);
                    var cur = Math.atan2(b.vy, b.vx);
                    var d = desired - cur;
                    while (d > Math.PI) d -= Math.PI * 2;
                    while (d < -Math.PI) d += Math.PI * 2;
                    if (d > b.turn) d = b.turn; else if (d < -b.turn) d = -b.turn;
                    var na = cur + d;
                    b.vx = Math.cos(na) * b.speed;
                    b.vy = Math.sin(na) * b.speed;
                }
                b.rot = Math.atan2(b.vy, b.vx) + Math.PI / 2; // 札スプライトは上向き基準
                if (--b.life <= 0) { pBullets.splice(i, 1); continue; }
            }
            b.x += b.vx; b.y += b.vy;
            if (b.y < -20 || b.y > H + 20 || b.x < -20 || b.x > W + 20) pBullets.splice(i, 1);
        }
    }
    function drawPBullets() {
        var useSprite = isSpriteReady('bulletPlayer');
        for (var i = 0; i < pBullets.length; i++) {
            var b = pBullets[i];
            if (useSprite) {
                var dh = b.h * 1.4;
                var dw = dh * (16 / 24);
                if (b.homing) {
                    // 追尾弾は進行方向へ回転
                    ctx.save();
                    ctx.globalAlpha = 0.5;   // 追尾弾は半透明
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.rot || 0);
                    ctx.drawImage(sprites.bulletPlayer, 0, 0, 16, 24, -dw / 2, -dh * 0.4, dw, dh);
                    ctx.restore();
                } else {
                    ctx.drawImage(sprites.bulletPlayer, 0, 0, 16, 24, b.x - dw / 2, b.y - dh * 0.4, dw, dh);
                }
            } else {
                if (b.homing) {
                    ctx.globalAlpha = 0.5;   // 追尾弾は半透明
                    ctx.fillStyle = '#ff88cc';
                    ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
                    ctx.globalAlpha = 1;
                } else {
                    ctx.fillStyle = '#ff4444';
                    ctx.fillRect(b.x - b.w / 2, b.y, b.w, b.h);
                }
            }
        }
    }

    // ===== Items =====
    // 敵撃破時: 真上に飛んでから自由落下
    function spawnItems(x, y, type, count) {
        for (var i = 0; i < count; i++) {
            var spread = (count > 1) ? (i / (count - 1) - 0.5) * 20 : 0;
            items.push({
                x: x + spread, y: y,
                vx: 0, vy: -2.5 - Math.random() * 1.5,
                type: type, age: 0, attracted: false
            });
        }
    }

    // 被弾時パワーばらまき: 斜め扇状に飛ばす → 垂直浮上 → 落下 の3段階挙動
    function spawnDeathPowerItems(x, y, type, count) {
        var fanAngle = Math.PI * 0.66; // 約120°（斜めに飛ばす）
        var baseAngle = -Math.PI / 2;  // 真上
        var ix = Math.max(10, Math.min(W - 10, x));
        for (var i = 0; i < count; i++) {
            var a = baseAngle - fanAngle / 2 + (count > 1 ? fanAngle * (i / (count - 1)) : 0);
            var spd = 3 + Math.random() * 1;
            items.push({
                x: ix, y: y,
                vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
                type: type, age: 0, attracted: false,
                deathPhase: 'fan', deathTimer: 60
            });
        }
    }

    function attractItems(slow) {
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var dx = player.x - it.x, dy = player.y - it.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var autoCollect = player.y < ITEM_AUTO_COLLECT_Y;
            if (autoCollect) it.attracted = true;
            if (slow && dist < ITEM_ATTRACT_RADIUS) it.attracted = true;
            if (it.attracted && dist > 1) {
                // 回収エリアでの引き寄せは高速
                var speed = autoCollect ? 12 : 4.5;
                it.vx = dx / dist * speed; it.vy = dy / dist * speed;
            }
        }
    }

    function forceCollectAllItems() {
        for (var i = 0; i < items.length; i++) items[i].attracted = true;
    }

    function updateItems() {
        for (var i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            it.age++;
            if (it.attracted) {
                // 引き寄せ時は attractItems が毎フレーム vx/vy を更新するのでそれに従う
                it.x += it.vx; it.y += it.vy;
            } else if (it.deathPhase) {
                // 被弾ばらまき: fan(60F斜め) → rise(60F垂直浮上) → fall(垂直落下)
                if (it.deathPhase === 'fan') {
                    it.x += it.vx; it.y += it.vy;
                    it.deathTimer--;
                    if (it.deathTimer <= 0) {
                        it.deathPhase = 'rise'; it.deathTimer = 60;
                        it.vx = 0; it.vy = -1.5;
                    }
                } else if (it.deathPhase === 'rise') {
                    it.x += it.vx; it.y += it.vy;
                    it.deathTimer--;
                    if (it.deathTimer <= 0) {
                        it.deathPhase = 'fall'; it.vx = 0; it.vy = 0;
                    }
                } else { // fall
                    it.vy += 0.1; if (it.vy > 3) it.vy = 3;
                    it.x += it.vx; it.y += it.vy;
                }
            } else {
                // 通常落下（敵撃破ドロップなど）
                it.vy += 0.03; if (it.vy > 1.5) it.vy = 1.5;
                it.x += it.vx; it.y += it.vy;
            }
            // 画面内に収める（左右の壁で跳ね返り）
            if (it.x < 6) { it.x = 6; it.vx = Math.abs(it.vx) * 0.5; }
            if (it.x > W - 6) { it.x = W - 6; it.vx = -Math.abs(it.vx) * 0.5; }
            if (it.y < -40) { it.y = -40; it.vy = Math.abs(it.vy) * 0.3; }
            var dx = player.x - it.x, dy = player.y - it.y;
            if (dx * dx + dy * dy < 16 * 16) { collectItem(it); items.splice(i, 1); continue; }
            if (it.y > H + 20) items.splice(i, 1);
        }
    }

    function collectItem(it) {
        switch (it.type) {
            case 'scoreS': score += 100; break;
            case 'score':  score += 1000; break;
            case 'powerS': power = Math.min(MAX_POWER, power + 1); break;   // +0.01
            case 'power':  power = Math.min(MAX_POWER, power + 10); break;  // +0.10
            case 'bomb':   bombs = Math.min(MAX_BOMBS + 3, bombs + 1); break;
            case 'life':   lives = Math.min(LIFE_CAP, lives + 1); break;
            case 'fullpower': power = MAX_POWER; break;
        }
    }

    // アイテム種 → items.png の col index (16x16セル)
    //   col 0=P(powerS), 1=点(scoreS), 2=大P(power), 3=大点(score), 4=黒星✕, 5=1UP(life), 6=S星✕, 7=フルパワー
    var ITEM_SPRITE_COL = {
        powerS: 0, scoreS: 1, power: 2, score: 3, life: 5, fullpower: 7
    };

    function drawItems() {
        var useSprite = isSpriteReady('items');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var col = ITEM_SPRITE_COL[it.type];
            if (useSprite && col !== undefined) {
                var spriteSize = 16;
                ctx.drawImage(sprites.items, col * 16, 0, 16, 16, it.x - spriteSize / 2, it.y - spriteSize / 2, spriteSize, spriteSize);
                continue;
            }
            // フォールバック（bomb 等のスプライト未対応分）
            var big = (it.type === 'score' || it.type === 'power' || it.type === 'bomb' || it.type === 'life' || it.type === 'fullpower');
            var sz = big ? 10 : 6;
            var color, label;
            switch (it.type) {
                case 'scoreS': case 'score': color = '#4488ff'; label = '\u70B9'; break;
                case 'powerS': case 'power': color = '#ff4444'; label = 'P'; break;
                case 'bomb': color = '#44ff44'; label = 'B'; break;
                case 'life': color = '#aa44ff'; label = '1UP'; break;
                case 'fullpower': color = '#ffcc44'; label = 'F'; break;
            }
            ctx.fillStyle = color;
            ctx.fillRect(it.x - sz, it.y - sz, sz * 2, sz * 2);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
            ctx.strokeRect(it.x - sz, it.y - sz, sz * 2, sz * 2);
            ctx.fillStyle = '#fff';
            ctx.font = (it.type === 'life') ? 'bold 6px sans-serif' : (big ? 'bold 8px sans-serif' : 'bold 6px sans-serif');
            ctx.fillText(label, it.x, it.y + 1);
        }
    }

    // ===== Collect Line =====
    function drawCollectLine() {
        var y = ITEM_AUTO_COLLECT_Y;
        ctx.strokeStyle = 'rgba(255,68,68,0.12)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,68,68,0.35)';
        ctx.font = '10px sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left'; ctx.fillText('\u25B6', 2, y);
        ctx.textAlign = 'right'; ctx.fillText('\u25C0', W - 2, y);
    }

    // ===== Delete Effects =====
    function spawnDeleteEffect(x, y) {
        deleteEffects.push({ x: x, y: y, frame: 0, maxFrame: 16 });
    }
    function updateDeleteEffects() {
        for (var i = deleteEffects.length - 1; i >= 0; i--) {
            deleteEffects[i].frame++;
            if (deleteEffects[i].frame >= deleteEffects[i].maxFrame) deleteEffects.splice(i, 1);
        }
    }
    function drawDeleteEffects() {
        if (!isSpriteReady('deleteEffect')) return;
        var img = sprites.deleteEffect;
        // 256x32, 8 frames of 32x32
        for (var i = 0; i < deleteEffects.length; i++) {
            var de = deleteEffects[i];
            var fi = Math.min(7, Math.floor(de.frame / 2));
            ctx.globalAlpha = 1 - de.frame / de.maxFrame;
            ctx.drawImage(img, fi * 32, 0, 32, 32, de.x - 16, de.y - 16, 32, 32);
        }
        ctx.globalAlpha = 1;
    }

    // ===== Bomb Orbs（夢想封印） =====
    var BOMB_ORB_RADIUS = 60;
    var BOMB_ORB_COUNT = 6;
    var BOMB_LIFE = 240;               // 4秒（60fps前提）
    var BOMB_WRAP_FRAMES = 30;         // 0.5秒 自機を纏う
    var BOMB_SPREAD_FRAMES = 20;       // 約0.33秒 放射状に広がる
    var BOMB_ORB_EXPLODE_DAMAGE = 8;   // 1接触あたりの雑魚ダメージ
    var BOMB_ORB_BOSS_DAMAGE = 18;     // 1接触あたりのボスダメージ

    function launchBombOrbs() {
        bombOrbs = [];
        forceCollectAllItems(); // ボム発動時にアイテム全回収
        // 東方の緊急回避ボム準拠：発動した瞬間に画面上の敵弾を全消去（以降は虹色オーブが追撃で掃討）
        for (var b = 0; b < eBullets.length; b++) {
            spawnDeleteEffect(eBullets[b].x, eBullets[b].y);
            score += 10;
        }
        eBullets = [];
        for (var i = 0; i < BOMB_ORB_COUNT; i++) {
            var a = (Math.PI * 2 / BOMB_ORB_COUNT) * i - Math.PI / 2;
            bombOrbs.push({
                x: player.x, y: player.y,
                vx: 0, vy: 0,
                radius: BOMB_ORB_RADIUS,
                life: BOMB_LIFE,
                hue: (360 / BOMB_ORB_COUNT) * i,
                phase: 'wrap',                              // wrap → spread → homing
                phaseTimer: BOMB_WRAP_FRAMES,
                orbitAngle: a,
                orbitRadius: 20 + Math.random() * 10,
                orbitSpeed: 0.18 + Math.random() * 0.05,    // 反時計回り(angle 減少)
                wobblePhase: Math.random() * Math.PI * 2,
                spin: Math.random() * Math.PI * 2,          // 描画回転
                hitRefs: []                                 // 重複ヒット防止
            });
        }
        bombTimer = BOMB_LIFE;
        invTimer = Math.max(invTimer, BOMB_LIFE);
    }

    function bombHasHit(orb, ref) {
        for (var k = 0; k < orb.hitRefs.length; k++) if (orb.hitRefs[k] === ref) return true;
        return false;
    }

    function findBombTarget(orb) {
        var best = null, bestDist = Infinity;
        if (boss && !boss.entering && !bombHasHit(orb, boss)) {
            var dx = boss.x - orb.x, dy = boss.y - orb.y;
            var d = dx * dx + dy * dy;
            if (d < bestDist) { bestDist = d; best = { x: boss.x, y: boss.y, ref: boss, kind: 'boss' }; }
        }
        for (var j = 0; j < enemies.length; j++) {
            var e = enemies[j];
            if (e.y < -10) continue;
            if (bombHasHit(orb, e)) continue;
            var dx2 = e.x - orb.x, dy2 = e.y - orb.y;
            var d2 = dx2 * dx2 + dy2 * dy2;
            if (d2 < bestDist) { bestDist = d2; best = { x: e.x, y: e.y, ref: e, kind: 'enemy' }; }
        }
        if (best) return best;
        // 攻撃対象なし → 敵弾を追尾
        bestDist = Infinity;
        for (var j = 0; j < eBullets.length; j++) {
            var b = eBullets[j];
            var dx3 = b.x - orb.x, dy3 = b.y - orb.y;
            var d3 = dx3 * dx3 + dy3 * dy3;
            if (d3 < bestDist) { bestDist = d3; best = { x: b.x, y: b.y, ref: b, kind: 'bullet' }; }
        }
        return best;
    }

    function updateBombOrbs() {
        for (var i = bombOrbs.length - 1; i >= 0; i--) {
            var orb = bombOrbs[i];
            orb.life--;
            orb.hue = (orb.hue + 4) % 360;
            orb.spin -= 0.08; // 反時計回り

            if (orb.phase === 'wrap') {
                // 自機を纏うフェーズ: 自機の周りを公転（半径ゆらぎ＋追尾遅延）
                orb.orbitAngle -= orb.orbitSpeed;
                var wobble = Math.sin(frame * 0.12 + orb.wobblePhase) * 5;
                var rad = orb.orbitRadius + wobble;
                var tx = player.x + Math.cos(orb.orbitAngle) * rad;
                var ty = player.y + Math.sin(orb.orbitAngle) * rad;
                orb.x += (tx - orb.x) * 0.35;
                orb.y += (ty - orb.y) * 0.35;
                orb.phaseTimer--;
                if (orb.phaseTimer <= 0) {
                    orb.phase = 'spread';
                    orb.phaseTimer = BOMB_SPREAD_FRAMES;
                    var sx = orb.x - player.x, sy = orb.y - player.y;
                    var sd = Math.sqrt(sx * sx + sy * sy) || 1;
                    orb.vx = (sx / sd) * 6.5;
                    orb.vy = (sy / sd) * 6.5;
                }
            } else if (orb.phase === 'spread') {
                orb.x += orb.vx; orb.y += orb.vy;
                orb.vx *= 0.93; orb.vy *= 0.93;
                orb.phaseTimer--;
                if (orb.phaseTimer <= 0) orb.phase = 'homing';
            } else if (orb.phase === 'homing') {
                var target = findBombTarget(orb);
                if (target) {
                    var dx = target.x - orb.x, dy = target.y - orb.y;
                    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
                    var hitR = (target.kind === 'bullet') ? (orb.radius + (target.ref.size || 4)) : 26;
                    if (target.kind !== 'bullet' && dist < hitR) {
                        if (target.kind === 'enemy') target.ref.hp -= BOMB_ORB_EXPLODE_DAMAGE;
                        else if (target.kind === 'boss') target.ref.hp -= BOMB_ORB_BOSS_DAMAGE * (boss && boss.spellActive ? 0.5 : 1);
                        orb.hitRefs.push(target.ref);
                        spawnExplosion(orb.x, orb.y, '#ffffff', 4);
                        // ヒット後はその場で減速し、次フレームで新ターゲットを探す
                        orb.vx *= 0.4; orb.vy *= 0.4;
                    } else {
                        var homingSpeed = 6;
                        var tvx = (dx / dist) * homingSpeed;
                        var tvy = (dy / dist) * homingSpeed;
                        orb.vx += (tvx - orb.vx) * 0.16;
                        orb.vy += (tvy - orb.vy) * 0.16;
                    }
                } else {
                    orb.vx *= 0.97; orb.vy *= 0.97;
                }
                orb.x += orb.vx; orb.y += orb.vy;
                // 画面端で軽くバウンド
                if (orb.x < 12) { orb.x = 12; orb.vx = Math.abs(orb.vx) * 0.6; }
                if (orb.x > W - 12) { orb.x = W - 12; orb.vx = -Math.abs(orb.vx) * 0.6; }
                if (orb.y < 12) { orb.y = 12; orb.vy = Math.abs(orb.vy) * 0.6; }
                if (orb.y > H - 12) { orb.y = H - 12; orb.vy = -Math.abs(orb.vy) * 0.6; }
            }

            // 敵弾は「ボム弾と直接接触」したときのみ消える
            for (var j = eBullets.length - 1; j >= 0; j--) {
                var bb = eBullets[j];
                var bx = bb.x - orb.x, by = bb.y - orb.y;
                var hr = orb.radius + (bb.size || 4);
                if (bx * bx + by * by < hr * hr) {
                    spawnDeleteEffect(bb.x, bb.y);
                    eBullets.splice(j, 1);
                    score += 10;
                }
            }

            if (orb.life <= 0) {
                spawnExplosion(orb.x, orb.y, 'hsl(' + orb.hue + ',100%,80%)', 6);
                bombOrbs.splice(i, 1);
            }
        }
        if (bombOrbs.length === 0 && bombTimer > 0) bombTimer = 0;
    }

    function drawBombOrbs() {
        var useSprite = isSpriteReady('bombOrb');
        for (var i = 0; i < bombOrbs.length; i++) {
            var orb = bombOrbs[i];
            var alpha = Math.min(1, orb.life / 30);
            ctx.save();
            ctx.translate(orb.x, orb.y);
            ctx.rotate(orb.spin); // 常に反時計回り（spin は減算で更新）

            var r = orb.radius;
            if (useSprite) {
                // プレイヤースプライト下部の虹色グローを使用。サイズは旧描画の見た目（半径 r*1.6 ＝直径 r*3.2）に合わせる
                var ds = r * 3.2;
                ctx.globalAlpha = alpha;
                ctx.drawImage(sprites.bombOrb, -ds / 2, -ds / 2, ds, ds);
                ctx.globalAlpha = 1;
            } else {
                // フォールバック: 動的な radial gradient
                var grd = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.6);
                grd.addColorStop(0, 'hsla(' + orb.hue + ', 100%, 85%, ' + (alpha * 0.9) + ')');
                grd.addColorStop(0.3, 'hsla(' + ((orb.hue + 60) % 360) + ', 100%, 65%, ' + (alpha * 0.6) + ')');
                grd.addColorStop(0.6, 'hsla(' + ((orb.hue + 120) % 360) + ', 100%, 55%, ' + (alpha * 0.3) + ')');
                grd.addColorStop(1, 'hsla(' + ((orb.hue + 180) % 360) + ', 100%, 50%, 0)');
                ctx.fillStyle = grd;
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
                ctx.fill();
                var coreGrd = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
                coreGrd.addColorStop(0, 'rgba(255,255,255,' + alpha + ')');
                coreGrd.addColorStop(0.4, 'hsla(' + orb.hue + ', 100%, 80%, ' + (alpha * 0.9) + ')');
                coreGrd.addColorStop(1, 'hsla(' + ((orb.hue + 180) % 360) + ', 80%, 55%, ' + (alpha * 0.2) + ')');
                ctx.fillStyle = coreGrd;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    // ===== Enemies =====
    // Bullet patterns: 'down', 'way3', 'way5', 'circle', 'aimed', 'diagonal', 'random', 'spread'
    var BULLET_PATTERNS_SMALL = ['down', 'aimed', 'diagonal', 'split'];
    var BULLET_PATTERNS_MEDIUM = ['way3', 'aimed', 'diagonal', 'random', 'spread', 'fan', 'split'];
    var BULLET_PATTERNS_LARGE = ['way5', 'circle', 'way3', 'random', 'spread', 'fan', 'cross'];

    function pickBulletPattern(type) {
        var pool;
        if (type === 'small') pool = BULLET_PATTERNS_SMALL;
        else if (type === 'medium') pool = BULLET_PATTERNS_MEDIUM;
        else pool = BULLET_PATTERNS_LARGE;
        if (waveIndex >= 2 && type === 'small') pool = ['down', 'aimed', 'diagonal', 'way3', 'split'];
        if (waveIndex >= 4 && type === 'small') pool = ['down', 'aimed', 'diagonal', 'way3', 'random', 'spread', 'fan', 'split'];
        if (waveIndex >= 3 && type === 'medium') pool = ['way3', 'way5', 'aimed', 'diagonal', 'circle', 'random', 'spread', 'fan', 'split', 'cross'];
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function spawnEnemy(type) {
        var e = {
            x: 30 + Math.random() * (W - 60), y: -20,
            hp: 2.5, maxHp: 2.5, speed: 1, type: type,
            pattern: 'straight', fireRate: 200,
            fireTimer: Math.floor(Math.random() * 60),
            size: 8, age: 0, baseX: 0,
            dir: Math.random() > 0.5 ? 1 : -1,
            bulletPattern: 'down'
        };
        var patRoll = Math.random();
        if (type === 'small') {
            e.hp = 2.5; e.maxHp = 2.5; e.size = 8;
            e.speed = 1.5 + Math.random() * 1;
            e.fireRate = Math.floor(120 * diff.fireRateMul);
            e.bulletPattern = pickBulletPattern('small');
            if (patRoll > 0.7) { e.pattern = 'sine'; e.baseX = Math.max(50, Math.min(W - 50, e.x)); }
        } else if (type === 'medium') {
            e.hp = 15; e.maxHp = 15; e.size = 14;
            e.speed = 1 + Math.random() * 0.5;
            e.fireRate = Math.floor(70 * diff.fireRateMul);
            e.bulletPattern = pickBulletPattern('medium');
            if (patRoll > 0.5) { e.pattern = 'sine'; e.baseX = Math.max(55, Math.min(W - 55, e.x)); }
        } else if (type === 'large') {
            e.hp = 50; e.maxHp = 50; e.size = 20; e.speed = 0.4;
            e.fireRate = Math.floor(45 * diff.fireRateMul);
            e.bulletPattern = pickBulletPattern('large');
            e.pattern = 'hover'; e.targetY = 60 + Math.random() * 60;
        }
        enemies.push(e);
    }

    function spawnDriftFormation() {
        var count = 7 + Math.floor(Math.random() * 5); // 7-11体
        var dir = Math.random() > 0.5 ? 1 : -1;
        var baseY = 30 + Math.random() * 40;
        var startX = dir > 0 ? -15 : W + 15;
        var spd = 1.5 + Math.random() * 1;
        var spacing = 18;
        for (var i = 0; i < count; i++) {
            enemies.push({
                x: startX - dir * spacing * i,
                y: baseY,
                hp: 2.5, maxHp: 2.5, speed: spd, type: 'small',
                pattern: 'drift', fireRate: Math.floor(110 * diff.fireRateMul),
                fireTimer: Math.floor(Math.random() * 60),
                size: 8, age: 0, baseX: 0, dir: dir,
                bulletPattern: pickBulletPattern('small')
            });
        }
    }

    // 片側の下から出現し逆U字（∩）で反対側へ抜ける編隊。side=0 が左→右、side=1 が右→左
    function spawnInvertedU(side) {
        var countPerSide = 6 + Math.floor(Math.random() * 2); // 6-7体
        var peakY = 45 + Math.random() * 20;
        var duration = 180; // ∩を描ききるフレーム数
        var startX = side === 0 ? 40 : W - 40;
        var endX = side === 0 ? W - 40 : 40;
        for (var i = 0; i < countPerSide; i++) {
            enemies.push({
                x: startX, y: H + 30,
                hp: 2.5, maxHp: 2.5, speed: 1, type: 'small',
                pattern: 'arcPath',
                pathT: -i * 0.10,
                pathSpeed: 1 / duration,
                pathStartX: startX, pathEndX: endX, pathPeakY: peakY,
                fireRate: Math.floor(70 * diff.fireRateMul),
                fireTimer: Math.floor(Math.random() * 30),
                size: 8, age: 0, baseX: 0, dir: side === 0 ? 1 : -1,
                bulletPattern: 'down'
            });
        }
    }

    // 片側の上からS字を描いて降下する編隊。side=1 が左から、side=-1 が右から
    function spawnSCurveFormation(side) {
        var count = 7 + Math.floor(Math.random() * 3); // 7-9
        var startX = side > 0 ? 40 : W - 40;
        for (var i = 0; i < count; i++) {
            enemies.push({
                x: startX, y: -20 - i * 20,
                hp: 2.5, maxHp: 2.5, speed: 1.4, type: 'small',
                pattern: 'sCurve',
                entrySide: side, entryX: startX,
                fireRate: Math.floor(100 * diff.fireRateMul),
                fireTimer: Math.floor(Math.random() * 40),
                size: 8, age: 0, baseX: 0, dir: side,
                bulletPattern: 'aimed'
            });
        }
    }

    // 稲妻: 左右両方の上からZ字（ジグザグ）で降下する編隊（L/R統合）。各5体ずつ計10体。
    // 出現(zone0)と1回目の曲がり(zone1)は緩やか、2回目の降下(zone2)は従来どおり。
    // 射撃は出現した瞬間から、自機狙い5発バースト×2回（全弾同速、バーストごとに1発目で方向固定）。
    function spawnZCurveFormation() {
        var perSide = 5;
        var sides = [1, -1];
        for (var si = 0; si < sides.length; si++) {
            var side = sides[si];
            var startX = side > 0 ? 30 : W - 30;
            for (var i = 0; i < perSide; i++) {
                enemies.push({
                    x: startX, y: -20 - i * 24,
                    hp: 2.5, maxHp: 2.5, speed: 1.5, type: 'small',
                    pattern: 'zCurve',
                    entrySide: side, entryX: startX,
                    fireTimer: 0, size: 8, age: 0, baseX: 0, dir: side,
                    lnColor: 2, lnTimer: 0, lnSchedIdx: 0, burstAim: []  // 中弾8色パレットの紫=index2
                });
            }
        }
    }

    // 横断: 小型が左右から各15体、上部を高さ・出現タイミングをランダムに、まっすぐ平行に高速横断する。
    // 出現後 CROSS_FIRE_DELAY で一度だけ下向き扇（5/7/9/11way）を放つ。
    function spawnCrossingFormation() {
        var sides = [1, -1];
        for (var si = 0; si < sides.length; si++) {
            var dir = sides[si];
            var startX = dir > 0 ? -20 : W + 20;
            for (var i = 0; i < CROSS_PER_SIDE; i++) {
                enemies.push({
                    x: startX, y: 30 + Math.random() * 110,   // 高さを一定範囲(30〜140)でランダム
                    hp: 2.5, maxHp: 2.5, speed: CROSS_SPEED, type: 'small',
                    pattern: 'crossing',
                    fireTimer: 0, size: 8, age: 0, dir: dir,
                    appearDelay: Math.floor(Math.random() * 45),  // 出現タイミングを一定範囲(0〜0.75秒)でランダム
                    crossFired: false
                });
            }
        }
    }


    //  heavy=true （重降下狙撃）    : 自機狙い1wayを40発撃ち続ける
    // 停止位置(targetY)はウェーブ全体で共通＝横一列に揃える
    function spawnTopAimedWave(count, heavy) {
        count = count || (5 + Math.floor(Math.random() * 4));
        var spacing = (W - 60) / (count - 1 || 1);
        var stopY = 40 + Math.random() * 20; // ウェーブ共通の停止Y（横一列に揃える）
        // 滝の弾色はウェーブごとに1色だけランダム抽選（全弾同色）。グミ撃ちは固定で index 1（赤）
        var snipeColor = heavy ? 1 : Math.floor(Math.random() * 16);
        if (heavy) {
            // グミ撃ち: 中型9体。左右どちらかから順に上から出現（発射タイミングをずらす）、退場(降下)は全員一斉
            var fromLeft = Math.random() < 0.5;
            var descendTime = Math.ceil((stopY + 15) / 1.0);           // 出現位置(-15)→停止Yまでの降下フレーム
            var burstDur = GUMMI_SCHEDULE[GUMMI_SCHEDULE.length - 1].t; // 全バースト撃ち切りまでの時間
            var descendAtAge = (count - 1) * GUMMI_STAGGER + descendTime + burstDur + 60; // 最後の1体が撃ち終えて+1秒で全員退場
            for (var gi = 0; gi < count; gi++) {
                var gx = 30 + spacing * gi;
                var rank = fromLeft ? gi : (count - 1 - gi);  // 出現順（0=最初に出る側）
                enemies.push({
                    x: gx, y: -15,
                    hp: 12, maxHp: 12, speed: 1.0, type: 'medium',
                    pattern: 'topHover', gummi: true,
                    fireTimer: 0, size: 14, age: 0, baseX: gx, dir: 1,
                    snipeColor: snipeColor, targetY: stopY,
                    appearDelay: rank * GUMMI_STAGGER,  // この age になるまで画面外で待機
                    descendAtAge: descendAtAge,         // この age で全員一斉に退場降下
                    burstTimer: 0, schedIdx: 0, burstAim: []
                });
            }
            return;
        }
        for (var i = 0; i < count; i++) {
            var ex = 30 + spacing * i;
            enemies.push({
                x: ex, y: -15,
                hp: 2.5, maxHp: 2.5, speed: 1.0, type: 'small',
                pattern: 'topHover', fireTimer: 0,
                size: 8, age: 0, baseX: ex, dir: 1,
                snipeMode: 'waterfall',
                shotInterval: WF_INTERVAL,   // 滝は固定間隔（弾速は発射順にグラデーション）
                shotsToFire: 20, shotsFired: 0,
                descendDelay: 165,  // 撃ち終わってから降下するまでの待機（2.75秒、最後の弾を見せてから降りる）
                snipeColor: snipeColor,
                targetY: stopY
            });
        }
    }

    // 画面上部左右に大型2体が固定して弾幕を放つ
    function spawnDualTurrets() {
        var positions = [{ x: 60, y: 50, spin: 1 }, { x: W - 60, y: 50, spin: -1 }];
        for (var i = 0; i < 2; i++) {
            enemies.push({
                x: positions[i].x, y: -20,
                hp: 75, maxHp: 75, speed: 0.8, type: 'large',
                pattern: 'hover', fireRate: Math.floor(35 * diff.fireRateMul),
                fireTimer: Math.floor(Math.random() * 20),
                size: 20, age: 0, baseX: positions[i].x, dir: 1,
                bulletPattern: 'turretDual',
                spinDir: positions[i].spin, // 左=-1(左回転), 右=1(右回転)
                targetY: positions[i].y
            });
        }
    }

    // ===== Wave Script System =====
    var waveScript = [];
    var waveScriptIdx = 0;

    // 道中ウェーブを「振り付け」して生成する。東方道中の緩急を意識し、
    //  - 同時出現は最大2（しかも両方とも軽量パターンのときだけ）
    //  - 重編成（mediumEscort/largeTank/topAimedHeavy）と砲台（dualTurret）は必ず単独スロット
    //  - 重いスロットは連続させず、直後に余裕（長めの間隔）を取る
    //  - 使えるパターンと出現確率を stage（ループ回数, 上限あり）と難易度で重み付け
    function buildWaveScript() {
        waveScript = [];
        waveScriptIdx = 0;
        var t = 30;
        var stage = Math.min(waveIndex, 5);     // ループ毎の難易度上昇に上限（破綻防止）
        var stageScale = 1 + stage * 0.12;
        var diffW = ({ easy: 0, normal: 1, hard: 2, lunatic: 3 })[diffKey];
        if (diffW === undefined) diffW = 1;

        // 軽量パターン（同時出現を許す）。出現するのはプラクティスにある道中パターンのみ
        var lightPool = ['sCurveL', 'sCurveR', 'zCurve', 'topAimed'];
        if (stage >= 1 || diffW >= 1) lightPool.push('invertedUL', 'invertedUR');
        // 重量パターン（必ず単独スロット）
        var heavyPool = ['mediumEscort', 'largeTank', 'crossing'];
        if (stage >= 2 || diffW >= 2) heavyPool.push('topAimedHeavy');
        if (stage >= 2 || diffW >= 3) heavyPool.push('dualTurret');

        function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

        var slots = Math.min(11, 7 + stage);    // ウェーブ内の「山」の数
        var lastHeavy = -2;                      // 重いスロットを連続させない
        for (var i = 0; i < slots; i++) {
            var canHeavy = heavyPool.length > 0 && (i - lastHeavy) >= 2 && i > 0;
            var heavyChance = 0.16 + 0.06 * diffW + 0.04 * stage;
            if (canHeavy && Math.random() < heavyChance) {
                // 重編成は単独。直後にやや長めの間隔で立て直す時間を作る
                waveScript.push({ time: t, pattern: pick(heavyPool) });
                lastHeavy = i;
                t += Math.max(220, Math.floor(440 / stageScale));
            } else {
                // 軽量パターン。確率で2個目を同時出現（両方とも軽量＝弾幕が破綻しない）
                waveScript.push({ time: t, pattern: pick(lightPool) });
                var doubleChance = 0.10 + 0.10 * diffW + 0.04 * stage;
                if (Math.random() < doubleChance) {
                    waveScript.push({ time: t, pattern: pick(lightPool) });
                }
                t += Math.max(150, Math.floor(330 / stageScale));
            }
        }
        bossInterval = t + 300;
    }

    function executeWaveEvent(pat) {
        switch (pat) {
            case 'formation': spawnDriftFormation(); break;
            // 滝: 敵数だけ難易度で増加（Easy=7 / Normal=8 / Hard=9 / Lunatic=10）。弾数・弾速・間隔は難易度非依存
            case 'topAimed': spawnTopAimedWave(7 + ({ easy: 0, normal: 1, hard: 2, lunatic: 3 })[diffKey], false); break;
            case 'topAimedHeavy': spawnTopAimedWave(9, true); break;  // グミ撃ち=中型9体固定
            case 'mediumEscort':
                spawnEnemy('medium');
                for (var j = 0; j < 5; j++) spawnEnemy('small');
                break;
            case 'largeTank':
                spawnEnemy('large');
                for (var j = 0; j < 6; j++) spawnEnemy('small');
                break;
            case 'dualTurret':
                spawnDualTurrets();
                break;
            case 'invertedUL':
                spawnInvertedU(0);
                break;
            case 'invertedUR':
                spawnInvertedU(1);
                break;
            case 'sCurveL':
                spawnSCurveFormation(1);
                break;
            case 'sCurveR':
                spawnSCurveFormation(-1);
                break;
            case 'zCurve':       // 稲妻（L/R統合・両側から出現）
                spawnZCurveFormation();
                break;
            case 'crossing':     // 横断（小型が左右から各15体、高速平行横断）
                spawnCrossingFormation();
                break;
        }
    }

    // ボス種類: 星弾/楔弾/氷弾/札弾
    var BOSS_KINDS = ['star', 'wedge', 'ice', 'seal'];
    var BOSS_BODY_COLORS = {
        star:  { main: '#cc2222', dark: '#991111', halo: '#ffaa88' },
        wedge: { main: '#6644cc', dark: '#3322aa', halo: '#aa88ff' },
        ice:   { main: '#3399dd', dark: '#1166aa', halo: '#aaddff' },
        seal:  { main: '#dd9922', dark: '#aa6600', halo: '#ffd888' }
    };
    // 新スプライト準拠の色 index
    //  Sheet1 (16色, 16x16, wedge/ice/seal/小弾/小星弾): 0=灰 1=赤橙 2=赤 3=桃 4=紫 5=青紫 6=青 7=水 8=淡水 9=緑 10=淡緑 11=黄緑 12=黄 13=黃橙 14=橙 15=灰
    //  Sheet2/3 (8色, 32x32, star/large/medium): 0=灰 1=赤 2=紫 3=青 4=水 5=緑 6=黃 7=白
    var BOSS_ACCENT_COL = { star: 1, wedge: 4, ice: 8, seal: 12 };

    function spawnBoss() {
        bossActive = true;
        var kind = BOSS_KINDS[Math.floor(Math.random() * BOSS_KINDS.length)];
        boss = {
            x: W / 2, y: -40,
            hp: 600,
            maxHp: 600,
            size: 30, phase: 0, phaseTimer: 0,
            fireTimer: 0, age: 0, entering: true, firing: false,
            // ボス種類
            bulletKind: kind,
            // 大技（スペルカード）
            spellActive: false, spellsUsed: [], spellIdx: -1,
            spellTimer: 0, spellDuration: 0, spellFlash: 0,
            // 移動モード
            moveMode: 'sine', moveTimer: 0,
            targetX: W / 2, targetY: 70,
            dashTargetX: W / 2, dashTargetY: 70,
            // スポナー召喚タイマー（最初の召喚までの時間）
            spawnerTimer: 540
        };
    }

    // ボスの弾属性を弾オブジェクト用の {bulletType, size, color, spin} に変換
    function bossBulletShape(sizeHint) {
        var k = (boss && boss.bulletKind) || 'star';
        if (k === 'star')  return { bulletType: 'star',  size: sizeHint + 2, color: BOSS_ACCENT_COL.star, spin: Math.random() * Math.PI * 2 };
        if (k === 'wedge') return { bulletType: 'wedge', size: sizeHint, color: BOSS_ACCENT_COL.wedge };
        if (k === 'ice')   return { bulletType: 'ice',   size: sizeHint, color: Math.floor(Math.random() * 16) };
        if (k === 'seal')  return { bulletType: 'seal',  size: sizeHint, color: BOSS_ACCENT_COL.seal };
        return { bulletType: 'medium', size: sizeHint, color: 0 };
    }

    function moveEnemy(e) {
        if (e.pattern === 'straight') { e.y += e.speed; }
        else if (e.pattern === 'sine') {
            e.y += e.speed;
            var target = e.baseX + Math.sin(e.age * 0.04) * 40;
            e.x = Math.max(e.size, Math.min(W - e.size, target));
        }
        else if (e.pattern === 'drift') { e.x += e.dir * e.speed * 1.5; e.y += Math.sin(e.age * 0.02) * 0.5; }
        else if (e.pattern === 'hover') {
            if (e.y < e.targetY) e.y += e.speed;
            e.x += Math.sin(e.age * 0.015) * 0.8;
            e.x = Math.max(e.size, Math.min(W - e.size, e.x));
        }
        else if (e.pattern === 'topHover') {
            if (e.gummi) {
                // グミ撃ち: 出現前は画面外で待機 → 停止位置まで降下して射撃 → 全員同じ age で一斉に退場降下
                if (e.age < e.appearDelay) { /* 出現待ち（y=-15のまま） */ }
                else if (e.age >= e.descendAtAge) { e.y += e.speed * 1.5; }
                else if (e.y < e.targetY) { e.y += e.speed; }
            } else {
                // 滝: 停止位置(targetY)まで降下→停止して射撃→撃ち終わったら二拍おいて無射撃でまっすぐ降りていく
                if (e.y < e.targetY) { e.y += e.speed; }
                else if (e.shotsFired >= e.shotsToFire) {
                    if (e.descendDelay > 0) { e.descendDelay--; }
                    else { e.y += e.speed * 1.5; }
                }
            }
        }
        else if (e.pattern === 'sineDrift') {
            e.x += e.dir * e.speed * 1.3;
            e.y = e.baseY + Math.sin(e.age * 0.05) * 30;
        }
        else if (e.pattern === 'arcPath') {
            e.pathT += e.pathSpeed;
            if (e.pathT < 0) {
                e.x = e.pathStartX; e.y = H + 30;
            } else if (e.pathT <= 1) {
                e.x = e.pathStartX + (e.pathEndX - e.pathStartX) * e.pathT;
                e.y = (H + 30) - Math.sin(e.pathT * Math.PI) * (H + 30 - e.pathPeakY);
            } else {
                e.y += 4;
            }
        }
        else if (e.pattern === 'sCurve') {
            e.y += e.speed;
            if (e.y > -10) {
                // S字: 上→中央寄り膨らみ→下へ。振幅を画面内に収める
                var u = Math.max(0, Math.min(1, e.y / H));
                var swing = Math.sin(u * Math.PI * 2) * 100;
                e.x = e.entryX + e.entrySide * swing;
                if (e.x < 20) e.x = 20;
                if (e.x > W - 20) e.x = W - 20;
            }
        }
        else if (e.pattern === 'zCurve') {
            e.y += e.speed;
            if (e.y > 0) {
                var zone = Math.floor(Math.min(H - 1, e.y) / (H / 3)); // 0,1,2
                var horzDir = (zone === 1) ? -e.entrySide : e.entrySide;
                // 出現(zone0)と1回目の曲がり(zone1)は横に大きく動く(2.5)、2回目の降下(zone2)は従来(1.7)
                var horzSpd = (zone === 2) ? 1.7 : 2.5;
                e.x += horzDir * horzSpd;
                if (e.x < 20) e.x = 20;
                if (e.x > W - 20) e.x = W - 20;
            }
        }
        else if (e.pattern === 'crossing') {
            // 出現タイミングまで画面外で待機 → まっすぐ平行に高速横断
            if (e.age >= e.appearDelay) e.x += e.dir * e.speed;
        }
        else if (e.pattern === 'spawnerHover') {
            if (e.y < e.targetSy) e.y += e.speed;
            else e.x += Math.sin(e.age * 0.03) * 0.4;
        }
    }

    function updateEnemies() {
        if (bossActive) {
            updateBoss();
            // ボス戦中もスポナーは個別に更新（enemies配列に同居）
            for (var i = enemies.length - 1; i >= 0; i--) {
                var e = enemies[i];
                if (e.type !== 'spawner') { enemies.splice(i, 1); continue; }
                e.age++;
                moveEnemy(e);
                e.fireTimer++;
                if (e.fireTimer >= e.fireRate && e.y > 0) { e.fireTimer = 0; fireEnemyBullet(e); }
                if (e.lifetime !== undefined) { e.lifetime--; if (e.lifetime <= 0) e.hp = 0; }
                if (e.hp <= 0) { enemyDestroyed(e); enemies.splice(i, 1); continue; }
            }
            return;
        }
        waveTimer++;

        // プラクティス（道中パターン）: 既存敵が全滅したら成功
        if (practiceMode) {
            for (var i = enemies.length - 1; i >= 0; i--) {
                var e = enemies[i]; e.age++;
                moveEnemy(e);
                tickEnemyFire(e);
                if (e.hp <= 0) { enemyDestroyed(e); enemies.splice(i, 1); continue; }
                if (e.y > H + 40 || e.x < -40 || e.x > W + 40) enemies.splice(i, 1);
            }
            if (waveTimer > 5 && enemies.length === 0) practiceEnd('cleared');
            return;
        }

        if (preBoss) {
            // 新しい敵は出さない。既存の敵は通常移動のまま
            for (var i = enemies.length - 1; i >= 0; i--) {
                var e = enemies[i]; e.age++;
                moveEnemy(e);
                tickEnemyFire(e);
                if (e.hp <= 0) { enemyDestroyed(e); enemies.splice(i, 1); continue; }
                if (e.y > H + 40 || e.x < -40 || e.x > W + 40) enemies.splice(i, 1);
            }
            if (enemies.length === 0) {
                forceCollectAllItems();
                for (var j = 0; j < eBullets.length; j++) spawnDeleteEffect(eBullets[j].x, eBullets[j].y);
                eBullets = [];
                preBoss = false; spawnBoss();
            }
            return;
        }

        // Wave Script: 定義されたパターンに従って出現
        while (waveScriptIdx < waveScript.length && waveTimer >= waveScript[waveScriptIdx].time) {
            executeWaveEvent(waveScript[waveScriptIdx].pattern);
            waveScriptIdx++;
        }

        if (waveTimer >= bossInterval) {
            waveTimer = 0; waveIndex++;
            preBoss = true;
            return;
        }

        for (var i = enemies.length - 1; i >= 0; i--) {
            var e = enemies[i]; e.age++;
            moveEnemy(e);

            tickEnemyFire(e);
            if (e.hp <= 0) { enemyDestroyed(e); enemies.splice(i, 1); continue; }
            if (e.y > H + 40 || e.x < -40 || e.x > W + 40) enemies.splice(i, 1);
        }
    }

    // 敵1体の発射処理（道中／プラクティス／preBoss の全ループ共通）
    function tickEnemyFire(e) {
        e.fireTimer++;
        if (e.pattern === 'topHover') {
            if (e.gummi) {
                // 停止位置に着いてから GUMMI_SCHEDULE に沿ってバースト発射（退場開始まで）
                if (e.y >= e.targetY && e.age >= e.appearDelay && e.age < e.descendAtAge) {
                    e.burstTimer++;
                    while (e.schedIdx < GUMMI_SCHEDULE.length && GUMMI_SCHEDULE[e.schedIdx].t <= e.burstTimer) {
                        fireGummiShot(e, GUMMI_SCHEDULE[e.schedIdx]);
                        e.schedIdx++;
                    }
                }
            } else if (e.y >= e.targetY && e.shotsFired < e.shotsToFire && e.fireTimer >= e.shotInterval) {
                // 滝: 停止位置に着いてから規定数だけ発射。撃ち終わったら以降は撃たない
                e.fireTimer = 0; fireSnipeShot(e); e.shotsFired++;
            }
        } else if (e.pattern === 'zCurve') {
            // 稲妻: 出現(y>0)後 LN_FIRE_DELAY フレーム待ってから LN_SCHEDULE に沿ってバースト射撃
            if (e.y > 0 && e.lnSchedIdx < LN_SCHEDULE.length) {
                e.lnTimer++;
                var st = e.lnTimer - LN_FIRE_DELAY;  // 発射開始からの経過（最初の発射を2秒遅らせる）
                while (e.lnSchedIdx < LN_SCHEDULE.length && LN_SCHEDULE[e.lnSchedIdx].t <= st) {
                    fireLightningShot(e, LN_SCHEDULE[e.lnSchedIdx]);
                    e.lnSchedIdx++;
                }
            }
        } else if (e.pattern === 'crossing') {
            // 横断: 出現後 CROSS_FIRE_DELAY で一度だけ扇を放つ
            if (!e.crossFired && e.age >= e.appearDelay + CROSS_FIRE_DELAY) {
                e.crossFired = true; fireCrossingFan(e);
            }
        } else if (e.fireTimer >= e.fireRate && e.y > 10 && e.y < H * 0.65) {
            e.fireTimer = 0; fireEnemyBullet(e);
        }
    }

    // 滝(waterfall)の射撃。真下に連射、小弾（素材①の丸弾）・ウェーブごとに抽選した1色で全弾同色。
    // 弾速グラデーション：発射順に WF_V0(最遅) → WF_VMAX(最速) へ線形に上げる（各弾は等速）。
    // 後発の速い弾が先発の遅い弾を追い越し、中央あたりで最後の弾が最初の弾を追い越す
    function fireSnipeShot(e) {
        var n = e.shotsToFire > 1 ? e.shotsToFire - 1 : 1;
        var v = WF_V0 + (WF_VMAX - WF_V0) * (e.shotsFired / n);
        eBullets.push({ x: e.x, y: e.y + e.size, vx: 0, vy: v, size: 2.25, grazed: false, color: e.snipeColor, bulletType: 'small' });
    }

    // グミ撃ちの射撃。GUMMI_SCHEDULE の1エントリぶんを発射。バースト1発目(shot===0)で自機方向を捕捉し、
    // 以降そのバーストはプレイヤーが動いても同じ向きで撃つ。弾速はバースト内で GM_V0→GM_VMAX のグラデーション（遅→速）。
    function fireGummiShot(e, entry) {
        if (entry.shot === 0) {
            e.burstAim[entry.burst] = Math.atan2(player.y - e.y, player.x - e.x);
        }
        var ang = e.burstAim[entry.burst];
        var v = GM_V0 + (GM_VMAX - GM_V0) * entry.grad;
        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, size: 6, grazed: false, color: e.snipeColor, bulletType: 'large' });
    }

    // 稲妻の射撃。グミ撃ち似だが全弾同速(LN_SPEED)。バースト1発目(shot===0)で自機方向を捕捉し、以降同じ向き。
    function fireLightningShot(e, entry) {
        if (entry.shot === 0) {
            e.burstAim[entry.burst] = Math.atan2(player.y - e.y, player.x - e.x);
        }
        var ang = e.burstAim[entry.burst];
        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * LN_SPEED, vy: Math.sin(ang) * LN_SPEED, size: 5, grazed: false, color: e.lnColor, bulletType: 'medium' });
    }

    // 横断の射撃。下向き±60°の扇を一度だけ。弾数は wayCount+2（5/7/9/11）、速めの小弾。
    function fireCrossingFan(e) {
        var base = Math.PI / 2, half = Math.PI / 3;
        var n = diff.wayCount + 2;
        for (var i = 0; i < n; i++) {
            var a = base - half + (half * 2 / (n - 1)) * i;
            eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * CROSS_BULLET_SPEED, vy: Math.sin(a) * CROSS_BULLET_SPEED, size: 3, grazed: false, color: 2, bulletType: 'small' });
        }
    }

    function fireEnemyBullet(e) {
        var angle = Math.atan2(player.y - e.y, player.x - e.x);
        var spd = (1.5 + Math.random() * 0.5) * diff.speed;
        var sz = e.type === 'small' ? 3 : e.type === 'medium' ? 5 : 6;
        var bt = e.type === 'large' ? 'large' : e.type === 'medium' ? 'medium' : 'small';
        var bp = e.bulletPattern || 'down';
        // Assign sprite color based on bullet pattern
        var col = bp === 'aimed' ? 0 : bp === 'way3' ? 3 : bp === 'way5' ? 4 :
                  bp === 'circle' ? 5 : bp === 'diagonal' ? 1 : bp === 'random' ? 6 :
                  bp === 'spread' ? 2 : bp === 'cross' ? 4 : bp === 'fan' ? 2 :
                  bp === 'split' ? 1 : 0;

        switch (bp) {
            case 'down': {
                // 縦方向の連射（Easy 3 / Normal 5 / Hard 7 / Lunatic 9）
                var base = Math.PI / 2;
                var n = diff.wayCount;
                var half = (n - 1) / 2;
                for (var i = 0; i < n; i++) {
                    var k = i - half;
                    var a = base + k * 0.12;
                    eBullets.push({ x: e.x + k * 6, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'way3': {
                var base = Math.PI / 2;
                var n = diff.wayCount;
                var half = (n - 1) / 2;
                for (var i = 0; i < n; i++) {
                    var k = i - half;
                    var a = base + k * 0.3;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'way5': {
                var base = Math.PI / 2;
                var n = diff.wayCount + 2; // way3より常に密度が高い
                var half = (n - 1) / 2;
                for (var i = 0; i < n; i++) {
                    var k = i - half;
                    var a = base + k * 0.25;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'circle': {
                var n = Math.max(3, Math.floor(5 * diff.bullets));
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + e.age * 0.03;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd * 0.8, vy: Math.sin(a) * spd * 0.8, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'aimed': {
                // 自機狙い: Easy 1 / Normal 3 / Hard 5 / Lunatic 7
                var n = diff.aimedCount;
                if (n <= 1) {
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, size: sz, grazed: false, color: col, bulletType: bt });
                } else {
                    var spread = 0.18 + 0.04 * (n - 3); // 弾数増加に合わせて扇を広げる
                    for (var i = 0; i < n; i++) {
                        var a = angle - spread + (spread * 2 / (n - 1)) * i;
                        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: sz, grazed: false, color: col, bulletType: bt });
                    }
                }
                break;
            }
            case 'diagonal': {
                // 3方向: 自機側斜め、反対斜め、真下
                var dirX = e.x < W / 2 ? 1 : -1;
                eBullets.push({ x: e.x, y: e.y, vx: dirX * spd * 0.7, vy: spd * 0.7, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x, y: e.y, vx: -dirX * spd * 0.5, vy: spd * 0.85, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x, y: e.y, vx: 0, vy: spd, size: sz, grazed: false, color: col, bulletType: bt });
                break;
            }
            case 'random': {
                // 最低3発確保
                var n = e.type === 'large' ? 5 : (e.type === 'medium' ? 4 : 3);
                for (var i = 0; i < n; i++) {
                    var a = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
                    var s = spd * (0.7 + Math.random() * 0.6);
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'spread': {
                // 全方向バラマキ（弾幕STG風）
                var n = e.type === 'large' ? Math.floor(12 * diff.bullets) :
                        e.type === 'medium' ? Math.floor(8 * diff.bullets) :
                        Math.floor(5 * diff.bullets);
                var offset = e.age * 0.08; // 回転するバラマキ
                var s = spd * 0.7;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + offset;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'cross': {
                // 十字4方向 + 自機狙い（aimedCount発）
                var rot = e.age * 0.04;
                for (var i = 0; i < 4; i++) {
                    var a = rot + (Math.PI * 2 / 4) * i;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd * 0.9, vy: Math.sin(a) * spd * 0.9, size: sz, grazed: false, color: col, bulletType: bt });
                }
                var an = diff.aimedCount;
                if (an <= 1) {
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * spd * 1.1, vy: Math.sin(angle) * spd * 1.1, size: sz, grazed: false, color: 0, bulletType: bt });
                } else {
                    var asp = 0.18 + 0.04 * (an - 3);
                    for (var i = 0; i < an; i++) {
                        var aa = angle - asp + (asp * 2 / (an - 1)) * i;
                        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(aa) * spd * 1.1, vy: Math.sin(aa) * spd * 1.1, size: sz, grazed: false, color: 0, bulletType: bt });
                    }
                }
                break;
            }
            case 'fan': {
                // 広角扇（下向き±60度）、弾数は wayCount+2（5/7/9/11）
                var base = Math.PI / 2;
                var half = Math.PI / 3;
                var n = diff.wayCount + 2;
                for (var i = 0; i < n; i++) {
                    var a = base - half + (half * 2 / (n - 1)) * i;
                    var s = spd * (0.8 + (i % 2) * 0.2);
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: sz, grazed: false, color: col, bulletType: bt });
                }
                break;
            }
            case 'split': {
                // 左右の平行ストリーム（各2発＝4発）＋真下1発
                var sideSpd = spd * 0.9;
                var sideAng = Math.PI / 2 + 0.5;
                var sideAng2 = Math.PI / 2 - 0.5;
                eBullets.push({ x: e.x - 6, y: e.y, vx: Math.cos(sideAng) * sideSpd, vy: Math.sin(sideAng) * sideSpd, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x - 10, y: e.y + 4, vx: Math.cos(sideAng) * sideSpd, vy: Math.sin(sideAng) * sideSpd, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x + 6, y: e.y, vx: Math.cos(sideAng2) * sideSpd, vy: Math.sin(sideAng2) * sideSpd, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x + 10, y: e.y + 4, vx: Math.cos(sideAng2) * sideSpd, vy: Math.sin(sideAng2) * sideSpd, size: sz, grazed: false, color: col, bulletType: bt });
                eBullets.push({ x: e.x, y: e.y, vx: 0, vy: spd, size: sz, grazed: false, color: col, bulletType: bt });
                break;
            }
            case 'spawnerRing': {
                // スポナー: 全方位リング（ボスの弾種で） + 自機狙い3発
                var kind = e.spawnerKind || 'star';
                var bulletMap = {
                    star:  { bulletType: 'star',  size: 5, color: BOSS_ACCENT_COL.star },
                    wedge: { bulletType: 'wedge', size: 4, color: BOSS_ACCENT_COL.wedge },
                    ice:   { bulletType: 'ice',   size: 4, color: BOSS_ACCENT_COL.ice },
                    seal:  { bulletType: 'seal',  size: 4, color: BOSS_ACCENT_COL.seal }
                };
                var sh = bulletMap[kind] || bulletMap.star;
                var ringSpd = spd * 0.8;
                var n = Math.max(6, Math.floor(7 * diff.bullets));
                var rot = e.age * 0.06;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + rot;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * ringSpd, vy: Math.sin(a) * ringSpd, size: sh.size, grazed: false, color: sh.color, bulletType: sh.bulletType, spin: Math.random() * Math.PI * 2 });
                }
                var an = diff.aimedCount;
                if (an <= 1) {
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, size: sh.size, grazed: false, color: 0, bulletType: sh.bulletType, spin: Math.random() * Math.PI * 2 });
                } else {
                    var asp = 0.2 + 0.04 * (an - 3);
                    for (var i = 0; i < an; i++) {
                        var a2 = angle - asp + (asp * 2 / (an - 1)) * i;
                        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a2) * spd, vy: Math.sin(a2) * spd, size: sh.size, grazed: false, color: 0, bulletType: sh.bulletType, spin: Math.random() * Math.PI * 2 });
                    }
                }
                break;
            }
            case 'turretDual': {
                // 自機狙い広角扇（中弾）: aimedCount+2 (3/5/7/9)
                var aimedN = diff.aimedCount + 2;
                var aimedSpread = 0.5;
                if (aimedN <= 1) {
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, size: 5, grazed: false, color: 0, bulletType: 'medium' });
                } else {
                    for (var i = 0; i < aimedN; i++) {
                        var a = angle - aimedSpread + (aimedSpread * 2 / (aimedN - 1)) * i;
                        eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: 5, grazed: false, color: 0, bulletType: 'medium' });
                    }
                }
                // 回転全方位（大弾）: 左の敵は左回転、右の敵は右回転
                var spinN = Math.floor(10 * diff.bullets);
                var spinDir = e.spinDir || 1;
                var spinOffset = e.age * 0.06 * spinDir;
                var s = spd * 0.65;
                for (var i = 0; i < spinN; i++) {
                    var a = (Math.PI * 2 / spinN) * i + spinOffset;
                    eBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 6, grazed: false, color: 5, bulletType: 'large' });
                }
                break;
            }
        }
    }

    function enemyDestroyed(e) {
        spawnExplosion(e.x, e.y, '#ff4444', e.size > 14 ? 12 : 6);
        if (e.type === 'spawner') {
            spawnExplosion(e.x, e.y, '#ffffff', 16);
            score += 1500;
            // スポナーはアイテムを落とさない
            return;
        }
        score += e.type === 'small' ? 100 : e.type === 'medium' ? 500 : 2000;
        if (practiceMode) return; // プラクティス中はアイテムを落とさない
        if (e.type === 'small') {
            var r = Math.random();
            if (r < 0.45) spawnItems(e.x, e.y, 'powerS', 1);
            else if (r < 0.55) { spawnItems(e.x, e.y, 'powerS', 1); spawnItems(e.x, e.y, 'scoreS', 1); }
            else spawnItems(e.x, e.y, 'scoreS', 1);
        } else if (e.type === 'medium') {
            spawnItems(e.x, e.y, 'score', 1);
            spawnItems(e.x, e.y, 'powerS', 2);
            if (Math.random() < 0.5) spawnItems(e.x, e.y, 'power', 1);
            else spawnItems(e.x, e.y, 'scoreS', 2);
        } else if (e.type === 'large') {
            spawnItems(e.x, e.y, 'score', 3); spawnItems(e.x, e.y, 'scoreS', 5);
            spawnItems(e.x, e.y, 'power', 2); spawnItems(e.x, e.y, 'powerS', 4);
            var rng = Math.random();
            if (rng < 0.15) spawnItems(e.x, e.y, 'life', 1);
            else if (rng < 0.35) spawnItems(e.x, e.y, 'bomb', 1);
        }
    }

    function drawEnemies() {
        var useSpriteL = isSpriteReady('bulletL');
        var useMagic = isSpriteReady('magicCircle');
        for (var i = 0; i < enemies.length; i++) {
            var e = enemies[i];
            ctx.save(); ctx.translate(e.x, e.y);

            if (e.type === 'spawner') {
                // スポナー: 小さい魔法陣 + 白い大弾スプライト
                if (useMagic) {
                    ctx.save();
                    ctx.rotate(e.age * 0.04);
                    ctx.globalAlpha = 0.55;
                    var mcSize = e.size * 4.2;
                    ctx.drawImage(sprites.magicCircle, -mcSize / 2, -mcSize / 2, mcSize, mcSize);
                    ctx.restore();
                }
                if (useSpriteL) {
                    // col=7 (白) の大弾を 32x32 で正方形描画（魔法陣と中心を合わせる）
                    var bs = e.size * 2.2;
                    ctx.drawImage(sprites.bulletL, 7 * 32, 0, 32, 32, -bs / 2, -bs / 2, bs, bs);
                } else {
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath(); ctx.arc(0, 0, e.size, 0, Math.PI * 2); ctx.fill();
                }
                // スポナーはHPバー非表示（破壊可能・寿命でも消滅）
                ctx.restore();
                continue;
            }

            var ekey = e.type === 'large' ? 'enemyLarge' : e.type === 'medium' ? 'enemyMedium' : 'enemySmall';
            var ecfg = e.type === 'large' ? CHAR_SPRITES.enemyLarge : e.type === 'medium' ? CHAR_SPRITES.enemyMedium : CHAR_SPRITES.enemySmall;
            if (isSpriteReady(ekey)) {
                drawCharSprite(sprites[ekey], ecfg, 0, 0, e.size * ecfg.drawScale, null);
            } else {
                // フォールバック：赤い菱形＋白い中心点
                ctx.fillStyle = e.type === 'large' ? '#ff3333' : e.type === 'medium' ? '#cc4444' : '#aa3333';
                ctx.beginPath();
                ctx.moveTo(0, e.size); ctx.lineTo(-e.size, -e.size * 0.3);
                ctx.lineTo(0, -e.size * 0.6); ctx.lineTo(e.size, -e.size * 0.3);
                ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.beginPath();
                ctx.arc(0, 0, e.size * 0.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        }
    }

    // ===== Boss =====
    function updateBoss() {
        if (!boss) return; boss.age++;
        if (boss.entering) { boss.y += 1; if (boss.y >= 70) boss.entering = false; return; }

        // 大技（スペルカード）発動判定（プラクティス中はHP連動スイッチを行わない）
        var hpRatio = boss.hp / boss.maxHp;
        if (!boss.spellActive && !practiceMode) {
            if (hpRatio <= 0.7 && boss.spellsUsed.indexOf(0) === -1) startSpellcard(0);
            else if (hpRatio <= 0.35 && boss.spellsUsed.indexOf(1) === -1) startSpellcard(1);
        }

        if (boss.spellActive) {
            updateSpellcard();
        } else {
            updateBossMovement();
            boss.phaseTimer++; boss.fireTimer++;
            var fireRate = Math.floor(30 * diff.fireRateMul);
            if (boss.fireTimer >= fireRate) { boss.fireTimer = 0; fireBossBullets(); }
            if (boss.phaseTimer > 360) {
                if (practiceMode) {
                    // プラクティスはフェーズ固定。タイマーだけリセット
                    boss.phaseTimer = 0; boss.moveTimer = 0;
                } else {
                    boss.phase++; boss.phaseTimer = 0; boss.moveTimer = 0; onBossPhaseChange();
                }
            }

            // 定期的にスポナーを召喚（プラクティスでは無効）
            if (!practiceMode && boss.spawnerTimer !== undefined) {
                boss.spawnerTimer--;
                if (boss.spawnerTimer <= 0 && countActiveSpawners() < 3) {
                    summonBossSpawners();
                    boss.spawnerTimer = 900 + Math.floor(Math.random() * 180); // 次の召喚まで15-18秒
                }
            }
        }

        boss.firing = true;
        if (boss.spellFlash > 0) boss.spellFlash--;
        if (boss.hp <= 0) bossDefeated();
    }

    function countActiveSpawners() {
        var c = 0;
        for (var i = 0; i < enemies.length; i++) if (enemies[i].type === 'spawner') c++;
        return c;
    }

    function summonBossSpawners() {
        var positions = [
            { x: 80, y: 120 },
            { x: W - 80, y: 120 },
            { x: W / 2, y: 170 }
        ];
        // 2体ランダム選択
        var indices = [0, 1, 2];
        for (var j = indices.length - 1; j > 0; j--) {
            var k = Math.floor(Math.random() * (j + 1));
            var tmp = indices[j]; indices[j] = indices[k]; indices[k] = tmp;
        }
        var count = 2;
        for (var i = 0; i < count; i++) {
            var p = positions[indices[i]];
            enemies.push({
                x: p.x, y: -20,
                targetSx: p.x, targetSy: p.y,
                hp: 40, maxHp: 40, speed: 1.5,
                type: 'spawner',
                pattern: 'spawnerHover',
                fireRate: Math.floor(55 * diff.fireRateMul),
                fireTimer: Math.floor(Math.random() * 40),
                size: 14, age: 0, baseX: 0, dir: 1,
                bulletPattern: 'spawnerRing',
                spawnerKind: (boss && boss.bulletKind) || 'star',
                lifetime: 720
            });
        }
        spawnExplosion(boss.x, boss.y, '#ffffff', 12);
    }

    function onBossPhaseChange() {
        var p = boss.phase % 4;
        if (p === 0) boss.moveMode = 'sine';
        else if (p === 1) boss.moveMode = 'center';
        else if (p === 2) boss.moveMode = 'dash';
        else boss.moveMode = 'figure8';
    }

    function updateBossMovement() {
        boss.moveTimer++;
        var m = boss.moveMode;
        if (m === 'sine') {
            boss.x += Math.sin(boss.age * 0.012) * 1.6;
            boss.y = 70 + Math.sin(boss.age * 0.018) * 8;
        } else if (m === 'center') {
            boss.x += (W / 2 - boss.x) * 0.04;
            boss.y += (80 - boss.y) * 0.04;
        } else if (m === 'dash') {
            if (boss.moveTimer % 90 === 1) {
                boss.dashTargetX = 70 + Math.random() * (W - 140);
                boss.dashTargetY = 50 + Math.random() * 50;
            }
            boss.x += (boss.dashTargetX - boss.x) * 0.12;
            boss.y += (boss.dashTargetY - boss.y) * 0.12;
        } else if (m === 'figure8') {
            // 目標点をfigure-8に沿って動かし、lerpで追従（直接代入だとmoveTimerリセット時に瞬間移動する）
            var cx = W / 2, cy = 80, rx = 110, ry = 30;
            var t = boss.moveTimer * 0.02;
            var tx = cx + Math.sin(t) * rx;
            var ty = cy + Math.sin(t * 2) * ry;
            boss.x += (tx - boss.x) * 0.12;
            boss.y += (ty - boss.y) * 0.12;
        }
        if (boss.x < 50) boss.x = 50;
        if (boss.x > W - 50) boss.x = W - 50;
        if (boss.y < 40) boss.y = 40;
        if (boss.y > 160) boss.y = 160;
    }

    function pushBossBullet(x, y, vx, vy, shapeOverride) {
        var sh = shapeOverride || bossBulletShape(5);
        var spinVal = sh.spin !== undefined ? sh.spin : Math.random() * Math.PI * 2;
        // 星弾は少しゆっくりに
        if (sh.bulletType === 'star') { vx *= 0.8; vy *= 0.8; }
        eBullets.push({ x: x, y: y, vx: vx, vy: vy, size: sh.size, grazed: false, color: sh.color, bulletType: sh.bulletType, spin: spinVal });
    }

    // --- ボス弾幕の共通ヘルパー ---
    function bossAimedFan(spd, n, spreadBase) {
        var angle = Math.atan2(player.y - boss.y, player.x - boss.x);
        if (n <= 1) { pushBossBullet(boss.x, boss.y + boss.size, Math.cos(angle) * spd, Math.sin(angle) * spd); return; }
        var spread = spreadBase + 0.06 * (n - 3);
        for (var i = 0; i < n; i++) {
            var a = angle - spread + (spread * 2 / (n - 1)) * i;
            pushBossBullet(boss.x, boss.y + boss.size, Math.cos(a) * spd, Math.sin(a) * spd);
        }
    }
    function bossRing(n, spd, rot, sizeHint) {
        for (var i = 0; i < n; i++) {
            var a = (Math.PI * 2 / n) * i + rot;
            pushBossBullet(boss.x, boss.y + boss.size * 0.5, Math.cos(a) * spd, Math.sin(a) * spd, sizeHint ? bossBulletShape(sizeHint) : undefined);
        }
    }

    // ボス種別ごとに弾幕の「撃ち方」を変える（1回の呼び出し＝1ボレー。間隔は fireRate 側）
    function fireBossBullets() {
        var kind = (boss && boss.bulletKind) || 'star';
        if (kind === 'star') fireBossStar();
        else if (kind === 'wedge') fireBossWedge();
        else if (kind === 'ice') fireBossIce();
        else fireBossSeal();
    }

    // 星弾：螺旋・回転リング（ゆったり大味）
    function fireBossStar() {
        var spd = 2 * diff.speed, p = boss.phase % 4;
        if (p === 0) {
            // 多腕スパイラル（毎ボレーで角度が回り、螺旋になる）
            var arms = 3 + Math.min(2, Math.floor(diff.bullets));
            var base = boss.age * 0.22;
            for (var i = 0; i < arms; i++) {
                var a = base + (Math.PI * 2 / arms) * i;
                pushBossBullet(boss.x, boss.y, Math.cos(a) * spd, Math.sin(a) * spd);
            }
        } else if (p === 1) {
            // 全方位2層・逆回転
            bossRing(Math.max(6, Math.floor(8 * diff.bullets)), spd * 0.9, boss.age * 0.05);
            bossRing(Math.max(5, Math.floor(6 * diff.bullets)), spd * 1.1, -boss.age * 0.05, 6);
        } else if (p === 2) {
            // 自機狙い扇 + 左右の螺旋オーブ
            bossAimedFan(spd, diff.aimedCount, 0.3);
            var a1 = boss.age * 0.25, a2 = -boss.age * 0.25;
            pushBossBullet(boss.x, boss.y, Math.cos(a1) * spd * 0.8, Math.sin(a1) * spd * 0.8);
            pushBossBullet(boss.x, boss.y, Math.cos(a2) * spd * 0.8, Math.sin(a2) * spd * 0.8);
        } else {
            // 大きな全方位リングをパルス発射
            bossRing(Math.max(10, Math.floor(14 * diff.bullets)), spd, boss.age * 0.03, 7);
        }
    }

    // 楔弾：高速な自機狙い・直線ウォール（攻撃的）
    function fireBossWedge() {
        var spd = 2.4 * diff.speed, p = boss.phase % 4;
        if (p === 0) {
            // 細く速い自機狙いストリーム
            bossAimedFan(spd * 1.1, Math.max(3, diff.aimedCount), 0.12);
        } else if (p === 1) {
            // 左右から交互の横ウォール（やや下向き）
            var dir = (Math.floor(boss.phaseTimer / 30) % 2 === 0) ? 1 : -1;
            var n = Math.max(5, Math.floor(7 * diff.bullets));
            for (var i = 0; i < n; i++) {
                var y = boss.y - 36 + i * 13;
                pushBossBullet(boss.x, y, dir * spd, 0.35 * spd);
            }
        } else if (p === 2) {
            // 回転十字 + 自機狙い
            var rot = boss.age * 0.06;
            for (var i = 0; i < 4; i++) {
                var a = rot + (Math.PI / 2) * i;
                pushBossBullet(boss.x, boss.y, Math.cos(a) * spd, Math.sin(a) * spd);
            }
            bossAimedFan(spd * 1.2, diff.aimedCount, 0.1);
        } else {
            // 超高速の自機狙いバースト
            bossAimedFan(spd * 1.4, diff.aimedCount + 2, 0.18);
        }
    }

    // 氷弾：雪結晶の対称バースト＋吹雪（虹色・拡散）
    function fireBossIce() {
        var spd = 2 * diff.speed, p = boss.phase % 4;
        if (p === 0) {
            // 雪の結晶：6方向×2層の対称バースト
            var arms = 6, rot = boss.age * 0.03;
            for (var layer = 0; layer < 2; layer++) {
                var ls = spd * (0.8 + layer * 0.4);
                for (var i = 0; i < arms; i++) {
                    var a = (Math.PI * 2 / arms) * i + rot + layer * 0.18;
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * ls, Math.sin(a) * ls);
                }
            }
        } else if (p === 1) {
            // 吹雪：広角ランダム散布
            var n = Math.max(6, Math.floor(9 * diff.bullets));
            for (var i = 0; i < n; i++) {
                var a = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
                var s = spd * (0.6 + Math.random() * 0.7);
                pushBossBullet(boss.x + (Math.random() - 0.5) * 30, boss.y, Math.cos(a) * s, Math.sin(a) * s);
            }
        } else if (p === 2) {
            // 対称の密な全方位リング
            bossRing(Math.max(10, Math.floor(14 * diff.bullets)), spd * 0.85, boss.age * 0.04);
        } else {
            // 自機狙い + 左右対称の扇
            bossAimedFan(spd, diff.aimedCount, 0.25);
            var n = Math.max(3, Math.floor(4 * diff.bullets));
            for (var side = -1; side <= 1; side += 2) {
                for (var i = 0; i < n; i++) {
                    var a = Math.PI / 2 + side * (0.5 + i * 0.18);
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * spd * 0.9, Math.sin(a) * spd * 0.9);
                }
            }
        }
    }

    // 札弾：隙間付きの壁／格子など規律的な配置
    function fireBossSeal() {
        var spd = 2 * diff.speed, p = boss.phase % 4;
        if (p === 0) {
            // 札の壁：横一列を上から落とす（1か所だけ隙間＝回避ポイント）
            var n = Math.max(7, Math.floor(9 * diff.bullets));
            var gap = Math.floor(Math.random() * n);
            for (var i = 0; i < n; i++) {
                if (i === gap) continue;
                var x = 20 + (W - 40) * (i / (n - 1));
                pushBossBullet(x, 12, 0, spd * 0.9);
            }
        } else if (p === 1) {
            // 回転リング + 自機狙い
            bossRing(Math.max(8, Math.floor(10 * diff.bullets)), spd * 0.9, boss.age * 0.04);
            bossAimedFan(spd * 1.1, diff.aimedCount, 0.2);
        } else if (p === 2) {
            // 格子：複数の縦ストリームを少しずつ揺らす
            var cols = Math.max(4, Math.floor(5 * diff.bullets));
            for (var i = 0; i < cols; i++) {
                var x = 30 + (W - 60) * (i / (cols - 1));
                var off = Math.sin(boss.age * 0.1 + i) * 1.2;
                pushBossBullet(x, 12, off, spd);
            }
        } else {
            // 自機狙い扇 + 逆回転リング
            bossAimedFan(spd, diff.aimedCount, 0.25);
            bossRing(Math.max(6, Math.floor(8 * diff.bullets)), spd * 0.8, -boss.age * 0.05, 6);
        }
    }

    // ===== Boss Spellcard（大技） =====
    function startSpellcard(idx) {
        boss.spellActive = true;
        boss.spellIdx = idx;
        boss.spellTimer = 0;
        boss.spellDuration = 540; // 約9秒
        boss.spellFlash = 30;
        boss.spellsUsed.push(idx);
        // 発動演出: 画面の敵弾を一掃（通常弾消去エフェクト）
        for (var i = 0; i < eBullets.length; i++) spawnDeleteEffect(eBullets[i].x, eBullets[i].y);
        eBullets = [];
        spawnExplosion(boss.x, boss.y, '#ffff88', 30);
        for (var c = 0; c < 6; c++) {
            spawnExplosion(boss.x, boss.y, c % 2 === 0 ? '#ff4444' : '#ffaaff', 12);
        }
        boss.dashTargetX = boss.x; boss.dashTargetY = boss.y;
    }

    function updateSpellcard() {
        boss.spellTimer++;
        if (boss.spellIdx === 0) {
            // 大技1: 中央固定で逆回転する2層リング＋周期的な自機狙い
            boss.x += (W / 2 - boss.x) * 0.05;
            boss.y += (80 - boss.y) * 0.05;
            var t = boss.spellTimer;

            if (t % 10 === 0) {
                var n = Math.max(8, Math.floor(10 * diff.bullets));
                var rot = t * 0.04;
                var s = 1.8 * diff.speed;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + rot;
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * s, Math.sin(a) * s);
                }
            }
            if (t % 14 === 4) {
                var n = Math.max(6, Math.floor(8 * diff.bullets));
                var rot = -t * 0.05;
                var s = 2.3 * diff.speed;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + rot;
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * s, Math.sin(a) * s, bossBulletShape(6));
                }
            }
            if (t % 100 === 80) {
                var angle = Math.atan2(player.y - boss.y, player.x - boss.x);
                var bn = diff.aimedCount + 2; // 大技中の自機狙いはやや多め (3/5/7/9)
                if (bn <= 1) {
                    pushBossBullet(boss.x, boss.y, Math.cos(angle) * 2.8 * diff.speed, Math.sin(angle) * 2.8 * diff.speed);
                } else {
                    var bsp = 0.16 + 0.04 * (bn - 3);
                    for (var i = 0; i < bn; i++) {
                        var a = angle - bsp + (bsp * 2 / (bn - 1)) * i;
                        pushBossBullet(boss.x, boss.y, Math.cos(a) * 2.8 * diff.speed, Math.sin(a) * 2.8 * diff.speed);
                    }
                }
            }
        } else if (boss.spellIdx === 1) {
            // 大技2: ワープ移動＋放射爆発＋回転リング
            var dashInterval = 110;
            if (boss.spellTimer % dashInterval === 1) {
                boss.dashTargetX = 70 + Math.random() * (W - 140);
                boss.dashTargetY = 55 + Math.random() * 50;
            }
            boss.x += (boss.dashTargetX - boss.x) * 0.1;
            boss.y += (boss.dashTargetY - boss.y) * 0.1;

            var t = boss.spellTimer;
            if (t % 8 === 0) {
                var n = Math.max(9, Math.floor(12 * diff.bullets));
                var rot = t * 0.03;
                var s = 1.6 * diff.speed;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + rot;
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * s, Math.sin(a) * s, bossBulletShape(5));
                }
            }
            if (t % dashInterval === dashInterval - 10) {
                var n = Math.max(16, Math.floor(24 * diff.bullets));
                var s = 2.5 * diff.speed;
                for (var i = 0; i < n; i++) {
                    var a = (Math.PI * 2 / n) * i + Math.random() * 0.08;
                    var ss = s * (0.75 + Math.random() * 0.5);
                    pushBossBullet(boss.x, boss.y, Math.cos(a) * ss, Math.sin(a) * ss);
                }
                spawnExplosion(boss.x, boss.y, '#ffaa44', 18);
            }
            if (t % 70 === 50) {
                var angle = Math.atan2(player.y - boss.y, player.x - boss.x);
                var bn = diff.aimedCount;
                if (bn <= 1) {
                    pushBossBullet(boss.x, boss.y, Math.cos(angle) * 3 * diff.speed, Math.sin(angle) * 3 * diff.speed);
                } else {
                    var bsp = 0.22 + 0.04 * (bn - 3);
                    for (var i = 0; i < bn; i++) {
                        var a = angle - bsp + (bsp * 2 / (bn - 1)) * i;
                        pushBossBullet(boss.x, boss.y, Math.cos(a) * 3 * diff.speed, Math.sin(a) * 3 * diff.speed);
                    }
                }
            }
        }

        if (boss.spellTimer >= boss.spellDuration) endSpellcard();
    }

    function endSpellcard() {
        if (practiceMode) {
            // プラクティスは大技を繰り返しループさせる
            boss.spellTimer = 0;
            return;
        }
        boss.spellActive = false;
        for (var i = 0; i < eBullets.length; i++) spawnDeleteEffect(eBullets[i].x, eBullets[i].y);
        eBullets = [];
        boss.phaseTimer = 0;
        boss.fireTimer = 0;
        boss.moveTimer = 0;
        onBossPhaseChange();
    }

    function bossDefeated() {
        score += 10000;
        spawnExplosion(boss.x, boss.y, '#ffdd44', 20);
        if (practiceMode) {
            for (var i = 0; i < eBullets.length; i++) spawnDeleteEffect(eBullets[i].x, eBullets[i].y);
            eBullets = []; boss = null; bossActive = false;
            for (var j = enemies.length - 1; j >= 0; j--) {
                if (enemies[j].type === 'spawner') enemies.splice(j, 1);
            }
            practiceEnd('cleared');
            return;
        }
        spawnItems(boss.x, boss.y, 'score', 5); spawnItems(boss.x, boss.y, 'scoreS', 10);
        spawnItems(boss.x, boss.y, 'power', 3);
        // ボス級撃破は 1UP を必ず1個 + ボム1個
        spawnItems(boss.x, boss.y, 'life', 1);
        spawnItems(boss.x, boss.y, 'bomb', 1);
        for (var i = 0; i < eBullets.length; i++) spawnDeleteEffect(eBullets[i].x, eBullets[i].y);
        eBullets = []; boss = null; bossActive = false;
        // 残存スポナーも消去
        for (var j = enemies.length - 1; j >= 0; j--) {
            if (enemies[j].type === 'spawner') {
                spawnExplosion(enemies[j].x, enemies[j].y, '#ffffff', 8);
                enemies.splice(j, 1);
            }
        }
        waveTimer = 0;
        buildWaveScript();
    }

    function drawBoss() {
        if (!boss) return;
        var colors = BOSS_BODY_COLORS[boss.bulletKind] || BOSS_BODY_COLORS.star;
        ctx.save(); ctx.translate(boss.x, boss.y);

        // 大技発動フラッシュ（発動直後の光の波紋）
        if (boss.spellFlash > 0) {
            var t = 1 - boss.spellFlash / 30;
            ctx.save();
            var flashR = boss.size + 120 * t;
            var grd = ctx.createRadialGradient(0, 0, flashR * 0.2, 0, 0, flashR);
            grd.addColorStop(0, 'rgba(255,255,200,' + (0.6 * (1 - t)) + ')');
            grd.addColorStop(0.6, 'rgba(255,120,120,' + (0.3 * (1 - t)) + ')');
            grd.addColorStop(1, 'rgba(255,0,0,0)');
            ctx.fillStyle = grd;
            ctx.beginPath(); ctx.arc(0, 0, flashR, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }

        // 魔法陣（射撃中のみ）拡大
        if (boss.firing && !boss.entering && isSpriteReady('magicCircle')) {
            var mc = sprites.magicCircle;
            var baseSize = boss.size * (boss.spellActive ? 5.8 : 4.8);
            ctx.save();
            ctx.rotate(boss.age * 0.03);
            ctx.globalAlpha = boss.spellActive ? 0.65 : 0.55;
            ctx.drawImage(mc, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
            ctx.restore();
            if (boss.spellActive) {
                ctx.save();
                ctx.rotate(-boss.age * 0.02);
                ctx.globalAlpha = 0.35;
                var outerSize = baseSize * 1.5;
                ctx.drawImage(mc, -outerSize / 2, -outerSize / 2, outerSize, outerSize);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
        }

        // ボス本体（スプライトがあれば使用、無ければ種類ごとに色替えした図形）
        if (isSpriteReady('bossChar')) {
            drawCharSprite(sprites.bossChar, CHAR_SPRITES.boss, 0, 0, boss.size * CHAR_SPRITES.boss.drawScale, null);
        } else {
            ctx.fillStyle = colors.main; ctx.beginPath(); ctx.arc(0, 0, boss.size, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = colors.dark;
            ctx.beginPath(); ctx.moveTo(-boss.size, 0); ctx.lineTo(-boss.size * 1.8, -boss.size * 0.5); ctx.lineTo(-boss.size * 0.5, -boss.size * 0.3); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(boss.size, 0); ctx.lineTo(boss.size * 1.8, -boss.size * 0.5); ctx.lineTo(boss.size * 0.5, -boss.size * 0.3); ctx.closePath(); ctx.fill();
            ctx.fillStyle = colors.halo; ctx.beginPath(); ctx.arc(0, 0, boss.size * 0.25, 0, Math.PI * 2); ctx.fill();
        }

        // HPバー: 画像ベース、12時からCW方向に削れる（画像クリップ方式）
        var hpRatio = Math.max(0, boss.hp / boss.maxHp);
        var hpRadius = boss.size + 14;
        if (isSpriteReady('bossHpBar')) {
            var hb = sprites.bossHpBar;
            var hbSize = (hpRadius + 8) * 2;

            // 欠けている部分: 暗く薄いリングを下地として描画
            if (hpRatio < 1) {
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(0, 0);
                var s2 = -Math.PI / 2 - Math.PI * 2 * hpRatio;
                var e2 = -Math.PI / 2;
                ctx.arc(0, 0, hbSize, s2, e2, true);
                ctx.closePath();
                ctx.clip();
                ctx.rotate(boss.age * 0.01);
                ctx.globalAlpha = 0.12;
                ctx.drawImage(hb, -hbSize / 2, -hbSize / 2, hbSize, hbSize);
                ctx.restore();
            }

            // 残HP部分: 通常表示
            if (hpRatio > 0) {
                // HPで色を変える（低いほど赤→橙→黄）
                var tintColor = hpRatio > 0.5 ? null : hpRatio > 0.25 ? '#ffaa44' : '#ffee66';
                // 着色する場合はオフスクリーンで事前合成（source-atop が他描画に波及しないため）
                var srcImg = hb;
                if (tintColor) {
                    if (!hpTintCanvas) hpTintCanvas = document.createElement('canvas');
                    if (hpTintCanvas.width !== hbSize || hpTintCanvas.height !== hbSize) {
                        hpTintCanvas.width = hbSize; hpTintCanvas.height = hbSize;
                    }
                    var tctx = hpTintCanvas.getContext('2d');
                    tctx.globalCompositeOperation = 'source-over';
                    tctx.globalAlpha = 1;
                    tctx.clearRect(0, 0, hbSize, hbSize);
                    tctx.drawImage(hb, 0, 0, hbSize, hbSize);
                    tctx.globalCompositeOperation = 'source-atop';
                    tctx.globalAlpha = 0.5;
                    tctx.fillStyle = tintColor;
                    tctx.fillRect(0, 0, hbSize, hbSize);
                    srcImg = hpTintCanvas;
                }
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(0, 0);
                var s1 = -Math.PI / 2;
                var e1 = -Math.PI / 2 - Math.PI * 2 * hpRatio;
                ctx.arc(0, 0, hbSize, s1, e1, true);
                ctx.closePath();
                ctx.clip();
                ctx.rotate(boss.age * 0.01);
                ctx.globalAlpha = 0.95;
                ctx.drawImage(srcImg, -hbSize / 2, -hbSize / 2, hbSize, hbSize);
                ctx.restore();
            }
        } else {
            // 画像が無い場合のフォールバック
            if (hpRatio > 0) {
                ctx.strokeStyle = hpRatio > 0.5 ? '#ff2222' : hpRatio > 0.25 ? '#ff8800' : '#ffff00';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(0, 0, hpRadius, -Math.PI / 2, -Math.PI / 2 - Math.PI * 2 * hpRatio, true);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    // ===== Enemy Bullets =====
    function updateEBullets() {
        for (var i = eBullets.length - 1; i >= 0; i--) {
            var b = eBullets[i]; b.x += b.vx; b.y += b.vy;
            if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > H + 20) eBullets.splice(i, 1);
        }
    }
    function drawBulletStar(x, y, r, color, col, rot) {
        // 星型描画（常時回転）
        ctx.save(); ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = color;
        ctx.beginPath();
        for (var i = 0; i < 5; i++) {
            var a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
            var a2 = a + Math.PI / 5;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            ctx.lineTo(Math.cos(a2) * r * 0.4, Math.sin(a2) * r * 0.4);
        }
        ctx.closePath(); ctx.fill();
        // 中心の白い点（回転の影響を受けない位置）
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    var BULLET_TYPE_COLORS = ['#ff4444', '#ff8844', '#ffff44', '#44ff44', '#44ffff', '#4444ff', '#aa44ff', '#aaaaaa', '#ffffff'];

    function drawEBullets() {
        var useSpriteS = isSpriteReady('bulletS');
        var useSpriteM = isSpriteReady('bulletM');
        var useSpriteL = isSpriteReady('bulletL');
        var useSpriteW = isSpriteReady('bulletWedge');
        var useSpriteI = isSpriteReady('bulletIce');
        var useSpriteSeal = isSpriteReady('bulletSeal');
        var useSpriteStar = isSpriteReady('bulletStar');
        var imgS = sprites.bulletS;
        var imgM = sprites.bulletM;
        var imgL = sprites.bulletL;
        for (var i = 0; i < eBullets.length; i++) {
            var b = eBullets[i];
            var col = (b.color !== undefined) ? b.color : 0;
            var bt = b.bulletType || 'small';

            if (bt === 'star') {
                // 星ごとに固有のスピン + フレーム依存の共通回転（ゆっくり）
                var spin = (b.spin !== undefined) ? b.spin : 0;
                var starRot = frame * 0.04 + spin;
                if (useSpriteStar) {
                    var drawSize = b.size * 3;
                    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(starRot);
                    ctx.drawImage(sprites.bulletStar, col * 32, 0, 32, 32, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
                    ctx.restore();
                } else {
                    var starColor = BULLET_TYPE_COLORS[col] || '#ff4444';
                    drawBulletStar(b.x, b.y, b.size * 3, starColor, col, starRot);
                }
            } else if (bt === 'wedge' && useSpriteW) {
                // 楔弾: 進行方向に回転、144x16 の 9 コマ
                var drawSize = b.size * 4;
                var rot = Math.atan2(b.vy, b.vx) + Math.PI / 2;
                ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(rot);
                ctx.drawImage(sprites.bulletWedge, col * 16, 0, 16, 16, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
                ctx.restore();
            } else if (bt === 'ice' && useSpriteI) {
                // 氷弾: 進行方向に回転
                var drawSize = b.size * 4;
                var rot = Math.atan2(b.vy, b.vx) + Math.PI / 2;
                ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(rot);
                ctx.drawImage(sprites.bulletIce, col * 16, 0, 16, 16, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
                ctx.restore();
            } else if (bt === 'seal' && useSpriteSeal) {
                // 札弾: 進行方向に回転（氷弾と同じ）
                var drawSize = b.size * 4;
                var rot = Math.atan2(b.vy, b.vx) + Math.PI / 2;
                ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(rot);
                ctx.drawImage(sprites.bulletSeal, col * 16, 0, 16, 16, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
                ctx.restore();
            } else if (bt === 'large' && useSpriteL) {
                // Large bullet sprite: 256x32, 8 cells of 32x32
                var drawSize = b.size * 5;
                ctx.drawImage(imgL, col * 32, 0, 32, 32, b.x - drawSize / 2, b.y - drawSize / 2, drawSize, drawSize);
            } else if (bt === 'medium' && useSpriteM) {
                // Medium bullet sprite: 256x32, 8 cells of 32x32
                var drawSize = b.size * 4;
                ctx.drawImage(imgM, col * 32, 0, 32, 32, b.x - drawSize / 2, b.y - drawSize / 2, drawSize, drawSize);
            } else if (useSpriteS) {
                var drawSize = b.size * 4;
                ctx.drawImage(imgS, col * 16, 0, 16, 16, b.x - drawSize / 2, b.y - drawSize / 2, drawSize, drawSize);
            } else {
                ctx.fillStyle = 'rgba(255,136,136,0.9)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.size * 0.4, 0, Math.PI * 2); ctx.fill();
            }
        }
    }

    // ===== Particles =====
    function spawnExplosion(x, y, color, n) { for (var i = 0; i < n; i++) spawnParticle(x, y, color, 2 + Math.random() * 3); }
    function spawnParticle(x, y, color, size) {
        var a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
        particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 25, maxLife: 25, size: size, color: color });
    }
    function updateParticles() {
        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i]; p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy *= 0.95; p.life--;
            if (p.life <= 0) particles.splice(i, 1);
        }
    }
    function drawParticles() {
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            ctx.globalAlpha = p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1;
    }

    // ===== Graze =====
    function checkGraze() {
        if (invTimer > 0 || bombTimer > 0) return;
        for (var i = 0; i < eBullets.length; i++) {
            var b = eBullets[i]; if (b.grazed) continue;
            var dx = b.x - player.x, dy = b.y - player.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var bHitSize = bulletHitRadius(b);
            if (dist < GRAZE_RADIUS && dist > PLAYER_HITBOX + bHitSize) {
                b.grazed = true; graze++; score += 10;
                spawnParticle(player.x + dx * 0.3, player.y + dy * 0.3, '#ffffff', 1);
            }
        }
    }

    // ===== Collision =====
    function checkCollisions() {
        for (var i = pBullets.length - 1; i >= 0; i--) {
            var b = pBullets[i];
            for (var j = enemies.length - 1; j >= 0; j--) {
                var e = enemies[j];
                if (Math.abs(b.x - e.x) < e.size + 4 && Math.abs(b.y - e.y) < e.size + 4) {
                    e.hp -= (b.dmg || 1); pBullets.splice(i, 1); spawnParticle(b.x, b.y, '#ffffff', 1); break;
                }
            }
            if (boss && !boss.entering && i < pBullets.length) {
                var b2 = pBullets[i];
                if (b2 && Math.abs(b2.x - boss.x) < boss.size + 4 && Math.abs(b2.y - boss.y) < boss.size + 4) {
                    boss.hp -= (b2.dmg || 1) * (boss.spellActive ? 0.5 : 1); pBullets.splice(i, 1); spawnParticle(b2.x, b2.y, '#ffffff', 1);
                }
            }
        }
        checkGraze();
        if (invTimer > 0 || bombTimer > 0) return;
        for (var i = eBullets.length - 1; i >= 0; i--) {
            var b = eBullets[i]; var dx = b.x - player.x, dy = b.y - player.y;
            // 当たり判定: bulletType ごとに 0.55〜0.7×size の円（東方準拠の体感）
            var hitSize = bulletHitRadius(b);
            if (dx * dx + dy * dy < (PLAYER_HITBOX + hitSize) * (PLAYER_HITBOX + hitSize)) { eBullets.splice(i, 1); playerHit(); return; }
        }
        for (var i = 0; i < enemies.length; i++) {
            var e = enemies[i]; var dx = e.x - player.x, dy = e.y - player.y;
            if (dx * dx + dy * dy < (PLAYER_HITBOX + e.size * 0.5) * (PLAYER_HITBOX + e.size * 0.5)) { playerHit(); return; }
        }
        if (boss && !boss.entering) {
            var dx = boss.x - player.x, dy = boss.y - player.y;
            if (dx * dx + dy * dy < (PLAYER_HITBOX + boss.size * 0.55) * (PLAYER_HITBOX + boss.size * 0.55)) playerHit();
        }
    }

    function playerHit() {
        if (practiceMode) {
            spawnExplosion(player.x, player.y, '#ffffff', 12);
            eBullets = [];
            practiceEnd('miss');
            return;
        }
        lives--;
        bombs = MAX_BOMBS; // 残機減少時ボム初期化
        invTimer = INVINCIBLE_FRAMES;
        var px = player.x, py = player.y;
        var oldPower = power;
        power = Math.max(MIN_POWER, power - 100); // -1.00
        var willGameOver = (lives <= 0);
        if (!willGameOver) {
            // 通常被弾: P/大Pをばらまく
            var lost = oldPower - power;
            if (lost > 0) {
                var dropRate = 0.4 + Math.random() * 0.2;
                var dropAmount = Math.floor(lost * dropRate);
                var bigCount = Math.floor(dropAmount / 10);
                var smallCount = dropAmount - bigCount * 10;
                if (bigCount > 0) spawnDeathPowerItems(px, py, 'power', bigCount);
                if (smallCount > 0) spawnDeathPowerItems(px, py, 'powerS', smallCount);
            }
        }
        spawnExplosion(px, py, '#ffffff', 10);
        eBullets = [];
        player.x = W / 2; player.y = H - 60;
        if (willGameOver) {
            if (!usedContinue) {
                continueDeathPos.x = px; continueDeathPos.y = py;
                showContinuePrompt();
            } else {
                gameOver();
            }
        }
    }

    function showContinuePrompt() {
        state = 'CONTINUE_PROMPT';
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        overlay.hidden = false;
        if (continueScreen) continueScreen.hidden = false;
    }

    function doContinue() {
        usedContinue = true;
        lives = MAX_LIVES;
        bombs = MAX_BOMBS;
        invTimer = INVINCIBLE_FRAMES;
        eBullets = [];
        // 死亡位置に フルパワー × 5 を発生（fan→rise→fall の死亡ばらまき軌道）
        spawnDeathPowerItems(continueDeathPos.x, continueDeathPos.y, 'fullpower', 5);
        if (continueScreen) continueScreen.hidden = true;
        overlay.hidden = true;
        state = 'PLAYING';
        loopLastTime = 0; loopAccum = 0;
        if (!animId) animId = requestAnimationFrame(gameLoop);
    }

    function declineContinue() {
        if (continueScreen) continueScreen.hidden = true;
        gameOver();
    }

    // ===== Right-side HUD Panel (東方スタイル) =====
    var DIFF_COLORS = { easy: '#44ff44', normal: '#44aaff', hard: '#ff4444', lunatic: '#c466ff' };

    function drawStar(cx, cy, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (var i = 0; i < 5; i++) {
            var a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
            var a2 = a + Math.PI / 5;
            if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            ctx.lineTo(cx + Math.cos(a2) * r * 0.4, cy + Math.sin(a2) * r * 0.4);
        }
        ctx.closePath();
        ctx.fill();
    }

    function formatScore(n) {
        var s = n.toString();
        var out = '';
        for (var i = 0; i < s.length; i++) {
            if (i > 0 && (s.length - i) % 3 === 0) out += ',';
            out += s[i];
        }
        return out;
    }

    function drawHUDPanel() {
        ctx.save();

        // Panel background
        var panelX = FIELD_X + W + 4;
        ctx.fillStyle = '#0a0810';
        ctx.fillRect(panelX, 0, CANVAS_W - panelX, CANVAS_H);

        // Subtle decorative pattern on panel
        ctx.globalAlpha = 0.03;
        for (var i = 0; i < 8; i++) {
            ctx.strokeStyle = '#ff4444';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(CANVAS_W - 40, CANVAS_H - 60, 30 + i * 20, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        var px = HUD_X;
        var rightX = px + HUD_W;
        var py = FIELD_Y + 10;

        ctx.textBaseline = 'top';

        // Difficulty (大きく色付き、東方風)
        var diffCol = DIFF_COLORS[diffKey] || '#ff4444';
        ctx.font = 'bold 18px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = diffCol;
        ctx.fillText(diff.label.toUpperCase(), rightX, py);
        py += 28;

        // HI SCORE
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('HI SCORE', px, py);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ccc';
        ctx.font = '13px "Courier New", monospace';
        ctx.fillText(formatScore(Math.max(score, 0)), rightX, py);
        py += 20;

        // SCORE
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('SCORE', px, py);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 15px "Courier New", monospace';
        ctx.fillText(formatScore(score), rightX, py);
        py += 30;

        // PLAYER (Lives)
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('PLAYER', px, py);
        py += 16;
        for (var i = 0; i < Math.max(MAX_LIVES, lives); i++) {
            drawStar(px + 8 + i * 16, py + 5, i < lives ? 6 : 5, i < lives ? '#ff4444' : '#222');
        }
        py += 22;

        // BOMB
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('BOMB', px, py);
        py += 16;
        for (var i = 0; i < Math.max(MAX_BOMBS, bombs); i++) {
            drawStar(px + 8 + i * 16, py + 5, i < bombs ? 6 : 5, i < bombs ? '#44ff44' : '#222');
        }
        py += 30;

        // POWER (数値のみ、ゲージなし)
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('POWER', px, py);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffaa44';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.fillText((power / 100).toFixed(2) + ' / ' + (MAX_POWER / 100).toFixed(2), rightX, py);
        py += 26;

        // GRAZE
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText('GRAZE', px, py);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ccc';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.fillText(formatScore(graze), rightX, py);
        py += 40;

        // Stage
        ctx.textAlign = 'left';
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#666';
        ctx.fillText('STAGE', px, py);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#aaa';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.fillText((waveIndex + 1).toString(), rightX, py);

        ctx.restore();
    }

    // ===== Game State =====
    function resetGame() {
        frame = 0; score = 0; graze = 0; lives = MAX_LIVES; bombs = MAX_BOMBS;
        power = MIN_POWER; invTimer = 0; fireTimer = 0; bombTimer = 0;
        usedContinue = false;
        waveTimer = 0; waveIndex = 0; bossActive = false; boss = null;
        bossInterval = 1200; preBoss = false;
        player.x = W / 2; player.y = H - 60;
        pBullets = []; enemies = []; eBullets = []; items = []; particles = [];
        deleteEffects = [];
        bombOrbs = [];
        initBgParticles();
        buildWaveScript();
    }

    function startGame() {
        if (titleAnimId) { cancelAnimationFrame(titleAnimId); titleAnimId = null; }
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        practiceMode = false;
        resetGame();
        state = 'PLAYING';
        overlay.hidden = true;
        // 固定ステップの時刻をリセット（高リフレッシュ環境での倍速化対策）
        loopLastTime = 0; loopAccum = 0;
        animId = requestAnimationFrame(gameLoop);
    }

    function gameOver() {
        state = 'GAMEOVER';
        overlay.hidden = false;
        titleScreen.hidden = true; diffScreen.hidden = true;
        overScreen.hidden = false; rankingScreen.hidden = true;
        finalScoreEl.textContent = 'SCORE: ' + score;
        // コンティニュー使用時: ランキング関連を隠して リトライ/タイトル ボタンのみ表示
        var noteEl = document.getElementById('game-continue-note');
        var nameRow = document.getElementById('game-name-row');
        var retryBtn = document.getElementById('game-over-retry-btn');
        var titleBtn = document.getElementById('game-over-title-btn');
        if (noteEl) noteEl.hidden = !usedContinue;
        if (nameRow) nameRow.hidden = usedContinue;
        if (submitBtn) submitBtn.hidden = usedContinue;
        if (skipBtn) skipBtn.hidden = usedContinue;
        if (retryBtn) retryBtn.hidden = !usedContinue;
        if (titleBtn) titleBtn.hidden = !usedContinue;
        nameInput.value = '';
        if (!usedContinue) setTimeout(function () { nameInput.focus(); }, 100);
    }

    function showRanking(from, showDiff) {
        rankingFrom = from || 'title';
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        state = 'RANKING';
        overlay.hidden = false;
        overScreen.hidden = true; titleScreen.hidden = true;
        diffScreen.hidden = true; rankingScreen.hidden = false;
        initTitleParticles();
        drawTitleBg();
        var tabDiff = showDiff || diffKey;
        rankingTabs.querySelectorAll('.ranking-tab').forEach(function (t) {
            t.classList.toggle('active', t.dataset.diff === tabDiff);
        });
        loadRanking(tabDiff);
        rankingBtns.innerHTML = '';
        if (rankingFrom === 'gameover') {
            var retryB = document.createElement('button');
            retryB.className = 'game-btn';
            retryB.textContent = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Retry' : '\u30EA\u30C8\u30E9\u30A4';
            retryB.addEventListener('click', function () { playSE('decide'); startGame(); });
            retryB.addEventListener('mouseenter', function () { playSE('select'); });
            var titleB = document.createElement('button');
            titleB.className = 'game-btn';
            titleB.textContent = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Title' : '\u30BF\u30A4\u30C8\u30EB\u3078';
            titleB.addEventListener('click', function () { playSE('decide'); goToTitle(); });
            titleB.addEventListener('mouseenter', function () { playSE('select'); });
            rankingBtns.appendChild(retryB);
            rankingBtns.appendChild(titleB);
        } else {
            var backB = document.createElement('button');
            backB.className = 'game-btn';
            backB.textContent = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Back' : '\u623B\u308B';
            backB.addEventListener('click', function () { playSE('decide'); goToTitle(); });
            backB.addEventListener('mouseenter', function () { playSE('select'); });
            rankingBtns.appendChild(backB);
        }
        menuIndex = 0;
    }

    function loadRanking(difficultyKey) {
        // クリア後（gameover）は上位3名＋その時の結果、メニューからは上位10名
        var fromGameover = (rankingFrom === 'gameover');
        var displayN = fromGameover ? 3 : 10;
        var ownEntry = (fromGameover && lastResult && lastResult.difficulty === difficultyKey) ? lastResult : null;
        var fetchLimit = ownEntry ? 100 : displayN; // 自分の順位を求めるため圏外考慮で多めに取得
        rankingList.innerHTML = '<li><span style="color:var(--text-muted)">Loading...</span></li>';
        GameRanking.fetchRanking(difficultyKey, fetchLimit).then(function (data) {
            rankingList.innerHTML = '';
            if (data.length === 0 && !ownEntry) {
                rankingList.innerHTML = '<li><span style="color:var(--text-muted)">No scores yet</span></li>';
                return;
            }
            var ownIdx = -1;
            if (ownEntry) {
                for (var k = 0; k < data.length; k++) {
                    if (data[k].name === ownEntry.name && data[k].score === ownEntry.score) { ownIdx = k; break; }
                }
            }
            var shownOwn = false;
            var rows = Math.min(displayN, data.length);
            for (var i = 0; i < rows; i++) {
                var li = document.createElement('li');
                if (ownEntry && i === ownIdx) { li.className = 'rank-own'; shownOwn = true; }
                li.innerHTML = '<span class="rank">' + (i + 1) + '.</span><span class="name">' + escapeHtml(data[i].name) + '</span><span class="score">' + data[i].score + '</span>';
                rankingList.appendChild(li);
            }
            // 自分の結果が上位に入っていなければ「その時の結果」を末尾に別行で追加
            if (ownEntry && !shownOwn) {
                var li2 = document.createElement('li');
                li2.className = 'rank-own rank-own-extra';
                var rankLabel = ownIdx >= 0 ? (ownIdx + 1) + '.' : '-';
                li2.innerHTML = '<span class="rank">' + rankLabel + '</span><span class="name">' + escapeHtml(ownEntry.name) + '</span><span class="score">' + ownEntry.score + '</span>';
                rankingList.appendChild(li2);
            }
        });
    }

    function goToTitle() {
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        practiceMode = false;
        state = 'TITLE'; menuIndex = 0;
        overlay.hidden = false;
        titleScreen.hidden = false; diffScreen.hidden = true;
        overScreen.hidden = true; rankingScreen.hidden = true;
        if (practiceScreen) practiceScreen.hidden = true;
        if (practiceResultScreen) practiceResultScreen.hidden = true;
        if (pauseScreen) pauseScreen.hidden = true;
        if (continueScreen) continueScreen.hidden = true;
        updateMenuHighlight();
        initTitleParticles();
        drawTitleBg();
    }

    function showPracticeSelect() {
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        practiceMode = false;
        state = 'PRACTICE_SELECT';
        overlay.hidden = false;
        titleScreen.hidden = true; diffScreen.hidden = true;
        overScreen.hidden = true; rankingScreen.hidden = true;
        practiceScreen.hidden = false; practiceResultScreen.hidden = true;
        // 難易度ボタンの active を現在の diffKey に同期
        practiceDiffSelect.querySelectorAll('.practice-diff-btn').forEach(function (b) {
            b.classList.toggle('active', b.dataset.diff === diffKey);
        });
        // 初期カーソルは最初のパターンボタン（難易度4個分スキップ）
        var diffCount = practiceDiffSelect.querySelectorAll('.practice-diff-btn').length;
        menuIndex = diffCount;
        updateMenuHighlight();
        initTitleParticles();
        drawTitleBg();
    }

    function startPractice(patternKey) {
        if (titleAnimId) { cancelAnimationFrame(titleAnimId); titleAnimId = null; }
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        practiceMode = true;
        practicePatternKey = patternKey;

        frame = 0; score = 0; graze = 0; lives = 1; bombs = 0;
        // 道中はPower=1（MIN_POWER）、ボスはMAX
        var isBossPattern = patternKey.indexOf('boss_') === 0;
        power = isBossPattern ? MAX_POWER : MIN_POWER;
        invTimer = 0; fireTimer = 0; bombTimer = 0;
        waveTimer = 0; waveIndex = 0; bossActive = false; boss = null;
        bossInterval = Number.POSITIVE_INFINITY; preBoss = false;
        waveScript = []; waveScriptIdx = 0;
        player.x = W / 2; player.y = H - 60;
        pBullets = []; enemies = []; eBullets = []; items = []; particles = [];
        deleteEffects = []; bombOrbs = [];
        initBgParticles();

        if (!diff) { diff = DIFF.normal; diffKey = 'normal'; }

        if (patternKey.indexOf('wave_') === 0) {
            var pat = patternKey.substring(5);
            try { executeWaveEvent(pat); } catch (e) { console.error('practice wave error', e); }
        } else if (patternKey.indexOf('boss_') === 0) {
            var parts = patternKey.split('_');
            spawnPracticeBoss(parts[1], parts[2]);
        }

        state = 'PLAYING';
        overlay.hidden = true;
        practiceScreen.hidden = true; practiceResultScreen.hidden = true;
        loopLastTime = 0; loopAccum = 0;
        animId = requestAnimationFrame(gameLoop);
    }

    function spawnPracticeBoss(kind, attackId) {
        bossActive = true;
        boss = {
            x: W / 2, y: -40,
            hp: 600, maxHp: 600,
            size: 30, phase: 0, phaseTimer: 0,
            fireTimer: 0, age: 0, entering: true, firing: false,
            bulletKind: kind,
            spellActive: false, spellsUsed: [0, 1], spellIdx: -1,
            spellTimer: 0, spellDuration: 0, spellFlash: 0,
            moveMode: 'sine', moveTimer: 0,
            targetX: W / 2, targetY: 70,
            dashTargetX: W / 2, dashTargetY: 70
            // spawnerTimer 未設定 = スポナー召喚なし
        };
        if (attackId.charAt(0) === 'p') {
            boss.phase = parseInt(attackId.substring(1), 10) || 0;
            onBossPhaseChange();
        } else if (attackId.charAt(0) === 's') {
            var spellIdx = parseInt(attackId.substring(1), 10) || 0;
            boss.spellsUsed = [];
            startSpellcard(spellIdx);
            boss.spellsUsed = [0, 1];
        }
    }

    function pauseGame() {
        if (state !== 'PLAYING') return;
        state = 'PAUSED'; menuIndex = 0;
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        overlay.hidden = false;
        titleScreen.hidden = true; diffScreen.hidden = true;
        overScreen.hidden = true; rankingScreen.hidden = true;
        practiceScreen.hidden = true; practiceResultScreen.hidden = true;
        pauseScreen.hidden = false;
        // プラクティス中のみ「パターン選択へ戻る」ボタンを表示
        var practiceOnlyBtn = pauseScreen.querySelector('.pause-practice-only');
        if (practiceOnlyBtn) practiceOnlyBtn.hidden = !practiceMode;
        // 復帰時に押しっぱなしでの暴走（自機移動・連射）を防ぐ
        keys = {}; resetMobileKeys();
        updateMenuHighlight();
    }

    function resumeGame() {
        if (state !== 'PAUSED') return;
        pauseScreen.hidden = true;
        overlay.hidden = true;
        state = 'PLAYING';
        loopLastTime = 0; loopAccum = 0;
        if (!animId) animId = requestAnimationFrame(gameLoop);
    }

    function restartFromPause() {
        pauseScreen.hidden = true;
        if (practiceMode && practicePatternKey) {
            startPractice(practicePatternKey);
        } else {
            startGame();
        }
    }

    function practiceEnd(result) {
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        state = 'PRACTICE_RESULT'; menuIndex = 0;
        overlay.hidden = false;
        titleScreen.hidden = true; diffScreen.hidden = true;
        overScreen.hidden = true; rankingScreen.hidden = true;
        practiceScreen.hidden = true; practiceResultScreen.hidden = false;
        var en = (typeof currentLang !== 'undefined' && currentLang === 'en');
        if (result === 'cleared') {
            practiceResultTitle.textContent = en ? 'CLEAR' : 'CLEAR';
            practiceResultTitle.style.color = '#44ff44';
        } else {
            practiceResultTitle.textContent = en ? 'MISS' : 'MISS';
            practiceResultTitle.style.color = '#ff4444';
        }
        updateMenuHighlight();
        initTitleParticles();
        drawTitleBg();
    }

    function escapeHtml(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    // ===== Game Loop =====
    // ===== Fixed-step loop =====
    // 画面のリフレッシュレートに依存せず60FPS相当で更新
    var LOOP_STEP_MS = 1000 / 60;
    var LOOP_MAX_STEPS_PER_FRAME = 4;
    var loopLastTime = 0;
    var loopAccum = 0;

    function gameLoop(now) {
        now = now || performance.now();
        if (!loopLastTime) loopLastTime = now;
        var delta = now - loopLastTime;
        loopLastTime = now;
        if (delta > 250) delta = 250; // スパイラル防止
        loopAccum += delta;

        // 固定ステップでゲーム更新（最大回数を制限）
        var stepsRun = 0;
        while (loopAccum >= LOOP_STEP_MS && stepsRun < LOOP_MAX_STEPS_PER_FRAME) {
            frame++;
            if (state === 'PLAYING') {
                try {
                    updateBgParticles(bgParticles);
                    updatePlayer(); updatePBullets(); updateEnemies();
                    updateEBullets(); updateBombOrbs(); updateItems(); updateParticles();
                    updateDeleteEffects();
                    checkCollisions();
                } catch (e) {
                    console.error('Game update error:', e);
                }
            }
            loopAccum -= LOOP_STEP_MS;
            stepsRun++;
        }
        // 追いつけない場合は蓄積をクリア（遅延の永続化防止）
        if (loopAccum > LOOP_STEP_MS * LOOP_MAX_STEPS_PER_FRAME) loopAccum = 0;

        // Draw (always, so last frame visible on gameover)
        ctx.fillStyle = '#0a0810';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Draw game field (clipped & translated)
        ctx.save();
        try {
            ctx.translate(FIELD_X, FIELD_Y);
            ctx.beginPath();
            ctx.rect(0, 0, W, H);
            ctx.clip();

            drawGameBg();
            drawCollectLine();
            drawItems(); drawPBullets(); drawEnemies(); drawBoss();
            drawEBullets(); drawBombOrbs(); drawPlayer(); drawParticles();
            drawDeleteEffects();
        } catch (e) {
            console.error('Game draw error:', e);
        }
        ctx.restore(); // always restore even on error

        // Field border (東方風の二重枠)
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 2;
        ctx.strokeRect(FIELD_X - 1, FIELD_Y - 1, W + 2, H + 2);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(FIELD_X - 3, FIELD_Y - 3, W + 6, H + 6);

        // Right-side HUD
        try {
            drawHUDPanel();
        } catch (e) {
            console.error('HUD draw error:', e);
        }

        // Always keep the loop running while in game states
        if (state === 'PLAYING' || state === 'GAMEOVER') {
            animId = requestAnimationFrame(gameLoop);
        } else {
            animId = null;
        }
    }

    // ===== Title Scene =====
    var titleLoopLastTime = 0;
    var titleLoopAccum = 0;
    function drawTitleBg() {
        if (titleAnimId) { cancelAnimationFrame(titleAnimId); titleAnimId = null; }
        titleLoopLastTime = 0; titleLoopAccum = 0;
        function titleFrame(now) {
            if (state !== 'TITLE' && state !== 'DIFFICULTY' && state !== 'RANKING' && state !== 'PRACTICE_SELECT' && state !== 'PRACTICE_RESULT') { titleAnimId = null; return; }
            now = now || performance.now();
            if (!titleLoopLastTime) titleLoopLastTime = now;
            var delta = now - titleLoopLastTime;
            titleLoopLastTime = now;
            if (delta > 250) delta = 250;
            titleLoopAccum += delta;
            var steps = 0;
            while (titleLoopAccum >= LOOP_STEP_MS && steps < LOOP_MAX_STEPS_PER_FRAME) {
                frame++;
                updateBgParticles(titleParticles, CANVAS_W, CANVAS_H);
                titleLoopAccum -= LOOP_STEP_MS;
                steps++;
            }
            if (titleLoopAccum > LOOP_STEP_MS * LOOP_MAX_STEPS_PER_FRAME) titleLoopAccum = 0;
            drawTitleBackground();
            titleAnimId = requestAnimationFrame(titleFrame);
        }
        titleFrame();
    }

    // ===== Menu Navigation =====
    function getMenuItems() {
        if (state === 'TITLE') return titleScreen.querySelectorAll('.title-menu-item');
        if (state === 'DIFFICULTY') return diffScreen.querySelectorAll('.difficulty-btn');
        if (state === 'RANKING') return rankingBtns.querySelectorAll('.game-btn');
        if (state === 'PRACTICE_SELECT') return practiceScreen.querySelectorAll('.practice-diff-btn, .practice-btn');
        if (state === 'PRACTICE_RESULT') return practiceResultScreen.querySelectorAll('.game-btn');
        if (state === 'PAUSED') return pauseScreen.querySelectorAll('.game-btn:not([hidden])');
        return [];
    }

    function updateMenuHighlight() {
        var items = getMenuItems();
        for (var i = 0; i < items.length; i++) items[i].classList.toggle('selected', i === menuIndex);
        if (items[menuIndex] && typeof items[menuIndex].scrollIntoView === 'function') {
            items[menuIndex].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    }

    // 2Dグリッドの方向キー移動: 現在のボタン中心から指定方向に最も近いボタンへ
    function navigate2D(dir, items) {
        if (menuIndex < 0 || menuIndex >= items.length) menuIndex = 0;
        var cur = items[menuIndex].getBoundingClientRect();
        var cx = cur.left + cur.width / 2;
        var cy = cur.top + cur.height / 2;
        var best = -1;
        var bestScore = Infinity;
        for (var i = 0; i < items.length; i++) {
            if (i === menuIndex) continue;
            var r = items[i].getBoundingClientRect();
            var ix = r.left + r.width / 2;
            var iy = r.top + r.height / 2;
            var dx = ix - cx, dy = iy - cy;
            var score;
            if (dir === 'up' && dy < -2) score = Math.abs(dx) * 3 + (-dy);
            else if (dir === 'down' && dy > 2) score = Math.abs(dx) * 3 + dy;
            else if (dir === 'left' && dx < -2) score = Math.abs(dy) * 3 + (-dx);
            else if (dir === 'right' && dx > 2) score = Math.abs(dy) * 3 + dx;
            else continue;
            if (score < bestScore) { bestScore = score; best = i; }
        }
        if (best >= 0) {
            menuIndex = best;
            updateMenuHighlight();
            playSE('select');
        }
    }

    function handleMenuKey(code) {
        if (state === 'GAMEOVER') {
            if (usedContinue) {
                if (code === 'KeyZ' || code === 'Enter') { playSE('decide'); var rb = document.getElementById('game-over-retry-btn'); if (rb) rb.click(); }
                else if (code === 'KeyX' || code === 'Escape') { playSE('decide'); var tb = document.getElementById('game-over-title-btn'); if (tb) tb.click(); }
            } else {
                if (code === 'Enter') { playSE('decide'); submitBtn.click(); }
                else if (code === 'KeyX' || code === 'Escape') { playSE('decide'); skipBtn.click(); }
            }
            return;
        }
        if (state === 'CONTINUE_PROMPT') {
            if (code === 'KeyZ' || code === 'Enter') { playSE('decide'); doContinue(); }
            else if (code === 'KeyX' || code === 'Escape') { playSE('decide'); declineContinue(); }
            return;
        }
        var items = getMenuItems();
        if (!items || items.length === 0) return;
        // PRACTICE_SELECT は2Dグリッドナビゲーション
        if (state === 'PRACTICE_SELECT' && (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight')) {
            var dir = code === 'ArrowUp' ? 'up' : code === 'ArrowDown' ? 'down' : code === 'ArrowLeft' ? 'left' : 'right';
            navigate2D(dir, items);
            return;
        }
        if (code === 'ArrowUp') { menuIndex = (menuIndex - 1 + items.length) % items.length; updateMenuHighlight(); playSE('select'); }
        else if (code === 'ArrowDown') { menuIndex = (menuIndex + 1) % items.length; updateMenuHighlight(); playSE('select'); }
        else if (code === 'KeyZ' || code === 'Enter') { if (menuIndex >= 0 && menuIndex < items.length) { playSE('decide'); items[menuIndex].click(); } }
        else if (code === 'KeyX' || code === 'Escape') {
            playSE('decide');
            if (state === 'DIFFICULTY') goToTitle();
            else if (state === 'RANKING') goToTitle();
            else if (state === 'PRACTICE_SELECT') goToTitle();
            else if (state === 'PRACTICE_RESULT') showPracticeSelect();
            else if (state === 'PAUSED') resumeGame();
            else if (state === 'TITLE') closeGameModal();
        }
    }

    // ===== Modal =====
    function openGameModal() {
        modal.classList.add('active');
        document.body.style.overflowY = 'hidden';
        menuIndex = 0;
        modal.querySelectorAll('[data-ja][data-en]').forEach(function (el) {
            el.textContent = el.getAttribute('data-' + currentLang);
        });
        // 専用URL（面接官への共有・直接起動用）。#minigame を付与
        if (location.hash !== '#minigame') history.replaceState(null, '', '#minigame');
        goToTitle();
    }

    function closeGameModal() {
        modal.classList.remove('active');
        document.body.style.overflowY = '';
        state = 'CLOSED';
        if (animId) { cancelAnimationFrame(animId); animId = null; }
        if (titleAnimId) { cancelAnimationFrame(titleAnimId); titleAnimId = null; }
        keys = {}; resetMobileKeys();
        if (location.hash === '#minigame') history.replaceState(null, '', location.pathname + location.search);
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

    // ===== Input =====
    document.addEventListener('keydown', function (e) {
        if (!modal.classList.contains('active')) return;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) {
            if (state !== 'GAMEOVER') e.preventDefault();
        }
        keys[e.code] = true;
        // PLAYING中の Escape はポーズ起動
        if (state === 'PLAYING' && e.code === 'Escape' && !e.repeat) {
            playSE('decide'); pauseGame(); return;
        }
        // 自動リピート（長押し）ではメニュー決定を発火しない。
        // PLAYING中に押していたZ/Enter等が画面遷移直後に決定を誤発火するのを防ぐ
        if (state !== 'PLAYING' && !e.repeat) handleMenuKey(e.code);
    });
    document.addEventListener('keyup', function (e) { keys[e.code] = false; });

    // ===== Mobile Controls =====
    // タッチ端末判定（hover なし + ポインタ粗め）
    var isTouchDevice = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    var mobileKeys = { bomb: false, slow: false };
    var mobileAxis = { x: 0, y: 0 };
    function resetMobileKeys() {
        for (var k in mobileKeys) mobileKeys[k] = false;
        mobileAxis.x = 0; mobileAxis.y = 0;
    }

    function setupMobileBtn(selector, key) {
        var el = modal.querySelector(selector); if (!el) return;
        el.addEventListener('touchstart', function (e) { e.preventDefault(); mobileKeys[key] = true; el.classList.add('active'); }, { passive: false });
        el.addEventListener('touchend', function (e) { e.preventDefault(); mobileKeys[key] = false; el.classList.remove('active'); }, { passive: false });
        el.addEventListener('touchcancel', function () { mobileKeys[key] = false; el.classList.remove('active'); });
    }
    setupMobileBtn('.bomb-btn', 'bomb'); setupMobileBtn('.slow-btn', 'slow');

    // スライドパッド（アナログスティック）
    (function setupSlidePad() {
        var pad = modal.querySelector('.slide-pad');
        var knob = modal.querySelector('.slide-pad-knob');
        if (!pad || !knob) return;
        var padRect = null;
        var maxR = 42;
        var deadZone = 0.14;
        var activeId = null;

        function findTouch(touchList) {
            for (var i = 0; i < touchList.length; i++) {
                if (touchList[i].identifier === activeId) return touchList[i];
            }
            return null;
        }
        function applyDelta(clientX, clientY) {
            if (!padRect) return;
            var cx = padRect.left + padRect.width / 2;
            var cy = padRect.top + padRect.height / 2;
            var dx = clientX - cx;
            var dy = clientY - cy;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > maxR) { dx = dx / dist * maxR; dy = dy / dist * maxR; }
            knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
            var ax = dx / maxR;
            var ay = dy / maxR;
            var mag = Math.sqrt(ax * ax + ay * ay);
            if (mag < deadZone) { ax = 0; ay = 0; }
            mobileAxis.x = ax;
            mobileAxis.y = ay;
        }
        pad.addEventListener('touchstart', function (e) {
            e.preventDefault();
            var t = e.changedTouches[0];
            activeId = t.identifier;
            padRect = pad.getBoundingClientRect();
            pad.classList.add('active');
            applyDelta(t.clientX, t.clientY);
        }, { passive: false });
        pad.addEventListener('touchmove', function (e) {
            e.preventDefault();
            var t = findTouch(e.changedTouches);
            if (!t) return;
            applyDelta(t.clientX, t.clientY);
        }, { passive: false });
        function endHandler(e) {
            var t = findTouch(e.changedTouches);
            if (!t) return;
            activeId = null;
            pad.classList.remove('active');
            knob.style.transform = 'translate(-50%, -50%)';
            mobileAxis.x = 0; mobileAxis.y = 0;
        }
        pad.addEventListener('touchend', endHandler, { passive: false });
        pad.addEventListener('touchcancel', endHandler);
    })();

    // ===== Event Listeners =====
    if (startBtn) startBtn.addEventListener('click', openGameModal);
    modalClose.addEventListener('click', closeGameModal);
    modalBackdrop.addEventListener('click', closeGameModal);

    // マウスホバー時の選択SE（直前と同じidxなら鳴らさない）
    var lastHoverIdx = -1;
    function hoverSelect(idx) {
        if (idx !== lastHoverIdx) { lastHoverIdx = idx; playSE('select'); }
        menuIndex = idx; updateMenuHighlight();
    }

    modal.querySelectorAll('.title-menu-item').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            var action = btn.dataset.action;
            if (action === 'start') {
                state = 'DIFFICULTY'; menuIndex = 0;
                titleScreen.hidden = true; diffScreen.hidden = false;
                updateMenuHighlight();
                lastHoverIdx = -1;
            } else if (action === 'ranking') {
                showRanking('title', 'normal');
                drawTitleBg();
                lastHoverIdx = -1;
            } else if (action === 'practice') {
                showPracticeSelect();
                lastHoverIdx = -1;
            } else if (action === 'exit') {
                closeGameModal();
            }
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx); });
    });

    // プラクティス: 難易度ボタン
    practiceDiffSelect.querySelectorAll('.practice-diff-btn').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            diffKey = btn.dataset.diff;
            diff = DIFF[diffKey];
            practiceDiffSelect.querySelectorAll('.practice-diff-btn').forEach(function (b) {
                b.classList.toggle('active', b === btn);
            });
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx); });
    });

    // プラクティス: パターン選択ボタン（getMenuItems の並び順に合わせて diffCount 分オフセット）
    var practiceDiffCount = practiceDiffSelect.querySelectorAll('.practice-diff-btn').length;
    practiceScreen.querySelectorAll('.practice-btn').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            startPractice(btn.dataset.pattern);
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx + practiceDiffCount); });
    });

    // プラクティス: 戻るボタン
    if (practiceBackBtn) {
        practiceBackBtn.addEventListener('click', function () {
            playSE('decide'); goToTitle();
        });
        practiceBackBtn.addEventListener('mouseenter', function () { playSE('select'); });
    }

    // 難易度選択: 戻るボタン（タイトルへ）
    if (difficultyBackBtn) {
        difficultyBackBtn.addEventListener('click', function () {
            playSE('decide'); goToTitle();
        });
        difficultyBackBtn.addEventListener('mouseenter', function () { playSE('select'); });
    }

    // プラクティス結果: リトライ／パターン選択／タイトル
    practiceResultScreen.querySelectorAll('.game-btn').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            var act = btn.dataset.action;
            if (act === 'retry') startPractice(practicePatternKey);
            else if (act === 'select') showPracticeSelect();
            else if (act === 'title') goToTitle();
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx); });
    });

    // ポーズメニュー: ゲームに戻る／リスタート／(プラクティスのみ)パターン選択へ戻る／タイトルへ
    pauseScreen.querySelectorAll('.game-btn').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            var act = btn.dataset.action;
            if (act === 'resume') resumeGame();
            else if (act === 'restart') restartFromPause();
            else if (act === 'practice-select') {
                pauseScreen.hidden = true;
                showPracticeSelect();
            }
            else if (act === 'title') goToTitle();
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx); });
    });

    // コンティニュー画面: はい / いいえ
    if (continueScreen) {
        continueScreen.querySelectorAll('.game-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                playSE('decide');
                var act = btn.dataset.action;
                if (act === 'continue-yes') doContinue();
                else if (act === 'continue-no') declineContinue();
            });
            btn.addEventListener('mouseenter', function () { playSE('select'); });
        });
    }

    modal.querySelectorAll('.difficulty-btn').forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
            playSE('decide');
            diffKey = btn.dataset.diff; diff = DIFF[diffKey]; startGame();
        });
        btn.addEventListener('mouseenter', function () { hoverSelect(idx); });
    });

    submitBtn.addEventListener('click', function () {
        playSE('decide');
        var name = nameInput.value.trim() || 'AAA';
        lastResult = { name: name, score: score, difficulty: diffKey };
        submitBtn.disabled = true; submitBtn.textContent = '...';
        GameRanking.submitScore(name, score, diffKey).then(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Submit Score' : '\u30B9\u30B3\u30A2\u9001\u4FE1';
            showRanking('gameover', diffKey);
        });
    });

    nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submitBtn.click(); }
        e.stopPropagation();
    });

    skipBtn.addEventListener('click', function () {
        playSE('decide');
        lastResult = { name: (nameInput.value.trim() || 'AAA'), score: score, difficulty: diffKey };
        showRanking('gameover', diffKey);
    });

    // コンティニュー使用時のゲームオーバー: リトライ / タイトル
    var goRetryBtn = document.getElementById('game-over-retry-btn');
    var goTitleBtn = document.getElementById('game-over-title-btn');
    if (goRetryBtn) {
        goRetryBtn.addEventListener('click', function () { playSE('decide'); startGame(); });
        goRetryBtn.addEventListener('mouseenter', function () { playSE('select'); });
    }
    if (goTitleBtn) {
        goTitleBtn.addEventListener('click', function () { playSE('decide'); goToTitle(); });
        goTitleBtn.addEventListener('mouseenter', function () { playSE('select'); });
    }

    rankingTabs.querySelectorAll('.ranking-tab').forEach(function (tab) {
        tab.addEventListener('click', function () {
            playSE('decide');
            rankingTabs.querySelectorAll('.ranking-tab').forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active'); loadRanking(tab.dataset.diff);
        });
        tab.addEventListener('mouseenter', function () { playSE('select'); });
    });

    GameRanking.init();
    canvas.style.touchAction = 'none';
})();
