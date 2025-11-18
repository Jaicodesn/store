/**
 * Admin Permission System
 * Fine-grained permissions for role-based access control
 */

// ============================================
// PERMISSION DEFINITIONS
// ============================================

export const PERMISSIONS = {
  // Product Management
  PRODUCTS_VIEW: 'products.view',
  PRODUCTS_CREATE: 'products.create',
  PRODUCTS_UPDATE: 'products.update',
  PRODUCTS_DELETE: 'products.delete',
  PRODUCTS_INVENTORY: 'products.inventory',
  
  // Order Processing
  ORDERS_VIEW: 'orders.view',
  ORDERS_PROCESS: 'orders.process',        // Warehouse processing
  ORDERS_UPDATE_STATUS: 'orders.update_status',
  ORDERS_CANCEL: 'orders.cancel',
  
  // Shipping Management
  SHIPPING_VIEW: 'shipping.view',
  SHIPPING_UPDATE: 'shipping.update',      // Update tracking, carrier
  SHIPPING_DISPATCH: 'shipping.dispatch',  // Mark as shipped
  
  // Returns & Refunds
  RETURNS_VIEW: 'returns.view',
  RETURNS_APPROVE: 'returns.approve',
  RETURNS_REJECT: 'returns.reject',
  REFUNDS_PROCESS: 'refunds.process',
  
  // Customer Support
  TICKETS_VIEW: 'tickets.view',
  TICKETS_REPLY: 'tickets.reply',
  TICKETS_ASSIGN: 'tickets.assign',
  TICKETS_CLOSE: 'tickets.close',
  
  // Customer Management
  CUSTOMERS_VIEW: 'customers.view',
  CUSTOMERS_EDIT: 'customers.edit',
  CUSTOMERS_DELETE: 'customers.delete',
  
  // Analytics & Reports
  ANALYTICS_VIEW: 'analytics.view',
  ANALYTICS_FINANCE: 'analytics.finance',
  ANALYTICS_EXPORT: 'analytics.export',
  
  // Admin Management
  ADMINS_VIEW: 'admins.view',
  ADMINS_CREATE: 'admins.create',
  ADMINS_EDIT: 'admins.edit',
  ADMINS_DELETE: 'admins.delete',
  ADMINS_PERMISSIONS: 'admins.permissions',
  
  // System
  SYSTEM_SETTINGS: 'system.settings',
  SYSTEM_LOGS: 'system.logs',
} as const

// ============================================
// DEPARTMENT PERMISSION PRESETS
// ============================================

export const DEPARTMENT_PERMISSIONS = {
  CONTENT: [
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_INVENTORY,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  
  WAREHOUSE: [
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_PROCESS,
    PERMISSIONS.ORDERS_UPDATE_STATUS,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_INVENTORY,
    PERMISSIONS.SHIPPING_VIEW,
  ],
  
  SHIPPING: [
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.SHIPPING_VIEW,
    PERMISSIONS.SHIPPING_UPDATE,
    PERMISSIONS.SHIPPING_DISPATCH,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  
  CUSTOMER_SUPPORT: [
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_UPDATE_STATUS,
    PERMISSIONS.RETURNS_VIEW,
    PERMISSIONS.RETURNS_APPROVE,
    PERMISSIONS.RETURNS_REJECT,
    PERMISSIONS.REFUNDS_PROCESS,
    PERMISSIONS.TICKETS_VIEW,
    PERMISSIONS.TICKETS_REPLY,
    PERMISSIONS.TICKETS_CLOSE,
    PERMISSIONS.CUSTOMERS_VIEW,
  ],
  
  FINANCE: [
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_FINANCE,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.REFUNDS_PROCESS,
    PERMISSIONS.CUSTOMERS_VIEW,
  ],
  
  SUPER_ADMIN: ['*'], // Full access to everything
} as const

// ============================================
// PERMISSION HELPER FUNCTIONS
// ============================================

/**
 * Check if admin has a specific permission
 */
export function hasPermission(
  adminPermissions: string[],
  requiredPermission: string
): boolean {
  // Super admin with wildcard
  if (adminPermissions.includes('*')) {
    return true
  }
  
  // Direct permission match
  if (adminPermissions.includes(requiredPermission)) {
    return true
  }
  
  // Wildcard permission (e.g., "products.*" allows "products.view")
  const [category] = requiredPermission.split('.')
  if (adminPermissions.includes(`${category}.*`)) {
    return true
  }
  
  return false
}

/**
 * Check if admin has any of the required permissions
 */
export function hasAnyPermission(
  adminPermissions: string[],
  requiredPermissions: string[]
): boolean {
  return requiredPermissions.some(permission => 
    hasPermission(adminPermissions, permission)
  )
}

/**
 * Check if admin has all required permissions
 */
export function hasAllPermissions(
  adminPermissions: string[],
  requiredPermissions: string[]
): boolean {
  return requiredPermissions.every(permission => 
    hasPermission(adminPermissions, permission)
  )
}

/**
 * Get permissions for a department
 */
export function getPermissionsForDepartment(
  department: keyof typeof DEPARTMENT_PERMISSIONS
): readonly string[] {
  return DEPARTMENT_PERMISSIONS[department] || []
}

/**
 * Validate permission string format
 */
export function isValidPermission(permission: string): boolean {
  if (permission === '*') return true
  
  const pattern = /^[a-z_]+\.[a-z_*]+$/
  return pattern.test(permission)
}

/**
 * Get all available permissions
 */
export function getAllPermissions(): string[] {
  return Object.values(PERMISSIONS)
}

/**
 * Group permissions by category
 */
export function getPermissionsByCategory(): Record<string, string[]> {
  const grouped: Record<string, string[]> = {}
  
  Object.values(PERMISSIONS).forEach(permission => {
    const [category] = permission.split('.')
    if (!grouped[category]) {
      grouped[category] = []
    }
    grouped[category].push(permission)
  })
  
  return grouped
}

// ============================================
// PERMISSION DESCRIPTIONS
// ============================================

export const PERMISSION_DESCRIPTIONS: Record<string, string> = {
  [PERMISSIONS.PRODUCTS_UPDATE]: 'Update product details, images, and descriptions',
  [PERMISSIONS.ORDERS_PROCESS]: 'Process orders in warehouse, manage inventory',
  [PERMISSIONS.SHIPPING_UPDATE]: 'Update shipping status and tracking information',
  [PERMISSIONS.RETURNS_APPROVE]: 'Approve or reject return requests',
  [PERMISSIONS.REFUNDS_PROCESS]: 'Process refunds for approved returns',
  [PERMISSIONS.TICKETS_REPLY]: 'Reply to customer support tickets',
  [PERMISSIONS.ANALYTICS_FINANCE]: 'View financial reports and revenue data',
  [PERMISSIONS.ADMINS_PERMISSIONS]: 'Manage admin user permissions',
}
