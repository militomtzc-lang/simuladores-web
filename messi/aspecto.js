// Cómo se ve cada futbolista: rasgos a mano para los conocidos; el resto sale de su ID y su club.
(() => {
  // Club=dibujo, color 1, color 2, short y medias.
  // Dibujo: L lisa, R rayas, H aros, B banda, M mitades, F franja, C centro, S mangas,
  // V pico, A cuadros, D diagonal, T tres rayas.
  const CLUBES = `
    # Brasileirao
    Botafogo Rio De Janeiro=Rkwkk
    Esporte Clube Vitoria=Hrkwr
    Vasco Da Gama Rio De Janeiro=Bkwkk
    Esporte Clube Bahia=Lwbbr
    Goias Ec=Lgwwg
    Sport Club Do Recife=Hrkkk
    Club Athletico Paranaense=Rrkkk
    Atlético Mineiro=Rkwkw
    Avai Fc Sc=Rbwbw
    Ceara Sporting Club=Rkwkk
    Coritiba Fc=Fwgkw
    Fluminense=Rmqww
    Flamengo=Hrkwr
    Atletico Clube Goianiense=Hrkkr
    Chapecoense=Lgwgg
    Grêmio=Rckkw
    Sc Internacional Porto Alegre=Lrwwr
    Esporte Clube Juventude=Rgwwg
    Santos (Brasil)=Lwkww
    America Futebol Clube Mg=Rgkkk
    Corinthians Sao Paulo=Lwkkw
    Clube Nautico Capibaribe=Rrwrr
    Ec Cruzeiro Belo Horizonte=Lbwwb
    São Paulo=Fwrww
    Se Palmeiras Sao Paulo=Lgwwg
    Aa Ponte Preta=Bwkkw
    Figueirense Fc=Rkwkk
    Fortaleza Esporte Clube=Hbrbb
    Cuiaba Ec Mt=Lygqy
    Red Bull Bragantino=Lwrww
    Criciuma Esporte Clube=Rykky
    Santa Cruz Futebol Clube Pe=Hrkkw
    Parana Clube=Mrbbb
    Mirassol Futebol Clube Sp=Lygyy
    Portuguesa Sao Paulo=Hrgwr
    Centro Sportivo Alagoano Al=Lbwwb
    America Futebol Clube Rn=Lrwwr
    Gremio Barueri Futebol Ltda=Lybby
    Guarani Fc Sp=Lgwwg
    Joinville Ec Sc=Mrkkk
    Esporte Clube Santo Andre Sp=Lbybb
    Clube Do Remo Pa=Lnwnn
    Ipatinga Futebol Clube Mg=Lgwwg
    Ad Sao Caetano Sp=Lbrbb
    # Liga Colombiana
    Boyacá Chicó=Cbwbb
    Deportivo Pasto=Lrbbr
    Boyaca Patriotas=Lrwwr
    Jaguares De Cordoba=Lcwcc
    Cd Atletico Huila=Rygyy
    Envigado Fc=Logww
    Cd La Equidad Seguros Sa=Lgwwg
    Once Caldas=Lwkkw
    Cd America De Cali=Lrwrr
    Alianza Petrolera=Lykky
    Independiente Santa Fe=Srwwr
    Rionegro Aguilas=Lyoky
    Deportivo Cali=Lgwwg
    Cucuta Deportivo=Mrkkk
    Deportes Tolima=Lmymm
    Deportivo Pereira=Lryrr
    Atletico Bucaramanga=Lygyy
    Junior Fc=Rrwbr
    Ad Union Magdalena=Rbrbb
    Millonarios Fc=Lbwwb
    Independiente Medellin=Lrbbr
    Fortaleza Ceif=Lbybb
    Cortulua=Lrgwr
    Atlético Nacional=Rgwwg
    Deportes Quindio=Lgygg
    Llaneros Fc=Lygyy
    Cd Real Cartagena=Lygyy
    Uniautonoma Fc=Lbybb
    Tigres Fc=Lykky
    Leones Fc=Loboo
    # Liga MX
    Querétaro=Rbkkk
    Puebla=Bwbww
    Pumas UNAM=Lndnn
    Atlas=Mrkkk
    Necaxa=Rrwwr
    Toluca=Lrwrr
    Cruz Azul=Lbwwb
    Santos Laguna=Hwggw
    Atlante=Rbmbb
    León=Lgwwg
    Pachuca=Rbwwb
    Veracruz=Lrbbr
    Tijuana=Lrkkr
    Monterrey=Rnwnn
    Jaguares de Chiapas=Lojoo
    América=Fybby
    Tigres UANL=Lybby
    Guadalajara=Rrwbb
    Juárez=Lgkkg
    Morelia=Lyrry
    Atlético de San Luis=Rrwbr
    Mazatlán=Lvkvv
    Tecos=Lmwmm
    San Luis Fc=Rbybb
    Dorados De Sinaloa=Ldkkd
    Lobos BUAP=Lbwbb
    Cd Leones Negros De La Udeg=Mrkkk
    Indios De Ciudad Juarez=Lrwrr
    # Serie A
    Genua Cfc=Mrnnn
    Parma Calcio 1913=Lwkkw
    Atalanta Bergamo=Rbkkk
    Udinese Calcio=Rwkkw
    Lazio Rom=Lcwwc
    Fc Turin=Lmwwm
    Cagliari Calcio=Mrnnn
    Fc Bologna=Rrnwn
    Inter de Milán=Rbkkk
    Chievo Verona=Lybby
    Roma=Lmdmm
    Us Lecce=Ryrbr
    Hellas Verona=Lbybb
    Fc Empoli=Lbwbb
    Sampdoria Genua=Fbwwb
    Milan=Rrkwk
    Fiorentina=Lvwvv
    Us Sassuolo=Rgkkk
    Juventus=Rwkww
    Napoli=Lcwwc
    Palermo Fc=Lpkkp
    Frosinone Calcio=Lybby
    As Livorno=Lmwmm
    Venezia Fc=Lkokk
    Acn Siena 1904=Rwkkw
    Catania Calcio=Rrcbb
    Ac Monza=Lrwrr
    Salernitana=Lmwmm
    Como 1907=Lbwbb
    Cesena Fc=Lwkww
    Us Cremonese=Rradr
    Delfino Pescara 1936=Rcwcc
    Fc Crotone=Rrbbb
    Brescia Calcio=Vbwwb
    Reggina 1914=Lmwmm
    Spal=Rcwwc
    Ascoli Calcio=Rwkkk
    Spezia Calcio=Lwkkw
    Benevento Calcio=Ryryr
    Acr Messina=Lyrry
    Ac Pisa 1909=Rnknn
    Ssc Bari=Lwrww
    Acd Treviso=Lcwwc
    Novara Calcio=Lbwbb
    Carpi Fc 1909=Lwrrw
    # Liga Portugal
    Cs Maritimo=Rgrwg
    Vitoria Guimaraes Sc=Lwkkw
    Rio Ave Fc=Rgwwg
    Cd Nacional=Rkwkk
    Gil Vicente Fc=Lrbbr
    Boavista Porto Fc=Awkkk
    Fc Pacos De Ferreira=Lygyy
    Vitoria Setubal Fc=Rgwwg
    Sc Braga=Srwwr
    Moreirense Fc=Agwgg
    Cf Estrela Amadora Sad=Trgrr
    Gd Estoril Praia=Lybby
    Cd Santa Clara=Lrwrr
    Fc Arouca=Lybyy
    Portimonense Sc=Rkwkk
    Sporting Lissabon=Hgwkg
    Cf Os Belenenses=Lbwwb
    Cd Tondela=Lygyy
    Fc Famalicao=Lwbww
    Benfica=Lrwwr
    Academica Coimbra=Lkwkk
    Desportivo Aves=Lrwrr
    Casa Pia Ac=Lkwkk
    Porto=Rbwbw
    Gd Chaves=Rbrbb
    Belenenses Sad=Lbwwb
    Sc Olhanense=Rrkkk
    Uniao Leiria=Lwrww
    Associacao Naval 1893=Rgwgg
    Sc Farense=Lwkkw
    Cd Feirense=Lbwbb
    Sc Beira Mar=Lykky
    Fc Alverca=Lrbbr
    AVS=Lrwrr
    Fc Vizela=Lbwbb
    Fc Penafiel=Rrkkr
    Leixoes Sc=Rrwwr
    Academico Viseu Fc=Lkwkk
    Cd Trofense=Lrbbr
    Cf Uniao Madeira=Rbybb
    # MLS
    D C United=Lkrkk
    Toronto Fc=Lrarr
    Real Salt Lake City=Lrnnr
    Chicago Fire=Frwrr
    New York Red Bulls=Lwrrw
    LA Galaxy=Bwnww
    Colorado Rapids=Lmcmm
    New England Revolution=Lnrnn
    Fc Dallas=Hrwrr
    Houston Dynamo=Lokoo
    Vancouver Whitecaps Fc=Fwnww
    Columbus Crew Sc=Lykkk
    Sporting Kansas City=Lcncc
    San Jose Earthquakes=Lbkbb
    Portland Timbers=Cgqqg
    Seattle Sounders Fc=Lgbbg
    Club De Foot Montreal=Rbkkk
    Minnesota United Fc=Lacca
    Philadelphia Union=Cndnn
    Fc Cincinnati=Lbobb
    Los Angeles FC=Lkdkk
    New York City Fc=Lcncc
    Atlanta United Fc=Rrkkk
    Chivas USA=Rrwbb
    Orlando City=Lvwvv
    Inter Miami=Lpkpp
    Nashville Sc=Lynyy
    Charlotte Fc=Lckkc
    Austin Fc=Rgkkk
    St Louis City Sc=Lpnpp
    San Diego FC=Lkckk
    # Liga Uruguaya
    Ca Cerro=Rcwnc
    Cerro Largo Fc=Lbwbb
    Ca Progreso=Rryrr
    Rampla Juniors Fc=Rgrgg
    Ca Fenix=Lvwvv
    Danubio Fc=Bwkkw
    Montevideo Wanderers=Rkwkk
    Liverpool Fc Montevideo=Rkbkk
    Atletico River Plate Montevideo=Rrwwr
    Racing Club De Montevideo=Rgwgg
    Club Plaza Colonia=Mgwgg
    Ca Boston River=Rrgrr
    Juventud De Las Piedras=Lbwbb
    Ca Rentistas=Lrwrr
    Miramar Misiones=Rkwkk
    Ca Penarol=Rykky
    Defensor Sc=Lvwvv
    Cs Cerrito=Rygyy
    Nacional=Lwbbw
    Central Espanol=Rrbbb
    Tacuarembo Futbol Club=Lrwrr
    El Tanque Sisley=Rgkkk
    Cd Maldonado=Rgrgg
    Montevideo City Torque=Lcwcc
    Club Atletico Atenas De San Carlos=Rcwcc
    Ia Sud America Montevideo=Loboo
    Club Atletico Bella Vista=Mywbw
    Albion Fc=Mbrbb
    Deportivo Villa Espanola=Lrybr
    La Luz Tacuru Futbol Club=Rgwgg
    Club Atletico Villa Teresa=Rrwrr
    Rocha Fc=Rcwcc
    Paysandu Futbol Club=Lywyy
    Club Deportivo Colonia=Lrwrr
    # Eredivisie
    Sparta Rotterdam=Rrwkk
    Willem Ii Tilburg=Rrwbb
    Sc Heerenveen=Rbwww
    Ado Den Haag=Lygyg
    Fc Utrecht=Mrwwr
    Heracles Almelo=Rkwkk
    Fc Dordrecht=Lgwwg
    Fortuna Sittard=Lygyy
    Groningen=Lwgww
    Nec Nijmegen=Mrgkr
    Nac Breda=Bykky
    Fc Twente Enschede=Lrwrr
    Sbv Excelsior Rotterdam=Rrkkk
    Feyenoord=Mrwkk
    Pec Zwolle=Lbwwb
    Rkc Waalwijk=Lybby
    Az Alkmaar=Lrwww
    Vitesse Arnheim=Rykkk
    Go Ahead Eagles Deventer=Rrydr
    Roda Jc Kerkrade=Lykky
    PSV Eindhoven=Rrwkw
    Ajax=Cwrww
    Vvv Venlo=Lykky
    Fc Emmen=Lrwwr
    Fc Volendam=Lowoo
    De Graafschap Doetinchem=Hbwwb
    Sc Cambuur Leeuwarden=Lybby
    Almere City Fc=Lrkrr
    Sc Telstar=Lwkww
    Rbc Roosendaal=Lobbo
    # Bundesliga
    Eintracht Frankfurt=Rkrkk
    1 Fsv Mainz 05=Lrwwr
    1 Fc Koln=Lwrww
    Fc Augsburg=Lwrww
    Werder Bremen=Lgwwg
    Fc Schalke 04=Lbwwb
    Borussia Monchengladbach=Lwkww
    Stuttgart=Fwrww
    Bayer Leverkusen=Lrkkr
    Wolfsburgo=Lgwgg
    Borussia Dortmund=Lykky
    Hannover 96=Lrkkk
    Tsg 1899 Hoffenheim=Lbwbb
    Sc Freiburg=Lrkrr
    Hamburger Sv=Lwbrb
    Hertha Bsc=Rbwbb
    Bayern Múnich=Lrwrr
    Vfl Bochum=Lbwbb
    1 Fc Nurnberg=Lmkkm
    1 Fc Union Berlin=Lrwwr
    Arminia Bielefeld=Lbwkb
    Rasenballsport Leipzig=Lwrrw
    Fc St Pauli=Lttwt
    Sc Paderborn 07=Lbkkb
    Sv Darmstadt 98=Lbwbb
    Fc Energie Cottbus=Lrwwr
    Fortuna Dusseldorf=Lrwrr
    1 Fc Kaiserslautern=Lrwrr
    1 Fc Heidenheim 1846=Lrbbr
    Msv Duisburg=Hbwbw
    Spvgg Greuther Furth=Hgwwg
    Sv 07 Elversberg=Lwkkw
    Holstein Kiel=Lbwwr
    Eintracht Braunschweig=Lybby
    Fc Hansa Rostock=Lbwwb
    Fc Ingolstadt 04=Lrkkr
    Alemannia Aachen=Rykkk
    Karlsruher Sc=Lbwbb
    # La Liga
    Fc Getafe=Lbwbb
    Ud Levante=Rbmbb
    Real Betis=Rgwwg
    Athletic Bilbao=Rrwkk
    Espanyol Barcelona=Rbwbb
    Osasuna=Lrnnn
    Atlético de Madrid=Rrwbr
    Mallorca=Lrkkk
    Real Valladolid=Rvwvv
    Rayo Vallecano=Bwrww
    Celta de Vigo=Lcwwc
    Deportivo Alaves=Rbwbb
    Sevilla=Lwrww
    Valencia=Lwkkw
    Villarreal=Lybyy
    Málaga=Rcwwc
    Fc Elche=Fwgww
    Granada=Hrwbr
    Real Sociedad=Rbwwb
    Deportivo de La Coruña=Rbwbb
    Barcelona=Rbmbb
    Real Madrid=Lwdww
    Fc Cadiz=Lybby
    Ud Las Palmas=Lybby
    Racing de Santander=Lwgkk
    Fc Girona=Rrwrr
    Cd Leganes=Rbwwb
    Ud Almeria=Rrwbr
    Sporting Gijon=Rrwbr
    Sd Eibar=Rbmbb
    Real Zaragoza=Lwbbb
    Sd Huesca=Rbmbb
    Real Oviedo=Lbwwb
    Recreativo Huelva=Rbwwb
    Cd Numancia=Lrbbr
    Hercules Alicante=Rbwkk
    Fc Cordoba=Rgwwg
    Gimnastic De Tarragona=Lmwmm
    Deportivo Xerez=Lbwbb
    Cd Teneriffa=Lwbbw
    Real Murcia=Lmwwm
    # Ligue 1
    Ogc Nizza=Rrkkk
    Fc Metz=Lmwmm
    Lorient=Lokko
    Fc Nantes=Lygyy
    Toulouse=Lvwvv
    Aj Auxerre=Lwbww
    Olympique de Marsella=Lwcww
    Losc Lille=Lrnnr
    Rc Strassburg Alsace=Lbwwb
    Es Troyes Ac=Lbwbb
    Fc Stade Rennes=Lrkkr
    Rc Lens=Ryrkr
    As Saint Etienne=Lgwwg
    Montpellier Hsc=Lnonn
    Sco Angers=Rkwkk
    Mónaco=Drwww
    Stade Brest 29=Lrwwr
    Olympique de Lyon=Vwbww
    Ac Le Havre=Mcnnc
    Paris Saint-Germain=Cnrnn
    Fc Girondins Bordeaux=Vnwnn
    Ajaccio=Rrwwr
    Stade Reims=Srwwr
    Sm Caen=Rbrbb
    Dijon Fco=Lrwwr
    As Nancy Lorraine=Lrwrr
    Sc Bastia=Lbwwb
    Fc Sochaux Montbeliard=Lybby
    Le Mans Fc=Lryrr
    Ea Guingamp=Lrkkr
    Fc Valenciennes=Lrwrr
    Clermont Foot 63=Lrbbr
    Amiens Sc=Lwkkw
    Thonon Evian Grand Geneve Fc=Lpwpp
    Paris Fc=Lnwnn
    Nimes Olympique=Lrwwr
    Grenoble Foot 38=Lbwbb
    Gfc Ajaccio=Rrbbb
    Athletic Club Arlesien=Lbybb
    Us Boulogne=Rrkkk
    Cs Sedan Ardennes=Lgrrg
    # Premier League
    Afc Sunderland=Rrwkk
    Aston Villa=Smcww
    West Ham=Smcwm
    Fulham=Lwkkw
    Crystal Palace=Rrbbb
    Liverpool=Lrwrr
    Arsenal=Srwwr
    Everton=Lbwwb
    Fc Burnley=Smcww
    Newcastle United=Rkwkk
    Manchester United=Lrkwk
    Manchester City=Lcwwc
    Tottenham=Lwnnw
    Wolverhampton=Lokko
    Chelsea=Lbwbw
    Brighton Amp Hove Albion=Rbwbb
    Hull City=Rokko
    Afc Bournemouth=Rrkkk
    Fc Watford=Rykkk
    West Bromwich Albion=Rnwwn
    Fc Southampton=Rrwkr
    Leicester City=Lbwwb
    Norwich=Lyggy
    Sheffield United=Rrwkk
    Fc Brentford=Rrwkr
    Stoke City=Rrwww
    Nottingham Forest=Lrwwr
    Leeds United=Lwyww
    Wigan Athletic=Rbwbb
    Bolton=Lwnnw
    Blackburn Rovers=Mbwwb
    Queens Park Rangers=Hbwww
    Ipswich Town=Lbwwb
    Birmingham City=Lbwwb
    Fc Reading=Hbwbb
    Fc Middlesbrough=Frwrr
    Cardiff City=Lbwbb
    Fc Portsmouth=Lbwwr
    Swansea City=Lwkww
    Luton Town=Lonnw
    Huddersfield Town=Rbwwb
    Fc Blackpool=Lowwo
    Coventry City=Lcwcc
    Derby County=Lwkkw
    Charlton Athletic=Lrwwr
    # Liga Argentina
    Club Atletico Sarmiento Junin=Lgwgg
    Club Atletico Huracan=Lwrww
    Club Atletico Banfield=Rgwwg
    Club Atletico Central Cordoba Sde=Rkwkk
    Ca Belgrano=Lckkc
    Defensa Y Justicia=Lygyy
    Arsenal Futbol Club=Bcrcc
    Club Atletico Newells Old Boys=Mrkkk
    Club Atletico Rosario Central=Rybby
    Club Deportivo Godoy Cruz Antonio Tomba=Lbwbb
    Argentinos Juniors=Lrwrr
    Club De Gimnasia Y Esgrima La Plata=Fwnww
    Club Atletico Tigre=Lbrbb
    Club Atletico Patronato=Rrkkk
    Club Atletico Union=Rrwbb
    Club Atletico Lanus=Lmwmm
    Club Atletico Tucuman=Rcwwc
    Club Atletico Independiente=Lrwrr
    Club Estudiantes De La Plata=Rrwkk
    Club Atletico Aldosivi=Rgygg
    Ca All Boys Buenos Aires=Lwkkw
    Ca Tiro Federal=Rbwbb
    Gimnasia Y Esgrima De Jujuy=Rcwkw
    Gimnasia Y Esgrima De Mendoza=Rkwkk
    Aa Estudiantes De Rio Cuarto=Rcwcc
    Club Atletico Velez Sarsfield=Vwbww
    Club Atletico Talleres=Rnwnn
    Club Atletico San Lorenzo De Almagro=Rbrbb
    Club Atletico Platense=Fwttw
    Club Atletico Colon=Mrkkk
    Club Atletico Barracas Central=Rrwrr
    Club Atletico Boca Juniors=Fbybb
    Racing Club=Rcwkk
    Club Atletico River Plate=Bwrkw
    Club Atletico Temperley=Lcwcc
    Cd Riestra=Lkwkk
    Club Atletico San Martin Sj=Rgkkk
    Atletico De Rafaela=Rcwcc
    Quilmes Atletico Club=Lwnnw
    Instituto Ac Cordoba=Rrwwr
    Club Olimpo=Rykkk
    Independiente Rivadavia=Lnwnn
    Club Mutual Crucero Del Norte=Lyryy
    Ca San Martin Tucuman=Rrwrr
    Ca Chacarita Juniors=Rrkkk
    Nueva Chicago=Rgkkk
  `;

  const COLORES = {
    w: "#f4f7f5", k: "#2a2f36", r: "#d8343c", b: "#2f62c9", n: "#26366e", c: "#79c0ee",
    y: "#f7d33c", g: "#2e9e58", q: "#1c5a3a", o: "#f08a2c", v: "#7b4bb3", m: "#8c2b45",
    d: "#d3ae5a", p: "#f4a6c4", a: "#9aa6ad", t: "#7a5236", j: "#1f8f7a",
  };

  // ID|nombre|piel (1 clara a 5 oscura), peinado, pelo, barba|club que viste, si no es el último.
  // El nombre es solo para leer la lista.
  const CONOCIDOS = `
    28003|Lionel Messi|2 corto o barba|
    68290|Neymar|3 mohicano o candado|
    342229|Kylian Mbappé|4 rapado k nada|
    25557|Sergio Ramos|2 corto c barba|Real Madrid
    44352|Luis Suárez|2 corto k sombra|
    2904|Rafa Márquez|3 media k sombra|Barcelona
    60445|Jonathan dos Santos|3 corto k sombra|
    44674|Giovani dos Santos|3 corto k sombra|
    7600|Andrés Iniesta|1 calvo c sombra|
    18944|Gerard Piqué|2 corto c barba|
    65230|Sergio Busquets|2 corto k sombra|
    3373|Ronaldinho|4 largo k candado|Barcelona
    3207|Thierry Henry|5 rapado k candado|Arsenal
    3455|Zlatan Ibrahimović|2 coleta k candado|
    45320|Ángel Di María|2 corto k nada|
    125781|Antoine Griezmann|2 media r sombra|
    15951|Dani Alves|4 rapado k candado|Barcelona
    8198|Cristiano Ronaldo|3 copete k nada|Real Madrid
    418560|Erling Haaland|1 coleta r nada|
    50935|Chicharito|2 corto c nada|
    35773|Carlos Vela|3 corto k barba|
    29559|Guillermo Ochoa|3 rizado c nada|América
    416090|Julián Quiñones|5 trenzas k barba|
    20506|Andrés Guardado|2 corto c barba|
    122043|Héctor Herrera|3 corto k nada|
    206040|Raúl Jiménez|3 corto k barba|
    316889|Hirving Lozano|3 corto k nada|
    401356|Edson Álvarez|4 corto k nada|
    43907|André-Pierre Gignac|2 corto k barba|
    27992|Luka Modrić|1 media r nada|Real Madrid
    148455|Mohamed Salah|3 afro k barba|
    38253|Robert Lewandowski|1 corto c nada|
    132098|Harry Kane|1 corto r barba|
    88755|Kevin De Bruyne|1 corto p nada|Manchester City
    18922|Karim Benzema|3 rapado k barba|
    26399|Sergio Agüero|2 corto k sombra|Manchester City
    3139|David Beckham|1 corto r sombra|LA Galaxy
    371998|Vinicius Junior|5 rapado k nada|
    88103|James Rodríguez|2 corto k sombra|
    53563|Oribe Peralta|3 corto k nada|
    286339|Henry Martin|2 corto c barba|
    552955|Santiago Gimenez|2 corto c barba|
    424689|Alexis Vega|3 corto k sombra|
    28066|Cuauhtémoc Blanco|3 corto k nada|
    597728|Marcel Ruiz|3 corto k nada|
    29573|Jared Borgetti|2 corto c nada|
    39494|Claudio Suárez|3 corto k nada|
    29579|Pável Pardo|2 corto c nada|
    53592|Jonathan Orozco|2 corto k barba|
    52965|Hugo Ayala|2 corto k barba|
    58642|Jorge Torres Nilo|3 corto k sombra|
    356042|Carlos Acevedo|3 corto k barba|
    234918|Rodolfo Pizarro|2 corto c barba|
    398073|Achraf Hakimi|3 corto k sombra|
    204103|Adama Traoré|5 rapado k nada|
    34495|Adriano|3 rapado k nada|
    88490|Aleix Vidal|2 corto c barba|
    597|Aleksandr Hleb|1 media c nada|
    27394|Alex Song|5 trenzas k barba|
    40433|Alexis Sánchez|3 corto k nada|
    99343|Ander Herrera|1 corto r sombra|
    221025|André Gomes|2 corto k barba|
    466810|Ansu Fati|5 afro k nada|
    21369|Arda Turan|2 rapado k barba|
    362842|Arthur Melo|2 corto k sombra|
    37666|Arturo Vidal|3 mohicano k nada|
    44675|Bojan Krkic|2 corto c nada|
    7594|Carles Puyol|2 largo c nada|
    284854|Carles Aleñá|2 corto r nada|
    372246|Carlos Soler|2 corto c nada|
    16306|Casemiro|3 corto k nada|
    8806|Cesc Fàbregas|2 corto c barba|
    40423|Claudio Bravo|2 corto k barba|
    182904|Clément Lenglet|1 corto c sombra|
    141834|Cristian Tello|2 corto k nada|
    141050|Danilo Pereira|5 rapado k nada|
    7980|David Villa|2 corto k candado|
    439750|Dayne St. Clair|4 rizado k sombra|
    255916|DeAndre Yedlin|4 afro k sombra|
    8564|Deco|3 corto k nada|
    165007|Denis Suárez|1 corto c nada|
    723561|Drake Callender|3 rizado k barba|
    5343|Edmílson|4 rapado k nada|
    3176|Eidur Gudjohnsen|1 corto r nada|
    350219|Fabián Ruiz|2 corto c sombra|
    909758|Federico Redondo|2 media c nada|
    412669|Francisco Trincão|2 rizado c nada|
    326330|Frenkie de Jong|1 corto r nada|
    7968|Gabriel Milito|2 corto k nada|
    49499|Georginio Wijnaldum|4 trenzas k barba|
    129476|Gerard Deulofeu|2 corto c sombra|
    5757|Gianluca Zambrotta|2 corto c sombra|
    315858|Gianluigi Donnarumma|2 corto k barba|
    3191|Giovanni van Bronckhorst|3 corto k nada|
    709726|Hugo Ekitiké|4 rizado k nada|
    3514|Henrik Larsson|2 rapado r sombra|
    15760|Ibrahim Afellay|3 corto k nada|
    126665|Idrissa Gueye|5 rapado k nada|
    617074|Ilaix Moriba|5 afro k nada|
    32467|Ivan Rakitic|1 corto r barba|
    283170|Iñaki Peña|2 corto c nada|
    146227|Jasper Cillessen|1 corto r nada|
    19981|Javier Mascherano|2 calvo k barba|
    7611|Javier Saviola|2 corto k nada|
    605184|Jean-Clair Todibo|5 trenzas k nada|
    69751|Jordi Alba|2 corto k sombra|
    7537|José Manuel Pinto|2 trenzas c candado|
    162569|Josef Martínez|3 corto r barba|
    126719|Juan Bernat|2 corto k barba|
    85148|Julian Draxler|1 corto k sombra|
    7829|Juliano Belletti|2 corto c nada|
    5404|Jérémy Mathieu|1 corto c sombra|
    16922|Kevin-Prince Boateng|4 mohicano k barba|
    79422|Keylor Navas|2 corto k nada|
    126710|Layvin Kurzawa|4 rapado k sombra|
    166237|Leandro Paredes|2 corto k barba|
    606872|Leonardo Campana|2 corto c nada|
    3521|Lilian Thuram|5 calvo k nada|
    126664|Lucas Digne|2 corto c barba|
    5299|Ludovic Giuly|2 corto c sombra|
    323704|Malcom|4 rizado k nada|
    99922|Marc Bartra|2 corto c barba|
    54164|Marc Crosas|2 corto c barba|
    284857|Marc Cucurella|2 afro c barba|
    74857|Marc-André ter Stegen|1 corto r sombra|
    102558|Marco Verratti|2 corto k barba|
    3515|Mark van Bommel|2 corto k nada|
    181767|Marquinhos|3 corto k nada|
    95732|Martin Braithwaite|4 corto k barba|
    68863|Mauro Icardi|2 corto c barba|
    26263|Maxi López|2 largo r nada|
    4317|Maxwell|2 corto k barba|
    44162|Miralem Pjanić|2 corto k sombra|
    223725|Munir El Haddadi|2 corto k nada|
    70934|Nolito|2 corto k barba|
    348026|Nordi Mukiele|5 rapado k nada|
    616341|Nuno Mendes|4 rapado k nada|
    231572|Nélson Semedo|5 rapado k candado|
    7916|Oleguer|2 rizado c nada|
    66100|Oriol Romeu|2 corto c barba|
    288230|Ousmane Dembélé|5 corto k nada|
    74230|Pablo Sarabia|2 corto c barba|
    126716|Paco Alcácer|2 corto k barba|
    57229|Paulinho|4 rapado k nada|
    683840|Pedri|2 corto k nada|
    65278|Pedro|2 corto k nada|
    80444|Philippe Coutinho|2 corto k nada|
    282041|Presnel Kimpembe|5 rapado k barba|
    129473|Rafinha|2 corto c barba|
    258027|Renato Sanches|5 trenzas k nada|
    331511|Riqui Puig|1 corto r nada|
    251836|Robert Taylor|1 corto r sombra|
    255901|Rodrigo De Paul|2 corto k barba|
    480267|Ronald Araújo|4 rizado k nada|
    4257|Samuel Eto'o|5 rapado k nada|Barcelona
    126540|Samuel Umtiti|5 rapado k barba|
    85370|Sergi Roberto|2 corto c barba|
    282429|Sergio Reguilón|2 corto k nada|
    207302|Sergio Rico|2 corto k barba|
    361104|Sergiño Dest|4 corto k nada|
    5486|Seydou Keita|5 rapado k nada|
    3359|Sylvinho|2 corto k nada|
    60444|Thiago Alcántara|2 corto k barba|
    7602|Thiago Motta|2 corto k nada|
    15904|Thomas Vermaelen|1 corto r nada|
    228948|Thilo Kehrer|4 corto k nada|
    487469|Vitinha|2 corto c nada|
    7589|Víctor Valdés|2 rapado k sombra|
    35813|Víctor Vázquez|2 corto k barba|
    810092|Warren Zaïre-Emery|5 trenzas k nada|
    215473|William Yarbrough|2 corto c barba|
    7607|Xavi|2 corto k nada|
    566931|Xavi Simons|3 trenzas r nada|
    13091|Yaya Touré|5 rapado k nada|Manchester City
    289446|Yerry Mina|5 rapado k nada|
    5283|Éric Abidal|5 calvo k nada|
    331505|Óscar Mingueza|2 media c nada|
    3755|Óscar Ustari|2 corto k barba|
    401572|Germán Berterame|2 corto k barba|
    999127|Benja Cremaschi|2 corto c nada|
    728221|Facundo Farías|2 corto k nada|
    872184|Tadeo Allende|2 corto c nada|
    3366|Kaká|2 corto k nada|Milan
    3979|Iker Casillas|2 corto k sombra|
    44501|Marcelo|4 afro k sombra|
    31909|Toni Kroos|1 corto r nada|
    39381|Gareth Bale|1 coleta c nada|
    7349|Raúl|2 corto k nada|Real Madrid
    3332|Wayne Rooney|1 corto c sombra|Manchester United
    3109|Steven Gerrard|1 corto c nada|Liverpool
    3163|Frank Lampard|1 corto c nada|Chelsea
    3924|Didier Drogba|5 trenzas k candado|Chelsea
    5817|Andrea Pirlo|2 media c barba|Juventus
    5023|Gianluigi Buffon|2 media k sombra|Juventus
    5958|Francesco Totti|2 corto c sombra|
    5803|Paolo Maldini|2 media k sombra|
    4289|Alessandro Del Piero|2 corto k nada|
    4673|Wesley Sneijder|1 rapado r nada|Inter de Milán
    4360|Arjen Robben|1 calvo r nada|
    22068|Franck Ribéry|2 corto c barba|Bayern Múnich
    58358|Thomas Müller|1 corto c nada|
    17259|Manuel Neuer|1 corto r nada|
    2514|Bastian Schweinsteiger|1 corto r sombra|Bayern Múnich
    2219|Philipp Lahm|1 corto c nada|
    35664|Mesut Özil|2 corto k nada|Arsenal
    3408|Diego Forlán|2 media r nada|
    48280|Edinson Cavani|2 largo k barba|
    39152|Radamel Falcao|2 media k barba|
    91970|Juan Guillermo Cuadrado|5 trenzas k nada|
    54928|Diego Godín|2 corto k barba|
    122153|Paul Pogba|5 rapado k barba|
    225083|N'Golo Kanté|5 rapado k nada|
    82442|Olivier Giroud|2 corto k barba|
    50202|Eden Hazard|2 corto k barba|Chelsea
    96341|Romelu Lukaku|5 rapado k barba|
    139208|Virgil van Dijk|4 coleta k barba|
    200512|Sadio Mané|5 mohicano k nada|
    131789|Roberto Firmino|3 coleta k barba|
    91845|Heung-min Son|2 corto k nada|
    581678|Jude Bellingham|4 corto k nada|
    433177|Bukayo Saka|5 rapado k nada|
    406635|Phil Foden|1 corto c nada|
    203460|Jack Grealish|1 media c barba|
    357662|Declan Rice|1 corto c barba|
    316264|Martin Ødegaard|1 corto r nada|
    598577|Florian Wirtz|1 corto c nada|
    580195|Jamal Musiala|4 rizado k nada|
    937958|Lamine Yamal|4 rizado r nada|
    411295|Raphinha|3 corto k sombra|
    412363|Rodrygo|4 corto k nada|
    369081|Federico Valverde|2 corto k sombra|
    161056|Joshua Kimmich|1 corto c sombra|
    406625|Lautaro Martínez|2 corto k barba|
    206050|Paulo Dybala|2 corto c barba|
    39153|Gonzalo Higuaín|2 corto k barba|
    576024|Julián Álvarez|2 corto k nada|
    648195|Enzo Fernández|2 corto k sombra|
    534033|Alexis Mac Allister|1 corto p barba|
    111873|Emiliano Martínez|2 corto k barba|
    4276|Carlos Tévez|3 media k nada|Club Atletico Boca Juniors
    3854|Juan Román Riquelme|2 corto k nada|
    3143|Juan Sebastián Verón|2 calvo k candado|
    1161|Javier Zanetti|2 corto k nada|
    3140|Ronaldo|3 rapado k nada|Corinthians Sao Paulo
    3372|Rivaldo|3 corto k nada|
    15511|Robinho|4 corto k nada|
    29241|Thiago Silva|4 corto k nada|
    46741|David Luiz|2 afro c sombra|
    363205|Gabriel Jesus|4 corto k nada|
    4380|Robin van Persie|1 corto c nada|
    4010|Dirk Kuyt|1 corto r nada|
    4072|Peter Crouch|1 corto r nada|
    197838|Jamie Vardy|1 corto c nada|
    14132|Pepe|3 calvo k barba|
    240306|Bruno Fernandes|2 corto k barba|
    241641|Bernardo Silva|2 corto c barba|
    258004|Rúben Dias|2 corto k barba|
    462250|João Félix|2 media c nada|
    357164|Rafael Leão|5 trenzas k barba|
    502670|Khvicha Kvaratskhelia|2 corto c barba|
    401923|Victor Osimhen|5 corto r nada|
    111082|Javier Aquino|3 corto k nada|
    58576|Miguel Layún|2 corto k sombra|
    51046|Héctor Moreno|2 corto c barba|
    131090|Diego Reyes|3 corto k nada|
    344854|Jesús Gallardo|3 corto k barba|
    387687|César Montes|3 corto k barba|
    532937|Johan Vásquez|3 corto k nada|
    532938|Luis Romo|3 corto k sombra|
    353583|Roberto Alvarado|3 corto k nada|
    334042|Orbelín Pineda|3 corto k nada|
    355998|Uriel Antuna|3 corto k nada|
    143045|Alan Pulido|2 corto c barba|
    67685|Marco Fabián|3 corto k sombra|
    31347|Salvador Carmona|3 corto k nada|
    29561|Oswaldo Sánchez|2 corto k nada|Santos Laguna
    38785|Salvador Cabañas|3 corto k nada|América
    135082|Rogelio Funes Mori|2 corto k barba|
    280795|Jonathan Rodríguez|4 corto k nada|
    139503|Enner Valencia|5 rapado k nada|
    39655|Humberto Suazo|3 corto k nada|
    30916|Christian Benítez|5 rapado k nada|
    66106|Sergio Canales|1 corto r nada|
    66521|Keisuke Honda|2 corto r nada|
    249776|Diego Valdés|2 corto c barba|
    261503|Álvaro Fidalgo|2 corto c nada|
    465818|Brian Rodríguez|2 corto k nada|
    423619|Luis Malagón|3 corto k nada|
    572705|Kevin Álvarez|3 corto k nada|
    315779|Christian Pulisic|1 corto c nada|
    68|Landon Donovan|1 entradas c nada|LA Galaxy
    27577|Clint Dempsey|2 corto c barba|Seattle Sounders Fc
    4267|Tim Howard|3 calvo k barba|
    39378|Jozy Altidore|5 rapado k barba|
    332697|Weston McKennie|4 rizado k nada|
    5758|Edgar Davids|5 trenzas k nada|
    4168|Clarence Seedorf|5 rapado k nada|Milan
    3516|Edwin van der Sar|1 corto c nada|
    3407|Ruud van Nistelrooy|1 corto c nada|
    167850|Memphis Depay|4 trenzas k barba|
    121483|Jan Oblak|1 corto c sombra|
    108390|Thibaut Courtois|1 corto c sombra|
    3397|Paul Scholes|1 corto p nada|
    3406|Ryan Giggs|2 corto k sombra|
    3235|Rio Ferdinand|4 rapado k nada|
    3182|Ashley Cole|4 corto k nada|
    3160|John Terry|1 corto c nada|
    5658|Petr Cech|1 corto c nada|
    65|Dimitar Berbatov|2 media k sombra|Manchester United
    8883|Emmanuel Adebayor|5 trenzas k nada|
    3226|Nicolas Anelka|5 rapado k nada|
    3183|Patrick Vieira|5 rapado k nada|
    45146|Mario Balotelli|5 mohicano r nada|
    38593|Marek Hamsik|1 mohicano k barba|
    133964|Lorenzo Insigne|2 corto k barba|
    56416|Dries Mertens|1 corto c barba|
    105521|Ciro Immobile|2 corto c barba|
    255942|Nicolò Barella|2 corto c nada|
    3410|Hernán Crespo|2 media k nada|
    22202|Diego Milito|2 corto k nada|
    7520|Esteban Cambiasso|2 calvo c nada|
    5938|Walter Samuel|2 corto c barba|
    18301|Maicon|4 rapado k nada|
    22412|Júlio César|2 corto k nada|
  `;

  const PIEL = { 1: "#f3c9a5", 2: "#e3ad82", 3: "#c98d60", 4: "#99623f", 5: "#6b412b" };
  // Un solo tono de dibujo para quien no tiene rasgos a mano: los datos no dicen cómo es.
  const PIEL_NEUTRA = "#d9a47a";
  const PELO = { k: "#221a18", c: "#5a3825", o: "#7d4e2c", r: "#d9b25a", p: "#b5562a", g: "#a7abae" };
  const PEINADOS = ["corto", "rapado", "copete", "media", "rizado", "entradas", "coleta", "mohicano"];
  const BARBAS = ["nada", "sombra", "barba", "candado"];
  const BOTAS = ["#ffffff", "#ff5d5d", "#ffe14d", "#5df0c0", "#58b7ff", "#ff8ad1", "#ff9d3c", "#b9c2c7",
    "#c792ff", "#9be15d", "#d64545", "#3f7bd9"];
  const CINTAS = ["#ffffff", "#ff5d5d", "#58b7ff", "#ffe14d"];
  const PELOS_COMUNES = ["#221a18", "#2f2320", "#3d2a20", "#5a3825", "#6b452b", "#191a20"];
  const ARGENTINA = { dibujo: "R", colores: ["#79c0ee", "#f4f7f5"], short: "#2a2f36", medias: "#f4f7f5" };
  const GENERICO = { dibujo: "L", colores: ["#7fb5a3", "#eaf3ef"], short: "#eaf3ef", medias: "#7fb5a3" };

  const lineas = (texto) => texto.split("\n").map((l) => l.trim()).filter((l) => l && l[0] !== "#");

  const uniformes = new Map(lineas(CLUBES).map((linea) => {
    const [club, clave] = linea.split("=");
    const [dibujo, uno, dos, corto, medias] = clave;
    return [club, {
      dibujo, colores: [COLORES[uno], COLORES[dos]], short: COLORES[corto], medias: COLORES[medias],
    }];
  }));

  const conocidos = new Map(lineas(CONOCIDOS).map((linea) => {
    const [id, nombre, rasgos, club] = linea.split("|");
    const [piel, peinado, pelo, barba] = rasgos.split(" ");
    return [Number(id), { nombre, piel: PIEL[piel], peinado, pelo: PELO[pelo], barba, club }];
  }));

  // Números bien repartidos a partir del ID: siempre los mismos para el mismo jugador.
  function dados(id) {
    let n = id | 0;
    return (caras) => {
      n = (n + 0x6d2b79f5) | 0;
      let t = Math.imul(n ^ (n >>> 15), 1 | n);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) % caras;
    };
  }

  function uniforme(club) {
    return uniformes.get(club.trim()) ?? GENERICO;
  }

  function de(id, club) {
    const dado = dados(id);
    const azar = {
      piel: PIEL_NEUTRA,
      peinado: PEINADOS[dado(PEINADOS.length)],
      pelo: PELOS_COMUNES[dado(PELOS_COMUNES.length)],
      barba: BARBAS[dado(BARBAS.length)],
      botas: BOTAS[dado(BOTAS.length)],
      mangas: dado(3) === 0,
      cinta: dado(4) === 0 ? CINTAS[dado(CINTAS.length)] : null,
    };
    const propio = conocidos.get(id);
    const ropa = id === 28003 ? ARGENTINA : uniforme(propio?.club || club);
    if (!propio) return { ...azar, ...ropa };
    const { piel, peinado, pelo, barba } = propio;
    return { ...azar, mangas: false, cinta: null, piel, peinado, pelo, barba, ...ropa };
  }

  globalThis.Aspecto = { de, uniformes, conocidos };
})();
