#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 5 ]]; then
  echo "Kullanim:"
  echo "  $0 <id> <title> <run_cmd> <entry_file> <goal>"
  echo "Ornek:"
  echo "  $0 s15 \"Tool retries\" \"npm run s15\" \"steps/15-tool-retries.js\" \"Retry/backoff mantigini ogretir.\""
  exit 1
fi

ID="$1"
TITLE="$2"
RUN_CMD="$3"
ENTRY_FILE="$4"
GOAL="$5"

ROOT_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"
SKILL_DIR="$ROOT_DIR/.agents/skills/internet-agent-step-$ID"

mkdir -p "$SKILL_DIR/references"

cat > "$SKILL_DIR/SKILL.md" <<EOF
---
name: internet-agent-step-$ID
description: Bu skill yalnizca $ID adimini derinlemesine anlatmak icin kullanilir. Kullanici \"$ID ne yapiyor\" veya \"kod akisi nasil\" dediginde tetiklenir.
---

# Internet Agent Step $ID

## Ne zaman kullanilir
- Kullanici dogrudan $ID adimini sorarsa.
- Kullanici bu adimin kod mantigini veya demo promptlarini isterse.
- Kullanici adimla ilgili hizli hata ayiklama isterse.

## Is akis
1. references/step-guide.md dosyasini oku.
2. Cevabi su sirayla ver: Kisa cevap -> Kod kaniti -> Neden -> Hemen dene.
3. Kanitsiz iddia kurma; gerekli yerde dosya referansi ver.

## Guardrailler
- Bu skill sadece $ID kapsaminda kalir.
- Kodda olmayan davranisi varmis gibi anlatma.
- Ag bagimli iddialarda calisma anina bagli notunu dus.

## Hizli komut
- $RUN_CMD
EOF

cat > "$SKILL_DIR/references/step-guide.md" <<EOF
# $ID - $TITLE

## Step Ozeti
- Amac: $GOAL
- Komut: $RUN_CMD
- Giris dosyasi: $ENTRY_FILE

## Neyi gostermeli
- Odak: Bu adimin ana davranisini somut bir senaryoyla goster.
- Dikkat edilmesi gereken risk: Bu adim olmadan dogabilecek hata tiplerini belirt.

## Kod Akisi (adim adim)
1. CLI girisini al (steps/_cli.js kalibi).
2. Model yanitini bu stepin kurallarina gore isle.
3. Gerekliyse tool cagrilarini calistir ve modele geri besle.
4. Cikisi bu stepin hedef formatina gore ver.

## Demo Promptlari
- Bu adimi gosteren 2 kisa prompt ekle.
- Promptlari text.md ile hizali tut.

## Soru-Cevap Kalibi
- Kisa cevap: Bu stepin egitsel hedefini tek cumlede soyle.
- Kod kaniti: $ENTRY_FILE ve gerekiyorsa steps/_tools.js.
- Neden: Bu stepin bir onceki veya sonraki adimla farkini acikla.
- Hemen dene: $RUN_CMD

## Kaynaklar
- $ENTRY_FILE
- README.md (run listesi)
- text.md (ornek promptlar)
- .agents/skills/internet-agent-repo-explainer/references/step-map.md
- .agents/skills/internet-agent-repo-explainer/references/qa-canon.md
EOF

echo "Olusturuldu: $SKILL_DIR"
