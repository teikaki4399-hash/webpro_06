"use strict";

// レポート用（アニメ・ゲーム・筋トレ）
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
// req.body を使うため
app.use(express.urlencoded({ extended: true }));

// トップページ（今日のまとめも表示する）
app.get("/", (req, res) => {
  resetGameIfNewDay();
  resetTrainingIfNewDay();
  const todayWeek = WEEK[ new Date().getDay() ];   // 今日の曜日

  // 今日更新される新番
  // 一覧の何番目か（number）も一緒に入れておき，詳細へのリンクやボタンに使う
  const airingToday = [];
  for( let i = 0; i < anime.length; i++ ) {
    if( anime[i].airing && anime[i].weekday === todayWeek ) airingToday.push( { number: i, row: anime[i] } );
  }
  // デイリーがまだのゲーム
  const dailyLeft = [];
  for( let i = 0; i < game.length; i++ ) {
    if( !game[i].daily ) dailyLeft.push( { number: i, row: game[i] } );
  }
  // 今日まだやっていない筋トレ
  const trainingLeft = [];
  for( let i = 0; i < training.length; i++ ) {
    if( !training[i].doneToday ) trainingLeft.push( { number: i, row: training[i] } );
  }
  res.render('report/index', {
    todayWeek: todayWeek, airingToday: airingToday, dailyLeft: dailyLeft,
    trainingLeft: trainingLeft, msg: messageOf( req.query.msg )
  });
});

// ---- 共通 ----
// 添字が正しいか
function isValidNumber( list, number ) {
  return number >= 0 && number < list.length && Math.floor( number ) === number;
}

// 新しいID（削除してもかぶらないように一番大きいID+1）
function nextId( list ) {
  let max = 0;
  for( let row of list ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

// 文字列で受け取る（送られてこなかったら空文字）
function toText( value ) {
  if( value === undefined ) return "";
  return value;
}

// 数値で受け取る（空欄だと Number("") が0になるのでNaNにする）
function toNumber( value ) {
  if( value === undefined || value === "" ) return NaN;
  return Number( value );
}

// 空欄か（送られてこなかったときも空欄とする）
function isEmpty( value ) {
  return value === undefined || value === "";
}

// 入力チェック用（整数で min〜max か）
function isIntInRange( value, min, max ) {
  return value >= min && value <= max && Math.floor( value ) === value;
}

// 入力チェック用（小数もOKで min〜max か）
function isNumberInRange( value, min, max ) {
  return value >= min && value <= max;
}

// 選択肢の中にあるか
function inList( list, value ) {
  for( let item of list ) {
    if( item === value ) return true;
  }
  return false;
}

// 操作のあとに一覧の上に出すメッセージ（URLの ?msg= で受け取る）
function messageOf( code ) {
  if( code === "add" ) return "登録しました．";
  if( code === "update" ) return "更新しました．";
  if( code === "delete" ) return "削除しました．";
  if( code === "chara_add" ) return "キャラクターを追加しました．";
  if( code === "chara_delete" ) return "キャラクターを削除しました．";
  if( code === "watched" ) return "1話進めました．";
  if( code === "finished" ) return "全話見終わりました．おつかれさまでした．";
  if( code === "play" ) return "30分を記録しました（プレイ時間の合計にも足しました）．";
  if( code === "daily" ) return "デイリーを済みにしました．";
  if( code === "done" ) return "今日やったにしました．";
  return "";
}

// ワンタッチボタンのあとの戻り先
// （?from=top ならトップ，?from=detail なら詳細，それ以外は一覧に戻る）
function backTo( req, list, number ) {
  if( req.query.from === "top" ) return "/";
  if( req.query.from === "detail" ) return list + "/" + number;
  return list;
}

// 曜日（日〜土）
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

// その曜日まであと何日か（今日なら0）
function daysUntil( weekday ) {
  let target = 0;
  for( let i = 0; i < WEEK.length; i++ ) {
    if( WEEK[i] === weekday ) target = i;
  }
  return ( target - new Date().getDay() + 7 ) % 7;
}

// 今日の日付（例：2026/12/6）
function today() {
  const d = new Date();
  return d.getFullYear() + "/" + ( d.getMonth() + 1 ) + "/" + d.getDate();
}


// ---- アニメ ----
// 曜日の選択肢
const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

let anime = [
  { id:1, title:"鬼滅の刃", year:2019, studio:"ufotable", episodes:26, rating:5, watchedEp:26, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:2, title:"進撃の巨人", year:2013, studio:"WIT STUDIO", episodes:25, rating:5, watchedEp:12, watchedMin:15, airing:false, weekday:"", time:"" },
  { id:3, title:"呪術廻戦", year:2020, studio:"MAPPA", episodes:24, rating:4, watchedEp:24, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:4, title:"SPY×FAMILY", year:2022, studio:"WIT STUDIO / CloverWorks", episodes:25, rating:4, watchedEp:8, watchedMin:3, airing:false, weekday:"", time:"" },
  { id:5, title:"ぼっち・ざ・ろっく！", year:2022, studio:"CloverWorks", episodes:12, rating:5, watchedEp:12, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:6, title:"葬送のフリーレン", year:2023, studio:"マッドハウス", episodes:28, rating:5, watchedEp:5, watchedMin:20, airing:true, weekday:"金", time:"23:00" },
];

// アニメのキャラクターと声優（animeId で，どの作品のキャラクターかを表す）
let chara = [
  { id:1, animeId:1, name:"竈門炭治郎", cv:"花江夏樹" },
  { id:2, animeId:1, name:"竈門禰豆子", cv:"鬼頭明里" },
  { id:3, animeId:1, name:"我妻善逸", cv:"下野紘" },
  { id:4, animeId:1, name:"胡蝶しのぶ", cv:"早見沙織" },
  { id:5, animeId:2, name:"エレン・イェーガー", cv:"梶裕貴" },
  { id:6, animeId:2, name:"コニー・スプリンガー", cv:"下野紘" },
  { id:7, animeId:2, name:"ファルコ・グライス", cv:"花江夏樹" },
  { id:8, animeId:4, name:"ロイド・フォージャー", cv:"江口拓也" },
  { id:9, animeId:4, name:"アーニャ・フォージャー", cv:"種﨑敦美" },
  { id:10, animeId:4, name:"ヨル・フォージャー", cv:"早見沙織" },
  { id:11, animeId:6, name:"フリーレン", cv:"種﨑敦美" },
  { id:12, animeId:6, name:"フェルン", cv:"市ノ瀬加那" },
  { id:13, animeId:6, name:"シュタルク", cv:"小林千晃" },
];

// IDから，その作品が anime の何番目かを探す（見つからなければ -1）
function animeNumberOf( id ) {
  for( let i = 0; i < anime.length; i++ ) {
    if( anime[i].id === id ) return i;
  }
  return -1;
}

// その作品のキャラクターを集める（chara の添字も一緒に覚えておく）
function charaOf( animeId ) {
  const result = [];
  for( let i = 0; i < chara.length; i++ ) {
    if( chara[i].animeId === animeId ) result.push( { number: i, row: chara[i] } );
  }
  return result;
}

// フォームの値からデータを作る
function animeFromBody( body ) {
  const data = {
    title: toText( body.title ),
    year: toNumber( body.year ),
    studio: toText( body.studio ),
    episodes: toNumber( body.episodes ),
    rating: toNumber( body.rating ),
    watchedEp: toNumber( body.watchedEp ),
    watchedMin: toNumber( body.watchedMin ),
    airing: body.airing === "on",
    weekday: toText( body.weekday ),
    time: toText( body.time ),
  };
  // 放送中じゃなければ曜日と時刻は消す
  if( !data.airing ) {
    data.weekday = "";
    data.time = "";
  }
  return data;
}

// 入力チェック（間違っている項目は bad に印をつけて，フォームで赤くする）
function checkAnime( data, body, bad ) {
  const errors = [];
  if( data.title === "" ) {
    errors.push("作品名を入力してください．");
    bad.title = true;
  } else if( data.title.length > 100 ) {
    errors.push("作品名は100文字以内で入力してください．");
    bad.title = true;
  }
  if( isEmpty( body.year ) ) {
    errors.push("放送開始年を入力してください．");
    bad.year = true;
  } else if( !isIntInRange( data.year, 1900, 2100 ) ) {
    errors.push("放送開始年は1900〜2100の整数で入力してください．");
    bad.year = true;
  }
  if( data.studio === "" ) {
    errors.push("制作会社を入力してください．");
    bad.studio = true;
  } else if( data.studio.length > 100 ) {
    errors.push("制作会社は100文字以内で入力してください．");
    bad.studio = true;
  }
  if( isEmpty( body.episodes ) ) {
    errors.push("話数を入力してください．");
    bad.episodes = true;
  } else if( !isIntInRange( data.episodes, 1, 10000 ) ) {
    errors.push("話数は1〜10000の整数で入力してください．");
    bad.episodes = true;
  }
  if( isEmpty( body.rating ) ) {
    errors.push("評価を入力してください．");
    bad.rating = true;
  } else if( !isIntInRange( data.rating, 1, 5 ) ) {
    errors.push("評価は1〜5の整数で入力してください．");
    bad.rating = true;
  }
  if( isEmpty( body.watchedEp ) ) {
    errors.push("見た話数を入力してください．");
    bad.watchedEp = true;
  } else if( !isIntInRange( data.watchedEp, 0, data.episodes ) ) {
    errors.push("見た話数は0〜全話数の整数で入力してください．");
    bad.watchedEp = true;
  }
  if( isEmpty( body.watchedMin ) ) {
    errors.push("何分まで見たかを入力してください．");
    bad.watchedMin = true;
  } else if( !isIntInRange( data.watchedMin, 0, 180 ) ) {
    errors.push("何分まで見たかは0〜180の整数で入力してください．");
    bad.watchedMin = true;
  }
  if( data.airing ) {
    if( !inList( WEEKDAYS, data.weekday ) ) {
      errors.push("放送中の作品は，更新される曜日を選んでください．");
      bad.weekday = true;
    }
    if( data.time.length !== 5 || data.time[2] !== ":" ) {
      errors.push("放送中の作品は，更新される時刻を「23:00」の形で入力してください．");
      bad.time = true;
    }
  }
  return errors;
}

// 一覧
app.get("/anime", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  // 絞り込み（?show=watching：見ている途中，?show=finished：見終わった）
  let show = req.query.show;
  if( show !== "watching" && show !== "finished" ) show = "all";
  res.render('report/anime', {
    data: anime, show: show, msg: messageOf( req.query.msg ),
    daysUntil: daysUntil
  });
});

// 新規登録フォーム（/:number より前に書く）
app.get("/anime/create", (req, res) => {
  res.render('report/anime_new', { data: { watchedEp: 0, watchedMin: 0 }, errors: [], bad: {} });
});

// キャラクターの入力チェック
function checkChara( data, bad ) {
  const errors = [];
  if( data.name === "" ) {
    errors.push("キャラクター名を入力してください．");
    bad.name = true;
  } else if( data.name.length > 100 ) {
    errors.push("キャラクター名は100文字以内で入力してください．");
    bad.name = true;
  }
  if( data.cv === "" ) {
    errors.push("声優を入力してください．");
    bad.cv = true;
  } else if( data.cv.length > 100 ) {
    errors.push("声優は100文字以内で入力してください．");
    bad.cv = true;
  }
  return errors;
}

// キャラクターの追加フォーム
app.get("/anime/chara/create/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_chara_new', {
    number: number, title: anime[ number ].title, data: {}, errors: [], bad: {}
  });
});

// キャラクターの追加
app.post("/anime/chara/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const newdata = {
    id: nextId( chara ), animeId: anime[ number ].id,
    name: toText( req.body.name ), cv: toText( req.body.cv )
  };
  const bad = {};
  const errors = checkChara( newdata, bad );
  if( errors.length > 0 ) {
    return res.status(400).render('report/anime_chara_new', {
      number: number, title: anime[ number ].title, data: req.body, errors: errors, bad: bad
    });
  }
  chara.push( newdata );
  res.redirect('/anime/' + number + '?msg=chara_add');
});

// キャラクターの削除の確認
app.get("/anime/chara/delete/:cnumber", (req, res) => {
  const cnumber = Number( req.params.cnumber );
  if( !isValidNumber( chara, cnumber ) ) return res.redirect('/anime');
  res.render('report/delete', {
    name: chara[ cnumber ].name, id: chara[ cnumber ].id, action: '/anime/chara/delete/' + cnumber,
    cancel: '/anime/' + animeNumberOf( chara[ cnumber ].animeId )
  });
});

// キャラクターの削除
app.post("/anime/chara/delete/:cnumber", (req, res) => {
  const cnumber = Number( req.params.cnumber );
  if( !isValidNumber( chara, cnumber ) ) return res.redirect('/anime');
  // 2回押されたときなどに別のキャラクターを消さないように，IDも同じか確かめる
  if( Number( req.body.id ) !== chara[ cnumber ].id ) return res.redirect('/anime');
  const n = animeNumberOf( chara[ cnumber ].animeId );
  chara.splice( cnumber, 1 );
  res.redirect('/anime/' + n + '?msg=chara_delete');
});

// 声優ページ（そのキャラクターの声優が演じたキャラクターを，登録した全作品から集める）
app.get("/anime/voice/:cnumber", (req, res) => {
  const cnumber = Number( req.params.cnumber );
  if( !isValidNumber( chara, cnumber ) ) return res.redirect('/anime');
  const cv = chara[ cnumber ].cv;
  const list = [];
  for( let i = 0; i < chara.length; i++ ) {
    if( chara[i].cv !== cv ) continue;
    const n = animeNumberOf( chara[i].animeId );
    if( n === -1 ) continue;
    list.push( { animeNumber: n, title: anime[ n ].title, name: chara[i].name } );
  }
  res.render('report/anime_voice', { cv: cv, list: list, from: animeNumberOf( chara[ cnumber ].animeId ) });
});

// 詳細
app.get("/anime/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_detail', {
    number: number, data: anime[ number ], msg: messageOf( req.query.msg ),
    charas: charaOf( anime[ number ].id )
  });
});

// 削除の確認
app.get("/anime/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/delete', {
    name: anime[ number ].title, id: anime[ number ].id, action: '/anime/delete/' + number,
    cancel: '/anime/' + number
  });
});

// 削除
app.post("/anime/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  // 2回押されたときなどに別のデータを消さないように，IDも同じか確かめる
  if( Number( req.body.id ) !== anime[ number ].id ) return res.redirect('/anime');
  // その作品のキャラクターも消す（後ろから見ていくと，splice しても添字がずれない）
  for( let i = chara.length - 1; i >= 0; i-- ) {
    if( chara[i].animeId === anime[ number ].id ) chara.splice( i, 1 );
  }
  anime.splice( number, 1 );
  res.redirect('/anime?msg=delete');
});

// 1話見た（一覧のボタン）
app.post("/anime/watched/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const row = anime[ number ];
  if( row.watchedMin > 0 ) {
    // 途中まで見ていた話を見終わった
    row.watchedMin = 0;
  } else if( row.watchedEp < row.episodes ) {
    row.watchedEp = row.watchedEp + 1;
  }
  // 最後の話まで見終わったら，特別なメッセージにする
  if( row.watchedEp >= row.episodes && row.watchedMin === 0 ) {
    return res.redirect( backTo( req, '/anime', number ) + '?msg=finished' );
  }
  res.redirect( backTo( req, '/anime', number ) + '?msg=watched' );
});

// 新規登録
app.post("/anime", (req, res) => {
  const newdata = animeFromBody( req.body );
  const bad = {};
  const errors = checkAnime( newdata, req.body, bad );
  if( errors.length > 0 ) {
    return res.status(400).render('report/anime_new', { data: req.body, errors: errors, bad: bad });
  }
  newdata.id = nextId( anime );
  anime.push( newdata );
  res.redirect('/anime?msg=add');
});

// 編集フォーム
app.get("/anime/edit/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_edit', {
    number: number, name: anime[ number ].title, data: anime[ number ],
    errors: [], bad: {}
  });
});

// 更新（IDはそのまま）
app.post("/anime/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const newdata = animeFromBody( req.body );
  const bad = {};
  const errors = checkAnime( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;   // 入力した値をそのままフォームに戻す
    input.id = anime[ number ].id;
    return res.status(400).render('report/anime_edit', {
      number: number, name: anime[ number ].title, data: input,
      errors: errors, bad: bad
    });
  }
  newdata.id = anime[ number ].id;
  anime[ number ] = newdata;
  res.redirect('/anime?msg=update');
});

// ---- ゲーム ----
let game = [
  { id:1, title:"ゼルダの伝説 ティアーズ オブ ザ キングダム", genre:"アクションアドベンチャー", platform:"Nintendo Switch", hours:120, cleared:true, todayMin:0, daily:false, memo:"", date:today() },
  { id:2, title:"スプラトゥーン3", genre:"シューティング", platform:"Nintendo Switch", hours:200, cleared:false, todayMin:45, daily:true, memo:"バトルを5回", date:today() },
  { id:3, title:"原神", genre:"RPG", platform:"PC / スマートフォン", hours:300, cleared:false, todayMin:30, daily:true, memo:"デイリー任務と樹脂消費", date:today() },
  { id:4, title:"マインクラフト", genre:"サンドボックス", platform:"PC", hours:150, cleared:false, todayMin:0, daily:false, memo:"", date:today() },
  { id:5, title:"ELDEN RING", genre:"アクションRPG", platform:"PlayStation 5", hours:90, cleared:true, todayMin:0, daily:false, memo:"", date:today() },
];

// 日付が変わったら今日の記録をリセット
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

// フォームの値からデータを作る
function gameFromBody( body ) {
  return {
    title: toText( body.title ),
    genre: toText( body.genre ),
    platform: toText( body.platform ),
    hours: toNumber( body.hours ),
    cleared: body.cleared === "on",  // チェックしたときだけ "on" が来る
    todayMin: toNumber( body.todayMin ),
    daily: body.daily === "on",
    memo: toText( body.memo ),
    date: today(),
  };
}

// 入力チェック
function checkGame( data, body, bad ) {
  const errors = [];
  if( data.title === "" ) {
    errors.push("タイトルを入力してください．");
    bad.title = true;
  } else if( data.title.length > 100 ) {
    errors.push("タイトルは100文字以内で入力してください．");
    bad.title = true;
  }
  if( data.genre === "" ) {
    errors.push("ジャンルを入力してください．");
    bad.genre = true;
  } else if( data.genre.length > 100 ) {
    errors.push("ジャンルは100文字以内で入力してください．");
    bad.genre = true;
  }
  if( data.platform === "" ) {
    errors.push("対応機種を入力してください．");
    bad.platform = true;
  } else if( data.platform.length > 100 ) {
    errors.push("対応機種は100文字以内で入力してください．");
    bad.platform = true;
  }
  if( isEmpty( body.hours ) ) {
    errors.push("プレイ時間を入力してください．");
    bad.hours = true;
  } else if( !isNumberInRange( data.hours, 0, 100000 ) ) {
    errors.push("プレイ時間は0〜100000の数で入力してください．");
    bad.hours = true;
  }
  if( isEmpty( body.todayMin ) ) {
    errors.push("今日遊んだ時間を入力してください．");
    bad.todayMin = true;
  } else if( !isIntInRange( data.todayMin, 0, 1440 ) ) {
    errors.push("今日遊んだ時間は0〜1440（分）の整数で入力してください．");
    bad.todayMin = true;
  }
  if( data.memo.length > 100 ) {
    errors.push("今日やったことは100文字以内で入力してください．");
    bad.memo = true;
  }
  return errors;
}

// 一覧
app.get("/game", (req, res) => {
  resetGameIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  // 絞り込み（?show=playing：未クリア，?show=cleared：クリア済み）
  let show = req.query.show;
  if( show !== "playing" && show !== "cleared" ) show = "all";
  res.render('report/game', { data: game, show: show, msg: messageOf( req.query.msg ) });
});

// 新規登録フォーム（/:number より前に書く）
app.get("/game/create", (req, res) => {
  res.render('report/game_new', { data: { todayMin: 0 }, errors: [], bad: {} });
});

// 詳細
app.get("/game/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_detail', { number: number, data: game[ number ], msg: messageOf( req.query.msg ) });
});

// 削除の確認
app.get("/game/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/delete', {
    name: game[ number ].title, id: game[ number ].id, action: '/game/delete/' + number,
    cancel: '/game/' + number
  });
});

// 削除
app.post("/game/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  // 2回押されたときなどに別のデータを消さないように，IDも同じか確かめる
  if( Number( req.body.id ) !== game[ number ].id ) return res.redirect('/game');
  game.splice( number, 1 );
  res.redirect('/game?msg=delete');
});

// +30分（一覧のボタン）：今日遊んだ時間と，プレイ時間の合計の両方に足す
app.post("/game/play/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const row = game[ number ];
  row.todayMin = row.todayMin + 30;
  if( row.todayMin > 1440 ) row.todayMin = 1440;
  // 0.5時間を足す（小数の誤差が出ないように，0.1時間の単位にそろえる）
  row.hours = Math.floor( ( row.hours + 0.5 ) * 10 + 0.5 ) / 10;
  res.redirect( backTo( req, '/game', number ) + '?msg=play' );
});

// デイリー済みにする（一覧のボタン）
app.post("/game/daily/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  game[ number ].daily = true;
  res.redirect( backTo( req, '/game', number ) + '?msg=daily' );
});

// 新規登録
app.post("/game", (req, res) => {
  const newdata = gameFromBody( req.body );
  const bad = {};
  const errors = checkGame( newdata, req.body, bad );
  if( errors.length > 0 ) {
    return res.status(400).render('report/game_new', { data: req.body, errors: errors, bad: bad });
  }
  newdata.id = nextId( game );
  game.push( newdata );
  res.redirect('/game?msg=add');
});

// 編集フォーム
app.get("/game/edit/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_edit', {
    number: number, name: game[ number ].title, data: game[ number ],
    errors: [], bad: {}
  });
});

// 更新（IDはそのまま）
app.post("/game/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const newdata = gameFromBody( req.body );
  const bad = {};
  const errors = checkGame( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;   // 入力した値をそのままフォームに戻す
    input.id = game[ number ].id;
    return res.status(400).render('report/game_edit', {
      number: number, name: game[ number ].title, data: input,
      errors: errors, bad: bad
    });
  }
  newdata.id = game[ number ].id;
  game[ number ] = newdata;
  res.redirect('/game?msg=update');
});

// ---- 筋トレ ----
// 選択肢
const PARTS = ["胸", "背中", "脚", "肩", "腕", "腹", "その他"];
const CONDITIONS = ["良い", "普通", "悪い"];
const NEXT_PLANS = ["予定通り", "もう一度同じ内容", "セット数を減らす"];

let training = [
  { id:1, name:"ベンチプレス", part:"胸", weight:40, reps:10, sets:3, doneToday:true, condition:"良い", next:"予定通り", date:today() },
  { id:2, name:"スクワット", part:"脚", weight:50, reps:10, sets:3, doneToday:true, condition:"悪い", next:"セット数を減らす", date:today() },
  { id:3, name:"ラットプルダウン", part:"背中", weight:35, reps:12, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:4, name:"ショルダープレス", part:"肩", weight:10, reps:12, sets:3, doneToday:false, condition:"悪い", next:"もう一度同じ内容", date:today() },
  { id:5, name:"アームカール", part:"腕", weight:8, reps:12, sets:3, doneToday:true, condition:"普通", next:"予定通り", date:today() },
];

// 日付が変わったら「今日やった」をリセット（調子と次回はそのまま）
function resetTrainingIfNewDay() {
  for( let row of training ) {
    if( row.date !== today() ) {
      row.doneToday = false;
      row.date = today();
    }
  }
}

// フォームの値からデータを作る
function trainingFromBody( body ) {
  return {
    name: toText( body.name ),
    part: toText( body.part ),
    weight: toNumber( body.weight ),
    reps: toNumber( body.reps ),
    sets: toNumber( body.sets ),
    doneToday: body.doneToday === "on",
    condition: toText( body.condition ),
    next: toText( body.next ),
    date: today(),
  };
}

// 入力チェック
function checkTraining( data, body, bad ) {
  const errors = [];
  if( data.name === "" ) {
    errors.push("種目名を入力してください．");
    bad.name = true;
  } else if( data.name.length > 100 ) {
    errors.push("種目名は100文字以内で入力してください．");
    bad.name = true;
  }
  if( !inList( PARTS, data.part ) ) {
    errors.push("鍛える部位を選んでください．");
    bad.part = true;
  }
  if( isEmpty( body.weight ) ) {
    errors.push("重量を入力してください．");
    bad.weight = true;
  } else if( !isNumberInRange( data.weight, 0, 1000 ) ) {
    errors.push("重量は0〜1000の数で入力してください．");
    bad.weight = true;
  }
  if( isEmpty( body.reps ) ) {
    errors.push("回数を入力してください．");
    bad.reps = true;
  } else if( !isIntInRange( data.reps, 1, 1000 ) ) {
    errors.push("回数は1〜1000の整数で入力してください．");
    bad.reps = true;
  }
  if( isEmpty( body.sets ) ) {
    errors.push("セット数を入力してください．");
    bad.sets = true;
  } else if( !isIntInRange( data.sets, 1, 100 ) ) {
    errors.push("セット数は1〜100の整数で入力してください．");
    bad.sets = true;
  }
  if( !inList( CONDITIONS, data.condition ) ) {
    errors.push("調子を選んでください．");
    bad.condition = true;
  }
  if( !inList( NEXT_PLANS, data.next ) ) {
    errors.push("次回の予定を選んでください．");
    bad.next = true;
  }
  return errors;
}

// 一覧
app.get("/training", (req, res) => {
  resetTrainingIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  // 部位で絞り込み（?part=0 なら PARTS の0番目の「胸」だけ．なければすべて）
  let part = toNumber( req.query.part );
  if( !isValidNumber( PARTS, part ) ) part = -1;
  res.render('report/training', { data: training, parts: PARTS, part: part, msg: messageOf( req.query.msg ) });
});

// 新規登録フォーム（/:number より前に書く）
app.get("/training/create", (req, res) => {
  res.render('report/training_new', { data: {}, errors: [], bad: {} });
});

// 詳細
app.get("/training/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_detail', {
    number: number, data: training[ number ], msg: messageOf( req.query.msg )
  });
});

// 削除の確認
app.get("/training/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/delete', {
    name: training[ number ].name, id: training[ number ].id, action: '/training/delete/' + number,
    cancel: '/training/' + number
  });
});

// 削除
app.post("/training/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  // 2回押されたときなどに別のデータを消さないように，IDも同じか確かめる
  if( Number( req.body.id ) !== training[ number ].id ) return res.redirect('/training');
  training.splice( number, 1 );
  res.redirect('/training?msg=delete');
});

// 今日やった（一覧のボタン）
app.post("/training/done/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  training[ number ].doneToday = true;
  res.redirect( backTo( req, '/training', number ) + '?msg=done' );
});

// 新規登録
app.post("/training", (req, res) => {
  const newdata = trainingFromBody( req.body );
  const bad = {};
  const errors = checkTraining( newdata, req.body, bad );
  if( errors.length > 0 ) {
    return res.status(400).render('report/training_new', { data: req.body, errors: errors, bad: bad });
  }
  newdata.id = nextId( training );
  training.push( newdata );
  res.redirect('/training?msg=add');
});

// 編集フォーム
app.get("/training/edit/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_edit', {
    number: number, name: training[ number ].name, data: training[ number ],
    errors: [], bad: {}
  });
});

// 更新（IDはそのまま）
app.post("/training/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  const newdata = trainingFromBody( req.body );
  const bad = {};
  const errors = checkTraining( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;   // 入力した値をそのままフォームに戻す
    input.id = training[ number ].id;
    return res.status(400).render('report/training_edit', {
      number: number, name: training[ number ].name, data: input,
      errors: errors, bad: bad
    });
  }
  newdata.id = training[ number ].id;
  training[ number ] = newdata;
  res.redirect('/training?msg=update');
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));
