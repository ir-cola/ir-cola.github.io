# ポートフォリオサイト - CLAUDE.md

## プロジェクト概要
- 色川陸登（HAL東京 ゲーム4年制学科 プログラマーコース）の就職用ポートフォリオ
- GitHub Pages: https://ir-cola.github.io/
- リポジトリ: https://github.com/ir-cola/ir-cola.github.io（旧 `IrokawaRikuto/IrokawaRikuto.github.io`。2026-09にGitHubアカウント名を `IrokawaRikuto` → `ir-cola` に変更済み）
- 構成: HTML/CSS/JS のみ（フレームワークなし）

## 完了済み
- ダークテーマ（赤アクセント #ff4444）のデザイン
- セクション: Hero, About, Skills, Works（ピックアップカルーセル〔固定5作品／見切れピーク／5秒自動スライド／ドラッグ・スワイプ〕＋全作品の年見出し付き4列グリッド）, Contact, Footer
- 言語切り替え（JP/EN）: data-ja/data-en属性方式
- 作品クリックでモーダル表示（動画/スクリーンショット/説明/タグ/受賞/開発環境/DLリンク対応）
- モーダルURL対応（#work-gammaなどで直接モーダルが開く、面接官間の共有用）
- モーダル閉じたとき動画停止
- メール送信フォーム（FormSubmit.co, IRcola777@gmail.com、autocomplete対応済み）
- FormSubmit.co の初回メール認証済み
- 背景アニメーション（赤い直線の棒が画面を横断、近未来風）
- スクロールフェードインアニメーション（IntersectionObserver）
- ハンバーガーメニュー（モバイル）
- トップに戻るボタン（右下、48px、スクロールで出現）
- スクロールバー非表示（ガタつき防止）
- ファビコン（IR_favicon.png）、ナビバーロゴ（IR_favicon.png）
- Skills: C++, C#, DirectX, JavaScript, Python, HTML, Unity, Unreal Engine, Visual Studio, VS Code, Blender, Maya, MMD, PMXEditor, AviUtl, YMM4, Studio One 6（ゲームプログラマー重要度順ソート済み。Python は JavaScript の次に配置）
- ナビバーメニュー：常時表示ドロップダウン（右上ハンバーガー）。内部「オプション」に背景モーションON/OFFトグル（localStorage保存）
- 背景アニメは `window.bgAnimation = { start, stop }` API経由で制御。デフォルトON
- About〜Contactリンクはスマホ含め常時バナー表示（画面幅に応じて gap/font-size を段階的に縮小）
- apple-touch-icon: `IR_favicon_white.jpg` をルートに配置、`<link rel="apple-touch-icon">` で参照済み
- 画像には loading="lazy" 付加済み（スキルアイコン・ワークカードサムネイル・スクリーンショット）
- Skillsカテゴリのホバーエフェクト削除済み（クリック不可のため）
- About: 学校、志望職種、受賞歴、資格、自己紹介文
- スクリーンショットは配列形式（screenshots: [...]）で複数枚対応
- スクリーンショットクリックでライトボックス拡大表示、複数枚時は左右矢印ナビ付きカルーセル（左右キー対応）
- Worksカードには1枚目のスクリーンショットをサムネイル表示（object-fit: contain）
- 背景ラインが画面内に1pxでも残っていれば消えない（先頭＋尾の両方が画面外で初めてリセット）
- ナビバーのリンク（About/Skills/Works/Contact）を画面中央に固定配置（position: absolute）
- 言語ボタン（JP/EN）の幅を40px固定で切替時のズレ解消
- Aboutテキスト部分に丸角（12px）の薄い背景（rgba白4%）を追加
- 自己紹介文を添削済み（実践重視のスタイル・3Dモデリング・実務経験を明確化）
- 作品情報の年表示を「制作年：20XX」形式に変更（英語時は「Year: 20XX」）
- 作品情報に開発環境を表示（「開発環境：」形式）
- 作品タグを整理（課題制作：個人、課題制作：チーム、個人制作）
- Contactリンクの幅固定（min-width: 180px）で言語切替時のズレ解消
- meta description / OGPタグ追加済み
- モバイル時の年表を縦ライン形式に変更（中央ライン、左に年号、右に吹き出し、タッチ対応）
- 作品カードのscroll-margin-top: 80px（ナビバーに隠れない）
- ダウンロード用ファイルを`games/`フォルダに格納（SandTetris.zip / ConsoleSTG.zip）
- Sand Tetrisの説明文を技術詳細込みの長文に刷新（セルオートマトン物理、最適化手法、AI協業方針）
- ConsoleSTG（旧称：コンソールシューティング）の説明文を刷新（制作経緯・ASCII描画方針・WriteConsoleOutputAダブルバッファ・ゲーム構成・AI協業方針）
- ぺったんメイカー（2026, Unity/C#, 課題制作:チーム）追加: PV動画（`videos/PettanMaker_PV.mp4`）、スクリーンショット6枚（Title/ConceptArt/Logo/GamePlay/Sticker/Clear）、説明文（敵をシール化→からだに貼って効果発動でボス撃破、ステージごとに童話モチーフ、STAGE1=不思議の国のアリス／ハートの女王、HAL3年次チーム制作 NullPointerGames）
- 「休止中」タグ（`.tag-paused` 灰色 #a0a0a0）追加。`workData.tags` に `{ja:'休止中', en:'On Hold'}` を含めると一覧・モーダル両方で灰色表示（モーダル側は `openModal` の tag レンダリングで `t.ja === '休止中'` を判定）。Discord BOT に適用（制作中→休止中に変更、NAS未所持のため）
- ±9（プラマイナイン）を「制作中」から「企画書」作品に変更: タグ 制作中→企画書、env を `Unity` に、desc を「神ゲー創造主エボリューション応募用に1週間で企画・制作した企画書／結果は一次審査落ち／ルール検証用のテスト版をUnityで制作／この先の開発予定なし」に全面刷新（一覧カード・workData 両方）
- 「制作中」タグ（`.tag-wip` 黄色ハイライト #ffb800）追加。`workData.tags` に `{ja:'制作中', en:'In Development'}` を含めると Works一覧・モーダル両方で黄色表示。モーダル側は `openModal` の tag レンダリングで `t.ja === '制作中'` を判定して `tag-wip` クラスを付与
- モーダル説明文の改行対応（white-space: pre-line）
- CIRCLESTRIKERのロゴをスクリーンショットとして追加
- ミニゲーム: ボス召喚スポナーを破壊可能化（HP30、プレイヤー弾・ボムでダメージ可、撃破・寿命いずれもアイテム/スコア無し）
- ミニゲーム: 弾数の難易度別スケーリング実装（DIFFに aimedCount / wayCount を追加、自機狙い 1/3/5/7 発、連射 3/5/7/9 発、way5・fan・ボスphase3way・大技1狙いは wayCount+2 or aimedCount+2）
- ミニゲーム: タイトルに「プラクティス」ボタン追加（道中11パターン＋ボス4種×6攻撃を個別練習）
- ミニゲーム: 道中パターンを 13 → 11 に整理（2体しか出ないパターン削除＋左右対称を別パターンに分割＋隊列名付与「滝／グミ撃ち／護衛編隊／重戦車隊／双砲台／弧月L,R／蛇行L,R／稲妻L,R」）
- ミニゲーム: ESCでポーズ機能追加（本編・プラクティス両対応。再開／リスタート／(プラクティス時のみ)パターン選択へ戻る／タイトルへの選択肢。ランキング登録は経由しない）
- ミニゲーム: メニュー操作で `keydown` の自動リピート（`e.repeat`）を無視。長押しで決定が誤発火する不具合を回避
- ミニゲーム: プラクティス選択画面の十字キーを2Dグリッドナビゲーションに変更（`getBoundingClientRect` で方向最近傍を選ぶ）。難易度ボタンも同じナビ対象に含める
- ミニゲーム: プラクティスの初期Powerは道中=1（MIN_POWER）／ボス=4（MAX_POWER）
- ミニゲーム: 弾幕スプライトを新素材（東方風弾幕素材 Ver.3）に全面差替え（small/wedge/ice/seal/small_star=16色16x16, star/large/medium=8色32x32, items=8種16x16）
- ミニゲーム: プレイヤー弾を「弾幕素材_プレイヤー」中段一番左の札型スプライトに差替え。札弾も進行方向に回転（氷弾と同じ）
- ミニゲーム: ボムを全面刷新（4秒滞在、wrap0.5秒→spread→homing、各オーブ敵1体に1ヒット制限、攻撃対象なし時は敵弾を追尾、敵弾消去はボム弾接触時のみ、反時計回り回転）。見た目はプレイヤーシート下部の虹色グロー画像（`bomb_orb.png`）使用
- ミニゲーム: 中型HP 15→30 / 大型HP 50→100 / dualTurret大型HP 40→80 に上方修正
- ミニゲーム: 被弾時アイテムドロップを 3段階挙動に修正（fan60F斜め発射→rise60F垂直浮上→fall重力落下）
- ミニゲーム: アイテムを `items.png` スプライト描画に統一（P/大P/点/大点/1UP/フルパワー対応）
- ミニゲーム: 1UP を本ボス撃破時に必ず1個ドロップ、残機上限を8に
- ミニゲーム: コンティニュー機能（1ゲーム中1回、ゲームオーバー時に Z=はい/X=いいえ）。「はい」で残機3・ボム2に復帰し、死亡位置にフルパワー×5 を出現。コンティニュー使用後はランキング登録不可（GO画面はリトライ／タイトルへのみ表示）
- ミニゲーム: 弾の当たり判定を本家準拠に調整（`bulletHitRadius` で type 別、丸弾 size×0.7／星・楔・氷・札 size×0.55／敵接触 size×0.5／ボス接触 size×0.55）
- ミニゲーム: 未実装弾種 17種（laser/small1/rice_w/kunai/shot/rice_b/small3/mini_mix/medium1/butterfly/knife/rice_large/huge/heart/arrow/fire_red_pink/fire_purple_yellow）を切り抜き、`assets/game/` に保存・座標表をCLAUDE.md に記録
- スマホ／狭い画面（max-width: 768px）でのヒーロー名前を `clamp(2.2rem, 8.5vw, 3.6rem)` で拡大
- About: 履歴書ダウンロードボタン削除（PDF配置の予定もキャンセル）
- Works: GAMMA+（2026, C++/DirectX/リメイク/個人制作）と RM Engine（2026, C++/DirectX/個人制作）を追加。両方とも開発環境は VS/DX11/Claude Code Pro、説明文は「準備中…」、スクリーンショット・動画なし
- ミニゲーム: ランキングのセキュリティ強化（`firestore.rules` でスキーマ・型・値域を縛り update/delete 禁止、`game-firebase.js` の `submitScore` でクライアント側にも値域バリデーション、`index.html` に Firebase App Check 用 SDK と `APP_CHECK_SITE_KEY` ゲート組込み）。Firebase Console 側の Rules 公開・App Check Site Key 設定はユーザ作業として残（未完了・予定セクションに記載）
- About: プロフィール写真追加（`images/profile.webp`、200×260枠、`object-fit: cover` + `object-position: center top` で上寄せクロップ、STARTボタン同等の `1px solid var(--accent)` 赤細枠付き）
- About: 志望職種に「ゲームシナリオライター」「エンジニア」を追記（表記: 「ゲームプログラマー、ゲームシナリオライター、エンジニア」）
- About: 「卒業予定」行を追加（学校の次、「2028年3月 卒業見込み」／en: Expected to graduate in March 2028）
- About: 志望職種から「ゲームシナリオライター」を削除（現在は「ゲームプログラマー、エンジニア」）
- About: 自己PRを3段落構成に拡充（`.about-pr` を `<div>` 化し中に `<p>`×3、`.about-pr p + p { margin-top:14px }`）。①志望動機＝生まれたときからゲームが身近／3DSのRPGツクールで創作意欲に火がついた ②現在のスタイル（従来文、冒頭に「現在は」を追加） ③作りたいゲーム＝『Escape from Tarkov』のような探索型ハードコアFPS／『Dark and Darker』のような剣戟アクション／やり込み要素の強い3Dアクション
- About: 自己PR②の実務経験を具体化（「HTML/CSSを用いたWeb制作の実務経験も積みました」→「農業を営む友人からホームページ制作の依頼を受け、HTML/CSSで一から制作しました」）
- Skills に経験年数・習熟度を表示（各 `.skill-name` の隣に `.skill-level`＝右寄せの丸ピル。`margin-left:auto`）。C++3年 / C#2年 / DirectX2年 / JavaScript「本サイト制作」 / Python「入門」 / HTML/CSS5年 / Unity3年 / UE半年 / VS3年 / VSCode3年 / Blender「入門」 / Maya1年 / MMD3年 / PMXEditor3年 / AviUtl6年 / YMM4 6年 / Studio One 6 1年
- モーダルの作品配布欄を**複数リンク対応**に（`.work-detail-download` 単体 → `.work-detail-downloads` コンテナ内に生成）。`workData[id].download` は従来どおりの文字列（=「Download」ボタン1つ）に加え、`[{ label: {ja,en}, url }]` の配列も受け付ける。GitHub Releases と itch.io のように配布先が複数ある作品向け。`.work-detail-downloads` は `display:flex; gap:8px`
- モーダルの作品配布欄に「動作環境」「操作方法」を追加（`workData[id].requirements` / `controls` = {ja,en} がある作品のみ表示、`.work-detail-requirements` / `.work-detail-controls`）。同梱READMEとexeのPEヘッダ解析（x64・参照DLLはKERNEL32/USER32のみ＝追加ランタイム不要）をもとに Sand Tetris / ConsoleSTG に設定
- モーダルに「制作期間」「チーム規模」欄を追加（`workData[id].period = {ja,en}` / `team = {ja,en}` がある作品のみ表示。`.work-detail-period` に「制作期間：」、`.work-detail-team` に「チーム規模：」形式。表示順は 制作年 → 制作期間 → チーム規模 → 担当 → 開発環境 → 受賞）。設定済み: ぺったんメイカー=約4ヶ月/10人+α、RM Engine=制作中、±9=1週間（企画書のみ）、SD MCP=2日、Discord BOT=1週間（現在休止中）、GAMMA+=約1ヶ月（原作GAMMAの約4ヶ月を含めると約5ヶ月）、Sand Tetris=1日、ConsoleSTG=1日、GAMMA=約4ヶ月/9人、CIRCLESTRIKER=約2ヶ月、東方春三校=約2ヶ月。ブラストボール／ブレードスラッシュは日数未定のため未設定
- モーダルに「担当」欄を追加（`workData[id].role = {ja,en}` がある作品のみ `.work-detail-role` に「担当：」形式で表示。制作年の下・開発環境の上。role 無しの作品は空文字で非表示）。ぺったんメイカーに設定＝マップ／レベルデザイン／敵キャラクター原案／プレイヤー操作／アイテム使用／ラスボス（モデリング・楽曲の監修も担当）
- Works に「あがれ！ジャンプビート」（2026）を追加し、**Works全体の一番上（最新）**に配置（`jump-beat`、2026グループ先頭。カルーセル `order` も先頭）。タグ＝Unreal Engine / C++ / 課題制作：個人、env＝`Unreal Engine 5.6 / C++ / Python（BGM合成）`、制作期間＝1週間。desc は本人の詳細メモを要約した9段落構成: ①ぷちコン応募用に1週間で個人制作／曲の拍に合わせ階段を登り曲終了までの高さを競う／操作はSPACEで跳ぶ＋A・D押しっぱなしで斜めへ逃げるの2つだけ ②拍への近さで2段/1段/足踏み＋ヒビ、同じ足場で3回外すと崩落／階段は自動生成で穴あり、跳ぶ先が無ければ落下／赤マスは判定不問で5段／モードは曲1曲ぶんの通常プレイとエンドレスの2種 ③既存音源のBPM解析が破綻（自己相関はラグが整数フレーム単位＝158BPM付近で約2.5BPM刻み、0.4BPMずれで94秒曲終盤に0.25秒＝判定窓の5倍） ④BGMをnumpyでサンプル単位から自作合成、音符を拍の整数倍に置きBPM/オフセットが設計値そのもの＝3曲ともオフセット厳密に0 ⑤同期は実再生位置を毎フレーム追従（0.25秒超は即時・小さいずれは滑らか）／リトライ差は生成即再生の関数が原因→非再生生成＋全音源メモリ常駐 ⑥ジャンプは滞空時間を固定して重力を毎回逆算（頂点高さも同時に満たすので段の前面に引っかからない、1段でも5段でも着地まで一定） ⑦地形は生成段階の制約充足（横連続の穴と連結クラスタに上限、1マスずつ確定＋都度全制約確認）で詰みが原理的に発生せず経路検証不要／穴密度は曲進行で上昇 ⑧判定ゲージ幅は判定値そのものから算出＝表示と判定がずれない／タイトル背景は本編と同じ地形生成＋同じキャラが登りチュートリアル代わり／ロゴの虹縁は彩度から縁を抽出するマテリアル／タイミング補正をプレイ中に5ms刻みで調整可 ⑨UE5.6のC++＋PythonでBGM、地形生成〜演出まで一人／1週間のため見た目は基本図形と単色で割り切り同期精度と手触りに集中／BGMは自作合成だが効果音は OtoLogic・効果音ラボ・ニコニ・コモンズの素材を使用（タイトル画面のクレジット表記より）。※以前記載していた「銃を撃てる要素／裏拍」は本人の詳細説明（操作はSPACEとA・Dの2つのみ）と矛盾するため削除済み。PV動画に YouTube を設定（`video: { type:'youtube', src:'https://www.youtube.com/embed/1onFfMwwZ3w' }`）。スクリーンショット3枚を追加（`JumpBeat_Title` / `JumpBeat_GamePlay` / `JumpBeat_Climb`、いずれも webp・1280px幅。元PNG計約4.6MB→約121KBに圧縮。1枚目のタイトル画面が一覧サムネにも使われる）。配布は製品版ZIPが約379MB（GitHubの1ファイル100MB制限を超えるためリポジトリには置けない）なので外部ホスティングを使用＝`download` 配列に GitHub Releases <https://github.com/ir-cola/jumpbeat/releases/tag/v1.0> と itch.io <https://ir-games.itch.io/jumpbeat> の2リンクを設定。`controls` も設定（SPACE ジャンプ／A・D 押しっぱなしで斜めへ移動）。`requirements`（動作環境）は実物を確認できていないため未設定
- 「詳細は後日追記予定」「スクリーンショットは後日追加予定」等の“後で書く”系の文言を全作品から削除（jump-beat / blast-ball / blade-slash / discord-bot、workData と一覧カードの data-ja・data-en・表示テキスト全て）。今後も同種の埋め草は書かない方針
- `closeModal` で YouTube 等の埋め込み iframe も停止するよう修正（`.work-detail-video iframe` の `src` を `removeAttribute`。`<video>` の pause だけでは iframe が DOM に残り閉じても音が鳴り続けるため）。再オープン時は `openModal` が videoArea を作り直すので復活する
- About: 受賞歴に年を追記（どちらも1年次＝2024年。「2024年　オリジナルTPS学内コンペ 構成力賞」「2024年　おもしろゲームづくり学内コンテスト 意欲賞」）
- About: 資格の取得年月は記載しない方針（本人希望）
- About: 資格欄の表記整理（J検 → 「情報検定（J検）」と正式名称＋通称併記、ビジネス文書実務検定試験 1級から「（文書部門・速度部門）」のカッコ削除）
- 全ファイル名を英字に統一（日本語ファイル名を完全廃止）: `IRファビコン.png` → `IR_favicon.png`、`IRファビコン（白背景）.jpg` → `IR_favicon_white.jpg`、`images/東方春三校_*.png` → `Touhou_*.webp`、`images/コンソールシューティング_*.png` → `ConsoleSTG_*.webp`。SNS/クローラのURLエンコード失敗リスクを排除
- 重い画像7枚をwebp化（合計約10.5MB → 約955KB、9割削減）: profile / PettanMaker_ConceptArt / CircleStrikerLogo / PettanMaker_Logo / Touhou_GamePlay / Touhou_Title / gamma_screenshot。profile.png は 400×520 にリサイズしてから webp 化
- OGPメタタグ強化: `og:image` を英字ファイル名 `IR_favicon.png` に差し替え、`twitter:card` を `summary` → `summary_large_image` に変更
- モーダル動画欄: 動画なし作品（`video.type === 'placeholder'`）でも `screenshots[0]` を `object-fit: contain` + 黒letterbox で表示（クラス `.work-detail-video-thumb`）。screenshots も無いときのみ「準備中…」表示
- ライトボックスの alt を動的生成: `buildSSAlt(idx)` で `作品名 - N枚目` (ja) / `作品名 - N/M` (en) を生成。`openModal` / `openLightbox` / `changeScreenshot` / `lightboxNav` 全経路で同期、`currentWorkTitle` を保持
- ミニゲーム: プラクティス選択画面で `.practice-btn` ホバー時に4個ぶん左の難易度ボタンが選択判定になっていたバグを修正。`getMenuItems()` は `.practice-diff-btn`(4個) + `.practice-btn` 結合順で返るのに `.practice-btn` 内ローカル idx をそのまま `hoverSelect` に渡していたのが原因。`hoverSelect(idx + diffCount)` に修正＋難易度ボタン側も `hoverSelect` でハイライト連動
- RM Engine: アイコン（赤丸ロゴ）/ ロゴ / エディタ4スクショ（Launcher / SceneView / UIView / GameView）追加。サムネはロゴ表示、`制作中` タグ付与
- RM Engine 紹介文を追加（コンセプト「このソフトひとつで何でも作れる」/ プラグイン拡張型 / ECS / 起動の軽さ / 自作物理 / 3D&2D両対応 / エディタタブ構成 / ImGui→独自GUI移行方針 / 周辺ツールのプラグイン化方針）
- GAMMA+ 紹介文を追加（2年次GAMMAの個人ブラッシュアップ、操作感改善・各種バグ修正・攻撃/被弾/演出エフェクト追加・STAGE/UI全面刷新）
- GAMMA 紹介文を追加（初のチーム制作、肺気胸からの復帰、リーダー補佐のTA（テクニカルアーティスト）役、デザイナー素材取り決め・UI制作・ストーリー構成、プログラマーとしてプレイヤー操作実装＋全体バグ修正、未受賞だが完走経験が以後のチーム制作観の土台に）
- 東方春三校 紹介文を追加（記念すべき1作目、東方Projectファン由来のジャンル選定、Unityビジュアルスクリプティング、原作準拠の比率/解像度/自機速度、意欲賞受賞）
- CIRCLESTRIKER 紹介文を追加（2作目、無双系から方向転換、ステージ全体回転による疑似横移動・透明壁による進行ライン固定、Unity-chan+公式ボイスでの世界観統一、構成力賞受賞経緯）
- ConsoleSTG（旧コンソールシューティング）に改名（日英共通）。新スクショ3枚（Title / StageSelect / GamePlay）に差し替え（webp化済み）、配布用 `games/ConsoleSTG.zip`（約89KB）追加。カード desc の「遊びごたえのある作品に仕上がった」を「全3ステージ構成のミニゲームとして1日で完成させた」に統合し自己評価表現を事実ベースに調整
- Sand Tetris: 配布形式を `SandTetris.exe` → `SandTetris.zip` に変更（`games/SandTetris.zip` 約20KB）。カード desc に「同色の砂がフィールド左壁から右壁まで連結したときにライン消去となる独自の消去ルールを持つ」の一文を追記（data-ja 属性と表示テキストの不整合を解消）
- RE:GAMMA を完全削除（GAMMA+ に統合済み）: `workData.regamma` 削除、HTML側のコメントアウト版 RE:GAMMA カード削除
- Works 並び順を更新: ぺったんメイカー / RM Engine / GAMMA+ / Sand Tetris / ConsoleSTG / GAMMA / CIRCLESTRIKER / 東方春三校（年表tooltipも同順）
- Works 並び替え: ぺったんメイカー / RM Engine を最上段（1・2番目）に。以降 ±9 / SD-MCP / Discord BOT / GAMMA+ / Sand Tetris / ConsoleSTG / GAMMA / CIRCLESTRIKER / 東方春三校（年表2026 tooltip も同順）
- Works に Discord BOT（2026, Discord/個人制作/制作中）を枠だけ追加（SD-MCP の次、年表2026 tooltip にも追加）。本人のネット名義で制作したもののため、実名ポートフォリオでは個人特定につながる情報（BOT名・コミュニティ名・名義）は載せず「作った機能の技術紹介」程度に留める方針。技術タグ・機能説明・env は後日追記（現状プレースホルダ desc）。private リポジトリ `RMDiscordBOT` だが privacy 配慮もありリンクしない
- Works に ±9（プラマイナイン）（2026, 戦略カードゲーム, Unity/C#/個人制作/制作中）を追加。ぺったんメイカーの次に配置、年表2026 tooltip にも追加。プロトは Unity/C#、本制作は C++ 予定（env に明記）。GitHub `https://github.com/ir-cola/puramai9` をリンク（公開リポジトリ）。画像は今後追加。自主制作のため `個人制作`（チーム化したら差し替え予定）
- Works: ①下グリッドを年フィルタ廃止＝**常に全作品**を年見出し(2026/2025/2024)付き4列で表示（`showGrid` 撤去、`.year-head` 復活）。②年選択を**クリックでドロップダウン**方式に（`.wc-year-btn` クリックで `.wc-year-menu` 開閉→年クリックで `setYear`。旧 `‹ ›`(wc-ybtn/wc-year-prev/next) を廃止）。年選択が作用するのはカルーセルのみ（グリッドは不変）。`buildYearMenu`/`markYearMenu`/`openMenu` 追加、Playwright確認済み（グリッド常時11件、ドロップダウンで2024選択→カルーセルのみ切替）
- Works 一覧（下段グリッド）を「横長・タイトルのみ」のバー型に刷新＋検索/タグ絞り込み追加（`initWorksGrid`）。①カード＝サムネ/タグ非表示でタイトルのみ（`.works-grid .work-media/.work-tags{display:none}`）、3列/2列(≤1024)/1列(≤768)・gap詰め。②タイトルは1行・見切れは `…`（`.wt-text` に `text-overflow:ellipsis`、JSで span ラップし data-ja/en を移設）。ホバーで横スクロール＝末尾まで移動→1.5秒待機→瞬時に先頭へ→繰り返し（`.marquee` 付与＋`translateX`、`transitionend`不要のsetTimeoutループ、速度60px/s）。③グリッド上部右に検索ボックス、左にタグチップ（全workDataのタグをja文字列で一意化）。チップは複数選択OR＋検索(title/tags部分一致)のAND。該当年に表示カードが無ければ年見出しを隠す。0件で `.works-empty` 表示。Playwright確認済み（Unity絞り込み→4件/年見出し連動、検索gamma→2件、無該当→empty、マーキー animate/reset）
- Works カルーセルを任天堂「ピックアップ」風に強化＋年を親コントロール化。①見切れピーク＝カルーセルを画面幅いっぱい（フルブリード：`width:100vw`＋`margin-left/right:calc(50%-50vw)`、body の `overflow-x:hidden` で横スクロール無し）にして左右端まで表示。中央カードを大きく（`--wc-w` desktop56%/tablet68%/mobile84%）、左右の隣が画面端まで見切れて並ぶ。矢印はビューポート上に絶対配置でオーバーレイ。3連トラック（list×3）＋中央コピー基準の `pos` で無限ループ、`transitionend`（**`e.target===track` のトラック自身の transform のみ**。カードの scale=transform のバブリングで誤発火すると境界の素早い操作時に逆方向へ高速スイープするため限定）で座標を[n,2n)へ戻す（`normalize` は while で多重超過も吸収）。非中央は `opacity/scale` で減光。折り返しスナップ時は `.wc-track.wc-snap` を一瞬付与してトラック移動＋カードの active(opacity/scale) の両トランジションを止め、中央カードがフェードインする「かくっと」フラッシュを防止。②カード＝スクショ画像(object-fit:cover)＋タイトルのみ（タグ削除）。③5秒ごとに自動で右へ（`AUTO_MS`、hover/タブ非表示で停止、操作で再スタート）。矢印・ドットに加え**ドラッグ／スワイプ**対応（Pointer Events、`touch-action:pan-y` で縦スクロールは温存、閾値超えで1枚送り／未満はスナップ戻し、8px超のドラッグ後は `suppressClick` でモーダル誤発火を抑止）。④年切替（`setYear`）＝カルーセルはフェード＋横スライド、下グリッドは選択年だけ表示にフェード。年号セレクタは切替式（両端で止まる・ループしない）。カルーセルの作品スライドは一年の中で無限ループ（`showGrid`：`.work-card` を年で display 切替＋`.visible` 付与）。⑤年見出し(`.year-head`)は廃止（年はセレクタが示す）。n===1(2025)は単体・自動/矢印無効。Playwright 確認済み（tracks24/dots8/タグ0、年切替でラベル＆グリッド連動、カード→モーダル）
- Works レイアウト刷新（横一直線の年表を廃止）。①上段＝年カルーセル（`.works-carousel`）：中央の年号＋`‹ ›`で年切替、大矢印で作品を横スライド、下に件数ぶんのドット。`main.js` の `initWorksCarousel` が `workData` を年でグループ化して生成（カードは `.wc-card`、クリックで `openModal`、サムネ/多言語は既存 `.work-media/.work-title/.tag` と data-ja/data-en を流用）。②下段＝`.works-grid` を2列→4列（1024px=3列 / 768px=2列）に変更し、`.year-head`（`grid-column:1/-1`）で 2026/2025/2024 の年見出しを挿入。全作品を年見出し付きで表示。旧 `.timeline` HTML は削除（CSS/JSは無害なため残置）。Playwright でスモーク確認済み（2026=8枚/ドット8、年切替=2025で1枚、カード→モーダル可）
- モーダルに「ソースコード（GitHub）」リンク欄を追加。`workData[id].repo` にURLを入れるとモーダルに `GitHub` ボタンが出る（`.work-detail-repo-section`、ダウンロード欄と同じ `.has-link` 表示制御・同スタイル）。GAMMA+ に `https://github.com/ir-cola/Re-GAMMA` を設定（Re-GAMMA=GAMMA+の公開リポジトリ）。private リポジトリ（TestEngine/RMDiscordBOT）は他者が閲覧不可のためリンクしない方針
- Works に Stable Diffusion MCP（2026, MCP/Python/Stable Diffusion/個人制作, 説明文のみ・画像/リンクなし）を追加。ぺったんメイカーの次（2番目）に配置。年表2026 tooltip にも同順で追加。内容＝Claude からローカルの Forge WebUI(REST API) を操作して画像生成する自作 Python MCP サーバー。5ツール(sd_generate/sd_status/sd_list_checkpoints/sd_set_checkpoint/sd_list_samplers)、アニメSDXL既定値(1024²/Euler a/steps28/Clip skip2)、オンデマンド自動起動・終了、Claude Desktop 用 .mcpb 拡張パッケージ化。「AIを使う／拡張できる」アピール。生成サンプル画像は同梱されているが本人選択により画像は未掲載（後日追加候補）
- ミニゲーム: 難易度・出現パターン・ボムを東方準拠に調整。①難易度=`DIFF`に `fireRateMul` を追加し発射間隔（旧 `基準F / bullets`）を密度と分離→`基準F × fireRateMul`、Easy/Hard/Lunaticのカーブを引き直し（Normalは数値現状維持）。②出現パターン=`buildWaveScript` を振り付け型に改良（同時出現最大2かつ軽量のみ／重編成・砲台は単独スロットで連続禁止＋間隔確保／stage・難易度で重み付け／stage上限5でクランプ）。③ボム=`launchBombOrbs` 発動時に画面上の敵弾を全消去（緊急回避ボム準拠、以降はオーブが追撃掃討）

- ミニゲーム: 道中をプラクティスの11パターンのみに限定（`buildWaveScript` の lightPool から `formation`＝横断隊列を除外）。降下狙撃系を改修＝停止Y(targetY)をウェーブ共通にして横一列に揃え、`fireSnipeShot` で射撃を一新。滝(旧降下狙撃)=真下に20発スキマなく連射、グミ撃ち(旧重降下狙撃)=自機狙い1way×40発。いずれも撃ち終わったら無射撃でまっすぐ降りて退場。プラクティスのボタン名も「滝／グミ撃ち」に変更

- ミニゲーム: 自機・敵・ボスのキャラ描画をスプライト対応パイプラインに（東方寄せの素材差し替え準備）。`CHAR_SPRITES` 設定＋`drawCharSprite(img,cfg,cx,cy,targetW,targetH)` ヘルパーを追加し、`drawPlayer`/`drawEnemies`/`drawBoss`(本体)で「スプライトがあれば使用・無ければ従来の図形にフォールバック」。`loadSprite` の onerror で欠損時 null になる仕組みを利用し、PNGを `assets/game/` に置くだけで自動有効化（置くまでは図形のまま＝見た目不変、ただしDL試行で404がコンソールに出る）。配置すべきファイル: `player.png` / `enemy_small.png` / `enemy_medium.png` / `enemy_large.png` / `boss.png`。単一画像はそのまま（アスペクト比保持）、横並びアニメは `CHAR_SPRITES` の frameW/frames/animFps を素材に合わせて設定。サイズは player=drawW/drawH(px)、敵/ボス=drawScale(当たり半径 e.size/boss.size への倍率)で調整
- ミニゲーム: ボス弾幕を種別ごとに差別化（`fireBossBullets` を `boss.bulletKind` で分岐＝星=螺旋/回転、楔=高速自機狙い/横ウォール、氷=雪結晶対称/吹雪、札=隙間壁/格子）。共通ヘルパー `bossAimedFan`/`bossRing` を追加
- ミニゲーム: タイトルの「SHOOTING」を赤グロー＋白い芯の二段描画で視認性UP、「- Portfolio Mini Game -」サブ表記を削除
- ミニゲーム: 難易度選択画面に「戻る」ボタン追加（`#difficulty-back-btn`、クリックでタイトルへ。ESC/Xも従来通り対応）
- ミニゲーム: 効果音を多重再生対応（`playSE` を `cloneNode()` 方式に変更。選択SE連打で前の音が途切れず重なって鳴る）
- ミニゲーム: 弾の当たり判定を弾種ごとに微調整（楔弾 0.55→0.42＝中央の丸芯のみ・( 部分は判定なし、札弾 0.55→0.45＝グラフィックより気持ち小さめ。星弾/氷弾は 0.55 維持）
- ミニゲーム: ボスの瞬間移動バグ修正（figure8 移動＝攻撃4/phase3 を直接代入から lerp 追従に変更。フェーズ突入時やプラクティスのループで moveTimer=0 リセット時に中央へワープしていた不具合を解消）
- ミニゲーム: 滝パターン調整（弾速は元の 2.2×diff.speed、発射数 20、弾サイズ2.25）。弾同士の隙間が弾サイズの約0.75ぶんになるよう `shotInterval` を弾速追従で算出（`shotInterval = round(直径×1.75 / 弾速)`、Easy=9 / Normal=7 / Hard=6 / Lunatic=5）
- ミニゲーム: 滝を弾速グラデーション化＋難易度設計を変更。①難易度では敵数だけ増加（Easy=7/Normal=8/Hard=9/Lunatic=10）、弾数(20)・弾速・間隔は難易度非依存に。②弾速グラデーション＝各滝弾は等速だが発射順に弾速を `WF_V0`(1.5)→`WF_VMAX`(3.5) へ線形に上げる。後発の速い弾が先発の遅い弾を追い越し、プレイフィールド中央(y≈224)あたりで最後の弾が最初の弾を追い越す。間隔は重視せず `WF_INTERVAL`(3) 固定（追い越し位置を優先）
- ミニゲーム: 滝の弾速グラデーションを「加速方式」から「発射順の固定速度グラデーション」に変更。各弾は等速のまま発射順に WF_V0(1.5)→WF_VMAX(3.5) へ線形増速し、後発の速い弾が先発の遅い弾を追い越す。中央(y≈224)あたりで最後の弾が最初の弾を追い越すよう WF_INTERVAL=3 に調整（間隔は重視しない）。旧 accelY/vMaxY 加速ロジックは撤去
- ミニゲーム: 滝の弾速を倍に（WF_V0 1.5→3.0 / WF_VMAX 3.5→7.0）。倍速で追い越し位置が下にずれるため WF_INTERVAL を 3→2 に詰めて追い越しを中央〜やや下(y≈260)に維持
- ミニゲーム: グミ撃ち(topAimedHeavy)を全面刷新。中型9体固定（難易度非依存）。左右どちらかから順に上から出現して発射タイミングをずらし、退場降下は全員一斉(`descendAtAge`)。射撃を自機狙い7発バースト×3回(計21発)に変更し、各バーストは1発目で自機方向を固定（以降プレイヤーが動いても同じ向き、`burstAim`）。バースト内弾速は遅→速グラデーション(GM_V0 3.0→GM_VMAX 7.0、滝の旧グラデの2倍速相当・滝とは独立)。6発目で次バーストが始まる(`GUMMI_SCHEDULE`/`GUMMI_NEXT_BURST_AT`、バースト同士が1発ぶん重なる)。`fireGummiShot` 追加、旧 aimed(`fireSnipeShot` else分岐)は撤去
- ミニゲーム: グミ撃ち微調整。出現を素早く（`GUMMI_STAGGER` 12→4＝ぱっぱと全部出す）、弾を中弾化（small/size2.25 → medium/size5）、弾速1.5倍（`GM_V0` 3.0→4.5 / `GM_VMAX` 7.0→10.5）、HP を 30→12 に軟化
- ミニゲーム: グミ撃ち再調整。弾を大弾化（medium/size5 → large/size6）、弾速を落とす（`GM_V0` 4.5→2.5 / `GM_VMAX` 10.5→5.0、速すぎ修正）
- ミニゲーム: 稲妻 再調整。出現時の角度を横寄りに（zone0/zone1 横速 0.8→2.5＝もっと横に動く）、弾速アップ（`LN_SPEED` 3.2→4.5）＋中弾化＋色を紫(index2)に、最初の発射を2秒遅延（`LN_FIRE_DELAY`=120F）、バースト間の撃つ間隔を+0.25秒（`LN_BURST_GAP` 42→57）
- ミニゲーム: 自機オプションの追尾弾ダメージを 0.5→0.75（通常ショットの0.75）に
- ミニゲーム: 決定音の二重再生を修正（`playSE` の 'decide' のみ70msデバウンス。キー処理 `handleMenuKey` で decide 再生→そのキーが起こすボタン click ハンドラでも decide 再生、で二重に鳴っていた。選択音はデバウンスせず重ね再生維持）
- ミニゲーム: 稲妻の最初の発射遅延を 2秒→0.5秒（`LN_FIRE_DELAY` 120→30F）
- ミニゲーム: 道中パターン「横断」追加（crossing）。小型が左右から各15体（計30）、上部を高さ・出現タイミングをランダムに、まっすぐ平行に高速横断（`CROSS_SPEED`4.0）。出現後0.25秒（`CROSS_FIRE_DELAY`15F）で一度だけ下向き±60°の扇（`diff.wayCount+2`＝5/7/9/11way、速め `CROSS_BULLET_SPEED`3.3 の小弾）を放つ。heavyPool（単独スロット）＋プラクティスに「横断」ボタン追加。道中パターン 10→11種
- ミニゲーム: 起動時の専用URL対応（`#minigame`）。開くと `history.replaceState` で `#minigame` を付与、閉じると除去。`#minigame` で直接アクセス／共有するとミニゲームが自動起動（works モーダルの `#work-` と同方式。`checkGameHash` を load/hashchange で実行）
- ミニゲーム: 稲妻(zCurve)を改修。①L/Rを1パターンに統合（両側から各5体ずつ計10体、`spawnZCurveFormation` 引数なしで両側生成）。プラクティスも「稲妻」1ボタンに。②出現(zone0)と1回目の曲がり(zone1)の角度を緩やかに（横速 1.7→0.8）、2回目の降下(zone2)は従来1.7のまま。③射撃をグミ撃ち似のバーストに変更＝出現(y>0)した瞬間から自機狙い5発バースト×2回（全弾同速 LN_SPEED3.2・グラデーションなし、バーストごとに1発目で方向固定）。`LN_SCHEDULE`/`fireLightningShot` 追加、弾色 index12（黄）。道中パターン 11→10種

## 作品一覧（workData）表示順：新しい順（Works並び）
| ID | タイトル | 年 | タグ | 開発環境 | 動画 | SS | DL |
|----|---------|-----|------|----------|------|----|----|
| fourorders | 4ORDERS | 2026 | Unity, C#, インターンシップ制作 | Unity / VS / Claude Code Pro | - | ✅ 8枚 | - |
| jump-beat | あがれ！ジャンプビート | 2026 | Unreal Engine, C++, 課題制作：個人 | Unreal Engine 5.6 / C++ / Python(BGM合成) | ✅ YouTube | ✅ 3枚 | ✅ GitHub Releases / itch.io |
| pettan-maker | ぺったんメイカー | 2026 | Unity, C#, 課題制作：チーム, 制作中 | Unity / VS | ✅ PV | ✅ 6枚 | - |
| rm-engine | RM Engine | 2026 | C++, DirectX, 個人制作, 制作中 | VS / DX11 / Claude Code Pro | - | ✅ 6枚 | - |
| puramai9 | ±9（プラマイナイン） | 2026 | Unity, C#, 個人制作, 制作中 | Unity/C#(proto)→C++(予定) | - | ✅ 4枚(企画書) | GitHub |
| sd-mcp | Stable Diffusion MCP | 2026 | MCP, Python, Stable Diffusion, 個人制作 | Python / MCP / Stable Diffusion (Forge WebUI) | - | ✅ アイコン | - |
| discord-bot | Discord BOT | 2026 | Discord, 個人制作, 制作中 | （TBD） | - | - | - |
| gamma-plus | GAMMA+ | 2026 | C++, DirectX, リメイク, 個人制作 | VS / DX11 / Claude Code Pro | - | - | - |
| sand-tetris | Sand Tetris | 2026 | C++, 個人制作 | VS / Claude Code Pro | - | ✅ 2枚 | ✅ SandTetris.zip |
| console-shooter | ConsoleSTG | 2026 | C++, 個人制作 | VS / Claude Code Pro | - | ✅ 3枚 | ✅ ConsoleSTG.zip |
| gamma | GAMMA | 2025 | C++, DirectX, 課題制作：チーム | VS / DX11 | ✅ PV | ✅ 1枚 | - |
| blast-ball | ブラストボール | 2025 | C++, DirectX | VS / DX11 | - | - | - |
| blade-slash | ブレードスラッシュ | 2025 | 課題制作：個人, OpenGL | Nintendo Switch / OpenGL | - | - | - |
| circlestriker | CIRCLESTRIKER | 2024 | Unity, C#, 課題制作：個人 | Unity / VS Code | - | ✅ ロゴ | - |
| touhou | 東方春三校 | 2024 | Unity, 課題制作：個人 | Unity | - | ✅ 2枚 | - |

※ GAMMA+ はモーダル動画欄が「準備中…」になる（screenshots / video 未追加）。RM Engine は screenshots[0]=Logo がモーダル動画欄にも自動表示される

## 隠しミニゲーム（東方風シューティング）
- フッターの START ボタンから起動。専用URL `#minigame` でも直接起動・共有可能（開閉で `history.replaceState`、load/hashchange の `checkGameHash` で同期）
- HTML5 Canvas + JavaScript（640x480、4:3、東方原作スタイルのフィールド+HUD）
- 構成: js/game.js, js/game-firebase.js, css/game.css, assets/game/（スプライト素材）
- Firebase Firestore によるオンラインランキング（localStorage ミラー＋フォールバック付き）
  - 送信: Firebase成否に関わらず常にlocalStorageにもミラー保存
  - 取得: `where('difficulty','==',x)` のみでFirestoreから取得し、score降順ソート・件数制限はクライアント側で実施（複合インデックス不要）。結果にlocal側の直近送信分を name+score キーで重複除去マージ
  - Firebase読込/書込失敗は `console.error('[Ranking] ...')` で可視化
  - セキュリティ: `firestore.rules` でスキーマ・型・値域（name 1-12文字 / score 0-99999999 int / difficulty ∈ {easy,normal,hard,lunatic} / date == request.time）を縛り、update/delete は全面禁止。クライアント側でも `submitScore` で同じ値域に丸める二重防御。Firebase App Check (reCAPTCHA v3) を index.html に組み込み済み（`APP_CHECK_SITE_KEY` が空の間は無効、Site Key を入れると自動有効化）
  - Firebase Web SDK の apiKey は Firebase の設計上「公開前提」（プロジェクト識別子であって認可キーではない）。隠すのではなく Security Rules + App Check で防御する方針
- 4難易度（Easy/Normal/Hard/Lunatic）。ボスHPは固定600（難易度非依存）。Normalを基準(=1.0)に東方準拠で再設計した `DIFF`：弾幕密度（bullets: 0.55/1.0/1.45/1.95）、発射間隔倍率（fireRateMul: 1.5/1.0/0.74/0.6 ＝ 小さいほど速射。発射間隔 = 基準F × fireRateMul）、弾速（speed: 0.82/1.0/1.18/1.35）、自機狙い弾数（aimedCount: 1/3/5/7）、連射弾数（wayCount: 3/5/7/9）。発射間隔は従来 `基準F / bullets` だったが、密度と発射頻度を分離するため `基準F × fireRateMul` に変更（Normalは数値上現状維持）
- 難易度配色: Easy=緑 #44ff44 / Normal=青 #44aaff / Hard=赤 #ff4444 / Lunatic=紫 #c466ff。難易度選択ボタン・ランキングタブ・HUDのSTAGE表示すべてで共通（JS側 `DIFF_COLORS` も同値）
- ランキング画面レイアウト: 難易度タブを左に縦並び（`.ranking-body` flex 内、tabs幅84px）、右にスコアリストを表示。Back/Retry/Title などのボタンは `.ranking-body` の下に `text-align: right` で右下配置
- ランキング表示件数: クリア後（`rankingFrom === 'gameover'`）は上位3名＋「その時の結果」（`lastResult` を保持、上位3外なら末尾に別行 `.rank-own-extra` で実順位付き追加、上位3内なら該当行を `.rank-own` でハイライト）。タイトルメニューからは上位10名。`loadRanking` が `rankingFrom`/`lastResult` を見て件数と自スコア表示を切替
- スマホ対応スクロール: `.game-canvas-wrap` の `overflow:hidden` で低い画面だと overlay 内がクリップされるため、`#game-ranking-screen` に `max-height:100% + overflow-y:auto`、`.practice-list` は従来どおり内部スクロール（両方 `-webkit-overflow-scrolling: touch`）
- モバイル対応（スライドパッド + BOMB/SLOWボタン、自動発射、キャンバス直下・詳細情報の上に配置）。表示条件は `@media (hover: none) and (pointer: coarse)` のタッチ端末のみ（PCで窓を狭めても出ない）
- HUD英語表記: HI SCORE, SCORE, PLAYER, BOMB, POWER, GRAZE, STAGE
- ゲーム情報レイアウト（2カラム grid）:
  - 左: 操作方法 / 制作年 / 開発環境 / 使用素材
  - 右: スクリーンショット（4:3 枠、現状は「準備中…」プレースホルダ）/ 概要
- `.game-body` の padding-top を 56px に拡大し、ウィンドウ幅が細い時に右上の閉じる×ボタンが canvas（HUD領域）と重ならないように調整済み（モバイル時も padding-top: 56px を維持）

### 自機
- 低速移動時の集中ショット、アイテム引き寄せ（本家準拠挙動）
- 自機両側にオプション（陰陽玉風オーブ）。永夜抄のホーミングアミュレット参照の追尾弾を発射（`fireOptionAmulets`→`pBullets` に `homing:true`、`updatePBullets` で最近接の敵/ボスへ旋回角 `HOMING_TURN`=0.13rad/F 制限で緩やかに追尾、速度 `HOMING_SPEED`=7.5、寿命 `HOMING_LIFE`=100F、発射間隔 `OPTION_INTERVAL`=10F）。追尾弾は半透明（drawPBullets で globalAlpha=0.5）で描画、ダメージは通常ショットの1/4（`dmg:0.25`、衝突は `e.hp -= (b.dmg||1)`）→ 弱すぎたため 1/2（`dmg:0.5`）→ 最終的に 0.75（`dmg:0.75`）。オプションは Power Lv3以上で2対(4基)・未満で1対(2基)。配置は `getOptionOffsets`：通常時は両側展開、低速時は前方に台形配置（前に2＝狭め前方/斜め後ろに2＝広め）。本ショット（`firePlayerShot`）は従来どおり別途発射。オプションの見た目は陰陽玉シート `assets/game/option_orb.png`（240x840, 7行×大小のユーザー素材）の最下段＝白黒(大) を `OPTION_ORB_SRC`(sx22,sy742,75x75) で切り出し16pxで描画、未ロード時は簡易オーブにフォールバック
- 当たり判定はPLAYER_HITBOX=2（中央の赤い丸のみ）
- 残機: 初期3 (`MAX_LIVES`)、上限8 (`LIFE_CAP`)。0で被弾→コンティニュー選択 or ゲームオーバー
- ボム: 初期2、被弾時に初期値(2)にリセット（多く持ってても失う、0でも2に戻る）
- 1UP は本ボス撃破で必ず1個ドロップ（取得で残機+1, 上限8）。フルパワーはコンティニュー時のみ出現（取得でPower=MAX_POWER）

### コンティニュー
- 1ゲーム中1回だけ、ゲームオーバー時に「コンティニューしますか？」を表示（state=`CONTINUE_PROMPT`、Z=はい / X=いいえ）
- 「はい」: `usedContinue=true`、`lives=MAX_LIVES (3)`、`bombs=MAX_BOMBS (2)`、死亡位置に**フルパワー×5** を `spawnDeathPowerItems` で発生して再開。Power はそのまま（フルパワー取得で MAX_POWER）
- 「いいえ」: 通常のゲームオーバー画面へ
- コンティニュー使用時はランキング登録不可。ゲームオーバー画面に「※ コンティニュー使用のためランキング登録不可」を表示し、名前入力欄／送信ボタン／送信せず戻るを全て非表示にして、代わりに「リトライ」「タイトルへ」のみ表示（Z=リトライ, X=タイトル）
- `usedContinue` は `resetGame()` でリセット

### ボム（夢想封印）
- 6個の虹色オーブを発射、画面に**4秒間（240F）**滞在し続ける
- 3フェーズ: wrap（30F=0.5秒、自機を纏うように追尾しつつ周回）→ spread（20F、放射状に広がる）→ homing（残り、追尾）
- 見た目は `assets/game/bomb_orb.png`（プレイヤーシート下部の虹色グロー、100x100）を使用。サイズは半径×3.2 で描画（旧 procedural と同等の大きさ）。常に**反時計回り**で回転（描画用 `spin` を毎フレーム減算 → `ctx.rotate`）。スプライト未ロード時は radial gradient 2層のフォールバック
- ホーミング: 攻撃対象（敵/ボス）優先、いない場合は敵弾を追尾
- **各オーブは敵1体に対し最大1回しかダメージ判定を持たない**（`hitRefs` で重複防止）。ヒット後はその場で減速し次ターゲットを探す
- 雑魚ダメージ: 8/接触、ボスダメージ: 18/接触（6オーブが全員ヒットすれば累計48 / 108、難易度非依存。中型HP30=4オーブ、大型HP100=ボム単発不可）
- **発動した瞬間に画面上の敵弾を全消去**（東方の緊急回避ボム準拠。`launchBombOrbs` 冒頭で `eBullets` を全 `spawnDeleteEffect`＋score加算してクリア）。その後の新規弾は虹色オーブが追撃で掃討
- 発動後に新たに撃たれた敵弾の消去は、ボム弾と直接接触したときのみ（爆発による範囲消去は廃止）
- 画面端で軽くバウンドして留まる
- ボム中プレイヤー無敵（240F、bomb残時間と同じ）
- 発動時にアイテム全回収

### 敵・弾幕
- 弾幕パターン: down, way3, way5, circle, aimed, diagonal, random, spread, cross, fan, split, turretDual
- cross=十字4方向+自機狙い(aimedCount発)、fan=下向き広角扇(wayCount+2発)、split=左右平行ストリーム+真下
- 難易度別の弾数スケーリング（`DIFF.aimedCount` / `DIFF.wayCount`）:
  - 自機狙い (aimed, cross のaimed部分, spawnerRing のaimed部分, ボス phase0/phase3): Easy=1 / Normal=3 / Hard=5 / Lunatic=7
  - 連射系 (down, way3): Easy=3 / Normal=5 / Hard=7 / Lunatic=9
  - way5, fan, ボス phase3 の way部分: wayCount+2 (Easy=5 / Normal=7 / Hard=9 / Lunatic=11)
  - turretDual の自機狙い扇: aimedCount+2 (Easy=3 / Normal=5 / Hard=7 / Lunatic=9)
  - Easy で aimed=1 のとき単発、それ以外は扇形で発射（弾数増加に応じて spread を広げる）
- diagonal / random / split / spread / circle は従来通り（パターン構造維持 or `diff.bullets` 倍率依存）
- 中型は中弾、大型は大弾を放つ（bulletType=medium/large、サイズ自動切替）
- 小型HP=2.5、中型HP=15、大型HP=50、dualTurret大型HP=75、スポナーHP=40、ボスHP=600固定（中型・大型のHPバー非表示）。プレイヤー通常ショット=1ダメージ/発、追尾弾=0.5、ボム=雑魚8/ボス18（1接触）
- 敵弾の当たり判定は本家準拠の `bulletHitRadius(b)`：丸弾(small/medium/large) `b.size*0.7`、星弾 `b.size*0.55`（中央コアのみ＝先端は判定なし）、氷弾 `b.size*0.55`、楔弾 `b.size*0.42`（中央の丸い芯のみ＝外側の ( 部分は判定なし）、札弾 `b.size*0.45`（グラフィックより気持ち小さめ）。敵接触は `e.size*0.5`、ボス接触は `boss.size*0.55`
- 星弾は常時ゆっくり回転（frame*0.04 + 個別spin）、見た目サイズは b.size*3（大型化）、ボスPhase1の全方位回転星弾も同仕様
- 弾スプライトは新素材（東方風弾幕素材 Ver.3）を使用。色 index 0 始まり：
  - 16x16 系（`bullet_small/wedge/ice/seal/small_star`）: 256x16, 16色（0=灰, 1=赤橙, 2=赤, 3=桃, 4=紫, 5=青紫, 6=青, 7=水, 8=淡水, 9=緑, 10=淡緑, 11=黄緑, 12=黄, 13=黃橙, 14=橙, 15=灰）
  - 32x32 系（`bullet_star/large/medium`）: 256x32, 8色（0=灰, 1=赤, 2=紫, 3=青, 4=水, 5=緑, 6=黃, 7=白）
  - `BOSS_ACCENT_COL` = { star: 1, wedge: 4, ice: 8, seal: 12 }
- 切り抜き済みだが未実装の弾種（`assets/game/` に配置、使用時に `loadSprite` + `drawEBullets` 分岐を追加）：
  | ファイル | 元シート行 | サイズ | 色/フレーム数 | 用途メモ |
  |----------|-----------|--------|--------------|----------|
  | `bullet_laser.png` | ①row 0 | 256x16 | 16色 | レーザー本体。先端と末尾を `bullet_small.png` (小弾2 同色) で塞いで尖らせる |
  | `bullet_small1.png` | ①row 2 | 256x16 | 16色 | 小弾1（小弾2より太め） |
  | `bullet_rice_white.png` | ①row 4 | 256x16 | 16色 | 米弾（白縁） |
  | `bullet_kunai.png` | ①row 5 | 256x16 | 16色 | クナイ弾。進行方向回転推奨 |
  | `bullet_shot.png` | ①row 8 | 256x16 | 16色 | ショット弾 |
  | `bullet_rice_black.png` | ①row 9 | 256x16 | 16色 | 米弾（黒縁） |
  | `bullet_small3.png` | ①row 11 | 256x16 | 16色 | 小弾3 |
  | `bullet_mini_mix.png` | ①row 12 | 256x16 | 混在 | 胞子弾／ミニ弾／銭弾（同行内に種類混在、8x8系） |
  | `bullet_medium1.png` | ①rows 13-14 | 256x32 | 8色 | 中弾1（②row 5 と同等） |
  | `bullet_butterfly.png` | ②row 2 | 256x32 | 8色 | 蝶弾 |
  | `bullet_knife.png` | ②row 3 | 256x32 | 8色 | ナイフ弾 |
  | `bullet_rice_large.png` | ②row 4 | 256x32 | 8色 | 大米弾（白） |
  | `bullet_huge.png` | ②rows 6-7 | 256x64 | 4色 | 特大弾（64x64セル）。爆発系の大技などに |
  | `bullet_heart.png` | ③row 0 | 256x32 | 8色 | ハート弾 |
  | `bullet_arrow.png` | ③row 1 | 256x32 | 8色 | 矢弾 |
  | `bullet_fire_red_pink.png` | ③row 4 | 256x32 | 4F赤+4Fピンク | 炎弾アニメ。仮 6F/コマ で使用予定 |
  | `bullet_fire_purple_yellow.png` | ③row 5 | 256x32 | 4F紫+4F黃 | 炎弾アニメ |
  - 未使用: ①row 15（使わない弾）、③ items行の col 4(黒星)/6(S星)、③row 4(UFO)、③rows 6-7(ダイヤ/ぎざぎざ)
- その他切り抜き予備: `nc402378_霊夢の陰陽玉2.png`（自機オプション用、240x840）、`nc10263_警告音.wav`（警告音）も `シューティング素材/` 内に保管。実装時に移動
- 氷弾・楔弾・札弾は進行方向に回転（`Math.atan2(vy, vx) + π/2`）。氷弾はランダム16色で発射
- プレイヤー弾はプレイヤースプライト（中段一番左の小さな札型）を `bullet_player_main.png` として切り出して使用
- アイテムスプライトは `assets/game/items.png` (256x16, 16x16セル) を使用。`ITEM_SPRITE_COL`: powerS=0(P), scoreS=1(点), power=2(大P), score=3(大点), life=5(1UP), fullpower=7(F)。col 4(黒星) / 6(S星) / 右の▲・UFOは未使用
- ボス級撃破時は `life` を必ず1個ドロップ（+ ボム1個、score×5、scoreS×10、power×3）
- スプライト素材: 弾（小・中・大・星・楔・氷・札）、ボス魔法陣、弾消去エフェクト、ボスHPバー

### 敵出現パターン（Wave Script）
- ウェーブ生成（`buildWaveScript`）は「振り付け」型に改良：同時出現は最大2かつ両方とも軽量パターンのときのみ。重編成（mediumEscort/largeTank/topAimedHeavy）と砲台（dualTurret）は必ず単独スロットで、連続させず直後に長めの間隔を取る。使えるパターンと出現確率は stage（ループ回数）と難易度で重み付け。ループ毎の難易度上昇（stage）は上限5でクランプ（無限上昇による破綻を防止）
- 1面（stage 0）から mediumEscort / largeTank も基本プールに含まれ、中型・大型が登場
- formation: 横断隊列（7-11体、`spawnDriftFormation`）
- topAimed=滝: 上部に降下→停止位置(targetY)はウェーブ共通で横一列に揃う→規定数だけ射撃→撃ち終わったら `descendDelay`(165F≒2.75秒)待機後に無射撃でまっすぐ降りて退場。弾は小弾（素材①の丸弾, bulletType:'small', size2.25）。均等配置・真下に各20発連射。敵数だけ難易度で増加（Easy=7 / Normal=8 / Hard=9 / Lunatic=10、`executeWaveEvent` の topAimed で `7 + diffW`）。弾数・弾速・間隔は難易度非依存。弾速グラデーション＝発射順に弾速を `WF_V0`(3.0, 最初/最遅) → `WF_VMAX`(7.0, 最後/最速) へ線形に上げる（各弾は等速）。後発の速い弾が先発の遅い弾を追い越し、プレイフィールド中央〜やや下(y≈260)あたりで最後の弾が最初の弾を追い越す。発射間隔 `WF_INTERVAL`(2) 固定（間隔は重視せず追い越し位置優先）。色はウェーブごとに1色だけ抽選し全弾同色（`spawnTopAimedWave` で `snipeColor=Math.random*16` を決め `fireSnipeShot` が使用）
- topAimedHeavy=グミ撃ち: 中型9体固定（難易度非依存、HP12）。左右どちらか(`fromLeft`)から順に上から出現して発射タイミングをずらし（`GUMMI_STAGGER`=4＝ぱっぱと素早く出る）、退場(降下)は全員同じ `descendAtAge` で一斉。自機狙い**7発バースト×3回**（計21発）。各バーストは1発目(shot===0)で自機方向を捕捉し以降プレイヤーが動いても同じ向きで撃つ（`burstAim[burst]`）。弾は**大弾**（bulletType:'large', size6, 色 index1=赤）。バースト内は弾速が遅→速グラデーション（`GM_V0`2.5→`GM_VMAX`5.0、滝とは独立した固定値）。**6発目(index5)が撃たれた時に次バーストが始まる**（`GUMMI_NEXT_BURST_AT`=5×`GUMMI_SHOT_INT`、バースト同士が1発ぶん重なる）。発射スケジュールは `GUMMI_SCHEDULE`（21エントリ t順ソート、最大t=80）を `burstTimer`/`schedIdx` で消化
- mediumEscort=護衛編隊: 中型1+小型5の護衛編成
- largeTank=重戦車隊: 大型1+小型3
- dualTurret=双砲台: 画面上部左右に大型2体固定、自機狙い全方位(中弾)+回転全方位(大弾、左右逆回転)
- crossing=横断: 小型が左右から各15体（計30）、上部を高さ(y30〜140)・出現タイミング(0〜0.75秒)をランダムに、まっすぐ平行に高速横断（`CROSS_SPEED`4.0）。出現後 `CROSS_FIRE_DELAY`(15F≒0.25秒)で一度だけ下向き±60°の扇（`diff.wayCount+2`＝5/7/9/11way、速め `CROSS_BULLET_SPEED`3.3 の小弾・紫index2）を放つ。`spawnCrossingFormation`/`fireCrossingFan`、heavyPool（単独スロット）
- invertedUL/UR=弧月L/R: 片側の下から∩を描いて反対側へ抜ける（6-7体、小弾、L=左→右 / R=右→左）
- sCurveL/R=蛇行L/R: 片側の上から正弦波S字で降下（7-9体、自機狙い、L=左から / R=右から）
- zCurve=稲妻: 左右両方の上からジグザグZ字で降下（L/R統合、各5体ずつ計10体）。出現(zone0)と1回目の曲がり(zone1)は横に大きく動く（横速 2.5）、2回目の降下(zone2)は従来（横速 1.7）。射撃は出現(y>0)後 `LN_FIRE_DELAY`(30F≒0.5秒)待ってから、自機狙い**5発バースト×2回**（中弾 size5・全弾同速 `LN_SPEED`4.5、グラデーションなし）。各バーストは1発目で自機方向を固定（`burstAim`、グミ撃ち似）。スケジュール `LN_SCHEDULE`（burst1=0,6,12,18,24 / burst2=57,63,69,75,81、`LN_BURST_GAP`=57＝バースト間の撃つ間隔）を `lnTimer`/`lnSchedIdx` で消化。弾色 index2（紫）。`fireLightningShot` 使用
- 被弾時Powerばらまき: fan(60F、約120°斜めに発射 spd=3〜4) → rise(60F、vx=0/vy=-1.5で垂直浮上) → fall(重力 vy+=0.1, 終端3) の3段階。`spawnDeathPowerItems` が `deathPhase` を付けて `updateItems` 側で分岐
- 敵撃破アイテムは真上に飛んでから通常の自由落下
- 回収エリア（画面上部）のアイテム引き寄せ速度=12
- Powerアイテム出率: 小型 powerS 45%（＋10%で powerS+scoreS 両方＝powerS入り計55%）、中型 powerS×2 必ず＋power 50%、大型 power×2 + powerS×4 を必ずドロップ

### ボス
- Wave終了後に出現。道中拡大済み（eventCount 14-22、間隔360F、padding 300F）
- ボス種類4種（出現毎にランダム選択）: 星弾（赤）/楔弾（紫）/氷弾（水色）/札弾（金）。本体色・弾スプライトに加え、**弾幕の撃ち方そのものが種別で異なる**（`fireBossBullets` が `boss.bulletKind` で `fireBossStar/Wedge/Ice/Seal` に分岐。共通ヘルパー `bossAimedFan`/`bossRing`）。移動モード(sine/center/dash/figure8)とスペルカードは全種共通
- 星弾ボスの弾は `pushBossBullet` 内で vx/vy を 0.8倍して少し減速
- 氷弾ボスの弾は 9色からランダム選択され虹色弾幕に
- HPバー: `boss_hpbar.png` をクリップして残HP分だけ表示。12時からCW方向に視覚的に削れる。欠け部分も薄く表示。HP残量で色変化: 赤→橙→黄
- HPバー着色はオフスクリーン canvas 上で `source-atop` を適用してから本体 ctx に描画（clip 領域内の他描画へ漏れるのを防止）
- 魔法陣: 射撃中のみボス背面に拡大表示（通常4.8倍、大技5.8倍）。大技中は逆回転の二重魔法陣
- 通常4フェーズ（360Fで循環。移動は phase で sine/center/dash/figure8）。各フェーズの弾幕は種別ごとに性格が異なる:
  - 星弾: 多腕スパイラル / 全方位2層逆回転 / 自機狙い扇＋螺旋オーブ / 大型全方位リングのパルス
  - 楔弾: 細く速い自機狙いストリーム / 左右交互の横ウォール / 回転十字＋自機狙い / 超高速自機狙いバースト
  - 氷弾: 6方向×2層の雪結晶 / 吹雪ランダム散布 / 密な全方位リング / 自機狙い＋左右対称扇
  - 札弾: 隙間付きの落下ウォール / 回転リング＋自機狙い / 揺れる縦格子 / 自機狙い扇＋逆回転リング
- 大技（スペルカード）2種: HP70%で大技1（中央固定、逆回転2層リング＋自機狙いバースト aimedCount+2発）、HP35%で大技2（ワープ移動＋放射爆発＋回転リング＋自機狙い aimedCount発）。発動時は画面の敵弾を一掃＋光波紋エフェクト、約9秒持続。**スペル発動中はボスへの被ダメージを×0.5に軽減**（撃ち切り即終了を防ぎ、高パワーでもスペル弾幕が見られるように。通常ショット・ボム両方に適用）
- スポナー召喚: 定期的（15-18秒間隔）にボスが2体のスポナーを召喚。白い大弾＋小さい魔法陣で表示、**破壊可能**（HP40、HPバー非表示）。寿命約12秒で自然消滅。ボスと同じ弾種でリング弾幕＋自機狙い(aimedCount発)を発射。破壊・寿命消滅いずれの場合もアイテム・スコアを落とさず消えるだけ。ボス撃破で自動除去
- スポナーの白い大弾は `bullet_large.png` の col=7 (32x32, 白) を切り抜き正方形で描画し、魔法陣と視覚中心が一致するよう調整
- sine/hover敵はフィールド内にクランプ（画面端の出入り防止）

### ポーズ
- ゲーム中（本編／プラクティス問わず）に `Escape` でポーズ画面を表示
- ボタン: 「ゲームに戻る」「リスタート」「(プラクティス時のみ)パターン選択へ戻る」「タイトルに戻る」
- ポーズ中は `cancelAnimationFrame` でゲームループを停止（弾・敵が完全停止）。`keys`/`mobileKeys` は復帰時の暴走防止のためクリア
- リスタート: 本編は `startGame()`、プラクティスは `startPractice(practicePatternKey)` を呼び直す
- タイトルへ戻った場合 `gameOver` を経由しないため、現在のスコアはランキングに登録されない（`startGame`/`resetGame` で score=0 にリセットされる）

### プラクティスモード
- タイトル → 「プラクティス」ボタンから入る
- 上部に難易度切替（Easy/Normal/Hard/Lunatic、デフォルトは現在の `diffKey` か Normal）
- 道中パターン11種（プラクティスは隊列名で表示。`executeWaveEvent` のキー: topAimed=滝/topAimedHeavy=グミ撃ち/mediumEscort=護衛編隊/largeTank=重戦車隊/dualTurret=双砲台/invertedUL=弧月L/invertedUR=弧月R/sCurveL=蛇行L/sCurveR=蛇行R/zCurve=稲妻（L/R統合）/crossing=横断）
- ボス4種（A=星弾/B=楔弾/C=氷弾/D=札弾）× 6攻撃（攻撃1〜4=phase0〜3、大技1〜2=spell0〜1）
- 仕様: ライフ1・ボム0、被弾即終了、敵ドロップ無し、スポナー召喚無効、ボススペル/フェーズは固定（HPでの自動遷移なし、スペルは時間で自動ループ）
- 初期Power: 道中=MIN_POWER（Lv1）／ボス=MAX_POWER（Lv4）
- 終了条件: 道中=敵が全消滅（撃破 or 画面外退場） / ボス=HP0で撃破 / 共通=1ミスで失敗
- 結果画面: CLEAR（緑）/ MISS（赤）＋ 「リトライ」「パターン選択へ」「タイトルへ」
- 命名は仮（パターン名や本ボス名は今後決定）

### 音声（SE）
- assets/game/se_decide.mp3（決定音）、se_select.mp3（選択音）を使用
- `playSE` は `cloneNode()` で都度新しいインスタンスを再生 → 同じSEが連続/重複しても前の音が途切れず重なって鳴る
- 選択SE: 矢印キー移動、マウスホバー（直前と同じ項目では鳴らさない）、ランキングタブホバー
- 決定SE: Z/Enter/Escape、クリック全般（タイトルメニュー/難易度/ランキングタブ/リトライ/戻る/スコア送信/スキップ）
- キャンセルSE未対応（未用意）

## 未完了・予定
- PV動画追加: RM Engine / GAMMA+ / Sand Tetris / ConsoleSTG / CIRCLESTRIKER / 東方春三校（現状は静止画のみ。ぺったんメイカー・GAMMA は追加済み）
- 配布物追加: ぺったんメイカー / GAMMA+ / RM Engine（Sand Tetris と ConsoleSTG は zip 配布済み）
- GAMMA+ のスクリーンショット追加（紹介文は完了、現状はモーダル動画欄が「準備中…」表示）
- ミニゲーム使用素材クレジット：ゲーム情報・左カラムに復活。現時点で判明分＝自機オプション（陰陽玉）＝ニコニ・コモンズ `nc402378`「霊夢の陰陽玉2」（`assets/game/option_orb.png` 240x840 が一致）、弾幕スプライト＝「東方風弾幕素材 Ver.3」、効果音（`se_decide` / `se_select`）＝出典確認中。判明次第 `index.html` の該当 `<p>`（data-ja/data-en 両方）に追記する
- ミニゲームの敵キャラ動作（途中）：出現パターン・移動挙動・弾幕密度などの調整継続中
- ミニゲームの自機・敵・ボスのキャラ素材（東方寄せ）：スプライト描画パイプラインは実装済み。`assets/game/` に `player.png` / `enemy_small.png` / `enemy_medium.png` / `enemy_large.png` / `boss.png` を配置すれば自動でスプライト表示に切替（未配置の間は図形フォールバック）。版権フリーのSTGドット素材 or 東方キャラ素材を入手して差し替え予定
- Firebase Console 側の手動作業:
  - Firestore Database → ルール画面に `firestore.rules` の内容を貼り付けて公開
  - App Check 設定（reCAPTCHA v3 サイトキー取得 → `index.html` の `APP_CHECK_SITE_KEY` に設定 → Firebase Console で reCAPTCHA シークレット登録 → APIs タブで Cloud Firestore を Monitor → 問題なければ Enforce）
- Works カルーセルを「ピックアップ」固定4作品に変更し、年切替機能を撤去。①`initWorksCarousel` の年グループ化（`order`/`byYear`/`years`/`yi`）を `const featured = ['jump-beat','pettan-maker','rm-engine','sd-mcp']` に置換、`buildYear`→`build`。`setYear`/`buildYearMenu`/`markYearMenu`/`openMenu`/`updateCount` を削除。②HTML の `.wc-yearnav`（`#wc-year-btn`/`#wc-year-menu`/`#wc-year-label`/`#wc-year-count`/`.wc-year-caret`）を削除し `.wc-head > .wc-head-label`（「ピックアップ」/ Pick Up、data-ja/en）に差し替え。③CSS の `.wc-yearnav`〜`.wc-year-opt-n` を削除し `.wc-head`/`.wc-head-label` を追加。見切れピーク・無限ループ・自動スライド・矢印・ドット・ドラッグ・カード→モーダルは従来どおり。下段グリッド（全作品・年見出し・検索/タグ絞り込み）は変更なし。Playwright 確認済み（カード12=4×3連／ドット4／年UI無し／グリッド14件・年見出し3つ・コンソールエラー無し）
- モーダルに「権利表記・注記」欄を追加（`workData[id].notice = {ja,en}` がある作品のみ、説明文の下に `.work-detail-notice` として表示。左に赤ライン・薄背景の枠つき小文字、`white-space: pre-line`。notice 無しの作品は `display:none`）。東方春三校に二次創作表記を設定＝①『東方Project』（原作：上海アリス幻樂団／ZUN氏）の二次創作である旨 ②上海アリス幻樂団および原作関係者が制作・監修したものではない非公式作品である旨 ③学内課題の非営利・個人制作で一般配布・販売はしていない旨 ④素材はニコニ・コモンズ等で配布されているフリーの二次創作素材を各配布元の利用条件の範囲で使用（本人確認済み）、原作のゲームデータそのものは不使用 ⑤『東方Project』の権利は上海アリス幻樂団に帰属。あわせて desc 冒頭（workData・一覧カード data-ja/data-en・表示テキスト）を「『東方Project』の二次創作として制作した、非営利・個人制作のシューティング」に書き換え、desc の「フリー素材を集めて」→「ニコニ・コモンズなどで配布されているフリーの二次創作素材を利用条件の範囲で集め」に修正。※公式ガイドライン <https://touhou-project.news/guideline/> は当環境の egress proxy でブロックされ直接参照できなかったため、文面は検索で得られた要点（二次創作である旨の明示／権利は上海アリス幻樂団に帰属／個人・非営利の範囲／企業の営利利用は個別連絡）に基づく。原文の確認は本人が行う
- Works から4作品を一時非表示（コメントアウト）: ブラストボール / ブレードスラッシュ / GAMMA+ / Discord BOT。`index.html` の該当 `.work-card` と `js/main.js` の `workData` エントリの両方をコメントで囲む。HTML コメントは入れ子にできないため、内側の `<!-- 2025: ブラストボール -->` 等は `[2025: ブラストボール]` のプレーンテキストに置換してある（再表示時は戻す）。年見出し `.year-head`（2024）はコメント範囲の外に出してあるので年見出しは3つとも生きている。再表示はコメントを外すだけ。結果: グリッド10件（jump-beat / pettan-maker / rm-engine / puramai9 / sd-mcp / sand-tetris / console-shooter / gamma / circlestriker / touhou）、タグチップからも自動的に消える
- ぺったんメイカー: PV を YouTube に差し替え（`video: { type:'youtube', src:'https://www.youtube.com/embed/9PdWgWWiGE8' }`）。旧 `videos/PettanMaker_PV.mp4`（ローカル動画）は削除。新タイトル画面 `images/PettanMaker_Title2.webp`（元1920×1080・約340KB → 1280px幅・約104KB に縮小）を追加し `screenshots[0]` に配置＝モーダルのメイン画像・一覧サムネ・カルーセルのサムネすべてがこの画像になる。旧 `PettanMaker_Title.webp` は2枚目として残置
- Hero（名前の部分）の背景を、全作品のサムネを4段に並べて左へ流し続けるコラージュに変更。①タイル素材＝`images/hero/` に 480×270(16:9) の軽量 webp を29枚生成（元画像から `convert <src> -resize 480x270^ -gravity center -extent 480x270 -background '#12121a' -alpha remove -quality 76` で作成、合計約436KB）。`RMEngine_Logo.png` は中身がほぼ真っ白（白ロゴ on 白）でヒーローが白飛びするため除外。作品画像を増やしたら同じ手順でタイルを作り `js/main.js` の `initHeroCollage` の配列に追加する。②HTML＝`#hero` 先頭に `.hero-collage > .hc-rows#hc-rows`。③JS＝`initHeroCollage` が Works 順のタイル配列を4段へラウンドロビンで配り、各段は同じ並びを2周ぶん置いて CSS アニメ `hc-scroll`（`translateX(0 → -50%)`）で無限ループ。タイル間は `gap` ではなく `margin-right`（gap だと1周ぶんの幅が余白0.5個ぶんズレて継ぎ目が出る）。速度を段で揃えるため尺は枚数×9秒、`--hc-delay` を段ごとに -11秒ずつずらして位相を散らす。④CSS＝`.hc-rows` は `grid-template-rows: repeat(4,1fr)` で高さ4等分、タイルは `height:100% + aspect-ratio:16/9`。画像は `opacity .62 / brightness .9` に落とし、`.hero-collage::after` の二重グラデ暗幕（左ほど濃い＋上下端）で名前の可読性を確保。⑤ナビの背景モーションOFFで止まる（`html.bg-motion-off .hc-track { animation-play-state: paused }`、`main.js` の bgToggle で html にクラス付与）。`prefers-reduced-motion: reduce` では animation 自体を無効化
- 併せて 768px 以下の `#hero` の `padding-left: 0` を左右 24px に修正（`justify-content: flex-start !important` が効いているため 0 だと名前が画面左端にくっついていた）
- Works カルーセルの見た目を「ピックアップ演出」から「連結した横スライド」に変更。①`.wc-track` の `gap: 20px → 0`、`.wc-media` の `border` / `border-radius` を撤去して画像が隣とぴったり繋がる1本の帯に。②中央だけ明るく拡大する演出を廃止＝`.wc-card` の `opacity .32 / scale .9` と `.wc-card.active` の明転・赤枠・影のルールを削除（全カード均一）。`active` クラス自体は JS 側に残っているが見た目には作用しない。③高さを縮小＝`--wc-w` を 56%→42%（1024px: 68%→52% / 600px: 84%→72%）。16:9 なので幅を詰めるとそのまま高さが下がる（1440px幅でカード 806×454 → 605×340）。④下の一覧に寄せる＝`.works-carousel` の `margin-bottom` 52→28px、`.wc-dots` の `margin-top` 24→16px。⑤タイトルは `padding: 0 14px` と `text-overflow: ellipsis` を付与（gap 0 で隣と干渉するため）、`font-size` 1.15→1.05rem。作品ごとに1枚ずつ止まる挙動（矢印・ドット・5秒自動送り・ドラッグ／スワイプ・カード→モーダル・無限ループ）は従来どおり
- RM Engine: 作り直しの経緯を紹介文に追記。「当初は TestEngine という名前で開発していたが、設計を大幅に見直し、一から作り直したのが現行版の RM Engine」を desc 冒頭（workData 日英）と一覧カード（data-ja / data-en / 表示テキスト）に追加。リポジトリは `https://github.com/ir-cola/RMEngine`（**2026-11 に public 化済み。匿名で README 付きで開けること・242コミットあることを確認**）。`workData['rm-engine'].repo` に設定済みで、モーダルに GitHub ボタンが出る。※ desc の技術的な記述（ECS／ImGui→独自GUI／タブ構成のエディタ／自作物理／周辺ツールのプラグイン化）は TestEngine 時代に書いたもの。作り直しで変わった箇所は本人に確認して差し替える。スクリーンショット6枚（Logo/Icon/Launcher/SceneView/UIView/GameView）も旧版のものなので、新しい画像が届き次第差し替える（Hero コラージュの `images/hero/RMEngine_*.webp` も同時に作り直すこと）
- RM Engine: ランチャー画面を新版に差し替え。`images/RMEngine_Launcher.png`（旧版・46KB）を削除し、新しい `images/RMEngine_Hub.webp`（1917×1018・約24KB）を `screenshots` の同じ位置（3枚目）に設定。Hero コラージュ用タイルも `images/hero/RMEngine_Launcher.webp` → `images/hero/RMEngine_Hub.webp` に作り直し、`initHeroCollage` の配列も `'RMEngine_Launcher'` → `'RMEngine_Hub'` に更新。あわせて desc（日英）に「起動すると専用ランチャー『RM Engine Hub』が立ち上がり、プロジェクトの新規作成・検索・一覧管理に加えて、プラグインやアップデート情報、各種オプションもここから扱える」の段落を追加（スクリーンショットから確認できる範囲のみ記載）。残りの画像（Logo / Icon / SceneView / UIView / GameView）は旧版のままで差し替え待ち
- オープニング演出を追加（`js/intro.js` ＋ `index.html` 冒頭のインライン判定 ＋ `css/style.css` 末尾の `.intro-*`）。流れ＝①アイコン(`IR_favicon.png`)が中央に拡大フェードイン ②ナビのロゴ位置へ飛んで縮む（着地座標は `.nav-logo-icon` の `getBoundingClientRect()` 実測なのでブレークポイントに追従） ③中央からひびが走る ④画面が砕けて破片が飛び Hero が現れる ⑤ナビのリンクが左から順に上から落ちる／名前が右から左へ寄りながらフェードイン／Works ボタンが下から上がる。全体約2.5秒。右上のハンバーガーと EN ボタンは最初から見えている（覆いの `z-index:90` をナビの `100` より下に置いているため）。
  - 破片＝`clip-path: polygon()` で切った `.intro-shard` を56枚（14方向×4リング）。**破片の輪郭とひび割れの線は同じ境界点テーブル `B[i][k]` から作る**（別々に作ると線が割れ目からずれて、ただの放射状の線に見える）。背景と同色だと割れ目が見えないので、面の向きごとに `linear-gradient` の艶を変えて立体に見せている。
  - ひび＝SVG パスを赤いにじみ＋白い芯の2本重ねで描き、`stroke-dashoffset` を 0 へ落として中心から外へ伸ばす。砕ける瞬間に `.intro-flash`（中央からの赤い放射グラデ）を一瞬光らせる。
  - 出すかどうかは `index.html` の `<head>` 内インラインスクリプトが**描画前に**判定し、出す場合だけ `html.intro-pending` を付ける。出さない条件＝同じタブで再訪（`sessionStorage.introPlayed`）／`prefers-reduced-motion: reduce`／`location.hash` あり（`#work-xxx` や `#minigame` の直リンクを邪魔しないため）。同スクリプトに「6秒で `intro-pending` を外す」保険も入れてあり、`intro.js` が読めなくてもページが覆われたままにならない。
  - 初期状態と出現は CSS 側（`html.intro-pending ...` と `html.intro-pending.intro-nav/.intro-hero/.intro-btn`）で持ち、JS はクラスを足すだけ。最後に `intro-pending` を外すと全ルールが無効化され通常状態に戻る。`.hero-btn-wrap` は元の `translateX(-50%)` を保ったまま上下させる。
  - クリック／キー操作で即スキップ。`.intro-root` には地の色も塗ってあり、JS が走る前（破片がまだ無い瞬間）に Hero が見えないようにしている（砕ける瞬間に `background: transparent` へ）。
  - Playwright 確認済み: 初回フレームで Hero が透けない／終了後 `html` のクラスが空・覆いが DOM から消える・`body` のスクロール復帰・Works ボタンが押せる／クリックで即スキップ／`#work-touhou` 付きなら演出なしでモーダルが開く／スマホ幅でも完走／コンソールエラーなし
- Hero 背景を明るく: コラージュのタイル画像を `opacity .62 → .82`／`filter: brightness(.9) saturate(.95) → saturate(1.02)`、`.hero-collage::after` の暗幕を横 0.96/0.9/0.8 → 0.88/0.72/0.52、上下 0.7/0.85 → 0.62/0.8 に薄めた。明るいタイルの上でも名前が読めるよう `.hero-title` / `.hero-sub` に `text-shadow` を追加
- Hero 背景の「PORTFOLIO」文字を削除（`index.html` の `.hero-bg-text` と CSS の `.hero-bg-text` ルール両方）
- About: ①ホームページ制作が高校で学んだ技術であることを明記（「高校時代に学んだHTML/CSSで一から制作しました」）。②「作りたいゲーム」の段落を全面書き換え＝ジャンルはまだ絞らない／3Dアクションに限らず色々なジャンルに挑戦したい／どのジャンルでも手応えのある難易度と遊び込むほど深くなる設計は入れたい／短時間で消費されるカジュアルゲームではなく、一作に力を注いだ密度の高い完成度で勝負できるゲームを作りたい（旧文にあった『Escape from Tarkov』『Dark and Darker』の固有名は削除）。③About テーブルに「代表作」行を追加（志望職種の下・受賞の上）＝RM Engine（自作ゲームエンジン）／4ORDERS（インターンシップ制作）
- Works に 4ORDERS（2026, インターンシップ制作）を枠だけ追加。グリッドの**一番上**（jump-beat の前）に配置。現状わかっているのは「インターンシップで制作したゲーム」だけなので desc はその一文のみ。年・タグ・開発環境・制作期間・担当・画像は本人から受け取り次第追記する。画像が無いためピックアップカルーセル（`featured`）にはまだ入れていない（サムネが「準備中…」になるため）。画像が届いたら `featured` への追加も検討
- 4ORDERS の中身を記入: スマホ向け3Dパズル（1ターン4枚の指示パネルでロボットを動かす、全35ステージ）。期間2週間／チーム2人／担当=ゲーム本編システム全般（ターン進行・パネルUI・ギミック・カメラ・ライフ・ステージ制作エディタ拡張）。タグ Unity / C# / インターンシップ制作、開発環境 Unity / VS / Claude Code Pro。画像はステージ俯瞰サムネ4枚＋アプリアイコン（`images/4ORDERS_Stage1-4.webp` / `4ORDERS_Icon.webp`、元は `school/4ORDERS/4ORDRES/Assets/StageData/StageThumbnails` と `Irokawa/Texture/AppIcon.png`）。Hero コラージュ用タイル `images/hero/4ORDERS_Stage1-4.webp`（透過部分を #181a20 で塗って 480x270 切り出し）も追加し `tiles` 配列の先頭へ。`featured` にはまだ入れていない
- 4ORDERS をピックアップ（`featured`）の先頭に追加（`['fourorders','jump-beat','pettan-maker','rm-engine','sd-mcp']`）。カルーセルは 16:9 の `object-fit: cover` なので、4ORDERS の画像は全部 960x540 の 16:9 に作り直し: 1枚目＝アプリアイコン（`4ORDERS_Icon.webp`、アイコンの青 #3f48cc で左右を延長、本人希望でサムネ）／2〜5枚目＝ステージ俯瞰（透過部分を #181a20 で塗って島の範囲を中心に切り出し）
- 4ORDERS に本人撮影のスクリーンショット3枚を追加（`4ORDERS_Title.webp` タイトル画面 / `4ORDERS_GamePlay.webp` プレイ中 / `4ORDERS_Clear.webp` クリア画面、いずれもスマホ縦長 約535×954）。撮影時に入ったウィンドウの角丸・画面外の帯を切り取ってから webp 化（下端3〜17px／クリア画面は左上1pxも）。並びは アイコン → タイトル → プレイ中 → クリア → ステージ俯瞰4枚
- Works の「Works」ボタン（Hero 下部の `.hero-btn`）は “AI感が強い” ため作り直す予定。**見た目は未決定**なので今回は変更していない。デザインが決まり次第差し替える
- オープニング演出を作り直し（クリック起動・全体をゆっくりに・順番を変更）。新しい流れ＝**「クリックして開く」で待機** → クリック（タップ／キー操作でも可） → 中央からひびが走る(0.8秒) → 画面が砕ける(1.4秒＋リングごとの遅延) → **砕けたあとにロゴが中央に現れ(0.6秒)、左上のナビのロゴ位置へ飛ぶ(0.8秒)** → ナビのリンクが左から順に落ちる(stagger 0.14秒) → 名前(1.0秒) → Works ボタン(0.9秒) → **最後に背景のゲーム画面コラージュがフェードインして流れ出す(1.3秒)**。クリックからの合計は約6.9秒。
  - 旧版との違い: ①ロゴの出番がひび割れの**後**に移動（旧版は先頭） ②ひび・砕けの尺を 0.36秒/0.95秒 → 0.8秒/1.4秒 に延長 ③各要素の出現を重ねずに順番に（ナビ 0.55/0.65秒・名前 0.9/1.0秒・ボタン 0.8/0.9秒） ④`html.intro-pending .hero-collage { opacity: 0 }` ＋ `html.intro-pending:not(.intro-bg) .hc-track { animation-play-state: paused }` で、コラージュは演出が終わるまで出さず動かさない（`.intro-bg` が付いた時点で表示＋再生）
  - クリック待ちの文言は `index.html` 内の `.intro-prompt`（data-ja「クリックして開く」/ data-en「Click to open」、`intro-breathe` でゆっくり明滅、下に赤い短い線）。`.intro-root` に `cursor: pointer`、開始後は `.intro-go` が付いて文言を消しカーソルを戻す
  - 砕けたあとの背景が暗いままなので破片が見えるよう、タイルの艶を `rgba(255,255,255,.15)` ＋赤み `rgba(255,68,68,.075)` まで強めた
  - スキップはクリック開始から 1.2秒（`SKIP_GRACE`）経ってから受け付ける（開始クリックのダブルクリックでいきなり飛ぶのを防ぐ）
  - `index.html` の保険タイマーは「3秒後、`window.__introReady` が立っていなければ覆いを外す」方式に変更。クリック待ちは時間が不定なので、時間で一律に解除すると演出の途中で覆いが消えてしまうため
  - Playwright 確認済み: 待機画面（文言・カーソル・コラージュ opacity 0・トラック paused）／ひび→砕け→ロゴ→ナビ→名前→ボタン→背景の順で進む／完了後は `html` のクラスが空・覆いが DOM から消える・コラージュ opacity 1・トラック running／スキップ動作／スマホ幅でタップでも完走／コンソールエラーなし
- ハンバーガーメニューの変形を刷新（本人提供のラフ画像どおり）。開くと **≡ → 90度回転して ||| → 3本がそれぞれ「へ」の字に折れて内向きのシェブロン3つ** になる。閉じるときは逆順（伸びてから回る）。旧版の「真ん中の線が opacity 0 で消える×」をやめ、**3本とも最後まで残る**（本人の要望）。
  - 作り＝HTML は従来のまま（`.nav-toggle > span` ×3）。各 span を透明にし、`::before`(左半分) / `::after`(右半分) を中央を軸に `rotate(±--ang)` して「折れ」を作る。半分ずつが中央で `--u/2` 重なるので閉じているときは継ぎ目が見えない。`border-radius: 999px` で端が丸くなった（ラフ画像に合わせた変更点）。SVG も要素追加も不要
  - 寸法は `--u`（線の太さ＝基準単位, 2px）で統一。バー幅 `11*u`＝22px / gap `2.5*u`＝5px / padding `3*u`＝6px で**閉じた状態の見た目と座標は従来と完全に同じ**（y=22/29/36・22×2px、レイアウトずれ無し）
  - 調整つまみ: `--r`（中心からシェブロンまでの距離・u倍）=2.4 /『詰め』採用、`--ang`（折れ角）=45deg、`--sc`（開いたときの腕の長さ）=0.78
  - **バーの割り当てに注意**: 90度回転後の画面上の並びは 1本目=右 / 2本目=中央 / 3本目=左。シェブロンの行き先もこの左右を保つように組んである（1本目→右シェブロン・2本目→上・3本目→左）。入れ替えると一番左の線が右端まで画面を横断して不快な動きになる（実際に一度その状態になり、本人指摘で修正）
  - タイミング: 開く＝回転 0.3秒（遅延0）→ 回転しきってから折れ 0.35秒（遅延0.3秒）。閉じる＝折れ戻し 0.35秒（遅延0）→ 回転戻し 0.3秒（遅延0.35秒）。`transition-delay` の付け替えだけで往復の順序を入れ替えている
  - Playwright 確認済み: 閉状態のバー座標が従来と同一（390px / 1440px とも）、クリックで `aria-expanded` とドロップダウンが従来どおり連動、開閉とも完走、コンソールエラー無し
- ハンバーガーの動きを修正（本人指摘2件）。①**右のバーが180度ぐるっと回り込んでいた** → 折れる向きをバーごとに選べるよう `--dir`（1=∧ / -1=∨）を導入。右と上を `--dir: -1`、左を `1` にすると、**左右のバーは回転ゼロのまま折れるだけ**で目的の向きになる（同じ向きに揃えると右だけ 180度回す羽目になるのが原因だった）。最終形は変わらない。②**中央のバーが画面上で回って見える** → 全体の90度回転を打ち消す `rotate(-90deg)` を**前半（`transition-delay: 0s`）に回して相殺**し、中央は水平のまま上へスライドするだけにした。折れ（`::before`/`::after`）は後半に残るので「上に上がってV字に開く」動きになる。副作用として中間フレームが ||| ではなく『左右が縦・中央が横』の形になる（本人の指示優先）。元の ||| に戻したい場合は nth-child(2) の `transition-delay: 0s` を外すだけ
- ハンバーガーに「押し込み」を追加＋変形を途中で止めない形に（本人要望）。①**押している間だけ線の間隔を詰めて中央に寄せる**＝`.nav-toggle:active { gap: calc(0.9 * var(--u)) }`（5px → 1.8px、上下のバーが各 3.2px 内側へ）。離すと戻りながら click が走るので「離すと起動する」感触になる。`gap` には遅延を付けずに独立した `transition`（0.16秒）を当ててあるので、回転の開閉遅延に引っ張られず即反応する。あわせて `-webkit-tap-highlight-color: transparent` でタップ時の青い覆いを消した。②**中間で一度止まるのをやめた**＝旧版は回転 0.3秒 が終わってから折れ 0.35秒 を始めていたので、継ぎ目で動きが完全に止まって見えていた。回転 0.42秒 / 折れ 0.44秒 に伸ばし、折れの開始を **0.18秒**（回転がまだ動いている最中）にして重ねた。合計は約0.62秒で、最初から最後までひと続きに動く。③遅延の持ち方を整理＝ハードコードしていた `transition-delay` の上書きをやめ、`--rot-delay`（ボタンの回転）と `--bar-delay`（バーと折れ。`span` に置くと `::before`/`::after` にも継承される）をカスタムプロパティにして `transition` の中で `var()` 参照する形にした。開閉の順序入れ替えはこの2つの値を差し替えるだけ。中央バーの相殺回転は従来どおり `--bar-delay: 0s` で前半に置いてある。Playwright 確認済み（閉状態の座標が従来と同一＝390px/1440px とも 22×2px の y=22/29/36、押し込みで gap 5px→1.8px かつ上下バーが ±3.2px、離すと `aria-expanded=true`、開く／閉じる両方向で「回転も折れも同時に止まっているフレーム」が無し、往復後に座標が 22/29/36 へ復帰、390px でも押し込み→ドロップダウン表示、コンソールエラー無し）
- ハンバーガーの修正2件（本人指摘）。①**閉じるときに中央の線が縦になっていた** → 中央バーの `rotate(-90deg)` は「ボタンの90度回転を打ち消す」ためのものなので、ボタンの回転と**完全に同じ尺・曲線・遅延**で動かさないと打ち消しきれない時間ができる。旧版は中央バーだけ `--bar-delay`（閉じるとき 0s）側にいたため、ボタンがまだ +90度のまま打ち消しだけが先に戻り、その間だけ画面上で縦に立っていた。`--t-rot`(0.42s) / `--e-rot`(cubic-bezier(0.4,0,0.2,1)) を変数化してボタンと共有し、中央バーに `transition: transform var(--t-rot) var(--e-rot) var(--rot-delay)` を単独で与えて解決。`--bar-delay: 0s` の上書きは撤去したので、中央バーの折れ（`::before`/`::after`）も他の2本と同じ後半（0.18秒）に揃った。②**シェブロン同士が重なっていた** → 左右の距離だけを広げる `--rx`(3.6) を追加（上のシェブロンは従来どおり `--r`=2.4）。左右のバーは回転ゼロで横にずれるだけなので、`--rx` を上げるとそのまま画面上で左右に広がる。Playwright 確認済み（開く／閉じる両方向の全フレームで中央バーの画面上の角度が 0度ちょうど＝ずれ無し、開いた状態の点灯ピクセルの連結成分がちょうど3つ＝重なり無し、閉状態の座標は従来と同一＝390px/1440px とも 22×2px の y=22/29/36、往復後も復帰、コンソールエラー無し）


- RM Engine のソースコードリンクを追加（`workData['rm-engine'].repo = 'https://github.com/ir-cola/RMEngine'`）。以前 private と記録していたが本人により公開済みだったため、匿名アクセスで到達可能なことを確認したうえで設定。これで**代表作のコードが面接官から読める**状態になった。Playwright 確認済み（`#work-rm-engine` でモーダルの GitHub 欄が表示・href が正しい・他作品〔Sand Tetris〕には出ない・コンソールエラー無し）
- モーダルの動画欄を**複数動画対応**に（`download` / `screenshots` と同じ考え方）。`workData[id].video` は従来の単体オブジェクトに加えて**配列**も受け付ける。①`openModal` は `Array.isArray` で正規化し、`type==='placeholder'` と `src` 無しを除いた本数で分岐。0本なら従来どおり `screenshots[0]` のサムネ→無ければ「準備中…」。②1本ぶんの生成を `buildVideoItem(vid, workId, lang, multi)` に切り出し、`.work-detail-video-item` で包む。各動画に任意の `label`（{ja,en} または文字列）を付けると `.work-detail-video-label` に見出しが出る。**複数本あるときは `<video>` の自動再生を切る**（2本同時に鳴らさないため。YouTube 埋め込みは元から自動再生しない）。③複数本のときだけ `.work-detail-video` に `is-multi` が付き、CSS で `flex-direction: column; gap: 16px` の縦並びになる（1本のときの見た目は従来と完全に同じ）。④`closeModal` を `querySelector` → `querySelectorAll` に変更し、**全部の `<video>` と iframe を止める**（1本だけ止める作りだと2本目が鳴り続ける）。ぺったんメイカーに2本目 `https://www.youtube.com/embed/ef91wyzuiFE` を追加（1本目は既存の `9PdWgWWiGE8`）。※ 各動画が何の動画かは未確認のため `label` は未設定。判明したら付ける。Playwright 確認済み（ぺったんメイカー= is-multi・item2つ・iframe の ID が 9PdWgWWiGE8 → ef91wyzuiFE の順／閉じると2本とも src が外れる／ジャンプビート〔1本〕は is-multi 無し・item1つで従来どおり／Sand Tetris〔動画なし〕はサムネ表示のまま／コンソールエラー無し）
- **ミニゲームを一時非表示（2026-12）**。見た目から東方要素を取り除く作業のあいだ、サイト上に出さない。①`index.html` のフッターの `#game-start-btn` をコメントアウト（復帰はこのコメントを外すだけ）。②`js/game.js` に `var gameHidden = !startBtn;` を追加し、**ボタンの有無を唯一の出所**にした。③`checkGameHash` の先頭に `if (gameHidden) return;` を入れ、**`#minigame` の直リンクでも開かない**ようにした（共有済みのURLから見えてしまうのを防ぐ）。④`startBtn.addEventListener` を `if (startBtn)` で包んだ（ボタンが無いと null 参照で game.js 全体が落ちるため）。ゲーム本体のコード・CSS・素材はそのまま残してある。Playwright 確認済み（フッターに START 無し／`#minigame` で開かない＝`active:false`・`visibility:hidden`・`opacity:0`／作品モーダル・グリッド11件・カルーセル15枚は従来どおり／コンソールエラー無し）
