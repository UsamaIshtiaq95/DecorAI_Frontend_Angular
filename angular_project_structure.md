# Angular Basic Project Structure

Below is the standard directory and file structure of a new Angular project (versions 17+), creating using the Angular CLI (`ng new my-angular-app`):

```text
my-angular-app/
├── .angular/                  # Internal Angular cache for build optimization (generated)
├── .vscode/                   # Editor specific settings/extensions (optional)
├── node_modules/              # Project dependencies installed via npm (generated)
├── src/                       # Your application's source code lives here
│   ├── app/                   # The root module and components
│   │   ├── app.component.css  # Styles for the root component
│   │   ├── app.component.html # The view/template for the root component
│   │   ├── app.component.spec.ts # Unit tests for the root component
│   │   ├── app.component.ts   # The logic (class) for the root component
│   │   ├── app.config.ts      # Global application configurations and providers (Standalone setup)
│   │   └── app.routes.ts      # Routing configuration for your application
│   ├── assets/                # Static assets like images, fonts, and icons that are copied during build
│   │   └── .gitkeep
│   ├── index.html             # The main HTML file that is served when someone visits your site
│   ├── main.ts                # The main entry point for the application; bootstraps the application
│   └── styles.css             # Global styles that apply to the entire application
├── .editorconfig              # Configuration to maintain consistent coding styles across editors
├── .gitignore                 # Specifies intentionally untracked files to ignore in Git
├── angular.json               # Angular CLI configuration file (workspace, projects, server, build)
├── package-lock.json          # Exact dependency trees to ensure consistent installs
├── package.json               # Configures npm package dependencies and project scripts (e.g., ng serve)
├── README.md                  # Basic documentation for your project
├── tsconfig.app.json          # TypeScript configuration specific to the application source code
├── tsconfig.json              # Base TypeScript configuration workspace-wide
└── tsconfig.spec.json         # TypeScript configuration used for testing
```

## Key Files Explained

1. **`src/app/`**: You will spend most of your development time here creating components, services, and modules.
2. **`angular.json`**: Controls how your app is built, served, and tested. If you add external CSS or JS libraries, you often list them here.
3. **`package.json`**: This lists all external packages your project needs to run locally (devDependencies) and on the web (dependencies).
4. **`main.ts`**: The starting file! It tells Angular how to start your application by booting the root component.
5. **`app.routes.ts`**: Where you define how different URLs correspond to different view components in your app.
