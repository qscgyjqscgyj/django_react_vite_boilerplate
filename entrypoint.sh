#!/bin/bash

echo "Waiting for database..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 0.1
done
echo "Database is ready!"

echo "Applying migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "Creating superuser..."
python manage.py shell << END
from django.contrib.auth import get_user_model
import os

User = get_user_model()
email = os.environ.get('DJANGO_SUPERUSER_EMAIL')
password = os.environ.get('DJANGO_SUPERUSER_PASSWORD')

if email and password and not User.objects.filter(email=email).exists():
    User.objects.create_superuser(username=email.split('@')[0], email=email, password=password)
    print(f'Superuser {email} created successfully!')
else:
    if User.objects.filter(email=email).exists():
        print(f'Superuser {email} already exists.')
    else:
        print('DJANGO_SUPERUSER_EMAIL or DJANGO_SUPERUSER_PASSWORD not set!')
END

echo "Starting Gunicorn..."
exec gunicorn --bind 0.0.0.0:8000 --workers 2 --reload config.wsgi:application

