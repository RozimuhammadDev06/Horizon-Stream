"""
Admin panel uchun yordamchi: app'dagi BARCHA modellarni avtomatik ro'yxatdan o'tkazadi.

Siz models.py ga yangi model qo'shsangiz, u admin panelda o'zi paydo bo'ladi.
admin.py ga qo'lda hech narsa yozish shart emas.

Har bir model uchun maydon turlariga qarab avtomatik sozlanadi:
  - list_display     -> asosiy ustunlar (uzun matn maydonlarisiz)
  - search_fields    -> CharField / EmailField / SlugField bo'yicha qidiruv
  - list_filter      -> BooleanField, ForeignKey, choices, sana maydonlari
  - filter_horizontal-> ManyToMany maydonlar (masalan, film janrlari)
  - prepopulated     -> slug maydoni title/name dan avtomatik to'ldiriladi
  - User modeli      -> Django'ning tayyor UserAdmin i bilan (parol to'g'ri ishlaydi)
"""
from django.apps import apps
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import AbstractUser
from django.db import models

MAX_COLUMNS = 8
SEARCH_TYPES = (models.CharField, models.EmailField, models.SlugField)
SKIP_IN_LIST = (models.TextField, models.JSONField)
DATE_TYPES = (models.DateField, models.DateTimeField)


def _build_admin(model):
    fields = list(model._meta.fields)  # oddiy maydonlar (ManyToMany siz)
    names = [f.name for f in fields]

    list_display = [f.name for f in fields if not isinstance(f, SKIP_IN_LIST)][:MAX_COLUMNS]

    search_fields = [
        f.name for f in fields
        if isinstance(f, SEARCH_TYPES) and not f.choices
    ][:4]

    list_filter = [
        f.name for f in fields
        if f.choices or isinstance(f, (models.BooleanField, models.ForeignKey) + DATE_TYPES)
    ][:6]

    fk_names = [f.name for f in fields if isinstance(f, models.ForeignKey)]

    attrs = {
        'list_display': list_display,
        'search_fields': search_fields,
        'list_filter': list_filter,
        'list_select_related': fk_names,
        'filter_horizontal': [f.name for f in model._meta.many_to_many],
        'list_per_page': 25,
    }

    # slug maydoni bo'lsa — title yoki name dan avtomatik to'ldirish
    slug = next((f.name for f in fields if isinstance(f, models.SlugField)), None)
    source = next((n for n in ('title', 'name') if n in names), None)
    if slug and source:
        attrs['prepopulated_fields'] = {slug: (source,)}

    return type(f'{model.__name__}AutoAdmin', (admin.ModelAdmin,), attrs)


def _build_user_admin(model):
    """Django'ning UserAdmin i + siz qo'shgan qo'shimcha maydonlar (avatar, phone ...)."""
    base = {f.name for f in AbstractUser._meta.get_fields()}
    extra = [
        f.name for f in model._meta.get_fields()
        if f.name not in base and f.concrete and f.editable and not f.auto_created
    ]
    if not extra:
        return UserAdmin
    return type(f'{model.__name__}AutoAdmin', (UserAdmin,), {
        'fieldsets': UserAdmin.fieldsets + (("Qo'shimcha", {'fields': extra}),),
        'add_fieldsets': UserAdmin.add_fieldsets,
    })


def auto_register(app_label):
    """Shu app'dagi hali ro'yxatdan o'tmagan barcha modellarni admin'ga qo'shadi."""
    for model in apps.get_app_config(app_label).get_models():
        if admin.site.is_registered(model):
            continue  # qo'lda @admin.register qilingan bo'lsa — tegmaymiz
        if issubclass(model, AbstractUser):
            admin.site.register(model, _build_user_admin(model))
        else:
            admin.site.register(model, _build_admin(model))
