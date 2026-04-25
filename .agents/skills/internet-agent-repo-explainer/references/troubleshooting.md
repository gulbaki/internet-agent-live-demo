# Sorun Giderme

## GEMINI_API_KEY eksik
Belirti:
- `Error: GEMINI_API_KEY environment variable is missing or empty`

Cozum:
1. `cp .env.example .env`
2. `.env` icine `GEMINI_API_KEY` degerini yaz
3. `npm run s2` (veya ilgili step) komutunu tekrar dene

## Step basliyor ama final cevap gelmiyor
Olasi neden:
- Tool execution akisi eksik veya ek iterasyon bekliyor.

Kontroller:
1. Terminalde tool call loglarini dogrula
2. Function output'larin modele geri verildigini dogrula
3. Erken durdurma icin iterasyon limitini (`MAX_ITERS`) kontrol et

## Ping komutu platform uyumsuzlugu
Not:
- Mevcut ping flag'leri macOS/Linux icin.
- Windows'ta ping flag'leri farklidir.
