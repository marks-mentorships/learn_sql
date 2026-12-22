// size: 2000x1100
// out: images/stage5/ctes/01_cte_steps.png
// Reader gets: a CTE is a named step read top to bottom; nested parentheses are read inside out.
text('CTE: read top to bottom',480,110,52);
highlight(150,165,270,70);
text('per_user',170,220,52,'start');
[250,330,410,490,570].forEach(y=>line(170,y,790,y));
[170,480,790].forEach(x=>line(x,250,x,570));
[['user_id','bookings'],['1','11'],['2','11'],['3','12']].forEach((r,i)=>{text(r[0],325,305+i*80,44);text(r[1],635,305+i*80,44);});
text('3 of 27 rows, one per guest',480,625,36,'middle',GREY);
arrow([[480,660],[483,710],[480,765]]);
text('AVG(bookings)',520,725,38,'start');
text('final result: one row',170,825,44,'start');
[850,920,990].forEach(y=>line(250,y,710,y));
[250,710].forEach(x=>line(x,850,x,990));
text('avg_bookings',480,897,40); text('8.89',480,968,44);
line(930,80,930,1010,{stroke:GREY,strokeWidth:2});
text('nested: read inside out',1460,110,52);
text('SELECT ROUND(AVG(bookings), 2)',1000,260,40,'start');
text('FROM (',1000,325,40,'start');
rect(1040,360,880,260,{strokeWidth:2.4});
lines(['SELECT user_id,','       COUNT(*) AS bookings','FROM bookings','GROUP BY user_id'],1080,420,40,56);
text(') AS per_user;',1000,680,40,'start');
text('1. the inside runs as step one',1460,790,40,'middle',BLUE);
text('2. then the outside reads its rows',1460,860,40,'middle',GREY);
signature();
