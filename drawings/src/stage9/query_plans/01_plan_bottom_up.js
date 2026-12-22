// size: 2000x1180
// out: images/stage9/query_plans/01_plan_bottom_up.png
// Reader gets: rows start in the two scans at the bottom and flow up into the join.
text('read from the bottom up',1000,90,56);
// join box
rect(560,160,880,270);
text('Hash Join',1000,230,54);
text('listing_id = id',1000,305,42);
text('183 rows out',1000,385,48,'middle',BLUE);
// scans
highlight(130,890,700,70);
rect(100,650,760,400); rect(1140,650,760,400);
text('Table Scan: bookings',480,725,48); text('Table Scan: listings',1520,725,48);
line(100,755,860,755,{strokeWidth:2}); line(1140,755,1900,755,{strokeWidth:2});
text('Projections: listing_id, id',140,840,40,'start');
text("Filters: status = 'completed'",140,940,40,'start');
text('183 rows',480,1020,48);
text('Projections: id, title',1180,840,40,'start');
text('Filters: id <= 22',1180,940,40,'start');
text('22 rows',1520,1020,48);
arrow([[480,640],[550,540],[760,445]]);
text('183 rows',420,520,46);
arrow([[1520,640],[1450,540],[1240,445]]);
text('22 rows',1585,520,46);
signature();
