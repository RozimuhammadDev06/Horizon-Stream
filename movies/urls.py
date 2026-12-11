from django.urls import path  # noqa: F401

from . import views  # noqa: F401

app_name = 'movies'

urlpatterns = [
    path('', views.movie_list, name='list'),
    path('<int:pk>/', views.movie_detail, name='detail'),
]
