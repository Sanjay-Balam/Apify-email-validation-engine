/**
 * Email syntax validator
 * Validates email format using RFC 5322 compliant regex
 */

export interface SyntaxValidationResult {
    isValid: boolean;
    email: string;
    localPart?: string;
    domain?: string;
    error?: string;
}

export class SyntaxValidator {
    // RFC 5322 compliant email regex
    private static readonly EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

    /**
     * Validate email syntax
     */
    static validate(email: string): SyntaxValidationResult {
        // Trim and lowercase
        const trimmedEmail = email.trim().toLowerCase();

        // Check length
        if (trimmedEmail.length === 0) {
            return {
                isValid: false,
                email: trimmedEmail,
                error: 'Email is empty'
            };
        }

        if (trimmedEmail.length > 320) {
            return {
                isValid: false,
                email: trimmedEmail,
                error: 'Email is too long (max 320 characters)'
            };
        }

        // Check for @ symbol
        if (!trimmedEmail.includes('@')) {
            return {
                isValid: false,
                email: trimmedEmail,
                error: 'Email missing @ symbol'
            };
        }

        // Split into local and domain parts
        const parts = trimmedEmail.split('@');
        if (parts.length !== 2) {
            return {
                isValid: false,
                email: trimmedEmail,
                error: 'Email has multiple @ symbols'
            };
        }

        const [localPart, domain] = parts;

        // Validate local part
        if (localPart.length === 0) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Local part is empty'
            };
        }

        if (localPart.length > 64) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Local part is too long (max 64 characters)'
            };
        }

        // Validate domain
        if (domain.length === 0) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Domain is empty'
            };
        }

        if (domain.length > 255) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Domain is too long (max 255 characters)'
            };
        }

        // Check for valid TLD (at least 2 characters)
        const domainParts = domain.split('.');
        if (domainParts.length < 2) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Domain missing TLD'
            };
        }

        const tld = domainParts[domainParts.length - 1];
        if (tld.length < 2) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'TLD too short (min 2 characters)'
            };
        }

        // Full regex validation
        if (!this.EMAIL_REGEX.test(trimmedEmail)) {
            return {
                isValid: false,
                email: trimmedEmail,
                localPart,
                domain,
                error: 'Invalid email format'
            };
        }

        return {
            isValid: true,
            email: trimmedEmail,
            localPart,
            domain
        };
    }
}

