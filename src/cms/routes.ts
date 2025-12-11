/**
 * CMS route configuration
 * This file provides utilities for setting up CMS routes in Next.js
 */

export const CMS_ROUTE = '/cms-admin';

/**
 * Generate CMS route handler
 * This should be used in Next.js app directory
 * 
 * Example usage in app/cms-admin/page.tsx:
 * ```tsx
 * import { AdminPanel } from '@next-orm/core/cms';
 * 
 * export default function CMSAdminPage() {
 *   return <AdminPanel />;
 * }
 * ```
 */

