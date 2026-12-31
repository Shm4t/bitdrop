from django.contrib import admin
from .models import Order, Product


class ReadOnly(admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Product)
class ProductAdmin(ReadOnly):
    list_display = ['title', 'cat', 'active']
    search_fields = ['title']


@admin.register(Order)
class OrderAdmin(ReadOnly):
    list_display = ['id', 'title', 'name', 'price', 'cost']
    search_fields = ['id', 'title']
    ordering = ['-created']
