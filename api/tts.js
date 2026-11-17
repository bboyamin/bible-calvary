import { EdgeTTS } from 'node-edge-tts';
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';

export default async function handler(req, res) {
  // CORS & GET 허용
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { text = '', lang = 'ko', gender = 'male', speed = '1.0' } = req.query || {};

  // 1. 발음 교정 및 '마침표' 음성 발음 원천 차단
  let cleanText = String(text)
    .replace(/[\(\)\[\]"'"“”‘’]/g, '')
    .replace(/[:：]/g, ' ')
    .replace(/\.{2,}/g, ' ') // ... 제거
    .replace(/([0-9]+)\s*(장|편|절)\s*\./g, '$1$2 ') // 1장. -> 1장
    .replace(/[.!?；;]/g, ', ') // 마침표를 쉼표(,)로 변환하여 '마침표' 소리 읽기 차단 및 자연스러운 호흡 쉼 부여
    .replace(/\s*,\s*/g, ', ')
    .replace(/,\s*,/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    return res.status(400).json({ error: 'Text is required' });
  }

  // 2. 성별 및 언어별 고품질 목소리 배정
  let voice = 'ko-KR-InJoonNeural'; // 기본: 남성 목사님 낭독
  if (lang === 'en') {
    voice = (gender === 'female') ? 'en-US-JennyNeural' : 'en-US-GuyNeural';
  } else {
    voice = (gender === 'female') ? 'ko-KR-SunHiNeural' : 'ko-KR-InJoonNeural';
  }

  // 3. 낭독 속도 계산
  const numSpeed = parseFloat(speed) || 1.0;
  let rateStr = '+0%';
  if (numSpeed > 1.0) {
    rateStr = `+${Math.round((numSpeed - 1.0) * 100)}%`;
  } else if (numSpeed < 1.0) {
    rateStr = `-${Math.round((1.0 - numSpeed) * 100)}%`;
  }

  const tempFilePath = path.join(os.tmpdir(), `tts_${crypto.randomUUID()}.mp3`);

  try {
    const tts = new EdgeTTS({
      voice,
      lang: (lang === 'en') ? 'en-US' : 'ko-KR',
      outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
      rate: rateStr
    });

    await tts.ttsPromise(cleanText, tempFilePath);

    if (!fs.existsSync(tempFilePath)) {
      throw new Error('TTS audio generation failed');
    }

    const audioBuffer = fs.readFileSync(tempFilePath);
    try {
      fs.unlinkSync(tempFilePath);
    } catch (e) {}

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    console.error('Edge TTS error:', err);
    try {
      if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
    } catch (e) {}
    return res.status(500).json({ error: 'TTS audio synthesis failed', details: err.message });
  }
}
