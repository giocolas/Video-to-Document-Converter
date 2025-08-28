# Video to Document Converter

A powerful NestJS-based API that transforms video transcripts (SRT files) into structured documentation using AI-powered analysis. This application leverages OpenAI's capabilities to intelligently segment, analyze, and document meeting transcripts and video content.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Development](#development)
- [Testing](#testing)
- [Docker](#docker)
- [Contributing](#contributing)
- [Documentation](#documentation)

## Features

### 🎥 SRT Processing

- **Multiple Input Formats**: Supports both JSON and plain text SRT content
- **Smart Segmentation**: AI-powered topic detection and content segmentation
- **Language Detection**: Automatic language identification for multilingual content
- **Vocabulary Support**: Optional technical vocabulary integration for context-aware processing

### 🤖 AI-Powered Analysis

- **OpenAI Integration**: Leverages GPT models for intelligent content analysis
- **Flexible Prompt System**: Modular prompt templates for different use cases
- **Embeddings Support**: Vector-based content similarity and clustering
- **Multiple Processing Modes**: One-shot, chunked, and refined processing strategies

### 🛠 Developer Experience

- **Comprehensive API**: RESTful endpoints with full Swagger documentation
- **Type Safety**: Full TypeScript implementation with validation
- **Testing Suite**: Unit testing with coverage reporting
- **Docker Ready**: Production and development containerization
- **Environment Validation**: Joi-based configuration validation

## Architecture

The application is built using a modular NestJS architecture with the following core modules:

```
src/
├── health/          # Health check endpoints
├── openai/          # OpenAI service integration
│   ├── controllers/ # API endpoints for completions, embeddings, images
│   ├── dto/         # Data transfer objects
│   └── services/    # Business logic for AI operations
├── prompts/         # Prompt template management
├── srt/             # SRT file processing
│   ├── controllers/ # SRT processing endpoints
│   ├── dto/         # SRT-specific data structures
│   ├── services/    # SRT parsing and analysis logic
│   └── utils/       # Utility functions
└── main.ts          # Application bootstrap
```

## Quick Start

### Prerequisites

- Node.js 18+ or Docker
- OpenAI API key
- Yarn package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd video-to-doc
   ```

2. **Install dependencies**

   ```bash
   yarn install
   ```

3. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your OpenAI API key and other settings
   ```

4. **Start the application**

   ```bash
   # Development mode
   yarn start:dev

   # Production mode
   yarn build
   yarn start:prod
   ```

5. **Access the API**
   - API: `http://localhost:3000`
   - Swagger Documentation: `http://localhost:3000/api/docs`

## API Documentation

### Core Endpoints

#### SRT Processing

- `POST /srt/index` - Process SRT content and generate structured documentation
  - Supports `application/json` and `text/plain` content types
  - Optional vocabulary integration for technical content

#### OpenAI Integration

- `POST /openai/completions` - Generate AI text completions
- `POST /openai/embeddings` - Create text embeddings
- `POST /openai/prompt` - Generate a prompt using template with variables

#### Prompt Management

- `GET /prompts` - List available prompt templates
- `GET /prompts/:name` - Retrieve specific prompt template

#### Health Monitoring

- `GET /health` - Application health status

For detailed API documentation, visit the Swagger UI at `/api/docs` when the application is running.

## Configuration

The application uses environment variables for configuration. See the [Environment Variables Documentation](docs/ENV.md) for complete details.

### Key Configuration Options

| Variable          | Description             | Default       |
| ----------------- | ----------------------- | ------------- |
| `NODE_ENV`        | Application environment | `development` |
| `PORT`            | Server port             | `3000`        |
| `OPENAI_API_KEY`  | OpenAI API key          | Required      |
| `OPENAI_HOST`     | OpenAI API host         | Required      |
| `SWAGGER_ENABLED` | Enable Swagger UI       | `true`        |
| `CORS_ENABLED`    | Enable CORS             | `false`       |

## Development

### Development Setup

```bash
# Start in development mode with hot-reload
yarn start:dev

# Start in debug mode
yarn start:debug

# Format code
yarn format

# Lint code
yarn lint
```

### Code Quality

The project includes several tools to maintain code quality:

- **ESLint**: Code linting with customizable rules
- **Prettier**: Code formatting
- **Husky**: Git hooks for pre-commit checks
- **Commitizen**: Standardized commit messages
- **Standard Version**: Automated changelog generation

### Making Commits

Use the interactive commit tool for consistent commit messages:

```bash
yarn commit
```

This follows [Conventional Commits](https://www.conventionalcommits.org/) standards.

## Testing

The project includes comprehensive testing strategies:

### Running Tests

```bash
# Unit tests
yarn test

# Unit tests with coverage
yarn test:cov

# E2E tests
yarn test:e2e

# Watch mode
yarn test:watch
```

### Testing Strategy

- **Unit Tests**: Service and controller logic testing
- **Integration Tests**: Module interaction testing
- **E2E Tests**: Full application workflow testing

For detailed testing information, see [Testing Documentation](docs/TESTING.md).

## Docker

```bash
# Build image
docker build -t video-to-doc .

# Run container
docker run -p 3000:3000 --env-file .env video-to-doc
```

For complete Docker setup instructions, see [Docker Documentation](docs/DOCKER.md).

## Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**
3. **Follow coding standards** (ESLint, Prettier)
4. **Write tests** for new functionality
5. **Use conventional commits** (`yarn commit`)
6. **Submit a pull request**

### Development Workflow

1. Ensure all tests pass: `yarn test`
2. Verify linting: `yarn lint`
3. Check formatting: `yarn format`
4. Run E2E tests: `yarn test:e2e`

## Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[CORS Configuration](docs/CORS.md)** - Cross-origin resource sharing setup
- **[Docker Setup](docs/DOCKER.md)** - Containerization and deployment
- **[Environment Variables](docs/ENV.md)** - Configuration and validation
- **[Git Guidelines](docs/GIT.md)** - Commit standards and workflow
- **[Swagger Documentation](docs/SWAGGER.md)** - API documentation setup
- **[SRT Endpoint Usage](docs/SRT_ENDPOINT_USAGE.md)** - SRT processing examples
- **[Testing Strategy](docs/TESTING.md)** - Testing approaches and best practices

## License

This project is licensed under the MIT License.

## Support

For questions or issues:

1. Check the [documentation](docs/)
2. Review existing [issues](../../issues)
3. Create a new issue with detailed information

---

Built with ❤️ using [NestJS](https://nestjs.com)
