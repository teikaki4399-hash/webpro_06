"use strict";

// レポート用：基本的なデータ表示のWebアプリ（アニメ・ゲーム・筋トレの3システム）
// 実行方法：node report.js → http://localhost:8080/
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
// POSTのリクエストボディ（req.body）を使うために追加
app.use(express.urlencoded({ extended: true }));

// トップページ（3つのシステムへのリンク）
app.get("/", (req, res) => {
  res.render('report/index');
});

// ===== 3つのシステムで共通に使う関数 =====
// 番号（配列の添字）が正しいか確認する
function isValidNumber( list, number ) {
  const n = Number( number );
  return Number.isInteger( n ) && n >= 0 && n < list.length;
}

// 新しいIDを決める（削除後に length + 1 を使うとIDが重複するので，最大のID + 1 にする）
function nextId( list ) {
  let max = 0;
  for( let row of list ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

// フォームの文字列を受け取る（送られていないときは空文字にし，前後の空白を取り除く）
function toText( value ) {
  if( value === undefined ) return "";
  return String( value ).trim();
}

// フォームの数値を受け取る（空欄のときは NaN にして，入力チェックでエラーにする）
// Number("") は 0 になってしまうため
function toNumber( value ) {
  const text = toText( value );
  if( text === "" ) return NaN;
  return Number( text );
}

// 入力チェック用：整数で min 以上 max 以下か
function isIntInRange( value, min, max ) {
  return Number.isInteger( value ) && value >= min && value <= max;
}

// 入力チェック用：数値で min 以上か
function isNumberAtLeast( value, min ) {
  return Number.isFinite( value ) && value >= min;
}

// 今日の日付を「2026-12-04」の形の文字列で返す（サーバのパソコンの時計を使う）
function today() {
  const d = new Date();
  const month = String( d.getMonth() + 1 ).padStart( 2, "0" );
  const day = String( d.getDate() ).padStart( 2, "0" );
  return d.getFullYear() + "-" + month + "-" + day;
}

// 入力にエラーがあったときのページを表示する
function showErrors( res, errors, back ) {
  res.status(400).render('report/error', { errors: errors, back: back });
}

// ===== システム1：アニメ視聴記録管理システム =====
// 新番の更新曜日として選べるもの
const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

let anime = [
  { id:1, title:"鬼滅の刃", year:2019, studio:"ufotable", episodes:26, rating:5, watchedEp:26, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:2, title:"進撃の巨人", year:2013, studio:"WIT STUDIO", episodes:25, rating:5, watchedEp:12, watchedMin:15, airing:false, weekday:"", time:"" },
  { id:3, title:"呪術廻戦", year:2020, studio:"MAPPA", episodes:24, rating:4, watchedEp:24, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:4, title:"SPY×FAMILY", year:2022, studio:"WIT STUDIO / CloverWorks", episodes:25, rating:4, watchedEp:8, watchedMin:3, airing:false, weekday:"", time:"" },
  { id:5, title:"ぼっち・ざ・ろっく！", year:2022, studio:"CloverWorks", episodes:12, rating:5, watchedEp:12, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:6, title:"葬送のフリーレン", year:2023, studio:"マッドハウス", episodes:28, rating:5, watchedEp:5, watchedMin:20, airing:true, weekday:"金", time:"23:00" },
];

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function animeFromBody( body ) {
  const data = {
    title: toText( body.title ),
    year: toNumber( body.year ),
    studio: toText( body.studio ),
    episodes: toNumber( body.episodes ),
    rating: toNumber( body.rating ),
    watchedEp: toNumber( body.watchedEp ),      // 何話まで見たか
    watchedMin: toNumber( body.watchedMin ),    // その話の何分まで見たか
    airing: body.airing === "on",               // 放送中（新番）ならチェック
    weekday: toText( body.weekday ),
    time: toText( body.time ),
  };
  // 放送中でなければ，更新日時は記録しない
  if( !data.airing ) {
    data.weekday = "";
    data.time = "";
  }
  return data;
}

// 入力チェック（問題があればエラーメッセージの配列を返す）
function checkAnime( data ) {
  const errors = [];
  if( data.title === "" ) errors.push("作品名を入力してください．");
  if( !isIntInRange( data.year, 1900, 2100 ) ) errors.push("放送開始年は1900〜2100の整数で入力してください．");
  if( data.studio === "" ) errors.push("制作会社を入力してください．");
  if( !isIntInRange( data.episodes, 1, 10000 ) ) errors.push("話数は1〜10000の整数で入力してください．");
  if( !isIntInRange( data.rating, 1, 5 ) ) errors.push("評価は1〜5の整数で入力してください．");
  if( !isIntInRange( data.watchedEp, 0, data.episodes ) ) errors.push("見た話数は0〜全話数の整数で入力してください．");
  if( !isIntInRange( data.watchedMin, 0, 180 ) ) errors.push("何分まで見たかは0〜180の整数で入力してください．");
  if( data.airing ) {
    if( !WEEKDAYS.includes( data.weekday ) ) errors.push("放送中の作品は，更新される曜日を選んでください．");
    if( data.time.length !== 5 || data.time[2] !== ":" ) errors.push("放送中の作品は，更新される時刻を「23:00」の形で入力してください．");
  }
  return errors;
}

// 一覧
app.get("/anime", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('report/anime', { data: anime });
});

// Create（新規登録フォーム）※ /anime/:number より前に書く
app.get("/anime/create", (req, res) => {
  res.redirect('/public/report/anime_new.html');
});

// Read（詳細表示）
app.get("/anime/:number", (req, res) => {
  const number = Number( req.params.number );   // "01" などを数値の 1 にそろえる
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_detail', { number: number, data: anime[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/anime/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( isValidNumber( anime, number ) ) {
    anime.splice( number, 1 );
  }
  res.redirect('/anime');
});

// Create（新規登録の処理）
app.post("/anime", (req, res) => {
  const newdata = animeFromBody( req.body );
  const errors = checkAnime( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/anime' );
  newdata.id = nextId( anime );
  anime.push( newdata );
  res.redirect('/anime');
});

// Edit（編集フォーム）
app.get("/anime/edit/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_edit', { number: number, data: anime[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/anime/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const newdata = animeFromBody( req.body );
  const errors = checkAnime( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/anime' );
  newdata.id = anime[ number ].id;
  anime[ number ] = newdata;
  res.redirect('/anime');
});

// ===== システム2：ゲームプレイ記録管理システム =====
let game = [
  { id:1, title:"ゼルダの伝説 ティアーズ オブ ザ キングダム", genre:"アクションアドベンチャー", platform:"Nintendo Switch", hours:120, cleared:true, todayMin:0, daily:false, memo:"", date:today() },
  { id:2, title:"スプラトゥーン3", genre:"シューティング", platform:"Nintendo Switch", hours:200, cleared:false, todayMin:45, daily:true, memo:"バトルを5回", date:today() },
  { id:3, title:"原神", genre:"RPG", platform:"PC / スマートフォン", hours:300, cleared:false, todayMin:30, daily:true, memo:"デイリー任務と樹脂消費", date:today() },
  { id:4, title:"マインクラフト", genre:"サンドボックス", platform:"PC", hours:150, cleared:false, todayMin:0, daily:false, memo:"", date:today() },
  { id:5, title:"ELDEN RING", genre:"アクションRPG", platform:"PlayStation 5", hours:90, cleared:true, todayMin:0, daily:false, memo:"", date:today() },
];

// 日付が変わっていたら，「今日」の記録（遊んだ時間・デイリー・やったこと）を元に戻す
function resetGameIfNewDay() {
  for( let row of game ) {
    if( row.date !== today() ) {
      row.todayMin = 0;
      row.daily = false;
      row.memo = "";
      row.date = today();
    }
  }
}

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function gameFromBody( body ) {
  return {
    title: toText( body.title ),
    genre: toText( body.genre ),
    platform: toText( body.platform ),
    hours: toNumber( body.hours ),
    cleared: body.cleared === "on",   // チェックボックスはチェックされたときだけ "on" が送られる
    todayMin: toNumber( body.todayMin ),   // 今日遊んだ時間（分）
    daily: body.daily === "on",            // 今日のデイリー（毎日の任務）をやったか
    memo: toText( body.memo ),             // 今日やったこと（なくてもよい）
    date: today(),                         // いつの記録か
  };
}

// 入力チェック（問題があればエラーメッセージの配列を返す）
function checkGame( data ) {
  const errors = [];
  if( data.title === "" ) errors.push("タイトルを入力してください．");
  if( data.genre === "" ) errors.push("ジャンルを入力してください．");
  if( data.platform === "" ) errors.push("対応機種を入力してください．");
  if( !isNumberAtLeast( data.hours, 0 ) ) errors.push("プレイ時間は0以上の数で入力してください．");
  if( !isIntInRange( data.todayMin, 0, 1440 ) ) errors.push("今日遊んだ時間は0〜1440（分）の整数で入力してください．");
  if( data.memo.length > 100 ) errors.push("今日やったことは100文字以内で入力してください．");
  return errors;
}

// 一覧
app.get("/game", (req, res) => {
  resetGameIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  res.render('report/game', { data: game });
});

// Create（新規登録フォーム）※ /game/:number より前に書く
app.get("/game/create", (req, res) => {
  res.redirect('/public/report/game_new.html');
});

// Read（詳細表示）
app.get("/game/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );   // "01" などを数値の 1 にそろえる
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_detail', { number: number, data: game[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/game/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( isValidNumber( game, number ) ) {
    game.splice( number, 1 );
  }
  res.redirect('/game');
});

// Create（新規登録の処理）
app.post("/game", (req, res) => {
  const newdata = gameFromBody( req.body );
  const errors = checkGame( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/game' );
  newdata.id = nextId( game );
  game.push( newdata );
  res.redirect('/game');
});

// Edit（編集フォーム）
app.get("/game/edit/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_edit', { number: number, data: game[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/game/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const newdata = gameFromBody( req.body );
  const errors = checkGame( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/game' );
  newdata.id = game[ number ].id;
  game[ number ] = newdata;
  res.redirect('/game');
});

// ===== システム3：筋トレメニュー管理システム =====
// 調子と次回の予定として選べるもの
const CONDITIONS = ["良い", "普通", "悪い"];
const NEXT_PLANS = ["予定通り", "もう一度同じ内容", "セット数を減らす"];

let training = [
  { id:1, name:"ベンチプレス", part:"胸", weight:40, reps:10, sets:3, doneToday:true, condition:"良い", next:"予定通り", date:today() },
  { id:2, name:"スクワット", part:"脚", weight:50, reps:10, sets:3, doneToday:true, condition:"悪い", next:"セット数を減らす", date:today() },
  { id:3, name:"ラットプルダウン", part:"背中", weight:35, reps:12, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:4, name:"ショルダープレス", part:"肩", weight:10, reps:12, sets:3, doneToday:false, condition:"悪い", next:"もう一度同じ内容", date:today() },
  { id:5, name:"アームカール", part:"腕", weight:8, reps:12, sets:3, doneToday:true, condition:"普通", next:"予定通り", date:today() },
];

// 日付が変わっていたら，「今日やった」を元に戻す（調子と次回の予定は残す）
function resetTrainingIfNewDay() {
  for( let row of training ) {
    if( row.date !== today() ) {
      row.doneToday = false;
      row.date = today();
    }
  }
}

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function trainingFromBody( body ) {
  return {
    name: toText( body.name ),
    part: toText( body.part ),
    weight: toNumber( body.weight ),
    reps: toNumber( body.reps ),
    sets: toNumber( body.sets ),
    doneToday: body.doneToday === "on",    // 今日やったか
    condition: toText( body.condition ),   // 調子（良い・普通・悪い）
    next: toText( body.next ),             // 次回の予定
    date: today(),                         // いつの記録か
  };
}

// 入力チェック（問題があればエラーメッセージの配列を返す）
function checkTraining( data ) {
  const errors = [];
  if( data.name === "" ) errors.push("種目名を入力してください．");
  if( data.part === "" ) errors.push("鍛える部位を入力してください．");
  if( !isNumberAtLeast( data.weight, 0 ) ) errors.push("重量は0以上の数で入力してください．");
  if( !isIntInRange( data.reps, 1, 1000 ) ) errors.push("回数は1〜1000の整数で入力してください．");
  if( !isIntInRange( data.sets, 1, 100 ) ) errors.push("セット数は1〜100の整数で入力してください．");
  if( !CONDITIONS.includes( data.condition ) ) errors.push("調子を選んでください．");
  if( !NEXT_PLANS.includes( data.next ) ) errors.push("次回の予定を選んでください．");
  return errors;
}

// 一覧
app.get("/training", (req, res) => {
  resetTrainingIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  res.render('report/training', { data: training });
});

// Create（新規登録フォーム）※ /training/:number より前に書く
app.get("/training/create", (req, res) => {
  res.redirect('/public/report/training_new.html');
});

// Read（詳細表示）
app.get("/training/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );   // "01" などを数値の 1 にそろえる
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_detail', { number: number, data: training[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/training/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( isValidNumber( training, number ) ) {
    training.splice( number, 1 );
  }
  res.redirect('/training');
});

// Create（新規登録の処理）
app.post("/training", (req, res) => {
  const newdata = trainingFromBody( req.body );
  const errors = checkTraining( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/training' );
  newdata.id = nextId( training );
  training.push( newdata );
  res.redirect('/training');
});

// Edit（編集フォーム）
app.get("/training/edit/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_edit', { number: number, data: training[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/training/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  const newdata = trainingFromBody( req.body );
  const errors = checkTraining( newdata );
  if( errors.length > 0 ) return showErrors( res, errors, '/training' );
  newdata.id = training[ number ].id;
  training[ number ] = newdata;
  res.redirect('/training');
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));
