// size: 2000x1200
// out: images/stage1/where_filters/01_and_before_or.png
// Reader gets: without parentheses the Hanoi listings never meet the price test.
const box=(x,y,w,h,a,b)=>{rect(x,y,w,h);text(a,x+w/2,y+55,38);text(b,x+w/2,y+110,40);};
line(1000,60,1000,1120,{stroke:GREY,strokeWidth:2});
[[0,'without parentheses'],[1000,'with parentheses']].forEach(([o,t],i)=>{
  text(t,o+500,70,54);
  text(i?'(city_id = 1 OR city_id = 2) AND price < 50':'city_id = 1 OR city_id = 2 AND price < 50',o+500,135,38);
  box(o+40,190,450,140,'city 1, Hanoi','42  35  88  29.50  24');
  box(o+540,190,420,140,'city 2, HCMC','48  75  75  18');
});
// left: Hanoi skips the sieve
box(540,520,420,140,'the sieve','price < 50 ?');
arrow([[750,340],[752,420],[750,510]]);
arrow([[265,340],[255,560],[280,760],[320,840]],{stroke:BLUE});
text('no price test',285,540,36,'start',BLUE);
arrow([[750,670],[700,760],[640,840]]);
highlight(410,985,180,52);
box(100,850,800,200,'kept: 7 rows','42  35  29.50  24  48  18');
text('and 88.00',500,1025,40);
// right: both go through
box(1270,520,460,140,'the sieve','price < 50 ?');
arrow([[1265,340],[1300,430],[1400,510]]);
arrow([[1750,340],[1700,430],[1600,510]]);
arrow([[1500,670],[1505,750],[1500,840]]);
box(1100,850,800,200,'kept: 6 rows','42  35  29.50  24  48  18');
text('price under 50 for both cities',1500,1095,36);
signature();
