# Environment Variables Setup

## Quick Setup

1. Create a `.env` file in the project root (copy from `.env.example` if available)

2. Add the following variables:

```bash
# Your web portal API base URL
VITE_API_BASE_URL=https://api.letspay.gh/api/v1

# Gemini API Key (for financial tips)
GEMINI_API_KEY=your_gemini_api_key_here
```

## Configuration Details

### VITE_API_BASE_URL

This is the base URL for your web portal's backend API.

**Examples:**
- Production: `https://api.letspay.gh/api/v1`
- Staging: `https://staging-api.letspay.gh/api/v1`
- Local Development: `http://localhost:8000/api/v1`

**Important Notes:**
- Must include the protocol (`http://` or `https://`)
- Should include the full path to your API (including `/api/v1` if applicable)
- No trailing slash needed (it's automatically handled)
- Use HTTPS in production for security

### GEMINI_API_KEY

Required for the financial tips feature. Get your key from [Google AI Studio](https://makersuite.google.com/app/apikey).

### Alternative: API_BASE_URL

You can also use `API_BASE_URL` instead of `VITE_API_BASE_URL`:
```bash
API_BASE_URL=https://api.letspay.gh/api/v1
```

Both will work, but `VITE_API_BASE_URL` is preferred as it follows Vite's naming convention.

## Security Best Practices

1. **Never commit `.env` files** - They should be in `.gitignore`
2. **Use different URLs for different environments**:
   - Development: `http://localhost:8000/api/v1`
   - Staging: `https://staging-api.letspay.gh/api/v1`
   - Production: `https://api.letspay.gh/api/v1`
3. **Keep API keys secret** - Don't share them publicly
4. **Use environment-specific files**:
   - `.env.development` for local development
   - `.env.production` for production builds

## Verifying Configuration

After setting up your `.env` file, restart your development server:

```bash
npm run dev
```

Check the browser console to verify the API URL is being loaded correctly. You can also add a temporary log in your code:

```typescript
console.log('API URL:', process.env.VITE_API_BASE_URL);
```

## Troubleshooting

**API calls not working?**
- Check that `VITE_API_BASE_URL` is set correctly
- Ensure there's no trailing slash in the URL
- Verify CORS is configured on your backend
- Check browser console for network errors

**Environment variables not loading?**
- Make sure the `.env` file is in the project root
- Restart the dev server after changing `.env`
- Variables must start with `VITE_` to be exposed to the client

**Production build not using correct URL?**
- Set the environment variable during build: `VITE_API_BASE_URL=https://api.letspay.gh/api/v1 npm run build`
- Or use environment-specific files: `.env.production`

