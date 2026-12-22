// size: 2000x1200
// out: images/stage6/grain/01_fan_out.png
// Reader gets: joining two payment rows repeats the 3 guests; collapsing payments to one row first keeps the sum at 3.
function table(x,y,widths,rows){
  const X=[x]; widths.forEach(w=>X.push(X[X.length-1]+w));
  const H=80, W2=X[X.length-1];
  for(let i=0;i<=rows.length;i++)line(x,y+i*H,W2,y+i*H,{strokeWidth:i===1?5:3});
  X.forEach(v=>line(v,y,v,y+rows.length*H));
  rows.forEach((r,i)=>r.forEach((v,j)=>text(v,(X[j]+X[j+1])/2,y+i*H+55,i?44:40)));
}
text('booking 36: 3 guests, paid in two parts (33.00 and 77.00)',1000,80,50);
text('1. join first: one row per payment',80,185,46,'start');
highlight(310,300,210,160);
table(80,220,[230,210,230],[['booking','guests','amount'],['36','3','33.00'],['36','3','77.00']]);
arrow([[790,340],[880,336],[970,340]]);
text('SUM(guests) = 3 + 3 = 6',1020,355,52,'start');
text('too high, and no error',1020,425,42,'start',GREY);
line(80,540,1920,540,{strokeWidth:2,stroke:GREY});
text('2. collapse payments first: one row per booking',80,625,46,'start');
table(80,680,[230,230],[['booking','amount'],['36','33.00'],['36','77.00']]);
arrow([[580,800],[660,796],[740,800]]);
table(780,720,[220,220],[['booking','paid'],['36','110.00']]);
table(780,960,[230,210,230],[['booking','guests','paid'],['36','3','110.00']]);
arrow([[1000,892],[1003,918],[1000,948]]);
text('then join to bookings (3 guests)',1040,932,40,'start');
arrow([[1470,1040],[1505,1037],[1540,1040]]);
text('SUM(guests) = 3',1560,1055,50,'start',BLUE);
signature();
