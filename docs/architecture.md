# Boilerplate Architecture Reference

## Overview

Monorepo: Django backend + React web + React Native mobile + shared TypeScript package.

---

## Tech Stack

**Backend:** Django 5, DRF, PostgreSQL 16, SimpleJWT, drf-spectacular, Poetry, Docker
**Frontend:** React 19, TypeScript 5.9, Vite 7, TailwindCSS 4, shadcn/ui, react-hook-form + zod, react-router-dom 7
**Mobile:** React Native (Expo)
**Shared:** openapi-fetch, auto-generated OpenAPI types
**Monorepo:** pnpm workspaces

---

## Project Structure

```
project/
├── apps/
│   ├── web/                        # React SPA (Vite, port 3000)
│   │   └── src/
│   │       ├── components/
│   │       │   ├── RenderRemoteData/index.tsx   # Generic RemoteData renderer
│   │       │   └── ui/                          # shadcn/ui (button, card, input, label, separator, spinner)
│   │       ├── hooks/
│   │       │   ├── useService.ts    # Data fetching (useService) + mutations (useMutation)
│   │       │   └── useDebounce.ts   # Debounce hook
│   │       ├── layouts/
│   │       │   ├── AuthLayout/      # Unauthenticated pages layout
│   │       │   └── MainLayout/      # Main layout (header, footer, auth state)
│   │       ├── lib/
│   │       │   ├── remote-data.ts   # RemoteData ADT (NotAsked|Loading|Success|Failure)
│   │       │   └── utils.ts         # cn() helper for classnames
│   │       ├── pages/               # Each page: index.tsx + hooks.ts + types.ts
│   │       ├── services/
│   │       │   ├── api.ts           # API client instance
│   │       │   └── auth.ts          # Auth methods (login, register, getMe)
│   │       ├── router.tsx           # react-router-dom routes
│   │       └── main.tsx
│   └── mobile/                      # Expo React Native
├── packages/
│   └── shared/                      # @boilerplate/shared
│       └── src/
│           ├── api-types.ts         # Auto-generated from OpenAPI (DO NOT EDIT)
│           ├── api-client.ts        # openapi-fetch client with JWT refresh middleware
│           ├── constants.ts         # Shared constants
│           └── index.ts             # Re-exports types + client + constants
├── api/                             # Django REST API app
│   ├── views.py
│   ├── serializers.py
│   └── urls.py
├── users/                           # Django users app
│   ├── models.py
│   └── management/commands/seed_data.py
├── config/                          # Django project config
│   ├── settings.py
│   └── urls.py
├── compose.yml                      # Docker: web + db
├── Dockerfile                       # Python 3.11, Poetry
├── entrypoint.sh                    # migrate + collectstatic + gunicorn
├── Makefile
├── pyproject.toml
├── package.json                     # Root monorepo
└── pnpm-workspace.yaml
```

---

## Dev Commands (Makefile)

```bash
make up                 # Start Docker (Django + PostgreSQL)
make down               # Stop
make migrate            # Run migrations
make makemigrations     # Create migrations (alias: make mm)
make seed               # Seed test data
make shell              # Django shell
make db-shell           # PostgreSQL shell
make dev-web            # Start Vite dev server (port 3000)
make generate-types     # Generate TS types from OpenAPI schema
make lint               # ESLint
```

---

## Docker

```yaml
# compose.yml
services:
  db:   # postgres:16-alpine, port 5432, healthcheck
  web:  # python:3.11-slim + poetry, port 8000, depends on db
```

`entrypoint.sh`: wait for db → migrate → collectstatic → createsuperuser (if env) → gunicorn.

---

## Type-Safe API Client

### How It Works

1. Backend exposes OpenAPI schema at `/api/schema/`
2. `make generate-types` runs `openapi-typescript` → generates `packages/shared/src/api-types.ts`
3. `openapi-fetch` client uses these types for full inference on paths, params, body, response

### Shared Client (`packages/shared/src/api-client.ts`)

```typescript
import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./api-types";

export function createApiClient(options: ApiClientOptions) {
    const client = createClient<paths>({ baseUrl: options.baseUrl });

    const authMiddleware: Middleware = {
        async onRequest({ request }) {
            const token = options.getAccessToken?.();
            if (token) request.headers.set("Authorization", `Bearer ${token}`);
            return request;
        },
        async onResponse({ response, request }) {
            if (response.status === 401 && options.getAccessToken?.()) {
                // refresh token, retry request
            }
            return response;
        },
    };

    client.use(authMiddleware);
    return client;
}
```

### Web App Instance (`services/api.ts`)

```typescript
import { createApiClient } from "@boilerplate/shared";

export const api = createApiClient({
    baseUrl: "http://localhost:8000",   // no /api — paths already include it
    getAccessToken:  () => localStorage.getItem("access_token"),
    setAccessToken:  (t) => localStorage.setItem("access_token", t),
    getRefreshToken: () => localStorage.getItem("refresh_token"),
    clearTokens:     () => { localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token"); },
});
```

### Usage — All Methods

```typescript
api.GET("/api/items/", { params: { query: { search: "foo" } } })
api.GET("/api/items/{id}/", { params: { path: { id: 42 } } })
api.POST("/api/items/", { body: { name: "bar" } })
api.PATCH("/api/items/{id}/", { params: { path: { id: 42 } }, body: { name: "baz" } })
api.DELETE("/api/items/{id}/", { params: { path: { id: 42 } } })
```

### Type Re-exports (`packages/shared/src/index.ts`)

```typescript
import type { components } from "./api-types";
export type User = components["schemas"]["User"];
// add more as needed
export { createApiClient, ApiError } from "./api-client";
export * from "./constants";
```

### URL Convention

Backend base: `http://localhost:8000`. All API paths in OpenAPI start with `/api/`. Frontend `baseUrl` has no `/api` suffix to avoid duplication.

---

## Page Convention

Every page: `index.tsx` (UI) + `hooks.ts` (logic) + `types.ts` (types/schemas).

```typescript
// types.ts — re-export shared types + local zod schemas
export type { Item } from "@boilerplate/shared";
export const itemFormSchema = z.object({ name: z.string().min(1) });
export type ItemFormData = z.infer<typeof itemFormSchema>;

// hooks.ts — business logic, returns data + handlers
export function useItemsPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const filter = searchParams.get("filter") || undefined;

    const [itemsData, { refetch }] = useService(
        () => api.GET("/api/items/", { params: { query: { filter } } }),
        { deps: [filter] },
    );
    return { itemsData, filter, setFilter, refetch };
}

// index.tsx — UI only
export function ItemsPage() {
    const { itemsData, filter } = useItemsPage();
    return (
        <RenderRemoteData remoteData={itemsData} renderLoading={() => <PageSpinner />}>
            {(items) => <ItemList items={items} />}
        </RenderRemoteData>
    );
}
```

---

## RemoteData Pattern

Discriminated union for async state. Prevents invalid combinations (loading + error).

```typescript
type RemoteData<S, F> = NotAsked | Loading | Success<S> | Failure<F>;
```

Constructors: `notAsked`, `loading`, `success(data)`, `failure(error)`.
Guards: `isNotAsked()`, `isLoading()`, `isSuccess()`, `isFailure()`.
Utilities: `fold()`, `mapSuccess()`, `getOrElse()`.

### useService — Queries

Auto-fetches when `deps` change. Returns `[RemoteData, { refetch, reset }]`.

```typescript
const [data, { refetch }] = useService(
    () => api.GET("/api/items/", { params: { query: { search } } }),
    { deps: [search], skip: false },
);
```

### useMutation — Mutations

Manual execution. Returns `[RemoteData, { execute, reset }]`.

```typescript
const [state, { execute }] = useMutation((body: FormData) =>
    api.POST("/api/items/", { body }),
);
const result = await execute(formData); // T | undefined
```

### RenderRemoteData

```tsx
<RenderRemoteData remoteData={data} renderLoading={() => <PageSpinner />}>
    {(items) => <Content items={items} />}
</RenderRemoteData>
```

---

## Authentication

### Backend (Django)

```python
# settings.py
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework_simplejwt.authentication.JWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
}
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=1),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}
```

### Auth Endpoints

| Method | Endpoint | Auth | Response |
|--------|----------|------|----------|
| POST | `/api/auth/register/` | No | `{ user, tokens: { access, refresh } }` |
| POST | `/api/auth/login/` | No | `{ user, tokens: { access, refresh } }` |
| POST | `/api/auth/token/refresh/` | No | `{ access }` |
| GET | `/api/auth/me/` | Yes | User object |
| PATCH | `/api/auth/me/` | Yes | Updated user |

### Auth Views (Django)

```python
class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        return Response({"user": MeSerializer(user).data, "tokens": tokens}, status=201)

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = authenticate(request, username=data["email"], password=data["password"])
        if not user:
            return Response({"detail": "Invalid credentials"}, status=401)
        tokens = get_tokens_for_user(user)
        return Response({"user": MeSerializer(user).data, "tokens": tokens})

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(MeSerializer(request.user).data)

    def patch(self, request):
        serializer = MeUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(MeSerializer(request.user).data)
```

### Frontend Auth Service (`services/auth.ts`)

```typescript
export const authService = {
    login: async (data: { email: string; password: string }) => {
        const { data: result, error } = await api.POST("/api/auth/login/", { body: data });
        if (error || !result) throw error || new Error("Login failed");
        return result as unknown as AuthResponse;  // cast needed: OpenAPI schema missing tokens
    },
    register: async (data) => { /* same pattern */ },
    getMe: () => api.GET("/api/auth/me/"),
};

export function saveTokens(response: AuthResponse) {
    localStorage.setItem("access_token", response.tokens.access);
    localStorage.setItem("refresh_token", response.tokens.refresh);
}
```

### Auth State (`MainLayout/hooks.ts`)

```typescript
export function useMainLayout() {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem("access_token"));

    useEffect(() => {
        if (!localStorage.getItem("access_token")) return;
        authService.getMe().then(({ data, error }) => {
            if (data) { setUser(data); setIsAuthenticated(true); }
            else { clearTokens(); setIsAuthenticated(false); }
        });
    }, []);

    const handleLogout = () => { clearTokens(); setUser(null); setIsAuthenticated(false); navigate("/"); };
    return { user, isAuthenticated, handleLogout };
}
```

---

## Form Management

All forms: `react-hook-form` + `zod` + `@hookform/resolvers`.

```typescript
// types.ts
export const formSchema = z.object({
    name: z.string().min(1, "Required").max(150),
    email: z.string().email("Invalid email"),
});
export type FormData = z.infer<typeof formSchema>;

// Component
const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "" },
});

<form onSubmit={handleSubmit(onSubmit)}>
    <Input {...register("name")} />
    {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
    <Button type="submit" disabled={!isDirty}>Save</Button>
</form>
```

---

## Routing

```typescript
// router.tsx
export const router = createBrowserRouter([
    {
        element: <MainLayout />,     // header + footer + auth state
        children: [
            { path: "/", element: <HomePage /> },
            // add protected pages here
        ],
    },
    {
        element: <AuthLayout />,     // minimal layout for auth pages
        children: [
            { path: "/login", element: <LoginPage /> },
            { path: "/register", element: <RegisterPage /> },
            { path: "/forgot-password", element: <ForgotPasswordPage /> },
            { path: "/reset-password", element: <ResetPasswordPage /> },
        ],
    },
]);
```

---

## Key Dependencies

### Python (pyproject.toml)
```
Django ^5.0, djangorestframework, djangorestframework-simplejwt,
drf-spectacular, django-cors-headers, django-filter, django-allauth,
psycopg2-binary, gunicorn, whitenoise
```

### Root (package.json)
```
openapi-typescript (devDep) — generates api-types.ts
```

### Web App (apps/web/package.json)
```
react 19, react-dom, react-router-dom 7, react-hook-form 7, zod 4,
@hookform/resolvers, lucide-react, class-variance-authority, clsx,
tailwind-merge, tailwindcss 4, @boilerplate/shared (workspace:*)
```

### Shared (packages/shared/package.json)
```
openapi-fetch 0.13
```

---

## Conventions

- All dates/times in **UTC**
- URL search params for filters (`useSearchParams`)
- Loading: `<PageSpinner />` (no skeletons)
- Types: always from auto-generated `@boilerplate/shared`, never manual duplicates
- Imports: local (`./types`) before absolute (`@/hooks/...`)
- Pages: `index.tsx` (UI) + `hooks.ts` (logic) + `types.ts` (schemas)
- Public endpoints: `permission_classes = [AllowAny]`
- Protected endpoints: `permission_classes = [IsAuthenticated]`
