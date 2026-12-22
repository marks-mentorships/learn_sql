// size: 2000x1200
// out: images/stage1/select_from/01_four_steps.png
// Reader gets: pick columns, sort with a tie-breaker, then keep the first 5 rows.
const table=(x,y,widths,rows,size=34)=>{const h=52,w=widths.reduce((a,b)=>a+b,0);
  rows.forEach((r,i)=>{let cx=x;r.forEach((v,j)=>{text(v,cx+14,y+i*h+38,size,'start',i?INK:GREY);cx+=widths[j];});});
  line(x,y+h,x+w,y+h,{strokeWidth:4});rect(x,y,w,rows.length*h);
  let cx=x;widths.slice(0,-1).forEach(d=>{cx+=d;line(cx,y,cx,y+rows.length*h,{strokeWidth:2});});};
// 1
text('1. all of listings',60,70,46,'start');
table(60,100,[70,130,430,130,80],[['id','city_id','title','price','...'],['1','1','Old Quarter Loft','42.00','...'],['2','1','Lakeside Room','35.00','...'],['3','1','West Lake Family House','88.00','...']]);
text('... 24 rows, 7 columns',60,355,34,'start',GREY);
arrow([[965,200],[995,192],[1040,200]]);
// 2
text('2. SELECT title, price_per_night',1060,70,46,'start');
table(1060,100,[440,290],[['title','price_per_night'],['Old Quarter Loft','42.00'],['Lakeside Room','35.00'],['West Lake Family House','88.00']]);
text('... 24 rows, 2 columns',1060,355,34,'start',GREY);
arrow([[1500,385],[1100,420],[780,450],[520,500]]);
// 3
text('3. ORDER BY price_per_night DESC, id',60,560,44,'start');
highlight(60,590+52*5,760,104);
table(60,590,[430,160,170],[['title','price','id'],['Han River Penthouse','210.00','23'],['My Khe Villa','145.00','12'],['Garden Villa Hue','95.00','21'],['West Lake Family House','88.00','3'],['Riverside Apartment','75.00','6'],['Rooftop Flat','75.00','7']]);
text('... 24 rows',60,990,34,'start',GREY);
text('same price:',835,880,34,'start',BLUE);text('id 6 before 7',835,925,34,'start',BLUE);
// 4
text('4. LIMIT 5',1110,560,44,'start');
table(1110,590,[430,160],[['title','price'],['Han River Penthouse','210.00'],['My Khe Villa','145.00'],['Garden Villa Hue','95.00'],['West Lake Family House','88.00'],['Riverside Apartment','75.00']]);
line(1090,908,1730,908,{strokeWidth:5,strokeLineDash:[16,14]});
text('cut here: Rooftop Flat is out',1110,965,38,'start');
arrow([[850,720],[950,700],[1085,720]]);
signature();
