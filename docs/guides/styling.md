---
title: Styling
audience: guide
---

# Styling

Styles are owned per slice. A stylesheet that styles another slice component couples two slices that the import rule keeps apart, and the styles check reports the mismatch.

## Where a stylesheet lives

A component stylesheet sits beside the component and is a CSS module. Global styles belong to the root layout and to the shared layer, nowhere else. The naming convention the styles check expects is the module class name the component imports, so a class that no module references is reported.

## Naming a class

Use the component name as the prefix, then the element or state: the card component exports classes named for its parts. A class named for its visual result rather than its role is the code smell the naming check surfaces first, because the same visual result appears twice with two names.

## Tokens, not literals

Spacing, colour and radius come from the design tokens. A literal value in a component stylesheet is where the next theme change breaks. The styles check does not reject a literal by itself; review does, which is why the guide states it.

## Verify

```bash
npm run lint:styles
```

The task runs the styles check and Stylelint together. A finding in the `styles.` family is a naming problem with the module class; a Stylelint finding is a formatting problem with the declaration.
