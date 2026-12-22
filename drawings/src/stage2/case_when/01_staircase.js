// size: 2000x1150
// out: images/stage2/case_when/01_staircase.png
// Reader gets: tests run top to bottom and the first true one wins; NULL stops at step 1, 5 at step 2.
text('CASE tries each test from the top. The first true one wins.',100,100,48,'start');
const S=['WHEN rating IS NULL','WHEN rating >= 4','WHEN rating = 3','ELSE'];
highlight(100,190,620,130);
S.forEach((t,i)=>{const x=100+i*190,y=190+i*200;
  rect(x,y,620,130);
  text(t,x+310,y+60,42);
  text('step '+(i+1),x+310,y+108,38,'middle',GREY);
});
// NULL enters step 1 and stops
text('rating NULL',1200,245,48);
text('stops at step 1',1200,300,38,'middle',GREY);
arrow([[1040,240],[900,235],[735,250]]);
// 5 fails step 1, stops at step 2
text('rating 5',1430,440,48,'middle',BLUE);
text('step 1: not true, go down',1500,500,38,'middle',GREY);
text('step 2: true, stop',1500,550,38,'middle',GREY);
arrow([[1320,425],[1100,430],[925,455]],{stroke:BLUE});
signature();
