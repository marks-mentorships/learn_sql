// size: 2000x1200
// out: images/stage7/months_calendar/01_missing_day.png
// Reader gets: GROUP BY drops the day with no bookings; a calendar keeps it with a 0.
const panel=(base,rows)=>{rows.forEach(([d,n],i)=>{const x=300+i*300;
  if(n){rect(x,base-n*110,170,n*110,{fill:'#bbb',fillStyle:'hachure',hachureGap:14});}
  text(String(n),x+85,base-n*110-25,48);text(d,x+85,base+60,40);});
  line(250,base,1800,base);};
highlight(595,930,180,210);
text('GROUP BY the bookings: 4 rows, January 2 is gone',250,100,48,'start');
panel(450,[['Jan 1',2],['Jan 3',2],['Jan 4',2],['Jan 5',1]]);
text('calendar, then LEFT JOIN: 5 rows',250,650,48,'start');
panel(1060,[['Jan 1',2],['Jan 2',0],['Jan 3',2],['Jan 4',2],['Jan 5',1]]);
signature();
