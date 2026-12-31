import json
import re
import time
import uuid
from django.conf import settings
from django.db import transaction
from django.forms.models import model_to_dict
from django.http import FileResponse, JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods
from .models import Product, Order


@ensure_csrf_cookie
@never_cache
def home(request):
    return FileResponse((settings.BASE_DIR / 'frontend/dist/index.html').open('rb'))


def fail(message, status=400):
    return JsonResponse({'error': message}, status=status)


def text(value, limit, minimum=1):
    if not isinstance(value, str) or not minimum <= len(value.strip()) <= limit:
        raise ValueError
    return value.strip()


def money(value):
    if type(value) is not int or not 1 <= value <= 1000000:
        raise ValueError
    return value


def save_product(raw):
    pid = text(raw['id'], 48)
    if not re.fullmatch('[a-z0-9-]+', pid):
        raise ValueError
    if raw['kind'] not in ['steam', 'telegram', 'code'] or type(raw['active']) is not bool:
        raise ValueError
    if raw['art'] not in 'steam stars premium esim ps xbox apple play'.split():
        raise ValueError
    if raw['cat'] not in ['Игры','Telegram','Подписки','Подарочные карты','eSIM']:
        raise ValueError
    if not isinstance(raw['plans'], list) or not 1 <= len(raw['plans']) <= 12:
        raise ValueError
    plans = [dict(name=text(p['name'],38), price=money(p['price']), cost=money(p['cost']))
             for p in raw['plans']]
    if len(set(p['name'] for p in plans)) != len(plans):
        return fail('Названия вариантов должны отличаться')
    defaults = dict(title=text(raw['title'],50,2), info=text(raw['info'],350,0),
                    art=raw['art'], cat=raw['cat'], kind=raw['kind'],
                    active=raw['active'], plans=plans)
    product, _ = Product.objects.update_or_create(pk=pid, defaults=defaults)
    return JsonResponse(model_to_dict(product))


def serialize_order(order, staff):
    result = model_to_dict(order, exclude=['owner','product'])
    result['pid'] = order.product_id
    if not staff:
        result.pop('cost')
    return result


@transaction.atomic
def checkout(data, owner, staff):
    oid = uuid.UUID(text(data['id'],36))
    item = Product.objects.select_for_update().filter(pk=text(data['pid'],48), active=True).first()
    index = data['plan']
    if not item or type(index) is not int or not 0 <= index < len(item.plans):
        return fail('Тариф недоступен',409)
    plan = item.plans[index]
    if plan['price'] != money(data['price']) or plan['name'] != data['name']:
        return fail('Тариф изменился. Открой товар заново.',409)
    target = text(data['target'],33,0)
    patterns = {'code':'','telegram':r'@?[a-zA-Z][a-zA-Z0-9_]{4,31}','steam':r'[a-zA-Z0-9_]{3,32}'}
    if not re.fullmatch(patterns[item.kind], target):
        return fail('Проверь получателя')
    # Only a simulated delivery. No external orders or billing.
    code = 'DEMO-' + uuid.uuid4().hex[:8].upper() if item.kind == 'code' else ''
    order, _ = Order.objects.get_or_create(pk=oid, defaults=dict(
        owner=owner, product=item, title=item.title, art=item.art, target=target,
        created=time.time_ns()//1000000, code=code, **plan))
    if (order.owner,order.product_id,order.target,order.name,order.price) != (
            owner,item.pk,target,plan['name'],plan['price']):
        return fail('Номер заказа уже использован',409)
    return JsonResponse(serialize_order(order,staff))


@never_cache
@ensure_csrf_cookie
@require_http_methods(['GET','POST'])
def api(request):
    staff = request.user.is_superuser
    if 'shop_owner' not in request.session:
        request.session['shop_owner'] = uuid.uuid4().hex
    owner = request.session['shop_owner']
    if request.method == 'GET':
        products = Product.objects.order_by('added')
        orders = Order.objects.order_by('-created')
        if not staff:
            products = products.filter(active=True)
            orders = orders.filter(owner=owner)
        catalog = [model_to_dict(p) for p in products]
        if not staff:
            for p in catalog:
                for plan in p['plans']:
                    plan.pop('cost', None)
        return JsonResponse(dict(products=catalog, staff=staff,
                                 orders=[serialize_order(o,staff) for o in orders[:200]]))
    if request.content_type != 'application/json' or len(request.body)>32768:
        return fail('Неверный формат')
    try:
        data = json.loads(request.body)
        if data['action'] == 'save':
            if not staff:
                return fail('Нужны права владельца',403)
            return save_product(data['product'])
        if data['action'] == 'order':
            return checkout(data,owner,staff)
    except (ValueError, KeyError, TypeError, RecursionError):
        pass
    return fail('Проверь данные запроса')
