from django.db import models


class Product(models.Model):
    id = models.SlugField(primary_key=True, max_length=48)
    title = models.CharField(max_length=50)
    art = models.CharField(max_length=24)
    cat = models.CharField(max_length=32)
    info = models.CharField(max_length=350, blank=True)
    kind = models.CharField(max_length=12)
    active = models.BooleanField(default=True)
    plans = models.JSONField()
    added = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Order(models.Model):
    id = models.UUIDField(primary_key=True)
    owner = models.CharField(max_length=80, db_index=True)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    title = models.CharField(max_length=50)
    art = models.CharField(max_length=24)
    target = models.CharField(max_length=33, blank=True)
    name = models.CharField(max_length=38)
    price = models.PositiveIntegerField()
    cost = models.PositiveIntegerField()
    code = models.CharField(max_length=32, blank=True)
    created = models.BigIntegerField(db_index=True)
