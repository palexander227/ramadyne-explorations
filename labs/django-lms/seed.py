import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE","demo_settings")
if os.environ.get("TM_DEMO_BUILD") != "1":
    raise SystemExit("Seed only the isolated synthetic database in build mode.")
import django
django.setup()
from django.contrib.auth.models import User
from django.db import transaction
from portfolio_catalog.models import Class, Exam
with transaction.atomic():
    for slug, names, done in [("ada",["Number Patterns","Geometry Lab"],True),("milo",["Data Explorations"],False)]:
        user,_=User.objects.get_or_create(username="demo_"+slug)
        user.set_unusable_password()
        user.save()
        for i, name in enumerate(names):
            course,_=Class.objects.get_or_create(name=name)
            exam,_=Exam.objects.get_or_create(quiz_id=f"demo-{slug}-{i}",defaults={"name":name+" checkpoint","active":True})
            course.students.add(user)
            course.exams.add(exam)
            if done and i==0:
                exam.taken.add(user)

