# Rasa – Recipe Discovery Mobile Application

Rasa is a React Native mobile application that helps users discover, search, save, and follow cooking recipes. It provides recipe browsing, favourites, step-by-step cooking instructions, and an offline-first experience.

**Assigned Twist: Offline-First**

The application is designed to remain useful even when the device has no internet connection. Previously fetched recipe data and saved favourites remain accessible offline. An offline banner informs users about their connection status. When the connection returns, the data currently on screen is refreshed automatically and photos that failed offline are retried.

## Links

- **Demo Video:** [Add your demo video link here]
- **APK Download:** [Rasa v1.0.0 release](https://github.com/vichanuka/Rasa-Mobile-App/releases/tag/v1.0.0)
- **AI Usage Documentation:** [AI_USAGE.md](AI_USAGE.md)
- **GitHub Repository:** https://github.com/vichanuka/Rasa-Mobile-App

## Test Account

Use the following account to test the login functionality.

| Field    | Value        |
| -------- | ------------ |
| Username | `emilys`     |
| Password | `emilyspass` |

**Important:** Login requires a username, not an email address.

**Note:** Authentication is handled using the DummyJSON API. Its registration endpoint simulates user registration but does not permanently create accounts. Therefore, a newly registered account cannot be used to log in later. Use the test account above to test login functionality.

## Screenshots

### Getting Started

| Login                                                                   | Register                                                                      | Home                                                                  |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| <img src="docs/screenshots/login.png" width="250" alt="Login screen" /> | <img src="docs/screenshots/register.png" width="250" alt="Register screen" /> | <img src="docs/screenshots/home.png" width="250" alt="Home screen" /> |

### Recipe Discovery

| Search                                                                    | Recipe Details                                                                     | Cooking Mode                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| <img src="docs/screenshots/search.png" width="250" alt="Search screen" /> | <img src="docs/screenshots/details.png" width="250" alt="Recipe details screen" /> | <img src="docs/screenshots/cooking.png" width="250" alt="Cooking Mode screen" /> |

### Other Features

| Surprise Me                                                                   | Favourites                                                                       | Profile                                                                     |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| <img src="docs/screenshots/surprise.png" width="250" alt="Surprise screen" /> | <img src="docs/screenshots/favourite.png" width="250" alt="Favourites screen" /> | <img src="docs/screenshots/profile.png" width="250" alt="Profile screen" /> |

### Themes and Offline Experience

| Dark Mode                                                                       | Offline – 1                                                                   | Offline – 2                                                                   |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| <img src="docs/screenshots/dark-mode.png" width="250" alt="Dark mode screen" /> | <img src="docs/screenshots/offline-1.png" width="250" alt="Offline screen" /> | <img src="docs/screenshots/offline-2.png" width="250" alt="Offline screen" /> |

## Features

### 1. Authentication

- Login using the DummyJSON authentication API.
- Registration screen with input validation.
- Secure session token storage using `react-native-keychain`.
- Session restoration when reopening the application.
- Logout functionality.

### 2. Recipe Discovery

- Browse recipes by category.
- Search recipes by name.
- View recipe details, ingredients, and cooking instructions.
- Load more recipes while scrolling through the All category.
- Pull to refresh recipe content.
- Share recipes with others.

### 3. Cooking Mode

- Follow recipe instructions step by step.
- Move forward between cooking steps.
- Use the Android back button to return to the previous step.
- Navigate between available steps.
- Track cooking progress and completion.

### 4. Favourites

- Save and remove favourite recipes.
- Access saved favourites from the Favourites tab.
- View the favourites count through the tab badge.
- Open saved recipes even when offline.
- Save full recipe details locally for offline access.

### 5. Surprise Me

- Discover a random recipe using the random recipe API.
- When offline, select a recipe from previously saved full recipe data.

### 6. Offline-First Experience

- Cache successful API responses locally using MMKV.
- Display cached data when the device cannot reach the server due to network disconnection or request timeout.
- Show an offline banner when there is no internet connection.
- Display data freshness labels such as `Updated 14:05 · saved copy`.
- Automatically refresh the data currently on screen when connectivity returns.
- Retry loading photos that failed while the device was offline.
- Keep saved favourites accessible without an internet connection.
- Store favourites locally on the device using MMKV.
- Open and remain logged in without an internet connection when a previously saved session is available and the server cannot be reached.
- Show photo placeholders when recipe images are unavailable offline.

**Important:** Cached API data is used when the server cannot be reached, such as during a network disconnection or timeout. Normal server error responses are displayed as errors rather than being treated as offline responses.

### 7. User Interface and Accessibility

- Light and dark themes with a theme switch in the Profile screen.
- Responsive recipe grid that adjusts its column count according to screen width.
- Consistent design tokens for colours and styling.
- Minimum 48dp touch targets.
- Screen reader labels for accessible interface elements.
- Consistent icons using Feather Icons.

## Technology Stack

| Technology                           | Purpose                                                                                |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| React Native 0.89                    | Mobile application framework                                                           |
| TypeScript                           | Type safety                                                                            |
| Redux Toolkit                        | Application state management                                                           |
| RTK Query                            | API requests, caching, mutations, and infinite queries                                 |
| Redux Thunks                         | Authentication session lifecycle operations                                            |
| React Navigation 7                   | Screen navigation                                                                      |
| NativeWind 4                         | Utility-based styling                                                                  |
| Tailwind CSS 3                       | Styling configuration                                                                  |
| MMKV                                 | Local storage for favourites and cached API responses                                  |
| React Native Keychain                | Secure session token storage using Android Keystore on Android and iOS Keychain on iOS |
| NetInfo                              | Network connectivity monitoring                                                        |
| React Hook Form                      | Form management                                                                        |
| Zod                                  | Input validation                                                                       |
| Reanimated 4                         | Required dependency for NativeWind                                                     |
| `@react-native-vector-icons/feather` | Feather icon set                                                                       |
| `react-native-dotenv`                | Environment variable configuration                                                     |
| Jest                                 | Unit and component testing                                                             |
| React Native Testing Library         | Component testing                                                                      |

## APIs Used

### TheMealDB API

Used to retrieve recipe information.

- Recipe categories.
- Recipe search by name.
- Recipes by category.
- Recipe details by ID.
- Random recipes.

API Documentation: https://www.themealdb.com/api.php

### DummyJSON API

Used for authentication and simulated registration.

- Login.
- Get current authenticated user.
- Simulated user registration.

API Documentation: https://dummyjson.com/docs/auth

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js (version 22.11.0 or later).
- npm.
- Android Studio.
- Android SDK.
- Java Development Kit (JDK 17).
- Android Emulator or a physical Android device.

### 1. Clone the Repository

```powershell
git clone https://github.com/vichanuka/Rasa-Mobile-App.git
cd Rasa-Mobile-App
```

### 2. Install Dependencies

```powershell
npm install
```

### 3. Configure Environment Variables

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Check `.env.example` and ensure the required API configuration values are present in `.env`.

The APIs used by this application are public APIs, so these configuration values are not private credentials.

**Important:** After editing `.env`, restart Metro with the reset-cache option so that the updated environment values are loaded.

```powershell
npm start -- --reset-cache
```

### 4. Start Metro

If Metro is not already running:

```powershell
npm start
```

### 5. Run the Android Application

Open an Android emulator or connect a physical Android device, then run:

```powershell
npm run android
```

## Testing

The project includes automated tests for application logic and important user-facing features.

**Latest verified result: 175 tests passed using the serial test command below.**

### Test Coverage

Tests cover:

- Offline caching layer and cached response handling.
- Network reconnection and data refresh.
- API endpoints and data handling.
- Login and registration form validation.
- Home screen functionality.
- Search functionality.
- Cooking Mode and step navigation.
- Surprise Me functionality.
- Favourites functionality.
- Responsive recipe grid behaviour.

### Run Tests

```powershell
npm test -- --runInBand
```

### Run ESLint

```powershell
npm run lint
```

### Run TypeScript Check

```powershell
npx tsc --noEmit
```

### Check Prettier Formatting

```powershell
npx prettier --check src
```

## Building the Android APK

To generate a release APK on Windows:

```powershell
cd android
.\gradlew.bat assembleRelease
```

After a successful build, the APK will be available at:

```text
android/app/build/outputs/apk/release/app-release.apk
```

You can install this APK on a compatible Android device for testing and assignment evaluation.

**Signing note:** This release APK is signed using the debug key. It is suitable for installation and assignment evaluation, but it is not suitable for publishing on the Google Play Store.

## Project Structure

The project follows a feature-based folder structure. The main folders are organised as follows:

```text
src/
├── app/
├── assets/
├── config/
├── navigation/
├── features/
│   ├── auth/
│   ├── meals/
│   ├── favourites/
│   ├── offline/
│   └── settings/
└── shared/
    ├── api/
    ├── components/
    ├── hooks/
    ├── layout/
    ├── theme/
    └── storage/
```

Each feature keeps its related screens, API logic, state management, and tests together. Shared components, API utilities, hooks, layout elements, theme configuration, and storage utilities are maintained separately for reuse.

## Key Technical Decisions

### 1. Using RTK Query for API Calls and Thunks for Session Management

I used RTK Query for API calls, including login and registration. It handles requests, loading states, errors, and caching without requiring me to write separate reducers for every request.

I used Redux Thunks for the session lifecycle. After a successful login, `startSession` saves the token to the Keychain and updates the user state. When the app starts, `restoreSession` reads the saved token and checks whether it is still valid using `/auth/me`. The `logout` thunk clears the saved token and user state.

If the app starts without an internet connection or the server cannot be reached or has a problem, the saved session is kept. This allows the user to open the app while remaining logged in offline. If the server explicitly rejects the token, the saved session is deleted and the user is logged out.

I used RTK Query for API requests and Thunks for operations involving multiple side effects. The trade-off is that I need to understand and maintain both approaches.

### 2. Implementing the Offline Cache Below RTK Query

For the offline feature, I added a `withOfflineCache` layer below RTK Query. When an API request succeeds, its response is saved in MMKV using a key based on the API name, URL, and request parameters. If the device cannot reach the server because of a network disconnection or timeout, the saved response is returned instead.

This approach means I did not need to create separate offline versions of every screen. I also added freshness labels so users can identify when they are viewing saved data. NetInfo monitors the connection and triggers the relevant refresh behaviour when the device reconnects. Data currently on screen is refreshed, and photos that failed offline are retried.

The trade-off is that offline data may be older than the latest server data, and a response must have been saved successfully before it can be used offline.

### 3. Using Keychain and MMKV for Different Data

I used `react-native-keychain` for the authentication session token because it is sensitive information. On Android, secure storage uses Android Keystore, while on iOS it uses iOS Keychain. The application does not store the user's password.

I used MMKV for favourites and cached recipe responses because these are general application data that need to remain available after restarting the app. MMKV, as used here, is not encrypted, so I did not use it to store the authentication token.

The main trade-off is that I need to manage two different storage systems, but this keeps sensitive authentication data separate from general application data.

### 4. Organising Code by Feature

I organised the source code into features such as `auth`, `meals`, `favourites`, `offline`, and `settings`. Shared components and utilities are placed inside the `shared` folder.

I chose this structure because screens, API logic, and tests related to the same feature are easier to find and maintain together. I could have organised everything only by file type, but that would make it harder to understand which files belong to a particular feature.

The trade-off is that shared functionality needs to be identified carefully to avoid duplicating code across features.

### 5. Passing Only the Recipe ID to the Details Screen

The assignment brief requires the Recipe Details screen to receive only the recipe ID. I followed this requirement and made the screen load the required details using that ID.

This also allows the same Details screen to be opened from Home, Favourites, and Surprise Me without passing different data structures through navigation. Passing the complete recipe object could avoid an additional request, but it might contain incomplete or outdated information.

The trade-off is that the Details screen may need another API request, although cached responses can help when the device is offline.

### 6. Loading All Recipes in Category Batches

Instead of loading every category immediately, I load three categories at a time when the user scrolls through the All category. I used RTK Query's built-in infinite query functionality to manage these batches.

Opening Home now makes **3 recipe-list requests instead of 14**. This reduces the number of recipe requests needed initially, because the remaining categories are loaded in later batches as the user scrolls.

TheMealDB does not provide general server-side pagination for category recipes, so each selected category still returns its complete recipe list. This is client-side category batching rather than true server-side pagination.

### 7. Handling Surprise Me While Offline

I did not save the random recipe endpoint as a normal cached response because repeatedly using the same saved response would return the same recipe instead of providing a new random result.

When the device is offline, the application selects a recipe from full recipe details already saved on the device. This allows the Surprise Me feature to remain useful without an internet connection.

The trade-off is that offline suggestions are limited to recipes that have already been saved locally.

## Known Limitations

- DummyJSON registration is simulated and does not permanently create new accounts.
- TheMealDB does not provide general server-side pagination for category recipe lists.
- Offline recipe data is limited to responses that were successfully cached earlier.
- Recipe images may not be available offline unless they are already accessible on the device.
- The release APK uses a debug signing key and is not intended for Google Play Store distribution.

## Author

**Name:** Chanuka Dilshan  
**Index Number:** 234055  
**Course:** IN3210 – Mobile Applications Development  
**Project:** Rasa – Recipe Discovery Mobile Application

## References

- React Native: https://reactnative.dev/
- Redux Toolkit: https://redux-toolkit.js.org/
- React Navigation: https://reactnavigation.org/
- NativeWind: https://www.nativewind.dev/
- TheMealDB: https://www.themealdb.com/
- DummyJSON: https://dummyjson.com/
- React Native Keychain: https://oblador.github.io/react-native-keychain/
- React Native MMKV: https://github.com/mrousavy/react-native-mmkv
- React Native NetInfo: https://github.com/react-native-netinfo/react-native-netinfo
- React Native Vector Icons: https://github.com/oblador/react-native-vector-icons
