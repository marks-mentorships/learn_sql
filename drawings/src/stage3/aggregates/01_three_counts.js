// size: 2000x1150
// out: images/stage3/aggregates/01_three_counts.png
// Reader gets: COUNT(*) counts every row, COUNT(rating) and AVG skip the NULLs.
const X=[180,400,700], Y=[200,310,420,530,640,750,860,970];
text('bookings 99 to 104',180,130,52,'start');
highlight(X[0],Y[5],X[2]-X[0],Y[7]-Y[5]);
Y.forEach((y,i)=>line(X[0],y,X[2],y,{strokeWidth:i===1?5:3}));
X.forEach(x=>line(x,Y[0],x,Y[7]));
[['id','rating'],['99','4'],['100','5'],['101','1'],['102','5'],['103','NULL'],['104','NULL']]
  .forEach((r,i)=>r.forEach((v,j)=>text(v,(X[j]+X[j+1])/2,Y[i]+72,i?48:52)));
const brace=(x,a,b,o)=>{line(x,a,x+30,a,o);line(x+30,a,x+30,b,o);line(x,b,x+30,b,o);};
brace(740,Y[1]+10,Y[5]-10,{stroke:BLUE});
text('COUNT(rating) = 4',810,450,48,'start',BLUE);
text('AVG(rating) = 15 / 4 = 3.75',810,530,48,'start');
text('(4 + 5 + 1 + 5) / 4',810,600,40,'start',GREY);
text('the two NULLs are skipped',810,890,44,'start');
arrow([[800,875],[760,865],[715,860]]);
brace(1540,Y[1]+10,Y[7]-10);
text('COUNT(*) = 6',1610,590,48,'start');
text('every row',1610,660,40,'start',GREY);
signature();
