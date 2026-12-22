// size: 2000x1100
// out: images/stage2/null_logic/01_three_buckets.png
// Reader gets: the <> filter keeps only true, so the 8 unknown rows are dropped with the false ones.
text('40 users',1000,110,58);
arrow([[1000,140],[996,175],[1000,215]]);
rect(560,235,880,110);
text("WHERE home_city <> 'Hanoi'",1000,307,46);
highlight(1385,500,500,370);
const B=[[115,'true','24 users','kept',BLUE],[750,'false','8 users','dropped',INK],[1385,'unknown (NULL)','8 users','dropped',INK]];
arrow([[700,365],[520,410],[370,490]]);
arrow([[1000,365],[1004,420],[1000,490]]);
arrow([[1300,365],[1480,410],[1630,490]]);
B.forEach(([x,head,n,fate,c])=>{
  line(x,520,x+40,860);line(x+40,860,x+460,860);line(x+460,860,x+500,520);
  text(head,x+250,600,48);
  text(n,x+250,720,70);
  text(fate,x+250,950,56,'middle',c);
});
text('no home city',1635,800,42);
signature();
