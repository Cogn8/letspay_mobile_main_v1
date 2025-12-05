# Assets and Resources Guide

## Where to Save Resources

### 1. **Static Assets (Public Folder)**
Place files in the `public/` folder if you want to reference them directly by URL:

```
public/
  ├── logo.png
  ├── logo.svg
  ├── images/
  │   ├── splash-bg.jpg
  │   └── onboarding-icons/
  └── icons/
```

**Usage in code:**
```tsx
<img src="/logo.png" alt="Logo" />
```

### 2. **Imported Assets (src/assets/)**
Place files in `src/assets/` if you want to import them in your components:

```
src/
  └── assets/
      ├── images/
      │   ├── logo.png
      │   ├── logo.svg
      │   └── icons/
      └── fonts/
```

**Usage in code:**
```tsx
import logo from '@/src/assets/images/logo.png';
<img src={logo} alt="Logo" />
```

### 3. **Recommended Structure**
For this project, use:
- `public/` - For logos, icons, and images referenced by URL
- `src/assets/images/` - For images imported in components

## Current Logo Implementation
The app currently uses an SVG logo component (`LetsPayLogo`). To replace it with an image:

1. Save your logo to `public/logo.png` or `src/assets/images/logo.png`
2. Update the `LetsPayLogo` component to use the image instead of SVG

