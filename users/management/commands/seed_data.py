from django.contrib.auth.models import User
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Seed database with test data"

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing test data before seeding",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            User.objects.filter(is_superuser=False).delete()
            self.stdout.write(self.style.WARNING("Cleared existing test users"))

        created = 0
        for i in range(1, 11):
            email = f"user{i}@example.com"
            if not User.objects.filter(email=email).exists():
                User.objects.create_user(
                    username=email,
                    email=email,
                    password="testpass123",
                    first_name=f"User",
                    last_name=f"{i}",
                )
                created += 1

        self.stdout.write(
            self.style.SUCCESS(f"Created {created} test users")
        )
