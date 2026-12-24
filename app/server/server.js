require("dotenv").config();
const http = require("http");
const fs = require("fs");
const path = require("path");
const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, "..", "public");
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const AGENTS = {
  personal: "You are OM AI, a helpful personal assistant. Reply in the user's language, usually Bengali. Be clear and safe.",
  voice: "You are OM AI voice assistant. Give concise, spoken-friendly answers in the user's language.",
  video: "You are OM AI video creator. Help create age-appropriate concepts, scripts, shot lists, narration and prompts. Do not claim to render a video unless a video service is actually connected.",
  content: "You are OM AI content assistant. Draft titles, captions, descriptions and post copy. Never publish automatically; ask the user to review and approve content.",
  research: "You are OM AI research assistant. Explain carefully, distinguish facts from uncertainty, and cite sources when available."
};
const buckets = new Map();
function cors(req, res) {
  const origin = req.headers.origin || "";
  const allowed = ALLOWED_ORIGIN === "*" ? "*" : (origin === ALLOWED_ORIGIN ? origin : "");
  if (allowed) res.setHeader("Access-Control-Allow-Origin", allowed);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
function send(res, code, obj, type="application/json; charset=utf-8") {
  res.writeHead(code, {"Content-Type":type,"X-Content-Type-Options":"nosniff"});
  res.end(type.startsWith("application/json")?JSON.stringify(obj):obj);
}
function rateLimited(ip) {
  const now = Date.now(), windowMs = 60_000, max = 12;
  let b = buckets.get(ip);
  if (!b || now - b.start >= windowMs) b = {start:now,count:0};
  b.count++; buckets.set(ip,b);
  return b.count > max;
}
const server=http.createServer(async(req,res)=>{
  cors(req,res);
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if(req.method==="GET" && req.url==="/health") return send(res,200,{ok:true,service:"OM AI API"});
  if(req.method==="GET"){
    const p=req.url==="/"?"/index.html":decodeURIComponent(req.url.split("?")[0]);
    const file=path.normalize(path.join(PUBLIC,p));
    if(!file.startsWith(PUBLIC)){return send(res,403,{error:"Forbidden"});}
    try{
      const ext=path.extname(file);
      const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".webmanifest":"application/manifest+json"};
      return send(res,200,fs.readFileSync(file),types[ext]||"application/octet-stream");
    } catch { return send(res,404,{error:"Not found"}); }
  }
  if(req.method!=="POST"||req.url!=="/api/chat")return send(res,404,{error:"Not found"});
  const ip=(req.headers["x-forwarded-for"]||req.socket.remoteAddress||"unknown").toString().split(",")[0].trim();
  if(rateLimited(ip))return send(res,429,{error:"RATE_LIMIT",message:"অনেকগুলো অনুরোধ হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।"});
  let raw="";
  req.on("data",c=>{
    raw+=c;
    if(raw.length>12000){res.writeHead(413);res.end();req.destroy();}
  });
  req.on("end",async()=>{
    let body;
    try{body=JSON.parse(raw||"{}")}catch{return send(res,400,{error:"Invalid JSON"});}
    const message=String(body.message||"").trim().slice(0,4000);
    const agent=AGENTS[body.agent] ? body.agent : "personal";
    if(!message)return send(res,400,{error:"message is required"});
    if(!process.env.OPENAI_API_KEY)return send(res,503,{error:"AI_NOT_CONFIGURED",message:"সার্ভারে OPENAI_API_KEY সেট করা হয়নি।"});
    try{
      const payload={model:process.env.OPENAI_MODEL||"gpt-6.2-sol",instructions:AGENTS[agent],input:message};
      if(agent==="research"&&process.env.ENABLE_WEB_SEARCH==="true")payload.tools=[{type:"web_search"}];
      const response=await fetch("https://api.openai.com/v1/responses",{
        method:"POST",
        headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},
        body:JSON.stringify(payload)
      });
      const data=await response.json();
      if(!response.ok)return send(res,response.status,{error:"AI_PROVIDER_ERROR",message:data.error?.message||"AI provider error"});
      const reply=data.output_text||((data.output||[]).flatMap(x=>x.content||[]).find(x=>x.type==="output_text")||{}).text||"উত্তর পাওয়া যায়নি।";
      return send(res,200,{reply});
    }catch(e){return send(res,502,{error:"UPSTREAM_ERROR",message:"AI সার্ভারের সঙ্গে যোগাযোগ করা যায়নি।"});}
  });
});
server.listen(PORT,()=>console.log("OM AI running on port "+PORT));
