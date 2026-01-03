/**
 * Disposable email detector
 * Identifies temporary/disposable email services
 */

export class DisposableDetector {
    // Common disposable email domains
    private static readonly DISPOSABLE_DOMAINS = new Set([
        // Popular temporary email services
        '10minutemail.com',
        '20minutemail.com',
        'tempmail.com',
        'temp-mail.org',
        'guerrillamail.com',
        'mailinator.com',
        'maildrop.cc',
        'throwaway.email',
        'getnada.com',
        'trashmail.com',
        'yopmail.com',
        'fakeinbox.com',
        'sharklasers.com',
        'grr.la',
        'mailnesia.com',
        'mintemail.com',
        'mytrashmail.com',
        'spam4.me',
        'tempr.email',
        'mohmal.com',
        'dispostable.com',
        'throwawaymail.com',
        'emailondeck.com',
        'guerrillamailblock.com',
        'mailcatch.com',
        'mailnator.com',
        'trashmail.net',
        'wegwerfmail.de',
        'wegwerfemail.de',
        '10mail.org',
        'fakemail.fr',
        'jetable.org',
        'nospam.ze.tc',
        'notsharingmy.info',
        'spamgourmet.com',
        'trash-mail.at',
        'trashmail.at',
        'trashymail.com',
        'discardmail.com',
        'trbvm.com',
        'spambox.us',
        'binkmail.com',
        'crazymailing.com',
        'mail-temporaire.fr',
        'meltmail.com',
        'getairmail.com',
        'armyspy.com',
        'cuvox.de',
        'dayrep.com',
        'einrot.com',
        'fleckens.hu',
        'gustr.com',
        'jourrapide.com',
        'rhyta.com',
        'superrito.com',
        'teleworm.us',
        'dropmail.me'
    ]);

    // Patterns that indicate disposable emails
    private static readonly DISPOSABLE_PATTERNS = [
        /temp.*mail/i,
        /trash.*mail/i,
        /fake.*mail/i,
        /disposable/i,
        /throwaway/i,
        /guerrilla/i,
        /mailinator/i,
        /\d+minutemail/i
    ];

    /**
     * Check if email domain is disposable
     */
    static isDisposable(domain: string): boolean {
        const lowerDomain = domain.toLowerCase();

        // Check exact match
        if (this.DISPOSABLE_DOMAINS.has(lowerDomain)) {
            return true;
        }

        // Check patterns
        return this.DISPOSABLE_PATTERNS.some(pattern => pattern.test(lowerDomain));
    }

    /**
     * Get confidence score (0-100) for disposable detection
     */
    static getDisposableConfidence(domain: string): number {
        if (this.DISPOSABLE_DOMAINS.has(domain.toLowerCase())) {
            return 100; // Known disposable
        }

        const matchingPatterns = this.DISPOSABLE_PATTERNS.filter(
            pattern => pattern.test(domain.toLowerCase())
        );

        if (matchingPatterns.length > 0) {
            return 80; // Likely disposable based on pattern
        }

        return 0; // Not disposable
    }
}

