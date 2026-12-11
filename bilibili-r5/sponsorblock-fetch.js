async function sn(o,e,t=""){
 const hosts=["bsb.nekoha149.dpdns.org","bsb.yqu.moe","bsb.958008.xyz","bsb.prts.cc","bsb.mugendaimewtype.com"];
 const key="GUIEROOR.BSB.R4.health", now=Date.now(), selected=o.argument.bsbHost, manual=hosts.includes(selected);
 let health={};try{const x=JSON.parse(o.getVal(key)||"{}");if(x&&typeof x==="object"&&!Array.isArray(x))health=x}catch(_){}
 const blocked=health.blocked&&typeof health.blocked==="object"?health.blocked:{};
 let order=manual?[selected]:[...new Set([health.last,...hosts].filter(h=>hosts.includes(h)))].filter(h=>!(Number(blocked[h])>now));
 if(!order.length)order=hosts.slice(0,1);
 let lastError,lastEmpty,deadline=now+6500;
 function save(host,ok){try{if(ok){health.last=host;delete blocked[host]}else blocked[host]=Date.now()+120000;health.blocked=blocked;o.setVal(key,JSON.stringify(health))}catch(_){}}
 for(const host of order.slice(0,3)){
  if(Date.now()+2100>deadline)break;
  try{
   const r=await o.fetch({method:"get",url:`https://${host}/api/skipSegments?videoID=${encodeURIComponent(String(e))}&cid=${encodeURIComponent(t==="0"?"":String(t))}&category=sponsor`,headers:{"accept-encoding":"gzip, deflate, br",origin:"https://github.com/kokoryh/Sparkle/blob/master/release/surge/module/bilibili.sgmodule","x-ext-version":"1.0.0"},timeout:2,insecure:false,"auto-redirect":false,"auto-cookie":false});
   if(Number(r.status)===404){lastEmpty=r;N.debug("[SponsorBlock R5] HTTP 404",host);continue;}
   if(Number(r.status)!==200)throw new Error("HTTP "+r.status);
   const data=JSON.parse(r.body);
   if(!Array.isArray(data)||data.some(x=>!x||typeof x!=="object"||(x.actionType==="skip"&&(!Array.isArray(x.segment)||x.segment.length!==2||!x.segment.every(Number.isFinite)||x.segment[0]<0||x.segment[1]<=x.segment[0]))))throw new Error("Invalid segment response");
   save(host,true);N.debug("[SponsorBlock R5] API OK",host,"segments",data.length);
   return {status:200,body:r.body};
  }catch(err){save(host,false);lastError=err;N.info("[SponsorBlock R5] API failed",host,String(err));}
 }
 if(lastEmpty)return lastEmpty;
 throw lastError||new Error("No SponsorBlock server available");
}
