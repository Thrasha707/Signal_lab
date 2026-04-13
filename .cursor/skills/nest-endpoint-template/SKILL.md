---
name: nest-endpoint-template
description: Scaffold a NestJS endpoint with DTO, service, and docs
---

# When to Use

Use when adding a new backend API route in Signal Lab.

# Steps

1. Create DTO with `class-validator`.
2. Add controller methods under `/api/*`.
3. Add service method with explicit status return shape.
4. Persist domain data through `PrismaService`.
5. Update Swagger annotations if route contract changed.
