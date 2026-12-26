// 架空の販売資料。判定に渡す説明文は画像の描画と切り離す。
export const listings = [
  ['estate', '全6区画の分譲地', '全体区画図'],
  ['corner', '角地の寸法図', '敷地図'],
  ['flag', '旗竿地を含む2区画', '土地の区画図'],
  ['river', '緑道沿いの3区画', '販売区画図'],
  ['rooms', '住戸の間取り', '参考間取り図'],
  ['access', '駅からの経路', '現地案内図'],
];

// 840 × 560 の共通用紙に描き、利用者の画像と同じ RGBA で判定する。
export function drawListing(ctx, mode) {
  const ink = mode === 'corner' ? '#202020' : '#223943';
  const road = '#e6ebee', white = '#ffffff', green = '#276954';
  function path(points, fill, width = 2, stroke = ink) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (width) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function box(x, y, w, h, fill, width = 2) {
    path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], fill, width);
  }
  function text(label, x, y, size = 22, weight = 500, color = ink, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = weight + ' ' + size + 'px "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }
  function dot(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function north(x, y) {
    text('N', x, y - 36, 21, 700);
    path([[x,y-19],[x-14,y+29],[x,y+19],[x+14,y+29]], white);
    path([[x,y-19],[x-14,y+29],[x,y+19]], ink, 0);
  }
  function lot(label, area, x, y, color = green) {
    text(label, x, y - 23, 27, 700, color);
    text(area + ' ㎡', x, y + 13, 24, 600);
    text('約' + (area * 0.3025).toFixed(2) + '坪', x, y + 44, 18);
  }
  function tree(x, y) {
    dot(x, y, 16, '#7caa75');
    dot(x-5, y-4, 12, '#a9ca87');
    dot(x+7, y-6, 8, '#91b771');
  }
  const up = -Math.PI / 2;
  box(0, 0, 840, 560, white, 0);
  if (mode === 'estate') {
    box(0, 232, 840, 96, road, 0);
    box(59, 0, 102, 560, road, 0);
    text('公道  幅員 6.0 m', 109, 124, 21, 600, ink, up);
    text('開発道路　幅員 5.0 m', 449, 280, 24, 600);
    north(795, 90);
    for (let i = 0; i < 6; i++) {
      const x = 161 + i%3 * 195, y = i < 3 ? 32 : 328;
      const sold = i === 1 || i === 5;
      const corners = [[x,y],[x+195,y],[x+195,y+200],[x,y+200]];
      if (i === 0) corners.splice(3,1,[x+20,y+200],[x,y+180]);
      if (i === 3) corners.splice(0,1,[x,y+20],[x+20,y]);
      path(corners, sold ? '#f5f4ee' : i < 3 ? '#d8efe3' : '#ffebc5', 3);
      text(i%3 ? '10.20' : '9.15', x+98, y+(i<3?181:20), 17);
      text('10.50', x+177, y+100, 16, 500, ink, up);
      if (sold) {
        text((i+1)+'号地', x+94, y+75, 25, 700);
        box(x+35,y+101,120,40,'#ad5343',0);
        text('成 約 済', x+95, y+122, 20, 700, white);
      } else lot((i+1)+'号地', i%3 ? '107.10' : '106.55', x+92, y+(i<3?86:104));
    }
    for (const y of [55,99,143,377,421,465,509]) tree(30,y);
    path([[59,0],[59,560]], null, 2, '#809098');
    text('単位：m', 779, 545, 16);
  } else if (mode === 'corner') {
    // 道路に接する二辺と隅切りを示す白黒図。
    path([[70,0],[210,0],[210,371],[259,420],[840,420],[840,540],[70,540]], '#efefef', 0);
    path([[70,0],[70,540],[840,540]], null);
    path([[210,0],[210,371],[259,420],[840,420]], null);
    const corners = [[210,60],[690,60],[642,420],[259,420],[210,371]];
    path(corners, white, 4);
    for (const [x,y] of corners) { dot(x,y,6,ink); dot(x,y,3,white); }
    text('隣　地',450,30);
    text('隣　地',740,262,22,500,ink,up);
    text('公道　幅員 約 4.7 m',140,230,24,500,ink,up);
    text('公道　幅員 約 4.0 m',456,480,24,600);
    text('16.00 m',450,88);
    text('12.11 m',632,239,21,500,ink,up+0.133);
    text('12.77 m',450,390);
    text('10.37 m',238,217,21,500,ink,up);
    text('2.31 m',263,363,18,500,ink,0.785);
    text('売　地',436,180,32,700);
    text('181.07 ㎡',436,237,42,700);
    text('（約54.77坪）',436,288,23);
    north(765,90);
  } else if (mode === 'flag') {
    north(757,102);
    box(0,435,840,105,road,0);
    path([[0,435],[840,435]],null);
    path([[0,540],[840,540]],null);
    text('市道　幅員 6.0 m',420,487,24,600);
    path([[126,33],[686,33],[686,435],[626,435],[626,237],[126,237]],'#d9eaf7',3);
    box(126,237,500,198,'#f9e8c8',3);
    lot('B 区画','315.30',403,128,'#275881');
    lot('A 区画','247.50',375,324,'#895222');
    text('28.00 m',406,56,18);
    text('25.00 m',375,409,18);
    text('10.20 m',100,136,18,500,ink,up);
    text('9.90 m',100,337,18,500,ink,up);
    text('20.10 m',714,232,18,500,ink,up);
    text('専用通路',656,322,21,600,ink,up);
    path([[630,395],[682,395]],null);
    text('3.0 m',656,417,17,700);
    text('隣地',44,230,21,500,ink,up);
  } else if (mode === 'river') {
    box(0,0,840,83,'#dcebd2',0);
    box(0,22,840,34,'#f7f6e9',0);
    for (const x of [26,82,162,216,633,697,761,812]) tree(x,24);
    text('さくら緑道',420,40,21,700,green);
    path([[0,490],[840,371],[840,483],[0,602]],road,0);
    path([[0,490],[840,371]],null);
    path([[0,602],[840,483]],null);
    text('南側道路　約 5.5 m',446,483,24,600,ink,-0.141);
    north(787,163);
    for(let i=0;i<3;i++){
      const x = 84+i*224, y = 490-x*119/840;
      path([[x,83],[x+224,83],[x+224,y-31.733],[x,y]],['#fde2d7','#fff0bb','#d9efe2'][i],3);
      lot('第'+(i+1)+'区画',['212.37','194.60','176.83'][i],x+112,258-i*15);
      text('11.20 m',x+112,110,19);
      text('11.31 m',x+112,y-43,19,500,ink,-0.141);
    }
  } else if (mode === 'rooms') {
    north(774,115);
    box(126,462,563,64,road);
    text('バルコニー',407,495,20);
    box(126,44,563,418,'#fff1d8',6);
    box(126,44,181,206,'#fae0ca',5);
    box(307,44,102,147,'#fffcf5',5);
    box(409,44,79,147,'#d7edf7',5);
    box(488,44,94,147,'#d7edf7',5);
    box(582,44,107,147,'#d7edf7',5);
    box(126,250,181,212,'#fae0ca',5);
    box(126,216,181,34,'#e0caaf',3);
    box(126,250,181,34,'#e0caaf',3);
    text('洋室',215,113,24,700);
    text('5.5帖',215,150);
    text('収納',215,232,18);
    text('収納',215,268,18);
    text('洋室',215,350,24,700);
    text('6.0帖',215,385);
    text('玄関',358,125,20);
    text('WC',449,120,19);
    text('洗面',535,120,20);
    box(598,61,76,47,white);
    text('浴室',637,144,20);
    // 玄関、廊下と水回りの開口部。
    box(327,39,60,11,white);
    for (const x of [328,425,506]) box(x,185,52,12,'#fff1d8',0);
    box(576,122,12,52,'#d7edf7',0);
    box(451,223,204,53,white);
    box(474,233,60,31,road);
    for(const x of [594,623])dot(x,249,11,ink);
    text('LDK',494,346,34,700);
    text('15.0帖',494,386,25);
    for (const x of [152,355,529]) box(x,456,130,12,white,2);
    for(const y of [149,297]){
      box(300,y,14,55,'#fff1d8',0);
      ctx.beginPath();ctx.moveTo(307,y);ctx.lineTo(252,y);
      ctx.arc(307,y,55,Math.PI,Math.PI/2,true);ctx.lineWidth=2;ctx.stroke();
    }
  } else if (mode === 'access') {
    box(0,0,840,560,'#f3f0e7',0);
    for(const x of [115,310,535,728])path([[x,0],[x,560]],null,35,white);
    for(const y of [84,268,423])path([[0,y],[840,y]],null,38,white);
    box(552,104,158,145,'#c3e0ba',0);
    text('中央公園',630,179,23,600,green);
    path([[0,501],[840,501]],null,18);
    ctx.setLineDash([15,12]);path([[0,501],[840,501]],null,10,white);ctx.setLineDash([]);
    box(36,465,221,65,ink);
    text('あおば駅',147,498,27,700,white);
    path([[115,460],[115,423],[310,423],[310,268],[535,268],[535,142]],null,11,'#ce5237');
    dot(535,142,16,'#ce5237');
    box(361,104,142,78,'#ce5237',0);
    text('現 地',432,142,28,700,white);
    text('小学校',206,353,24,600);
    text('スーパー',420,352,23);
    text('郵便局',627,349,23);
    text('駅前通り',209,267,18);
    north(793,133);
  }
}
