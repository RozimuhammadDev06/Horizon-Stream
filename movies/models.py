from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, RegexValidator
from django.db import models
from django.db.models import Avg, Q

from .utils import youtube_thumbnail


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Genre(models.Model):
    name = models.CharField("Janr nomi", max_length=80, unique=True)
    slug = models.SlugField("URL nomi", max_length=100, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Janr"
        verbose_name_plural = "Janrlar"

    def __str__(self):
        return self.name


class Movie(TimeStampedModel):
    class Type(models.TextChoices):
        MOVIE = "movie", "Film"
        SERIES = "series", "Serial"

    class Age(models.TextChoices):
        ALL = "0+", "0+"
        SIX = "6+", "6+"
        TWELVE = "12+", "12+"
        SIXTEEN = "16+", "16+"
        ADULT = "18+", "18+"

    title = models.CharField("Nomi", max_length=200)
    slug = models.SlugField("URL nomi", max_length=220, unique=True)
    type = models.CharField("Turi", max_length=10, choices=Type.choices, default=Type.MOVIE)
    description = models.TextField("Tavsifi")
    year = models.PositiveSmallIntegerField("Yili", validators=[MinValueValidator(1888)])
    duration = models.CharField("Davomiyligi", max_length=80, blank=True,
                                help_text="Masalan: 2 soat 14 daq yoki 2 mavsum")
    age = models.CharField("Yosh chegarasi", max_length=3, choices=Age.choices, default=Age.ALL)
    country = models.CharField("Davlat", max_length=100)
    genres = models.ManyToManyField(Genre, related_name="movies", verbose_name="Janrlar")

    poster = models.ImageField("Poster rasmi", upload_to="movies/posters/", blank=True)
    poster_url = models.URLField("Poster havolasi", max_length=2000, blank=True)
    backdrop = models.ImageField("Katta fon rasmi", upload_to="movies/backdrops/", blank=True)
    backdrop_url = models.URLField("Fon rasmi havolasi", max_length=2000, blank=True)
    video = models.URLField("Video havolasi", max_length=2000, blank=True,
                            help_text="YouTube yoki bevosita MP4 URL. Serialda video qismlarga yoziladi.")
    trailer = models.URLField("Treyler havolasi", max_length=2000, blank=True)

    color_start = models.CharField("Birinchi fon rangi", max_length=7, default="#1e3a8a",
                                  validators=[RegexValidator(r"^#[0-9a-fA-F]{6}$", "HEX rang kiriting: #1e3a8a")])
    color_end = models.CharField("Ikkinchi fon rangi", max_length=7, default="#7c3aed",
                                validators=[RegexValidator(r"^#[0-9a-fA-F]{6}$", "HEX rang kiriting: #7c3aed")])
    featured = models.BooleanField("Bosh sahifa bannerida", default=False)
    trending = models.BooleanField("Ommabop", default=False)
    is_new = models.BooleanField("Yangi", default=True)
    is_published = models.BooleanField("Saytda ko'rinsin", default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Film / serial"
        verbose_name_plural = "Filmlar va seriallar"
        constraints = [
            models.CheckConstraint(condition=Q(year__gte=1888), name="movies_valid_year"),
            models.CheckConstraint(condition=Q(type__in=["movie", "series"]), name="movies_valid_type"),
            models.CheckConstraint(condition=Q(is_published=False) | Q(type="series") | ~Q(video=""),
                                   name="movies_published_film_has_video"),
        ]

    def clean(self):
        super().clean()
        if self.type == self.Type.MOVIE and self.is_published and not self.video:
            raise ValidationError({"video": "Filmni e'lon qilish uchun video havolasini kiriting."})
        if self.pk and self.type == self.Type.MOVIE and self.seasons.exists():
            raise ValidationError({"type": "Avval serialning mavsumlarini o'chiring."})

    @property
    def poster_src(self):
        """Frontendning poster maydoniga yuboriladigan manzil. Fayl ustun turadi."""
        return self.poster.url if self.poster else self.poster_url or youtube_thumbnail(self.video)

    @property
    def backdrop_src(self):
        return self.backdrop.url if self.backdrop else self.backdrop_url or self.poster_src

    @property
    def colors(self):
        return [self.color_start, self.color_end]

    @property
    def rating(self):
        """Foydalanuvchilar baholarining o'rtachasi, 0–10."""
        return round(float(self.ratings.aggregate(value=Avg("score"))["value"] or 0), 1)

    def __str__(self):
        return f"{self.title} ({self.year})"


class Season(TimeStampedModel):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name="seasons", verbose_name="Serial")
    number = models.PositiveSmallIntegerField("Mavsum raqami", validators=[MinValueValidator(1)])
    title = models.CharField("Nomi", max_length=200, blank=True)
    description = models.TextField("Tavsifi", blank=True)

    class Meta:
        ordering = ["number"]
        verbose_name = "Mavsum"
        verbose_name_plural = "Mavsumlar"
        constraints = [
            models.UniqueConstraint(fields=["movie", "number"], name="movies_unique_season"),
            models.CheckConstraint(condition=Q(number__gte=1), name="movies_positive_season"),
        ]

    def clean(self):
        super().clean()
        if self.movie_id and self.movie.type != Movie.Type.SERIES:
            raise ValidationError({"movie": "Mavsum faqat serialga qo'shiladi."})

    def __str__(self):
        return f"{self.movie.title} — {self.number}-mavsum"


class Episode(TimeStampedModel):
    season = models.ForeignKey(Season, on_delete=models.CASCADE, related_name="episodes", verbose_name="Mavsum")
    number = models.PositiveSmallIntegerField("Qism raqami", validators=[MinValueValidator(1)])
    title = models.CharField("Nomi", max_length=200)
    description = models.TextField("Tavsifi", blank=True)
    video = models.URLField("YouTube / MP4 havolasi", max_length=2000)
    poster = models.ImageField("Qism rasmi", upload_to="movies/episodes/", blank=True)
    poster_url = models.URLField("Qism rasmi havolasi", max_length=2000, blank=True)
    duration_minutes = models.PositiveSmallIntegerField("Davomiyligi (daqiqa)", null=True, blank=True,
                                                       validators=[MinValueValidator(1)])
    released_on = models.DateField("Chiqqan sana", null=True, blank=True)
    is_published = models.BooleanField("Saytda ko'rinsin", default=False)

    class Meta:
        ordering = ["season__number", "number"]
        verbose_name = "Qism"
        verbose_name_plural = "Qismlar"
        constraints = [
            models.UniqueConstraint(fields=["season", "number"], name="movies_unique_episode"),
            models.CheckConstraint(condition=Q(number__gte=1), name="movies_positive_episode"),
            models.CheckConstraint(condition=Q(duration_minutes__isnull=True) | Q(duration_minutes__gte=1),
                                   name="movies_positive_episode_duration"),
        ]

    @property
    def poster_src(self):
        return self.poster.url if self.poster else self.poster_url or youtube_thumbnail(self.video)

    def __str__(self):
        return f"{self.season} — {self.number}-qism: {self.title}"
