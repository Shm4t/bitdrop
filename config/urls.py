from django.contrib import admin
from django.urls import path
from shop.views import home, api

urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('api/shop', api),
]
