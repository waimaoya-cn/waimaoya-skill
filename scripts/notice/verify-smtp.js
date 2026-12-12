/**
 * SMTP 连通性验证（零依赖，纯 Node.js 内置模块）
 *
 * 用法:
 *   echo '{"host":"smtp.example.com","port":"465","account":"user@x.com","***word":"pass","encryption":"ssl"}' | node scripts/notice/verify-smtp.js
 *
 * 输出 JSON: { code: 200, message: "SMTP验证成功" }
 *         或 { code: -1, message: "具体错误" }
 */
const net = require('net');
const tls = require('tls');

let input = '';
process.stdin.on('data', d => { input += d; });
process.stdin.on('end', () => {
    main().catch(e => {
        console.log(JSON.stringify({ code: -1, message: e.message || String(e) }));
        process.exit(1);
    });
});

// ── SMTP 响应读取器（正确处理多行/分片） ──

function readSMTPResponse(socket, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
        let buffer = '';

        const onData = (data) => {
            buffer += data.toString();

            // SMTP 响应格式: NNN[- ]text\r\n
            const lines = buffer.split('\r\n');
            // 找终止行（第4字符为空格）
            for (const line of lines) {
                if (line.length >= 4 && line[3] === ' ') {
                    const code = parseInt(line.slice(0, 3));
                    if (!isNaN(code)) {
                        clearTimeout(timer);
                        socket.removeListener('data', onData);
                        resolve({ code, text: line.slice(4), full: buffer.trim() });
                        return;
                    }
                }
            }
            // 非 SMTP 响应检测
            if (buffer.length > 10 && !/^\d{3}[- ]/.test(buffer)) {
                clearTimeout(timer);
                socket.removeListener('data', onData);
                reject(new Error('收到非SMTP响应: ' + buffer.slice(0, 200).trim()));
            }
        };

        const timer = setTimeout(() => {
            socket.removeListener('data', onData);
            reject(new Error('SMTP响应超时(' + (timeoutMs / 1000) + 's)' + (buffer ? '，已收到: ' + buffer.slice(0, 200) : '')));
        }, timeoutMs);

        // 先检查是否已有缓冲数据
        const pending = socket.read();
        if (pending) onData(pending);
        socket.on('data', onData);
    });
}

function sendCmd(socket, cmd, timeoutMs = 10000) {
    socket.write(cmd + '\r\n');
    return readSMTPResponse(socket, timeoutMs);
}

// ── 连接与认证 ──

function connectSSL(host, port, account, password) {
    return new Promise((resolve, reject) => {
        const socket = tls.connect({ host, port }, () => {
            doSMTPAuth(socket, account, password).then(resolve).catch(reject);
        });
        socket.on('error', reject);
        socket.setTimeout(15000, () => {
            socket.destroy();
            reject(new Error('SSL连接超时(15s)，请检查 host/port'));
        });
    });
}

function connectPlain(host, port, account, password, useSTARTTLS) {
    return new Promise((resolve, reject) => {
        let connected = false;
        const socket = net.connect({ host, port }, () => {
            connected = true;
            if (useSTARTTLS) {
                doPlainAuthWithSTARTTLS(socket, host, port, account, password).then(resolve).catch(reject);
            } else {
                doSMTPAuth(socket, account, password).then(resolve).catch(reject);
            }
        });
        socket.on('error', (e) => {
            if (!connected) {
                reject(new Error(`连接失败 ${host}:${port} - ${e.message}`));
            } else {
                reject(e);
            }
        });
        socket.setTimeout(15000, () => {
            if (!connected) {
                socket.destroy();
                reject(new Error(`TCP连接超时(15s): ${host}:${port}`));
            }
        });
    });
}

async function doPlainAuthWithSTARTTLS(socket, host, port, account, password) {
    // 读欢迎消息
    await readSMTPResponse(socket);

    const ehloResp = await sendCmd(socket, 'EHLO verify.local');
    if (ehloResp.code !== 250) throw new Error('EHLO失败(' + ehloResp.code + '): ' + ehloResp.text);

    const starttlsResp = await sendCmd(socket, 'STARTTLS');
    if (starttlsResp.code !== 220) throw new Error('STARTTLS失败(' + starttlsResp.code + '): ' + starttlsResp.text);

    // 升级为 TLS
    return new Promise((resolve, reject) => {
        // 关键：升级前清理原 socket，否则干扰 TLS 握手和后续数据读取
        socket.pause();
        socket.removeAllListeners();
        socket.setTimeout(0);
        const tlsSocket = tls.connect({
            socket
        }, () => {
            // 某些服务器（如阿里云 DirectMail）TLS 后不发新 220 问候
            doSMTPAuth(tlsSocket, account, password, true).then(resolve).catch(reject);
        });
        tlsSocket.on('error', reject);
    });
}

async function doSMTPAuth(socket, account, password, skipGreeting = false) {
    // 读欢迎消息（TLS 升级后的 socket 某些服务器不发新问候，可跳过）
    if (!skipGreeting) {
        await readSMTPResponse(socket);
    }

    // EHLO
    let ehloResp = await sendCmd(socket, 'EHLO verify.local');
    if (ehloResp.code !== 250) {
        // 尝试 HELO
        const heloResp = await sendCmd(socket, 'HELO verify.local');
        if (heloResp.code !== 250) {
            socket.end('QUIT\r\n');
            throw new Error('SMTP握手失败: ' + ehloResp.text);
        }
    }

    // AUTH LOGIN
    const authResp = await sendCmd(socket, 'AUTH LOGIN');
    if (authResp.code !== 334) {
        // 尝试 AUTH PLAIN
        const plainAuth = Buffer.from('\0' + account + '\0' + password).toString('base64');
        const plainResp = await sendCmd(socket, 'AUTH PLAIN ' + plainAuth);
        if (plainResp.code !== 235) {
            socket.end('QUIT\r\n');
            throw new Error('认证失败，服务器不支持 AUTH LOGIN/PLAIN');
        }
        socket.end('QUIT\r\n');
        return;
    }

    // 发送账号 (Base64)
    const userResp = await sendCmd(socket, Buffer.from(account).toString('base64'));
    if (userResp.code !== 334) {
        socket.end('QUIT\r\n');
        throw new Error('账号验证失败(' + userResp.code + '): ' + userResp.text);
    }

    // 发送密码 (Base64)
    const passResp = await sendCmd(socket, Buffer.from(password).toString('base64'));
    if (passResp.code !== 235) {
        socket.end('QUIT\r\n');
        throw new Error('密码验证失败(' + passResp.code + '): ' + passResp.text);
    }

    // 成功，断开
    socket.end('QUIT\r\n');
}

async function main() {
    let cfg;
    try { cfg = JSON.parse(input); } catch (e) {
        console.log(JSON.stringify({ code: -1, message: 'JSON解析失败: ' + e.message }));
        process.exit(1);
    }

    const { host, port, account, password, encryption } = cfg;
    if (!host || !port || !account || !password) {
        console.log(JSON.stringify({ code: -1, message: '缺少必填字段: host, port, account, password 均必填' }));
        process.exit(1);
    }

    const enc = (encryption || '').toLowerCase();
    // Keep process alive (ref the timer to prevent premature exit)
    const keepAlive = setInterval(() => {}, 30000);

    try {
        if (enc === 'ssl') {
            await connectSSL(host, parseInt(port), account, password);
        } else {
            await connectPlain(host, parseInt(port), account, password, enc === 'tls' || enc === 'starttls');
        }
        clearInterval(keepAlive);
        console.log(JSON.stringify({ code: 200, message: 'SMTP连接验证成功', detail: { host, port, account, encryption: enc || '无' } }));
    } catch (e) {
        clearInterval(keepAlive);
        console.log(JSON.stringify({ code: -1, message: e.message || String(e) }));
        process.exit(1);
    }
}
