# 仕様書：基本的なデータ表示のWebアプリケーション

情報工学科1年　26G1087　鄭家麒

## はじめに

Webプログラミングのレポートとして開発した，次の3つのWebアプリケーションの仕様書である．

1. アニメ視聴記録管理システム（`/anime`）
2. ゲームプレイ記録管理システム（`/game`）
3. 筋トレメニュー管理システム（`/training`）

3つとも，データの一覧・詳細表示，追加，削除，更新ができる．データはプログラム内の配列に記録する．

ソースコード：https://github.com/teikaki4399-hash/webpro_06

- [第1部 利用者向け](#第1部-利用者向けアニメ視聴記録管理システム)：代表としてアニメについて説明する．
- [第2部 管理者向け](#第2部-管理者向け)：3つのシステムをまとめて説明する．
- [第3部 開発者向け](#第3部-開発者向け)：システムごとに説明する．

---

## 第1部 利用者向け：アニメ視聴記録管理システム

### 1. このシステムでできること

見ているアニメの情報と，どこまで見たか（第何話の何分まで）を記録するシステムです．

- 作品の一覧・詳細を見る
- 作品を追加・編集・削除する
- 作品ごとにキャラクターと声優を記録する
- 声優が演じたキャラクターを，記録した全作品から探す

### 2. 使い始める（起動画面）

ブラウザで管理者から教えてもらったアドレス（例：http://localhost:8080/ ）を開き，「アニメ視聴記録管理システム」を押します．

![トップページ](docs/screenshots/01_top.png)

### 3. 操作方法

#### 3.1 一覧を見る
表の上の「すべて／見ている途中／見終わった」で絞り込めます．1話見終わったら「1話見た」を押します．

![アニメ一覧](docs/screenshots/02_list.png)

#### 3.2 詳細を見る
一覧の作品名を押します．

![詳細](docs/screenshots/03_detail.png)

#### 3.3 作品を追加する
1. 一覧の下の「作品を追加する」を押します．
2. 各項目を入力して「登録」を押します．放送中の作品は「放送中（新番）」にチェックを入れ，曜日と時刻も入力します．

![作品の追加](docs/screenshots/04_new.png)

![追加後の一覧](docs/screenshots/05_list_added.png)

#### 3.4 作品を編集する
1. 詳細の「編集」を押します．
2. 書き換えて「更新」を押します．

![編集](docs/screenshots/06_edit.png)

#### 3.5 作品を削除する
1. 詳細の「削除」を押します．
2. 確認の画面で「削除する」を押します．削除した作品は元に戻せません．

![削除の確認](docs/screenshots/08_delete.png)

#### 3.6 入力をまちがえたとき
赤い文字の理由を見て，赤い枠の欄を直してから，もう一度送ります．

![入力エラー](docs/screenshots/07_error.png)

#### 3.7 キャラクターと声優を記録する
1. 詳細の「キャラクターを追加する」を押します．
2. 「キャラクター名」と「声優」を入力して「追加」を押します．

![キャラクターの追加](docs/screenshots/11_chara_new.png)

削除は，詳細のキャラクターの表の「削除」から行います．

#### 3.8 声優が演じたキャラクターを見る
詳細のキャラクターの表で，声優の名前を押します．

![声優のページ](docs/screenshots/12_voice.png)

### 4. 画面のつながり

```mermaid
stateDiagram-v2
    [*] --> トップページ
    トップページ --> 一覧 : アニメ視聴記録管理システム
    一覧 --> 詳細 : 作品名
    詳細 --> 一覧 : アニメ一覧に戻る
    一覧 --> 追加画面 : 作品を追加する
    追加画面 --> 一覧 : 登録
    追加画面 --> 追加画面 : 入力にまちがいがあればやり直し
    詳細 --> 編集画面 : 編集
    編集画面 --> 一覧 : 更新
    編集画面 --> 編集画面 : 入力にまちがいがあればやり直し
    編集画面 --> 詳細 : やめる
    詳細 --> 削除の確認 : 削除
    削除の確認 --> 一覧 : 削除する
    削除の確認 --> 詳細 : やめる
    トップページ --> 詳細 : 今日のまとめの作品名
    一覧 --> 一覧 : 1話見た
    詳細 --> 詳細 : 1話見た
    詳細 --> キャラクターの追加 : キャラクターを追加する
    キャラクターの追加 --> 詳細 : 追加
    キャラクターの追加 --> 詳細 : やめる
    詳細 --> 声優のページ : 声優の名前
    声優のページ --> 詳細 : 作品名
    声優のページ --> 一覧 : アニメ一覧に戻る
    詳細 --> キャラクターの削除の確認 : キャラクターの削除
    キャラクターの削除の確認 --> 詳細 : 削除する
```

### 5. 注意
- 文字の欄は100文字以内で入力してください．
- 「土曜24:30」のような深夜の放送は，「日曜」「00:30」と入力してください．
- 管理者がシステムを止めると，追加・編集・削除した内容は消えます．

---

## 第2部 管理者向け

### 1. システムの構成

3つのシステムは，1つのサーバプログラム `report.js` で動く．

| システム | URL | 初期データ |
| --- | --- | --- |
| トップページ | `/` | ― |
| アニメ視聴記録管理システム | `/anime` | 3件（キャラクター14件） |
| ゲームプレイ記録管理システム | `/game` | 3件 |
| 筋トレメニュー管理システム | `/training` | 10件 |

### 2. 動作環境
- Node.js
- npmパッケージ：express（`^4.21.2`），ejs（`^3.1.10`）
- Webブラウザ

### 3. インストール

```text
git clone https://github.com/teikaki4399-hash/webpro_06.git
cd webpro_06
npm install
```

### 4. 起動と停止

#### 起動
```text
node report.js
```
「Report app listening on port 8080!」と表示されたら，http://localhost:8080/ を開く．

#### 停止
起動したターミナルで `Ctrl + C` を押す．

### 5. ポート
8080番を使う．授業用の `app5.js` などとは同時に起動できない．

### 6. データの管理
- データは `report.js` の配列に記録する．
- 初期データを変えるときは，`report.js` の配列を書き換えて再起動する．

### 7. 起動できない場合

| 表示・症状 | 原因と対応 |
| --- | --- |
| `Error: Cannot find module 'express'`（または `'ejs'`） | `npm install` を実行する． |
| `Error: listen EADDRINUSE: address already in use :::8080` | 8080番を使うほかのプログラムを停止する． |
| `command not found: node` | Node.js をインストールする． |
| 起動したがブラウザで開けない | `http://localhost:8080/`（`https` ではない）を，サーバと同じパソコンで開く． |

### 8. 分かっている不具合・制限

- 再起動すると，追加・編集・削除した内容はすべて消える．
- 複数の人が同時に使うことは想定していない．
- 「今日」の記録は，サーバのパソコンの日付が変わると元に戻る．

### 9. 利用者からの問い合わせへの対応

| 症状 | 対応 |
| --- | --- |
| ページが開かない | サーバが起動しているか，URLとポート番号（8080）が正しいかを確認する． |
| 追加した作品が消えた | サーバが再起動されていないか確認する．再起動するとデータは初期状態に戻る． |

---

## 第3部 開発者向け

### 0. 3システム共通の事項

#### ファイル構成

| ファイル | 内容 |
| --- | --- |
| `report.js` | サーバ（3システムのデータとルーティング） |
| `views/report/index.ejs` | トップページ |
| `views/report/〇〇.ejs` | 一覧 |
| `views/report/〇〇_detail.ejs` | 詳細 |
| `views/report/〇〇_edit.ejs` | 編集フォーム |
| `views/report/delete.ejs` | 削除の確認ページ（3システム共通） |
| `views/report/〇〇_new.ejs` | 新規登録フォーム |
| `views/report/anime_chara_new.ejs` | キャラクターの追加フォーム（アニメだけ） |
| `views/report/anime_voice.ejs` | 声優のページ（アニメだけ） |
| `public/report/report.css` | 見た目（3システム共通のCSS） |
| `docs/transition.png`（`.pdf`，`.dot`） | ページ遷移図 |
| `docs/transition_chara.png`（`.pdf`，`.dot`） | アニメのキャラクター・声優のページ遷移図 |

〇〇には `anime`，`game`，`training` が入る．

#### リソース名の統一

授業の京葉線（keiyo2）と同じ形のリソース名を使う．四角は画面，点線の楕円は画面のない処理を表す．

![ページ遷移図（3システム共通）](docs/transition.png)

| メソッド | リソース名 | 機能 |
| --- | --- | --- |
| GET | `/〇〇` | 一覧 |
| GET | `/〇〇/create` | 新規登録フォーム |
| POST | `/〇〇` | 新規登録の処理 |
| GET | `/〇〇/:number` | 詳細 |
| GET | `/〇〇/edit/:number` | 編集フォーム |
| POST | `/〇〇/update/:number` | 更新の処理 |
| GET | `/〇〇/delete/:number` | 削除の確認ページ |
| POST | `/〇〇/delete/:number` | 削除の処理 |

#### リソース名ごとの機能の詳細

| リソース名 | 受け取る値 | 処理 | 結果 |
| --- | --- | --- | --- |
| `GET /〇〇` | `?msg=`（あれば） | 配列とメッセージを渡す | 一覧ページを表示 |
| `GET /〇〇/create` | なし | 空のデータを渡す | 新規登録フォームを表示 |
| `POST /〇〇` | フォームの各項目（`req.body`） | 入力チェック後，新しいIDを付けて配列の最後に追加 | 一覧（`?msg=add`）にリダイレクト |
| `GET /〇〇/:number` | 添字（`req.params.number`） | 添字を確認し，その要素を渡す | 詳細ページを表示 |
| `GET /〇〇/edit/:number` | 添字 | 詳細と同じ | 今の値が入った編集フォームを表示 |
| `POST /〇〇/update/:number` | 添字，フォームの各項目 | 入力チェック後，IDはそのままで要素を置き換える | 一覧（`?msg=update`）にリダイレクト |
| `GET /〇〇/delete/:number` | 添字 | 添字を確認し，名前とIDを渡す | 削除の確認ページを表示 |
| `POST /〇〇/delete/:number` | 添字，ID（`req.body.id`） | 添字とIDが合えば `splice()` で1件削除 | 一覧（`?msg=delete`）にリダイレクト |

削除は keiyo2 と違い，確認ページで「削除する」を押したとき（POST）に行う．
ワンタッチボタン用に，次のリソース名も用意した．

| メソッド | リソース名 | 機能 |
| --- | --- | --- |
| POST | `/anime/watched/:number` | 1話見た（見たところを1話進める） |
| POST | `/game/play/:number` | 今日遊んだ時間に30分，累計プレイ時間に0.5時間を足す |
| POST | `/game/daily/:number` | 今日のデイリーを「済み」にする |
| POST | `/training/done/:number` | 「今日やった」にする |

添字が正しくないときは一覧にリダイレクトする．
戻り先は `?from=` で決める（`detail` なら詳細，`top` ならトップ，なければ一覧）．
`/〇〇/create` は `/〇〇/:number` より前に書く．

#### number と id の違い

URLの `:number` は配列の添字（0から）で，データの `id`（1から）とは別のものである．

#### 共通の関数
- `isValidNumber(list, number)`：正しい添字か調べる．
- `isEmpty(value)`：空欄か調べる．
- `toText(value)`，`toNumber(value)`：フォームの値を文字列・数値にする．
- `isIntInRange`，`isNumberInRange`：値が min〜max の範囲か調べる．
- `inList(list, value)`：値が選択肢の中にあるか調べる．
- `messageOf(code)`：操作のあとに出すメッセージを返す．
- `backTo(req, list, number)`：ワンタッチボタンの戻り先を返す．
- `daysUntil(weekday)`：その曜日まであと何日かを返す．
- `today()`：今日の日付を「2026/12/6」の形で返す．
- `nextId(list)`：新しいID（最大のID＋1）を返す．

#### 処理の流れ
表示は `res.render()`，保存のあとは `res.redirect()` で一覧に戻る．

#### 入力チェック
保存する前にサーバ側でチェックする（`checkAnime` など）．誤りがあれば保存せず，エラーメッセージを付けてフォームを400で表示し直す．

#### 授業で説明していない技術
第1〜13回の授業資料に出てこなかったものを挙げる．

- `<select>` と `<option>`：決まったものから選ぶ項目に使った．
- `input` の `type="time"`：アニメの更新時刻に使った．
- `input` の `min`，`max`，`step`：数値の範囲と刻みを指定した．
- `Date`：今日の日付と曜日を求めるのに使った．
- `<meta name="viewport">` と `@media`：スマートフォン向けの表示に使った．
- CSS：表や入力欄を見やすくするのに使った．

#### 今後の課題
- データが変数にしかないため，再起動で消える．

---

### 開発者向け1：アニメ視聴記録管理システム

#### 概要
視聴したアニメを配列 `anime` に，キャラクターと声優を配列 `chara` に記録する．

#### データ構造

| 項目名 | 型 | 内容 | 入力 |
| --- | --- | --- | --- |
| `id` | 数値 | 作品ID | 自動で付ける |
| `title` | 文字列 | 作品名 | 必須，100文字以内 |
| `year` | 数値 | 放送開始年 | 必須，1900〜2100の整数 |
| `studio` | 文字列 | 制作会社 | 必須，100文字以内 |
| `episodes` | 数値 | 話数 | 必須，1〜10000の整数 |
| `rating` | 数値 | 評価 | 必須，1〜5の整数 |
| `watchedEp` | 数値 | 見た話数（第何話まで） | 必須，0〜全話数（`episodes`）の整数 |
| `watchedMin` | 数値 | その話の何分まで見たか | 必須，0〜180の整数（ちょうど見終わったときは0） |
| `airing` | 真偽値 | 放送中（新番）か | チェックボックス |
| `weekday` | 文字列 | 更新される曜日 | 放送中のときは必須．「月」〜「日」から選ぶ．放送中でなければ空文字 |
| `time` | 文字列 | 更新される時刻 | 放送中のときは必須．「23:00」の形．放送中でなければ空文字 |

キャラクター（配列 `chara`）

| 項目名 | 型 | 内容 | 入力 |
| --- | --- | --- | --- |
| `id` | 数値 | キャラクターID | 自動で付ける |
| `animeId` | 数値 | どの作品のキャラクターか（作品の `id`） | 追加した作品のIDを自動で入れる |
| `name` | 文字列 | キャラクター名 | 必須，100文字以内 |
| `cv` | 文字列 | 声優 | 必須，100文字以内 |

#### ルーティング

| メソッド | リソース名 | 表示・リダイレクト先 |
| --- | --- | --- |
| GET | `/anime` | `views/report/anime.ejs` |
| GET | `/anime/create` | `views/report/anime_new.ejs` |
| POST | `/anime` | `/anime` |
| GET | `/anime/:number` | `views/report/anime_detail.ejs` |
| GET | `/anime/edit/:number` | `views/report/anime_edit.ejs` |
| POST | `/anime/update/:number` | `/anime` |
| GET | `/anime/delete/:number` | `views/report/delete.ejs` |
| POST | `/anime/delete/:number` | `/anime` |
| POST | `/anime/watched/:number` | 押した画面（`/anime` または `/anime/:number`） |
| GET | `/anime/chara/create/:number` | `views/report/anime_chara_new.ejs` |
| POST | `/anime/chara/:number` | `/anime/:number`（入力に誤りがあれば `anime_chara_new.ejs` をもう一度表示） |
| GET | `/anime/chara/delete/:cnumber` | `views/report/delete.ejs` |
| POST | `/anime/chara/delete/:cnumber` | `/anime/:number`（そのキャラクターの作品の詳細） |
| GET | `/anime/voice/:cnumber` | `views/report/anime_voice.ejs` |

`:cnumber` はキャラクター（`chara`）の添字．

#### 補足
- 一覧は `?show=watching`，`?show=finished` で絞り込める．
- 「1話見た」で，見たところを1話進める．
- キャラクターは，作品の `id`（`animeId`）で作品と結び付ける．
- 声優のページは，声優の名前が同じキャラクターを全作品から集める．
- 作品を削除すると，その作品のキャラクターも消す．

「見たところ」は次のように表示する（上から順に判定する）．

| 条件 | 表示 |
| --- | --- |
| `watchedEp` も `watchedMin` も0 | まだ見ていない |
| `watchedEp` が全話数以上で，`watchedMin` が0 | 全話見終わった |
| `watchedMin` が0 | 第〇話まで |
| それ以外 | 第〇話の〇分まで |

---

### 開発者向け2：ゲームプレイ記録管理システム

#### 概要
プレイしているゲームを配列 `game` に記録する．

#### データ構造

| 項目名 | 型 | 内容 | 入力 |
| --- | --- | --- | --- |
| `id` | 数値 | ゲームID | 自動で付ける |
| `title` | 文字列 | タイトル | 必須，100文字以内 |
| `genre` | 文字列 | ジャンル | 必須，100文字以内 |
| `platform` | 文字列 | 対応機種 | 必須，100文字以内 |
| `hours` | 数値 | 累計プレイ時間（時間） | 必須，0〜100000の数（入力欄は0.1刻み） |
| `cleared` | 真偽値 | クリアしたかどうか | チェックボックス |
| `todayMin` | 数値 | 今日遊んだ時間（分） | 任意，0〜1440の整数．空欄のときは未入力として `-1` を入れる |
| `daily` | 真偽値 | 今日のデイリー（毎日の任務）をやったか | チェックボックス |
| `memo` | 文字列 | 今日やったこと | 任意，100文字以内 |
| `date` | 文字列 | 「今日」の記録がいつのものか（例：`2026/12/6`） | 自動で付ける（保存した日） |

#### ルーティング

| メソッド | リソース名 | 表示・リダイレクト先 |
| --- | --- | --- |
| GET | `/game` | `views/report/game.ejs` |
| GET | `/game/create` | `views/report/game_new.ejs` |
| POST | `/game` | `/game` |
| GET | `/game/:number` | `views/report/game_detail.ejs` |
| GET | `/game/edit/:number` | `views/report/game_edit.ejs` |
| POST | `/game/update/:number` | `/game` |
| GET | `/game/delete/:number` | `views/report/delete.ejs` |
| POST | `/game/delete/:number` | `/game` |
| POST | `/game/play/:number` | 押した画面（`/game` または `/game/:number`） |
| POST | `/game/daily/:number` | 押した画面（`/game`，`/game/:number` または `/`） |

#### 補足
- 一覧は `?show=playing`，`?show=cleared` で絞り込める．
- 「+30分」で，今日遊んだ時間と累計プレイ時間を増やす．
- 今日遊んだ時間の未入力は `-1` で表し，「未入力」と表示する．
- 日付が変わると，今日遊んだ時間・デイリー・今日やったことを元に戻す．

---

### 開発者向け3：筋トレメニュー管理システム

#### 概要
筋トレの種目を配列 `training` に記録する．

#### データ構造

| 項目名 | 型 | 内容 | 入力 |
| --- | --- | --- | --- |
| `id` | 数値 | 種目ID | 自動で付ける |
| `name` | 文字列 | 種目名 | 必須，100文字以内 |
| `part` | 文字列 | 鍛える部位 | 必須．「胸」「背中」「脚」「肩」「腕」「腹」「その他」から選ぶ（`PARTS`） |
| `weight` | 数値 | 重量（kg） | 必須，0〜1000の数（入力欄は0.5刻み） |
| `reps` | 数値 | 回数 | 必須，1〜1000の整数 |
| `sets` | 数値 | セット数 | 必須，1〜100の整数 |
| `doneToday` | 真偽値 | 今日やったか | チェックボックス |
| `condition` | 文字列 | 調子 | 必須．「良い」「普通」「悪い」から選ぶ（`CONDITIONS`） |
| `next` | 文字列 | 次回の予定 | 必須．「予定通り」「もう一度同じ内容」「セット数を減らす」から選ぶ（`NEXT_PLANS`） |
| `date` | 文字列 | 「今日やった」がいつのものか（例：`2026/12/6`） | 自動で付ける（保存した日） |

#### ルーティング

| メソッド | リソース名 | 表示・リダイレクト先 |
| --- | --- | --- |
| GET | `/training` | `views/report/training.ejs` |
| GET | `/training/create` | `views/report/training_new.ejs` |
| POST | `/training` | `/training` |
| GET | `/training/:number` | `views/report/training_detail.ejs` |
| GET | `/training/edit/:number` | `views/report/training_edit.ejs` |
| POST | `/training/update/:number` | `/training` |
| GET | `/training/delete/:number` | `views/report/delete.ejs` |
| POST | `/training/delete/:number` | `/training` |
| POST | `/training/done/:number` | 押した画面（`/training`，`/training/:number` または `/`） |

#### 補足
- 一覧は `?part=0` のように部位で絞り込める（数字は `PARTS` の添字）．
- 詳細に「重量 × 回数 × セット数」のトレーニング量を表示する（重量0は計算しない）．
- 調子が「悪い」で次回が「予定通り」のとき，アドバイスを表示する．
- 日付が変わると，「今日やった」を元に戻す．
- スマートフォンの幅では，一覧のID・今日・調子・次回の列を隠す．
