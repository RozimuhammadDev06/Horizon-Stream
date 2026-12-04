from django.contrib import admin  # noqa: F401  (maxsus admin yozsangiz kerak bo'ladi)

from config.admin_utils import auto_register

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

# favorites/models.py dagi qolgan barcha modellar admin panelga avtomatik qo'shiladi.
auto_register('favorites')
