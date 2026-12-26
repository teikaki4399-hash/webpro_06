"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  resetGameIfNewDay();
  resetTrainingIfNewDay();
  const todayWeek = WEEK[ new Date().getDay() ];

  const airingToday = [];
  for( let i = 0; i < anime.length; i++ ) {
    if( anime[i].airing && anime[i].weekday === todayWeek ) airingToday.push( { number: i, row: anime[i] } );
  }
  const dailyLeft = [];
  for( let i = 0; i < game.length; i++ ) {
    if( !game[i].daily ) dailyLeft.push( { number: i, row: game[i] } );
  }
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
function isValidNumber( list, number ) {
  return number >= 0 && number < list.length && Math.floor( number ) === number;
}

function nextId( list ) {
  let max = 0;
  for( let row of list ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

function toText( value ) {
  if( value === undefined ) return "";
  return value;
}

function toNumber( value ) {
  if( value === undefined || value === "" ) return NaN;
  return Number( value );
}

function isEmpty( value ) {
  return value === undefined || value === "";
}

function isIntInRange( value, min, max ) {
  return value >= min && value <= max && Math.floor( value ) === value;
}

function isNumberInRange( value, min, max ) {
  return value >= min && value <= max;
}

function inList( list, value ) {
  for( let item of list ) {
    if( item === value ) return true;
  }
  return false;
}

function messageOf( code ) {
  if( code === "add" ) return "登録しました．";
  if( code === "update" ) return "更新しました．";
  if( code === "delete" ) return "削除しました．";
  if( code === "chara_add" ) return "キャラクターを追加しました．";
  if( code === "chara_delete" ) return "キャラクターを削除しました．";
  if( code === "watched" ) return "1話進めました．";
  if( code === "finished" ) return "全話見終わりました．おつかれさまでした．";
  if( code === "play" ) return "30分を記録しました（累計プレイ時間にも足しました）．";
  if( code === "daily" ) return "デイリーを「済み」にしました．";
  if( code === "done" ) return "「今日やった」にしました．";
  return "";
}

function backTo( req, list, number ) {
  if( req.query.from === "top" ) return "/";
  if( req.query.from === "detail" ) return list + "/" + number;
  return list;
}

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

function daysUntil( weekday ) {
  let target = 0;
  for( let i = 0; i < WEEK.length; i++ ) {
    if( WEEK[i] === weekday ) target = i;
  }
  return ( target - new Date().getDay() + 7 ) % 7;
}

function today() {
  const d = new Date();
  return d.getFullYear() + "/" + ( d.getMonth() + 1 ) + "/" + d.getDate();
}

// ---- アニメ ----
const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

let anime = [
  { id:1, title:"生徒会にも穴はある！", year:2026, studio:"パッショーネ", episodes:12, rating:5, watchedEp:11, watchedMin:0, airing:true, weekday:"日", time:"00:30" },
  { id:2, title:"ぐらんぶる Season 3", year:2026, studio:"ゼロジー×セイバーワークス", episodes:12, rating:5, watchedEp:12, watchedMin:0, airing:false, weekday:"", time:"" },
  { id:3, title:"無職転生Ⅲ 〜異世界行ったら本気だす〜", year:2026, studio:"スタジオバインド", episodes:14, rating:5, watchedEp:14, watchedMin:0, airing:false, weekday:"", time:"" },
];

let chara = [
  { id:1, animeId:1, name:"水之江梅", cv:"坂田将吾" },
  { id:2, animeId:1, name:"古都吹寿子", cv:"白石晴香" },
  { id:3, animeId:1, name:"陸奥こまろ", cv:"富田美憂" },
  { id:4, animeId:1, name:"尾鳥たん", cv:"河野ひより" },
  { id:5, animeId:1, name:"照井有栖", cv:"石上静香" },
  { id:6, animeId:1, name:"平塚敏深", cv:"内山夕実" },
  { id:7, animeId:2, name:"北原伊織", cv:"内田雄馬" },
  { id:8, animeId:2, name:"今村耕平", cv:"木村良平" },
  { id:9, animeId:2, name:"古手川千紗", cv:"安済知佳" },
  { id:10, animeId:2, name:"古手川奈々華", cv:"内田真礼" },
  { id:11, animeId:3, name:"ルーデウス・グレイラット", cv:"内山夕実" },
  { id:12, animeId:3, name:"ロキシー・ミグルディア・グレイラット", cv:"小原好美" },
  { id:13, animeId:3, name:"エリス・ボレアス・グレイラット", cv:"加隈亜衣" },
  { id:14, animeId:3, name:"シルフィエット・グレイラット", cv:"茅野愛衣" },
];

function animeNumberOf( id ) {
  for( let i = 0; i < anime.length; i++ ) {
    if( anime[i].id === id ) return i;
  }
  return -1;
}

function charaOf( animeId ) {
  const result = [];
  for( let i = 0; i < chara.length; i++ ) {
    if( chara[i].animeId === animeId ) result.push( { number: i, row: chara[i] } );
  }
  return result;
}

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
  if( !data.airing ) {
    data.weekday = "";
    data.time = "";
  }
  return data;
}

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
  } else if( !bad.episodes && !isIntInRange( data.watchedEp, 0, data.episodes ) ) {
    errors.push("見た話数は0〜話数の範囲の整数で入力してください．");
    bad.watchedEp = true;
  }
  if( isEmpty( body.watchedMin ) ) {
    errors.push("何分まで見たかを入力してください．");
    bad.watchedMin = true;
  } else if( !isIntInRange( data.watchedMin, 0, 180 ) ) {
    errors.push("何分まで見たかは0〜180の整数で入力してください．");
    bad.watchedMin = true;
  } else if( data.watchedEp === 0 && data.watchedMin > 0 ) {
    errors.push("見た話数が0のときは，何分まで見たかを0にしてください．");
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

app.get("/anime", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  let show = req.query.show;
  if( show !== "watching" && show !== "finished" ) show = "all";
  res.render('report/anime', {
    data: anime, show: show, msg: messageOf( req.query.msg ),
    daysUntil: daysUntil
  });
});

app.get("/anime/create", (req, res) => {
  res.render('report/anime_new', { data: { watchedEp: 0, watchedMin: 0 }, errors: [], bad: {} });
});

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

app.get("/anime/chara/create/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_chara_new', {
    number: number, title: anime[ number ].title, data: {}, errors: [], bad: {}
  });
});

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

app.get("/anime/chara/delete/:cnumber", (req, res) => {
  const cnumber = Number( req.params.cnumber );
  if( !isValidNumber( chara, cnumber ) ) return res.redirect('/anime');
  res.render('report/delete', {
    name: chara[ cnumber ].name, id: chara[ cnumber ].id, action: '/anime/chara/delete/' + cnumber,
    cancel: '/anime/' + animeNumberOf( chara[ cnumber ].animeId )
  });
});

app.post("/anime/chara/delete/:cnumber", (req, res) => {
  const cnumber = Number( req.params.cnumber );
  if( !isValidNumber( chara, cnumber ) ) return res.redirect('/anime');
  if( Number( req.body.id ) !== chara[ cnumber ].id ) return res.redirect('/anime');
  const n = animeNumberOf( chara[ cnumber ].animeId );
  chara.splice( cnumber, 1 );
  res.redirect('/anime/' + n + '?msg=chara_delete');
});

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

app.get("/anime/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_detail', {
    number: number, data: anime[ number ], msg: messageOf( req.query.msg ),
    charas: charaOf( anime[ number ].id )
  });
});

app.get("/anime/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/delete', {
    name: anime[ number ].title, id: anime[ number ].id, action: '/anime/delete/' + number,
    cancel: '/anime/' + number
  });
});

app.post("/anime/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  if( Number( req.body.id ) !== anime[ number ].id ) return res.redirect('/anime');
  for( let i = chara.length - 1; i >= 0; i-- ) {
    if( chara[i].animeId === anime[ number ].id ) chara.splice( i, 1 );
  }
  anime.splice( number, 1 );
  res.redirect('/anime?msg=delete');
});

app.post("/anime/watched/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const row = anime[ number ];
  if( row.watchedMin > 0 ) {
    row.watchedMin = 0;
  } else if( row.watchedEp < row.episodes ) {
    row.watchedEp = row.watchedEp + 1;
  }
  if( row.watchedEp >= row.episodes && row.watchedMin === 0 ) {
    return res.redirect( backTo( req, '/anime', number ) + '?msg=finished' );
  }
  res.redirect( backTo( req, '/anime', number ) + '?msg=watched' );
});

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

app.get("/anime/edit/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  res.render('report/anime_edit', {
    number: number, name: anime[ number ].title, data: anime[ number ],
    errors: [], bad: {}
  });
});

app.post("/anime/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( anime, number ) ) return res.redirect('/anime');
  const newdata = animeFromBody( req.body );
  const bad = {};
  const errors = checkAnime( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;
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
  { id:1, title:"にゃんこ大戦争", genre:"シミュレーション", platform:"スマートフォン", hours:317, cleared:false, todayMin:-1, daily:false, memo:"", date:today() },
  { id:2, title:"Pokémon GO", genre:"リアルワールドゲーム", platform:"スマートフォン", hours:0, cleared:false, todayMin:-1, daily:false, memo:"", date:today() },
  { id:3, title:"クラッシュ・ロワイヤル", genre:"リアルタイム対戦カードゲーム", platform:"スマートフォン", hours:0, cleared:false, todayMin:-1, daily:false, memo:"", date:today() },
];

function resetGameIfNewDay() {
  for( let row of game ) {
    if( row.date !== today() ) {
      row.todayMin = -1;
      row.daily = false;
      row.memo = "";
      row.date = today();
    }
  }
}

function isTenth( value ) {
  const t = value * 10;
  const r = Math.floor( t + 0.5 );
  return t - r < 0.000001 && r - t < 0.000001;
}

function gameFromBody( body ) {
  const data = {
    title: toText( body.title ),
    genre: toText( body.genre ),
    platform: toText( body.platform ),
    hours: toNumber( body.hours ),
    cleared: body.cleared === "on",
    todayMin: toNumber( body.todayMin ),
    daily: body.daily === "on",
    memo: toText( body.memo ),
    date: today(),
  };
  if( isEmpty( body.todayMin ) ) data.todayMin = -1;
  return data;
}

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
    errors.push("累計プレイ時間を入力してください．");
    bad.hours = true;
  } else if( !isNumberInRange( data.hours, 0, 100000 ) ) {
    errors.push("累計プレイ時間は0〜100000の数で入力してください．");
    bad.hours = true;
  } else if( !isTenth( data.hours ) ) {
    errors.push("累計プレイ時間は0.1時間刻みで入力してください．");
    bad.hours = true;
  }
  if( !isEmpty( body.todayMin ) && !isIntInRange( data.todayMin, 0, 1440 ) ) {
    errors.push("今日遊んだ時間は0〜1440（分）の整数で入力してください．");
    bad.todayMin = true;
  }
  if( data.memo.length > 100 ) {
    errors.push("今日やったことは100文字以内で入力してください．");
    bad.memo = true;
  }
  return errors;
}

app.get("/game", (req, res) => {
  resetGameIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  let show = req.query.show;
  if( show !== "playing" && show !== "cleared" ) show = "all";
  res.render('report/game', { data: game, show: show, msg: messageOf( req.query.msg ) });
});

app.get("/game/create", (req, res) => {
  res.render('report/game_new', { data: {}, errors: [], bad: {} });
});

app.get("/game/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_detail', { number: number, data: game[ number ], msg: messageOf( req.query.msg ) });
});

app.get("/game/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/delete', {
    name: game[ number ].title, id: game[ number ].id, action: '/game/delete/' + number,
    cancel: '/game/' + number
  });
});

app.post("/game/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  if( Number( req.body.id ) !== game[ number ].id ) return res.redirect('/game');
  game.splice( number, 1 );
  res.redirect('/game?msg=delete');
});

app.post("/game/play/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const row = game[ number ];
  if( row.todayMin === -1 ) row.todayMin = 0;
  row.todayMin = row.todayMin + 30;
  if( row.todayMin > 1440 ) row.todayMin = 1440;
  row.hours = Math.floor( ( row.hours + 0.5 ) * 10 + 0.5 ) / 10;
  res.redirect( backTo( req, '/game', number ) + '?msg=play' );
});

app.post("/game/daily/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  game[ number ].daily = true;
  res.redirect( backTo( req, '/game', number ) + '?msg=daily' );
});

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

app.get("/game/edit/:number", (req, res) => {
  resetGameIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  res.render('report/game_edit', {
    number: number, name: game[ number ].title, data: game[ number ],
    errors: [], bad: {}
  });
});

app.post("/game/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( game, number ) ) return res.redirect('/game');
  const newdata = gameFromBody( req.body );
  const bad = {};
  const errors = checkGame( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;
    input.id = game[ number ].id;
    return res.status(400).render('report/game_edit', {
      number: number, name: game[ number ].title, data: input,
      errors: errors, bad: bad
    });
  }
  if( req.body.date !== today() ) {
    newdata.todayMin = -1;
    newdata.daily = false;
    newdata.memo = "";
  }
  newdata.id = game[ number ].id;
  game[ number ] = newdata;
  res.redirect('/game?msg=update');
});

// ---- 筋トレ ----
const PARTS = ["胸", "背中", "脚", "肩", "腕", "腹", "その他"];
const CONDITIONS = ["良い", "普通", "悪い"];
const NEXT_PLANS = ["予定通り", "もう一度同じ内容", "セット数を減らす"];

let training = [
  { id:1, name:"椅子スクワット", part:"脚", weight:0, reps:12, sets:4, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:2, name:"ブルガリアンスクワット", part:"脚", weight:0, reps:8, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:3, name:"片足ヒップリフト", part:"脚", weight:0, reps:12, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:4, name:"インクラインプッシュアップ（机に手をつく）", part:"胸", weight:0, reps:12, sets:4, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:5, name:"膝つきパイクプッシュアップ", part:"肩", weight:0, reps:6, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:6, name:"YTWレイズ", part:"肩", weight:0, reps:10, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:7, name:"チェアディップス", part:"腕", weight:0, reps:12, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:8, name:"バックエクステンション", part:"背中", weight:0, reps:15, sets:4, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:9, name:"ウォールエンジェル", part:"背中", weight:0, reps:15, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
  { id:10, name:"アブローラー（膝つき）", part:"腹", weight:0, reps:8, sets:3, doneToday:false, condition:"普通", next:"予定通り", date:today() },
];

function resetTrainingIfNewDay() {
  for( let row of training ) {
    if( row.date !== today() ) {
      row.doneToday = false;
      row.date = today();
    }
  }
}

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

app.get("/training", (req, res) => {
  resetTrainingIfNewDay();
  // 本来ならここにDBとのやり取りが入る
  let part = toNumber( req.query.part );
  if( !isValidNumber( PARTS, part ) ) part = -1;
  res.render('report/training', { data: training, parts: PARTS, part: part, msg: messageOf( req.query.msg ) });
});

app.get("/training/create", (req, res) => {
  res.render('report/training_new', { data: {}, errors: [], bad: {} });
});

app.get("/training/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_detail', {
    number: number, data: training[ number ], msg: messageOf( req.query.msg )
  });
});

app.get("/training/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/delete', {
    name: training[ number ].name, id: training[ number ].id, action: '/training/delete/' + number,
    cancel: '/training/' + number
  });
});

app.post("/training/delete/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  if( Number( req.body.id ) !== training[ number ].id ) return res.redirect('/training');
  training.splice( number, 1 );
  res.redirect('/training?msg=delete');
});

app.post("/training/done/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  training[ number ].doneToday = true;
  res.redirect( backTo( req, '/training', number ) + '?msg=done' );
});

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

app.get("/training/edit/:number", (req, res) => {
  resetTrainingIfNewDay();
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  res.render('report/training_edit', {
    number: number, name: training[ number ].name, data: training[ number ],
    errors: [], bad: {}
  });
});

app.post("/training/update/:number", (req, res) => {
  const number = Number( req.params.number );
  if( !isValidNumber( training, number ) ) return res.redirect('/training');
  const newdata = trainingFromBody( req.body );
  const bad = {};
  const errors = checkTraining( newdata, req.body, bad );
  if( errors.length > 0 ) {
    const input = req.body;
    input.id = training[ number ].id;
    return res.status(400).render('report/training_edit', {
      number: number, name: training[ number ].name, data: input,
      errors: errors, bad: bad
    });
  }
  if( req.body.date !== today() ) {
    newdata.doneToday = false;
  }
  newdata.id = training[ number ].id;
  training[ number ] = newdata;
  res.redirect('/training?msg=update');
});

app.listen(8080, () => console.log("Report app listening on port 8080!"));
