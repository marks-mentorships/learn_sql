// size: 2000x1200
// out: images/stage4/inner_join/01_follow_key.png
// Reader gets: city_id in one table matches id in the other, and a city without a match is left out.
const table=(x,y,cols,w,rows,title)=>{
  const tw=w.reduce((a,b)=>a+b,0), rh=90;
  text(title,x,y-25,46,'start');
  for(let i=0;i<=rows.length+1;i++)line(x,y+i*rh,x+tw,y+i*rh,{strokeWidth:i===1?5:3});
  let cx=x; [...w,0].forEach(cw=>{line(cx,y,cx,y+(rows.length+1)*rh);cx+=cw;});
  [cols,...rows].forEach((r,i)=>{let c=x;r.forEach((v,j)=>{text(v,c+w[j]/2,y+i*rh+60,i?40:42);c+=w[j];});});
};
// matching pair: listing 1's city_id (row 1) and Da Nang's id (row 1)
highlight(690,240,610,90);
table(100,150,['title','city_id'],[590,200],[['My Khe Villa','3'],['Garden Villa Hue','5']],'listings');
table(1150,150,['id','name'],[150,460],[['3','Da Nang'],['5','Hue'],['8','Sa Pa']],'cities');
arrow([[900,285],[1020,275],[1140,285]]);
arrow([[900,375],[1020,385],[1140,375]]);
text('no listing here',1760,610,40,'end',GREY);
text('join on  c.id = l.city_id',600,600,46,'middle',BLUE);
table(400,760,['title','city'],[640,500],[['My Khe Villa','Da Nang'],['Garden Villa Hue','Hue']],'joined rows (Sa Pa is dropped)');
signature();
