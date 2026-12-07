# Horizon Stream — onlayn kinoteatr

Frontend (HTML/CSS/JS) va Django backend asosi.
Frontend hozircha `static/js/data.js` dagi vaqtinchalik ma'lumotlar bilan ishlaydi.

## Loyiha tuzilishi

```
Horizon Stream/
├── manage.py
├── requirements.txt        ← Django, python-dotenv, Pillow
├── .env.example            ← sozlamalar namunasi (.env GitHub'ga YUKLANMAYDI)
├── .gitignore
│
├── config/                 ← Django loyiha sozlamalari
│   ├── settings.py
│   ├── urls.py             ← asosiy URL'lar (admin, api/..., sahifalar)
│   ├── admin_utils.py      ← modellarni admin'ga avtomatik qo'shuvchi yordamchi
│   └── wsgi.py
│
├── users/                  ← foydalanuvchilar, profil          → /api/users/
├── movies/                 ← film, serial, janr, mavsum, qism  → /api/movies/
├── reviews/                ← izohlar, baholar                  → /api/reviews/
├── favorites/              ← sevimlilar, ko'rish tarixi        → /api/favorites/
│
├── templates/              ← HTML sahifalar
│   ├── index.html  catalog.html  movie.html
│   └── favorites.html  login.html  register.html
│
├── static/                 ← CSS va JS
│   ├── css/style.css
│   └── js/data.js (vaqtinchalik)  app.js
│
└── media/                  ← yuklangan posterlar/rasmlar (GitHub'ga yuklanmaydi)
```

### Har bir app'da nima bor, nimani siz yozasiz

| Fayl | Holati |
|------|--------|
| `models.py` | **Siz yozasiz** |
| `views.py` | **Siz yozasiz** |
| `urls.py` | Tayyor, bo'sh `urlpatterns = []`. Yo'llarni **siz qo'shasiz** |
| `admin.py` | **Tayyor.** Har bir modelingiz admin panelga avtomatik qo'shiladi |
| `apps.py` | Tayyor (admin'da o'zbekcha nom) |

**Admin haqida:** `models.py` ga model yozib `migrate` qilsangiz, u admin panelda o'zi paydo bo'ladi.
Ustunlar, qidiruv, filtrlar, ManyToMany tanlagich va slug'ni avtomatik to'ldirish maydon turlariga qarab sozlanadi.
Biror modelga o'zingizcha sozlama kerak bo'lsa, o'sha app'ning `admin.py` faylida `auto_register(...)` qatoridan **oldin**
`@admin.register(Model)` bilan yozing. Avtomatik tizim bunday modelga tegmaydi.

> ⚠️ **Muhim, User modeli haqida.** Agar o'zingizning User modelingiz bo'lsa (`users/models.py` da `class User(AbstractUser)`),
> `config/settings.py` dagi `# AUTH_USER_MODEL = 'users.User'` qatorini oching. Buni **birinchi `migrate` dan oldin** qiling.
> Keyin o'zgartirish juda qiyin.

---

## 1. Loyihani klonlab, kompyuterda ishga tushirish

### Kerakli dasturlar

| Dastur | Versiya | Tekshirish | Yuklab olish |
|--------|---------|------------|--------------|
| Python | **3.12 yoki yangiroq** (Django 6.1 talabi) | `python --version` | https://www.python.org/downloads/ |
| Git | istalgan | `git --version` | https://git-scm.com/downloads |

> Windows'da Python o'rnatayotganda **"Add python.exe to PATH"** belgisini albatta qo'ying.

### 1-qadam. Loyihani yuklab olish (clone)

```bash
git clone https://github.com/RozimuhammadDev06/Horizon-Stream.git
cd Horizon-Stream
```

Keyingi barcha buyruqlar shu `Horizon-Stream` papkasi ichida yoziladi.

### 2-qadam. Virtual muhit (venv) yaratish

```bash
python -m venv venv
```

> Mac/Linux'da `python` ishlamasa, `python3` deb yozing.

### 3-qadam. Virtual muhitni yoqish

| Terminal | Buyruq |
|----------|--------|
| Windows: PowerShell (VS Code'da odatda shu) | `venv\Scripts\Activate.ps1` |
| Windows: Command Prompt (cmd) | `venv\Scripts\activate.bat` |
| Windows: Git Bash | `source venv/Scripts/activate` |
| Mac / Linux | `source venv/bin/activate` |

Muvaffaqiyatli yoqilsa, terminal qatori boshida **`(venv)`** paydo bo'ladi.

> **PowerShell'da `running scripts is disabled on this system` xatosi chiqsa,** bir marta quyidagini yozing,
> keyin yoqish buyrug'ini qaytaring:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

### 4-qadam. Kutubxonalarni o'rnatish

```bash
pip install -r requirements.txt
```

Bu buyruq Django, python-dotenv va Pillow'ni o'rnatadi.

### 5-qadam. `.env` sozlamalar faylini yaratish

`.env` GitHub'da yo'q, chunki unda maxfiy kalit turadi. Har kim uni o'zi yaratadi:

| Terminal | Buyruq |
|----------|--------|
| Windows: PowerShell | `Copy-Item .env.example .env` |
| Windows: cmd | `copy .env.example .env` |
| Mac / Linux / Git Bash | `cp .env.example .env` |

Kompyuterda ishlash uchun shuning o'zi yetarli, chunki `.env.example` da `DEBUG=True` turibdi.

Ixtiyoriy: o'zingizga alohida maxfiy kalit yaratib, `.env` dagi `SECRET_KEY=` dan keyingi qismga qo'yishingiz mumkin:

```bash
python -c "from django.core.management.utils import get_random_secret_key as k; print(k())"
```

### 6-qadam. Bazani yaratish (migrate)

```bash
python manage.py migrate
```

Bu buyruq `db.sqlite3` baza faylini yaratadi va jadvallarni tuzadi.

> `makemigrations` ni faqat **o'zingiz `models.py` ni o'zgartirgan bo'lsangiz** yozing.
> Boshqalar yozgan migratsiyalar GitHub'dan keladi, ularni `migrate` o'zi qo'llaydi.

### 7-qadam. Admin foydalanuvchi yaratish (ixtiyoriy)

```bash
python manage.py createsuperuser
```

Username, email (bo'sh qoldirsa bo'ladi) va parol so'raladi. Parol yozilayotganda ekranda ko'rinmaydi, bu normal.

### 8-qadam. Serverni ishga tushirish

```bash
python manage.py runserver
```

| Nima | Manzil |
|------|--------|
| Sayt | http://127.0.0.1:8000 |
| Admin panel | http://127.0.0.1:8000/admin |

Serverni to'xtatish: terminalda **`Ctrl+C`**.

### Keyingi safar ishga tushirish

Hamma narsa o'rnatilgan, faqat 3 ta buyruq kifoya:

```bash
cd Horizon-Stream
venv\Scripts\Activate.ps1          # (o'z terminalingizga mosini yozing, 3-qadamga qarang)
python manage.py runserver
```

Agar boshqalar GitHub'ga yangi narsa yuklagan bo'lsa, `runserver` dan oldin quyidagilarni yozing:

```bash
git pull
pip install -r requirements.txt
python manage.py migrate
```

### Tez-tez uchraydigan xatolar

| Xato | Sababi va yechimi |
|------|-------------------|
| `'python' is not recognized...` | Python o'rnatilmagan yoki PATH'ga qo'shilmagan. Python'ni qayta o'rnatib, "Add to PATH" ni belgilang |
| `No module named 'django'` (yoki `'dotenv'`) | venv yoqilmagan (`(venv)` yo'q), yoki 4-qadam qilinmagan |
| `ImproperlyConfigured: .env faylida SECRET_KEY yozilmagan` | `.env` yaratilmagan (5-qadam) yoki unda `DEBUG=False` turibdi |
| Sayt dizaynsiz (CSS'siz) ochiladi | `.env` da `DEBUG=True` bo'lishi kerak |
| `You have N unapplied migration(s)` | `python manage.py migrate` ni yozing |
| `Error: That port is already in use` | Boshqa oynada server ochiq qolgan. Uni yoping yoki boshqa portda ishga tushiring: `python manage.py runserver 8001` |
| `no such table: ...` | `python manage.py migrate` qilinmagan |
| Modellar o'zgargach baza buzildi (faqat lokal) | `db.sqlite3` ni o'chirib, `migrate` ni qaytadan qiling (bazadagi ma'lumotlar o'chadi) |

---

## 2. O'zgarishlarni GitHub'ga yuklash

```bash
git add .
git commit -m "Nima o'zgarganini qisqa yozing"
git push
```

> `.env`, `db.sqlite3`, `venv/`, `media/` GitHub'ga **yuklanmaydi** (`.gitignore` da bor). Bu shunday bo'lishi kerak.

---

## 3. PythonAnywhere'ga joylash (qadamma-qadam)

Quyidagi joylarda `USERNAME` o'rniga PythonAnywhere username'ingizni yozing.

### 3.1. Ro'yxatdan o'tish
https://www.pythonanywhere.com → **Pricing & signup** → **Create a Beginner account** (bepul).
Saytingiz manzili: `https://USERNAME.pythonanywhere.com`

### 3.2. Kodni GitHub'dan olish
**Consoles** → **Bash** ni oching va yozing:

```bash
git clone https://github.com/RozimuhammadDev06/Horizon-Stream.git horizon-stream
cd horizon-stream
```

### 3.3. Virtual muhit va kutubxonalar

```bash
python3.13 -m venv ~/venv
source ~/venv/bin/activate
pip install -r requirements.txt
```

### 3.4. `.env` faylini serverda yaratish

```bash
cp .env.example .env
python -c "from django.core.management.utils import get_random_secret_key as k; print(k())"
nano .env
```

`nano` ochilganda quyidagicha to'ldiring. Yuqoridagi buyruq chiqargan kalitni `SECRET_KEY` ga qo'ying:

```
SECRET_KEY=yuqorida-chiqqan-uzun-kalit
DEBUG=False
ALLOWED_HOSTS=USERNAME.pythonanywhere.com
CSRF_TRUSTED_ORIGINS=https://USERNAME.pythonanywhere.com
```

Saqlash: `Ctrl+O` → `Enter` → `Ctrl+X`

### 3.5. Baza va static fayllar

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py collectstatic --noinput
```

### 3.6. Web app yaratish
1. **Web** bo'limi → **Add a new web app** → **Next**
2. **Manual configuration** ni tanlang (*Django* ni emas) → **Python 3.13** → **Next**

### 3.7. Virtualenv yo'li
**Web** sahifasidagi **Virtualenv** bo'limiga `/home/USERNAME/venv` deb yozing.

### 3.8. WSGI faylini sozlash
**Code** bo'limidagi `/var/www/USERNAME_pythonanywhere_com_wsgi.py` havolasini bosing.
Ichidagi **hamma narsani o'chiring** va quyidagini yozing:

```python
import os
import sys

path = '/home/USERNAME/horizon-stream'
if path not in sys.path:
    sys.path.insert(0, path)

os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'

from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
```

Keyin **Save** tugmasini bosing.

### 3.9. Static va media fayllar
**Web** → **Static files** bo'limiga ikki qator qo'shing:

| URL        | Directory                                   |
|------------|---------------------------------------------|
| `/static/` | `/home/USERNAME/horizon-stream/staticfiles` |
| `/media/`  | `/home/USERNAME/horizon-stream/media`       |

### 3.10. HTTPS
**Web** → **Security** bo'limida **Force HTTPS** ni yoqing.

### 3.11. Ishga tushirish 🚀
Tepadagi yashil **Reload** tugmasini bosing va saytingizni oching: `https://USERNAME.pythonanywhere.com`
Admin panel: `https://USERNAME.pythonanywhere.com/admin`

### Serverdagi saytni yangilash
Kompyuterda `git push` qilgandan keyin PythonAnywhere Bash konsolida bitta buyruq yozing:

```bash
bash ~/horizon-stream/deploy.sh
```

U kodni oladi, kutubxonalarni o'rnatadi, `migrate` va `collectstatic` qiladi hamda saytni o'zi qayta yuklaydi (Reload).

Buni qo'lda qilmoqchi bo'lsangiz:

```bash
cd ~/horizon-stream
source ~/venv/bin/activate
git pull
pip install -r requirements.txt         # yangi kutubxona qo'shgan bo'lsangiz
python manage.py migrate                # model o'zgargan bo'lsa
python manage.py collectstatic --noinput
```

Keyin **Web** → **Reload** ni bosing.

### Muammo chiqsa

| Belgi | Yechimi |
|-------|---------|
| "Something went wrong" / 500 | **Web** → **Log files** → **Error log** ni oching, xato oxirgi qatorlarda bo'ladi |
| `DisallowedHost` / 400 Bad Request | `.env` dagi `ALLOWED_HOSTS` noto'g'ri |
| Sayt dizaynsiz ochiladi | `collectstatic` qilinmagan yoki Static files yo'li noto'g'ri |
| Admin'ga kirishda `CSRF` xatosi | `.env` dagi `CSRF_TRUSTED_ORIGINS` noto'g'ri (`https://` bilan yozilishi kerak) |
| `ModuleNotFoundError: No module named 'django'` | 3.7-qadamdagi Virtualenv yo'li noto'g'ri |
| O'zgarishlar ko'rinmayapti | **Reload** ni bosing, brauzerda `Ctrl+F5` |

### Bepul akkaunt haqida
- Bepul web app **3 oyda bir** o'chib qoladi. **Web** sahifasidagi **"Run until 3 months from today"** tugmasini vaqti-vaqti bilan bosing.
- Diskda joy kam (~512 MB). Haqiqiy video fayllarni alohida saqlash joyiga (S3, Cloudflare R2 yoki boshqa CDN)
  qo'yib, modelda faqat ularning havolasini saqlash tavsiya etiladi.

---

## 4. Frontend'ni backend'ga ulash

Frontend tayyor. Siz API yozganingizdan keyin faqat `static/js/app.js` dagi quyidagi joylarni o'zgartirasiz:

| Nima | `app.js` dagi joyi | Nimaga almashtiriladi |
|------|--------------------|-----------------------|
| Filmlar ro'yxati | `API.getMovies()` | `fetch('/api/movies/')` |
| Bitta film | `API.getMovie(id)` | `fetch('/api/movies/' + id + '/')` |
| Kirish | `initLogin()` | `POST /api/users/login/` |
| Ro'yxatdan o'tish | `initRegister()` | `POST /api/users/register/` |
| Sevimlilar | `Favorites` obyekti | `/api/favorites/` |
| Izohlar | `initMovie()` ichidagi izohlar qismi | `/api/reviews/...` |
| Seriya videosi | seriya tugmasi bosilganda | `video.src = ...` |

Frontend kutayotgan film obyekti (`data.js` dagi bilan bir xil). View'laringiz shu ko'rinishda JSON qaytarsa, frontend o'zgarishsiz ishlaydi:

```json
{
  "id": 1,
  "title": "Ufq ortida",
  "type": "movie",
  "year": 2025,
  "rating": 8.4,
  "duration": "2 soat 14 daq",
  "age": "16+",
  "country": "AQSh",
  "genres": ["Fantastika", "Drama"],
  "description": "...",
  "poster": "/media/posters/ufq.jpg",
  "backdrop": "/media/backdrops/ufq.jpg",
  "video": "https://.../video.mp4",
  "colors": ["#1e3a8a", "#7c3aed"],
  "seasons": [{ "n": 1, "episodes": 8 }],
  "featured": true,
  "trending": true,
  "isNew": true
}
```

- `type`: `"movie"` yoki `"series"`. `seasons` faqat seriallarda bo'ladi.
- `poster` bo'sh bo'lsa, `colors` dan gradientli poster chiziladi.
- POST so'rovlarda Django CSRF token talab qiladi. Uni `csrftoken` cookie'sidan olib, `X-CSRFToken` sarlavhasida yuboring.

Hammasi ulangach, `templates/*.html` fayllaridan `<script src="static/js/data.js"></script>` qatorini olib tashlang.
