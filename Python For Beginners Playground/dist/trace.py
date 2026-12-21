"""Run one exercise, collecting a bounded trace of completed source lines."""
import ast, contextlib, io, json, linecache, os, sys, traceback, reprlib
from js import postMessage

def exercise(payload):
    cfg = json.loads(payload)
    source = cfg["code"]
    lines = source.splitlines()
    origin = "<playground>"
    linecache.cache[origin] = (len(source), None, source.splitlines(True), origin)
    with open('orders.csv','w') as demo:
        demo.write("id,status,amount\n1,paid,12\n2,pending,7\n3,paid,15\n")
    feed = iter(cfg.get("input","").split("\n")) if cfg.get("input","") else iter([])
    class Limit(Exception): pass
    class Console(io.StringIO):
        def write(self, value):
            if self.tell() + len(value) > 12000:
                raise Limit("Output reached 12,000 characters. Try a smaller example.")
            return super().write(value)
    out, diagnostic = Console(), Console()
    def read(prompt=""):
        if prompt: print(prompt, end='')
        try: value = next(feed)
        except StopIteration: raise EOFError("Open Input and enter one line for each input() call.") from None
        if prompt: print(value)
        return value
    env = {"__name__":"__main__", "input":read}
    def fmt(x):
        if type(x) in (str,float,int,bool,type(None),list,dict,tuple,set,range):
            return reprlib.repr(x)[:90]
        return "<"+type(x).__name__+">"
    current, frames = {}, []
    last, count, sent = None, 0, False
    def capture(f,n,kind,value=None):
        nonlocal last,count,sent
        if not n or n>len(lines): return
        count += 1
        if count>500000: raise Limit("Step limit reached. Check the stopping condition of your loop.")
        if count>75 and kind!="return" and count%500: return
        variables=[]
        scope = f.f_code.co_name
        local_values = env if scope == '<module>' else f.f_locals
        for k,v in list(local_values.items())[-40:]:
            if k.startswith("_") or (k=="input" and v is read) or type(v).__name__ in ["module","function","type"]:continue
            variables.append([k[:32],fmt(v),type(v).__name__[:20]])
        if kind=="return" and scope!="<module>" and value is not None:
            variables.append(["return",fmt(value),type(value).__name__[:20]])
        frame={"line":n,"scope":"main" if scope=="<module>" else scope[:28],"vars":variables[-10:],"output":out.getvalue()[-350:],"kind":kind}
        last=frame
        if count<=75:
            frames.append(frame)
            if not sent or count%10==0:
                postMessage(json.dumps({"kind":"trace","frame":frame}))
                sent=True
    def trace(f,event,arg):
        if f.f_code.co_filename != origin:return None
        key=id(f)
        if event in ("line","return"):
            if key in current:
                capture(f,current.pop(key),event,arg)
            if event=="line": current[key]=f.f_lineno
        return trace
    error=None
    checks=[]
    try:
        if not source.strip():raise ValueError("Write some Python code first.")
        tree=ast.parse(source,origin)
        exe=compile(tree,origin,"exec")
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(diagnostic):
            try:
                sys.settrace(trace)
                exec(exe,env)
            finally:
                sys.settrace(None)
            if cfg.get('tests'):
                with contextlib.redirect_stdout(io.StringIO()):
                    for args,expected in cfg['tests']:
                        label=cfg["fn"]+"("+", ".join(map(fmt,args))+")"
                        try:
                            got=env[cfg["fn"]](*args)
                            ok=bool(got==expected) and (type(got)==bool)==(type(expected)==bool)
                            checks.append([ok,label,fmt(expected),fmt(got)])
                        except BaseException as e:
                            checks.append([False,label,fmt(expected),type(e).__name__])
            elif 'goal' in cfg:
                tags=set()
                for n in ast.walk(tree):
                    tags.add(type(n).__name__)
                    if isinstance(n,ast.Call):
                        tags.add(getattr(n.func,'id',getattr(n.func,'attr','')))
                    if isinstance(n,ast.If) and n.orelse and isinstance(n.orelse[0],ast.If): tags.add('elif')
                    if isinstance(n,ast.FunctionDef) and n.args.defaults: tags.add('default')
                    if isinstance(n,ast.keyword):tags.add(n.arg)
                    if isinstance(n,ast.Name) and isinstance(n.ctx,ast.Store):tags.add('var:'+n.id)
                checks.append([out.getvalue().rstrip("\n")==cfg["goal"],"Match the expected output"])
                checks.append([all(t in tags for t in cfg["rule"].split(',')),"Use the lesson concept"])
    except BaseException as e:
        n=getattr(e,"lineno",None)
        tb=e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename==origin:n=tb.tb_lineno
            tb=tb.tb_next
        error={"type":type(e).__name__,"message":str(getattr(e,'msg',e))[:340],"line":n}
    if count>75 and last:frames.append(last)
    return json.dumps({"frames":frames,"truncated":count>75,"out":out.getvalue(),"diagnostic":diagnostic.getvalue(),"error":error,"checks":checks})

