"""Portable portfolio model. No original database schema is included."""
from django.conf import settings
from django.db import models

class Exam(models.Model):
    name = models.CharField(max_length=160)
    active = models.BooleanField(default=True)
    quiz_id = models.SlugField(unique=True)
    taken = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="exams_taken")

class Class(models.Model):
    name = models.CharField(max_length=160, unique=True)
    exams = models.ManyToManyField(Exam)
    students = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="user_classes")
