// Layered glass artwork, in a shared 64-unit coordinate system.
function crystalIcon(name, index) {
  const id = 'gem-' + index;
  const paint = key => 'url(#' + id + key + ')';
  const path = (d, color='base') => '<path d="'+d+'" fill="'+paint(color)+'"/>';
  const line = (d, width=3) => '<path d="'+d+'" fill="none" stroke="white" stroke-width="'+width+'"/>';
  const box = (x,y,w,h,r,color='base') => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+paint(color)+'"/>';
  const star = (x,y,r,color) => '<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0-10 Q1-1 10 0 Q1 1 0 10 Q-1 1-10 0 Q-1-1 0-10',color)+'</g>';
  const art = {
    folder: path('M5 17Q5 10 12 10H23L30 17H50Q57 17 57 24V47Q57 54 50 54H12Q5 54 5 47Z')
      +box(11,20,40,27,4,'ice')+path('M6 31Q5 25 12 25H55Q61 25 59 32L54 49Q53 54 47 54H12Q7 54 7 48Z','sea')+line('M13 28H47',1.6),
    ai: star(27,35,27,'base')+star(48,14,13,'sea')+star(50,49,9,'violet')+path('M27 10Q24 31 2 35Q23 38 27 10','ice'),
    search: '<g transform="rotate(-45 43 43)">'+box(37,36,12,28,6,'violet')+line('M40 46V56',1.5)+'</g>'
      +'<circle cx="26" cy="26" r="22" fill="'+paint('base')+'"/><circle cx="26" cy="26" r="15.5" fill="'+paint('ice')+'"/>'+line('M15 26Q16 17 25 15',3),
    grid: box(5,6,24,24,7,'sea')+box(34,6,24,24,7,'violet')+box(5,35,24,24,7,'base')+box(34,35,24,24,7,'sea')+line('M10 16Q10 11 16 11M39 45Q39 40 45 40',2),
    file: '<g transform="rotate(-12 31 32)">'+box(10,9,38,48,7,'violet')+'</g>'
      +path('M23 5H41L55 19V49Q55 56 48 56H23Q16 56 16 49V12Q16 5 23 5Z')+path('M41 5V14Q41 19 46 19H55Z','ice')+line('M25 27H45M25 35H45M25 43H36'),
    shield: path('M32 3Q42 10 56 12V29Q56 49 32 61Q8 49 8 29V12Q22 10 32 3Z')
      +path('M32 9Q25 14 14 16V29Q14 44 32 54Z','sea')+line('M21 31L29 39L44 23',5),
    inbox: path('M4 35L12 14Q13 10 18 10H46Q51 10 52 14L60 35V46Q60 54 52 54H12Q4 54 4 46Z','violet')
      +box(15,16,34,24,4,'ice')+box(12,23,40,20,4,'sea')+path('M4 33H21Q24 42 32 42Q40 42 43 33H60V47Q60 55 52 55H12Q4 55 4 47Z'),
    chip: '<path stroke="'+paint('violet')+'" stroke-width="5" d="M20 5V59M32 5V59M44 5V59M5 20H59M5 32H59M5 44H59"/>'
      +box(10,10,44,44,10)+box(18,18,28,28,6,'violet')+star(32,32,12,'ice'),
    undo: path('M15 15A25 25 0 1 1 8 39L19 36A14 14 0 1 0 23 23L31 31H5V5Z')+path('M5 5L31 31H5Z','sea')+line('M12 39Q14 47 22 51',2),
    sliders: [13,31,49].map((y,i)=>box(5,y-4,54,9,5,i===1?'violet':'base')+box(i===1?32:12,y-10,20,20,10,'sea')+line('M'+(i===1?37:17)+' '+y+'q1-5 6-5',2)).join('')
  };
  const stops = {
    base:['#81fcff','#00c9fd','#3461ff','#7621ef'],
    sea:['#e0ffff','#49ecff','#129dff','#4056ee'],
    violet:['#ffa4ff','#b376ff','#7140fb','#4020c5'],
    ice:['#fff','#e0ffff','#9edfff','#91a3ff']
  };
  const defs=Object.entries(stops).map(([key,colors])=>
    '<linearGradient id="'+id+key+'" x2="0.55" y2="1">'+colors.map((c,i)=>
      '<stop offset="'+[0,.26,.7,1][i]+'" stop-color="'+c+'"/>').join('')+'</linearGradient>').join('');
  return '<svg class="crystal" aria-hidden="true" viewBox="0 0 64 64" stroke="none"><defs>'+defs+'</defs><g stroke="white" stroke-opacity=".52" stroke-width=".8">'+art[name]+'</g><g class="glint" stroke="none">'+star(49,12,6,'ice')+'</g></svg>';
}
