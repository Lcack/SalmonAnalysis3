"""本机预览整个网站。

双击 start-preview.bat（或运行 python preview/serve_local.py）后：
  1. 在 127.0.0.1 上启动一个只读静态服务器；
  2. 自动用默认浏览器打开 http://127.0.0.1:<port>/index.html；
  3. 关闭窗口即停止服务器。
"""
import functools
import http.server
import os
import socket
import socketserver
import sys
import threading
import webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREFERRED_PORT = 8765


def pick_port(preferred=PREFERRED_PORT):
    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    raise RuntimeError("8765-8784 端口都被占用，请先关闭占用端口的程序")


def main():
    os.chdir(ROOT)
    port = pick_port()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
        url = f"http://127.0.0.1:{port}/index.html"
        print(f"整站预览地址：{url}")
        print("关闭此窗口即可停止服务器。")
        if "--no-browser" not in sys.argv:
            threading.Timer(1.0, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
