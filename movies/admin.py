from django.contrib import admin
from django.utils.html import format_html

from .models import Episode, Genre, Movie, Season


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class SeasonInline(admin.TabularInline):
    model = Season
    fields = ("number", "title")
    extra = 0
    show_change_link = True


@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ("title", "type", "year", "is_published", "featured", "trending", "is_new")
    list_editable = ("is_published", "featured", "trending", "is_new")
    list_filter = ("type", "is_published", "featured", "trending", "year", "genres")
    search_fields = ("title", "description", "country")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("genres",)
    readonly_fields = ("poster_preview", "backdrop_preview", "created_at", "updated_at")
    inlines = (SeasonInline,)
    fieldsets = (
        ("Film / serial", {"fields": ("title", "slug", "type", "description", "year", "country", "genres", "duration", "age")}),
        ("Rasmlar", {"fields": ("poster", "poster_url", "poster_preview", "backdrop", "backdrop_url", "backdrop_preview"),
                      "description": "Rasm yuklang yoki havolasini kiriting. Yuklangan rasm ustun turadi."}),
        ("Video", {"fields": ("video", "trailer"), "description": "YouTube yoki MP4 URL. Serial qismlarini Mavsumlar orqali kiriting."}),
        ("Saytda ko'rsatish", {"fields": ("is_published", "featured", "trending", "is_new")}),
        ("Qo'shimcha", {"fields": ("color_start", "color_end", "created_at", "updated_at"), "classes": ("collapse",)}),
    )

    @admin.display(description="Poster ko'rinishi")
    def poster_preview(self, obj):
        return format_html('<img src="{}" style="max-height:200px;max-width:100%">', obj.poster_src) if obj.poster_src else "Rasm yo'q"

    @admin.display(description="Fon ko'rinishi")
    def backdrop_preview(self, obj):
        return format_html('<img src="{}" style="max-height:200px;max-width:100%">', obj.backdrop_src) if obj.backdrop_src else "Rasm yo'q"

    def get_inline_instances(self, request, obj=None):
        if obj is None or obj.type != Movie.Type.SERIES:
            return []
        return super().get_inline_instances(request, obj)


class EpisodeInline(admin.StackedInline):
    model = Episode
    extra = 0
    fields = ("number", "title", "description", "video", "poster", "poster_url", "duration_minutes", "released_on", "is_published")
    show_change_link = True


@admin.register(Season)
class SeasonAdmin(admin.ModelAdmin):
    list_display = ("movie", "number", "title")
    list_select_related = ("movie",)
    search_fields = ("movie__title", "title")
    autocomplete_fields = ("movie",)
    inlines = (EpisodeInline,)

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "movie":
            kwargs["queryset"] = Movie.objects.filter(type=Movie.Type.SERIES)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)


@admin.register(Episode)
class EpisodeAdmin(admin.ModelAdmin):
    list_display = ("title", "season", "number", "is_published")
    list_editable = ("is_published",)
    list_filter = ("is_published", "season__movie")
    list_select_related = ("season__movie",)
    search_fields = ("title", "season__movie__title")
    autocomplete_fields = ("season",)
