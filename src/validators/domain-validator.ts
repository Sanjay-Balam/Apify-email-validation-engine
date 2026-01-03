/**
 * Domain validator
 * Checks DNS records and MX records for email domain
 */

import { promises as dns } from 'dns';

export interface DomainValidationResult {
    domainExists: boolean;
    hasMxRecords: boolean;
    mxRecords?: string[];
    error?: string;
}

export class DomainValidator {
    /**
     * Validate domain and check MX records
     */
    static async validate(domain: string): Promise<DomainValidationResult> {
        try {
            // Try to resolve MX records
            const mxRecords = await dns.resolveMx(domain);

            if (mxRecords && mxRecords.length > 0) {
                // Sort by priority (lower number = higher priority)
                const sortedMx = mxRecords
                    .sort((a, b) => a.priority - b.priority)
                    .map(mx => mx.exchange);

                return {
                    domainExists: true,
                    hasMxRecords: true,
                    mxRecords: sortedMx
                };
            }

            return {
                domainExists: true,
                hasMxRecords: false,
                error: 'Domain has no MX records'
            };

        } catch (error: any) {
            // Check error type
            if (error.code === 'ENODATA' || error.code === 'ENOTFOUND') {
                // Try to check if domain exists at all (A/AAAA records)
                try {
                    await dns.resolve4(domain);
                    return {
                        domainExists: true,
                        hasMxRecords: false,
                        error: 'Domain exists but has no MX records'
                    };
                } catch {
                    return {
                        domainExists: false,
                        hasMxRecords: false,
                        error: 'Domain does not exist'
                    };
                }
            }

            return {
                domainExists: false,
                hasMxRecords: false,
                error: `DNS lookup failed: ${error.message}`
            };
        }
    }

    /**
     * Check if domain is catch-all (accepts all emails)
     */
    static async isCatchAll(domain: string): Promise<boolean> {
        // This is a simplified check
        // In production, you'd try to verify a random/fake email
        // and see if it gets accepted
        return false; // Implement if needed
    }
}

