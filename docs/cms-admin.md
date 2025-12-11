# CMS Admin

NextORM includes a built-in CMS admin panel for managing all registered models.

## Setup

### 1. Create CMS Route

Create `app/cms-admin/page.tsx`:

```typescript
import { AdminPanel } from '@next-orm/core/cms';

export default function CMSAdminPage() {
  return <AdminPanel />;
}
```

### 2. Ensure Models are Registered

Make sure all your models are registered before the CMS page loads:

```typescript
// app/layout.tsx or app/providers.tsx
import { setupORM } from '@/lib/orm-setup';

await setupORM();
```

### 3. Access CMS

Navigate to `/cms-admin` in your browser.

## Features

### Sidebar

The left sidebar displays all registered models. Click on a model to view its data.

### List View

- Displays all records in a paginated card grid
- Shows all model fields
- Create, Edit, Delete buttons
- Pagination controls

### Form View

- Auto-generated forms based on model field definitions
- Create and Edit modes
- Field validation
- Error handling

## Customization

### Styling

The CMS uses Tailwind CSS classes. You can customize by:

1. Overriding CSS classes
2. Creating custom components
3. Modifying the source components

### Access Control

Add authentication/authorization middleware:

```typescript
// app/cms-admin/page.tsx
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { AdminPanel } from '@next-orm/core/cms';

export default async function CMSAdminPage() {
  const session = await getServerSession();
  
  if (!session || session.user.role !== 'admin') {
    redirect('/login');
  }

  return <AdminPanel />;
}
```

## Components

### AdminPanel

Main CMS component that orchestrates all views.

### Sidebar

Left sidebar with model navigation.

### ListView

Paginated list view with cards.

### FormView

Create/Edit form component.

### DataCard

Card component for displaying model data.

## Usage Example

```typescript
'use client';

import { AdminPanel } from '@next-orm/core/cms';

export default function AdminPage() {
  return (
    <div>
      <AdminPanel />
    </div>
  );
}
```

## Limitations

- Basic styling (can be customized)
- No advanced filtering/search (can be added)
- No bulk operations (can be added)
- No file uploads (can be added)

## Future Enhancements

- Advanced search and filtering
- Bulk operations
- Export/import functionality
- Custom field renderers
- File upload support
- Rich text editors
- Image galleries

