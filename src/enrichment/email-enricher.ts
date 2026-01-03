/**
 * Email enrichment service
 * Basic enrichment without requiring API keys
 */

export interface EnrichmentData {
    firstName?: string;
    lastName?: string;
    fullName?: string;
    company?: string;
    jobTitle?: string;
    location?: string;
    confidence: number;
}

export class EmailEnricher {
    /**
     * Extract basic information from email
     * This is a simple implementation - in production you'd use APIs
     */
    static async enrich(email: string, domain: string): Promise<EnrichmentData> {
        const enrichment: EnrichmentData = {
            confidence: 0
        };

        // Try to extract name from local part
        const localPart = email.split('@')[0];
        const nameInfo = this.extractNameFromLocal(localPart);

        if (nameInfo) {
            enrichment.firstName = nameInfo.firstName;
            enrichment.lastName = nameInfo.lastName;
            enrichment.fullName = nameInfo.fullName;
            enrichment.confidence += 30;
        }

        // Try to extract company from domain
        const companyName = this.extractCompanyFromDomain(domain);
        if (companyName) {
            enrichment.company = companyName;
            enrichment.confidence += 20;
        }

        return enrichment;
    }

    /**
     * Extract name from email local part
     * Examples:
     *   john.doe -> John Doe
     *   j.smith -> J Smith
     *   johndoe -> John Doe (not reliable)
     */
    private static extractNameFromLocal(localPart: string): {
        firstName: string;
        lastName?: string;
        fullName: string;
    } | null {
        // Remove numbers and common suffixes
        let cleaned = localPart
            .replace(/\d+$/, '') // Remove trailing numbers
            .replace(/[_.-]/g, ' ') // Replace separators with space
            .trim();

        if (!cleaned) return null;

        const parts = cleaned.split(/\s+/);

        if (parts.length >= 2) {
            // firstname.lastname pattern
            const firstName = this.capitalize(parts[0]);
            const lastName = this.capitalize(parts[parts.length - 1]);
            return {
                firstName,
                lastName,
                fullName: `${firstName} ${lastName}`
            };
        } else if (parts.length === 1 && parts[0].length > 1) {
            // Single word - capitalize it
            const name = this.capitalize(parts[0]);
            return {
                firstName: name,
                fullName: name
            };
        }

        return null;
    }

    /**
     * Extract company name from domain
     * Examples:
     *   apple.com -> Apple
     *   microsoft.com -> Microsoft
     *   google.co.uk -> Google
     */
    private static extractCompanyFromDomain(domain: string): string | null {
        // Skip free email providers
        const freeProviders = new Set([
            'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
            'aol.com', 'icloud.com', 'protonmail.com', 'mail.com',
            'zoho.com', 'yandex.com', 'gmx.com', 'fastmail.com'
        ]);

        if (freeProviders.has(domain.toLowerCase())) {
            return null;
        }

        // Extract main domain (before TLD)
        const parts = domain.split('.');
        if (parts.length < 2) return null;

        // Get second-to-last part (main domain)
        // example.com -> example
        // example.co.uk -> example
        const mainDomain = parts.length > 2 ? parts[parts.length - 2] : parts[0];

        return this.capitalize(mainDomain);
    }

    /**
     * Capitalize first letter
     */
    private static capitalize(str: string): string {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }
}

