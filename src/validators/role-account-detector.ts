/**
 * Role account detector
 * Identifies generic/role-based email addresses
 */

export class RoleAccountDetector {
    // Common role-based prefixes
    private static readonly ROLE_PREFIXES = new Set([
        'admin',
        'administrator',
        'info',
        'contact',
        'support',
        'help',
        'helpdesk',
        'sales',
        'marketing',
        'service',
        'team',
        'office',
        'hello',
        'hi',
        'enquiry',
        'inquiry',
        'noreply',
        'no-reply',
        'donotreply',
        'postmaster',
        'webmaster',
        'hostmaster',
        'abuse',
        'security',
        'privacy',
        'legal',
        'billing',
        'accounts',
        'hr',
        'jobs',
        'career',
        'careers',
        'recruiting',
        'recruitment',
        'press',
        'media',
        'news',
        'feedback',
        'complaints',
        'customerservice',
        'customer-service',
        'orders',
        'returns',
        'shipping',
        'invoice',
        'invoices',
        'accounting',
        'finance',
        'payroll',
        'it',
        'tech',
        'technical',
        'dev',
        'development',
        'api',
        'developers'
    ]);

    /**
     * Check if email is a role account
     */
    static isRoleAccount(localPart: string): boolean {
        const lowerLocal = localPart.toLowerCase();

        // Check exact match
        if (this.ROLE_PREFIXES.has(lowerLocal)) {
            return true;
        }

        // Check if starts with role prefix
        return Array.from(this.ROLE_PREFIXES).some(role => 
            lowerLocal === role || 
            lowerLocal.startsWith(role + '.') ||
            lowerLocal.startsWith(role + '-') ||
            lowerLocal.startsWith(role + '_')
        );
    }

    /**
     * Get the role type if detected
     */
    static getRoleType(localPart: string): string | null {
        const lowerLocal = localPart.toLowerCase();

        for (const role of this.ROLE_PREFIXES) {
            if (lowerLocal === role || 
                lowerLocal.startsWith(role + '.') ||
                lowerLocal.startsWith(role + '-') ||
                lowerLocal.startsWith(role + '_')) {
                return role;
            }
        }

        return null;
    }

    /**
     * Determine if email is personal vs business role
     */
    static getAccountType(localPart: string): 'personal' | 'role' | 'unknown' {
        if (this.isRoleAccount(localPart)) {
            return 'role';
        }

        // Check if looks like a personal name (firstname.lastname pattern)
        if (/^[a-z]+\.[a-z]+$/i.test(localPart)) {
            return 'personal';
        }

        return 'unknown';
    }
}

