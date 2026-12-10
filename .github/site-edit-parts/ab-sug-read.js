// reads "Stravik PN" and the "Suggested price 1..5" / "Brand 1..5" columns from the first sheet of the downloaded price list
// (older lists with one "Your suggested price" and "Brand you compared" column still work)
async function readSug(file){
  const X=await excel(),wb=new X.Workbook();await wb.xlsx.load(await file.arrayBuffer());
  const ws=wb.worksheets[0];if(!ws)throw new Error("The file has no sheet.");
  const val=c=>{let v=c.value;if(v&&typeof v==="object")v=v.result!=null?v.result:v.text!=null?v.text:v.richText?v.richText.map(t=>t.text).join(""):"";return v;};
  let cp=0;const cs={},cb={};ws.getRow(1).eachCell((c,i)=>{const raw=String(val(c)||"").toLowerCase(),h=raw.replace(/[^a-z]/g,""),k=Number((/(\d+)\s*$/.exec(raw)||[])[1]||1);
    if(h==="stravikpn"||h==="part"||h==="partnumber")cp=i;else if(h.indexOf("suggested")>=0)cs[k]=cs[k]||i;else if(h.indexOf("brand")>=0)cb[k]=cb[k]||i;});
  if(!cp||!Object.keys(cs).length)throw new Error("The file needs the columns “Stravik PN” and “Suggested price 1”. Download the price list and fill it in.");
  const ks=Object.keys(cs).map(Number).sort((a,b)=>a-b),out=[];
  ws.eachRow((row,n)=>{if(n===1)return;const pn=String(val(row.getCell(cp))||"").trim().toUpperCase();if(!pn)return;const list=[];
    ks.forEach(k=>{const raw=val(row.getCell(cs[k]));if(raw==null||raw==="")return;const p=typeof raw==="number"?raw:Number(String(raw).replace(/^R\s*/i,"").replace(/\s/g,"").replace(",","."));
      if(Number.isFinite(p)&&p>0)list.push({price:Math.round(p*100)/100,brand:cb[k]?String(val(row.getCell(cb[k]))||"").trim().slice(0,60):""});});
    if(list.length)out.push({pn,list});});
  return out;
}
