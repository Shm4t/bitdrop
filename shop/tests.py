from uuid import uuid4
from django.test import TestCase, Client
from django.contrib.auth import get_user_model
from .models import Order


class StoreTests(TestCase):
    def setUp(self):
        self.api = '/api/shop'
        self.payload = dict(action='order', pid='apple', plan=0, id=str(uuid4()),
                            name='5 USD', price=550, target='')
        self.staff = Client()
        self.staff.force_login(get_user_model().objects.create_superuser(username='owner'))

    def post(self, client, **extra):
        return client.post(self.api, {**self.payload, **extra}, content_type='application/json')

    def test_owner(self):
        guest = self.client.get(self.api).json()
        self.assertEqual(len(guest['products']), 8)
        self.assertNotIn('cost', guest['products'][0]['plans'][0])
        self.assertEqual(self.post(self.client, action='save').status_code,403)
        product = self.staff.get(self.api).json()['products'][0]
        self.assertIn('cost', product['plans'][0])
        product['active'] = False
        self.assertEqual(self.post(self.staff, action='save', product=product).status_code,200)
        self.assertEqual(len(self.client.get(self.api).json()['products']),7)

    def test_replay_and_visibility(self):
        result = self.post(self.client).json()
        self.assertTrue(result['code'].startswith('DEMO-'))
        self.assertNotIn('cost', result)
        self.assertEqual(result,self.post(self.client).json())
        self.assertEqual(Order.objects.count(),1)
        other = Client()
        self.assertEqual(other.get(self.api).json()['orders'],[])
        self.assertEqual(self.post(other).status_code,409)
        self.assertEqual(len(self.staff.get(self.api).json()['orders']),1)

    def test_reject(self):
        for change in [dict(price=2),dict(plan=-1),dict(target='x'),dict(pid='missing')]:
            self.assertIn(self.post(self.client, **change).status_code,[400,409])
        self.assertFalse(Order.objects.exists())

    def test_csrf(self):
        c = Client(enforce_csrf_checks=True)
        self.assertEqual(self.post(c).status_code,403)
        c.get(self.api)
        res = c.post(self.api, self.payload, content_type='application/json',
                     HTTP_X_CSRFTOKEN=c.cookies['csrftoken'].value)
        self.assertEqual(res.status_code,200)

    def test_assets_and_home(self):
        from django.contrib.staticfiles import finders
        import re
        page = self.client.get('/')
        self.assertEqual(page.status_code, 200)
        html = b''.join(page.streaming_content).decode()
        assets = re.findall(r'"/static/([^"]+)"',html)
        self.assertGreaterEqual(len(assets), 3)
        for name in assets + ['hero.webp', 'premium.webp', 'star.webp']:
            self.assertTrue(finders.find(name))
