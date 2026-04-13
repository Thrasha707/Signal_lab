---
name: shadcn-form-pattern
description: Build a form using RHF + TanStack Query + shadcn
---

# When to Use

Use when implementing or updating frontend forms in Signal Lab.

# Steps

1. Define form schema (prefer Zod).
2. Wire RHF `useForm` with resolver.
3. Use shadcn components (`Button`, `Input`, `Card`) for UI.
4. Submit with TanStack `useMutation`.
5. On success/error show toast and invalidate queries as needed.
