from django.db.models import Avg, Prefetch
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_GET

from .models import Episode, Movie, Season


def published_movies():
    return Movie.objects.filter(is_published=True).annotate(
        average_rating=Avg("ratings__score")
    ).prefetch_related("genres")


def movie_data(movie):
    return {
        "id": movie.pk, "title": movie.title, "type": movie.type,
        "year": movie.year, "rating": round(float(movie.average_rating or 0), 1),
        "duration": movie.duration, "age": movie.age, "country": movie.country,
        "genres": [genre.name for genre in movie.genres.all()],
        "description": movie.description, "poster": movie.poster_src,
        "backdrop": movie.backdrop_src, "video": movie.video, "colors": movie.colors,
        "featured": movie.featured, "trending": movie.trending, "isNew": movie.is_new,
        "createdAt": movie.created_at.isoformat(),
    }


@require_GET
def movie_list(request):
    return JsonResponse([movie_data(movie) for movie in published_movies()], safe=False)


@require_GET
def movie_detail(request, pk):
    episodes = Episode.objects.filter(is_published=True).order_by("number")
    seasons = Season.objects.prefetch_related(Prefetch("episodes", queryset=episodes))
    movie = get_object_or_404(
        published_movies().prefetch_related(Prefetch("seasons", queryset=seasons)), pk=pk,
    )
    data = movie_data(movie)
    data["seasons"] = [
        {"n": season.number, "title": season.title, "episodes": [
            {"id": ep.pk, "n": ep.number, "title": ep.title, "video": ep.video,
             "poster": ep.poster_src, "durationMinutes": ep.duration_minutes}
            for ep in season.episodes.all()
        ]}
        for season in movie.seasons.all() if season.episodes.all()
    ]
    return JsonResponse(data)
