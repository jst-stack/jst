---
title: Configuration
audience: reference
---

# Configuration

The policy is declared once and read by every check. This page documents every policy field with its type, its default, an example and the modules that read it. The table is generated from the policy schema joined with the field records, and the configuration check proves each recorded default against the installed default policy.

## The fields

<!-- docs:generated:configuration-fields -->

| Field | Meaning | Default | Example | Consumers |
| --- | --- | --- | --- | --- |
| `architecture` | Container for the repository layout the architecture checks and rules read. | no default | {} | architecture-1, architecture-2 |
| `architecture.containerFiles` | Files that act as the composition container for the application. | `["src/app/container/container.composition.ts","src/app/container/container.ts"]` | ["src/app/container/container.ts"] | architecture-containerFiles-1 |
| `architecture.decisionDirectory` | Directory holding architecture decision records the workspace check validates. | `docs/decisions` | docs/decisions | architecture-decisionDirectory-1, architecture-decisionDirectory-2 |
| `architecture.packageRoots` | Directories that contain workspace packages. | `["packages"]` | ["packages"] | architecture-packageRoots-1 |
| `architecture.providerGlobs` | Glob patterns of dependency-injection provider modules. | `["../../entities/**/*.provider.ts","../../features/**/*.provider.ts","../../modules/**/*.provider.ts","../../shared/**/*.provider.ts"]` | ["../../entities/**/*.provider.ts"] | architecture-providerGlobs-1 |
| `architecture.requiredDecisionHeadings` | Headings every architecture decision record must carry. | `["Context","Decision","Consequences","Revisit when","Rollback"]` | ["Context","Decision","Consequences","Revisit when","Rollback"] | architecture-requiredDecisionHeadings-1 |
| `architecture.requiredDependencies` | Packages every application must depend on. | `["@needle-di/core"]` | ["@needle-di/core"] | architecture-requiredDependencies-1 |
| `architecture.serviceLocatorOwners` | Layers allowed to import a service locator. | `["app","pages"]` | ["app","pages"] | architecture-serviceLocatorOwners-1 |
| `compositionRoot` | Container for the files allowed to assemble dependencies. | no default | {} | compositionRoot-1, compositionRoot-2 |
| `compositionRoot.files` | Files treated as the composition root by the architecture rules. | `["src/app/container/container.composition.ts","src/app/container/container.ts","src/entry.client.tsx","src/entry.server.tsx","src/root.tsx"]` | ["src/app/container/container.ts"] | compositionRoot-files-1, compositionRoot-files-2 |
| `contracts` | Container for the architecture contracts enforced as lint rules. | no default | {} | contracts-1, contracts-2 |
| `contracts.accessibility` | Accessibility contract settings for interactive UI constructs. | no default | {} | contracts-accessibility-1 |
| `contracts.accessibility.enabled` | Turns the accessibility contract on; it is mandatory and cannot be disabled. | `true` | true | contracts-accessibility-enabled-1, contracts-accessibility-enabled-2 |
| `contracts.accessibility.scope` | Rule family the accessibility contract applies to. | `modal-dialog` | "modal-dialog" | contracts-accessibility-scope-1, contracts-accessibility-scope-2 |
| `contracts.dataBoundary` | Data-boundary contract settings for transport shapes and mappers. | no default | {} | contracts-dataBoundary-1, contracts-dataBoundary-2 |
| `contracts.dataBoundary.enabled` | Turns the data-boundary contract on; it is mandatory and cannot be disabled. | `true` | true | contracts-dataBoundary-enabled-1, contracts-dataBoundary-enabled-2 |
| `contracts.dataBoundary.mapperSuffix` | Filename suffix that marks a transport-to-domain mapper. | `.mapper` | ".mapper" | contracts-dataBoundary-mapperSuffix-1, contracts-dataBoundary-mapperSuffix-2 |
| `contracts.dataBoundary.schemaImport` | Schema library the data-boundary contract expects transport shapes to use. | `zod` | "zod" | contracts-dataBoundary-schemaImport-1 |
| `contracts.featureEntry` | Feature-entry contract settings for the public entry of a slice. | no default | {} | contracts-featureEntry-1, contracts-featureEntry-2 |
| `contracts.featureEntry.enabled` | Turns the feature-entry contract on; it is mandatory and cannot be disabled. | `true` | true | contracts-featureEntry-enabled-1, contracts-featureEntry-enabled-2 |
| `contracts.featureEntry.forbiddenModules` | Modules a feature entry may not import. | `["@/shared/api","@/shared/cache"]` | ["@/shared/api"] | contracts-featureEntry-forbiddenModules-1, contracts-featureEntry-forbiddenModules-2 |
| `contracts.ssr` | Server-rendering contract settings. | no default | {} | contracts-ssr-1, contracts-ssr-2 |
| `contracts.ssr.enabled` | Turns the server-rendering isolation contract on. | `false` | false | contracts-ssr-enabled-1, contracts-ssr-enabled-2 |
| `contracts.suppressions` | Suppression contract settings for exception records. | no default | {} | contracts-suppressions-1 |
| `contracts.suppressions.enabled` | Turns the suppression contract on; it is mandatory and cannot be disabled. | `true` | true | contracts-suppressions-enabled-1, contracts-suppressions-enabled-2 |
| `contracts.suppressions.file` | Exception record file the suppression contract reads. | `jst-exceptions.json` | "jst-exceptions.json" | contracts-suppressions-file-1, contracts-suppressions-file-2 |
| `e2e` | Container for the end-to-end gate thresholds and profiles. | no default | {} | e2e-1, e2e-2 |
| `e2e.decision` | Recorded reason for relaxing an end-to-end threshold; null when the committed thresholds stand. | no default | null | e2e-decision-1, e2e-decision-2 |
| `e2e.maxSkipRatio` | Highest share of skipped end-to-end tests the gate tolerates. | `0.1` | 0.1 | e2e-maxSkipRatio-1 |
| `e2e.minExecutedSmoke` | Smallest number of smoke tests the gate requires to actually execute. | `5` | 5 | e2e-minExecutedSmoke-1 |
| `e2e.profiles` | Container for the enabled state of each end-to-end profile. | no default | {} | e2e-profiles-1, e2e-profiles-2 |
| `effects` | Container for the effect catalog the effect-lifecycle rules read. | no default | {} | effects-1, effects-2 |
| `effects.catalog` | Effect catalog entries that pair an acquisition with its release. | `[{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"method","name":"addEventListener","acquisition":"addEventListener","object":"target","release":"removeEventListener"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"method","name":"URL.createObjectURL","acquisition":"createObjectURL","object":"URL","release":"revokeObjectURL"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"requestAnimationFrame","acquisition":"requestAnimationFrame","release":"cancelAnimationFrame"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"setInterval","acquisition":"setInterval","release":"clearInterval"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"setTimeout","acquisition":"setTimeout","release":"clearTimeout"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"BroadcastChannel"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"Blob"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"EventSource"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"FileReader"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"MutationObserver"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"ResizeObserver"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"WebSocket"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"constructor","name":"Worker"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"caches"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"document"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"document.cookie"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"fetch"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"firebase"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"indexedDB"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"localStorage"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"matchMedia"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"navigator.sendBeacon"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"sessionStorage"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"supabase"},{"allowedRoles":["adapter","composition","gateway","persister","repository"],"kind":"global","name":"window"}]` | [{"name": "addEventListener", "kind": "method", "allowedRoles": ["adapter"]}] | effects-catalog-1, effects-catalog-2 |
| `effects.constructors` | Constructors treated as effects that need a release. | `["Blob","BroadcastChannel","EventSource","FileReader","MutationObserver","ResizeObserver","WebSocket","Worker"]` | ["Blob","WebSocket"] | effects-constructors-1, effects-constructors-2 |
| `effects.globals` | Global bindings treated as effects that need a release. | `["URL","caches","document","fetch","firebase","indexedDB","localStorage","matchMedia","navigator","requestAnimationFrame","sessionStorage","setInterval","setTimeout","supabase","window"]` | ["fetch","window"] | effects-globals-1 |
| `effects.packages` | Packages whose imports are treated as effects. | `["@apollo/client","@firebase/","@supabase/","axios","firebase","graphql-request","ky","urql","wretch"]` | ["axios","ky"] | effects-packages-1, effects-packages-2 |
| `exceptions` | Exception records that switch named rules off for matching files with a reason and an expiry. | `[]` | [{ "files": ["src/features/**"], "reason": "legacy slice", "rules": ["jst/import-contract"], "expires": "2026-12-31" }] | exceptions-1, exceptions-2 |
| `files` | Container for the file-role conventions the file-contract rule reads. | no default | {} | files-1, files-2 |
| `files.entrySuffixes` | Filename suffixes that mark a slice entry. | `[".entry.ts",".entry.tsx"]` | [".entry.ts"] | files-entrySuffixes-1, files-entrySuffixes-2 |
| `files.frameworkFiles` | Framework-owned files excluded from the file-role conventions. | `["src/entry.client.tsx","src/entry.server.tsx","src/root.tsx","src/routes.ts","src/vite-env.d.ts"]` | ["src/root.tsx"] | files-frameworkFiles-1 |
| `files.roleDirectories` | Directory name per file role. | no default | { "model": "model", "repository": "data" } | files-roleDirectories-1, files-roleDirectories-2 |
| `files.roles` | Recognized file roles in the repository. | `["action","adapter","builder","check","component","composition","config","context","dto","entry","factory","gateway","handler","hook","injector","invalidate","lib","mapper","model","page","parser","persister","policy","provider","public","repository","rule","schema","service","store","types","util","viewModel"]` | ["adapter","component","model","repository"] | files-roles-1 |
| `files.sliceDirectories` | Directory name per slice layer. | no default | { "entities": "entities", "features": "features" } | files-sliceDirectories-1, files-sliceDirectories-2 |
| `files.testSuffixes` | Filename suffixes that mark a test file. | `["test"]` | ["test"] | files-testSuffixes-1, files-testSuffixes-2 |
| `generator` | Container for the slice generator settings. | no default | {} | generator-1 |
| `generator.layers` | Slice layer produced for each construct kind. | no default | { "feature": "features", "entity": "entities" } | generator-layers-1, generator-layers-2 |
| `generator.testDirectory` | Directory where the generator writes tests. | `__tests__` | "__tests__" | generator-testDirectory-1 |
| `imports` | Container for the import conventions the import-contract rule reads. | no default | {} | imports-1, imports-2 |
| `imports.alias` | Path alias that points at the source root. | `@/` | "@/" | imports-alias-1, imports-alias-2 |
| `imports.layers` | Allowed import targets per layer. | no default | { "app": ["pages", "widgets"], "features": ["entities", "shared"] } | imports-layers-1, imports-layers-2 |
| `imports.publicApiSuffix` | Filename suffix that marks the public API of a slice. | `.public` | ".public" | imports-publicApiSuffix-1, imports-publicApiSuffix-2 |
| `imports.slicedLayers` | Layers organized as slices. | `["pages","modules","widgets","features","entities"]` | ["pages","features","entities"] | imports-slicedLayers-1, imports-slicedLayers-2 |
| `imports.statePackages` | State-management packages treated as shared state. | `["@reatom/","@reduxjs/","@tanstack/react-query","effector","jotai","mobx","redux","zustand"]` | ["@reduxjs/"] | imports-statePackages-1, imports-statePackages-2 |
| `limits` | Container for size limits enforced by the architecture rules. | no default | {} | limits-1, limits-2 |
| `limits.maxPublicApiExports` | Largest number of exports the public API of a slice may carry. | `30` | 30 | limits-maxPublicApiExports-1 |
| `performance` | Container for the performance-budget settings. | no default | {} | performance-1, performance-2 |
| `performance.budgets` | Container for the bundle-size budgets the budgets check enforces. | no default | {} | performance-budgets-1, performance-budgets-2 |
| `performance.budgets.baselineFile` | Baseline file the budgets check compares against. | `.jst/budgets.baseline.json` | ".jst/budgets.baseline.json" | performance-budgets-baselineFile-1, performance-budgets-baselineFile-2 |
| `performance.budgets.gzipCssBytes` | Largest gzip-compressed CSS payload in bytes. | `50000` | 50000 | performance-budgets-gzipCssBytes-1 |
| `performance.budgets.gzipJavaScriptBytes` | Largest gzip-compressed JavaScript payload in bytes. | `250000` | 250000 | performance-budgets-gzipJavaScriptBytes-1 |
| `performance.budgets.limits` | Per-metric budget limits with their recorded decisions. | no default | { "initialJs": { "value": 250000 } } | performance-budgets-limits-1, performance-budgets-limits-2 |
| `performance.budgets.unexpectedChunks` | Chunk names the budgets check treats as unexpected. | `[]` | [] | performance-budgets-unexpectedChunks-1, performance-budgets-unexpectedChunks-2 |
| `sourceMaps` | Container for the source-map policy of deployed builds. | no default | {} | sourceMaps-1, sourceMaps-2 |
| `sourceMaps.defaultEnabled` | Publishes source maps by default when true. | `false` | false | sourceMaps-defaultEnabled-1, sourceMaps-defaultEnabled-2 |
| `sourceMaps.optInEnv` | Environment variable that opts a build into source maps. | `JST_SOURCEMAP` | "JST_SOURCEMAP" | sourceMaps-optInEnv-1, sourceMaps-optInEnv-2 |
| `styles` | Container for the styling conventions the styles check reads. | no default | {} | styles-1, styles-2 |
| `styles.globalFiles` | Stylesheets treated as global. | `["index.css"]` | ["index.css"] | styles-globalFiles-1 |
| `styles.moduleExtension` | Stylesheet extension used for CSS modules. | `css` | "css" | styles-moduleExtension-1, styles-moduleExtension-2 |
| `ui` | Container for the UI-boundary settings the ui-contract rule reads. | no default | {} | ui-1, ui-2 |
| `ui.forbiddenImportPatterns` | Import patterns a UI file may not use. | `["{alias}app/**","**/*.injector","**/*.store","**/data/**","**/repository/**","**/services/**"]` | ["{alias}app/**","**/*.store"] | ui-forbiddenImportPatterns-1 |
| `ui.statePackages` | State-management packages a UI file may not import. | `["@apollo/client","@reduxjs/","@reatom/","@tanstack/react-query","effector","jotai","mobx","redux","zustand"]` | ["@reduxjs/"] | ui-statePackages-1, ui-statePackages-2 |

<!-- /docs:generated:configuration-fields -->

## Consumers

Every field names at least one consumer module, and the configuration check verifies that the module exists and contains the key it claims to read. A field with no consumer is a finding, because a documented policy field that nothing reads is a setting that silently does nothing.

## Defaults

A default shown here is derived from the installed default policy, not copied from this page. A container path has no default of its own and shows none; its children carry the values.

## Related

- [Configuration consumers](configuration.consumers.json) is the machine-readable map behind the consumer column.
- [Configuration fields](configuration.fields.json) is the record each row is generated from.
- [Diagnostics](diagnostics.md) lists the policy codes a broken policy emits.
