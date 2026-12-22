// size: 2000x1200
// out: images/stage8/window_basics/01_keep_rows.png
// Reader gets: GROUP BY folds four listings into two rows; a window keeps all four and adds the city average.
const table=(x,y,w,rows,hl)=>{const h=68,n=rows.length,xs=[x];w.forEach(v=>xs.push(xs[xs.length-1]+v));
  if(hl!==undefined)highlight(xs[hl],y,w[hl],n*h);
  for(let i=0;i<=n;i++)line(x,y+i*h,xs[w.length],y+i*h,{strokeWidth:i===1?5:3});
  xs.forEach(v=>line(v,y,v,y+n*h));
  rows.forEach((r,i)=>r.forEach((v,j)=>text(v,(xs[j]+xs[j+1])/2,y+i*h+46,i?40:36)));};
text('listings above 40 dollars in cities 5 and 6',1000,80,50);
table(600,120,[460,150,190],[['title','city_id','price'],['Perfume River House','5','58.00'],['Garden Villa Hue','5','95.00'],['Quiet lake Cabin','6','47.00'],['Pine Hill Cottage','6','64.00']]);
arrow([[640,480],[520,530],[420,600]]); arrow([[1360,480],[1400,530],[1440,600]]);
text('GROUP BY city_id',400,650,48); text('2 rows',400,700,40,'middle',GREY);
table(220,730,[150,210],[['city_id','city_avg'],['5','76.50'],['6','55.50']]);
text('OVER (PARTITION BY city_id)',1420,650,48); text('4 rows, one new column',1420,700,40,'middle',GREY);
table(810,730,[460,150,190,200],[['title','city_id','price','city_avg'],['Perfume River House','5','58.00','76.50'],['Garden Villa Hue','5','95.00','76.50'],['Quiet lake Cabin','6','47.00','55.50'],['Pine Hill Cottage','6','64.00','55.50']],3);
signature();
