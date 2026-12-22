// size: 2000x900
// out: images/stage9/next_steps/01_learning_path.png
// Reader gets: SQL is done; Python, Docker, the tool courses and the capstone come next.
text('your learning path',1000,100,58);
const box=(label,x,y)=>{rect(x,y,360,150);text(label,x+180,y+95,50);};
highlight(1080,230,360,150);
box('terminal',80,230); box('git',580,230); box('SQL',1080,230); box('Python',1580,230);
box('Docker',1580,580); box('tool courses',1080,580); box('capstone',580,580);
curve([[1350,205],[1375,235],[1440,150]],{stroke:BLUE,strokeWidth:9});
text('you are here',1260,455,44);
arrow([[450,305],[510,302],[570,305]]); arrow([[950,305],[1010,302],[1070,305]]); arrow([[1450,305],[1510,302],[1570,305]]);
arrow([[1760,390],[1765,480],[1760,570]]);
arrow([[1570,655],[1510,652],[1450,655]]); arrow([[1070,655],[1010,652],[950,655]]);
signature();
