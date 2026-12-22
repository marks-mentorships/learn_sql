// size: 2000x1150
// out: images/stage3/group_by/01_piles.png
// Reader gets: WHERE drops rows before the piles, HAVING drops piles after, one row per pile left.
const card=(x,y,id,g)=>{rect(x,y,250,70,{fill:'#fff',fillStyle:'solid',strokeWidth:2.6});text(id+'  '+g,x+125,y+49,36);};
text('10 bookings',175,90,48);
[['205 done',2],['206 canc',1],['207 done',3],['208 done',3],['209 conf',4],['210 conf',2],['211 conf',1],['212 done',4],['213 conf',1],['214 canc',2]]
  .forEach(([id,g],i)=>{const y=130+i*92;card(50,y,id,'g'+g);
    if(g<2){line(40,y+60,310,y+12,{strokeWidth:4});}});
text('g = guests',175,1100,38,'middle',GREY);
line(430,130,430,1000,{strokeWidth:6});
text('WHERE',430,75,48); text('guests >= 2',430,1060,40);
arrow([[320,560],[400,560],[520,560]]);
const pile=(y,name,ids)=>{text(name,560,y-20,44,'start');ids.forEach((id,i)=>{rect(560+i*125,y,110,80,{strokeWidth:2.6});text(id,615+i*125,y+54,38);});};
pile(230,'completed',['205','207','208','212']);
pile(520,'confirmed',['209','210']);
pile(810,'cancelled',['214']);
text('GROUP BY status',800,1060,40);
line(1130,130,1130,1000,{strokeWidth:6});
text('HAVING',1130,75,48); text('COUNT(*) >= 2',1140,1060,40);
line(1060,810,1110,890,{strokeWidth:5}); line(1110,810,1060,890,{strokeWidth:5});
text('only 1: dropped',900,865,38,'middle');
arrow([[1070,275],[1200,330],[1330,420]]); arrow([[880,560],[1100,550],[1330,500]]);
highlight(1350,380,560,200);
text('result: one row per pile',1630,340,42);
[380,480,580].forEach(y=>line(1350,y,1910,y,{strokeWidth:3}));
[1350,1680,1910].forEach(x=>line(x,380,x,580));
text('completed',1515,448,44); text('4',1795,448,48);
text('confirmed',1515,548,44); text('2',1795,548,48);
signature();
