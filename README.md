# ATS Resume Analyzer

ATS Resume Analyzer is a full-stack application that analyzes a resume against a job description and returns an ATS-style match score, skill gap breakdown, and recommendations. It includes authentication, analysis history, and a Docker-based setup for running the full stack locally.

## Features

- User signup and login with JWT-based authentication
- Resume upload and ATS analysis
- Required vs preferred skill matching
- Keyword and semantic match metrics
- Analysis history with reopenable results
- Dockerized frontend, backend, ML service, Nginx, and PostgreSQL

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Spring Boot, Spring Security, Spring Data JPA
- ML service: FastAPI, scikit-learn, sentence-transformers, PyTorch CPU
- Database: PostgreSQL
- Reverse proxy: Nginx
- Containerization: Docker Compose

## Architecture

```text
Browser
  -> Nginx
  -> Frontend
  -> Backend API
  -> ML Service
  -> PostgreSQL
```

Main flow:

1. User signs up or logs in.
2. User uploads a resume and enters a job role and job description.
3. Spring Boot extracts resume text and calls the ML service.
4. The ML service calculates ATS metrics and returns the analysis result.
5. The backend stores the result in PostgreSQL history.
6. The frontend shows the latest result and lets the user reopen history items.

## Project Structure

```text
ai-resume-analyzer/
|-- backend/        # Spring Boot API
|-- frontend/       # React frontend
|-- ml-service/     # FastAPI ML service
|-- nginx/          # Main reverse proxy config
|-- docker/         # Dockerfiles and compose file
`-- database/       # Database-related files
```

## Services and Ports

- `http://localhost/` -> main app through Nginx
- `http://localhost:5173/` -> frontend container directly
- `http://localhost:8080/api/v1/` -> backend directly
- `http://localhost:8000/` -> ML service directly
- `http://localhost:5432/` -> PostgreSQL

Recommended entrypoint:

- Use `http://localhost/` for normal app usage

## Docker Setup

### Prerequisites

- Docker Desktop
- Docker Compose

### Run the full stack

From the project root:

```powershell
docker compose -f docker/docker-compose.yml up --build
```

Run in detached mode:

```powershell
docker compose -f docker/docker-compose.yml up --build -d
```

### Rebuild a single service

Frontend:

```powershell
docker compose -f docker/docker-compose.yml up --build -d frontend
```

Backend:

```powershell
docker compose -f docker/docker-compose.yml up --build -d backend
```

ML service:

```powershell
docker compose -f docker/docker-compose.yml up --build -d ml-service
```

Restart Nginx after config changes:

```powershell
docker compose -f docker/docker-compose.yml restart nginx
```

## Database Persistence

PostgreSQL uses a named Docker volume:

```yaml
postgres_data:/var/lib/postgresql/data
```

That means normal container restarts and rebuilds keep your history data.

Important:

- `docker compose down` keeps named volumes
- `docker compose down -v` removes named volumes and deletes database data

## Backend Notes

- Base path: `/api/v1`
- Main controllers:
  - `AuthController`
  - `ResumeController`
  - `HistoryController`
  - `ATSController`
- Swagger dependency is included in the backend, so API docs can be exposed through Springdoc when the service is running

## ML Service Notes

- Health/root endpoint: `GET /`
- Analysis endpoint: `POST /analyze`
- The backend calls the ML service through:
  - `ML_SERVICE_URL=http://ml-service:8000/analyze` in Docker

## Local Environment Notes

The frontend has been optimized for Docker by building a static app and serving it with Nginx inside the frontend container.

The backend uses:

- Java 21
- Spring Boot 3

The ML service uses:

- Python 3.10
- CPU-only PyTorch installation in Docker

## Current User Flow

1. Open the app
2. Create an account or log in
3. Upload a resume
4. Enter job role and description
5. View ATS score and skill analysis
6. Open the History tab to review previous analyses
7. Click `Open result` on a history item to see the full saved result

## Troubleshooting

### Frontend changes do not appear

Rebuild the frontend and restart Nginx:

```powershell
docker compose -f docker/docker-compose.yml up --build -d frontend
docker compose -f docker/docker-compose.yml restart nginx
```

### Backend or ML route issues

Check service logs:

```powershell
docker compose -f docker/docker-compose.yml logs -f backend
docker compose -f docker/docker-compose.yml logs -f ml-service
docker compose -f docker/docker-compose.yml logs -f nginx
```

### Database data disappeared

Make sure you did not run:

```powershell
docker compose -f docker/docker-compose.yml down -v
```

### Image sizes still look large

Remove dangling layers:

```powershell
docker image prune -f
```

## Future Improvements

- Add healthchecks for backend, ML service, and PostgreSQL
- Add more automated backend and integration tests
- Improve production deployment hardening
- Add screenshots or demo GIFs to this README
- Add a proper backup and restore guide for PostgreSQL

## Status

The main flow has been verified manually:

- Signup
- Login
- Resume analysis
- History listing
- Reopening saved results
