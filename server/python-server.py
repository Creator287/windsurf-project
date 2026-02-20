#!/usr/bin/env python3
import http.server
import socketserver
import webbrowser
import os
import threading
import time

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

def open_browser():
    """Open browser after a short delay"""
    time.sleep(1)
    webbrowser.open(f'http://localhost:{PORT}/cat-game-website.html')

def start_server():
    """Start the HTTP server"""
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"🌐 Cat Games Hub Server Running!")
        print(f"📍 Open your browser and go to: http://localhost:{PORT}")
        print(f"🎮 Games available:")
        print(f"   - Cat Games Hub: http://localhost:{PORT}/cat-game-website.html")
        print(f"   - 3D Cat House: http://localhost:{PORT}/cat-game.html")
        print(f"   - Endless Cat Jumper: http://localhost:{PORT}/endless cat jumper")
        print(f"   - Simple Cat Jumper: http://localhost:{PORT}/my-cat-jumper.html")
        print(f"📁 Serving directory: {DIRECTORY}")
        print("🛑 Press Ctrl+C to stop the server")
        
        # Start browser in a separate thread
        browser_thread = threading.Thread(target=open_browser)
        browser_thread.daemon = True
        browser_thread.start()
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped by user")
            httpd.server_close()

if __name__ == "__main__":
    start_server()
