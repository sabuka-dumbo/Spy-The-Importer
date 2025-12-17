from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('next_view/', views.next_view, name='next_view'),
]