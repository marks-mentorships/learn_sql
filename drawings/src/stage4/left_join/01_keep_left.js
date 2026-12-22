// size: 2000x1200
// out: images/stage4/left_join/01_keep_left.png
// Reader gets: a left join keeps cities with no listing, and only COUNT(l.id) calls that zero.
text('cities (left)',100,90,46,'start');
text('listings (right)',560,90,46,'start');
const box=(x,y,w,s,o)=>{rect(x,y,w,80,o);text(s,x+w/2,y+54,40);};
const names=['Old Quarter Loft','Lakeside Room','West Lake Family House','Train Street Studio','Tiny Lakehouse'];
box(100,320,260,'Hanoi');
names.forEach((n,i)=>{box(560,130+i*100,560,n);arrow([[370,360],[450,(360+170+i*100)/2],[550,170+i*100]],{strokeWidth:2.4});});
['Hai Phong','Sa Pa'].forEach((c,i)=>{const y=700+i*180;box(100,y,260,c);box(560,y,560,'NULL',{strokeLineDash:[14,12]});
  arrow([[370,y+40],[460,y+36],[550,y+40]],{strokeWidth:2.4});});
text('no match: the row stays, the right side is NULL',100,1080,42,'start',GREY);
text('one Sa Pa row:',1560,640,46);
text('COUNT(*) = 1',1560,760,52);
line(1370,775,1750,715,{strokeWidth:5});
line(1370,715,1750,775,{strokeWidth:5});
highlight(1345,830,430,90);
text('COUNT(l.id) = 0',1560,892,52,'middle',BLUE);
signature();
