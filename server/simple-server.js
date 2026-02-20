const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    // Handle root request
    let filePath = path.join(__dirname, req.url === '/' ? 'cat-game-website.html' : req.url);
    
    // Get file extension
    const extname = path.extname(filePath);
    let contentType = 'text/html';
    
    // Set content type based on file extension
    switch(extname) {
        case '.js':
            contentType = 'text/javascript';
            break;
        case '.css':
            contentType = 'text/css';
            break;
        case '.json':
            contentType = 'application/json';
            break;
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
            contentType = 'image/jpg';
            break;
    }
    
    // Read the file
    fs.readFile(filePath, (err, content) => {
        if(err) {
            if(err.code == 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 Not Found</h1><p>The file ' + filePath + ' was not found.</p><p><a href="/">Go to Home</a></p>');
            } else {
                res.writeHead(500);
                res.end('Server Error: ' + err.code);
            }
        } else {
            // Success
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf8');
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('🌐 Cat Games Hub Server Running!');
    console.log('📍 Open your browser and go to: http://localhost:' + PORT);
    console.log('🎮 Games available:');
    console.log('   - Cat Games Hub: http://localhost:' + PORT);
    console.log('   - 3D Cat House: http://localhost:' + PORT + '/cat-game.html');
    console.log('   - Endless Cat Jumper: http://localhost:' + PORT + '/endless cat jumper');
    console.log('   - Simple Cat Jumper: http://localhost:' + PORT + '/my-cat-jumper.html');
});
