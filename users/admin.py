from django.contrib import admin  # noqa: F401  (maxsus admin yozsangiz kerak bo'ladi)

from config.admin_utils import auto_register
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class HorizonUserAdmin(UserAdmin):
    list_display = ("username", "email", "name", "is_staff", "is_active")
    search_fields = ("username", "email", "name")
    fieldsets = UserAdmin.fieldsets + (
        ("Profil", {"fields": ("name", "avatar", "bio")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Profil", {"fields": ("email", "name")}),
    )

# ----------------------------------------------------------------------
# Maxsus sozlama kerak bo'lgan modellarni SHU YERDA, auto_register dan
# OLDIN yozing. Masalan:
#
# from .models import MyModel
#
# @admin.register(MyModel)
# class MyModelAdmin(admin.ModelAdmin):
#     list_display = ('id', 'title')
# ----------------------------------------------------------------------

# users/models.py dagi qolgan barcha modellar admin panelga avtomatik qo'shiladi.
auto_register('users')
