"""
Horizon Stream — asosiy URL'lar.

Har bir app'ning o'z urls.py fayli bor. U yerga yo'llarni o'zingiz yozasiz.
Prefikslarni (api/movies/ va h.k.) xohlagancha o'zgartirishingiz mumkin.
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import TemplateView

admin.site.site_header = "Horizon Stream — boshqaruv paneli"
admin.site.site_title = "Horizon Stream admin"
admin.site.index_title = "Boshqaruv"


def page(template):
    return TemplateView.as_view(template_name=template)


urlpatterns = [
    path('admin/', admin.site.urls),

    # --- Backend (app'lar) ---
    path('api/users/', include('users.urls')),
    path('api/movies/', include('movies.urls')),
    path('api/reviews/', include('reviews.urls')),
    path('api/favorites/', include('favorites.urls')),

    # --- Frontend sahifalari (templates/ papkasidan) ---
    path('', page('index.html'), name='home'),
    path('index.html', page('index.html')),
    path('catalog.html', page('catalog.html'), name='catalog'),
    path('movie.html', page('movie.html'), name='movie'),
    path('favorites.html', page('favorites.html'), name='favorites'),
    path('login.html', page('login.html'), name='login'),
    path('register.html', page('register.html'), name='register'),
]

# Lokal ishlaganda (DEBUG=True) yuklangan media fayllarni ko'rsatish
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
