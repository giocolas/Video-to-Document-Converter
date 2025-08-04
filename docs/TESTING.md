# Testing Strategy

The project implements a comprehensive testing strategy with multiple levels of tests.

## Unit Tests

Unit tests focus on testing individual components in isolation:

- **Service Tests**: Test business logic in service classes
- **Controller Tests**: Test API endpoints and request/response handling
- **Module Tests**: Test proper module configuration and dependency injection

### Running Unit Tests

```bash
# Run all unit tests
yarn test

# Run tests for a specific module/file
yarn test notes

# Run tests with coverage report
yarn test:cov
```

## End-to-End (E2E) Tests

E2E tests verify the behavior of the entire application stack, including:

- API endpoints
- Request validation
- Database interactions
- Error handling

### Running E2E Tests

```bash
# Run all e2e tests
yarn test:e2e

# Run e2e tests for a specific module/file
yarn test:e2e notes
```

## Testing Approach

### Mocking

The project uses Jest's mocking capabilities to isolate components during testing:

- Repository mocks for database operations
- Service mocks in controller tests
- Configuration mocks for environment variables

### Test Coverage

All new features should strive for high test coverage:

- Unit tests should cover all conditional branches
- E2E tests should cover main happy paths and critical error cases

The Notes module demonstrates 100% test coverage as an example of proper test implementation.

## Test Structure

Tests follow a common Arrange-Act-Assert pattern:

```typescript
// Arrange - Set up test data and mocks
const mockData = { /* test data */ };
repository.findOne.mockResolvedValue(mockData);

// Act - Call the method being tested
const result = await service.findOne('123');

// Assert - Verify the outcome
expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '123' } });
expect(result).toEqual(mockData);
``` 