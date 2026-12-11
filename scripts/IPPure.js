// IPPure for Loon — local implementation using public IPPure API, 2026-12-12.
// No persistent storage, no console logging of IP data.
(() => {
  const esc = v => String(v ?? "未知").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const node = typeof $environment !== "undefined" ? $environment.params?.node : undefined;
  const show = htmlMessage => $done({title:"IPPure 信息概览",htmlMessage});
  const options = {url:"https://my.ippure.com/v1/info",timeout:6000,headers:{Accept:"application/json"}};
  if (typeof node === "string" && node.trim()) options.node = node;
  try {
    $httpClient.get(options,(err,res,body) => {
      if(err) return show("<b>网络错误：</b>"+esc(err.message || err));
      const status=Number(res?.status ?? res?.statusCode);
      if(status!==200) return show("<b>接口异常：</b>HTTP "+esc(status || "未知"));
      try {
        const j=JSON.parse(body);
        if(!j || typeof j!=="object" || Array.isArray(j)) throw Error("响应格式无效");
        const ip=j.ipAddress||j.query||j.ip;
        if(typeof ip!=="string" || !ip.trim()) throw Error("缺少 IP 地址");
        const raw=j.fraudScore;
        const score=raw===null||raw===undefined||raw===""?NaN:Number(raw);
        const known=Number.isFinite(score)&&score>=0&&score<=100;
        const label=!known?"未知":score<=15?"极度纯净":score<=25?"纯净":score<=40?"中性":score<=50?"轻度风险":score<=70?"中度风险":"极度风险";
        const color=!known?"#888":score<=25?"#22a06b":score<=40?"#84a32e":score<=50?"#d49c13":score<=70?"#f97316":"#dc2626";
        const rows=[["节点",node||"当前路由"],["IP 地址",ip],["ISP",j.asOrganization||j.isp],["ASN",j.asNumber??j.asn??j.as],["地理位置",[j.city,j.region,j.country].filter(Boolean).join(", ")||"未知"],["网络类型",typeof j.isResidential==="boolean"?(j.isResidential?"住宅网络":"非住宅网络"):"未知"],["广播属性",typeof j.isBroadcast==="boolean"?(j.isBroadcast?"广播":"原生"):"未知"]];
        show('<div style="font-family:-apple-system;line-height:1.7">'+rows.map(([k,v])=>"<b>"+esc(k)+"：</b>"+esc(v)+"<br>").join("")+'<b>风险系数：</b><span style="color:'+color+'">'+esc(known?score:"N/A")+" · "+esc(label)+"</span></div>");
      }catch(e){show("<b>数据解析失败：</b>"+esc(e.message));}
    });
  } catch(e){show("<b>脚本错误：</b>"+esc(e.message));}
})();
