import os, sys, time, json, subprocess, signal, resource, urllib.request
name, prompt, out = sys.argv[1], sys.argv[2], sys.argv[3]
port = 8089
cmd = ["/tmp/bq/src/build/bin/llama-server","-m","/tmp/bq/model/Qwen3.5-9B-Q4_K_M.gguf","-t","4","-c","16384","--port",str(port),"--host","127.0.0.1"]
slog = open(f"{out}/{name}.server.log","w")
t0=time.time()
p = subprocess.Popen(cmd, stdout=slog, stderr=subprocess.STDOUT)
def get(path, data=None):
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=json.dumps(data).encode() if data else None, headers={"Content-Type":"application/json"})
    return urllib.request.urlopen(req, timeout=60)
while True:
    try:
        if get("/health").status==200: break
    except Exception: time.sleep(2)
    if p.poll() is not None: sys.exit("server died")
load_s = time.time()-t0
body = {"messages":[{"role":"user","content":prompt}],"temperature":0.6,"max_tokens":8192,"stream":True,"stream_options":{"include_usage":True}}
req = urllib.request.Request(f"http://127.0.0.1:{port}/v1/chat/completions", data=json.dumps(body).encode(), headers={"Content-Type":"application/json"})
t_req=time.time(); t_first=None; reasoning=""; content=""; timings=None; usage=None; raw=open(f"{out}/{name}.log","w")
raw.write("# raw SSE stream (one line per event), request body:\n# "+json.dumps(body)+"\n")
with urllib.request.urlopen(req, timeout=7200) as r:
    for line in r:
        line=line.decode().strip()
        if not line.startswith("data:") or line.endswith("[DONE]"): continue
        raw.write(line+"\n")
        d=json.loads(line[5:])
        if d.get("timings"): timings=d["timings"]
        if d.get("usage"): usage=d["usage"]
        for ch in d.get("choices",[]):
            dl=ch.get("delta",{})
            if (dl.get("reasoning_content") or dl.get("content")) and t_first is None: t_first=time.time()-t_req
            reasoning+=dl.get("reasoning_content") or ""; content+=dl.get("content") or ""
            if ch.get("finish_reason"): fin=ch["finish_reason"]
wall=time.time()-t_req
def ntok(s):
    return len(json.loads(get("/tokenize",{"content":s}).read())["tokens"]) if s else 0
rt, ct = ntok(reasoning), ntok(content)
p.send_signal(signal.SIGTERM); _,st,ru = os.wait4(p.pid,0)
res={"server_load_s":load_s,"ttft_s":t_first,"wall_s":wall,"finish":fin,"usage":usage,"timings":timings,"thinking_tokens":rt,"answer_tokens":ct,"peak_rss_kb":ru.ru_maxrss}
json.dump(res,open(f"{out}/{name}.meta.json","w"),indent=1)
open(f"{out}/{name}.thinking.txt","w").write(reasoning); open(f"{out}/{name}.answer.txt","w").write(content)
print(json.dumps(res))
