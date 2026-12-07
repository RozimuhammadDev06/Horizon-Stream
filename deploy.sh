#!/bin/bash
# PythonAnywhere'dagi saytni GitHub'dagi oxirgi versiyaga yangilaydi.
# Ishlatish (PythonAnywhere Bash konsolida):  bash ~/horizon-stream/deploy.sh
set -e

cd "$(dirname "$0")"
source ~/venv/bin/activate

echo "==> GitHub'dan yangi kod olinmoqda..."
git pull

echo "==> Kutubxonalar o'rnatilmoqda..."
pip install -q -r requirements.txt

echo "==> Baza yangilanmoqda (migrate)..."
python manage.py migrate --noinput

echo "==> Static fayllar yig'ilmoqda..."
python manage.py collectstatic --noinput

# WSGI faylini "touch" qilish saytni qayta yuklaydi (Web -> Reload bilan bir xil)
for f in /var/www/*_wsgi.py; do
    [ -f "$f" ] && touch "$f"
done

echo "==> Tayyor! Sayt yangilandi."
