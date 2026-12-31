import json
from pathlib import Path
from django.db import migrations


def load(apps, schema_editor):
    product = apps.get_model("shop", "Product")
    for row in json.loads(Path(__file__).parents[1].joinpath("catalog.json").read_text(encoding="utf-8")):
        product.objects.using(schema_editor.connection.alias).get_or_create(pk=row["id"], defaults=row)


class Migration(migrations.Migration):
    dependencies = [("shop", "0001_initial")]
    operations = [migrations.RunPython(load, migrations.RunPython.noop)]
