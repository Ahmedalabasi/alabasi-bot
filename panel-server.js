// ALABASI CONNECT: independent WhatsApp sessions for multiple consenting users.
// Each phone number gets its own Baileys auth directory and socket.
const http = require('http');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const NodeCache = require('node-cache');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  DisconnectReason
} = require('@whiskeysockets/baileys');

const PAGE = path.join(__dirname, 'public', 'index.html');
const SESSIONS_DIR = path.join(__dirname, 'sessions');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const activeSessions = new Map();
const pendingPhones = new Set();
const phoneLastRequest = new Map();
const ipLastRequest = new Map();
const RATE_LIMIT_MS = 15000;
const MAX_ACTIVE_SESSIONS = Number(process.env.MAX_LINKED_SESSIONS || 30);
fs.mkdirSync(SESSIONS_DIR, { recursive: true });

function send(res, status, data, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 4096) { reject(new Error('حجم الطلب كبير')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('بيانات الطلب غير صحيحة')); }
    });
    req.on('error', reject);
  });
}
function phoneSessionPath(phone) { return path.join(SESSIONS_DIR, phone); }
function attachSessionEvents(sock, phone, saveCreds) {
  const processMessages = async update => {
    try {
      const message = update.messages?.[0];
      if (!message?.message) return;
      message.message = Object.keys(message.message)[0] === 'ephemeralMessage'
        ? message.message.ephemeralMessage.message : message.message;
      const { handleMessages, handleStatusUpdate } = require('./main');
      if (message.key?.remoteJid === 'status@broadcast') await handleStatusUpdate(sock, update);
      else await handleMessages(sock, update, true);
    } catch (error) {
      console.error(`[ALABASI SESSION ${phone}] message error:`, error?.message || error);
    }
  };
  sock.ev.on('messages.upsert', processMessages);
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('group-participants.update', async update => {
    try { await require('./main').handleGroupParticipantUpdate(sock, update); }
    catch (error) { console.error(`[ALABASI SESSION ${phone}] group update:`, error?.message || error); }
  });
  sock.ev.on('status.update', async status => {
    try { await require('./main').handleStatusUpdate(sock, status); } catch {}
  });
  sock.ev.on('messages.reaction', async status => {
    try { await require('./main').handleStatusUpdate(sock, status); } catch {}
  });
  sock.ev.on('connection.update', update => {
    if (update.connection === 'open') {
      const session = activeSessions.get(phone);
      if (session) session.status = 'connected';
      console.log(`[ALABASI PANEL] linked session connected: ${phone}`);
      // أرسل إشعار نجاح الربط إلى نفس الرقم الذي أكمل ربط هذه الجلسة.
      const channelLink = 'https://whatsapp.com/channel/0029VbDpE676hENheD1pTu2g';
      const connectedAt = new Date().toLocaleString();
      sock.sendMessage(`${phone}@s.whatsapp.net`, {
        text: `*┆⚝بـ|ـوت↯العَبـ|ـاسـي⚝┆* متصل بنجاح! ✅\n\n⏰ الوقت: ${connectedAt}\n✅ الحالة: جاهز للعمل!\n\n*🔗 يرجى الانضمام إلى القناة الرسمية:*\n${channelLink}`
      }).catch(error => console.error(`[ALABASI PANEL] welcome message failed for ${phone}:`, error?.message || error));
    }
    if (update.connection === 'close') {
      const code = update.lastDisconnect?.error?.output?.statusCode;
      const session = activeSessions.get(phone);
      if (code === DisconnectReason.loggedOut || code === 401) {
        activeSessions.delete(phone);
        fs.rmSync(phoneSessionPath(phone), { recursive: true, force: true });
        console.log(`[ALABASI PANEL] session logged out and removed: ${phone}`);
        return;
      }
      if (session && !session.restarting) {
        session.restarting = true;
        activeSessions.delete(phone);
        setTimeout(() => startUserSession(phone, false).catch(err => {
          console.error(`[ALABASI PANEL] reconnect failed ${phone}:`, err?.message || err);
        }), 2500);
      }
    }
  });
}

async function startUserSession(phone, createIfMissing = true) {
  const current = activeSessions.get(phone);
  if (current?.sock) return current;
  const authDir = phoneSessionPath(phone);
  if (!createIfMissing && !fs.existsSync(authDir)) return null;
  fs.mkdirSync(authDir, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }).child({ level: 'fatal' }))
    },
    markOnlineOnConnect: true,
    syncFullHistory: false,
    msgRetryCounterCache: new NodeCache(),
    defaultQueryTimeoutMs: 60000
  });
  const session = { sock, status: state.creds.registered ? 'connecting' : 'waiting_for_pair', restarting: false };
  activeSessions.set(phone, session);
  attachSessionEvents(sock, phone, saveCreds);
  return session;
}

// Resume all previously linked user accounts after a process restart.
async function resumeSavedSessions() {
  for (const entry of fs.readdirSync(SESSIONS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^\d{8,15}$/.test(entry.name)) continue;
    try { await startUserSession(entry.name, false); }
    catch (error) { console.error(`[ALABASI PANEL] could not resume ${entry.name}:`, error?.message || error); }
  }
}
resumeSavedSessions().catch(error => console.error('[ALABASI PANEL] resume error:', error));

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    try { return send(res, 200, fs.readFileSync(PAGE, 'utf8'), 'text/html; charset=utf-8'); }
    catch { return send(res, 500, { error: 'ملف اللوحة غير موجود' }); }
  }
  if (req.method === 'GET' && pathname === '/api/status') {
    return send(res, 200, {
      online: true,
      registered: activeSessions.size > 0,
      activeSessions: activeSessions.size,
      maxSessions: MAX_ACTIVE_SESSIONS
    });
  }
  if (req.method === 'POST' && pathname === '/api/pair') {
    let data;
    try { data = await readJson(req); } catch (error) { return send(res, 400, { error: error.message }); }
    const phone = String(data.phone || '').replace(/\D/g, '');
    if (!/^\d{8,15}$/.test(phone)) return send(res, 400, { error: 'رقم الهاتف غير صحيح. أدخل الرقم مع مفتاح الدولة.' });
    try {
      const PhoneNumber = require('awesome-phonenumber');
      if (!PhoneNumber('+' + phone).isValid()) return send(res, 400, { error: 'رقم الهاتف غير صالح؛ تأكد من مفتاح الدولة.' });
    } catch { return send(res, 400, { error: 'تعذر التحقق من رقم الهاتف.' }); }

    const now = Date.now();
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    if (pendingPhones.has(phone)) return send(res, 429, { error: 'يجري إنشاء رمز لهذا الرقم الآن؛ انتظر قليلًا.' });
    if (now - (phoneLastRequest.get(phone) || 0) < RATE_LIMIT_MS) return send(res, 429, { error: 'انتظر 15 ثانية قبل طلب رمز جديد لهذا الرقم.' });
    if (now - (ipLastRequest.get(ip) || 0) < 3000) return send(res, 429, { error: 'انتظر قليلًا قبل إرسال طلب آخر.' });

    const existing = activeSessions.get(phone);
    if (existing?.sock?.authState?.creds?.registered) {
      return send(res, 409, { error: 'هذا الرقم مرتبط بالفعل. استخدم الجلسة الحالية أو سجّل خروج الجهاز من واتساب أولًا.' });
    }
    if (!existing && activeSessions.size >= MAX_ACTIVE_SESSIONS) {
      return send(res, 429, { error: `وصلت المنصة إلى الحد الحالي للجلسات (${MAX_ACTIVE_SESSIONS}).` });
    }

    pendingPhones.add(phone);
    phoneLastRequest.set(phone, now);
    ipLastRequest.set(ip, now);
    try {
      const session = await startUserSession(phone, true);
      if (session.sock.authState?.creds?.registered) {
        return send(res, 409, { error: 'هذا الرقم مرتبط بالفعل.' });
      }
      // Allow the Baileys socket to initialize before asking WhatsApp for a code.
      await new Promise(resolve => setTimeout(resolve, 1200));
      const code = await session.sock.requestPairingCode(phone);
      if (!code) throw new Error('لم يرجع واتساب رمز ربط');
      const formatted = String(code).match(/.{1,4}/g)?.join('-') || String(code);
      return send(res, 200, {
        code: formatted,
        message: 'تم إنشاء رمز الربط لهذا الرقم. أدخله في واتساب ← الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف. بعد إتمام الربط ستعمل جلستك بشكل مستقل.'
      });
    } catch (error) {
      console.error(`[ALABASI PANEL] Pairing request failed for ${phone}:`, error?.message || error);
      const session = activeSessions.get(phone);
      if (session && !session.sock.authState?.creds?.registered) {
        try { session.sock.end(undefined); } catch {}
        activeSessions.delete(phone);
        fs.rmSync(phoneSessionPath(phone), { recursive: true, force: true });
      }
      return send(res, 502, { error: 'تعذر إنشاء رمز الربط. تأكد من صحة الرقم واتصال واتساب ثم حاول مجددًا.' });
    } finally {
      pendingPhones.delete(phone);
    }
  }
  return send(res, 404, { error: 'المسار غير موجود' });
});
server.listen(PORT, HOST, () => console.log(`🌐 ALABASI CONNECT multi-session panel listening on ${HOST}:${PORT}`));
module.exports = server;
