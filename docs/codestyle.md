
# Code Style Patterns

## Components
1. Each component is placed in a directory named after the component function, with the main file located in ComponentName/index.tsx.
2. Child components that are not used outside the ComponentName context should be placed inside ComponentName`'s directory under `src/components/ComponentName/ComponentChild/index.tsx.
3. Component Structure:
   - `src/component/ComponentName/`
     - `index.tsx` – Contains the component’s base HTML structure and calls the associated hook.
     - `hooks.ts` – Houses all business logic within a custom hook named useComponentName. This pattern enhances testability by allowing unit or integration tests using @testing-library/react`'s `renderHook utility.
     - `types.ts` – Defines types shared between the component, hooks, and utilities.
     - `utils.ts` – Stores reusable utility functions and handlers outside the component’s hook, improving memoization and readability.
4. All logic have to be placed in **ComponentName/hooks.ts** directory to keep components dummy for better testing

## Comments and debugging artifacts
1. Remove unnecessary comments. If a deleted code section is needed again, retrieve it from previous commits.
2. Be sure to remove all console.log, console.error, and console.warn statements before committing code.

## Conditions and Guards
1. Follow the Guard Clauses pattern: return negative results first, keeping positive results below.  
   *(Reference: [Writing Cleaner JavaScript with Guard Clauses](https://pjmcdermott92.medium.com/writing-cleaner-javascript-with-guard-clauses-fe4bb8788425))*
2. Avoid nested ternary operators for better readability.

## Styles
1. Do not use hardcoded colors; use the Ant Design (antd) theme instead.
2. Prefer standard Ant Design components for styling whenever possible, as the design is based on antd standards. In edge cases, use custom CSS.

## TypeScript
1. Avoid inline type annotations for complex types. Use type aliases and interfaces to improve readability and reusability.
2. Add generic types where applicable, especially in hooks like useService and useState, to enhance readability and maintainability.

## Algorithms and Complexity
1. Use a `Map` for key-based lookups instead of iterating through an array multiple times.  
   - Reason: Map provides O(1) average-time complexity for key retrieval, whereas filtering an array repeatedly results in O(n) complexity per search, significantly slowing down performance for large datasets.
   - Example:  
     Suppose we have an array of observation codes that we need to display in a table. The first column contains observation.code, and the second column displays compiled observation data.  
     Instead of filtering through the entire observations list each time a row is rendered, it's more efficient to create a map of observations by their code when fetching data with useService.  
     ```typescript
     type ObservationsByCode = { code: Coding['code']; observations: Observation[] };
     ```
     Then, render the table using Object.keys(observationsByCode) instead of repeatedly filtering the observations list.

## Utils
1. All `utils/fhirpath` utils have to be covered with tests
