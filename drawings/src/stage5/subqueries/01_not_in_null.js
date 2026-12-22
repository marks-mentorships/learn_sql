// size: 2000x1100
// out: images/stage5/subqueries/01_not_in_null.png
// Reader gets: one NULL in the list makes NOT IN unknown, so the row is dropped.
text('2 NOT IN (1, NULL)',1000,130,64);
text('means: 2 is different from every value in the list',1000,205,42,'middle',GREY);
arrow([[820,240],[690,290],[560,355]]);
arrow([[1180,240],[1310,290],[1440,355]]);
highlight(1270,385,340,110);
rect(360,385,340,110); text('2 <> 1',530,460,54);
rect(1270,385,340,110); text('2 <> NULL',1440,460,54);
arrow([[530,515],[532,550],[530,595]]);
arrow([[1440,515],[1442,550],[1440,595]]);
text('true',530,660,58);
text('unknown',1440,660,58);
text('AND',985,660,52,'middle',GREY);
arrow([[600,690],[760,750],[900,790]]);
arrow([[1370,690],[1210,750],[1070,790]]);
text('unknown',985,850,62);
arrow([[985,880],[987,915],[985,950]]);
text('WHERE keeps only true: the row is dropped',985,1020,48,'middle',BLUE);
signature();
