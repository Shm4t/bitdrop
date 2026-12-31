import json
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction
from shop.models import Order


class Command(BaseCommand):
    help = 'Import an array of historical Bitdrop demo order details. Visible only to superusers.'

    def add_arguments(self, parser):
        parser.add_argument("file")

    @transaction.atomic
    def handle(self, file, **options):
        count = 0
        for row in json.loads(Path(file).read_text(encoding="utf-8")):
            fields = {k: row[k] for k in ('title','art','target','name','price','cost','code','created')}
            _, created = Order.objects.get_or_create(
                id=row['id'], defaults=dict(owner='legacy', product_id=row['pid'], **fields))
            count += int(created)
        self.stdout.write(f'Imported: {count}')
