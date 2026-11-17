import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .env.local 로드
function loadEnv() {
  const envPath = path.join(__dirname, '.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let val = (match[2] || '').trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        process.env[match[1]] = val;
      }
    }
  }
}

loadEnv();

const PORT = process.env.PORT || 3002;
const SOLAR_API_KEY = process.env.SOLAR_API_KEY;
const SOLAR_MODEL = process.env.SOLAR_MODEL || 'solar-mini4-260922';
const API_KEY = process.env.EXAONE_API_KEY;
const MODEL = process.env.EXAONE_MODEL || 'k-exaone_v2.5';

// 성경 66권 전체 원문 DB 메모리 캐시 및 정밀 조회
let BIBLE_FULL_CACHE = null;
function getBibleFullDb() {
  if (!BIBLE_FULL_CACHE) {
    const dbPath = path.join(__dirname, 'data', 'bible-full.json');
    if (fs.existsSync(dbPath)) {
      BIBLE_FULL_CACHE = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } else {
      BIBLE_FULL_CACHE = { books: {}, curated: {} };
    }
  }
  return BIBLE_FULL_CACHE;
}

const BOOK_ALIASES = {
  '창': '창세기', '출': '출애굽기', '레': '레위기', '민': '민수기', '신': '신명기',
  '수': '여호수아', '삿': '사사기', '룻': '룻기', '삼상': '사무엘상', '삼하': '사무엘하',
  '왕상': '열왕기상', '왕하': '열왕기하', '대상': '역대상', '대하': '역대하',
  '스': '에스라', '느': '느헤미야', '에': '에스더', '욥': '욥기', '시': '시편', '시편편': '시편',
  '잠': '잠언', '전': '전도서', '아': '아가', '아가서': '아가', '사': '이사야',
  '렘': '예레미야', '애': '예레미야애가', '예레미야 애가': '예레미야애가', '겔': '에스겔',
  '단': '다니엘', '호': '호세아', '욜': '요엘', '암': '아모스', '옵': '오바댜',
  '욘': '요나', '미': '미가', '나': '나훔', '합': '하박국', '습': '스바냐',
  '학': '학개', '슥': '스가랴', '말': '말라기',
  '마': '마태복음', '막': '마가복음', '눅': '누가복음', '요': '요한복음', '행': '사도행전',
  '롬': '로마서', '고전': '고린도전서', '고후': '고린도후서', '갈': '갈라디아서',
  '엡': '에베소서', '빌': '빌립보서', '골': '골로새서', '살전': '데살로니가전서',
  '살후': '데살로니가후서', '딤전': '디모데전서', '딤후': '디모데후서', '딛': '디도서',
  '몬': '빌레몬서', '히': '히브리서', '약': '야고보서', '벧전': '베드로전서',
  '벧후': '베드로후서', '요일': '요한일서', '요이': '요한이서', '요한2서': '요한이서',
  '요삼': '요한삼서', '요한3서': '요한삼서', '유': '유다서', '계': '요한계시록'
};

function lookupBibleVerse(rawRef) {
  if (!rawRef || typeof rawRef !== 'string') return { found: false };
  const db = getBibleFullDb();
  let cleaned = rawRef.replace(/\[추천성구\]/g, '').replace(/[()"'“”‘’*_#]/g, '').trim();
  cleaned = cleaned.replace(/(\d+)\s*(?:장|편)\s*(\d+)\s*절?(?:\s*[-~]\s*(\d+)\s*절?)?/, '$1:$2-$3').replace(/-\s*$/, '');

  if (db.curated && db.curated[cleaned]) {
    return { found: true, ref: cleaned, text: db.curated[cleaned] };
  }

  const m = cleaned.match(/^(.+?)\s*(\d+)\s*:\s*(\d+)(?:\s*[-~]\s*(\d+))?/);
  if (!m) return { found: false };

  let bookName = m[1].trim().replace(/\s+/g, '');
  bookName = BOOK_ALIASES[bookName] || BOOK_ALIASES[m[1].trim()] || bookName;
  const chapterNum = parseInt(m[2], 10);
  const startVerse = parseInt(m[3], 10);
  const endVerse = m[4] ? Math.min(parseInt(m[4], 10), startVerse + 4) : startVerse;

  const canonicalRef = endVerse > startVerse
    ? `${bookName} ${chapterNum}:${startVerse}-${endVerse}`
    : `${bookName} ${chapterNum}:${startVerse}`;

  if (db.curated && db.curated[canonicalRef]) {
    return { found: true, ref: canonicalRef, text: db.curated[canonicalRef] };
  }

  const bookChapters = db.books && db.books[bookName];
  if (!bookChapters || !bookChapters[chapterNum - 1]) {
    return { found: false };
  }

  const chVerses = bookChapters[chapterNum - 1];
  const collected = [];
  for (let v = startVerse; v <= endVerse; v++) {
    if (chVerses[v - 1]) {
      collected.push(chVerses[v - 1].trim());
    }
  }

  if (collected.length === 0) return { found: false };
  return { found: true, ref: canonicalRef, text: collected.join(' ') };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// 🌟 성경 장/편/절 숫자 한자어 발음 교정기 (예: 10장 -> 십 장, 1절 -> 일 절)
function convertBibleNumbersToKorean(text) {
  const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

  function numToKorean(numStr) {
    const n = parseInt(numStr, 10);
    if (isNaN(n) || n <= 0) return numStr;
    if (n < 10) return digits[n];
    if (n === 10) return '십';
    if (n < 20) return '십' + digits[n % 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const ones = n % 10;
      return digits[tens] + '십' + (ones > 0 ? digits[ones] : '');
    }
    if (n < 1000) {
      const hundreds = Math.floor(n / 100);
      const rem = n % 100;
      const hStr = (hundreds === 1 ? '' : digits[hundreds]) + '백';
      if (rem === 0) return hStr;
      if (rem < 10) return hStr + digits[rem];
      if (rem === 10) return hStr + '십';
      if (rem < 20) return hStr + '십' + digits[rem % 10];
      const tens = Math.floor(rem / 10);
      const ones = rem % 10;
      return hStr + digits[tens] + '십' + (ones > 0 ? digits[ones] : '');
    }
    return numStr;
  }

  // 1. 장/편/절 앞의 숫자 변환 및 절 번호 후 은혜로운 호흡 정적(... \n) 부여
  return text.replace(/(\d+)\s*(장|편|절)(?:\.|\.\.\.)?/g, (match, p1, p2) => {
    const kor = `${numToKorean(p1)} ${p2}`;
    return (p2 === '절') ? `${kor}... \n` : `${kor}, `;
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = parsedUrl.pathname;

  // 🌟 /api/tts 엔드포인트: Microsoft Edge Neural TTS (한글 및 영어 NIV 성경 원어민 음성) 초고속 스트리밍
  if (pathname === '/api/tts') {
    const rawText = (parsedUrl.searchParams.get('text') || '').trim();
    if (!rawText) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'text 파라미터가 필요합니다.' }));
      return;
    }

    const lang = (parsedUrl.searchParams.get('lang') || 'ko').toLowerCase();
    const gender = parsedUrl.searchParams.get('gender') || 'male';

    let text = rawText;
    let voice = '';

    if (lang === 'en') {
      // 🌟 영어 성경 (NIV): 원어민 Edge Neural 음성 (여성: Jenny, 남성: Guy)
      text = rawText.replace(/[\(\)\[\]"']/g, '').trim();
      voice = gender === 'female' ? 'en-US-JennyNeural' : 'en-US-GuyNeural';
    } else {
      // 🌟 한국어 성경: 10장 -> 십 장, 21절 -> 이십일 절 한자어 발음 교정 (열장 오독 100% 방지)
      text = convertBibleNumbersToKorean(rawText);
      voice = gender === 'female' ? 'ko-KR-SunHiNeural' : 'ko-KR-InJoonNeural';
    }
    
    // 속도 매핑: 0.8x -> -14%, 0.9x -> -8%, 1.0x -> +0%, 1.1x -> +8%
    const speedParam = parseFloat(parsedUrl.searchParams.get('speed') || '0.9');
    let rateStr = '+0%';
    if (speedParam <= 0.82) rateStr = '-14%';
    else if (speedParam <= 0.92) rateStr = '-8%';
    else if (speedParam >= 1.08) rateStr = '+8%';

    // 캐시 키 생성 및 로컬 파일 캐싱
    const cacheKey = crypto.createHash('md5').update(`${voice}_${rateStr}_${text}`).digest('hex');
    const cacheDir = path.join(__dirname, '.tts_cache');
    const cacheFile = path.join(cacheDir, `${cacheKey}.mp3`);

    if (fs.existsSync(cacheFile)) {
      // 캐시 적중: 0.001초 즉시 전송
      const stat = fs.statSync(cacheFile);
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': stat.size,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-TTS-Cache': 'HIT'
      });
      fs.createReadStream(cacheFile).pipe(res);
      return;
    }

    // 신규 생성: edge-tts 실행 및 실시간 파이프 스트리밍
    if (!fs.existsSync(cacheDir)) {
      try { fs.mkdirSync(cacheDir, { recursive: true }); } catch (e) {}
    }

    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
      'X-TTS-Cache': 'MISS'
    });

    const fileStream = fs.createWriteStream(cacheFile);
    const proc = spawn('/usr/local/bin/python3', [
      '-m', 'edge_tts',
      '--voice', voice,
      '--text', text,
      `--rate=${rateStr}`,
      '--write-media', '-'
    ]);

    proc.stdout.on('data', chunk => {
      res.write(chunk);
      fileStream.write(chunk);
    });

    proc.stdout.on('end', () => {
      fileStream.end();
      res.end();
    });

    proc.stderr.on('data', d => {
      // 진행률은 파이프 처리
    });

    proc.on('close', code => {
      if (code !== 0) {
        fileStream.destroy();
        try { fs.unlinkSync(cacheFile); } catch (e) {}
      }
    });

    res.on('close', () => {
      if (!res.writableEnded && proc && !proc.killed) {
        proc.kill('SIGTERM');
      }
    });

    return;
  }

  // 1-1. /api/tts 엔드포인트 처리 (실시간 신경망 음성 합성 & 아이폰 무음모드 바이패스)
  if (pathname === '/api/tts') {
    import('./api/tts.js').then(m => {
      const mockReq = {
        query: Object.fromEntries(parsedUrl.searchParams.entries()),
        method: req.method
      };
      const mockRes = {
        status: (code) => {
          res.statusCode = code;
          return mockRes;
        },
        setHeader: (k, v) => res.setHeader(k, v),
        json: (data) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        },
        send: (data) => res.end(data),
        end: () => res.end()
      };
      m.default(mockReq, mockRes);
    }).catch(err => {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    });
    return;
  }

  // 1. /api/exaone 또는 /api/chat 엔드포인트 처리
  if (pathname === '/api/exaone' || pathname === '/api/chat') {
    if (req.method === 'GET') {
      const refParam = parsedUrl.searchParams.get('ref');
      if (refParam) {
        const result = lookupBibleVerse(refParam);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result));
        return;
      }
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'ref 파라미터가 필요합니다.' }));
      return;
    }

    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'GET(?ref=) 또는 POST 메서드만 지원합니다.' }));
      return;
    }

    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Payload Too Large' }));
        req.destroy();
      }
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const {
          prompt,
          messages,
          max_tokens = 1500,
          temperature = 0.7,
          reasoning_effort = 'low',
          stream = false
        } = payload;

        let formattedMessages = [];
        if (Array.isArray(messages) && messages.length > 0) {
          formattedMessages = messages;
        } else if (typeof prompt === 'string' && prompt.trim()) {
          formattedMessages = [{ role: 'user', content: prompt.trim() }];
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'prompt 또는 messages 파라미터가 필요합니다.' }));
          return;
        }

        const startTime = Date.now();

        // 1순위: Upstage Solar API
        if (SOLAR_API_KEY) {
          const solarPayload = JSON.stringify({
            model: SOLAR_MODEL,
            messages: formattedMessages,
            max_tokens: max_tokens,
            temperature: temperature,
            stream: Boolean(stream)
          });

          async function fetchSolarWithRetry(maxAttempts = 2) {
            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
              try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 15000);
                const res = await fetch('https://api.upstage.ai/v1/solar/chat/completions', {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${SOLAR_API_KEY}`,
                    'Content-Type': 'application/json'
                  },
                  body: solarPayload,
                  signal: controller.signal
                });
                clearTimeout(timer);
                if (res.ok) return res;
                if (attempt < maxAttempts && (res.status === 429 || res.status >= 500)) {
                  await new Promise(r => setTimeout(r, 400));
                  continue;
                }
                return res;
              } catch (err) {
                if (attempt < maxAttempts) {
                  await new Promise(r => setTimeout(r, 300));
                  continue;
                }
                throw err;
              }
            }
          }

          try {
            const solarResponse = await fetchSolarWithRetry(2);

            if (solarResponse.ok) {
              if (stream) {
                res.writeHead(200, {
                  'Content-Type': 'text/event-stream; charset=utf-8',
                  'Cache-Control': 'no-cache, no-transform',
                  'Connection': 'keep-alive'
                });

                const reader = solarResponse.body.getReader();
                let clientClosed = false;
                req.on('close', () => {
                  clientClosed = true;
                  try { reader.cancel(); } catch (e) {}
                });

                while (true) {
                  const { done, value } = await reader.read();
                  if (done || clientClosed) break;
                  res.write(value);
                }
                if (!clientClosed) res.end();
                return;
              }

              const data = await solarResponse.json();
              const firstChoice = data.choices && data.choices[0];
              const message = firstChoice ? firstChoice.message : null;

              res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({
                success: true,
                model: data.model || SOLAR_MODEL,
                content: message ? (message.content || '').trim() : '',
                usage: data.usage || null,
                raw: data
              }));
              return;
            }
          } catch (solarErr) {
            console.warn('[Solar API Error] fallback to EXAONE:', solarErr.message);
          }
        }

        // 2순위 백업: LG EXAONE API
        const requestData = JSON.stringify({
          model: MODEL,
          messages: formattedMessages,
          max_tokens: max_tokens,
          temperature: temperature,
          reasoning_effort: reasoning_effort,
          stream: Boolean(stream)
        });

        async function fetchWithRetry(url, options, maxAttempts = 3) {
          for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
              const resp = await fetch(url, options);
              if (resp.status === 429 && attempt < maxAttempts) {
                await new Promise(r => setTimeout(r, 1500));
                continue;
              }
              return resp;
            } catch (err) {
              if (attempt < maxAttempts) {
                await new Promise(r => setTimeout(r, 1500));
                continue;
              }
              throw err;
            }
          }
        }

        if (stream) {
          try {
            const exaoneResponse = await fetchWithRetry('https://api.exaone.ai/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
              },
              body: requestData
            });

            if (!exaoneResponse.ok) {
              const errText = await exaoneResponse.text();
              res.writeHead(exaoneResponse.status, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(errText);
              return;
            }

            res.writeHead(200, {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
              'Connection': 'keep-alive'
            });

            const reader = exaoneResponse.body.getReader();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              res.write(value);
            }
            res.end();
            return;
          } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: err.message }));
            return;
          }
        }

        try {
          const exaoneResponse = await fetchWithRetry('https://api.exaone.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: requestData
          });

          if (!exaoneResponse.ok) {
            const errText = await exaoneResponse.text();
            res.writeHead(exaoneResponse.status, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(errText);
            return;
          }

          const data = await exaoneResponse.json();
          const choice = data.choices && data.choices[0];
          const message = choice ? choice.message : {};

          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            success: true,
            model: data.model || MODEL,
            content: message.content ? message.content.trim() : '',
            reasoning: message.reasoning_content ? message.reasoning_content.trim() : '',
            usage: data.usage || null,
            raw: data
          }));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: '묵상 서비스 호출 실패', message: err.message }));
        }
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '잘못된 JSON 요청입니다.', message: err.message }));
      }
    });
    return;
  }

  // 2. 정적 파일 서비스
  if (pathname === '/') {
    pathname = '/index.html';
  }

  const filePath = path.join(__dirname, pathname);

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Shalom Bible Local Server running at http://localhost:${PORT}`);
});

