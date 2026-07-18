# DecorAI Frontend — Initial Context for AI Assistants

This document provides a complete architectural overview of the DecorAI Angular frontend. Any AI assistant should read this file FIRST before making changes.

## 1. Project Overview

An **Angular 21** SPA for an AI-powered interior design platform. Users register/login, create rooms (single/double/marquee), upload photos, and generate AI design suggestions via a Claude-powered backend.

**Tech Stack:** Angular 21.2, TypeScript 5.9, RxJS 7.8, Angular CLI 21.2

---

## 2. Architecture

### Module Pattern (not Standalone)
The app uses **NgModule-based architecture** (not standalone components). All components are declared in `AppModule`.

### HTTP Client
Uses Angular 21's functional interceptor pattern via `provideHttpClient(withInterceptors([...]))` instead of the traditional `HttpClientModule`. The interceptor (`authInterceptor`) handles:
1. Attaching JWT `Authorization` header
2. Automatic token refresh on 401 responses

### Routing
Routes defined in `AppRoutingModule`:

| Path | Component | Guard |
|---|---|---|
| `/` | Redirect → `/dashboard` | — |
| `/login` | `LoginComponent` | — |
| `/register` | `RegisterComponent` | — |
| `/dashboard` | `DashboardComponent` | `AuthGuard` |
| `/rooms/new` | `NewRoomComponent` | `AuthGuard` |
| `/rooms/:id` | `RoomDetailComponent` | `AuthGuard` |
| `**` | Redirect → `/dashboard` | — |

---

## 3. Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── navbar/             # Top navigation bar
│   ├── guards/
│   │   └── auth.guard.ts       # Route guard (checks auth_token in localStorage)
│   ├── models/
│   │   ├── auth.model.ts       # LoginRequest/Response, RegisterRequest, RefreshTokenRequest
│   │   ├── room.model.ts       # RoomCreateDto/ResponseDto, RoomType, CeilingType
│   │   ├── chat.model.ts       # ChatCreateDto/ResponseDto, CRUD responses
│   │   ├── message.model.ts    # ChatMessageCreateDto/ResponseDto
│   │   └── image.model.ts      # ImageCreateDto/ResponseDto
│   ├── pages/
│   │   ├── login/              # Login form (email + password)
│   │   ├── register/           # Registration form (name + email + password)
│   │   ├── dashboard/          # Room listing with cards
│   │   ├── new-room/           # 3-step room creation + AI design generation
│   │   └── room-detail/        # Claude-like chat interface
│   ├── services/
│   │   ├── auth.service.ts     # Login, register, token refresh, revoke
│   │   ├── room.service.ts     # Room CRUD
│   │   ├── chat.service.ts     # Chat + ChatMessage CRUD
│   │   └── design.service.ts   # POST /api/design/generate
│   ├── app.component.*         # Root component (navbar + router-outlet)
│   ├── app.module.ts           # NgModule with all declarations
│   ├── app-routing.module.ts   # Routes
│   └── auth.interceptor.ts     # Functional HTTP interceptor (JWT + refresh)
├── environments/
│   ├── environment.ts          # Dev: http://localhost:5162
│   └── environment.prod.ts     # Prod: /api
├── index.html
├── main.ts                     # Platform bootstrap (AppModule)
├── styles.css                  # Global reset + base styles
└── polyfills.ts
```

---

## 4. Authentication Flow

### Token Storage (localStorage)
| Key | Value |
|---|---|
| `auth_token` | JWT (20 min expiry) |
| `refresh_token` | Refresh token (7 day expiry, single-use, revocable) |

### Login
```
LoginComponent → AuthService.login() → POST /api/auth/login
    ↓
Stores token + refreshToken in localStorage
    ↓
Redirects to /dashboard
```

### Token Refresh (Automatic — via Interceptor)
```
Request → 401 Unauthorized → authInterceptor catches error
    ↓
AuthService.refreshToken(token, refreshToken) → POST /api/auth/refresh
    ↓
On success: stores new tokens → retries original request
On failure: AuthService.logout() → redirect to /login
```

### Logout
```
Navbar → AuthService.logout()
    ↓
POST /api/auth/revoke (revoke server-side refresh tokens)
    ↓
localStorage.removeItem('auth_token')
localStorage.removeItem('refresh_token')
    ↓
Redirect to /login
```

### Route Guard (AuthGuard)
Checks `localStorage.getItem('auth_token')` exists. Redirects to `/login` if missing.

---

## 5. Pages & Components

### 5.1 Login (`/login`)
- Form with email/password fields
- Calls `AuthService.login()`
- On success → `/dashboard`
- On error → displays server error message
- Link to `/register`

### 5.2 Register (`/register`)
- Form with name/email/password/confirm password
- Client-side validation (passwords match, all fields required)
- Calls `AuthService.register()`
- On success → `/login?registered=true`
- On error → displays server error message

### 5.3 Dashboard (`/dashboard`)
- Displays all rooms as cards in a grid
- Each card shows:
  - Room type icon (🏠 Single / 🏘️ Double / ⛺ Marquee)
  - Room name
  - Type badge + Ceiling badge (if marquee)
  - Dimensions (monospace purple text)
  - Chat count
  - Creation date
- "New Design" button → `/rooms/new`
- Click card → `/rooms/:id`
- Delete button (trash icon) per card with confirmation

### 5.4 New Room (`/rooms/new`) — 3-Step Flow

**Step 1: Room Type Selection**
- 3 cards: Single Room, Double Room, Event Marquee
- Visual selection with icons + descriptions

**Step 2: Dynamic Form**

| Room Type | Fields |
|---|---|
| **HomeSingle** | RoomName, Style, Length, Width, Height, Unit |
| **HomeDouble** | Room1 (Name + L/W/H) + Room2 (Name + L/W/H), Style, Unit |
| **Marquee** | RoomName, Style, Length, Width, Height, Unit + CeilingType grid selector |

- **Ceiling Types**: Flat, Vaulted, Dome, Tent, Peaked
- **Design Styles**: Modern, Scandinavian, Bohemian, Minimalist, Industrial, Traditional, Contemporary, Mid-Century Modern, Coastal, Rustic, Art Deco, Mediterranean
- **Image Upload**: up to 2 photos (JPG/PNG/WEBP) with preview + remove
- **Unit**: Feet (ft) or Meters (m)

**Step 3: Result**
- Shows success with room info
- Buttons: "View Chat & Design" → `/rooms/:id`, "Back to Dashboard"

### API Call Details
Sends `FormData` to `POST /api/design/generate`:
| Field | Value |
|---|---|
| `RoomType` | `"homesingle"` / `"homedouble"` / `"marquee"` |
| `RoomName` | string |
| `Length`, `Width`, `Height` | number |
| `Unit` | `"ft"` / `"m"` |
| `Style` | string |
| `RoomName2`, `Length2`, `Width2`, `Height2` | (HomeDouble only) |
| `CeilingType` | (Marquee only) |
| `Files` | File[] (0-2) |

Response: `{ chatId, rooms: RoomResponseDto[], message }`

### 5.5 Room Detail (`/rooms/:id`) — Claude-Like Chat

**Layout:**
- **Left Sidebar** (280px, dark theme `#1a1a2e`):
  - Room name + type badge
  - Room details (dimensions, ceiling type, area)
  - Chat sessions list (click to switch)
  - "Dashboard" back link at bottom
  - Collapsible via toggle button (pinned to edge)
  - Delete room button (trash icon)
- **Main Area**:
  - Header with chat title + message count
  - Scrollable messages container
  - Input bar at bottom

**Messages:**
- User messages: right-aligned, purple gradient bubble, "U" avatar
- AI messages: left-aligned, white bubble with border, person icon avatar
- AI text is formatted via `formatAiText()`:
  - `**bold**` → `<strong>`
  - `*italic*` → `<em>`
  - ```code blocks``` → `<pre><code>`
  - `- list` → `<ul><li>`
  - Newlines → `<br/>`
- Messages animate in (fade + slide up)
- Timestamps + delete button (user messages only)

**Input Area:**
- Auto-resizing textarea (max 120px height)
- Enter to send, Shift+Enter for newline
- Send button with SVG icon + spinner during sending
- Sticky at bottom, white background

**Edge Cases Handled:**
- Empty state (no messages) with placeholder
- Loading spinner while fetching
- Error banner if room not found
- No chats yet — empty state text
- Auto-scroll to bottom on new messages

---

## 6. Services

### AuthService (`auth.service.ts`)
| Method | HTTP Call | Description |
|---|---|---|
| `login()` | `POST /api/auth/login` | Stores token + refreshToken |
| `register()` | `POST /api/auth/register` | — |
| `refreshToken()` | `POST /api/auth/refresh` | Stores new token pair |
| `revokeToken()` | `POST /api/auth/revoke` | Revokes all refresh tokens |
| `logout()` | calls revoke + clears storage | Cleanup |
| `getToken()` | — | Reads `auth_token` from localStorage |
| `getRefreshToken()` | — | Reads `refresh_token` from localStorage |
| `isLoggedIn()` | — | `!!getToken()` |

### RoomService (`room.service.ts`)
| Method | HTTP Call |
|---|---|
| `getAll()` | `GET /api/rooms` |
| `getById(id)` | `GET /api/rooms/{id}` |
| `create(dto)` | `POST /api/rooms` |
| `update(id, dto)` | `PUT /api/rooms/{id}` |
| `delete(id)` | `DELETE /api/rooms/{id}` |

### ChatService (`chat.service.ts`)
| Method | HTTP Call |
|---|---|
| `getAllChats()` | `GET /api/chats` |
| `getChatById(id)` | `GET /api/chats/{id}` |
| `getChatsByUserId(id)` | `GET /api/chats/user/{id}` |
| `getChatsByRoomId(id)` | `GET /api/chats/room/{id}` |
| `createChat(dto)` | `POST /api/chats` |
| `updateChat(id, dto)` | `PUT /api/chats/{id}` |
| `deleteChat(id)` | `DELETE /api/chats/{id}` |
| `getMessagesByChatId(id)` | `GET /api/chatmessages/chat/{id}` |
| `createMessage(dto)` | `POST /api/chatmessages` |
| `updateMessage(id, text)` | `PUT /api/chatmessages/{id}` |
| `deleteMessage(id)` | `DELETE /api/chatmessages/{id}` |

### DesignService (`design.service.ts`)
| Method | HTTP Call |
|---|---|
| `generateDesign(formData)` | `POST /api/design/generate` (multipart/form-data) |

---

## 7. Models

### Auth (`auth.model.ts`)
```typescript
LoginRequest: { email, password }
RegisterRequest: { email, name, password }
LoginResponse: { token, refreshToken, message }
RegisterResponse: { response }
RefreshTokenRequest: { token, refreshToken }
RefreshTokenResponse: { token, refreshToken, message }
```

### Room (`room.model.ts`)
```typescript
RoomType: 'HomeSingle' | 'HomeDouble' | 'Marquee'
CeilingType: 'Flat' | 'Vaulted' | 'Dome' | 'Tent' | 'Peaked'

RoomCreateDto: { roomName, length, width, height, unit, roomType, ceilingType?, roomGroupId?, area? }
RoomResponseDto: { roomId, roomName, length, width, height, unit, roomType, ceilingType, roomGroupId, area, createdAt }
// + CRUD response wrappers
```

### Chat (`chat.model.ts`)
```typescript
ChatCreateDto: { title, roomId, userId, contextId }
ChatResponseDto: { chatId, title, roomId, roomName, userId, userName, contextId, createdAt }
// + CRUD response wrappers
```

### Message (`message.model.ts`)
```typescript
ChatMessageCreateDto: { chatId, sender, messageText }
ChatMessageResponseDto: { messageId, chatId, sender, messageText, createdAt }
// + CRUD response wrappers
```

### Image (`image.model.ts`)
```typescript
ImageCreateDto: { roomId, fileName, filePath }
ImageResponseDto: { imageId, roomId, roomName, fileName, filePath, uploadedAt }
```

---

## 8. HTTP Interceptor (`auth.interceptor.ts`)

```typescript
export const authInterceptor: HttpInterceptorFn
```

**Behavior:**
1. Reads `auth_token` from localStorage
2. Skips adding header for `/auth/login` and `/auth/register`
3. Clones request with `Authorization: Bearer {token}`
4. On **401 error** (excluding auth endpoints):
   - Attempts token refresh via `AuthService.refreshToken()`
   - On success: stores new tokens, retries original request
   - On failure: calls `AuthService.logout()`, redirects to `/login`
5. All other errors passed through unchanged

---

## 9. Configuration

### Development (`environment.ts`)
```typescript
{
  production: false,
  apiUrl: 'http://localhost:5162',       // Gateway URL
  authApiUrl: 'http://localhost:5162',    // Same gateway
}
```

**IMPORTANT:** Both URLs point to the **Ocelot API Gateway** (`:5162`), NOT downstream services directly. The gateway routes to the appropriate microservice.

### Production (`environment.prod.ts`)
```typescript
{
  production: true,
  apiUrl: '/api',
  authApiUrl: '/api',
}
```

---

## 10. Running the Project

### Prerequisites
- Node.js (latest LTS)
- Angular CLI 21.x (`npm install -g @angular/cli`)

### Commands
```bash
cd frontend\DecorAI_Frontend_Angular
npm install --legacy-peer-deps   # Install dependencies
ng build                         # Build (output: dist/frontend)
ng serve                         # Dev server (default: http://localhost:4200)
```

### Serving with Backend
```bash
# Terminal 1: Backend services (3 terminals or multi-startup)
dotnet run --project GatewayApi   # :5162 / :7009
dotnet run --project UserAuthApi  # :5210
dotnet run --project UserApi      # :5262

# Terminal 2: Frontend
ng serve                          # :4200 → proxies to gateway :5162
```

---

## 11. UI/UX Patterns

### Color Palette
| Use | Color |
|---|---|
| Primary gradient | `#667eea → #764ba2` |
| Text primary | `#1a1a2e` |
| Text secondary | `#888` |
| Error bg/text | `#fef2f2` / `#dc2626` |
| Sidebar bg | `#1a1a2e` |
| Page bg | `#f5f5f7` |
| Card bg | `white` |

### Common Classes
- `.btn-primary` — gradient purple button
- `.btn-secondary` — outlined purple button
- `.form-group` — label + input wrapper
- `.error` — red error banner
- `.back-link` — purple back navigation
- `.loading` — centered with spinner

### Responsive Design
- Dashboard uses `auto-fill` grid (min 280px cards)
- Chat sidebar is collapsible (toggle button)
- Forms use `max-width: 720px` centered
- Auth pages centered with max-width 420px cards

---

## 12. Known Issues & Technical Debt

### Critical
- **No follow-up AI chat**: Sending a message in the chat only stores it locally — the backend has no `/api/design/continue` endpoint to get AI responses for follow-up questions
- **No image upload in chat**: Room-detail input only accepts text; images can only be uploaded during room creation
- **Auth interceptor skips refresh on register endpoint** intentionally (no token yet)

### Minor
- CSS formatting (`formatAiText()`) is basic regex — not a full markdown parser
- No loading skeleton for message list (uses simple spinner)
- No pagination for rooms or messages (assumes small datasets)
- Register page shows server error via `err.error?.response` — matches backend

---

## 13. File Map (All 26 Source Files)

```
src/
├── app/
│   ├── components/
│   │   └── navbar/
│   │       ├── navbar.component.ts
│   │       ├── navbar.component.html
│   │       └── navbar.component.css
│   ├── guards/
│   │   └── auth.guard.ts
│   ├── models/
│   │   ├── auth.model.ts
│   │   ├── chat.model.ts
│   │   ├── image.model.ts
│   │   ├── message.model.ts
│   │   └── room.model.ts
│   ├── pages/
│   │   ├── dashboard/
│   │   │   ├── dashboard.component.ts
│   │   │   ├── dashboard.component.html
│   │   │   └── dashboard.component.css
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   ├── new-room/
│   │   │   ├── new-room.component.ts
│   │   │   ├── new-room.component.html
│   │   │   └── new-room.component.css
│   │   ├── register/
│   │   │   ├── register.component.ts
│   │   │   ├── register.component.html
│   │   │   └── register.component.css
│   │   └── room-detail/
│   │       ├── room-detail.component.ts
│   │       ├── room-detail.component.html
│   │       └── room-detail.component.css
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── chat.service.ts
│   │   ├── design.service.ts
│   │   └── room.service.ts
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.component.css
│   ├── app.module.ts
│   ├── app-routing.module.ts
│   └── auth.interceptor.ts
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
├── index.html
├── main.ts
├── polyfills.ts
└── styles.css
```

---

## 14. Backend Integration Points

The frontend communicates with the backend through the **Ocelot API Gateway** (`localhost:5162`). All endpoints are routed via the gateway.

| Frontend Action | Gateway Route | Downstream Service |
|---|---|---|
| Login/Register | `POST /api/auth/*` | UserAuthApi (:5210) |
| Token refresh | `POST /api/auth/refresh` | UserAuthApi (:5210) |
| Room CRUD | `GET/POST/PUT/DELETE /api/rooms/*` | UserApi (:5262) |
| Chat CRUD | `GET/POST/PUT/DELETE /api/chats/*` | UserApi (:5262) |
| Chat Messages | `GET/POST/PUT/DELETE /api/chatmessages/*` | UserApi (:5262) |
| Design Generation | `POST /api/design/generate` | UserApi (:5262) |

**End of context document.** Any AI assistant should now have sufficient understanding to make informed changes to this frontend project.
