// size: 2000x1150
// out: images/stage3/group_by/01_piles.png
// Reader gets: WHERE drops rows before the piles, HAVING drops piles after, one row per pile left.
const card=(x,y,id,status,g,c)=>{rect(x,y,340,70,{fill:'#fff',fillStyle:'solid',strokeWidth:2.6,stroke:c});text(id+'  '+status+'  g'+g,x+170,y+48,34,'middle',c);};
text('10 bookings',210,90,48);
[[205,'completed',2],[206,'cancelled',1],[207,'completed',3],[208,'completed',3],[209,'confirmed',4],[210,'confirmed',2],[211,'confirmed',1],[212,'completed',4],[213,'confirmed',1],[214,'cancelled',2]]
  .forEach(([id,status,g],i)=>{const y=130+i*92;card(40,y,id,status,g,g<2?'#999':INK);
    if(g<2){line(395,y+18,430,y+52,{strokeWidth:4});line(430,y+18,395,y+52,{strokeWidth:4});}});
text('g = guests',210,1100,38,'middle',GREY);
line(480,130,480,1000,{strokeWidth:6});
text('WHERE',480,75,48); text('guests >= 2',480,1060,40);
arrow([[400,560],[470,560],[570,560]]);
const pile=(y,name,ids)=>{text(name,610,y-20,44,'start');ids.forEach((id,i)=>{rect(610+i*125,y,110,80,{strokeWidth:2.6});text(id,665+i*125,y+54,38);});};
pile(230,'completed',['205','207','208','212']);
pile(520,'confirmed',['209','210']);
pile(810,'cancelled',['214']);
text('GROUP BY status',850,1060,40);
line(1180,130,1180,1000,{strokeWidth:6});
text('HAVING',1180,75,48); text('COUNT(*) >= 2',1190,1060,40);
line(1110,810,1160,890,{strokeWidth:5}); line(1160,810,1110,890,{strokeWidth:5});
text('only 1: dropped',950,865,38,'middle');
arrow([[1120,275],[1240,330],[1360,430]]); arrow([[930,560],[1150,550],[1360,520]]);
highlight(1380,460,560,200);
text('result: one row per pile',1660,340,42);
text('status',1545,428,42); text('bookings',1825,428,42);
[380,460,560,660].forEach(y=>line(1380,y,1940,y,{strokeWidth:y===460?5:3}));
[1380,1710,1940].forEach(x=>line(x,380,x,660));
text('completed',1545,528,44); text('4',1825,528,48);
text('confirmed',1545,628,44); text('2',1825,628,48);
signature();
