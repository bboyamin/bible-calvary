import fs from 'fs';
import path from 'path';

/**
 * LG AI연구원 K-EXAONE 2.5 & Upstage Solar API 프록시 및 성경 66권(31,103절) 원문 정밀 조회 엔드포인트
 * /api/exaone
 */

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb'
    }
  }
};

let BIBLE_FULL_CACHE = null;
function getBibleFullDb() {
  if (!BIBLE_FULL_CACHE) {
    const candidates = [
      path.join(process.cwd(), 'api', 'bible-full.json'),
      path.join(process.cwd(), 'data', 'bible-full.json'),
      path.join(process.cwd(), 'bible-full.json')
    ];
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        BIBLE_FULL_CACHE = JSON.parse(fs.readFileSync(p, 'utf8'));
        break;
      }
    }
    if (!BIBLE_FULL_CACHE) {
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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method === 'GET') {
    const refParam = req.query && req.query.ref;
    if (refParam) {
      return res.status(200).json(lookupBibleVerse(String(refParam)));
    }
    return res.status(400).json({ error: 'ref 파라미터가 필요합니다.' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. GET(?ref=) 또는 POST만 지원합니다.' });
  }

  const solarApiKey = process.env.SOLAR_API_KEY;
  const solarModel = process.env.SOLAR_MODEL || 'solar-mini4-260922';
  const exaoneApiKey = process.env.EXAONE_API_KEY;
  const exaoneModel = process.env.EXAONE_MODEL || 'k-exaone_v2.5';

  if (!solarApiKey && !exaoneApiKey) {
    return res.status(500).json({ error: 'AI API Key 환경변수가 설정되지 않았습니다.' });
  }

  try {
    const {
      prompt,
      messages,
      max_tokens = 1500,
      temperature = 0.7,
      reasoning_effort = 'low',
      stream = false
    } = req.body || {};

    let formattedMessages = [];
    if (Array.isArray(messages) && messages.length > 0) {
      formattedMessages = messages;
    } else if (typeof prompt === 'string' && prompt.trim()) {
      formattedMessages = [{ role: 'user', content: prompt.trim() }];
    } else {
      return res.status(400).json({ error: 'prompt 또는 messages 파라미터가 필요합니다.' });
    }

    // 1순위: Upstage Solar API
    if (solarApiKey) {
      const solarPayload = JSON.stringify({
        model: solarModel,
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
                'Authorization': `Bearer ${solarApiKey}`,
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

          return res.status(200).json({
            success: true,
            model: data.model || solarModel,
            content: message ? (message.content || '').trim() : '',
            usage: data.usage || null,
            raw: data
          });
        }
      } catch (solarErr) {
        console.warn('[Solar API Error] fallback to EXAONE:', solarErr);
      }
    }

    // 2순위 백업: LG EXAONE API
    if (!exaoneApiKey) {
      return res.status(502).json({ error: 'AI 서비스 호출에 실패했습니다.' });
    }

    const requestPayload = {
      model: exaoneModel,
      messages: formattedMessages,
      max_tokens: max_tokens,
      temperature: temperature,
      reasoning_effort: reasoning_effort,
      stream: Boolean(stream)
    };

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
      const exaoneResponse = await fetchWithRetry('https://api.exaone.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${exaoneApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestPayload)
      });

      if (!exaoneResponse.ok) {
        const errorText = await exaoneResponse.text();
        return res.status(exaoneResponse.status).json({
          error: `EXAONE API 오류 (${exaoneResponse.status})`,
          details: errorText
        });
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
      return res.end();
    }

    const exaoneResponse = await fetchWithRetry('https://api.exaone.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${exaoneApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload)
    });

    if (!exaoneResponse.ok) {
      const errorText = await exaoneResponse.text();
      return res.status(exaoneResponse.status).json({
        error: `EXAONE API 오류 (${exaoneResponse.status})`,
        details: errorText
      });
    }

    const data = await exaoneResponse.json();
    const firstChoice = data.choices && data.choices[0];
    const message = firstChoice ? firstChoice.message : null;

    return res.status(200).json({
      success: true,
      model: data.model || exaoneModel,
      content: message ? (message.content || '').trim() : '',
      reasoning: message ? (message.reasoning_content || '').trim() : '',
      usage: data.usage || null,
      raw: data
    });
  } catch (error) {
    console.error('EXAONE API Handler Error:', error);
    return res.status(500).json({
      error: 'EXAONE API 호출 중 서버 오류가 발생했습니다.',
      message: error.message
    });
  }
}

