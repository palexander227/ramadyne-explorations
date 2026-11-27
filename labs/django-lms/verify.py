import django
django.setup()
from django.test import Client
c = Client(HTTP_HOST="localhost")
for path in ("/", "/app.js", "/site.css", "/banner.webp"):
    assert c.get(path).status_code == 200, path
a = c.get("/api/catalog/ada/").json()["courses"]
m = c.get("/api/catalog/milo/").json()["courses"]
assert [(x["name"],x["assessments"][0]["completed"]) for x in a] == [("Number Patterns",True),("Geometry Lab",False)]
assert [(x["name"],x["assessments"][0]["completed"]) for x in m] == [("Data Explorations",False)]
for path in ("/admin/","/accounts/login/","/flexiquiz-webhook/","/api/catalog/other/"):
    assert c.get(path).status_code == 404, path
assert c.post("/api/catalog/ada/").status_code == 405
print("PASS: assets, fictional courses and checkpoint states, blocked writes and legacy routes")
