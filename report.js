"use strict";

// レポート用：基本的なデータ表示のWebアプリ（アニメ・ゲーム・筋トレの3システム）
// 実行方法：node report.js → http://localhost:8080/
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));

// トップページ（3つのシステムへのリンク）
app.get("/", (req, res) => {
  res.render('report/index');
});

// ===== システム1：アニメ視聴記録管理システム =====
let anime = [
  { id:1, title:"鬼滅の刃", year:2019, studio:"ufotable", episodes:26, rating:5 },
  { id:2, title:"進撃の巨人", year:2013, studio:"WIT STUDIO", episodes:25, rating:5 },
  { id:3, title:"呪術廻戦", year:2020, studio:"MAPPA", episodes:24, rating:4 },
  { id:4, title:"SPY×FAMILY", year:2022, studio:"WIT STUDIO / CloverWorks", episodes:25, rating:4 },
  { id:5, title:"ぼっち・ざ・ろっく！", year:2022, studio:"CloverWorks", episodes:12, rating:5 },
  { id:6, title:"葬送のフリーレン", year:2023, studio:"マッドハウス", episodes:28, rating:5 },
];

// 一覧
app.get("/anime", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('report/anime', { data: anime });
});

// 追加（IDは自動で振り，数値の項目は数値に変換する）
app.get("/anime_add", (req, res) => {
  let newdata = {
    id: anime.length + 1,
    title: req.query.title,
    year: Number( req.query.year ),
    studio: req.query.studio,
    episodes: Number( req.query.episodes ),
    rating: Number( req.query.rating ),
  };
  anime.push( newdata );
  res.redirect('/anime');
});

// 詳細
app.get("/anime/:number", (req, res) => {
  const number = req.params.number;
  const detail = anime[ number ];
  if( detail === undefined ) {
    res.status(404).send('その作品は見つかりません．<a href="/anime">一覧に戻る</a>');
    return;
  }
  res.render('report/anime_detail', { data: detail });
});

// ===== システム2：ゲームプレイ記録管理システム =====
let game = [
  { id:1, title:"ゼルダの伝説 ティアーズ オブ ザ キングダム", genre:"アクションアドベンチャー", platform:"Nintendo Switch", hours:120, cleared:true },
  { id:2, title:"スプラトゥーン3", genre:"シューティング", platform:"Nintendo Switch", hours:200, cleared:false },
  { id:3, title:"原神", genre:"RPG", platform:"PC / スマートフォン", hours:300, cleared:false },
  { id:4, title:"マインクラフト", genre:"サンドボックス", platform:"PC", hours:150, cleared:false },
  { id:5, title:"ELDEN RING", genre:"アクションRPG", platform:"PlayStation 5", hours:90, cleared:true },
];

// 一覧
app.get("/game", (req, res) => {
  res.render('report/game', { data: game });
});

// 追加（チェックボックスはチェックされたときだけ "on" が送られる）
app.get("/game_add", (req, res) => {
  let newdata = {
    id: game.length + 1,
    title: req.query.title,
    genre: req.query.genre,
    platform: req.query.platform,
    hours: Number( req.query.hours ),
    cleared: req.query.cleared === "on",
  };
  game.push( newdata );
  res.redirect('/game');
});

// 詳細
app.get("/game/:number", (req, res) => {
  const number = req.params.number;
  const detail = game[ number ];
  if( detail === undefined ) {
    res.status(404).send('そのゲームは見つかりません．<a href="/game">一覧に戻る</a>');
    return;
  }
  res.render('report/game_detail', { data: detail });
});

// ===== システム3：筋トレメニュー管理システム =====
let training = [
  { id:1, name:"ベンチプレス", part:"胸", weight:40, reps:10, sets:3 },
  { id:2, name:"スクワット", part:"脚", weight:50, reps:10, sets:3 },
  { id:3, name:"ラットプルダウン", part:"背中", weight:35, reps:12, sets:3 },
  { id:4, name:"ショルダープレス", part:"肩", weight:10, reps:12, sets:3 },
  { id:5, name:"アームカール", part:"腕", weight:8, reps:12, sets:3 },
];

// 一覧
app.get("/training", (req, res) => {
  res.render('report/training', { data: training });
});

// 追加
app.get("/training_add", (req, res) => {
  let newdata = {
    id: training.length + 1,
    name: req.query.name,
    part: req.query.part,
    weight: Number( req.query.weight ),
    reps: Number( req.query.reps ),
    sets: Number( req.query.sets ),
  };
  training.push( newdata );
  res.redirect('/training');
});

// 詳細
app.get("/training/:number", (req, res) => {
  const number = req.params.number;
  const detail = training[ number ];
  if( detail === undefined ) {
    res.status(404).send('その種目は見つかりません．<a href="/training">一覧に戻る</a>');
    return;
  }
  res.render('report/training_detail', { data: detail });
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));
