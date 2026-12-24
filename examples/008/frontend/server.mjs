import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {build} from "esbuild";

await build({entryPoints:["transport.ts"], bundle:true, platform:"node", format:"esm", outfile:"dist/transport.mjs"});
const {work} = await import("./dist/transport.mjs");
const host = "127.0.0.1:4173";
const files = new Map([["/",["index.html","text/html"]],["/style.css",["style.css","text/css"]],["/dist/app.js",["dist/app.js","application/javascript"]]]);
createServer(async (req,res)=>{
  function send(status,body,type="application/json"){
    res.writeHead(status,{"Content-Type":type+"; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
    res.end(body);
  }
  try {
    if(req.headers.host!==host) return send(403,"{}");
    if(req.method==="GET" && files.has(req.url)){
      const [path,type]=files.get(req.url);
      return send(200,await readFile(path),type);
    }
    if(req.method!=="POST" || req.url!=="/api/hello") return send(404,"{}");
    if(req.headers.origin!=="http://"+host || req.headers["content-type"]!=="application/json") return send(403,"{}");
    let body="";
    req.setEncoding("utf8");
    for await(const part of req){ body+=part; if(body.length>1024)return send(413,"{}"); }
    const {name}=JSON.parse(body);
    if(typeof name!=="string" || name.length>40) return send(400,"{}");
    const packet=await work("HelloFluxon",{name});
    send(200,JSON.stringify(packet));
  } catch {send(502,"{}");}
}).listen(4173,"127.0.0.1",()=>console.log("http://"+host));
