# Docker Setup

This document describes how to run the NestJS application using Docker for both development and testing purposes.

## Development Environment

The development environment is configured to provide hot-reloading capabilities, allowing you to edit code on your host machine and see changes immediately reflected in the running application.

### Configuration Files

- **Dockerfile.dev**: Contains the Docker image configuration for development
- **.dockerignore**: Specifies which files should be excluded from the Docker build context
- **.env**: Environment variables used by the Docker Compose files

### Accessing the Application

- **API**: http://localhost:(PORT from .env or default 3000)
- **Swagger Documentation**: http://localhost:(PORT from .env or default 3000)/api/docs

### Development Environment Details

The development setup includes:

- **Node.js 22 Alpine** as the base image
- **Hot-reloading** via the `yarn start:dev` command
- **Environment variables** from .env file with sensible defaults

## Production Environment

The production environment is optimized for size and performance, using a multi-stage build process to create a minimal Docker image.

### Configuration Files

- **Dockerfile**: Contains the multi-stage build configuration for production
- **.env**: Environment variables used by the Docker Compose files

### Using Environment Variables

Both development and production environments use environment variables from the .env file with fallback default values. You can:

1. Create a .env file based on .env.example
2. Override specific variables in the .env file
3. Pass variables directly via the command line:

```bash
PORT=5000 SWAGGER_ENABLED=false
```

### Accessing the Production Application

- **API**: http://localhost:(PORT from .env or default 3000)

### Production Environment Details

The production setup includes:

- **Multi-stage build** process to minimize image size
- **Node.js 22 Alpine** as the base image
- **Only production dependencies** are installed
- **Pre-built application** for optimal performance
- **Disabled Swagger** by default for security
- **Restart policy** to ensure services restart automatically after failures
- **Environment variables** from .env file with sensible defaults

### Production Dockerfile Structure

The production Dockerfile follows a multi-stage build approach:

1. **Build Stage**:
   - Installs all dependencies (including devDependencies)
   - Builds the application into the `dist` directory

2. **Production Stage**:
   - Starts from a fresh Node.js Alpine image
   - Installs only production dependencies
   - Copies only the necessary files from the build stage
   - Sets up the runtime environment

This approach significantly reduces the final image size by excluding:
- Development dependencies
- Source code files
- Build tools
- Temporary files

### Hot Reload Not Working

If hot reloading is not functioning:

1. Check if the file watchers are working in the container logs
2. Ensure your host system supports inotify events properly