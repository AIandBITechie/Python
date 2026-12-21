from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import sys
port = int(sys.argv[1]) if len(sys.argv)>1 else 8791
root = Path(__file__).resolve().parent / 'dist'
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".wasm":"application/wasm", ".py":"text/plain; charset=utf-8", ".js":"text/javascript"}
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header("Cache-Control","no-cache")
        super().end_headers()
if __name__ == '__main__':
    print(f'Python Playground • http://127.0.0.1:{port}/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(root))).serve_forever()
