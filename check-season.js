// 사용법: node check-season.js          season.json을 앱과 똑같은 기준으로 검사하고, 비교용 실제 능력치를 보여 준다
//         node check-season.js --score  검사한 뒤 10개 파티를 서로 붙여 avg와 base를 새로 계산해 저장한다 (몇 분 걸림)
//         node check-season.js --find 이름  포켓몬, 도구, 기술, 특성의 앱 안 이름(id)을 찾는다 (한국어)
const fs=require("fs"),path=require("path"),vm=require("vm"),root=__dirname,html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const engine=/<script type="text\/plain" id="engine">([\s\S]*?)<\/script>/.exec(html)[1],app=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n");
// 화면 대신 아무 일도 하지 않는 가짜 화면을 준다
const fake=()=>{const f=function(){return p},p=new Proxy(f,{get:(_,k)=>k===Symbol.toPrimitive?()=>"":k===Symbol.iterator?function*(){}:k==="then"?undefined:k==="textContent"?engine:["length","top","y"].includes(k)?0:p,set:()=>true,apply:()=>p,construct:()=>p});return p};
const d=fake(),box={document:d,history:{state:null,pushState(){},replaceState(){}},location:{origin:"",pathname:""},navigator:{userAgent:""},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},addEventListener(){},setTimeout:()=>0,clearTimeout(){},performance,console,URL,fetch:async()=>({ok:false}),AbortController,TextDecoder,scrollTo(){},structuredClone};box.window=box;box.self=box;vm.createContext(box);
vm.runInContext(app+"\n;globalThis.APP={seasonBad,simStats,simShow,simItem,simPlain,CH,SIM,SMV,RULE};",box);const A=box.APP;
if(process.argv[2]==="--find"){const q=process.argv.slice(3).join(" ").replace(/\s/g,""),hit=n=>String(n).replace(/\s/g,"").includes(q),show=(t,L)=>L.length&&console.log(t+":",L.slice(0,15).map(([k,n])=>`${n} = ${k}`).join(", "));
  show("포켓몬(k). 메가진화는 원래 모습을 k에, 메가스톤을 i에",Object.entries(A.CH.m).filter(([,m])=>hit(m.n)).map(([k,m])=>[m.o?`${m.o} + 도구 ${m.i}`:k,m.n]));show("도구(i)",Object.entries(A.CH.iv).filter(([,v])=>hit(v[0])).map(([k,v])=>[k,v[0]]));show("특성(a)",Object.entries(A.CH.ab).filter(([,n])=>hit(n)));show("기술(m)",A.SIM.mv.filter(x=>hit(x[1])));process.exit()}
const file=path.join(root,"season.json"),S=JSON.parse(fs.readFileSync(file,"utf8")),bad=A.seasonBad(S);
for(const t of S.teams||[]){console.log(`\n[${t.s} ${t.r}] ${t.p} ${t.u}`);for(const s of t.t||[])try{console.log(`  ${A.simShow(s)} @ ${A.simItem(s)} | ${A.simStats(s).join("-")} | ${s.m.map(x=>A.SMV[x]?.[1]||"??"+x).join(", ")}`)}catch{console.log("  ?? "+JSON.stringify(s))}}
if(bad.length){console.error("\n문제가 있습니다:\n- "+[...bad].join("\n- "));process.exit(1)}
if(S.rule!==A.RULE)console.warn(`\n주의: 규칙이 ${A.RULE}에서 ${S.rule}로 바뀌었습니다. 새 포켓몬과 도구는 index.html의 대전 엔진과 자료도 바꿔야 들어갑니다.`);
if(process.argv[2]==="--score"){const w={};new Function("window",engine)(w);const U=w.HRSIM,T=S.teams.map(t=>t.t.map(A.simPlain)),sum=T.map(()=>0),N=100;for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const mu=U.matchUp(T[i],T[j]);T[i].forEach((a,x)=>T[j].forEach((c,y)=>U.real(mu.t[x][y],a,c,3,7)));U.settle(mu,T[i],T[j]);let v=0;for(let g=1;g<=N;g++)v+=U.playOne(T[i],T[j],mu,g).w;sum[i]+=v;sum[j]+=N-v}
  S.teams.forEach((t,i)=>t.avg=Math.round(sum[i]/9));const a=S.teams.map(t=>t.avg);S.base=[Math.min(...a),Math.max(...a)];fs.writeFileSync(file,JSON.stringify(S,null,1)+"\n");console.log("\n평균 승률",a.join(", "))}
console.log("\n검사 통과");
