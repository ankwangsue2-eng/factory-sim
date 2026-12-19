import json
R=json.load(open('calc.json'))
Z=R['yard_zones']
I=[0,5,20,50,143]
CL={0:0,5:.05,20:.25,50:.4,143:.5}   # 잔디 유출계수
WF={0:0,5:.05,20:.1,50:.25,143:.5}   # 벽면 바람비 비율(설계 최대 = IPC 50%)
def q(i,pav,lawn=0,wall=0):return i*(pav+lawn*CL[i]+wall*WF[i])/3600
el={}
# yard trenches: TN,TS split half to TW/TE
tn=lambda i:q(i,Z['TN']['area']-Z['TN']['lawn'],Z['TN']['lawn'])
ts=lambda i:q(i,Z['TS']['area']-Z['TS']['lawn'],Z['TS']['lawn'])
el['TN 북쪽 트렌치(카페 앞) 전체']=tn
el['TS 남쪽 트렌치(무대 앞) 전체']=ts
el['TW 서쪽 트렌치 전체(TN·TS 절반 포함, 서벽 바람비)']=lambda i:q(i,Z['TW']['area']-Z['TW']['lawn'],Z['TW']['lawn'],R['wall_W'])+tn(i)/2+ts(i)/2
el['TE 동쪽 트렌치 전체(TN·TS 절반 포함, 동벽 바람비)']=lambda i:q(i,Z['TE']['area']-Z['TE']['lawn'],Z['TE']['lawn'],R['wall_E'])+tn(i)/2+ts(i)/2
el['RL-W1~W4 한 개(TW÷4)']=lambda i:el['TW 서쪽 트렌치 전체(TN·TS 절반 포함, 서벽 바람비)'](i)/4
el['SP 스크린 뒤 바닥배수구 한 개(÷2, 남벽 바람비)']=lambda i:q(i,Z['SP']['area'],0,R['wall_S'])/2
el['카페 테라스·지붕 수직관 RL-C 한 개(÷2, 북벽 바람비)']=lambda i:q(i,R['cafe_block'],0,R['wall_N_above_cafe'])/2
el['카페 차양 체인 한 줄(84㎡÷2)']=lambda i:q(i,84)/2
el['옥상 데크 루프드레인 한 개(÷4)']=lambda i:q(i,R['roof_deck'])/4
B=R['roof_bands']
for g,k in [('G5','W_G5@72.5'),('G4','W_G4@64.1'),('G3','W_G3@55.7'),('G2','W_G2@47.3'),('G1','W_G1@38.9')]:
  el[f'지붕 경사 {g} 가로홈통 출구 한 개(÷2)']=(lambda a:lambda i:q(i,a)/2)(B[k])
el['지붕 맨 아래 G0 남쪽 상자홈통 출구 한 개(÷4)']=lambda i:q(i,B['W_bottom(<38.9)']+B['E_bottom(<38.9)'])/4
tot_roof=lambda i:q(i,R['roof_ring_sampled'])
tot_court=lambda i:q(i,R['inner_open']-Z['TN']['lawn']-Z['TS']['lawn'],Z['TN']['lawn']+Z['TS']['lawn'],max(R['wall_W'],R['wall_E'],R['wall_S'],R['wall_N_above_cafe']))
el['합계: 지붕 전체']=tot_roof
el['합계: 중정 전체(가장 큰 벽 하나 바람비)']=tot_court
out={k:[round(f(i),2) for i in I] for k,f in el.items()}
json.dump(out,open('flows.json','w'),ensure_ascii=False,indent=1)
for k,v in out.items():print(k,v)
