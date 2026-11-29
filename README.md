# CampusFind - Smart Campus Lost & Found

CampusFind is a full-stack lost-and-found platform for campus communities. Students can report lost or found items, search existing listings, view possible matches, mark items as returned, and manage items and users through an admin dashboard.

## Features

- Register and log in with JWT authentication
- Report lost or found items
- Search items by keyword
- Filter items by category and location
- View smart match suggestions
- Mark recovered items as returned
- View item and user statistics
- Remove items and manage users from the admin dashboard

## Tech Stack

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript

### Backend

- Java 17
- Spring Boot 3.5.5
- Spring Security
- Spring Data JPA
- JWT
- PostgreSQL

### Deployment

- Docker
- Render Blueprint
- Render Static Site

## Project Structure

```text
Frontend/               Static web application
Backend/lost-found/     Spring Boot API
docs/                   GitHub Pages or static deployment copy
Dockerfile              Backend container image
render.yaml             Render deployment configuration
DEPLOYMENT.md           Production deployment instructions
```

## Prerequisites

- Java 17 or newer
- Maven
- PostgreSQL
- A modern web browser

## Local Setup

### 1. Create a PostgreSQL database

Create a database and a database user, for example:

```sql
CREATE DATABASE lost_found_db;
CREATE USER lost_found_user WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE lost_found_db TO lost_found_user;
```

### 2. Configure the backend

Set the required environment variables:

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=lost_found_db
export DB_USERNAME=lost_found_user
export DB_PASSWORD=your-password
export JWT_SECRET=replace-with-a-private-secret-of-at-least-32-characters
export JWT_EXPIRATION=86400000
export APP_CORS_ALLOWED_ORIGINS=http://localhost:8081,http://127.0.0.1:8081
export PORT=8080
```

`JWT_SECRET` must be provided before the application starts.

### 3. Start the backend

```bash
cd Backend/lost-found
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### 4. Start the frontend

From the repository root:

```bash
cd Frontend
python3 -m http.server 8081
```

Open `http://localhost:8081`.

When the frontend is opened locally, it sends API requests to `http://localhost:8080`.

## API Routes

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/items` | List open items |
| `GET` | `/api/items/{id}` | Get item details |
| `GET` | `/api/items/search?keyword={keyword}` | Search items |
| `POST` | `/api/items` | Report an item |
| `PUT` | `/api/items/{id}/returned` | Mark an item as returned |
| `GET` | `/api/matches/{lostItemId}` | Find matches for a lost item |
| `GET` | `/health` | Check API health |
| `GET` | `/api/admin/statistics` | Get dashboard statistics |
| `GET` | `/api/admin/items` | List all items |
| `DELETE` | `/api/admin/items/{id}` | Remove an item |
| `GET` | `/api/admin/users` | List all users |
| `DELETE` | `/api/admin/users/{id}` | Delete a user |

Protected routes require a bearer token:

```text
Authorization: Bearer <token>
```

## Docker

Build and run the backend container:

```bash
docker build -t campusfind-api .
docker run --rm -p 8080:8080 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_NAME=lost_found_db \
  -e DB_USERNAME=lost_found_user \
  -e DB_PASSWORD=your-password \
  -e JWT_SECRET=replace-with-a-private-secret-of-at-least-32-characters \
  campusfind-api
```

## Render Deployment

The repository includes a Render Blueprint in [render.yaml](render.yaml). It provisions the frontend static site, Spring Boot API, and PostgreSQL database.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment steps and configuration details.

Before deploying, generate a private JWT secret and add it in Render. Do not commit database passwords or JWT secrets to source control.

## Testing

Run the backend test suite:

```bash
cd Backend/lost-found
mvn test
```

## License

No license has been specified for this project.
