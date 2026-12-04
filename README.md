# webpro_06

## 第7回 やってみよう

### (1)(2) じゃんけんをラジオボタンで実装
- `public/janken2.html`：最初の入力フォーム（ラジオボタンでグー・チョキ・パーを選ぶ）
- `views/janken2.ejs`：勝敗の表示と次の入力フォーム
- `app5.js`：`/janken2` を追加（元の `/janken` は変更していない）
- 確認方法：`node app5.js` を実行し，http://localhost:8080/public/janken2.html を開く

### (3) input要素の type，name，id の働き
- **type**：入力欄の種類を指定する．例えば text なら文字入力，radio ならラジオボタン，number なら数字のみ，submit なら送信ボタンになる．
- **name**：フォームを送信したときのパラメータ名になる．サーバ側では `req.query.name`（name の部分は name 属性の値）で入力内容を受け取る．ラジオボタンは同じ name を付けることで1つのグループになり，その中から1つだけ選べるようになる．
- **id**：ページ内でその要素を区別するための名前である．`<label for="id名">` と組み合わせることで，ラベルと入力欄が対応し，ラベルをクリックしても選択できるようになる．

### (4) htmlファイルとejsファイルの使い分け
htmlファイルは，最初の入力フォームのように内容が変わらない静的なページに使い，public フォルダに置く．
ejsファイルは，じゃんけんの結果や勝ち数のように，サーバのプログラムの処理結果によって内容が変わる動的なページに使い，views フォルダに置く．サーバ側で `res.render()` を使い，値を埋め込んでからブラウザに返す．

## 第9回 一覧表示と詳細表示

### やってみよう(2) レポート用システムの設計
- `design.md`：開発する3つのシステム（アニメ一覧，ゲームの記録，筋トレメニュー）の対象，ページ遷移，スキーマ

### 授業の例
- `app5.js`：`station2`（項目：id, code, name, change, passengers, distance）と `/keiyo2`（一覧），`/keiyo2/:number`（詳細）を追加
- `views/keiyo2.ejs`：一覧表示（駅名から詳細ページへリンク）
- `views/keiyo2_detail.ejs`：詳細表示
- 確認方法：`node app5.js` を実行し，http://localhost:8080/keiyo2 を開く

### やってみよう(3) station2へのデータ追加
- `public/keiyo2_add.html`：入力フォーム（駅コード，駅名，乗り換え線，乗降客数，東京駅からの距離）
- `app5.js`：`/keiyo2_add` を追加．IDは自動で振り，乗降客数と距離は `Number()` で数値に変換してから追加する．登録後は一覧（/keiyo2）に戻る
- 確認方法：http://localhost:8080/public/keiyo2_add.html から登録する

## 第10回 データのCRUD（REST API）

### やってみよう(1) CRUのCRU（作成・表示・更新）
- `app5.js`：`express.urlencoded` を追加し，`req.body` でPOSTのパラメータを受け取れるようにした
- `/keiyo2/create`（新規登録フォーム），`POST /keiyo2`（新規登録），`/keiyo2/edit/:number`（編集フォーム），`POST /keiyo2/update/:number`（更新）を追加
- `/keiyo2/create` は `/keiyo2/:number` より前に書いた（逆にすると `create` が `:number` として扱われる）
- `public/keiyo2_new.html`：新規登録フォーム，`views/keiyo2_edit.ejs`：編集フォーム
- スライドの例から変えたところ
  - 詳細ページの「ID」の行に `data.code` が表示されていたので，「ID」は `data.id`，「駅コード」は `data.code` と分けて表示するようにした
  - 編集フォームで駅コードの欄の値が `data.id` になっていたので `data.code` に直した（そのままだと更新で駅コードがIDに書き換わる）．IDは変更できないように表示だけにした
  - テンプレートに添字を `id` という名前で渡していたが，データの `id` と紛らわしいので `number` に変えた
  - 更新先のURLを `data.id - 1` ではなく添字（`id`）にした（削除後にIDと添字がずれるため）
  - 送信ボタンの `values` を `value` に直した
  - 新しいIDは「配列の長さ＋1」ではなく「最大のID＋1」にした（削除後に追加するとIDが重複するため）

### やってみよう(2) ページ遷移図
- `docs/transition_keiyo2.pdf`（`.png`，`.dot`）：京葉線（keiyo2）のページ遷移図
- `docs/transition.pdf`（`.png`，`.dot`）：レポート用3システム共通のページ遷移図
- 削除は詳細ページから行い，処理後は一覧に戻る

### やってみよう(3) 削除
- `/keiyo2/delete/:number` を追加．詳細ページの「削除」から実行し，`confirm()` で確認してから削除する
- 存在しない番号を指定した場合は何もせずに一覧に戻る
- 確認方法：`node app5.js` を実行し，http://localhost:8080/keiyo2 を開く

## 第11回 Markdownによるドキュメント

### やってみよう(1) タスクリスト
- `tasks.md`：レポート作成のタスクリスト（終わった作業にチェックを付けている）

### やってみよう(2) 開発者用仕様書
- `spec.md`：仕様書．開発者向けに加えて，利用者向け（スクリーンショット付き）と管理者向けも書いた
- `docs/screenshots/`：利用者向け仕様書で使うスクリーンショット

## レポート：基本的なデータ表示のWebアプリ開発
- `report.js`：アニメ視聴記録管理システム，ゲームプレイ記録管理システム，筋トレメニュー管理システムの3つ
  - REST APIで一覧・詳細・追加・削除・変更ができる．リソース名は3つとも keiyo2 と同じ形（`/〇〇`，`/〇〇/create`，`/〇〇/:number`，`/〇〇/edit/:number`，`/〇〇/update/:number`，`/〇〇/delete/:number`）
- `views/report/`，`public/report/`：テンプレート，新規登録フォーム，共通のCSS（`report.css`）
- 新規登録と更新では，サーバ側で入力をチェックし，誤りがあればエラーページを表示する
- アニメ：どこまで見たか（第何話の何分まで），放送中の作品は毎週の更新曜日・時刻も記録できる
- ゲーム：今日遊んだ時間，今日のデイリーをやったか，今日やったことを記録できる
- 筋トレ：今日やったか，調子，次回の予定（もう一度・セット数を減らす）を記録できる
- `design.md`：設計（対象，スキーマ，ページ遷移，リソース名）
- `spec.md`：仕様書（利用者向け，管理者向け，開発者向け×3）
- 確認方法：`node report.js` を実行し，http://localhost:8080/ を開く
