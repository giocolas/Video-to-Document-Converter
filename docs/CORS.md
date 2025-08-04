# CORS Configuration

This document explains how Cross-Origin Resource Sharing (CORS) is implemented in the NestJS Boilerplate and how to configure it for your needs.

## What is CORS?

Cross-Origin Resource Sharing (CORS) is a security feature implemented by browsers that restricts web pages from making requests to a domain different from the one that served the web page. This is a security measure to prevent malicious websites from accessing sensitive data on other domains without permission.

CORS works by adding HTTP headers that tell browsers to allow a web application running at one origin (domain) to access resources from a different origin.

## Why is CORS needed?

CORS is necessary when your frontend application (e.g., a React, Angular, or Vue app) is hosted on a different domain than your API backend. Without proper CORS configuration, the browser will block these requests, leading to errors like:

```
Access to fetch at 'https://api.example.com/data' from origin 'https://app.example.com' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## CORS in NestJS Boilerplate

The NestJS Boilerplate has built-in CORS support that can be configured through environment variables:

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `CORS_ENABLED` | Enable or disable CORS | `false` |
| `CORS_ORIGINS` | Comma-separated list of allowed origins or `*` for all origins | `*` |

### Configuration Example

In your `.env` file:

```
# Enable CORS with specific origins (recommended for production)
CORS_ENABLED=true
CORS_ORIGINS=http://localhost:3000,https://example.com,https://www.example.com

# OR allow all origins (NOT recommended for production)
CORS_ENABLED=true
CORS_ORIGINS=*
```

### Security Warning About Wildcard Origins

When you set `CORS_ORIGINS=*`, you are configuring your API to accept requests from any domain on the internet. This is a significant security risk in production environments, as it:

1. Increases the attack surface for Cross-Site Request Forgery (CSRF) attacks
2. Makes your API accessible to potentially malicious websites
3. Violates the principle of least privilege

If `CORS_ORIGINS=*` is detected when the application starts with CORS enabled, a prominent warning message will be displayed using the NestJS Logger:

```
[Bootstrap] [warn] 

 SECURITY WARNING 
┌────────────────────────────────────────────────────────────────────────┐
│ You have configured CORS to allow requests from ANY origin (*)         │
│ This is a significant security risk in production environments.        │
│ It is strongly recommended to specify explicit allowed origins instead.│
└────────────────────────────────────────────────────────────────────────┘
Learn more: https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html
────────────────────────────────────────────────────────────────────────────

```

You should always configure CORS to only allow the specific origins that need access to your API. For more information, refer to the [OWASP CORS Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html).

## How It Works

When the application starts, it reads the CORS configuration from environment variables and sets up the appropriate CORS headers:

1. If `CORS_ENABLED` is `true`, CORS middleware is enabled (it's disabled by default for security)
2. If `CORS_ORIGINS` is `*`, requests from any origin are allowed (with a security warning)
3. If `CORS_ORIGINS` is a comma-separated list, only requests from the specified origins are allowed

The implementation can be found in `src/main.ts`:

```typescript
// Setup CORS if enabled
if (corsEnabled) {
  const origins = corsOrigins === '*' ? '*' : corsOrigins.split(',');
  
  // Show a warning if wildcard origins are used
  if (corsOrigins === '*') {
    logger.warn(`
    
 SECURITY WARNING 
┌────────────────────────────────────────────────────────────────────────┐
│ You have configured CORS to allow requests from ANY origin (*)         │
│ This is a significant security risk in production environments.        │
│ It is strongly recommended to specify explicit allowed origins instead.│
└────────────────────────────────────────────────────────────────────────┘
Learn more: https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html
────────────────────────────────────────────────────────────────────────────

`);
  }
  
  app.enableCors({
    origin: origins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    credentials: true,
  });
}
```

## Common CORS Headers

When CORS is properly configured, the following headers are added to API responses:

- `Access-Control-Allow-Origin`: Specifies which origins can access the resource
- `Access-Control-Allow-Methods`: Specifies which HTTP methods are allowed
- `Access-Control-Allow-Headers`: Specifies which headers can be used in the request
- `Access-Control-Allow-Credentials`: Specifies whether cookies can be included in the request

## Testing CORS Configuration

You can test if your CORS configuration is working by:

1. Starting your API server with the appropriate CORS settings
2. Using a tool like cURL or Postman to send a request with an `Origin` header:

```bash
curl -H "Origin: http://example.com" --verbose \
  http://localhost:4004/api/v1/some-endpoint
```

3. Check the response headers for `Access-Control-Allow-Origin`

## Troubleshooting

### CORS errors in browser console

If you see CORS errors in your browser console:

1. Verify that `CORS_ENABLED` is set to `true`
2. Check that the origin of your frontend application is included in `CORS_ORIGINS`
3. For development, you can temporarily set `CORS_ORIGINS=*` to rule out origin-specific issues
4. Remember that CORS is enforced by browsers, so the same request might work in Postman but fail in a browser

### Preflight requests failing

For complex requests (non-GET with custom headers), browsers send a preflight OPTIONS request. If this fails, check:

1. Your API server correctly handles OPTIONS requests
2. The appropriate headers are included in the response to OPTIONS requests
3. Your API gateway or proxy (if any) is not blocking OPTIONS requests

## Security Considerations

While CORS is a security mechanism, overly permissive CORS settings can reduce its effectiveness:

- Avoid using `*` for `CORS_ORIGINS` in production environments
- Only include the specific origins that need access to your API
- Consider using environment-specific CORS configurations (e.g., more restrictive in production)
- CORS is disabled by default in this boilerplate for security reasons; only enable it when needed

## Additional Resources

- [MDN Web Docs: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [NestJS CORS Documentation](https://docs.nestjs.com/security/cors)
- [OWASP CORS Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html) 