const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Maintenance — CAT SKD CPNS</title>
  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: Inter, system-ui, sans-serif;
      color: #f8fafc;
      background:
        radial-gradient(ellipse at top, #172e59 0%, transparent 60%),
        #080f20;
    }

    .container {
      width: 100%;
      max-width: 520px;
      text-align: center;
    }

    .brand {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 34px;
      text-align: left;
    }

    .logo {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 15px;
      background: #2563eb;
      font-size: 21px;
      font-weight: 900;
    }

    .brand-name {
      font-size: 16px;
      font-weight: 800;
    }

    .brand-sub {
      margin-top: 4px;
      font-size: 12px;
      color: #94a3b8;
    }

    .card {
      padding: 42px 30px;
      border: 1px solid #293a57;
      border-radius: 24px;
      background: rgba(20, 34, 59, .85);
      box-shadow: 0 25px 70px rgba(0,0,0,.3);
    }

    .icon {
      width: 84px;
      height: 84px;
      margin: 0 auto 25px;
      display: grid;
      place-items: center;
      border-radius: 24px;
      color: #60a5fa;
      background: #1e3a5f;
    }

    .icon svg {
      width: 42px;
      height: 42px;
    }

    .status {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 8px 14px;
      border: 1px solid #854d0e;
      border-radius: 30px;
      color: #fcd34d;
      background: #422006;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #fbbf24;
      animation: pulse 1.5s infinite;
    }

    h1 {
      margin: 25px 0 14px;
      font-size: clamp(25px, 6vw, 34px);
      line-height: 1.25;
      font-weight: 850;
    }

    .description {
      color: #bac8dc;
      font-size: 14px;
      line-height: 1.85;
    }

    .notice {
      margin-top: 28px;
      padding: 16px;
      border-radius: 12px;
      background: #172b49;
      color: #bfdbfe;
      font-size: 13px;
      line-height: 1.7;
    }

    .footer {
      margin-top: 32px;
      color: #64748b;
      font-size: 11px;
    }

    @keyframes pulse {
      50% { opacity: .35; }
    }

    @media(max-width:480px) {
      .card { padding: 35px 22px; }
    }
  </style>
</head>
<body>
  <main class="container">
    <div class="brand">
      <div class="logo">CAT</div>
      <div>
        <div class="brand-name">CAT SKD CPNS & Kedinasan</div>
        <div class="brand-sub">Platform Simulasi SKD 2026</div>
      </div>
    </div>

    <section class="card">
      <div class="icon">
        <svg viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.7"
          stroke-linecap="round" stroke-linejoin="round">
          <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7z"/>
        </svg>
      </div>

      <div class="status">
        <span class="dot"></span>
        SYSTEM MAINTENANCE
      </div>

      <h1>Website Sedang Dalam Pemeliharaan</h1>

      <p class="description">
        Kami sedang melakukan pembaruan dan pengecekan sistem
        untuk meningkatkan stabilitas serta kualitas layanan
        CAT SKD CPNS & Kedinasan.
        <br><br>
        Untuk sementara, seluruh fitur simulasi, bank soal,
        pembahasan, dan AI Tutor belum dapat diakses.
      </p>

      <div class="notice">
        Silakan kembali beberapa saat lagi.
        Terima kasih atas kesabaran dan pengertian Anda.
      </div>
    </section>

    <div class="footer">
      CAT SKD CPNS & Kedinasan · 2026
    </div>
  </main>
</body>
</html>`;

export async function onRequest({ request }) {
  const headers = {
    "Content-Type": "text/html; charset=UTF-8",
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "X-Robots-Tag": "noindex, nofollow"
  };

  return new Response(
    request.method === "HEAD" ? null : MAINTENANCE_HTML,
    {
      status: 503,
      headers
    }
  );
}
