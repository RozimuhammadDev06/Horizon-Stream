from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from movies.models import TimeStampedModel


class Comment(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="comments", verbose_name="Foydalanuvchi")
    movie = models.ForeignKey("movies.Movie", on_delete=models.CASCADE,
                              related_name="comments", verbose_name="Film / serial")
    text = models.TextField("Izoh", max_length=1000)
    is_visible = models.BooleanField("Ko'rinsin", default=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Izoh"
        verbose_name_plural = "Izohlar"

    def clean(self):
        super().clean()
        self.text = self.text.strip()
        if not self.text:
            raise ValidationError({"text": "Izoh bo'sh bo'lishi mumkin emas."})

    def __str__(self):
        return f"{self.user} — {self.movie}: {self.text[:50]}"


class Rating(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="ratings", verbose_name="Foydalanuvchi")
    movie = models.ForeignKey("movies.Movie", on_delete=models.CASCADE,
                              related_name="ratings", verbose_name="Film / serial")
    score = models.PositiveSmallIntegerField("Baho (1–10)", validators=[MinValueValidator(1), MaxValueValidator(10)])

    class Meta:
        verbose_name = "Baho"
        verbose_name_plural = "Baholar"
        constraints = [
            models.UniqueConstraint(fields=["user", "movie"], name="reviews_unique_user_rating"),
            models.CheckConstraint(condition=Q(score__gte=1, score__lte=10), name="reviews_score_range"),
        ]

    def __str__(self):
        return f"{self.user} — {self.movie}: {self.score}/10"
