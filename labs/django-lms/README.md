# Thought Museum Django LMS: portable demo

A small read-only Django and React portfolio demonstration of a learner's course catalog and checkpoint status. Ramadyne's live example uses the isolated historical Django LMS models. This downloadable edition reproduces the same public behavior with a newly written minimal schema, not the historical application or database. The three courses, two learners and checkpoint statuses are fictional.

Install Python 3.12 and Node 22+; create and activate a clean virtual environment before running:

```sh
pip install -r requirements.txt
npm ci
npm run build
export DJANGO_SETTINGS_MODULE=demo_settings
export DJANGO_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')"
TM_DEMO_BUILD=1 python -m django migrate --run-syncdb --noinput
TM_DEMO_BUILD=1 python seed.py
python -m django runserver 127.0.0.1:8000
```

Visit http://127.0.0.1:8000/ locally. Ada sees Number Patterns and Geometry Lab; Milo sees Data Explorations. There is no login, administration, submission, or external integration. HTTP runtime opens the demo database read-only. Use this development server for local evaluation only.

To run the automated checks after seeding, stop the server and run `python verify.py` in the same environment. Source includes no data dump, historical models, secrets, or source history. The Thought Museum banner is branded artwork; no separate redistribution rights in the artwork are implied.
