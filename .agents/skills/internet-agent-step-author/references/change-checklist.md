# Degisiklik Kontrol Listesi

## Her step guncellemesinde
- `steps/` altindaki hedef step dosyasini guncelle
- Paylasilan yardimci importlarini kontrol et (`_gemini.js`, `_cli.js`, `_tools.js`)
- Davranis yorumlarini gercek kod mantigi ile hizali tut
- Script'in CLI'dan hala calistigini dogrula

## Yeni step eklerken
- `steps/XX-name.js` dosyasini olustur
- Security serisi icin `steps/secXX-name.js` adlandirma standardini kullan
- `package.json` icine script ekle
- `README.md` calistirma sirasina ekle
- `steps/05-learning-mode.js` icine adim kaydi ekle
- Step kullaniciya donukse `text.md` icine ornek prompt ekle

## Guvenlige duyarli degisikliklerde
- Su kontrolleri koru veya ekle:
  - iterasyon limiti
  - tool allowlist
  - output truncation
  - tool argumanlari icin guvenli parse
  - dis cagrilar icin timeout yonetimi

## Dogrulama
Calistir:
- `node --check steps/*.js final/agent.js`
- `npm run learn`
- Guncellenen step komutu (`npm run sX`)
