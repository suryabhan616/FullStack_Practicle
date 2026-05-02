const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const url = require('url');

const PORT = 3000;

const logFile = path.join(__dirname, 'server.log');
const backupFile = path.join(__dirname, 'backup.log');
const userFile = path.join(__dirname, 'users.json');

if (!fs.existsSync(logFile)) fs.writeFileSync(logFile, '');
if (!fs.existsSync(userFile)) fs.writeFileSync(userFile, '[]');

const server = http.createServer((req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    console.log(req.method, pathname);

    
    if (req.method === 'GET' && pathname === '/updateuser') {
        const { name, age } = query;

        if (!name || !age) {
            res.writeHead(400);
            return res.end('Missing name or age');
        }

        const newUser = { name, age };

        const users = JSON.parse(fs.readFileSync(userFile));
        users.push(newUser);
        fs.writeFileSync(userFile, JSON.stringify(users, null, 2));

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'User updated', user: newUser }));
    }

    //savelog
    else if (req.method === 'GET' && pathname === '/savelog') {
        const { msg } = query;

        if (!msg) {
            res.writeHead(400);
            return res.end('Missing msg');
        }

        const logEntry = `[${new Date().toISOString()}] ${msg}\n`;
        fs.appendFileSync(logFile, logEntry);

        res.writeHead(200);
        res.end('Log saved');
    }

    //backup
    else if (req.method === 'POST' && pathname === '/backup') {
        try {
            fs.copyFileSync(logFile, backupFile);
            res.writeHead(200);
            res.end('Backup created');
        } catch (err) {
            res.writeHead(500);
            res.end('Backup failed');
        }
    }

    //clearlog
    else if (req.method === 'GET' && pathname === '/clearlog') {
        fs.writeFileSync(logFile, '');
        res.writeHead(200);
        res.end('Logs cleared');
    }

    //serverinfo
    else if (req.method === 'GET' && pathname === '/serverinfo') {
        const info = {
            hostname: os.hostname(),
            platform: os.platform(),
            uptime: os.uptime(),
            freeMemory: os.freemem(),
            totalMemory: os.totalmem(),
            cpuCount: os.cpus().length
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(info, null, 2));
    }

    
    else {
        res.writeHead(404);
        res.end('Route not found');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});