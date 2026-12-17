# Image Intelligence Engine

An AI-powered image discovery and relevance engine that helps blog writers, journalists, and news media teams find the right images for their articles.

**Live Demo:** http://imageintelligence.isroot.in

## Overview

Image Intelligence Engine helps blog writers, journalists, and news media teams find relevant images for their articles without manually searching through large image collections.

When a writer prepares a blog post or news article, they can submit its title and content. The system analyzes the article, extracts meaningful metadata, generates semantic embeddings, and retrieves images that best match the article's context.

An AI-powered validation layer further evaluates the relevance of retrieved images before presenting recommendations.

The platform is designed to work with an organization's own managed image library — for example, images owned, licensed, or otherwise authorized for use by a news company. This helps writers discover suitable visuals while reducing the risk of accidentally using copyrighted images from unauthorized sources.

Administrators can manage the image collection through a protected dashboard, allowing the organization to control which images are available for recommendations.

> **Important:** The platform helps reduce copyright risk by using an organization's managed image collection. The organization remains responsible for ensuring that its images have the necessary usage rights.

## Key Features

### For Writers and Content Creators

- Submit article titles and content.
- Automatically analyze article context.
- Extract meaningful metadata from articles.
- Generate semantic embeddings for article content.
- Discover contextually relevant images.
- Receive AI-assisted image relevance validation.
- Get image recommendations without manually searching large collections.

### For Administrators

- Secure administrator login.
- Protected admin dashboard.
- Upload and manage images.
- Process images and generate embeddings.
- Maintain a centralized image collection.
- Delete images when they are no longer needed.

### AI and Backend Capabilities

- Semantic image and article matching.
- Vector similarity search using PostgreSQL and pgvector.
- AI-powered article understanding.
- AI-assisted image relevance validation.
- Background image-processing jobs.
- Structured API validation and error handling.

## How It Works

1. **Article Submission:** A writer submits an article title and content.
2. **Article Understanding:** AI analyzes the content and extracts meaningful metadata.
3. **Embedding Generation:** The system converts the article into a semantic embedding.
4. **Image Retrieval:** The backend searches the image collection using vector similarity.
5. **Relevance Validation:** An AI-powered validation layer evaluates the relevance of retrieved images.
6. **Recommendations:** Relevant images are presented to the writer.

## System Architecture

```mermaid
flowchart TD
    A[Writer / Content Creator] --> B[React Frontend]
    B --> C[Nginx Reverse Proxy]
    C --> D[Node.js / Express Backend]

    D --> E[Article Understanding]
    E --> F[Metadata Extraction]
    F --> G[Article Embedding]

    G --> H[PostgreSQL + pgvector]
    H --> I[Image Retrieval]

    I --> J[AI Relevance Validation]
    J --> K[Image Recommendations]
    K --> B

    L[Administrator] --> M[Protected Admin Dashboard]
    M --> D
    D --> N[Image Upload and Processing]
    N --> O[Background Job Queue]
    O --> P[Image Processing and Embedding]
    P --> H
```

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Vector Search | pgvector |
| AI Integration | Google Gemini, Groq |
| Authentication | JWT, bcrypt |
| Background Jobs | pg-boss |
| File Uploads | Multer |
| Validation | Zod |
| Containerization | Docker, Docker Compose |
| Web Server / Reverse Proxy | Nginx |
| Deployment | AWS EC2 |
| Version Control | Git, GitHub |

## Project Structure

```text
image-intelligence-engine/
│
├── client/
│   ├── src/
│   │   ├── admin/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── Dockerfile
│   └── nginx.conf
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── workers/
│   └── server.js
│
├── uploads/
├── Dockerfile
├── compose.yaml
├── package.json
├── package-lock.json
└── .env.example
```

## API Endpoints

Base URL:

```text
http://localhost:3000
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Administrator login |

### Posts

These endpoints support the public article submission and image discovery workflow.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/posts` | Create a post and generate its embedding |
| GET | `/api/posts/:id` | Retrieve post details |
| POST | `/api/posts/:id/embedding` | Generate a post embedding |
| POST | `/api/posts/:id/match-images` | Find relevant images for a post |

### Images

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/images` | Retrieve image collection | Admin |
| GET | `/api/images/:id` | Retrieve image metadata | Public |
| GET | `/api/images/:id/file` | Retrieve image file | Public |
| POST | `/api/images/upload` | Upload an image | Admin |
| POST | `/api/images/:id/process` | Process an image | Admin |
| POST | `/api/images/:id/embedding` | Generate image embedding | Admin |
| DELETE | `/api/images/:id` | Delete an image | Admin |

Administrator-protected endpoints require valid authentication.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Docker
- Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/geom9876q-prog/image-intelligence-engine.git

cd image-intelligence-engine
```

### 2. Configure Environment Variables

Create your environment file:

```bash
cp .env.example .env
```

Update `.env` with your local database credentials, AI provider API keys, authentication secrets, administrator credentials, and other configuration required by the application.

Never commit your actual `.env` file or expose API keys and authentication secrets.

### 3. Run with Docker Compose

Build and start the application:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

The frontend is available at:

```text
http://localhost
```

The backend API is available internally through the Docker network and can be accessed locally on its configured port when running outside the production Compose configuration.

### 4. Stop the Application

```bash
docker compose down
```

To stop the application without removing the persistent database volume:

```bash
docker compose down
```

**Note:** Avoid using `docker compose down -v` unless you intentionally want to remove the database volume and its stored data.

## Docker Architecture

The application uses Docker Compose to run three main services:

| Service | Responsibility |
|---|---|
| Frontend | Serves the React application through Nginx |
| Backend | Handles APIs, authentication, AI services, and business logic |
| Database | Stores application data and vector embeddings using PostgreSQL and pgvector |

### Data Persistence

Docker volumes and bind mounts are used to preserve application data:

- `postgres_data`: Persistent PostgreSQL database storage.
- `./uploads`: Stores uploaded image files.

This ensures that database records and uploaded images are not lost simply because application containers are restarted or recreated.

## Deployment

The application is deployed on AWS EC2 using Docker Compose.

**Production URL:** http://imageintelligence.isroot.in

Deployment components:

- AWS EC2 for hosting.
- Docker and Docker Compose for containerization.
- PostgreSQL with pgvector for database and vector search.
- Nginx for frontend hosting and backend reverse proxy.
- Persistent storage for uploaded images and database records.
- A custom domain configured to point to the EC2 instance.

## Security Considerations

- Administrator authentication uses JWT.
- Passwords are hashed using bcrypt.
- Protected routes enforce administrator authorization.
- Environment variables are used for sensitive configuration.
- Backend and database services are not directly exposed to the public internet in the production Docker setup.
- Nginx acts as the public entry point and forwards API requests to the backend.
- Image uploads have configured file-size and MIME-type restrictions.

Organizations should also maintain appropriate image licensing records and verify usage rights before making images available to writers.

## Future Improvements

Potential areas for further development include:

- Image usage and licensing metadata.
- Image attribution and copyright tracking.
- Advanced relevance-ranking improvements.
- API rate limiting.
- Usage analytics and monitoring.
- Improved image search and filtering.
- HTTPS and additional production hardening.

## Author

**Geo Manuel G**

Computer Science and Engineering Student

GitHub: https://github.com/geom9876q-prog

## License

The project currently declares the ISC license in its package metadata. Refer to the repository's license information for applicable terms.
