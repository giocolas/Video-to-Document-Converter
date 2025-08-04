# Environment Variable Validation

This project uses Joi for environment variable validation via the NestJS `ConfigModule`.

## Implementation

The environment variable validation is set up in:
- `src/main.env.ts` - Contains the validation schema
- `src/app.module.ts` - Configures validation with ConfigModule

## Validation Rules

| Variable | Validation | Default |
|----------|------------|---------|
| `NODE_ENV` | Must be one of: `development`, `production`, `test` | `development` |
| `PORT` | Must be a number | `3000` |
| `SWAGGER_ENABLED` | Must be a boolean | `true` |
| `SWAGGER_URI` | Must be a string | `/api/docs` |

## Error Handling

If any environment variable fails validation, the application will fail to start with a clear error message. This ensures your application never runs with invalid configuration.

The validation is configured to show all validation errors at once (`abortEarly: false`), rather than failing on the first error. This provides comprehensive feedback about all configuration issues that need to be fixed, making it easier to correct multiple problems in one go.

## Example Error

```
Error: Config validation error: "PORT" must be a number, "NODE_ENV" must be one of [development, production, test]
```

## Adding New Variables

To add a new environment variable:

1. Add it to `.env` and `.env.example` files
2. Add validation rules in `src/main.env.ts`
3. Add the type to the `EnvironmentVariables` interface in the same file