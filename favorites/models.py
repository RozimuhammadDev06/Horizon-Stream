from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q

from movies.models import TimeStampedModel


class Favorite(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="favorites", verbose_name="Foydalanuvchi")
    movie = models.ForeignKey("movies.Movie", on_delete=models.CASCADE,
                              related_name="favorites", verbose_name="Film / serial")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Sevimli film"
        verbose_name_plural = "Sevimli filmlar"
        constraints = [
            models.UniqueConstraint(fields=["user", "movie"], name="favorites_unique_user_movie"),
        ]

    def __str__(self):
        return f"{self.user} — {self.movie}"


class WatchHistory(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="watch_history", verbose_name="Foydalanuvchi")
    movie = models.ForeignKey("movies.Movie", on_delete=models.CASCADE,
                              related_name="watch_history", verbose_name="Film / serial")
    episode = models.ForeignKey("movies.Episode", on_delete=models.CASCADE, null=True, blank=True,
                                related_name="watch_history", verbose_name="Qism")
    position_seconds = models.PositiveIntegerField("To'xtagan joyi (soniya)", default=0)
    is_completed = models.BooleanField("Ko'rib bo'lingan", default=False)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Ko'rish tarixi"
        verbose_name_plural = "Ko'rish tarixi"
        constraints = [
            models.UniqueConstraint(fields=["user", "movie"], condition=Q(episode__isnull=True),
                                    name="favorites_unique_film_history"),
            models.UniqueConstraint(fields=["user", "episode"], condition=Q(episode__isnull=False),
                                    name="favorites_unique_episode_history"),
        ]

    def clean(self):
        super().clean()
        if self.episode_id and self.movie_id:
            if self.episode.season.movie_id != self.movie_id:
                raise ValidationError({"episode": "Qism tanlangan serialga tegishli emas."})
        if self.movie_id and self.movie.type == "series" and not self.episode_id:
            raise ValidationError({"episode": "Serial uchun ko'rilgan qismni tanlang."})

    def __str__(self):
        return f"{self.user} — {self.episode or self.movie}"
