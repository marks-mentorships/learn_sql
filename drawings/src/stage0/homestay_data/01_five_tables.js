// size: 2000x1200
// out: images/stage0/homestay_data/01_five_tables.png
// Reader gets: five tables, and four columns that hold the id of a row in another table.
const RH=54;
// box with a title and one line per column; returns the y of a column's middle
function table(name,cols,x,y,w){
  rect(x,y,w,90+cols.length*RH);
  line(x,y+70,x+w,y+70,{strokeWidth:2.4});
  text(name,x+w/2,y+50,46);
  cols.forEach((c,i)=>text(c,x+28,y+118+i*RH,36,'start'));
  return c=>y+106+cols.indexOf(c)*RH;
}
highlight(760,110,460,70);
const U=table('users',['id','name','email','phone','home_city','signed_up_on','referred_by'],130,110,400);
const B=table('bookings',['id','user_id','listing_id','created_at','check_in','check_out','guests','status','rating'],760,110,460);
const L=table('listings',['id','host_id','city_id','title','price_per_night','max_guests','is_active'],1460,110,430);
const C=table('cities',['id','name','region'],1460,850,430);
const P=table('payments',['id','booking_id','amount','method','status','created_at'],130,720,400);
// bookings.user_id -> users.id
arrow([[752,B('user_id')],[650,B('user_id')-25],[538,U('id')]]);
// bookings.listing_id -> listings.id
arrow([[1228,B('listing_id')],[1340,B('listing_id')-40],[1452,L('id')]]);
// listings.city_id -> cities.id, around the right side
arrow([[1896,L('city_id')],[1950,L('city_id')+200],[1955,800],[1898,C('id')]]);
// payments.booking_id -> bookings.id
arrow([[538,P('booking_id')],[660,P('booking_id')-120],[672,420],[690,230],[752,B('id')]]);
text('each arrow starts at a column that holds',1040,880,38,'middle',BLUE);
text('the id of a row in another table',1040,932,38,'middle',BLUE);
signature();
