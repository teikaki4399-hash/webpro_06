# レポート用システムの設計

基本的なデータ表示のWebアプリケーションとして，京葉線システム以外に以下の3つを開発する．
いずれも一覧表示をベースとし，REST APIでデータの一覧・詳細表示，追加，削除，変更を行う．
データはDBではなく，JSファイル内の変数（配列）に記録する．

---

## システム1：アニメ視聴記録管理システム

### 対象
見ているアニメ作品を管理する．作品名，放送開始年，制作会社，話数，評価に加えて，どこまで見たか（第何話の何分まで）と，放送中の作品は毎週の更新曜日・時刻を記録する．

### スキーマ

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| id | 数値 | 作品ID |
| title | 文字列 | 作品名 |
| year | 数値 | 放送開始年 |
| studio | 文字列 | 制作会社 |
| episodes | 数値 | 話数 |
| rating | 数値 | 評価（1〜5） |
| watchedEp | 数値 | 見た話数（第何話まで） |
| watchedMin | 数値 | その話の何分まで見たか |
| airing | 真偽値 | 放送中（新番）か |
| weekday | 文字列 | 更新される曜日（月〜日） |
| time | 文字列 | 更新される時刻（例：23:00） |

作品ごとのキャラクターと声優は，別の配列 `chara` に記録する．

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| id | 数値 | キャラクターID |
| animeId | 数値 | どの作品のキャラクターか（作品の id） |
| name | 文字列 | キャラクター名 |
| cv | 文字列 | 声優 |

### ページ遷移

```mermaid
stateDiagram-v2
    [*] --> 一覧 : GET /anime
    一覧 --> 詳細 : GET /anime/:number
    詳細 --> 一覧 : 一覧に戻る
    一覧 --> 新規登録フォーム : GET /anime/create
    新規登録フォーム --> 一覧 : 登録（POST /anime）
    詳細 --> 編集フォーム : GET /anime/edit/:number
    編集フォーム --> 一覧 : 更新（POST /anime/update/:number）
    編集フォーム --> 詳細 : やめる
    詳細 --> 削除の確認 : 削除（GET /anime/delete/:number）
    削除の確認 --> 一覧 : 削除する（POST /anime/delete/:number）
    削除の確認 --> 詳細 : やめる
    詳細 --> キャラクターの追加 : GET /anime/chara/create/:number
    キャラクターの追加 --> 詳細 : 追加（POST /anime/chara/:number）
    詳細 --> キャラクターの削除の確認 : GET /anime/chara/delete/:cnumber
    キャラクターの削除の確認 --> 詳細 : 削除する（POST /anime/chara/delete/:cnumber）
    詳細 --> 声優のページ : GET /anime/voice/:cnumber
    声優のページ --> 詳細 : 作品名
```

---

## システム2：ゲームプレイ記録管理システム

### 対象
プレイしているゲームを管理する．タイトル，ジャンル，対応機種，累計プレイ時間，クリア状況に加えて，今日遊んだ時間，今日のデイリーをやったか，今日やったことを記録する．

### スキーマ

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| id | 数値 | ゲームID |
| title | 文字列 | タイトル |
| genre | 文字列 | ジャンル |
| platform | 文字列 | 対応機種 |
| hours | 数値 | 累計プレイ時間（時間） |
| cleared | 真偽値 | クリアしたかどうか |
| todayMin | 数値 | 今日遊んだ時間（分）．空欄のときは未入力（-1） |
| daily | 真偽値 | 今日のデイリーをやったか |
| memo | 文字列 | 今日やったこと |
| date | 文字列 | 「今日」の記録の日付（日付が変わったら今日の記録を戻す） |

### ページ遷移

```mermaid
stateDiagram-v2
    [*] --> 一覧 : GET /game
    一覧 --> 詳細 : GET /game/:number
    詳細 --> 一覧 : 一覧に戻る
    一覧 --> 新規登録フォーム : GET /game/create
    新規登録フォーム --> 一覧 : 登録（POST /game）
    詳細 --> 編集フォーム : GET /game/edit/:number
    編集フォーム --> 一覧 : 更新（POST /game/update/:number）
    編集フォーム --> 詳細 : やめる
    詳細 --> 削除の確認 : 削除（GET /game/delete/:number）
    削除の確認 --> 一覧 : 削除する（POST /game/delete/:number）
    削除の確認 --> 詳細 : やめる
```

---

## システム3：筋トレメニュー管理システム

### 対象
筋力トレーニングの種目を管理する．種目名，鍛える部位，重量，回数，セット数に加えて，今日やったか，調子，次回の予定（調子が悪ければもう一度・セット数を減らす）を記録する．

### スキーマ

| 項目名 | 型 | 内容 |
| --- | --- | --- |
| id | 数値 | 種目ID |
| name | 文字列 | 種目名 |
| part | 文字列 | 鍛える部位（胸・背中・脚・肩・腕・腹・その他から選ぶ） |
| weight | 数値 | 重量（kg） |
| reps | 数値 | 回数 |
| sets | 数値 | セット数 |
| doneToday | 真偽値 | 今日やったか |
| condition | 文字列 | 調子（良い・普通・悪い） |
| next | 文字列 | 次回の予定（予定通り・もう一度同じ内容・セット数を減らす） |
| date | 文字列 | 「今日やった」の日付（日付が変わったら戻す） |

### ページ遷移

```mermaid
stateDiagram-v2
    [*] --> 一覧 : GET /training
    一覧 --> 詳細 : GET /training/:number
    詳細 --> 一覧 : 一覧に戻る
    一覧 --> 新規登録フォーム : GET /training/create
    新規登録フォーム --> 一覧 : 登録（POST /training）
    詳細 --> 編集フォーム : GET /training/edit/:number
    編集フォーム --> 一覧 : 更新（POST /training/update/:number）
    編集フォーム --> 詳細 : やめる
    詳細 --> 削除の確認 : 削除（GET /training/delete/:number）
    削除の確認 --> 一覧 : 削除する（POST /training/delete/:number）
    削除の確認 --> 詳細 : やめる
```

---

## リソース名（3システムで統一）

`〇〇` には `anime`，`game`，`training` が入る．京葉線（keiyo2）と同じ形にしている．

| メソッド | リソース名 | 機能 |
| --- | --- | --- |
| GET | /〇〇 | 一覧 |
| GET | /〇〇/create | 新規登録フォーム |
| POST | /〇〇 | 新規登録の処理 |
| GET | /〇〇/:number | 詳細 |
| GET | /〇〇/edit/:number | 編集フォーム |
| POST | /〇〇/update/:number | 更新の処理 |
| GET | /〇〇/delete/:number | 削除の確認ページ |
| POST | /〇〇/delete/:number | 削除の処理 |

ワンタッチボタン用に，次のリソース名も追加した．押したあとは押した画面（一覧・詳細・トップ）に戻る．

| メソッド | リソース名 | 機能 |
| --- | --- | --- |
| POST | /anime/watched/:number | 1話見た |
| POST | /game/play/:number | 今日遊んだ時間に30分足す |
| POST | /game/daily/:number | デイリーを「済み」にする |
| POST | /training/done/:number | 「今日やった」にする |

アニメだけ，キャラクターと声優のために次のリソース名も追加した．`:cnumber` はキャラクター（`chara`）の添字．

| メソッド | リソース名 | 機能 |
| --- | --- | --- |
| GET | /anime/chara/create/:number | キャラクターの追加フォーム |
| POST | /anime/chara/:number | キャラクターの追加 |
| GET | /anime/chara/delete/:cnumber | キャラクターの削除の確認 |
| POST | /anime/chara/delete/:cnumber | キャラクターの削除 |
| GET | /anime/voice/:cnumber | 声優のページ（その声優が演じたキャラクターの一覧） |

ページ遷移図は `docs/transition.pdf`（京葉線は `docs/transition_keiyo2.pdf`）にもある．アニメのキャラクター・声優の部分は，線が多くなって見にくくなるので `docs/transition_chara.pdf` に分けた．

## 備考
- 3つのシステムをまとめた `report.js` の先頭には `"use strict";` を付ける．
