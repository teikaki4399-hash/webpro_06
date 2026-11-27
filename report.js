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

// ===== システム1：アニメ視聴記録管理システム =====
let anime = [
  { id:1, title:"鬼滅の刃", year:2019, studio:"ufotable", episodes:26, rating:5 },
  { id:2, title:"進撃の巨人", year:2013, studio:"WIT STUDIO", episodes:25, rating:5 },
  { id:3, title:"呪術廻戦", year:2020, studio:"MAPPA", episodes:24, rating:4 },
  { id:4, title:"SPY×FAMILY", year:2022, studio:"WIT STUDIO / CloverWorks", episodes:25, rating:4 },
  { id:5, title:"ぼっち・ざ・ろっく！", year:2022, studio:"CloverWorks", episodes:12, rating:5 },
  { id:6, title:"葬送のフリーレン", year:2023, studio:"マッドハウス", episodes:28, rating:5 },
];

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function animeFromBody( body ) {
  return {
    title: body.title,
    year: Number( body.year ),
    studio: body.studio,
    episodes: Number( body.episodes ),
    rating: Number( body.rating ),
  };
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
  const number = req.params.number;
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_detail', { id: number, data: anime[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/anime/delete/:number", (req, res) => {
  if( isValidNumber( anime, req.params.number ) ) {
    anime.splice( req.params.number, 1 );
  }
  res.redirect('/anime');
});

// Create（新規登録の処理）
app.post("/anime", (req, res) => {
  const newdata = animeFromBody( req.body );
  newdata.id = nextId( anime );
  anime.push( newdata );
  res.redirect('/anime');
});

// Edit（編集フォーム）
app.get("/anime/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_edit', { id: number, data: anime[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/anime/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const newdata = animeFromBody( req.body );
  newdata.id = anime[ number ].id;
  anime[ number ] = newdata;
  res.redirect('/anime');
});

// ===== システム2：ゲームプレイ記録管理システム =====
let game = [
  { id:1, title:"ゼルダの伝説 ティアーズ オブ ザ キングダム", genre:"アクションアドベンチャー", platform:"Nintendo Switch", hours:120, cleared:true },
  { id:2, title:"スプラトゥーン3", genre:"シューティング", platform:"Nintendo Switch", hours:200, cleared:false },
  { id:3, title:"原神", genre:"RPG", platform:"PC / スマートフォン", hours:300, cleared:false },
  { id:4, title:"マインクラフト", genre:"サンドボックス", platform:"PC", hours:150, cleared:false },
  { id:5, title:"ELDEN RING", genre:"アクションRPG", platform:"PlayStation 5", hours:90, cleared:true },
];

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function gameFromBody( body ) {
  return {
    title: body.title,
    genre: body.genre,
    platform: body.platform,
    hours: Number( body.hours ),
    cleared: body.cleared === "on",   // チェックボックスはチェックされたときだけ "on" が送られる
  };
}

// 一覧
app.get("/game", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('report/game', { data: game });
});

// Create（新規登録フォーム）※ /game/:number より前に書く
app.get("/game/create", (req, res) => {
  res.redirect('/public/report/game_new.html');
});

// Read（詳細表示）
app.get("/game/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_detail', { id: number, data: game[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/game/delete/:number", (req, res) => {
  if( isValidNumber( game, req.params.number ) ) {
    game.splice( req.params.number, 1 );
  }
  res.redirect('/game');
});

// Create（新規登録の処理）
app.post("/game", (req, res) => {
  const newdata = gameFromBody( req.body );
  newdata.id = nextId( game );
  game.push( newdata );
  res.redirect('/game');
});

// Edit（編集フォーム）
app.get("/game/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_edit', { id: number, data: game[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/game/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const newdata = gameFromBody( req.body );
  newdata.id = game[ number ].id;
  game[ number ] = newdata;
  res.redirect('/game');
});

// ===== システム3：筋トレメニュー管理システム =====
let training = [
  { id:1, name:"ベンチプレス", part:"胸", weight:40, reps:10, sets:3 },
  { id:2, name:"スクワット", part:"脚", weight:50, reps:10, sets:3 },
  { id:3, name:"ラットプルダウン", part:"背中", weight:35, reps:12, sets:3 },
  { id:4, name:"ショルダープレス", part:"肩", weight:10, reps:12, sets:3 },
  { id:5, name:"アームカール", part:"腕", weight:8, reps:12, sets:3 },
];

// フォームの入力からデータを作る（数値の項目は数値に変換する）
function trainingFromBody( body ) {
  return {
    name: body.name,
    part: body.part,
    weight: Number( body.weight ),
    reps: Number( body.reps ),
    sets: Number( body.sets ),
  };
}

// 一覧
app.get("/training", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('report/training', { data: training });
});

// Create（新規登録フォーム）※ /training/:number より前に書く
app.get("/training/create", (req, res) => {
  res.redirect('/public/report/training_new.html');
});

// Read（詳細表示）
app.get("/training/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_detail', { id: number, data: training[ number ] });
});

// Delete（詳細ページの「削除」から実行する）
app.get("/training/delete/:number", (req, res) => {
  if( isValidNumber( training, req.params.number ) ) {
    training.splice( req.params.number, 1 );
  }
  res.redirect('/training');
});

// Create（新規登録の処理）
app.post("/training", (req, res) => {
  const newdata = trainingFromBody( req.body );
  newdata.id = nextId( training );
  training.push( newdata );
  res.redirect('/training');
});

// Edit（編集フォーム）
app.get("/training/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_edit', { id: number, data: training[ number ] });
});

// Update（更新の処理）※IDは変更しない
app.post("/training/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  const newdata = trainingFromBody( req.body );
  newdata.id = training[ number ].id;
  training[ number ] = newdata;
  res.redirect('/training');
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));
