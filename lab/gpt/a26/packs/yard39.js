/* AN'S · 옥외 주차. ci/30 · 미터, x/z, yaw=+Z. 시계와 물리는 거리 묶음을 따른다. */
;(function(G){
'use strict'
const {abs,min,max,hypot,sin,cos,atan2,PI,round,sqrt}=Math
const wrap=a=>atan2(sin(a),cos(a))
const enabled=!/[?&]yard39=0(?:&|$)/.test(G.location?.search||'')
// 두 시드의 순수 캐시. 원래 칸, 차종, 방향, 실제 칸, 중심 이동(0.1mm), 직진, 반경, 각, 통로, 후진 횟수.
const recipes=[[
[0,11,0,0,2934,0.4,4.45,100,0,0],
[1,11,1,1,1821,1.5,4.45,158,0,0],
[4,11,1,4,1010,1.4,4.45,158,0,0],
[5,11,1,5,1379,1.5,4.45,158,0,0],
[6,22,1,6,147,1.7,4.45,158,0,0],
[7,9,0,7,-942,3.5,4.45,50,0,0],
[8,9,0,8,-1032,3.5,4.45,50,0,0],
[9,1,1,9,-456,1.5,4.45,158,0,0],
[10,3,1,10,891,1.4,4.45,158,0,0],
[13,0,1,13,1674,1.5,4.45,158,0,0],
[14,11,0,14,2184,0.3,4.45,100,0,0],
[15,5,1,15,217,1.7,4.45,158,0,0],
[16,22,1,16,-166,1.4,4.45,158,0,0],
[17,6,1,17,-217,1.8,4.45,158,0,0],
[18,2,1,18,-668,1.3,4.45,158,0,0],
[19,12,1,19,1495,1.4,4.45,158,0,0],
[21,7,1,21,-240,1.4,4.45,158,0,0],
[23,23,1,23,474,1.7,4.45,158,0,0],
[24,16,1,24,390,1.8,4.45,158,0,0],
[25,10,0,25,-799,3.2,4.45,50,0,0],
[26,6,1,26,838,1.6,4.45,158,0,0],
[27,21,0,27,-838,2.5,4.45,60,0,0],
[28,15,1,28,529,1.7,4.45,158,0,0],
[29,1,1,29,446,1.8,4.45,158,0,0],
[30,3,0,30,-855,0.5,4.45,90,0,0],
[32,6,0,32,215,3.5,4.45,50,0,0],
[33,1,1,33,-115,1.5,4.45,158,0,0],
[34,20,1,34,981,1.4,4.45,158,0,0],
[36,10,0,36,-1072,0.5,4.45,90,0,0],
[38,7,1,38,-379,1.6,4.45,158,0,25],
[39,6,0,39,1100,0.2,4.45,100,1,0],
[40,4,0,40,2706,1.4,4.45,158,0,0],
[42,11,1,42,1607,3.9,4.45,158,0,0],
[43,11,0,43,2090,1.3,4.45,158,0,0],
[45,4,0,45,3115,1.4,4.45,158,0,0],
[46,5,0,46,-952,3.4,4.45,60,0,0],
[47,1,1,47,-109,2.8,5.1,158,0,0],
[49,2,1,49,-743,3.6,4.45,158,0,0],
[50,11,0,50,2447,1.3,4.45,158,0,0],
[51,19,1,51,1227,3.8,4.45,158,0,0],
[53,0,0,53,-281,3.5,4.45,80,0,0],
[54,7,1,54,-225,3.4,4.45,158,0,0],
[55,12,0,55,426,3.35,4.45,90,0,0],
[56,7,1,56,-415,2.7,5.1,158,0,0],
[58,12,1,58,608,3.8,4.45,158,0,0],
[60,23,0,60,-1219,4.1,4.45,70,0,0],
[61,0,1,61,696,3.7,4.45,158,0,0],
[62,7,1,62,-302,3.2,4.8,158,0,0],
[63,7,1,63,-365,2.8,5.1,158,0,0],
[64,10,1,64,98,3.1,5.1,158,0,0],
[65,12,1,65,1403,3.8,4.45,158,0,0],
[66,3,1,66,-12,3.4,4.8,158,0,0],
[68,12,0,68,733,3.5,4.45,80,0,0],
[69,7,1,69,-418,2.7,5.6,158,0,0],
[70,12,1,70,432,3.7,4.45,158,0,0],
[71,6,1,71,-233,3,5.1,158,0,0],
[72,20,1,72,1146,3.4,4.8,158,0,0],
[73,12,1,73,1495,3.8,4.45,158,0,0],
[74,0,0,74,-351,1.1,4.45,158,0,0],
[76,7,1,76,-375,2.7,5.1,158,1,0],
[78,20,1,78,876,3.8,4.45,158,0,25],
[79,16,0,79,-1877,0.9,4.45,158,0,0],
[81,3,1,81,280,2.6,4.45,158,0,0],
[83,3,0,83,-1768,3.2,4.45,60,0,0],
[84,5,1,84,316,2.5,4.45,158,0,0],
[85,6,0,85,989,3.1,4.45,70,0,0],
[86,3,1,86,862,2.6,4.45,158,0,0],
[87,2,1,87,-201,2.6,4.45,158,0,25],
[88,3,0,88,-1660,0.7,4.45,110,1,0],
[90,6,0,90,698,0.9,4.45,110,0,0],
[91,12,0,91,1231,3.2,4.45,70,0,0],
[92,8,0,92,-879,0.7,4.45,110,0,0],
[94,8,0,94,-1823,3.5,4.45,60,0,0],
[95,8,1,95,-988,2.5,4.45,158,0,0],
[96,8,1,96,-785,2.5,4.45,158,0,25],
[97,8,0,97,-770,0.7,4.45,110,1,0],
[99,14,0,99,170,0.1,4.45,142,0,0],
[100,7,1,100,-255,2.6,4.45,158,1,0],
[101,15,0,101,2125,3.9,4.45,60,0,0],
[104,16,0,104,-1799,0.3,4.45,119,0,0],
[105,5,0,105,-1868,3.6,4.45,60,0,0],
[106,1,1,106,53,2.6,4.45,158,0,0],
[107,20,1,107,371,2.6,4.45,158,0,0],
[108,22,1,108,678,2.6,4.45,158,0,0],
[109,15,0,109,1996,3.2,4.45,70,0,0],
[112,7,1,112,-250,2.6,4.45,158,1,0],
[113,12,1,113,1110,2.6,4.45,158,0,0],
[115,9,0,115,-843,0.1,4.45,130,0,0],
[116,12,0,116,704,3.1,4.45,70,0,0],
[118,6,0,118,1017,0.1,4.45,142,0,0],
[119,12,0,119,1252,2.5,4.45,80,0,0],
[120,13,0,120,-653,0.1,4.45,130,1,0],
[122,10,0,122,-1145,0.1,4.45,130,0,0],
[123,2,1,123,-658,2.5,4.45,158,0,0],
[124,0,1,124,1276,2.6,4.45,158,0,0],
[126,3,1,126,430,2.6,4.45,158,0,0],
[128,9,0,128,-778,0.1,4.45,130,0,0],
[129,18,1,129,235,2.5,4.45,158,0,0],
[130,10,0,130,-702,3.3,4.45,60,0,0],
[131,0,1,131,737,2.6,4.45,158,0,0],
[132,7,1,132,-347,2.6,4.45,158,0,0],
[133,14,1,133,753,2.6,4.45,158,0,0],
[135,1,1,135,-197,2.5,4.45,158,0,0],
[137,5,0,137,-1273,0.1,4.45,130,0,0],
[138,5,0,138,-1778,3.4,4.45,60,0,0],
[139,0,0,139,52,3.5,4.45,60,0,0],
[143,2,1,143,-325,2.6,4.45,158,0,0],
[145,17,1,145,1771,2.7,4.45,158,0,0],
[146,7,1,146,-269,2.6,4.45,158,0,0],
[148,12,1,148,998,2.6,4.45,158,0,0],
[149,9,1,149,-51,2.5,4.45,158,0,0],
[150,24,0,150,-1231,3.4,4.45,60,0,0],
[151,16,0,151,-1227,3.7,4.45,50,0,0],
[152,22,0,152,-1720,0.3,4.45,119,3,0],
[154,0,1,154,-1758,2.3,4.45,158,3,0],
[159,24,0,159,-1439,0.3,4.45,119,0,0],
[160,13,1,160,310,2.6,4.45,158,0,0],
[162,10,0,162,-851,0.1,4.45,130,0,0],
[163,21,1,163,-967,2.4,4.45,158,0,0],
[168,24,0,168,-1271,0.3,4.45,119,0,0],
[169,1,1,169,-560,2.5,4.45,158,0,0],
[170,16,1,170,709,2.6,4.45,158,0,0],
[171,9,0,171,-734,3.5,4.45,60,0,0],
[172,5,0,172,-2023,3.6,4.45,60,0,0],
[173,12,0,173,106,3.1,4.45,70,0,0],
[174,1,1,174,-148,2.5,4.45,158,0,0],
[175,0,1,175,795,2.6,4.45,158,0,0],
[176,7,1,176,-303,2.6,4.45,158,0,0],
[177,6,1,177,550,2.6,4.45,158,0,0],
[178,2,1,178,-450,2.6,4.45,158,0,0],
[179,1,1,179,-481,2.5,4.45,158,0,0],
[180,11,0,180,2948,0.2,4.45,158,0,0],
[181,5,0,181,-1758,2.2,4.45,80,0,0],
[182,21,1,182,-750,2.4,4.45,158,0,0],
[183,10,0,183,-880,3.2,4.45,60,0,0],
[184,4,1,184,2000,3.1,4.45,158,0,0],
[185,17,0,185,3901,0.7,4.45,158,0,0],
[186,4,1,186,1813,3,4.45,158,0,0],
[188,17,0,188,3266,0.6,4.45,158,0,0],
[189,17,0,189,3899,0.7,4.45,158,0,0],
[190,11,0,190,2824,0.6,4.45,158,0,0],
[191,11,0,191,2143,0.5,4.45,158,0,0],
[192,4,1,192,1973,3.1,4.45,158,0,0],
[193,4,0,193,2602,0.6,4.45,158,0,0],
[195,11,0,195,3165,0.6,4.45,158,0,0],
[197,18,0,197,-786,2.65,5.6,70,0,0],
[198,20,1,198,1010,3,4.45,158,0,0],
[199,3,1,199,103,2.9,4.45,158,0,0],
[202,0,0,202,332,3,4.45,80,0,0],
[203,23,1,203,325,3,4.45,158,0,0],
[204,7,1,204,-352,3,4.45,158,0,0],
[205,15,1,205,-360,2.9,4.45,158,0,0],
[206,3,1,206,821,3,4.45,158,0,0],
[208,19,1,208,1640,3.1,4.45,158,0,0],
[210,6,0,210,634,3.1,4.45,80,0,0],
[211,1,1,211,262,3,4.45,158,0,0],
[212,11,0,212,3107,0.6,4.45,158,0,0],
[213,11,1,213,1685,3.1,4.45,158,0,0],
[214,19,1,214,-678,2.8,4.45,158,0,25],
[217,14,0,217,-225,4.1,4.45,50,0,0],
[218,9,0,218,-922,4,4.45,50,0,0],
[219,5,0,219,-1639,4,4.45,50,0,0],
[220,7,1,220,-225,2.2,4.45,158,0,0],
[221,21,1,221,1574,2.2,4.45,158,0,0],
[222,21,1,222,1342,2.2,4.45,158,0,0],
[223,3,1,223,710,2.2,4.45,158,0,0],
[224,9,1,224,1024,2.2,4.45,158,0,0],
[227,20,1,227,470,2.2,4.45,158,0,0],
[228,6,0,228,158,4.1,4.45,50,0,0],
[229,8,0,229,-1087,3.2,4.45,60,0,0],
[230,8,0,230,-878,3.2,4.45,60,0,0],
[231,8,1,231,-356,2.2,4.45,158,0,0],
[233,8,0,233,-1758,3.1,4.45,60,0,0],
[234,8,0,234,-1277,3.9,4.45,50,0,0],
[235,0,0,235,322,3.4,4.45,60,0,0],
[236,9,0,236,-1062,3.6,4.45,50,0,0],
[237,7,1,237,-414,2.2,4.45,158,0,0],
[238,14,0,238,-530,3.3,4.45,60,0,0],
[239,5,1,239,-91,2.1,4.45,158,0,0],
[240,10,1,240,959,2.2,4.45,158,0,0],
[242,9,0,242,-764,4,4.45,50,0,0],
[243,5,0,243,-1615,3.2,4.45,60,0,0],
[244,0,1,244,1692,2.3,4.45,158,0,0],
[246,21,0,246,-1438,3.3,4.45,60,0,25],
[247,1,1,247,-377,2.1,4.45,158,0,50]
],
[
[0,11,0,0,2934,0.4,4.45,100,0,0],
[1,11,0,1,2750,0.4,4.45,100,0,0],
[2,11,1,2,1755,1.5,4.45,158,0,0],
[5,11,1,5,1010,1.6,4.45,158,0,0],
[6,1,1,6,154,1.5,4.45,158,0,0],
[7,23,1,7,243,1.4,4.45,158,0,0],
[10,12,1,10,1092,1.4,4.45,158,0,0],
[11,15,1,11,348,1.4,4.45,158,0,0],
[12,4,0,12,3502,0.5,4.45,100,0,0],
[13,14,0,13,-285,3.5,4.45,50,0,0],
[14,5,1,14,206,1.9,4.45,158,0,0],
[15,2,1,15,-575,1.4,4.45,158,0,0],
[16,11,0,16,2761,0.4,4.45,100,0,0],
[17,11,0,17,2184,0.3,4.45,100,0,0],
[18,4,1,18,1625,1.5,4.45,158,0,0],
[19,24,1,19,464,1.4,4.45,158,0,0],
[21,0,0,21,-619,2.6,4.45,60,0,0],
[22,12,0,22,1155,3.6,4.8,50,0,0],
[23,7,1,23,-384,1.7,4.45,158,0,0],
[24,10,1,24,378,1.7,4.45,158,0,0],
[25,13,0,25,-579,3.6,4.45,50,0,0],
[26,7,1,26,-240,1.4,4.45,158,0,0],
[28,0,0,28,-222,3.4,4.45,50,0,0],
[29,10,1,29,1118,1.7,4.45,158,0,0],
[30,19,0,30,-1305,3.4,4.45,50,0,0],
[31,10,0,31,-799,0.5,4.45,90,0,0],
[33,22,1,33,384,1.6,4.45,158,0,0],
[34,20,1,34,1050,1.4,4.45,158,0,0],
[35,12,0,35,132,0.1,4.45,100,0,0],
[37,0,1,37,722,1.7,4.45,158,1,0],
[38,1,1,38,134,1.4,4.45,158,0,25],
[41,17,1,41,1524,3.8,4.45,158,0,0],
[42,11,1,42,1573,3.9,4.45,158,0,0],
[45,4,0,45,3570,1.5,4.45,158,0,0],
[47,9,0,47,-1028,1,4.45,158,0,0],
[49,0,0,49,216,3.1,4.45,90,0,0],
[50,0,1,50,976,3.8,4.45,158,0,0],
[53,10,0,53,-1072,0.9,4.45,158,0,0],
[55,2,1,55,-626,3.8,4.45,158,0,0],
[57,1,1,57,-117,3.5,4.45,158,0,0],
[58,3,1,58,79,3.4,4.8,158,0,0],
[59,2,1,59,-548,2.9,5.1,158,0,0],
[60,1,1,60,618,3.4,4.8,158,0,0],
[61,22,1,61,-19,2.8,5.1,158,0,0],
[63,2,1,63,-700,2.8,5.1,158,0,0],
[64,5,0,64,-952,1,4.45,158,0,0],
[66,3,1,66,960,3.7,4.45,158,0,0],
[67,7,1,67,-242,3,5.1,158,0,0],
[68,0,0,68,99,2.1,4.45,110,0,0],
[69,11,0,69,2447,1.3,4.45,158,0,0],
[70,0,0,70,-734,3.2,4.45,80,0,0],
[71,12,0,71,441,1.1,4.45,158,0,0],
[73,3,0,73,-857,3.35,4.45,51,0,0],
[74,3,1,74,-51,3.7,4.45,158,0,0],
[75,3,1,75,881,3.8,4.45,158,0,0],
[76,6,0,76,617,1.1,4.45,158,0,0],
[78,0,1,78,1327,3.8,4.45,158,0,25],
[80,2,1,80,-346,2.6,4.45,158,0,0],
[83,23,0,83,-1219,2.9,4.45,70,0,0],
[84,0,1,84,1774,2.7,4.45,158,0,0],
[86,3,1,86,617,2.6,4.45,158,0,0],
[90,18,1,90,1123,2.6,4.45,158,0,0],
[92,8,0,92,-1862,3.3,4.45,60,0,0],
[93,8,0,93,-1079,3.6,4.45,60,0,0],
[94,8,1,94,-523,2.5,4.45,158,0,0],
[95,8,0,95,-1029,0.3,4.45,119,0,0],
[97,8,0,97,-857,0.7,4.45,110,1,0],
[98,23,0,98,-260,0.2,4.45,130,0,0],
[99,6,0,99,611,3.1,4.45,70,0,0],
[100,1,1,100,-384,2.5,4.45,158,0,0],
[101,5,0,101,-1919,3.3,4.45,60,0,0],
[102,3,1,102,660,2.6,4.45,158,0,0],
[103,1,1,103,246,2.6,4.45,158,0,0],
[104,19,0,104,-1148,3,4.45,70,0,0],
[105,7,1,105,-304,2.6,4.45,158,0,0],
[106,9,1,106,24,2.6,4.45,158,0,0],
[107,4,0,107,2976,0.2,4.45,158,0,0],
[108,1,1,108,-208,2.5,4.45,158,0,0],
[109,9,0,109,-964,3.7,4.45,60,0,0],
[113,19,0,113,-1283,0.1,4.45,130,0,0],
[114,3,0,114,-1400,3.1,4.45,70,0,0],
[115,7,1,115,-277,2.6,4.45,158,0,0],
[117,15,0,117,1777,0.1,4.45,142,0,0],
[118,10,0,118,-723,2.9,4.45,70,0,0],
[122,1,1,122,-313,2.5,4.45,158,3,0],
[123,21,0,123,-821,2.9,4.8,70,0,0],
[124,9,1,124,797,2.6,4.45,158,0,0],
[125,3,1,125,862,2.6,4.45,158,0,0],
[126,14,0,126,-778,3,4.45,70,0,0],
[127,0,1,127,1668,2.7,4.45,158,0,0],
[128,0,0,128,-722,3,4.45,70,0,0],
[130,10,0,130,-655,0.1,4.45,130,0,0],
[132,12,0,132,1231,0.1,4.45,142,0,0],
[135,19,1,135,1705,2.7,4.45,158,0,0],
[137,5,1,137,337,2.5,4.45,158,0,0],
[138,3,0,138,-1536,3.5,4.45,60,0,0],
[139,12,1,139,1397,2.6,4.45,158,0,0],
[140,18,0,140,-691,3,4.45,70,0,0],
[142,19,1,142,1052,2.6,4.45,158,0,0],
[143,0,0,143,-315,3,4.45,70,0,0],
[144,3,1,144,214,2.5,4.45,158,0,0],
[145,1,1,145,379,2.6,4.45,158,0,0],
[146,24,1,146,470,2.6,4.45,158,0,0],
[147,5,0,147,-1868,3.3,4.45,60,0,0],
[148,1,1,148,-408,2.5,4.45,158,0,0],
[149,5,0,149,-1292,3.6,4.45,50,0,0],
[150,19,0,150,-962,3.7,4.45,60,0,0],
[151,22,1,151,678,2.6,4.45,158,0,0],
[153,10,1,153,1079,2.6,4.45,158,0,25],
[154,13,1,154,-1864,2.3,4.45,158,3,0],
[155,9,1,155,773,2.6,4.45,158,0,0],
[156,15,1,156,519,2.6,4.45,158,0,0],
[157,9,0,157,-843,2.9,4.45,70,0,0],
[158,19,0,158,-1017,2.9,4.8,70,0,0],
[159,20,1,159,1151,2.6,4.45,158,0,0],
[160,9,0,160,-1555,3.3,4.45,60,0,0],
[161,12,0,161,1252,3.2,4.45,70,0,0],
[162,1,1,162,408,2.6,4.45,158,0,0],
[163,5,0,163,-1972,3.6,4.45,60,0,0],
[164,7,1,164,-401,2.6,4.45,158,0,0],
[167,5,0,167,-1625,0.7,4.45,110,0,0],
[168,2,1,168,-223,2.6,4.45,158,0,0],
[169,23,0,169,-811,3.5,4.45,60,0,0],
[170,6,1,170,-154,2.5,4.45,158,0,0],
[171,9,0,171,-778,3.7,4.45,60,0,0],
[172,3,1,172,-1568,2.4,4.45,158,0,0],
[173,12,1,173,685,2.6,4.45,158,0,0],
[174,9,1,174,816,2.6,4.45,158,0,0],
[175,19,0,175,-1592,2.9,4.45,70,0,0],
[176,6,1,176,-69,2.5,4.45,158,0,0],
[177,9,1,177,412,2.6,4.45,158,0,0],
[178,1,1,178,-435,2.5,4.45,158,0,0],
[179,23,0,179,-546,3.3,4.45,60,0,0],
[180,2,1,180,-170,2.6,4.45,158,0,0],
[181,5,0,181,-2003,3.6,4.45,50,0,0],
[183,6,1,183,607,2.6,4.45,158,0,0],
[184,4,1,184,1521,3,4.45,158,0,0],
[188,17,0,188,3104,0.6,4.45,158,0,0],
[189,11,1,189,964,3,4.45,158,0,0],
[191,4,1,191,1555,3,4.45,158,0,0],
[192,11,0,192,3117,0.6,4.45,158,0,0],
[193,17,1,193,1565,3,4.45,158,0,0],
[194,11,0,194,2289,0.5,4.45,158,0,0],
[196,11,1,196,1202,3,4.45,158,0,0],
[197,12,1,197,758,3,4.45,158,0,0],
[198,3,0,198,-939,0.2,4.45,158,0,0],
[200,6,0,200,468,0.3,4.45,158,0,0],
[202,16,0,202,-1227,3.3,4.45,70,0,0],
[203,9,1,203,465,3,4.45,158,0,0],
[204,18,0,204,-1569,3.6,4.45,50,0,0],
[205,0,0,205,-1656,2.95,4.45,80,0,0],
[206,1,1,206,473,3,4.45,158,0,0],
[208,3,1,208,656,3,4.45,158,0,0],
[210,10,0,210,-851,3.2,4.45,60,0,0],
[211,24,1,211,502,3,4.45,158,0,0],
[212,10,1,212,198,3,4.45,158,0,0],
[214,21,1,214,-1337,2.7,4.45,158,0,25],
[215,12,1,215,1412,3,4.45,158,0,50],
[217,10,0,217,-615,3.3,4.45,60,0,0],
[218,0,1,218,1549,2.2,4.45,158,0,0],
[219,5,0,219,-2010,3.9,4.45,50,0,0],
[220,2,1,220,-783,2.1,4.45,158,0,0],
[221,1,1,221,303,2.2,4.45,158,0,0],
[223,16,0,223,-1329,3.2,4.45,60,0,0],
[224,6,0,224,1021,4.2,4.45,50,0,0],
[225,6,0,225,306,3.4,4.45,60,0,0],
[226,18,0,226,-919,0.8,4.45,100,0,0],
[228,6,1,228,550,2.2,4.45,158,0,0],
[229,8,0,229,-965,0.3,4.45,110,0,0],
[231,8,0,231,-1808,3.3,4.45,60,0,0],
[232,8,0,232,-1413,3.9,4.45,50,0,0],
[233,8,1,233,-1190,2.1,4.45,158,0,0],
[235,20,1,235,1116,2.2,4.45,158,0,0],
[236,19,0,236,-2089,3.2,4.45,60,0,0],
[237,24,0,237,-1172,3.5,4.8,50,0,0],
[238,7,1,238,-241,2.2,4.45,158,0,0],
[239,3,0,239,-1367,4,4.45,50,0,0],
[240,10,0,240,-869,3.3,4.45,60,0,0],
[241,20,1,241,83,2.1,4.45,158,0,0],
[242,16,0,242,-1732,3.6,4.45,50,0,0],
[243,3,0,243,-1297,3.2,4.45,60,0,0],
[244,3,1,244,697,2.2,4.45,158,0,0],
[245,10,0,245,-782,4,4.45,50,0,0],
[246,6,0,246,688,3.4,4.45,60,0,25],
[247,3,1,247,681,2.2,4.45,158,0,50]
]]
// 표에는 지나간 점 대신 출차 때의 직진 거리·회전 반경·기어를 바꾸는 각도·통로 번호만 둔다.
// 차축 궤적은 원래의 조향 및 추종기로 복구한다. 남동쪽은 좁은 회차 대신 서쪽을 향해 곧장 나간다.
function layout(A,i,v=0){
 const tail=[[372,34.4],[361,34.1],[355,33.38],[339.28,33.29],[338.6,45],[337.5,56],[337.5,75]],n=i>>1,d=[0,.35,-.35,.7,-.7,1,-1][v%7],p=A.OUT[i]
 if(n===0)return {t:[0,1],x:244.5+d,p:[[244.5+d,36.45],[255.85,36.45],[255.85,75]]}
 if(n===1)return {t:[0,1],x:320.3+d,east:true,p:[[320.3+d,64.23],[338.5,64.23]]}
 if(n===2)return {t:[-1,0],z:48.12+d,p:[[339.65,48.12+d],[338.76,55.6],[337.55,61.8],[337.55,75]]}
 if(n===3)return {t:[0,-1],x:354.3+d,p:[[354.3+d,-58.95],[371,-58.95],[371,20],[372.2,27],...tail]}
 return {t:[0,1],x:371.3+d,p:tail}
}
function maneuver(A,c,s,plan,[d,r,th,v,back=0]){
 const g=c.nose?1:-1,x=c.x-sin(c.yaw)*s.a,z=c.z-cos(c.yaw)*s.a
 const M=A.leaveStall(x,z,c.yaw,g,plan.t,d,r,th/100),e=M.at(-1)
 // 끝칸에서는 뒷바퀴가 통로에 들어온 다음 한 번 더 물러서서 회전 공간을 확보한다.
 for(let i=1;i<=back;i++)M.push([e[0]-i*.2*plan.t[0],e[1]-i*.2*plan.t[1],e[2],0,-1])
 return M
}
// 동문 남쪽 섬 끝에서 바로 꺾으면 오른쪽 앞범퍼가 걸린다. 전진-후진-전진 3점 회전.
// 진행축을 따라 동쪽으로 맞춘 뒤 반지름 4.45m로 38°, 34°, 18°씩 나누어 꺾는다.
function eastTurn(){
 const R=4.45,o=[];let x=0,z=64.23,h=PI/2
 for(const [a,g]of [[38,1],[34,-1],[18,1]]){
  const d=a*PI/180,n=Math.ceil(R*d/.16),dh=d/n
  for(let i=0;i<n;i++){x+=sin(h-dh/2)*g*R*dh;z+=cos(h-dh/2)*g*R*dh;h-=dh;o.push([x,z,h,-g/R,g])}
 }
 for(const p of o)p[0]+=337.55-x
 return {x:337.55-x,o}
}
const bend=eastTurn()
function throughEast(A,s,e,a,plan){
 const M=A.follow(e,[a,...plan.p],(x,z)=>x>=bend.x-.19)
 if(!M)return null
 const end=M.at(-1),dz=64.23-end[1],dh=wrap(PI/2-end[2]),n=min(M.length,30)
 if(abs(dz)>.58||abs(dh)>.19)return null
 for(let i=0;i<n;i++){const u=(i+1)/n,w=u*u*(3-2*u),p=M[M.length-n+i];p[0]+=(bend.x-end[0])*w;p[1]+=dz*w;p[2]+=dh*w}
 const o=M.concat(bend.o)
 for(let z=bend.o.at(-1)[1];z+s.a<68.5;)o.push([337.55,z+=.18,0,0,1])
 return o
}
function follow(A,M,s,plan){
 const e=M.at(-1),a=plan.x!==undefined?[plan.x,e[1]]:[e[0],plan.z]
 const F=plan.east?throughEast(A,s,e,a,plan):A.follow(e,[a,...plan.p],(x,z)=>z+s.a>=68.5)
 return F?{P:M.concat(F),man:M.length}:null
}
function adjust(c,nose,s,dist){
 c.nose=!!nose;c.stall=s;c.x=s.cx+s.hx*dist;c.z=s.cz+s.hz*dist
 c.yaw=atan2(nose?-s.hx:s.hx,nose?-s.hz:s.hz)
}
function planned(A,c,size,r){
 const s=size[c.type],p=layout(A,A.row(c.stall),r[3])
 return follow(A,maneuver(A,c,s,p,r),s,p)
}
const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
const point=(c,u,w)=>[c.x+u*cos(c.yaw)+w*sin(c.yaw),c.z-u*sin(c.yaw)+w*cos(c.yaw)]
const dot=(p,c)=>[(p[0]-c.x)*cos(c.yaw)-(p[1]-c.z)*sin(c.yaw),(p[0]-c.x)*sin(c.yaw)+(p[1]-c.z)*cos(c.yaw)]
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function hits(p,b,r){
 const x=p.x-b[0],z=p.z-b[1]
 if(abs(x)>5||abs(z)>5)return false
 const s=sin(b[2]),c=cos(b[2])
 return max(0,abs(x*s+z*c)-b[3])**2+max(0,abs(x*c-z*s)-b[4])**2<=r*r
}
// 정문 D2/D3, 폐점 때는 D3. 보도에서 주차 면까지는 칸의 운전석 쪽 경계선을 따라 접근.
// 볼라드 사이를 통해서만 보도 턱을 넘는다. 직원은 동쪽 직원 출입구를 쓴다.
function approach(c,row,L,night,returning){
 const aisle=point(c,1.35,0),[x,z]=aisle,door=night||returning?303.4:296.6
 const o=[[door,23.32],[door,returning?29.84:29.22]]
 const gate=(X,Z)=>{
  const r=L.BOLLS.find(p=>abs(p[0]-X)<.01&&abs(p[1]-Z)<.42)
  return r?r[1]+(Z<r[1]?-.45:.45):Z
 }
 const corner=[...o[1]]
 if(row<=1){
  const h=gate(254.3,z)
  o.push([returning?257.42:256.35,corner[1]],[returning?257.42:256.35,h],[254.74,h],[253.97,z])
  if(row===0)o.push([248.36,z],[243.05,z])
 }else if(row<6){
  o.push([309.1,corner[1]])
  if(row<=2){
   let h=gate(311.7,z)
   o.push([309.1,h],[311.26,h],[311.96,z])
  }else{
   o.push([309.1,35.48],[312.1,35.48],[323.015,35.48])
   if(row===3)o.push([323.015,z])
   else{
    o.push([335,35.48],[335,38.88],[343.45,38.88],[x,38.88])
    if(row===5)o.push([x,45.55],[x,50.7])
   }
  }
 }else{
  const X=[351.61,356.99,368.21,373.59][row-6]
  return [[334.3,-7.5],[344.38,-7.5],[344.38,37.57],[X,37.57],[X,z]]
 }
 return o
}
// 직선 구간과 제자리 회전을 따로 보관한다. 한 틱이 두 구간을 걸칠 때도 실제 변위를 향한다.
function track(points,speed){
 const arcs=[];let t=0,h
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],l=distance(a,b);if(l<.0001)continue
  const angle=atan2(b[0]-a[0],b[1]-a[1]),turn=h===undefined?0:wrap(angle-h)
  const d=abs(turn)/4.45
  if(d>.001){arcs.push({a,b:a,h,turn,t,end:t+d});t+=d}
  h=angle;const u=l/speed
  arcs.push({a,b,h,turn:0,t,end:t+u});t+=u
 }
 return {end:t,at(v){
  const a=arcs.find(p=>p.end>=v)||arcs.at(-1),w=clamp((v-a.t)/(a.end-a.t))
  return [a.a[0]+(a.b[0]-a.a[0])*w,a.a[1]+(a.b[1]-a.a[1])*w,a.h+a.turn*smooth(w)]
 }}
}
function makeParty(c,s,row,L,id,night,arrive,family,bag,wide){
 const H=c.yaw,w=s.w/2,l=s.l/2,side=wide?1.58:1.35
 const R=(u,z)=>point(c,u,z),entry=approach(c,row,L,night,arrive)
 const trunk=-l-.48,atBack=R(0,trunk),corner=R(1.35,trunk)

 // 차 문 뒤 1보 이내에서 어린이를 돕는다. 넓은 칸에서도 뒷바퀴 옆에 서지 않는다.
 const rear=R(side,-.93),adultRear=R(max(1.205,w+.267),-1.365),front=R(side,-.32)
 const walk=track(entry.concat(bag?[corner,atBack]:[front]),1.28+(id%4)*.042)
 const toDoor=track([atBack,corner,...(family?[adultRear]:[front])],family?1.21:1.04)
 const childPath=track(entry.concat([rear]),1.28+(id%4)*.042)
 const shift=track([adultRear,front],.90)
 const people=[],make=k=>{
  const p={id:9100000+id*2+k,seat:k?2:0,child:!!k,car:c,r:k?.16:.212,angle:H,x:0,z:0,vx:0,vz:0,y:.17}
  people.push(p);return p
 }
 const adult=make(0),kid=family?make(1):null
 const fromCar=track([front,...entry.slice().reverse()],1.3)
 const reach=walk.end,load=reach+1.82,move=reach+(bag?6.25:0)
 const buckle=move+(bag?toDoor.end:0)
 const leave=buckle+(family?6.35:0),drive=leave+(family?shift.end:0)
 const end=arrive?4.8+fromCar.end:drive+5.05
 const unit={c,id,people,arrive,family,bag,wide,reach,load,move,buckle,drive,end,age:0,stage:'',belt:0,doors:[0,0,0,0],trunk:0,lamp:0,ready:false}
 const mark=(p,v,seat=0,mode='walk')=>{
  const [x,z,h]=v
  let y=.17
  if((x>=254&&x<=311.64||row===3&&z<=36.5||row>=4&&row<=5&&z<=39.75||row>=6&&x<346)&&z<73)y=.29
  if(x>=312&&x<336&&z>34.5&&z<36.5&&!(x>317.3&&x<323.3))y=.29
  Object.assign(p,{x,z,angle:h,sit:seat,y,mode,inside:seat>=.995,reach:null})
 }
 const wait=(p,v,h)=>mark(p,[...v,h],0,'wait')
 const enter=(p,v,u)=>{
  const a=smooth(u),s=R(.195*2*w,p.child?-.95:-.10)
  mark(p,[v[0]+(s[0]-v[0])*a,v[1]+(s[1]-v[1])*a,H-PI/2*(1-a)],a,'board')
 }
 const gate=(t,d)=>smooth(t/1.04)*(1-smooth((t-d)/.89))*(wide?.93:.45)
 const atHandle=(p,door,u)=>{p.reach={kind:'handle',k:sin(clamp(u)*PI),door}}
 unit.sample=t=>{
  unit.age=t
  const d=unit.doors;d.fill(0);unit.lamp=0
  if(arrive){
   unit.stage=t<4.8?'내리기':'정문으로'
   d[0]=gate(t-.15,3.55);unit.lamp=t<.8?7:0
   if(t<4.8){enter(adult,front,1-(t-1.32)/1.76);if(t>3.08)atHandle(adult,0,(t-3.08)/1.66)}
   else mark(adult,fromCar.at(t-4.8))
   return
  }
  unit.trunk=bag?smooth((t-reach-.48)/1.26)*(1-smooth((t-load-2.79)/1.27)):0
  if(t<reach){unit.stage='차로';mark(adult,walk.at(t))}
  else if(t<move){
   unit.stage=t<load?'짐칸 열기':t<load+2.79?'봉투 싣기':'짐칸 닫기'
   wait(adult,atBack,H);adult.reach={kind:'bag',time:t-load}
  }else if(t<buckle){unit.stage='옆문으로';mark(adult,toDoor.at(t-move))}
  else if(t<leave){
   const u=t-buckle
   unit.stage=u<3.3?'아이 태우기':u<5.1?'안전띠':'뒷문 닫기'
   wait(adult,adultRear,H-1.03)
   adult.reach={kind:'belt',k:smooth((u-2.44)/.95)*(1-smooth((u-4.72)/.94)),time:u}
   if(u<1.6||u>5)atHandle(adult,2,u<1.6?u/1.6:(u-5)/1.34)
  }else if(t<drive){unit.stage='운전석으로';mark(adult,shift.at(t-leave))}
  else{
   const u=t-drive
   unit.stage=u<1.4?'문 열기':u<3.1?'운전석 타기':u<4.1?'문 닫기':'시동'
   enter(adult,front,(u-1.32)/1.63);if(u<1.48)atHandle(adult,0,u/1.48)
   d[0]=gate(u-.22,2.93)
   if(u>=4.16)unit.lamp=7
  }
  if(kid){
   const u=t-buckle
   d[2]=gate(u-.25,5.03)
   if(t<childPath.end-.86)mark(kid,childPath.at(t+.86))
   else enter(kid,rear,(u-1.54)/1.62)
   unit.belt=smooth((u-3.32)/1.18)
  }
  if(t<drive&&t>reach-2.2&&t<reach+.35&&Math.floor((t-reach+2.2)*3)%2===0)unit.lamp=48
 }
 unit.sample(0)
 return unit
}

// 주차칸과 도로가 한 객체를 번갈아 소유한다. 시간 지정 직후 이외에 카메라 밖에서 차를 덜어내지 않는다.
function attach({A,L,home,size,street,walkers,free,launch,take,pose,open,room,rank}){
 const table=recipes.find(d=>d.length===home.length&&d.every(([i,j],k)=>'y'+i===home[k].id&&home[k].type===j))
 if(!table)return null // 다른 주차 도면에서는 검증되지 않은 경로를 사용하지 않는다.
 const paths=new Map(),catalog=new Map()
 table.forEach(([i,j,n,slot,d,...r],k)=>{
  const c=home[k];if(!!n!==c.nose||slot!==c.stall.i)adjust(c,n,L.STALLS[slot],d*.0001)
  paths.set(c,r);catalog.set(c.id,c)
 })
 const out=c=>planned(A,c,size,paths.get(c))
 const pending=new Map(),moving=A.moving,entering=A.entering,parked=A.parked
 const stats={yield:0,walkWait:0,family:0,loads:0,arrive:0,toDoor:0,sent:0,maxJoin:0,maxAngle:0}
 let serial=0,elapsed=0,nextIn=0,nextOut=0,seq=0,entryID=0,cruise=0
 const W=()=>Array.from(pending.values())
 const boardable=c=>!pending.has(c)&&parked.has(c.id)&&!moving.some(q=>q.c===c)
 const GUEST='손님',STAFF='직원'
 const wide=c=>{
  const p=point(c,2.7,0)
  return !home.some(o=>o!==c&&hypot(o.x-p[0],o.z-p[1])<1.45)
 }
 const canLoad=c=>!c.nose||[1,2,4].includes(A.row(c.stall))
 const party=(c,arrive=false,family=false)=>{
  const y=A.row(c.stall),bag=!arrive&&y<6&&canLoad(c),f=family&&bag&&wide(c)
  return makeParty(c,size[c.type],y,L,++serial,A.minute>=1200||A.minute<630,arrive,f,bag,wide(c))
 }
 const ask=(c,age,fam=false,arrive=false,existing=null)=>{
  const g=existing||party(c,arrive,fam)
  pending.set(c,g);g.sample(max(0,min(g.end-.04,age(g))))
  return g
 }
 const entryCache=new Map()
 // 입차도 항상 전체 원래 주차 명단을 기준으로 검사한 경로만 사용한다.
 function into(c){
  if(entryCache.has(c))return entryCache.get(c)
  if(!c.nose||![0,1,4,5].includes(A.row(c.stall)))return null
  const t=A.goIn(c)
  if(t){
   const s=size[c.type],x=c.x<260?259.25:341.25
   t.P.unshift([x,66+s.a,PI,0,1]);t.man++;t.from++
  }
  entryCache.set(c,t)
  return t
 }
 function arrive(q){
  const g=q.crew||party(q.c,true);stats.arrive++
  ask(q.c,()=>0,false,true,g)
 }
 function request(west){
  if(!street.yardIn||entering.length>=2||room()<3||moving.some(q=>q.out&&(q.c.x<260)===west&&(west?q.z<45:q.z<68)))return false
  const ids=west?[76,66,69,72,54,62,49,51,65,56,73,71,58,61,70,42,33,34,28,26,24,23,21,19,18,17,16,15,13,9,6,5,4,1]:[106,107,112,113,100,108]
  if(entering.some(e=>e.west===west)||moving.some(q=>!q.out&&(q.c.x<260)===west))return false
  for(const i of ids){
   const c=catalog.get('y'+i)
   if(!c||!open(c.stall)||pending.has(c))continue
   const r=into(c);if(!r)continue
   const token='yard39.'+(++entryID),g=party(c,true)
   street.yardIn({ex:west?259.25:341.25,key:c.key,paint:c.code,token})
   entering.push({token,c,r,west,t:elapsed,crew:g})
   return true
  }
  return false
 }
 // 실제 시각으로 처음 열 때만 진행 중인 장면을 초기화한다. 이후는 문/도로를 통해서만 출입.
 const reset=m=>{
  elapsed=0;nextOut=1;nextIn=.6;seq=0;pending.clear();cruise=0
  for(const c of home){c.doors=[0,0,0,0];c.lamp=0;c.trunk=0;c.show=true;c.service39=false}
  if(!street.yardIn||m<495||m>1380)return
  const day=m<1200
  if(day){
   for(const ids of [[76,66,69,72,54,62,49,51],[106,107,112,113,100]]){
    const c=ids.map(i=>catalog.get('y'+i)).find(c=>c&&into(c))
    if(!c)continue
    if(parked.has(c.id))take(c)
    const r=into(c),q=launch(c,r,{v:1.35,crew:party(c,true)})
    q.i=0;q.s=max(0,q.S.at(-1)-(c.x<260?5.8:15.6));pose(q)
    q.g0=q.g;q.b=A.body(q);q.inMan=q.i>=q.from
   }
   for(const [i,t]of [[73,2.65],[100,4.1],[69,9.3]]){
    const c=catalog.get('y'+i);if(c&&boardable(c))ask(c,()=>t,false,true)
   }
  }
  if(m>=540&&m<710){
   // 영업 전후 이미 내리는 손님. 시계로 이동한 첫 장에서만 연출한다.
   const pool=home.filter(c=>c.stall.who===GUEST&&boardable(c)).sort((a,b)=>abs(a.z-24)-abs(b.z-24))
   for(const c of pool){
    if(pending.size>=5)break
    if(W().some(g=>hypot(g.c.x-c.x,g.c.z-c.z)<4.3))continue
    ask(c,()=>.28+pending.size*.67,false,true)
   }
  }
  if(m>=710){
   const starts=[[68,g=>g.reach+1.05,true],[88,g=>g.buckle+2.65,true],[30,g=>g.drive+.94,true],
    [74,g=>g.reach-3,true],[85,g=>g.reach-7],[79,g=>g.reach-12],[105,g=>g.reach-13],
    [25,g=>g.reach-19],[83,g=>g.reach-22],[60,g=>g.reach-24,true],
    [119,g=>g.reach-28,true],[46,g=>g.reach-34],[55,g=>g.reach-38,true],
    [116,g=>g.reach-41,true],[40,g=>g.reach-47,true],
    [47,g=>g.buckle-(day?4.9:6.25)],[14,g=>g.reach-46],[101,g=>g.reach-57],...(day?[[8,g=>g.reach-63]]:[])]
   for(const [i,age,f] of starts){
    const c=catalog.get('y'+i);if(c&&boardable(c))ask(c,age,!!f)
   }
  }
  street.reserve?.(moving.length)
 }
 const receive=(q,v,e,dt)=>{
  // 큰길은 이번 묶음의 e.time까지 이미 이동했다. 인계 뒤에 남은 시간만 적용한다.
  q.skip39=max(0,dt-max(0,street.time-e.time))
  q.crew=v.crew;q.dist=e.dist||0
  stats.maxJoin=max(stats.maxJoin,hypot(q.x-e.x,q.z-e.z))
  stats.maxAngle=max(stats.maxAngle,abs(wrap(q.yaw-e.yaw)))
 }
 const send=(q,road)=>{
  road.crew39=q.crew;stats.sent++
  stats.maxJoin=max(stats.maxJoin,hypot(q.x-road.x,q.z-road.z))
  stats.maxAngle=max(stats.maxAngle,abs(wrap(q.yaw-road.yaw)))
 }
 function schedule(m){
  const daytime=m>=500&&m<1200,evening=m>=1200&&m<1380
  const stack=W()
  // 한쪽 출차가 계속될 때 입차가 굶지 않도록 주기적으로 회차 구간을 비운다.
  const reserveIn=w=>daytime&&elapsed>=75&&(elapsed-75+(w?0:68))%136<43&&
   home.some(c=>(c.x<260)===w&&c.stall.who===GUEST&&open(c.stall)&&c.nose&&[0,1,4,5].includes(A.row(c.stall)))
  for(const g of stack){
   if(!g.ready||g.arrive||room()<=2)continue
   const c=g.c,west=c.x<260
   if(moving.some(q=>!q.out&&(q.c.x<260)===west))continue
   if(reserveIn(west)||entering.some(e=>e.west===west))continue
   const r=g.path||(g.path=out(c))
   if(!r||!free(r,c))continue
   // 움직이기 전 출차 범위 안으로 걸어오는 손님이 있으면 주차칸에서 먼저 보낸다.
   if(stack.some(h=>h!==g&&!h.ready&&h.people.some(p=>!p.inside&&abs(p.x-c.x)<10&&abs(p.z-c.z)<10&&r.P.slice(0,r.man+14).some(v=>{
    const s=size[c.type];return hits(p,[v[0]+s.a*sin(v[2]),v[1]+s.a*cos(v[2]),v[2],s.l/2,s.w/2],.75)
   }))))continue
   if(moving.filter(q=>q.out&&(q.c.x<260)===west).length>=(west?5:6))continue
   pending.delete(c);take(c)
   launch(c,r,{out:true,wait:.32,crew:g})
   if(g.family)stats.family++
   if(g.bag)stats.loads++
  }
  if(daytime&&elapsed>nextIn){
   let side=!!(seq++%2);if(!request(side))request(!side)
   nextIn=elapsed+4.2
  }
  if(elapsed<nextOut)return
  // 시동을 켜고 차례를 기다리는 사람은 짐을 싣는 자리 수에서 분리한다.
  const wants=stack.filter(g=>!g.arrive&&!g.ready)
  if(stack.length>=44)return
  const staff=wants.filter(g=>g.c.stall.who===STAFF).length
  const shoppers=wants.length-staff
  const target=evening?21:daytime&&m>=710?19:0
  const work=m>=1200&&m<=1440&&staff<min(12,A.count(STAFF)-A.goal(STAFF,m))
  const visitor=shoppers<target&&(daytime?A.count(GUEST)>A.goal(GUEST,m)*.59:evening&&A.count(GUEST)>A.goal(GUEST,m)-4)
  if(!visitor&&!work)return
  const who=work&&(!visitor||cruise++%3===1)?STAFF:GUEST
  const near=stack.at(-1)
  const cand=home.filter(c=>c.stall.who===who&&boardable(c)&&!stack.some(g=>hypot(c.x-g.c.x,c.z-g.c.z)<4))
  const cost=c=>.21*abs(c.z-28)+(canLoad(c)?0:4)+(wide(c)?0:2)+((c.x<260)===(near?.c.x<260)?3:0)+rank.get(c.id)*4
  cand.sort((a,b)=>cost(a)-cost(b))
  if(cand.length){ask(cand[0],()=>0,true);nextOut=elapsed+(evening?1.7:3.8)}
 }
 const near=q=>{
  const seen=[]
  for(const p of walkers())if(abs(p.x-q.x)<17&&abs(p.z-q.z)<17)seen.push(p)
  for(const g of pending.values())for(const p of g.people)if(!p.inside&&abs(p.x-q.x)<17&&abs(p.z-q.z)<17)seen.push(p)
  // 차 꼬리 뒤에서 멈춘 행인과 차가 서로 양보하는 경우. 실제로 멀어지는
  // 방향이며 다음 3.5m의 회전 구간까지 여유가 있을 때에만 앞쪽으로 서행한다.
  return seen.filter(p=>{
   if(q.out&&q.g0===1&&q.c.stall.who===STAFF&&q.z>=31&&q.z<37&&
      abs(p.vx)+abs(p.vz)<.005&&(p.x-q.x)*sin(q.yaw)+(p.z-q.z)*cos(q.yaw)<-1.3){
    const s=size[q.c.type]
    let prev=hypot(p.x-q.x,p.z-q.z)
    for(let i=q.i+1;i<q.P.length&&q.S[i]-q.s<3.5;i++){
     const [a,b,h,k,gear]=q.P[i],x=a+s.a*sin(h),z=b+s.a*cos(h),d=hypot(p.x-x,p.z-z)
     if(d<prev-.001||gear!==1||hits(p,[x,z,h,s.l/2,s.w/2],(p.r||.212)+.07))return true
     prev=d
    }
    return false
   }
   return true
  })
 }
 function yieldTo(q){if(q.why!=='사람')stats.yield++}
 function walk(dt){
  elapsed+=dt
  for(const g of pending.values()){
   if(g.ready)continue
   const prev=g.people.map(p=>[p.x,p.z,p.angle]),age=g.age
   // 이미 차체가 가로막은 횡단 지점은 가장자리에서 기다린다.
   // 한 사람이라도 길을 건너는 중이면 같은 일행의 시계가 함께 멈춘다.
   const near=moving.filter(q=>g.people.some(p=>!p.inside&&abs(p.x-q.x)<8&&abs(p.z-q.z)<8))
   let hold=false,back=false
   if(near.length){
    for(const d of [dt,.34,.66,1,1.38]){
     g.sample(min(g.end,age+d))
     if(g.people.some((p,i)=>!p.inside&&near.some(q=>{
      if(!hits(p,q.b,p.r+.12))return false
      const [x,z]=prev[i]
      if((p.x-x)*(q.x-x)+(p.z-z)*(q.z-z)<=0&&!hits(p,q.b,p.r+.02))return false
      if(q.stuck>.75&&d<.7&&hits({x,z},q.b,.82))back=true
      return true
     }))){hold=true;break}
    }
   }
   if(hold)stats.walkWait++
   g.sample(hold?back&&age>dt&&age<g.reach?age-dt:age:min(g.end,age+dt))
   g.people.forEach((p,i)=>{
    const [x,z,h]=prev[i];p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt
    p.moving=p.mode==='walk'&&hypot(p.vx,p.vz)>.01
    if(p.moving)p.angle=atan2(p.vx,p.vz)
   })
   if(g.age>=g.end){
    if(g.arrive){pending.delete(g.c);stats.toDoor++}
    else g.ready=true
   }
  }
 }
 function riding(){
  const list=[]
  for(const q of moving)if(q.crew)list.push([q.crew,q])
  for(const c of street.cars){
   const g=c.crew39||(c.token&&entering.find(e=>e.token===c.token)?.crew)
   if(g)list.push([g,c])
  }
  return list
 }
 const ex={party,has:c=>paths.has(c),pending,near,out,into,stats,arrive,walk,send,receive,schedule,reset,yieldTo,riding,street,A,size,L,home,
  write(st,dirty,fr){write39(ex,st,dirty,fr)}}
 return ex
}

// 실내 가족 묶음에서 110/120cm 어린이의 원본 뼈대, 얼굴, 손발 비례를 옮긴다.
// 실내 로더가 같은 자료를 나중에 사용하므로 원본 오프셋을 고치지 않는다.
function children(data){
 const F=G.STAFF6_FAMILY
 if(!F)return
 const append=bin=>{
  const off=data.bin.length/4*3,n=data.bin.endsWith('==')?2:data.bin.endsWith('=')?1:0
  if(n)data.bin=data.bin.slice(0,-4)+btoa(atob(data.bin.slice(-4))+'\0'.repeat(n))
  data.bin+=bin
  return off
 }
 function shifted(lods,d){
  const seq=JSON.parse(JSON.stringify(lods))
  for(const l of seq)for(const b in l.b)l.b[b][0]+=d
  return seq
 }
 const offset=append(F.bin)
 for(const key of ['guest_21','guest_22']){
  const src=F.models[key],near=G.STAFF6_NEAR?.[key]
  if(!src||!near)throw Error('yard39 가족 원본 누락 '+key)
  data.models[key]={...src,base:0,atlas:near.atlas||src.atlas,lods:[...shifted(near.lods,append(near.bin)),...shifted(src.lods,offset)]}
 }
}
// 승하차 중인 차만 기존
// 세워 둔 차와 똑같은 모형 한 벌(road36.one)로, 같은 슬롯에 한 번만 그린다. 예전엔 여기만 SameCars33 표를 따로 써서 문 여닫는 차만 이음 줄이 검은 점으로 튀었음(광수 12/27)
function write39(ex,st,dirty,fr){
 const T=G.THREE,one=st.road36?.one
 if(!one)return
 const pass=st.service39??=st.pass39(64*Math.max(...one.near.map(a=>a.length/2)))
 const box=ex.box??=new T.Sphere(new T.Vector3(),4)
 pass.n=pass.k=0
 for(const c of ex.A.parked.values()){
  const g=ex.pending.get(c),show=!!g&&(g.arrive?g.age<5.15:g.age>=g.reach-2.6)
  const was=!!c.service39
  if(was!==show||!!c.show===show){
   c.service39=show;c.show=!show;dirty()
   if(!show){c.trunk=c.lamp=0;c.doors.fill(0);st.write(c)}
  }
  // drawStage는 drawActors보다 한 번 앞선다. 문이 닫힌 뒤 배경으로 넘기는 틱에
  // 마지막 차체를 한 번 유지한다. 새로 도착한 차는 첫 장부터 그린다.
  if(!show&&!was||show&&!was&&!g.arrive&&fr)continue
  if(show){c.trunk=g.trunk;c.doors=g.doors;c.lamp=g.lamp;st.write(c)}
  box.center.set(c.x,c.y+.85,c.z)
  if(fr&&!fr.intersectsSphere(box))continue
  const list=one.near[c.type]
  for(let i=0;i<list.length;i+=2)pass.bit.setXYZW(pass.n++,list[i],c.slot,list[i+1],0)
  pass.idx.setX(pass.k++,c.slot)
 }
 pass.tri=pass.n*32+pass.k*2;pass.upload()
}
function display(T,D,people,skins){
 const K=G.People6Kit,RK=K.reachKit(),used=new Set(),objects=[],box=new T.Sphere(new T.Vector3(),1.75)
 // 손잡이, 봉투, 안전띠, 버클, 발밑 접지 그림자
 const units=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),768)
 const shadows=new T.InstancedMesh(new T.CircleGeometry(1,14),new T.MeshBasicMaterial({color:0x14131b,transparent:true,opacity:.27,depthWrite:false}),100)
 for(const o of [units,shadows]){o.frustumCulled=false;o.count=0;o.name='yard39.'+(o===units?'hands':'feet');D.add(o)}
 const O=new T.Object3D(),shade=new T.Color(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
 function block(x,y,z,w,h,d,col,yaw,tilt=0){
  O.position.set(x,y,z);O.scale.set(w,h,d);O.rotation.set(0,yaw,tilt,'YXZ');O.updateMatrix()
  units.setColorAt(units.count,shade.setHex(col).convertSRGBToLinear());units.setMatrixAt(units.count++,O.matrix)
 }
 function stripe(a,b,w,color){
  axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=axis.length()
  if(len<.0005)return
  O.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
  O.scale.set(w,len,w*.64);O.quaternion.setFromUnitVectors(up,axis.normalize());O.updateMatrix()
  units.setColorAt(units.count,shade.setHex(color).convertSRGBToLinear())
  units.setMatrixAt(units.count++,O.matrix)
 }
 function paper(x,y,z,h,k){
  const col=[0xbd6841,0x176154,0xb94352,0x385071,0xba9452][k%5],s=sin(h),c=cos(h)
  const at=(a,b,d)=>[x+a*c+d*s,y+b,z-a*s+d*c]
  block(...at(0,-.246,0),.294,.293,.115,col,h)
  block(...at(0,-.11,0),.286,.014,.117,0xf1ce99,h)
  for(const j of [-1,1]){
   const z1=.042*j
   stripe(at(-.078,-.11,z1),at(-.052,-.015,0),.011,0xd8be8f)
   stripe(at(.078,-.11,z1),at(.052,-.015,0),.011,0xd8be8f)
   stripe(at(-.055,-.015,0),at(.055,-.015,0),.012,0xd8be8f)
  }
  block(...at(0,-.253,.06),.121,.047,.003,0xe9d3ac,h)
 }
 function belt(c,p,g){
  const t=g.belt
  if(!p.child||!t)return
  const seat=G.Cars26.head.cars[g.c.type],h=(c.y??.17)+max(.4,min(.82,seat.size[1]-1.02))
  const v=(u,y,z)=>{const [x,w]=point(c,u,seat.door[2][2]-.74+z);return [x,h+y,w]}
  const B=v(.61-t*.39,.065,.079+t*.098),A=v(.59,.53,.028)
  stripe(A,B,.049,0x25272c);stripe(B,v(.56,.033,.13),.034,0x393b43)
  block(...B,.055,.08,.045,0xce4a37,c.yaw)
 }
 function reach(a,p,g){
  const r=p.reach,h=a.stature,w=a.build,S=-1,c=g.c,o=G.Cars26.head.cars[c.type]
  if(!r)return
  let k=r.k,tip,dir=[0,-.55,.83],grip=.71
  if(r.kind==='bag'){
   const u=r.time
   k=smooth(u/1.27)*(1-smooth((u-1.68)/1.21))
   const d=min(o.load?.[2]||-1.78,-o.size[2]/2+.32)
   const [x,z]=point(c,-.12,d)
   tip=[x,(o.load?.[1]||.65)+.399+.17,z];grip=u<1.6?.92:.1
   if(u<0||u>2.88){
    k=u<0?sin(PI*clamp((u+1.75)/1.7)):sin(PI*clamp((u-2.88)/1.37))
    const [x,z]=point(c,.04,-o.size[2]/2+.09)
    tip=[x,.98+g.trunk*.79,z]
   }
  }else if(r.kind==='belt'){
   const [x,z]=point(c,.605,o.door[2][2]-.59)
   tip=[x,(c.y??.17)+max(.4,min(.82,o.size[1]-1.02))+.224,z]
  }else{
   const hinge=o.door[r.door],q=g.doors[r.door],h2=hinge[2]-.76*cos(q)
   const [x,z]=point(c,hinge[0]+.76*sin(q),h2);tip=[x,1.02,z]
  }
  if(k<.001)return
  const local=RK.toLocal([tip[0],tip[1]-a.lift6,tip[2]],a.rx,a.ry,a.ra,h)
  // 같은 위치에서 같은 곳을 짚는 동안은 팔의 해를 다시 탐색하지 않는다.
  const old=p.lastReach
  const m=old&&old.tip.every((x,i)=>abs(x-local[i])<.003)?old:
   (p.lastReach=RK.solve({tip:local,hand:S,want:dir,W:w,front:null,top:0}))
  const b={drop:m.drop*k,pitch:m.pitch*k,yaw:m.yaw*k},v=RK.mix([-.245*w,.675,.036],m.tip,k)
  const r1=RK.pose(b,S,v,RK.unit(RK.mix([0,-.99,.06],m.dir,k)),w)
  a.reach6={k,grip,side:S,...b,back:RK.hipAt(b)[2],tip:r1.tip,dir:r1.dir,wrist:r1.wrist,elbow:r1.elbow,look:tip}
 }
 let total=0
 return {rides:c=>used.has(c),add(actors,fr,px,dt,sim,cap){
  const ex=G.Yard38?.live?.core.yard39
  units.count=shadows.count=0;objects.length=0;used.clear();if(!ex)return
  function add(g,ride){
   const c=ride||g.c
   if(ride)used.add(c)
   for(const p of g.people){
    box.center.set(ride?c.x:p.x,(c.y??.17)+1,ride?c.z:p.z)
    if(actors.length>=cap||!fr.intersectsSphere(box))continue
    if(!p.actor){
     const a=p.actor=people.make(p.id,p.child?(g.id%2?'guest_21':'guest_22'):skins[(g.id*3+p.seat)%skins.length])
     if(p.child){a.stature=.72;a.build=.96}
     a.hasBag=false;a.carry6=null
    }
    const a=p.actor;a.reach6=null
    if(ride||p.inside){
     const car={x:c.x,y:c.y??.17,z:c.z,yaw:c.yaw,speed:c.speed??c.v??0}
     G.Cars26.sit26(K,a,g.c.key,car,p.seat)
    }else{
     a.sit4=p.sit;a.seatH=.25;a.pose=p.sit>.15?11:0
     const rise=max(.15,min(.57,G.Cars26.head.cars[g.c.type].size[1]-1.27))
     people.move(a,p.x,p.y+smooth(p.sit*1.65)*rise,p.z,p.angle,min(dt||1/30,.1),sim.time,p.moving)
     if(p.sit>.03)a.foot=null
     a.ra=a.a=p.angle;a.rx=p.x;a.ry=p.z;a.sit4=p.sit
     reach(a,p,g)
     if(p.sit<.4){
      O.position.set(p.x,p.y+.014,p.z);O.rotation.set(-PI/2,0,0);O.scale.set(.241,.18,1);O.updateMatrix()
      shadows.setMatrixAt(shadows.count++,O.matrix)
     }
    }
    a.tier6=1;a.screenHeight=px*a.stature
    objects.push({j:actors.length,p,g,ride});actors.push(a)
    belt(c,p,g)
   }
  }
  for(const c of sim.cars)if(c.riders39){
   box.center.set(c.x,c.y+.8,c.z)
   if(!fr.intersectsSphere(box))continue
   for(const a of c.riders39){
    if(actors.length>=cap)break
    if(G.Cars26.sit26(K,a,c.key,c,a.seat39)){a.tier6=1;a.screenHeight=px*a.stature;actors.push(a)}
   }
  }
  for(const g of ex.pending.values())add(g,null)
  for(const [g,c]of ex.riding())add(g,c)
 },paint(actors,X){
  for(const {j,p,g,ride} of objects){
   if(!g.bag||p.child||ride||g.age>=g.move)continue
   const c=g.c,o=G.Cars26.head.cars[c.type],i=j*288+11*12
   const hand=k=>X[i+k+3]+X[i+k+1]*.55
   const grip=[hand(0),hand(4),hand(8)],t=g.age-g.load
   const [x,z]=point(c,-.12,min(o.load?.[2]||-1.78,-o.size[2]/2+.32))
   const dst=[x,(o.load?.[1]||.65)+.569,z]
   if(t>=1.36&&!g.drop)g.drop=t<1.65?grip:dst
   const location=t<1.36?grip:RK.mix(g.drop,dst,smooth((t-1.36)/.42))
   paper(...location,p.angle,g.id)
  }
  units.instanceMatrix.needsUpdate=true;if(units.instanceColor)units.instanceColor.needsUpdate=true
  shadows.instanceMatrix.needsUpdate=true;total=units.count*12+shadows.count*14
 },get tri(){return total}}
}

// 주차장과 큰길의 경계에서도 보행자 검사를 유지한다.
function streetStop(c,limit){
 // 옥외 선두가 8초 넘게 기다렸을 때만 큰길 바깥 차로에 합류할 틈을 부탁한다.
 // 이미 너무 가까이 온 차, 횡단보도에 들어간 차, 지하 램프로 드는 차는 먼저 보낸다.
 if(c.lane===0&&c.zone==='avenue'&&c.committed<0&&!c.branch){
  for(const q of G.Yard38?.live?.core.moving||[]){
   if(!q.out||q.z<68.36||q.stuck<8)continue
   const d=c.x-c.front-q.x-14.3
   if(d>=0&&d<42&&d+.04>=c.speed*c.speed/6.9)limit=min(limit,d)
  }
 }
 if(!(c.branch===3||c.zone==='exit'&&c.mEnd)||c.z>78)return limit
 const living=G.Street26?.people?.living;if(!living)return limit
 for(const p of living){
  if(abs(p.x-c.x)>12||p.z<70||p.z>75.55)continue
  let d=Infinity
  if(c.branch===3&&abs(p.x-c.ex)<3.35&&c.z>p.z)d=c.z-p.z-c.front-.82+max(0,c.x-c.ex-1)
  else if(c.mEnd&&abs(p.x-c.ex+1.5)<4.6&&c.z<p.z)d=p.z-c.z-c.front-.78
  if(d<limit)limit=max(0,d)
 }
 return limit
}
function waitAtKerb(p,x,z,u,sim){
 if(p.z<70||p.z>75.5||p.kind==='boarding'||p.kind==='alighting')return false
 const nx=p.x+(x-p.x)*u,nz=p.z+(z-p.z)*u
 for(const c of sim.cars){
  if(!(c.branch===3||c.zone==='exit'&&c.mEnd)||abs(c.x-p.x)>6)continue
  if(hits({x:nx,z:nz},[c.x,c.z,c.yaw,c.length/2,c.width/2],.43)&&(nx-p.x)*(c.x-p.x)+(nz-p.z)*(c.z-p.z)>0)return true
 }
 return false
}

// 승강장의 기존 배우를 뒷좌석에 넘긴다. 차가 장면 밖으로 나갈 때 함께 해제한다.
function seatPassenger(sim,p){
 const car=sim.cars.find(c=>c.id===p.board39)
 if(!car)return
 const seats=car.riders39??=[]
 if(seats.length>=2)return
 const a=p.actor
 a.seat39=car.boarding>1&&!seats.length?2:3
 a.hasBag=false;a.carry6=null
 seats.push(a)
}

const lib={enabled,recipes,layout,adjust,maneuver,follow,planned,attach,children,display,seatPassenger,streetStop,waitAtKerb}
if(typeof module==='object'&&module.exports)module.exports=lib
if(enabled)G.Yard39=lib
})(typeof window==='object'?window:globalThis)
