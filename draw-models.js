"use strict";
// Original, deliberately simple coloring-page artwork. Each model shares the
// same geometry for its faint tracing guide, colored reference and thumbnail.
(() => {
 const C={ink:"#34465a",white:"#fffdf3",cream:"#fff0cc",pink:"#f39eb5",red:"#e95659",orange:"#f6a044",yellow:"#f8d259",green:"#74c785",teal:"#5fc9b9",blue:"#70b8ee",purple:"#a68be5",brown:"#b47c51",darkbrown:"#785638",gray:"#9fb1bd",navy:"#43647f"};
 const P=(d,f=null)=>({d,f});
 const E=(x,y,rx,ry,f,rot=0)=>({ellipse:[x,y,rx,ry,rot],f});
 const R=(x,y,w,h,r,f)=>({rect:[x,y,w,h,r],f});
 const D=(x,y,r=4)=>E(x,y,r,r,C.ink);
 const eye=(x,y,r=6)=>[E(x,y,r+2,r+4,C.white),D(x,y+1,r)];
 const smile=(x,y)=>P(`M${x-15} ${y} Q${x} ${y+18} ${x+15} ${y}`);
 const star=(x,y,r,f=C.yellow)=>P(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;return (i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1)}).join(' ')+' Z',f);
 const models=[];
 function add(id,name,group,parts){models.push({id,name,group,parts})}
 const groups={animals:"Animais",objects:"Objetos",characters:"Personagens",nature:"Natureza",vehicles:"Transportes"};
 add("bunny","Coelhinho","animals",[
  E(180,196,80,75,C.white),E(131,251,45,20,C.cream),E(229,251,45,20,C.cream),
  E(131,73,23,55,C.white,-.23),E(229,73,23,55,C.white,.23),
  E(131,73,11,39,C.pink,-.23),E(229,73,11,39,C.pink,.23),
  E(180,135,82,65,C.white),E(180,200,40,42,C.cream),E(112,204,23,37,C.white,-.35),E(248,204,23,37,C.white,.35),
  ...eye(150,131,8),...eye(210,131,8),E(180,153,10,7,C.pink),smile(180,165),P("M169 175 V185 H191 V175",C.white)
 ]);
 add("fox","Raposa","animals",[
  P("M218 221 Q303 152 326 203 Q334 246 258 260 Q227 265 211 246Z",C.orange),P("M306 175 Q345 194 318 230 L293 221 Q303 197 306 175Z",C.cream),
  E(178,207,66,65,C.orange),E(178,222,33,37,C.cream),E(126,263,31,12,C.darkbrown),E(226,263,31,12,C.darkbrown),
  P("M96 124 L103 40 Q145 48 162 88 Q182 81 200 88 Q233 54 257 42 L265 124 Q253 186 180 194 Q107 186 96 124Z",C.orange),
  P("M112 66 L144 94 L116 109Z",C.pink),P("M249 66 L215 94 L244 109Z",C.pink),
  P("M106 142 Q145 130 180 162 Q215 130 254 142 Q235 195 180 193 Q125 195 106 142Z",C.cream),
  ...eye(147,135,7),...eye(213,135,7),E(180,164,12,8,C.darkbrown),smile(180,173)
 ]);
 add("cat","Gatinho","animals",[
  P("M235 236 Q323 244 304 159 Q296 142 283 155 Q279 160 286 179 Q298 207 245 212Z",C.orange),
  E(176,205,63,65,C.orange),E(176,226,32,40,C.cream),E(140,265,31,12,C.cream),E(212,265,31,12,C.cream),
  P("M96 127 L100 51 L151 91 Q179 82 209 91 L260 51 L265 127 Q268 194 180 195 Q92 194 96 127Z",C.orange),
  P("M113 74 L139 99 L112 111Z",C.pink),P("M247 74 L221 99 L248 111Z",C.pink),
  ...eye(149,135,8),...eye(211,135,8),E(180,159,10,7,C.pink),smile(180,168),
  P("M119 154 L76 144 M117 167 L70 172 M241 154 L284 144 M243 167 L290 172"),P("M164 91 L171 111 M195 89 L190 111")
 ]);
 add("dog","Cachorrinho","animals",[
  E(180,216,73,54,C.brown),E(180,228,35,37,C.cream),E(136,261,37,16,C.brown),E(224,261,37,16,C.brown),
  E(102,135,29,53,C.darkbrown,.4),E(258,135,29,53,C.darkbrown,-.4),
  E(180,133,75,67,C.brown),E(180,156,39,29,C.cream),...eye(150,125,8),...eye(210,125,8),E(180,149,13,8,C.ink),smile(180,161),
  P("M125 194 Q180 209 235 194 L235 207 Q180 225 125 207Z",C.red),E(180,217,10,11,C.yellow)
 ]);
 add("elephant","Elefante","animals",[
  E(180,193,76,70,C.gray),R(122,224,40,43,13,C.gray),R(198,224,40,43,13,C.gray),
  E(96,133,49,69,C.gray,-.3),E(264,133,49,69,C.gray,.3),E(94,134,28,45,C.pink,-.3),E(266,134,28,45,C.pink,.3),
  E(180,129,81,70,C.gray),...eye(147,128,8),...eye(213,128,8),
  P("M169 152 Q146 176 163 211 Q179 242 208 217 Q225 203 213 191 Q201 181 197 199 Q188 209 184 194 Q176 174 191 155Z",C.gray),
  P("M169 176 L187 178 M166 190 L184 191")
 ]);
 add("lion","Leão","animals",[
  E(180,215,70,54,C.orange),E(140,260,40,15,C.yellow),E(220,260,40,15,C.yellow),
  P("M180 28 Q208 12 224 47 Q259 25 269 68 Q306 69 294 106 Q333 129 305 158 Q323 190 282 198 Q285 238 247 230 Q221 260 195 236 Q163 264 143 236 Q109 240 98 207 Q53 213 65 176 Q32 148 65 119 Q48 81 88 73 Q96 37 134 52 Q151 21 180 28Z",C.brown),
  E(119,99,26,25,C.orange),E(241,99,26,25,C.orange),E(180,140,87,78,C.yellow),
  ...eye(149,133,8),...eye(211,133,8),E(160,166,26,20,C.cream),E(200,166,26,20,C.cream),E(180,153,13,9,C.darkbrown),smile(180,176)
 ]);
 add("turtle","Tartaruga","animals",[
  E(106,236,32,19,C.green),E(220,236,33,19,C.green),P("M77 184 L39 174 L68 207Z",C.green),
  E(265,169,40,33,C.green),E(174,180,108,62,C.yellow),
  P("M73 185 Q77 70 163 65 Q258 49 274 185 Q178 212 73 185Z",C.green),
  P("M164 65 L135 116 L166 153 L211 133 L226 81 M135 116 L96 118 M166 153 L152 186 M211 133 L250 175"),
  ...eye(279,157,6),P("M267 181 Q283 191 295 178")
 ]);
 add("fish","Peixinho","animals",[
  P("M102 150 Q60 85 29 99 L46 150 L29 204 Q69 215 103 163Z",C.orange),
  P("M148 94 Q155 41 206 57 L234 97Z",C.yellow),P("M150 207 Q175 253 211 236 L221 209Z",C.yellow),
  E(184,151,108,70,C.orange),P("M201 86 Q176 151 201 217",null),P("M132 97 Q110 150 132 206 M162 83 Q144 151 163 219"),
  P("M176 144 Q140 130 132 162 Q156 181 179 161Z",C.yellow),...eye(247,130,10),P("M261 172 Q278 181 288 167"),
  E(307,82,9,9,C.blue),E(326,57,13,13,C.blue)
 ]);
 add("butterfly","Borboleta","animals",[
  P("M177 156 Q131 20 49 48 Q3 77 65 147 Q14 196 65 243 Q140 280 177 174Z",C.pink),
  P("M183 156 Q229 20 311 48 Q357 77 295 147 Q346 196 295 243 Q220 280 183 174Z",C.purple),
  E(100,110,25,31,C.yellow,-.45),E(260,110,25,31,C.yellow,.45),E(111,203,28,27,C.orange),E(249,203,28,27,C.orange),
  E(180,172,17,75,C.teal),E(180,102,24,25,C.teal),P("M170 81 Q151 45 132 54 M190 81 Q209 45 228 54"),D(173,101,3),D(187,101,3)
 ]);
 add("owl","Corujinha","animals",[
  E(180,178,88,91,C.brown),E(111,190,30,59,C.darkbrown,.35),E(249,190,30,59,C.darkbrown,-.35),
  E(180,207,48,54,C.cream),P("M101 105 L94 45 L151 73 Q180 60 209 73 L266 45 L259 105 Q254 163 180 163 Q106 163 101 105Z",C.brown),
  E(143,112,36,36,C.cream),E(217,112,36,36,C.cream),...eye(143,113,12),...eye(217,113,12),P("M160 135 L200 135 L180 158Z",C.orange),
  E(150,266,25,13,C.orange),E(210,266,25,13,C.orange),P("M151 196 Q162 207 173 196 M188 196 Q199 207 210 196 M166 222 Q180 233 194 222")
 ]);
 add("house","Casinha","objects",[
  R(75,123,210,142,5,C.cream),P("M43 129 L180 31 L317 129Z",C.red),R(216,47,35,49,3,C.brown),P("M43 129 L180 31 L317 129Z",C.red),
  R(153,174,56,91,4,C.brown),D(198,222,4),R(91,151,47,52,4,C.blue),R(230,151,40,52,4,C.blue),
  P("M114 151 V203 M91 177 H138 M250 151 V203 M230 177 H270"),E(180,106,20,20,C.blue)
 ]);
 add("umbrella","Guarda-chuva","objects",[
  P("M176 132 V241 Q176 273 208 273 Q231 273 231 248",null),P("M180 25 V57"),
  P("M34 153 Q49 53 180 53 Q311 53 326 153 Q290 132 253 153 Q217 132 180 153 Q143 132 107 153 Q70 132 34 153Z",C.red),
  P("M107 153 Q111 81 180 53 Q249 81 253 153 Q216 132 180 153 Q144 132 107 153Z",C.yellow),P("M180 53 V153")
 ]);
 add("ball","Bola de futebol","objects",[
  E(180,150,116,116,C.white),P("M180 89 L237 130 L215 196 L145 196 L123 130Z",C.ink),
  P("M180 89 L180 34 M237 130 L291 105 M215 196 L249 242 M145 196 L111 242 M123 130 L69 105"),
  P("M139 42 L180 34 L221 42 L205 64 L155 64Z",C.ink),P("M286 105 L295 149 L278 174 L256 147Z",C.ink),
  P("M74 105 L65 149 L82 174 L104 147Z",C.ink),P("M249 242 L210 263 L200 234 L230 220Z",C.ink),P("M111 242 L150 263 L160 234 L130 220Z",C.ink)
 ]);
 add("backpack","Mochila","objects",[
  R(148,34,64,42,16,C.purple),R(88,68,184,196,38,C.purple),R(100,111,160,141,30,C.pink),R(120,165,120,69,17,C.blue),P("M120 185 H240 M113 101 Q180 67 247 101"),R(163,179,17,16,4,C.yellow),star(180,137,23,C.yellow)
 ]);
 add("kite","Pipa","objects",[
  P("M180 236 Q229 258 240 220 Q247 196 268 212 Q289 230 309 209"),
  P("M180 25 L298 129 L180 236 L62 129Z",C.yellow),P("M180 25 L180 129 L62 129Z",C.blue),P("M180 25 L298 129 L180 129Z",C.red),P("M62 129 L180 129 L180 236Z",C.green),P("M180 129 L298 129 L180 236Z",C.purple),
  P("M239 224 L225 210 L221 237Z",C.pink),P("M268 212 L288 198 L286 224Z",C.orange)
 ]);
 add("icecream","Sorvete","objects",[
  P("M113 153 L180 279 L247 153Z",C.brown),P("M130 187 L215 215 M143 211 L199 233 M229 184 L153 221 M212 215 L168 246"),
  P("M111 154 Q79 143 107 112 Q88 66 140 57 Q151 15 195 35 Q233 26 251 72 Q279 98 252 123 Q279 151 246 160 Q221 177 198 155 Q174 178 152 155 Q128 175 111 154Z",C.pink),
  E(178,38,15,15,C.red),P("M180 23 Q185 11 199 13"),P("M150 85 L160 77 M216 91 L226 99 M179 121 L194 117")
 ]);
 add("cupcake","Cupcake","objects",[
  P("M90 167 L116 264 L244 264 L270 167Z",C.purple),P("M120 181 L140 247 M160 183 L169 247 M200 183 L191 247 M240 181 L220 247"),
  P("M88 174 Q59 145 99 123 Q83 92 122 81 Q125 47 169 47 Q200 9 221 52 Q260 58 256 94 Q293 106 269 136 Q301 167 269 178 Q235 199 207 176 Q180 197 153 176 Q119 197 88 174Z",C.pink),
  E(181,43,15,15,C.red),P("M181 28 Q185 15 200 16"),P("M132 125 L143 133 M200 87 L211 78 M231 140 L240 132 M171 150 L183 142")
 ]);
 add("gift","Presente","objects",[
  P("M180 81 Q116 -4 99 51 Q85 89 180 92 Q275 89 261 51 Q244 -4 180 81Z",C.pink),E(180,85,20,15,C.red),
  R(76,113,208,151,5,C.teal),R(63,87,234,49,7,C.green),R(159,87,42,177,0,C.pink),P("M180 87 V264")
 ]);
 add("robot","Robô amigo","characters",[
  R(112,158,136,91,17,C.blue),R(91,164,24,72,12,C.gray),R(245,164,24,72,12,C.gray),
  R(122,239,48,32,7,C.gray),R(190,239,48,32,7,C.gray),R(96,64,168,96,20,C.teal),
  R(119,88,122,52,18,C.cream),...eye(148,111,8),...eye(212,111,8),P("M167 129 Q180 138 193 129"),
  P("M180 64 V37"),E(180,29,10,10,C.red),R(137,177,86,37,9,C.white),E(156,195,7,7,C.red),E(180,195,7,7,C.yellow),E(204,195,7,7,C.green),P("M154 230 H206")
 ]);
 add("astronaut","Astronauta","characters",[
  R(103,133,42,102,17,C.gray),R(216,133,41,102,17,C.gray),R(130,145,100,113,26,C.white),R(114,240,62,32,9,C.blue),R(184,240,62,32,9,C.blue),
  E(180,102,77,75,C.white),E(180,102,60,54,C.navy),E(180,111,40,40,C.cream),...eye(164,109,5),...eye(196,109,5),smile(180,124),
  R(148,178,64,43,8,C.gray),E(164,193,6,6,C.green),E(180,193,6,6,C.red),P("M158 209 H202"),star(282,57,23)
 ]);
 add("princess","Princesa","characters",[
  P("M149 161 L210 161 Q221 195 266 270 H94 Q137 195 149 161Z",C.pink),P("M180 175 Q168 221 153 270 H207 Q192 221 180 175Z",C.purple),
  E(180,110,69,72,C.brown),E(180,117,49,55,C.cream),P("M132 97 Q166 95 180 61 Q205 103 228 97 Q237 40 180 38 Q122 40 132 97Z",C.brown),
  ...eye(160,117,6),...eye(200,117,6),smile(180,139),
  P("M139 55 L137 17 L164 37 L180 12 L196 37 L223 17 L221 55Z",C.yellow),E(180,39,6,7,C.red),
  E(131,181,18,27,C.purple,.4),E(229,181,18,27,C.purple,-.4),E(119,206,10,23,C.cream,.4),E(241,206,10,23,C.cream,-.4),E(180,181,12,12,C.yellow)
 ]);
 add("dino","Dinossauro","characters",[
  P("M113 194 Q57 182 35 153 Q45 226 122 239Z",C.green),
  P("M120 171 L106 127 L144 152 L153 106 L180 145 L199 112 L214 157Z",C.orange),
  E(171,215,86,49,C.green),E(173,230,45,29,C.cream),R(121,237,35,30,11,C.green),R(198,237,35,30,11,C.green),
  P("M205 207 Q191 176 189 125 Q183 77 224 64 Q267 49 289 79 Q308 110 281 143 Q252 165 251 213Z",C.green),
  E(261,112,10,11,C.cream),D(261,113,5),P("M257 145 Q278 151 288 135"),E(220,190,11,24,C.green,-.5),E(150,202,13,9,C.teal)
 ]);
 add("monster","Monstrinho","characters",[
  P("M115 85 L98 36 Q139 38 149 68 L211 68 Q221 38 262 36 L245 85Z",C.orange),
  E(180,164,93,105,C.purple),E(97,185,25,49,C.purple,.55),E(263,185,25,49,C.purple,-.55),
  E(135,258,31,17,C.purple),E(225,258,31,17,C.purple),E(180,190,54,56,C.pink),
  ...eye(145,126,12),...eye(215,126,12),P("M137 165 Q180 185 223 165 Q209 215 180 212 Q151 215 137 165Z",C.ink),P("M151 172 L165 184 L179 178 L192 184 L209 171Z",C.white)
 ]);
 add("mermaid","Sereia","characters",[
  P("M164 161 Q155 209 185 231 Q223 255 248 213 Q254 247 292 260 Q253 286 215 271 Q168 278 140 236 Q119 211 147 166Z",C.teal),
  E(180,110,72,76,C.orange),E(180,112,48,52,C.cream),
  P("M128 102 Q159 87 178 59 Q202 94 232 102 Q238 41 180 34 Q122 40 128 102Z",C.orange),
  ...eye(159,111,6),...eye(201,111,6),smile(180,132),P("M150 160 Q180 149 210 160 L204 193 H156Z",C.purple),
  P("M150 160 Q126 173 114 202 M210 160 Q234 173 242 191"),E(173,216,13,7,C.green),E(193,239,13,7,C.green),star(272,62,20,C.yellow)
 ]);
 add("sun","Sol sorridente","nature",[
  ...Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return P("M"+(180+101*Math.cos(a-.12))+" "+(150+101*Math.sin(a-.12))+" L"+(180+140*Math.cos(a))+" "+(150+140*Math.sin(a))+" L"+(180+101*Math.cos(a+.12))+" "+(150+101*Math.sin(a+.12))+"Z",C.orange)}),
  E(180,150,92,92,C.yellow),...eye(148,138,10),...eye(212,138,10),E(125,176,13,8,C.pink),E(235,176,13,8,C.pink),smile(180,175)
 ]);
 add("flower","Flor","nature",[
  P("M173 157 L173 266 L187 266 L187 157Z",C.green),
  P("M180 223 Q106 161 72 202 Q104 254 180 239Z",C.green),P("M180 237 Q222 168 281 197 Q252 250 180 250Z",C.green),
  ...Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return E(180+62*Math.sin(a),107-62*Math.cos(a),25,42,C.pink,a)}),
  E(180,107,43,43,C.yellow),...eye(164,103,5),...eye(196,103,5),smile(180,120)
 ]);
 add("rainbow","Arco-íris","nature",[
  P("M40 205 A140 140 0 0 1 320 205 H298 A118 118 0 0 0 62 205Z",C.red),
  P("M62 205 A118 118 0 0 1 298 205 H276 A96 96 0 0 0 84 205Z",C.orange),
  P("M84 205 A96 96 0 0 1 276 205 H254 A74 74 0 0 0 106 205Z",C.yellow),
  P("M106 205 A74 74 0 0 1 254 205 H232 A52 52 0 0 0 128 205Z",C.green),
  P("M128 205 A52 52 0 0 1 232 205 H210 A30 30 0 0 0 150 205Z",C.blue),
  P("M18 229 Q-1 201 26 190 Q26 160 59 167 Q80 138 108 165 Q138 158 149 189 Q177 210 153 230Z",C.white),
  P("M211 230 Q190 204 217 187 Q221 163 249 169 Q271 138 298 165 Q331 160 334 190 Q363 209 340 230Z",C.white)
 ]);
 add("tree","Árvore","nature",[
  P("M159 158 L152 267 H209 L201 158Z",C.brown),P("M180 218 L180 259"),
  P("M83 190 Q41 174 63 133 Q39 94 87 78 Q88 27 141 42 Q181 8 221 42 Q274 27 277 78 Q323 94 299 133 Q321 174 277 190 Q228 207 180 185 Q131 207 83 190Z",C.green),
  ...[[116,102],[207,73],[241,144],[158,159]].map(([x,y])=>E(x,y,12,14,C.red))
 ]);
 add("mushroom","Cogumelo","nature",[
  P("M144 154 Q137 200 127 251 Q180 278 233 251 Q223 200 216 154Z",C.cream),
  P("M35 156 Q39 42 180 37 Q321 42 325 156 Q300 193 180 191 Q60 193 35 156Z",C.red),
  E(100,126,25,24,C.white),E(180,85,29,28,C.white),E(258,130,25,24,C.white),P("M44 162 Q180 193 316 162")
 ]);
 add("rocket","Foguete","vehicles",[
  P("M137 178 Q90 188 80 244 L133 225Z",C.red),P("M223 178 Q270 188 280 244 L227 225Z",C.red),
  P("M156 225 Q130 242 180 286 Q230 242 204 225Z",C.orange),P("M164 228 Q153 242 180 265 Q207 242 196 228Z",C.yellow),
  P("M132 225 Q104 105 180 20 Q256 105 228 225Z",C.white),P("M180 20 Q150 52 137 88 H223 Q210 52 180 20Z",C.red),
  E(180,134,34,34,C.navy),E(180,134,24,24,C.blue),R(132,211,96,18,4,C.red),
  star(63,74,19,C.yellow),star(291,106,16,C.yellow)
 ]);
 add("car","Carrinho","vehicles",[
  P("M51 174 L82 123 Q93 111 114 111 H220 Q239 111 250 125 L281 168 Q317 172 322 203 L322 221 H38 V191 Q38 180 51 174Z",C.red),
  P("M88 163 L112 123 H167 V163Z",C.blue),P("M180 123 H222 Q235 124 250 163 H180Z",C.blue),
  E(104,221,31,31,C.ink),E(104,221,13,13,C.gray),E(257,221,31,31,C.ink),E(257,221,13,13,C.gray),
  R(284,178,26,16,5,C.yellow),P("M180 166 V217 M151 178 H169")
 ]);
 add("boat","Barquinho","vehicles",[
  P("M180 28 V202"),P("M173 38 L173 180 H59Z",C.yellow),P("M187 60 L187 180 H290Z",C.blue),
  P("M34 201 H326 L280 251 H80Z",C.red),P("M57 221 H303"),
  P("M28 266 Q58 251 88 266 Q118 281 148 266 Q178 251 208 266 Q238 281 268 266 Q298 251 332 266")
 ]);
 add("plane","Avião","vehicles",[
  P("M178 28 Q195 28 203 65 L208 122 L319 185 L318 204 L207 171 L202 236 L237 259 L236 274 L180 258 L124 274 L123 259 L158 236 L153 171 L42 204 L41 185 L152 122 L157 65 Q165 28 178 28Z",C.blue),P("M165 68 Q180 40 195 68 L192 87 H168Z",C.navy),P("M158 236 H202 M152 122 L153 171 M208 122 L207 171"),P("M171 117 V201 M189 117 V201")
 ]);
 add("train","Trem","vehicles",[
  R(44,151,123,80,12,C.red),R(154,85,139,146,10,C.green),R(142,70,165,17,5,C.red),R(174,109,43,55,5,C.blue),R(231,109,43,55,5,C.blue),
  R(65,113,35,38,5,C.navy),R(55,107,55,13,4,C.navy),P("M44 196 L22 231 H69Z",C.yellow),R(43,208,264,24,5,C.navy),
  ...[87,151,258].flatMap(x=>[E(x,234,28,28,C.ink),E(x,234,12,12,C.gray)]),P("M87 234 H151")
 ]);
 // Render via Canvas, keeping the same precise contour in both views.
 function pathOf(a){
   const p=a.d?new Path2D(a.d):new Path2D();
   if(a.ellipse){let [x,y,rx,ry,r]=a.ellipse;p.ellipse(x,y,rx,ry,r||0,0,Math.PI*2)}
   if(a.rect){let [x,y,w,h,r]=a.rect;if(p.roundRect)p.roundRect(x,y,w,h,r);else p.rect(x,y,w,h)}
   return p;
 }
 function render(canvas,model,{guide=false,bg="#ffffff",dark=false,clear=true,scaleFactor=.91}={}){
   const c=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
   c.save();c.setTransform(1,0,0,1,0,0);if(clear)c.clearRect(0,0,w,h);
   if(!model){c.restore();return}
   const s=Math.min(w/360,h/300)*scaleFactor;c.translate((w-360*s)/2,(h-300*s)/2);c.scale(s,s);
   c.lineJoin="round";c.lineCap="round";c.lineWidth=guide?1.7:3.2;c.strokeStyle=guide?(dark?"#77958d":"#c8cbd1"):C.ink;
   for(const a of model.parts){
     const p=pathOf(a);
     if(a.f){c.fillStyle=guide?bg:a.f;c.fill(p)}
     // Solid eye dots still have their faint outer outline in guide mode.
     c.stroke(p);
   }
   c.restore();
 }
 window.DrawingModels={models,groups,render};
})();
