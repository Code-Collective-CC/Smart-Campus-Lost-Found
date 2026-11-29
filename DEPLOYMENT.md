# Deploy to Render

This repository includes a Render Blueprint in `render.yaml` for the static
frontend, Spring Boot API, and PostgreSQL database.

## Publish

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint**, connect this repository, and deploy
   the Blueprint from `render.yaml`.
3. When prompted, set `JWT_SECRET` on the API service to a newly generated,
   private value of at least 32 bytes. Do not reuse the development secret or
   commit this value.
4. Wait for the API health check to pass, then open
   `https://smart-campus-lost-found.onrender.com`.

The frontend is configured to call
`https://smart-campus-lost-found-api.onrender.com`. If Render assigns different
service URLs, update `Frontend/JS/items.js` and the API service's
`APP_CORS_ALLOWED_ORIGINS` value to match.

The Blueprint uses Render's free plans to avoid provisioning paid resources
without approval. Free services can sleep when idle, and free Render
PostgreSQL databases expire after their current free retention period. Review
Render's current limits and choose a durable database plan before relying on
this deployment for long-term data.

Previously configured database credentials and a JWT signing key were stored
in the tracked backend properties file. Rotate those credentials before
publishing; if the GitHub repository is public, treat the old values as
exposed. Removing them from the current file does not erase them from Git
history.

## Local API configuration

The backend now uses PostgreSQL. Provide `DB_HOST`, `DB_PORT`, `DB_NAME`,
`DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` as environment variables before
starting it locally. Keep credentials and signing secrets out of source
control.
