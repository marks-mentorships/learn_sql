// size: 2000x1100
// out: images/stage7/date_ranges/01_lost_day.png
// Reader gets: BETWEEN stops at the start of January 31 and loses that afternoon's bookings; "< February 1" keeps them.
const x=d=>200+d*520;            // days since 2020-01-30 00:00
const AX=640;
highlight(x(1.45),AX-50,x(1.75)-x(1.45),100);
text("BETWEEN '2020-01-01' AND '2020-01-31'",x(0),130,44,'start');
rect(x(0),160,x(1)-x(0),70);
text('from January 1',x(0)+20,208,36,'start',GREY);
[[160,245],[425,AX]].forEach(([a,b])=>line(x(1),a,x(1),b,{strokeWidth:2.4,strokeLineDash:[14,12]}));
text('stops at January 31, 00:00',x(1)+25,208,36,'start');
text("created_at < '2020-02-01'",x(0),310,44,'start',BLUE);
rect(x(0),340,x(2)-x(0),70,{stroke:BLUE});
text('everything before February 1',x(0)+20,388,36,'start',BLUE);
line(x(2),340,x(2),AX,{stroke:BLUE,strokeWidth:2.4,strokeLineDash:[14,12]});
arrow([[x(0),AX],[1200,AX],[1850,AX]]);
['Jan 30','Jan 31','Feb 1'].forEach((s,i)=>{line(x(i),AX-35,x(i),AX+35,{strokeWidth:5});text(s,x(i),AX+95,46);});
const dot=h=>ell(x(h/24),AX,24,24,{fill:INK,fillStyle:'solid'});
[8+37/60,14+47/60,17+18/60,24+14+29/60,24+14+45/60,48+10+20/60].forEach(dot);
text('81, 82, 83',x(0.55),AX-70,36);
text('86',x(2+10.33/24),AX-70,36);
line(x(1.6),AX+20,x(1.45),AX+190,{strokeWidth:2.2});
line(x(1.61),AX+20,x(1.78),AX+190,{strokeWidth:2.2});
text('id 84, 14:29',x(1.38),AX+240,40);
text('id 85, 14:45',x(1.9),AX+240,40);
text('BETWEEN loses these two bookings',x(1.62),AX+330,46);
signature();
