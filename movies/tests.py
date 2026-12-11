from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase

from favorites.models import Favorite, WatchHistory
from reviews.models import Comment, Rating
from .models import Episode, Genre, Movie, Season


class CatalogFixtures:
    @classmethod
    def setUpTestData(cls):
        cls.user = get_user_model().objects.create_user(
            username="viewer", email="Viewer@Example.com", password="test-password"
        )
        cls.movie = Movie.objects.create(
            title="Film", slug="film", year=2025, country="O'zbekiston",
            description="Sinov", video="https://www.youtube.com/watch?v=3k_1jRwYv8I",
        )
        cls.series = Movie.objects.create(
            title="Serial", slug="serial", type=Movie.Type.SERIES,
            year=2025, country="O'zbekiston", description="Sinov serial",
        )
        cls.season = Season.objects.create(movie=cls.series, number=1)
        cls.episode = Episode.objects.create(
            season=cls.season, number=1, title="Birinchi qism",
            video="https://example.com/episode.mp4",
        )


class CatalogModelTests(CatalogFixtures, TestCase):
    def test_youtube_cover_is_automatic_without_poster(self):
        self.movie.video = "https://www.youtube.com/watch?v=zRwbMRN6Wf0&list=test"
        expected = "https://i.ytimg.com/vi/zRwbMRN6Wf0/hqdefault.jpg"
        self.assertEqual(self.movie.poster_src, expected)
        self.assertEqual(self.movie.backdrop_src, expected)
        self.episode.video = "https://youtu.be/zRwbMRN6Wf0?si=test"
        self.assertEqual(self.episode.poster_src, expected)
        self.movie.video = "https://example.com/video.mp4"
        self.assertEqual(self.movie.poster_src, "")
        self.movie.video = "https://youtube.com.evil.test/watch?v=zRwbMRN6Wf0"
        self.assertEqual(self.movie.poster_src, "")

    def test_user_password_and_email(self):
        self.assertTrue(self.user.check_password("test-password"))
        self.assertNotEqual(self.user.password, "test-password")
        self.assertEqual(self.user.email, "viewer@example.com")
        with self.assertRaises(IntegrityError), transaction.atomic():
            get_user_model().objects.create_user(username="other", email="VIEWER@example.com")

    def test_uploaded_images_take_priority_over_urls(self):
        self.movie.poster_url = "https://example.com/poster.jpg"
        self.movie.backdrop_url = "https://example.com/backdrop.jpg"
        self.assertEqual(self.movie.poster_src, self.movie.poster_url)
        self.assertEqual(self.movie.backdrop_src, self.movie.backdrop_url)
        self.movie.poster = "movies/posters/test.jpg"
        self.movie.backdrop = "movies/backdrops/test.jpg"
        self.assertEqual(self.movie.poster_src, self.movie.poster.url)
        self.assertEqual(self.movie.backdrop_src, self.movie.backdrop.url)

    def test_genres_and_fallback_colors(self):
        genre = Genre.objects.create(name="Drama", slug="drama")
        self.movie.genres.add(genre)
        self.assertEqual(list(genre.movies.all()), [self.movie])
        self.assertEqual(self.movie.colors, ["#1e3a8a", "#7c3aed"])

    def test_published_film_requires_video(self):
        self.movie.video = ""
        self.movie.is_published = True
        with self.assertRaises(ValidationError):
            self.movie.full_clean()
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.movie.save()

    def test_only_series_can_have_seasons(self):
        with self.assertRaises(ValidationError):
            Season(movie=self.movie, number=1).full_clean()
        self.series.type = Movie.Type.MOVIE
        with self.assertRaises(ValidationError):
            self.series.full_clean()

    def test_season_numbers_are_unique_per_series(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Season.objects.create(movie=self.series, number=1)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Season.objects.create(movie=self.series, number=0)

    def test_episode_numbers_are_unique_per_season(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Episode.objects.create(season=self.season, number=1, title="Duplicate")
        second_season = Season.objects.create(movie=self.series, number=2)
        Episode.objects.create(season=second_season, number=1, title="Different season")

    def test_rating_average_and_one_vote_per_user(self):
        self.assertEqual(self.movie.rating, 0)
        Rating.objects.create(user=self.user, movie=self.movie, score=8)
        other = get_user_model().objects.create_user(username="other", email="other@example.com")
        Rating.objects.create(user=other, movie=self.movie, score=9)
        self.assertEqual(self.movie.rating, 8.5)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Rating.objects.create(user=self.user, movie=self.movie, score=7)

    def test_rating_range_is_enforced_in_database(self):
        for score in (0, 11):
            with self.subTest(score=score):
                with self.assertRaises(IntegrityError), transaction.atomic():
                    Rating.objects.create(user=self.user, movie=self.movie, score=score)

    def test_favorites_cannot_be_duplicated(self):
        Favorite.objects.create(user=self.user, movie=self.movie)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Favorite.objects.create(user=self.user, movie=self.movie)

    def test_history_requires_matching_episode(self):
        history = WatchHistory(user=self.user, movie=self.movie, episode=self.episode)
        with self.assertRaises(ValidationError):
            history.full_clean()
        history.movie = self.series
        history.full_clean()
        history.episode = None
        with self.assertRaises(ValidationError):
            history.full_clean()

    def test_history_uniqueness_for_films_and_episodes(self):
        for movie, episode in ((self.movie, None), (self.series, self.episode)):
            WatchHistory.objects.create(user=self.user, movie=movie, episode=episode)
            with self.assertRaises(IntegrityError), transaction.atomic():
                WatchHistory.objects.create(user=self.user, movie=movie, episode=episode)

    def test_comment_validation(self):
        comment = Comment(user=self.user, movie=self.movie, text="   ")
        with self.assertRaises(ValidationError):
            comment.full_clean()
        comment.text = "  Yaxshi film!  "
        comment.full_clean()
        self.assertEqual(comment.text, "Yaxshi film!")

    def test_deleting_series_removes_episodes_and_history(self):
        WatchHistory.objects.create(user=self.user, movie=self.series, episode=self.episode)
        self.series.delete()
        self.assertFalse(Episode.objects.exists())
        self.assertFalse(Season.objects.exists())
        self.assertFalse(WatchHistory.objects.exists())


class MovieAPITests(CatalogFixtures, TestCase):
    def test_api_only_returns_published_movies(self):
        self.assertEqual(self.client.get("/api/movies/").json(), [])
        self.movie.is_published = True
        self.movie.poster_url = "https://example.com/poster.jpg"
        self.movie.save()
        genre = Genre.objects.create(name="Drama", slug="drama")
        self.movie.genres.add(genre)
        Rating.objects.create(movie=self.movie, user=self.user, score=9)
        with self.assertNumQueries(2):
            response = self.client.get("/api/movies/")
        data = response.json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]["poster"], self.movie.poster_url)
        self.assertEqual(data[0]["rating"], 9.0)
        self.assertEqual(data[0]["genres"], ["Drama"])
        self.assertTrue(data[0]["isNew"])

    def test_drafts_are_not_accessible_by_id(self):
        self.assertEqual(self.client.get(f"/api/movies/{self.movie.pk}/").status_code, 404)
        self.assertEqual(self.client.get("/api/movies/999999/").status_code, 404)
        self.assertEqual(self.client.post("/api/movies/").status_code, 405)

    def test_series_only_contains_published_episodes(self):
        self.series.is_published = True
        self.series.save()
        self.episode.is_published = True
        self.episode.save()
        Episode.objects.create(season=self.season, number=3, title="Draft", video="https://example.com/draft.mp4")
        Season.objects.create(movie=self.series, number=2)
        with self.assertNumQueries(4):
            data = self.client.get(f"/api/movies/{self.series.pk}/").json()
        self.assertEqual(len(data["seasons"]), 1)
        self.assertEqual([ep["n"] for ep in data["seasons"][0]["episodes"]], [1])
        self.assertEqual(data["seasons"][0]["episodes"][0]["video"], self.episode.video)

    def test_pages_do_not_load_mock_data(self):
        for path in ("/", "/catalog.html", "/movie.html", "/favorites.html"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200)
            self.assertNotContains(response, "data.js")
            self.assertContains(response, '/static/js/app.js')

    def test_admin_can_publish_movie_for_frontend(self):
        admin = get_user_model().objects.create_superuser(
            username="admin", email="admin@example.com", password="test-password",
        )
        self.client.force_login(admin)
        genre = Genre.objects.create(name="Drama", slug="drama")
        response = self.client.post("/admin/movies/movie/add/", {
            "title": "Admin filmi", "slug": "admin-filmi", "type": "movie",
            "description": "Admin paneldan qo'shildi", "year": 2026,
            "country": "O'zbekiston", "genres": [genre.pk], "age": "12+",
            "video": "https://www.youtube.com/watch?v=3k_1jRwYv8I",
            "poster_url": "https://example.com/poster.jpg",
            "color_start": "#1e3a8a", "color_end": "#7c3aed",
            "is_published": "on", "is_new": "on", "_save": "Save",
        })
        self.assertEqual(response.status_code, 302)
        data = self.client.get("/api/movies/").json()
        self.assertEqual(data[0]["title"], "Admin filmi")
        movie = Movie.objects.get(slug="admin-filmi")
        response = self.client.get(f"/admin/movies/movie/{movie.pk}/change/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "https://example.com/poster.jpg")
