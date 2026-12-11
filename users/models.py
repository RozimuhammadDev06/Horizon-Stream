from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower


class User(AbstractUser):
    email = models.EmailField("Email", unique=True)
    name = models.CharField("Ism", max_length=150, blank=True)
    avatar = models.ImageField("Profil rasmi", upload_to="users/avatars/", blank=True)
    bio = models.TextField("O'zi haqida", max_length=1000, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    REQUIRED_FIELDS = ["email"]

    class Meta:
        verbose_name = "Foydalanuvchi"
        verbose_name_plural = "Foydalanuvchilar"
        constraints = [
            models.UniqueConstraint(Lower("email"), name="users_email_case_insensitive"),
        ]

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name or self.get_full_name() or self.username
