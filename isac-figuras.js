/* ISAC GAMES · deportistas de pixel art de fútbol, NFL, NBA, MLB, NHL y F1, dibujados con código (sin imágenes).
   Siguen el estilo de los futbolistas del Sistema solar de Messi (hub/messi/figuras.js, de Fernando Arellano y
   Alonso Zamanillo): cabeza de 10 x 10, cuerpo de 22 de alto y un pixel de borde oscuro.
   Uso: ISAC_FIGURAS.dibujar({ deporte: 'nba', pose: 'accion', equipo: 'Lakers', jugador: 'LeBron James' }) -> <canvas>
   Con `jugador` conocido usa sus rasgos; si no, salen de su nombre (siempre los mismos). Sin escudos ni marcas:
   solo colores. */
(function () {
  'use strict';
  /* Letras de los cuerpos: S piel · T camiseta · t sombra · N número · U manga/segundo color · P pantalón ·
     p raya del pantalón · C calceta · B zapato · G guante · K oscuro · M madera · m sombra de madera · O balón ·
     o detalle del balón · W blanco · Y metal · Q casco · q detalle del casco */
  var CUERPOS = {
    /* poses de futbolista: las del Sistema solar de Messi (Fernando Arellano y Alonso Zamanillo) */
    fut: {
      espera: { cabeza: 5, filas: ['', '', '', '', '', '',
        '........SS..........', '.....TTTTTTTT.......', '....TTTTTTTTTT......', '....TTtTTTTtTT......', '....SStTTTTtSS......',
        '....SS.TTTT.SS......', '....SS.TTTT.SS......', '......PPPPPP........', '......PPPPPP........', '......PPPPPP........',
        '......SS..SS........', '......SS..SS........', '......CC..CC........', '......CC..CC.WKW....', '......BBB.BBBKWK....', '......BBB.BBBWKW....'] },
      accion: { cabeza: 3, filas: ['', '', '', '', '', '',
        '......SS............', '....TTTTTTTT........', '...TTTTTTTTTT.......', '..SSTtTTTTTTSS......', '..SS..TTTTT.SSS.....',
        '..S...TTTTT..SS.....', '......TTTTT.........', '......PPPPPP........', '......PPPPPPPSS..WKW', '......PPPPPPPSSCCKWK',
        '......SSS..SSSCCBWKW', '......SS......CCBB..', '......CC........BB..', '......CC............', '......BBB...........', '......BBB...........'] }
    },
    nfl: {
      espera: { cabeza: 4, filas: [
        '', '', '', '', '', '',
        '.......SS...........',
        '..TTTTTTTTTTTT......',
        '.TTTTTTTTTTTTTT.....',
        '.UUtTTNNNNTTtUU.....',
        '.UU.TTTTNNTT.UU.....',
        '.SS.TTTNNTTT.SS.....',
        '.SS.TTTTTTTT.SSQQQ..',
        '.GG.KKKKKKKK.GQQQQQ.',
        '....PPPPPPPp..QQqqQ.',
        '....PPPPPPPp..QQYYY.',
        '....PPP..PPp...QQYY.',
        '....PPP..PPp........',
        '....CCC..CCC........',
        '....CCC..CCC........',
        '....BBBB.BBBB.......',
        '....BBBB.BBBB.......'] },
      accion: { cabeza: 6, filas: [
        '.oOo................',
        'OOWOO...............',
        '.OOO................',
        '.GG.................',
        '.SS.................',
        '.SSS................',
        '..SUU....SS.........',
        '...UTTTTTTTTTTT.....',
        '....TTTTTTTTTTTUUSS.',
        '....TtTNNNNTTTtUUSSG',
        '.....TTTTNNTTT....GG',
        '.....TTTNNTTT.......',
        '.....TTTTTTTT.......',
        '.....KKKKKKKK.......',
        '....PPPPPPPPPP......',
        '...pPPPP..PPPPPP....',
        '..pPPP.....PPPPPC...',
        '..PPP.........CCC...',
        '.CCC..........CC....',
        '.CC...........BBB...',
        'BBB...........BBBB..',
        'BB..................'] }
    },
    nba: {
      espera: { cabeza: 4, filas: [
        '', '', '', '', '', '',
        '.......SS...........',
        '....UTTSSTTU........',
        '...SSUTTTTUSS.......',
        '..SSSTNNNNTSSS......',
        '..SS.TTTNNT.SS......',
        '..SS.TTNNTT.SS......',
        '..SS.TTTTTT.SS.oOo..',
        '..SS.UUUUUU..SOOoOO.',
        '....PPPPPPPp..ooOoo.',
        '....PPPPPPPp..OOoOO.',
        '....PPPPPPPp...oOo..',
        '....PPP..PPp........',
        '....SSS..SSS........',
        '....CCC..CCC........',
        '....BBB..BBB........',
        '....BBBB.BBBB.......'] },
      accion: { cabeza: 3, filas: [
        '..............oOo...',
        '.............OOoOO..',
        '.............ooOoo..',
        '.............OOoOO..',
        '............SSoOo...',
        '...........SSS......',
        '......SS..SSS.......',
        '...UTTSSTTUS........',
        '..SSUTTTTUS.........',
        '.SSSTNNNNT..........',
        '.SS.TTTNNT..........',
        '.SS.TTNNTT..........',
        '..SSTTTTTT..........',
        '....UUUUUU..........',
        '...PPPPPPPp.........',
        '...PPPPPPPPPp.......',
        '...PPPP.PPPPp.......',
        '...PPP....SSS.......',
        '....SS....SS........',
        '....CC...CC.........',
        '....BB..BBB.........',
        '....BBB..BB.........'] }
    },
    mlb: {
      espera: { cabeza: 4, filas: [
        '', '', '', '', '', '',
        '.......SS...........',
        '....TTTTTTTTT.......',
        '...TTTTTpTTTTT......',
        '..UUtTTTpTTTtUU.....',
        '..UU.TTTpNNT.UU.....',
        '..SS.TTTpNNT.SS.....',
        '..SS.TTTpTTT.MMMM...',
        '..SS.KKKKKKK.MmmMM..',
        '....PPPPPPPP.MmWMM..',
        '....PPPPPPPP.MMMMM..',
        '....PPPPPPPP..MMM...',
        '....PPP..PPP........',
        '....CCC..CCC........',
        '....CCC..CCC........',
        '....BBB..BBB........',
        '....BBBB.BBBB.......'] },
      accion: { cabeza: 5, filas: [
        'MM..................',
        'MMM.................',
        '.MMM................',
        '..MMM...............',
        '...mM...............',
        '....mM..............',
        '....GGG..SS.........',
        '....SGGTTTTTTT......',
        '....SSUUTTTTTTT.....',
        '.....SSUUTTTTUU.....',
        '......SSSUUUUU......',
        '......TTTTTTTT......',
        '......TTTTTTTT......',
        '......KKKKKKKK......',
        '.....PPPPPPPPP......',
        '....PPPPPPPPPPP.....',
        '...PPPP....PPPPP....',
        '...PPP.......PPP....',
        '..CCC........CCC....',
        '..CC..........CC....',
        '..BBB.........BBB...',
        '..BBBB........BBBB..'] }
    },
    nhl: {
      espera: { cabeza: 4, filas: [
        '', '', '', '', '', '',
        '.......SS........M..',
        '...TTTTTTTTTT....M..',
        '..TTTTTTTTTTTT...M..',
        '.TTtTTNNNNTTtTT..M..',
        '.TT.TTTTNNTT.TTT.M..',
        '.UU.TTTNNTTT..UUUM..',
        '.GG.TTTTTTTT...GGG..',
        '.GG.UUUUUUUU...GGG..',
        '....TTTTTTTT.....M..',
        '....PPPPPPPP.....M..',
        '....PPP..PPP.....M..',
        '....CCC..CCC.....M..',
        '....UUU..UUU.....M..',
        '....CCC..CCC.....M..',
        '....BBBB.BBBB...MM..',
        '....YYYY.YYYY.KKKK..'] },
      accion: { cabeza: 6, filas: [
        '', '', '', '', '',
        '....................',
        '..........SS........',
        '....TTTTTTTTTT......',
        '...TTTTTTTTTTTT.....',
        '..TTTtTNNNNTTtTT....',
        '..UUTTTTTNNTT.TUU...',
        '..GGGTTTNNTTT..GGG..',
        '..GGMTTTTTTT...GGM..',
        '....MMUUUUUU....MM..',
        '.....PMMPPPPP..MM...',
        '....PPPPMMPPPPMM....',
        '...PPPP...MMMMPP....',
        '..CCC......MMCCC....',
        '.UUU........MMUU....',
        'CCC..........MMC....',
        'BBB..........BMMM...',
        'YYYY.........YYYKKKo'] }
    },
    f1: {
      espera: { cabeza: 4, filas: [
        '', '', '', '', '', '',
        '......KSSK..........',
        '....UTTTTTTU........',
        '...UUTTTTTTUU.......',
        '..TTtTWWTNNtTT......',
        '..TT.TTTTTTT.TT.....',
        '..UU.TTTTTTT.UU.....',
        '..TT.UUUUUUU.TQQQQ..',
        '..GG.KKKKKKK.QQqqQQ.',
        '....TTTTTTTT.GQKKKK.',
        '....UTTTTTTU.GQKKKK.',
        '....UTT..TTU..QQQQ..',
        '....UTT..TTU........',
        '....TTT..TTT........',
        '....TTT..TTT........',
        '....BBB..BBB........',
        '....BBBB.BBBB.......'] },
      accion: { cabeza: 5, filas: [
        '...............GG...',
        '...............GG...',
        '...............TT...',
        '..............TT....',
        '..............UU....',
        '.............TT.....',
        '.......KKKK.TTT.....',
        '.....UTTTTTTUU......',
        '....UUTTTTTTU.......',
        '...TTtTWWTNNT.......',
        '...TT.TTTTTT........',
        '...UU.TTTTTT........',
        '...TT.UUUUUU........',
        '...GG.KKKKKK........',
        '.....TTTTTTTT.......',
        '.....UTTTTTTU.......',
        '.....UTT..TTU.......',
        '.....UTT..TTU.......',
        '.....TTT..TTT.......',
        '.....TTT..TTT.......',
        '.....BBB..BBB.......',
        '.....BBBB.BBBB......'] }
    }
  };

  /* Cabezas de 10 x 10: dos filas de aire arriba y una columna a cada lado (igual que las de Messi) */
  var CARA = ['', '', '..SSSSSS..', '.SSSSSSSS.', '.SSSSSSSS.', '.SSSSESSE.', '.SSSSSSSS.', '..SSSSSS..'];
  var PELOS = {
    corto: ['', '', '..HHHHHH..', '.HHHHHHHH.', '.HHH......', '.HH.......', '.H........'],
    rapado: ['', '', '..hhhhhh..', '.hhhhhhh..', '.hhh......', '.h........'],
    calvo: [],
    copete: ['', '.....HHHH.', '..HHHHHHHH', '.HHHHHHH..', '.HH.......', '.h........'],
    media: ['', '..HHHHH...', '.HHHHHHHH.', 'HHHHHHHHH.', 'HHHH......', 'HHH.......', 'HHH.......', '.HH.......'],
    rizado: ['', '..H.HH.H..', '.HHHHHHHH.', 'HHHHHHHHHH', '.HHHH.H...', 'HHH.......', '.H........'],
    entradas: ['', '', '..HHHH....', '.HHHH.....', '.HHH......', '.HH.......', '.H........'],
    mohicano: ['...HHHHH..', '..HHHHHH..', '..HHHHHH..', '.hhHHHHHh.', '.hh.......', '.h........'],
    afro: ['..HHHHHH..', '.HHHHHHHH.', 'HHHHHHHHHH', 'HHHHHHHHHH', 'HHHHH.....', 'HHH.......', 'HHH.......'],
    largo: ['', '', '..HHHHHH..', '.HHHHHHHH.', 'HHHHH.....', 'HHH.......', 'HHH.......', 'HHH.......', 'HHH.......', 'HH........'],
    trenzas: ['', '', '..HHHHHH..', '.HhHhHhHh.', 'HHHH......', 'HhH.......', 'H.H.......', 'H.H.......', 'H.H.......']
  };
  var BARBAS = {
    nada: [],
    sombra: ['', '', '', '', '', '', '.ss.......', '..ssssss..'],
    barba: ['', '', '', '', '', '', '.bbb..bbb.', '..bbbbbb..'],
    candado: ['', '', '', '', '', '', '......bbb.', '.....bbb..'],
    larga: ['', '', '', '', '', '', '.bbb..bbb.', '.bbbbbbbb.', '..bbbbbb..', '...bbbb...']
  };
  var CINTA = ['', '', '', '', '.JJJJJJJJ.'];
  var TOCADOS = {
    nfl: ['', '..QQQQQQ..', '.QQqqqqQQ.', 'QQQQQQQQQ.', 'QQqqQQSSSY', 'QQqqQSSSEY', 'QQQQQYYYYY', '.QQQSSSSY.'],
    mlb: ['', '...QQQQ...', '..QQQQQQ..', '.QQQQqqQQ.', '.QQQQQQQKKK'.slice(0, 10)],
    mlbCasco: ['', '..QQQQQQ..', '.QWQQQQQQ.', '.QQQQqqQQ.', '.QQQQQQKKK', '.QQQ......', '.QQQ......', '..QQ......'],
    nhl: ['', '..QQQQQQ..', '.QQQQQQQQ.', '.QQKKQQQQ.', '.QQQVVVVVV', '.QQ.VVVVVV', '.K........', '..KK......'],
    f1: ['', '..QQQQQQ..', '.QWQQQQQQ.', 'QQQqqqqqQ.', 'QQQKKKKKKK', 'QQQKKVKKKK', 'QQQKKKKKKK', '.QQqqqqQQ.', '..QQQQQQ..']
  };
  /* qué lleva en la cabeza en cada pose; en la de espera se le ve la cara */
  var LLEVA = { nfl: { accion: 'nfl' }, mlb: { espera: 'mlb', accion: 'mlbCasco' }, nhl: { accion: 'nhl' }, f1: { accion: 'f1' }, nba: {}, fut: {} };

  /* Equipo=camiseta, segundo color, pantalón, casco o gorra, detalle, número[, dibujo: R rayas, H aros, M mitades].
     Colores en hexadecimal corto (d32 = #dd3322). Los nombres sirven también para reconocer al equipo en un texto. */
  var TEXTO_EQUIPOS = {
    nfl: 'Chiefs=d23,fb2,fff,d23,fff,fff;Cowboys=fff,247,abc,bcd,247,247;Eagles=066,ccd,fff,066,ccd,fff;49ers=b12,fff,ca6,ca6,b12,fff;' +
      'Bills=15b,d23,fff,fff,d23,fff;Ravens=328,da3,223,223,54b,fff;Packers=254,fb2,fb2,fb2,254,fff;Steelers=223,fb1,fb1,223,fb1,fff;' +
      'Patriots=124,c23,cde,cde,c23,fff;Seahawks=124,6c3,124,124,6c3,fff;Buccaneers=c22,433,a99,a99,c22,fff;Bengals=f52,223,fff,f62,223,223;' +
      'Rams=14a,fd2,fd2,14a,fd2,fd2;Giants=13a,c23,ccd,13a,c23,fff;Saints=223,cb8,cb8,cb8,223,cb8;Broncos=f62,124,fff,124,f62,fff;' +
      'Colts=149,fff,fff,fff,149,fff;Falcons=b12,223,fff,223,b12,fff;Panthers=19d,223,ccd,ccd,19d,fff;Vikings=528,fc3,fff,528,fc3,fff;' +
      'Bears=124,e52,fff,124,e52,fff;Lions=17b,abc,abc,abc,17b,fff;Dolphins=099,f73,fff,fff,099,fff;Jets=265,fff,fff,265,fff,fff;' +
      'Browns=431,f52,f52,f52,431,fff;Texans=134,b23,fff,134,b23,fff;Titans=49d,134,fff,134,49d,fff;Jaguars=077,da4,223,223,da4,fff;' +
      'Raiders=223,abc,abc,abc,223,abc;Chargers=18c,fc2,fc2,fff,fc2,fff;Commanders=722,fb2,fb2,722,fb2,fff;Cardinals=a23,fff,fff,fff,a23,fff',
    nba: 'Lakers=fb3,639,fb3,639,fff,639;Warriors=25b,fc3,25b,25b,fc3,fc3;Celtics=184,fff,184,184,fff,fff;Bulls=c23,223,c23,c23,223,fff;' +
      'Mavericks=16c,ccd,16c,16c,ccd,fff;Bucks=153,eec,153,153,eec,eec;Nuggets=135,fc2,135,135,fc2,fc2;Spurs=223,ccd,223,223,ccd,fff;' +
      'Cavaliers=724,fb3,724,724,fb3,fb3;Thunder=18c,f52,18c,18c,f52,fff;Heat=a13,223,a13,a13,223,fff;Knicks=16b,f82,16b,16b,f82,f82;' +
      'Suns=427,e62,427,427,e62,fff;76ers=16b,e24,16b,16b,e24,fff;Raptors=c14,223,c14,c14,223,fff;Pacers=135,fb3,135,135,fb3,fb3;' +
      'Pistons=c13,14a,c13,c13,14a,fff;Rockets=c14,ccd,c14,c14,ccd,fff;Jazz=427,fff,427,427,fff,fff;Magic=17b,ccd,17b,17b,ccd,fff;' +
      'Timberwolves=135,7b3,135,135,7b3,fff;Trail Blazers=223,d33,223,223,d33,fff;Kings=538,ccd,538,538,ccd,fff;Clippers=c14,14a,c14,c14,14a,fff;' +
      'Hawks=d34,fc3,d34,d34,fc3,fff;Hornets=177,427,177,177,427,fff;Nets=223,fff,223,223,fff,fff;Wizards=135,d23,135,135,d23,fff;' +
      'Pelicans=135,b95,135,135,b95,fff;Grizzlies=568,135,568,568,135,fff;EUA=fff,b23,fff,135,b23,135',
    mlb: 'Dodgers=fff,15b,eee,15b,fff,d23;Yankees=fff,135,eee,135,fff,135;Red Sox=fff,c23,eee,135,c23,c23;Angels=c23,c23,eee,c23,ccd,fff;' +
      'Padres=432,fc3,eec,432,fc3,fc3;Mets=fff,15b,eee,15b,f62,f62;Braves=fff,c23,eee,135,c23,135;Astros=e62,135,fff,135,e62,fff;' +
      'Athletics=153,fb2,fff,153,fb2,fb2;Reds=fff,c13,eee,c13,fff,c13;Rangers=14a,c13,eee,14a,c13,fff;Phillies=fff,c23,eee,c23,fff,c23;' +
      'Cubs=fff,14a,eee,14a,c23,c23;White Sox=223,ccd,eee,223,ccd,fff;Giants=eec,f52,eec,223,f52,223;Tigers=fff,135,eee,135,f52,135;' +
      'Twins=135,d23,eee,135,d23,fff;Royals=15a,fff,eee,15a,fff,fff;Guardians=135,e23,eee,135,e23,fff;Indians=135,e23,eee,135,e23,fff;' +
      'Mariners=066,ccd,eee,135,066,fff;Rays=135,9cf,eee,135,9cf,fff;Blue Jays=14a,fff,eee,14a,fff,fff;Orioles=f52,223,fff,223,f52,223;' +
      'Pirates=223,fc3,eee,223,fc3,fc3;Brewers=135,fc3,eee,135,fc3,fc3;Rockies=437,ccd,eee,223,437,fff;Diamondbacks=a23,223,eee,a23,223,fff;' +
      'Marlins=0ad,223,eee,223,0ad,fff;Nationals=b12,135,eee,b12,fff,fff;Expos=fff,14a,eee,14a,c23,14a;Cardinals=fff,c23,eee,c23,fff,c23',
    nhl: 'Oilers=f52,137,137,137,fff,fff;Penguins=223,fb1,223,223,fb1,fb1;Capitals=c23,fff,137,c23,fff,fff;Maple Leafs=149,fff,149,149,fff,fff;' +
      'Rangers=15b,d23,c23,15b,fff,fff;Avalanche=724,37a,223,724,37a,fff;Bruins=223,fb1,223,223,fb1,fb1;Golden Knights=974,223,445,fff,974,fff;' +
      'Blackhawks=c13,223,223,223,fff,fff;Red Wings=c13,fff,c13,c13,fff,fff;Canadiens=b12,14a,14a,14a,fff,fff;Lightning=138,fff,138,138,fff,fff;' +
      'Kings=223,abc,223,223,abc,abc;Panthers=b12,135,135,135,ca6,fff;Devils=c13,223,223,223,fff,fff;Flyers=f52,223,223,223,fff,223;' +
      'Islanders=15a,f73,15a,15a,f73,fff;Stars=175,ccd,223,223,175,fff;Blues=15a,fb2,135,135,fb2,fb2;Sharks=077,223,223,223,077,fff;' +
      'Flames=c13,fb2,223,c13,fb2,fff;Canucks=138,284,138,138,284,fff;Jets=135,17b,135,135,fff,fff;Senators=c13,223,223,223,ca6,fff;' +
      'Sabres=138,fb2,138,138,fb2,fb2;Hurricanes=c13,223,223,223,c13,fff;Predators=fb2,135,135,135,fb2,135;Wild=254,b23,254,254,ec9,ec9;' +
      'Ducks=223,f52,223,223,c95,fff;Kraken=135,9dd,135,135,9dd,9dd;Blue Jackets=135,c23,135,135,c23,fff;Mammoth=223,8be,223,223,8be,8be',
    f1: 'Ferrari=d23,fff,d23,d23,fe4,fe4;Mercedes=223,3cb,223,ccd,3cb,3cb;Red Bull=136,d23,136,136,fc3,fc3;McLaren=f82,223,f82,f82,5bf,223;' +
      'Aston Martin=165,ce4,165,165,ce4,fff;Williams=15b,8df,15b,15b,8df,fff;Alpine=17b,f8c,17b,17b,f8c,fff;Haas=fff,d23,223,fff,d23,223;' +
      'Renault=fc2,17b,17b,fc2,17b,17b;Lotus=223,ca5,223,223,ca5,ca5;Brawn=fff,ce3,fff,fff,ce3,223;Benetton=5bf,fff,5bf,284,5bf,fff',
    fut: 'Argentina=fff,7be,223,,,223,R;México|Mexico=175,fff,fff,,,fff;Brasil=fd3,175,15b,,,175;Alemania=fff,223,223,,,223;España=c13,fc2,136,,,fc2;' +
      'Francia=136,fff,fff,,,fff;Portugal=b12,175,175,,,fc2;Inglaterra=fff,136,136,,,136;Italia=15b,fff,fff,,,fff;Uruguay=6bd,223,223,,,fff;' +
      'Países Bajos|Holanda=f72,223,fff,,,223;Colombia=fd3,136,136,,,136;Croacia=fff,d23,fff,,,136,R;Chile=c13,136,136,,,fff;Grecia=17c,fff,fff,,,fff;' +
      'Bayern=c13,fff,c13,,,fff;Borussia Dortmund|Dortmund=fd1,223,223,,,223;Juventus=fff,223,fff,,,fc2,R;Liverpool=c13,fff,c13,,,fff;' +
      'Manchester United=c13,fff,fff,,,fff;Chelsea=14a,fff,14a,,,fff;Real Madrid=fff,ca6,fff,,,223;Barcelona=a14,137,137,,,fc2,R;' +
      'AC Milan|Milan=c13,223,fff,,,fff,R;Inter=14a,223,223,,,fff,R;Atlético de Madrid|Atlético Madrid=c23,fff,137,,,137,R;Arsenal=c13,fff,fff,,,fff;' +
      'Manchester City=7be,fff,fff,,,136;Tottenham=fff,136,136,,,136;PSG|Paris Saint-Germain=136,c13,136,,,fff;Porto=15a,fff,15a,,,fff,R;' +
      'Mónaco|Monaco=c13,fff,c13,,,fff,M;Ajax=fff,c13,fff,,,223;Benfica=c13,fff,fff,,,fff;Leverkusen=223,c13,223,,,fff,R;Valencia=fff,f72,223,,,223'
  };
  function hexA(c) {
    if (!c) return null;
    return c === 'fff' ? '#f4f7f5' : c === '223' ? '#24262b' : '#' + c.replace(/./g, '$&$&');   // blanco y negro suaves
  }
  var EQUIPOS = {}, ALIAS = {};
  Object.keys(TEXTO_EQUIPOS).forEach(function (d) {
    EQUIPOS[d] = {}; ALIAS[d] = [];
    TEXTO_EQUIPOS[d].split(';').forEach(function (l) {
      var p = l.split('='), nombres = p[0].split('|'), v = p[1].split(',');
      EQUIPOS[d][nombres[0]] = v.map(function (c, i) { return i === 6 ? c : hexA(c); });
      nombres.forEach(function (n) { ALIAS[d].push([llave(n), nombres[0]]); });
    });
  });
  /* textos que no nombran al equipo por su apodo */
  [['nba', 'cleveland', 'Cavaliers'], ['nba', 'oklahoma', 'Thunder'], ['nba', 'chicago', 'Bulls'], ['nba', 'dream team', 'EUA'], ['nba', 'redeem team', 'EUA']]
    .forEach(function (x) { ALIAS[x[0]].push([x[1], x[2]]); });
  /* el equipo que se menciona primero en un texto, o null */
  function equipoEn(deporte, texto) {
    var t = llave(texto), mejor = null, donde = Infinity;
    (ALIAS[deporte] || []).forEach(function (a) {
      var m = new RegExp('(^|[^a-z0-9])' + a[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])').exec(t);
      if (m && m.index < donde) { donde = m.index; mejor = a[1]; }
    });
    return mejor;
  }
  var NEUTRO = ['#7fb5a3', '#eaf3ef', '#33584c', '#7fb5a3', '#eaf3ef', '#eaf3ef'];

  /* deporte|nombre|piel (1 clara a 5 oscura) peinado pelo barba cinta|equipo con el que se dibuja */
  var CONOCIDOS = [
    'nfl|Patrick Mahomes|3 rizado c sombra|Chiefs', 'nfl|Travis Kelce|1 corto c barba|Chiefs',
    'nfl|Josh Allen|1 corto c barba|Bills', 'nfl|Lamar Jackson|5 trenzas k barba|Ravens',
    'nfl|Jalen Hurts|5 corto k candado|Eagles', 'nfl|Dak Prescott|3 rapado k barba|Cowboys',
    'nfl|Christian McCaffrey|1 corto c sombra|49ers', 'nfl|T.J. Watt|1 media o barba|Steelers',
    'nba|LeBron James|5 rapado k barba|Lakers', 'nba|Stephen Curry|3 corto k candado|Warriors',
    'nba|Michael Jordan|5 calvo k nada|Bulls', 'nba|Jayson Tatum|4 corto k barba|Celtics',
    'nba|Luka Dončić|1 corto c sombra|Mavericks', 'nba|Giannis Antetokounmpo|5 corto k candado|Bucks',
    'nba|Nikola Jokić|1 corto c sombra|Nuggets', 'nba|Victor Wembanyama|5 rizado k nada|Spurs',
    'mlb|Shohei Ohtani|2 corto k nada|Dodgers', 'mlb|Aaron Judge|3 corto c nada|Yankees',
    'mlb|Mike Trout|1 corto c sombra|Angels', 'mlb|David Ortiz|5 rapado k barba|Red Sox',
    'mlb|Fernando Tatis Jr.|4 trenzas r candado|Padres', 'mlb|Francisco Lindor|3 rizado r candado|Mets',
    'mlb|Ronald Acuña Jr.|4 trenzas k candado|Braves', 'mlb|José Altuve|3 corto k barba|Astros',
    'nhl|Connor McDavid|1 corto c nada|Oilers', 'nhl|Sidney Crosby|1 corto k sombra|Penguins',
    'nhl|Alexander Ovechkin|1 media g barba|Capitals', 'nhl|Auston Matthews|2 corto k candado|Maple Leafs',
    'nhl|Artemi Panarin|1 rizado r nada|Rangers', 'nhl|Nathan MacKinnon|1 corto o sombra|Avalanche',
    'nhl|David Pastrňák|1 media r barba|Bruins', 'nhl|Jack Eichel|1 rizado o barba|Golden Knights',
    'f1|Lewis Hamilton|4 trenzas k barba|Ferrari', 'f1|Charles Leclerc|2 media c sombra|Ferrari',
    'f1|Max Verstappen|1 corto o sombra|Red Bull', 'f1|Lando Norris|1 rizado c nada|McLaren',
    'f1|Oscar Piastri|1 corto c nada|McLaren', 'f1|Fernando Alonso|2 corto k barba|Aston Martin',
    'f1|George Russell|1 copete c nada|Mercedes', 'f1|Carlos Sainz|2 media k sombra|Williams'
  ];
  var PIEL = { 1: '#f3c9a5', 2: '#e3ad82', 3: '#c98d60', 4: '#99623f', 5: '#6b412b' };
  var PIEL_NEUTRA = '#d9a47a';   // sin rasgos a mano no se inventa el tono de piel de nadie
  var PELO = { k: '#221a18', c: '#5a3825', o: '#7d4e2c', r: '#d9b25a', p: '#b5562a', g: '#a7abae' };
  var PELOS_COMUNES = ['#221a18', '#2f2320', '#3d2a20', '#5a3825', '#6b452b'];
  var ZAPATOS = { fut: ['#f4f7f5', '#ff5d5d', '#ffe14d', '#5df0c0', '#58b7ff', '#ff9d3c'], nfl: ['#f4f7f5', '#24262b'], nba: ['#f4f7f5', '#ff5d5d', '#58b7ff', '#ffe14d', '#9be15d'], mlb: ['#24262b', '#33415c'], nhl: ['#2b2e35'], f1: ['#24262b', '#f4f7f5'] };
  var BORDE = '#08100e', ANCHO = 20, ALTO = 22, MARGEN = 2;

  function llave(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  var rasgos = {};
  CONOCIDOS.forEach(function (l) {
    var p = l.split('|'), r = p[2].split(' ');
    rasgos[p[0] + '|' + llave(p[1])] = { nombre: p[1], piel: PIEL[r[0]], peinado: r[1], pelo: PELO[r[2]], barba: r[3], equipo: p[3] };
  });
  function canal(c, i) { return parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); }
  function mezclar(a, b, k) {
    return '#' + [0, 1, 2].map(function (i) { return Math.round(canal(a, i) * (1 - k) + canal(b, i) * k).toString(16).padStart(2, '0'); }).join('');
  }
  /* números repartidos a partir del nombre: siempre los mismos para la misma persona */
  function dados(texto) {
    var n = 2166136261;
    for (var i = 0; i < texto.length; i++) n = Math.imul(n ^ texto.charCodeAt(i), 16777619);
    return function (caras) {
      n = (n + 0x6d2b79f5) | 0;
      var t = Math.imul(n ^ (n >>> 15), 1 | n);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) % caras;
    };
  }
  function elegir(lista, dado) { return lista[dado(lista.length)]; }

  function aspecto(deporte, jugador, equipo) {
    var dado = dados(deporte + '|' + llave(jugador)), r = rasgos[deporte + '|' + llave(jugador)];
    var a = {
      piel: PIEL_NEUTRA, peinado: elegir(['corto', 'rapado', 'copete', 'media', 'rizado', 'entradas'], dado),
      pelo: elegir(PELOS_COMUNES, dado), barba: elegir(['nada', 'sombra', 'barba', 'candado'], dado),
      zapatos: elegir(ZAPATOS[deporte], dado), cinta: false
    };
    if (r) { a.piel = r.piel; a.peinado = r.peinado; a.pelo = r.pelo; a.barba = r.barba; }
    a.ropa = (EQUIPOS[deporte] || {})[equipo || (r && r.equipo)] || NEUTRO;
    return a;
  }

  /* Color de cada pixel, o null. Sin tocar el lienzo. */
  function componer(deporte, pose, a) {
    var cuerpo = CUERPOS[deporte][pose], r = a.ropa, casco = TOCADOS[LLEVA[deporte][pose]];
    var tonos = {
      S: a.piel, E: '#15100f', H: a.pelo, h: mezclar(a.piel, a.pelo, 0.6), b: a.pelo, s: mezclar(a.piel, a.pelo, 0.35),
      T: r[0], t: mezclar(r[0], '#000000', 0.18), U: r[1], P: mezclar(r[2], '#000000', r[2] === r[0] ? 0.14 : 0), p: r[1], N: r[5],
      C: deporte === 'fut' ? r[0] : deporte === 'mlb' ? r[3] : deporte === 'nhl' ? r[0] : '#f4f7f5', B: a.zapatos, Q: r[3] || r[0], q: r[4] || r[1], K: '#1b1e24', W: '#ffffff',
      G: deporte === 'nhl' ? r[2] : deporte === 'mlb' ? '#24262b' : r[1], Y: '#b9c4cb', V: '#8fd3f5', M: '#c08a4e', m: '#7d5227',
      O: deporte === 'nba' ? '#e8792b' : '#9a5a32', o: deporte === 'nba' ? '#7a3512' : deporte === 'nhl' ? '#1b1e24' : '#7d4524', J: r[1]
    };
    var capas = [CARA, BARBAS[a.barba], PELOS[a.peinado]];
    if (a.cinta) capas.push(CINTA);
    if (casco) capas = deporte === 'f1' ? [casco] : [CARA, BARBAS[a.barba === 'larga' ? 'barba' : a.barba], casco];
    if (deporte === 'mlb' && pose === 'espera' && /media|largo|trenzas/.test(a.peinado)) capas = [CARA, BARBAS[a.barba], PELOS[a.peinado].map(function (f, i) { return i > 3 ? f : ''; }), casco];
    /* rayas, aros o mitades de la camiseta */
    function tela(k, x, y) {
      if ((k !== 'T' && k !== 't') || !r[6]) return null;
      var dos = r[6] === 'R' ? (x >> 1) % 2 === 1 : r[6] === 'H' ? (y >> 1) % 2 === 1 : x >= cuerpo.cabeza + 4;
      return dos ? r[1] : null;
    }
    var filas = [];
    for (var y = -MARGEN; y < ALTO; y++) {
      var fila = [];
      for (var x = -MARGEN; x < ANCHO + MARGEN; x++) {
        var hx = x - cuerpo.cabeza + 1, hy = y + 2, c = null;
        for (var i = capas.length - 1; i >= 0 && !c; i--) {
          var l = (capas[i][hy] || '')[hx];
          if (l && l !== '.') c = tonos[l];
        }
        if (!c) { var k = (cuerpo.filas[y] || '')[x]; if (k && k !== '.') c = tela(k, x, y) || tonos[k]; }
        fila.push(c || null);
      }
      filas.push(fila);
    }
    return filas;
  }

  function pintar(filas, izquierda) {
    if (izquierda) filas.forEach(function (f) { f.reverse(); });
    var en = function (x, y) { return filas[y] && filas[y][x]; };
    var c = document.createElement('canvas');
    c.width = filas[0].length + 2; c.height = filas.length + 2;
    var g = c.getContext('2d');
    for (var py = 0; py < c.height; py++) for (var px = 0; px < c.width; px++) {
      var x = px - 1, y = py - 1;
      var t = en(x, y) || (en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1) ? BORDE : null);
      if (t) { g.fillStyle = t; g.fillRect(px, py, 1, 1); }
    }
    return c;
  }

  function dibujar(o) {
    if (!CUERPOS[o.deporte]) return null;
    var filas = componer(o.deporte, o.pose || 'espera', aspecto(o.deporte, o.jugador || '', o.equipo));
    /* silueta: para quien falta adivinar; todas iguales, no dan pistas */
    if (o.silueta) filas = filas.map(function (f) { return f.map(function (c) { return c && o.silueta; }); });
    var c = pintar(filas, o.izquierda);
    c.style.imageRendering = 'pixelated';
    c.setAttribute('aria-hidden', 'true');
    return c;
  }

  window.ISAC_FIGURAS = {
    dibujar: dibujar, deportes: Object.keys(CUERPOS), equipos: EQUIPOS, equipoEn: equipoEn,
    conocidos: Object.keys(rasgos).map(function (k) { return { deporte: k.split('|')[0], nombre: rasgos[k].nombre, equipo: rasgos[k].equipo }; })
  };
})();
