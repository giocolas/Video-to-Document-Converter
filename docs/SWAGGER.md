# Swagger Documentation

This project uses Swagger for API documentation via `@nestjs/swagger`.

For detailed documentation, see [NestJS OpenAPI/Swagger official documentation](https://docs.nestjs.com/openapi/introduction).

## Access

- Default URL: `http://localhost:3000/api/docs`
- Enabled by default in development environment only

## Configuration

Configure Swagger using environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `SWAGGER_ENABLED` | Enable/disable Swagger UI | `true` in development, `false` otherwise |
| `SWAGGER_URI` | Custom endpoint path | `/api/docs` |

Example in `.env`:
```
SWAGGER_ENABLED=true
SWAGGER_URI=/documentation
```

## Using Swagger Decorators

Document your endpoints using decorators:

```typescript
// Controller level
@ApiTags('users')
@Controller('users')
export class UsersController {
  
  // Endpoint level
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'List of users' })
  @Get()
  findAll() {
    // ...
  }
}
```

Common decorators:
- `@ApiTags()` - Group endpoints
- `@ApiOperation()` - Describe endpoint purpose
- `@ApiResponse()` - Document response options
- `@ApiProperty()` - Document DTO properties 