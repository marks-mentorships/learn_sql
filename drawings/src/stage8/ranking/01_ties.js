// size: 2000x900
// out: images/stage8/ranking/01_ties.png
// Reader gets: on a tie ROW_NUMBER still counts on, RANK shares and skips, DENSE_RANK shares without a gap.
const w=[520,200,340,220,360],xs=[180],y=200,h=100;w.forEach(v=>xs.push(xs[xs.length-1]+v));
text('Hoi An listings, most expensive first',180,120,52,'start');
highlight(xs[0],y+2*h,xs[5]-xs[0],2*h);
const rows=[['title','price','ROW_NUMBER','RANK','DENSE_RANK'],['Lantern House','55.00','1','1','1'],['Rice Field Homestay','38.00','2','2','2'],['Tailor Street Room','38.00','3','2','2'],['An Bang Tent','12.00','4','4','3']];
for(let i=0;i<=5;i++)line(xs[0],y+i*h,xs[5],y+i*h,{strokeWidth:i===1?5:3});
xs.forEach(v=>line(v,y,v,y+5*h));
rows.forEach((r,i)=>r.forEach((v,j)=>text(v,(xs[j]+xs[j+1])/2,y+i*h+66,i?46:42)));
text('highlighted: the tie, two listings at 38.00',180,790,46,'start',BLUE);
signature();
