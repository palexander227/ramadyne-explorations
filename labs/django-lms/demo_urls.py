from django.contrib.auth.models import User
from django.http import JsonResponse, FileResponse
from django.urls import path
from django.views.decorators.http import require_safe
from pathlib import Path
BUILD=Path(__file__).resolve().parent / "ui"
@require_safe
def catalog(request, profile):
    accounts={"ada":"demo_ada","milo":"demo_milo"}
    if profile not in accounts:
        return JsonResponse({"error":"Unknown demonstration profile"},status=404)
    user=User.objects.get(username=accounts[profile])
    completed=set(user.exams_taken.values_list("id",flat=True))
    classes=user.user_classes.order_by("id").prefetch_related("exams")
    return JsonResponse({"courses":[{"name":course.name,"assessments":[{"name":exam.name,"completed":exam.pk in completed} for exam in course.exams.all() if exam.active]} for course in classes]})
@require_safe
def home(request):
    response=FileResponse((BUILD/"index.html").open("rb"),content_type="text/html; charset=utf-8")
    response["Content-Security-Policy"]="default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    return response
@require_safe
def bundle(request):
    return FileResponse((BUILD/"app.js").open("rb"),content_type="text/javascript")
@require_safe
def css(request):
    return FileResponse((BUILD/"site.css").open("rb"),content_type="text/css")
def banner(request):
    if request.method not in ('GET','HEAD'):
        from django.http import HttpResponseNotAllowed
        return HttpResponseNotAllowed(['GET','HEAD'])
    return FileResponse((BUILD/'banner.webp').open('rb'),content_type='image/webp')
urlpatterns=[path('banner.webp',banner),path("",home),path("app.js",bundle),path("site.css",css),path("api/catalog/<slug:profile>/",catalog)]


