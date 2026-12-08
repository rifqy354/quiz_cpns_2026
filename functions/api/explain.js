/**
 * Cloudflare Pages Function — Endpoint: /api/explain
 * Mengambil GEMINI_API_KEY dari Cloudflare Environment Variables secara aman
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY belum diatur di Environment Variables Cloudflare Pages.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();
    const { question, options, userAnswer, correctAnswer, category, topic, followUp } = body;

    const optsText = (options || [])
      .map(o => `${o.key}. ${o.text}${o.score ? ` [Skor TKP: ${o.score}]` : ''}`)
      .join('\n');

    const prompt = `Anda adalah Tutor Ahli SKD CPNS & Sekolah Kedinasan Indonesia sesuai kisi-kisi Kepmenpan-RB No. 321 Tahun 2024.
Jelaskan soal berikut secara sistematis, lugas, dan mudah dipahami dalam Bahasa Indonesia:

Subtes: ${category} | Topik: ${topic}
Soal:
${question}

Pilihan Jawaban:
${optsText}

Jawaban Peserta: ${userAnswer}
Kunci/Jawaban Terbaik: ${correctAnswer}
${followUp ? `\nPertanyaan Lanjutan Peserta: "${followUp}"\nJawab pertanyaan spesifik tersebut dengan lugas.` : ''}

Format penjelasan:
1. **Inti Konsep & Kisi-Kisi:** Prinsip/rumus utama yang diuji.
2. **Langkah Penyelesaian & Trik Cepat:** Alasan kunci jawaban benar serta trik cepat mengerjakannya.
3. **Analisis Pengecoh:** Mengapa opsi lain salah atau nilainya lebih rendah.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 900
          }
        })
      }
    );

    if (!geminiRes.ok) {
      const errDetail = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: `Gemini API Error (${geminiRes.status}): ${errDetail}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const data = await geminiRes.json();
    const explanation = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Maaf, AI tidak menghasilkan penjelasan.';

    return new Response(JSON.stringify({ explanation }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || 'Terjadi kesalahan internal pada server.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
