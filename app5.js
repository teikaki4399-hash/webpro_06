"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
// 第10回：POSTのリクエストボディ（req.body）を使うために追加
app.use(express.urlencoded({ extended: true }));

// ===== 第8回：京葉線の駅（授業の例） =====
let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  // (1) 登録後は入力画面に戻す（続けて登録しやすい）
  res.redirect('/public/keiyo_add.html');
});

// ===== 第9回：京葉線の駅（一覧表示と詳細表示） =====
let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', {data: station2} );
});

// 第9回 やってみよう(3)：station2へのデータ追加
// /keiyo2/:number より前に書く（"keiyo2_add" は別のURLなので順番の影響はないが，読みやすさのため）
app.get("/keiyo2_add", (req, res) => {
  let id = station2.length + 1;              // IDは自動で振る
  let code = req.query.code;
  let name = req.query.name;
  let change = req.query.change;
  let passengers = Number( req.query.passengers );  // 数値の項目は数値に変換
  let distance = Number( req.query.distance );
  let newdata = { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance };
  station2.push( newdata );
  res.redirect('/keiyo2');                   // 登録後は一覧を表示する
});

// ===== 第10回：keiyo2のCRUD =====
// 番号（配列の添字）が正しいか確認する
function isValidNumber( number ) {
  const n = Number( number );
  return Number.isInteger( n ) && n >= 0 && n < station2.length;
}

// Create（新規登録フォーム）
// /keiyo2/:number より前に書く（逆にすると "create" が :number として扱われる）
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read（詳細表示）
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = Number( req.params.number );
  if( !isValidNumber( number ) ) return res.redirect('/keiyo2');
  const detail = station2[ number ];
  res.render('keiyo2_detail', {number: number, data: detail} );
});

// Delete（詳細ページの「削除」から実行する）
app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = Number( req.params.number );
  if( isValidNumber( number ) ) {
    station2.splice( number, 1 );
  }
  res.redirect('/keiyo2');
});

// Create（新規登録の処理）
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  // 削除後に length + 1 を使うとIDが重複するので，最大のID + 1 にする
  const id = station2.reduce( (max, row) => Math.max( max, row.id ), 0 ) + 1;
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = Number( req.body.passengers );
  const distance = Number( req.body.distance );
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  res.redirect('/keiyo2');
});

// Edit（編集フォーム）
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = Number( req.params.number );
  if( !isValidNumber( number ) ) return res.redirect('/keiyo2');
  const detail = station2[ number ];
  res.render('keiyo2_edit', {number: number, data: detail} );
});

// Update（更新の処理）
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = Number( req.params.number );
  if( !isValidNumber( number ) ) return res.redirect('/keiyo2');
  station2[number].code = req.body.code;
  station2[number].name = req.body.name;
  station2[number].change = req.body.change;
  station2[number].passengers = Number( req.body.passengers );
  station2[number].distance = Number( req.body.distance );
  console.log( station2 );
  res.redirect('/keiyo2');
});

// ===== 第8回 やってみよう(2)(3)：アニメ一覧 =====
let anime = [
  { id:1, title:"鬼滅の刃", year:2019, studio:"ufotable" },
  { id:2, title:"進撃の巨人", year:2013, studio:"WIT STUDIO" },
  { id:3, title:"呪術廻戦", year:2020, studio:"MAPPA" },
  { id:4, title:"SPY×FAMILY", year:2022, studio:"WIT STUDIO / CloverWorks" },
  { id:5, title:"ぼっち・ざ・ろっく！", year:2022, studio:"CloverWorks" },
  { id:6, title:"葬送のフリーレン", year:2023, studio:"マッドハウス" },
];

// 一覧表示
app.get("/anime", (req, res) => {
  res.render('anime', { data: anime });
});

// 追加：IDは自動で振り，登録後は一覧を表示する
app.get("/anime_add", (req, res) => {
  let id = anime.length + 1;
  let title = req.query.title;
  let year = req.query.year;
  let studio = req.query.studio;
  let newdata = { id: id, title: title, year: year, studio: studio };
  anime.push( newdata );
  res.render('anime', { data: anime });
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
app.get("/janken2", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // 勝敗の判定
  if( hand == cpu ) {
    judgement = 'あいこ';
  } else if( (hand=='グー' && cpu=='チョキ') ||
             (hand=='チョキ' && cpu=='パー') ||
             (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  } else {
    judgement = '負け';
  }
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken2', display );
});