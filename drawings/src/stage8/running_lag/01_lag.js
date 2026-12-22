// size: 2000x1100
// out: images/stage8/running_lag/01_lag.png
// Reader gets: LAG copies each value one row down; the first row has nothing above it, so it gets NULL.
const xs=[320,720,1160,1600],y=200,h=110;
text('bookings created per month',320,120,52,'start');
highlight(xs[2],y+h,xs[3]-xs[2],h);
for(let i=0;i<=7;i++)line(xs[0],y+i*h,xs[3],y+i*h,{strokeWidth:i===1?5:3});
xs.forEach(v=>line(v,y,v,y+7*h));
const rows=[['month','bookings','previous'],['2019-12','38','NULL'],['2020-01','47','38'],['2020-02','43','47'],['2020-03','35','43'],['2020-04','34','35'],['2020-05','43','34']];
rows.forEach((r,i)=>r.forEach((v,j)=>text(v,(xs[j]+xs[j+1])/2,y+i*h+72,i?48:44)));
for(let i=1;i<6;i++)arrow([[1010,y+i*h+60],[1140,y+i*h+105],[1300,y+(i+1)*h+55]],{strokeWidth:2.6});
text('nothing',1800,330,44); text('above it',1800,380,44);
arrow([[1700,350],[1650,360],[1530,365]]);
signature();
