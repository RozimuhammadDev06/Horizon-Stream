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

## 1. Kompyuterda ishga tushirish

```bash
# 1) Virtual muhit yaratish va yoqish
python -m venv venv
venv\Scripts\activate            # Windows
# source venv/bin/activate       # Linux / Mac

# 2) Kutubxonalarni o'rnatish
pip install -r requirements.txt

# 3) Sozlamalar fayli (.env allaqachon bor bo'lsa, bu qadamni o'tkazib yuboring)
copy .env.example .env           # Windows   (Linux/Mac: cp .env.example .env)
#   .env ichida SECRET_KEY ni o'zgartiring va DEBUG=True qiling

# 4) Modellaringizni yozgach:
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser

# 5) Serverni ishga tushirish
python manage.py runserver
```

- Sayt: http://127.0.0.1:8000
- Admin panel: http://127.0.0.1:8000/admin

---

## 2. GitHub'ga yuklash

Loyihada git allaqachon ishga tushirilgan va birinchi commit qilingan.

1. https://github.com/new sahifasida yangi repository yarating. Nomi masalan `horizon-stream`.
   README, .gitignore va license qo'shmang, chunki ular loyihada allaqachon bor.
2. Loyiha papkasida terminalni ochib yozing:

```bash
git remote add origin https://github.com/SIZNING_USERNAME/horizon-stream.git
git push -u origin main
```

Keyingi o'zgarishlarni yuklash:

```bash
git add .
git commit -m "Nima o'zgarganini yozing"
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
git clone https://github.com/SIZNING_GITHUB/horizon-stream.git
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
Kompyuterda `git push` qilgandan keyin PythonAnywhere Bash konsolida:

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
