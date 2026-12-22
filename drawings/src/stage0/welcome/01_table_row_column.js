// size: 2000x1100
// out: images/stage0/welcome/01_table_row_column.png
// Reader gets: a table is a grid; a row is one city, a column is one kind of fact, a value is one cell.
const X=[430,650,1230,1630], Y=[260,390,520,650,780];   // cell borders
text('the cities table (first 3 of 8 rows)',X[0],150,54,'start');
highlight(X[0],Y[2],X[3]-X[0],Y[3]-Y[2]);
Y.forEach(y=>line(X[0],y,X[3],y,{strokeWidth:y===Y[1]?5:3}));
X.forEach(x=>line(x,Y[0],x,Y[4]));
const rows=[['id','name','region'],['1','Hanoi','North'],['2','Ho Chi Minh City','South'],['3','Da Nang','Central']];
rows.forEach((r,i)=>r.forEach((v,j)=>text(v,(X[j]+X[j+1])/2,Y[i]+82,i?50:54)));
text('one row:',200,570,48); text('one city',200,630,48);
arrow([[310,585],[360,582],[415,585]]);
text('one column: the name of every city',940,950,48);
arrow([[940,900],[936,850],[940,795]]);
text('one value',1835,350,48,'middle',BLUE);
arrow([[1800,380],[1740,420],[1580,450]],{stroke:BLUE});
signature();
