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

## 第8回 データの流れ

### 授業の例
- `app5.js`：駅のデータ `station`（項目：id, code, name）と `/keiyo`（一覧）を追加
- `views/db1.ejs`：駅を1件ずつ改行して表示する最初の形（今はどのURLからも使っていない）
- `views/db2.ejs`：駅の一覧を表で表示する（`/keiyo` で使う）
- 確認方法：`node app5.js` を実行し，http://localhost:8080/keiyo を開く

### やってみよう(1) 京葉線のデータ追加
- `public/keiyo_add.html`：入力フォーム（ID，駅コード，駅名）
- `app5.js`：`/keiyo_add` を追加．登録後は `res.redirect` で入力ページ（keiyo_add.html）に戻す．続けて何件も登録するときは，入力ページに戻るほうが使いやすいと考えた
- 確認方法：http://localhost:8080/public/keiyo_add.html から登録し，http://localhost:8080/keiyo で確認する

### やってみよう(2)(3) アニメ一覧とデータ追加
- `app5.js`：アニメのデータ `anime`（項目：id, title, year, studio）と `/anime`（一覧），`/anime_add`（追加）を追加．IDは「配列の長さ＋1」で自動で振り，登録後は `res.render` で一覧を表示する
- `views/anime.ejs`：アニメ一覧，`public/anime_add.html`：入力フォーム（タイトル，放送開始年，制作会社）
- 確認方法：http://localhost:8080/anime を開き，「アニメを追加する」から登録する

### res.redirect と res.render の違い
`res.redirect` は別のページ（URL）に移動させるときに使い，`res.render` はテンプレートにデータを埋め込んで，その場でページを作って返すときに使う．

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
  - 更新先のURLを `data.id - 1` ではなく添字（`number`）にした（削除後にIDと添字がずれるため）
  - 送信ボタンの `values` を `value` に直した
  - 新しいIDは「配列の長さ＋1」ではなく「最大のID＋1」にした（削除後に追加するとIDが重複するため）

### やってみよう(2) ページ遷移図
- `docs/transition_keiyo2.pdf`（`.png`，`.dot`）：京葉線（keiyo2）のページ遷移図
- `docs/transition.pdf`（`.png`，`.dot`）：レポート用3システム共通のページ遷移図
- 削除は詳細ページから行い，処理後は一覧に戻る

### やってみよう(3) 削除
- `/keiyo2/delete/:number` を追加．詳細ページの「削除」を押すと，確認なしですぐに削除する（スライドの例の通り）
- 存在しない番号を指定した場合は何もせずに一覧に戻る
- 気づいたこと：添字で削除しているため，「削除」を続けて2回押すなどして同じURLを2回開くと，後ろにずれてきた別の駅が削除されてしまう．スライドの例の通りの練習なのでプログラムはそのままにし，レポートの3システムでは確認ページとIDのチェックで防いだ
- 確認方法：`node app5.js` を実行し，http://localhost:8080/keiyo2 を開く

## 第11回 Markdownによるドキュメント

### やってみよう(1) タスクリスト
- `tasks.md`：レポート作成のタスクリスト（終わった作業にチェックを付けている）

### やってみよう(2) 開発者用仕様書
- `spec_user.md`・`spec_admin.md`・`spec_dev.md`：仕様書（利用者向け，管理者向け，開発者向け）．利用者向けにはスクリーンショットを付けた
- `docs/screenshots/`：仕様書で使うスクリーンショット

## レポート：基本的なデータ表示のWebアプリ開発
- `report.js`：アニメ視聴記録管理システム，ゲームプレイ記録管理システム，筋トレメニュー管理システムの3つ（テンプレートは `views/report/`，CSSは `public/report/report.css`）
- どれもREST APIで一覧・詳細・追加・編集・削除ができる．リソース名は keiyo2 と同じ形で，削除の前には確認ページを出す
- ほかに，サーバ側の入力チェック，一覧の絞り込み，ワンタッチボタン，トップページの今日のまとめ，アニメのキャラクター・声優の記録などを付けた
- `spec_user.md`・`spec_admin.md`・`spec_dev.md`：仕様書（利用者向け，管理者向け，開発者向け），`design.md`：設計，`docs/`：ページ遷移図とスクリーンショット
- 確認方法：`node report.js` を実行し，http://localhost:8080/ を開く
- 詳しくは仕様書（`spec_user.md`，`spec_admin.md`，`spec_dev.md`）を参照
