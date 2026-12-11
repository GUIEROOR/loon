async function sn(o,e,t=""){
  const hosts=["bsb.prts.cc","bsb.mugendaimewtype.com"];
  const selected=o.argument.bsbHost;
  const order=hosts.includes(selected)?[selected]:hosts;
  let lastError,lastEmpty;
  for(const host of order){
    try{
      const r=await o.fetch({method:"get",url:`https://${host}/api/skipSegments?videoID=${encodeURIComponent(String(e))}&cid=${encodeURIComponent(t==="0"?"":String(t))}&category=sponsor`,headers:{"accept-encoding":"gzip, deflate, br",origin:"https://github.com/kokoryh/Sparkle/blob/master/release/surge/module/bilibili.sgmodule","x-ext-version":"1.0.0"},timeout:3,insecure:false,"auto-redirect":false,"auto-cookie":false});
      if(r.status===404){lastEmpty=r;N.debug("[SponsorBlock R3] No segments or missing endpoint",host);continue;}
      if(r.status!==200)throw new Error("HTTP "+r.status);
      const data=JSON.parse(r.body);
      if(!Array.isArray(data)||data.some(x=>!x||typeof x!=="object"||(x.actionType==="skip"&&(!Array.isArray(x.segment)||x.segment.length!==2||!x.segment.every(Number.isFinite)||x.segment[0]<0||x.segment[1]<=x.segment[0]))))throw new Error("Invalid segment response");
      N.debug("[SponsorBlock R3] API OK",host);
      return r;
    }catch(err){lastError=err;N.info("[SponsorBlock R3] API failed",host,String(err));}
  }
  if(lastEmpty)return lastEmpty;
  throw lastError||new Error("No SponsorBlock server available");
}
