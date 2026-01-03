/**
 * Main entry point for Email Validation & Enrichment Engine
 */

import { Actor, log } from 'apify';
import { EmailValidator, ValidationOptions } from './email-validator.js';

interface Input {
    emails: string[];
    validateSyntax?: boolean;
    checkDomain?: boolean;
    checkMailbox?: boolean;
    detectDisposable?: boolean;
    detectRoleAccount?: boolean;
    enrichData?: boolean;
    timeout?: number;
}

// Main Actor code
await Actor.main(async () => {
    log.info('Email Validation & Enrichment Engine starting...');

    // Get input
    const input = await Actor.getInput<Input>();

    if (!input || !input.emails || input.emails.length === 0) {
        throw new Error('No emails provided in input');
    }

    log.info(`Processing ${input.emails.length} email(s)...`);

    // Prepare validation options
    const options: ValidationOptions = {
        validateSyntax: input.validateSyntax !== false, // Default true
        checkDomain: input.checkDomain !== false, // Default true
        checkMailbox: input.checkMailbox === true, // Default false (can be rate-limited)
        detectDisposable: input.detectDisposable !== false, // Default true
        detectRoleAccount: input.detectRoleAccount !== false, // Default true
        enrichData: input.enrichData === true, // Default false
        timeout: input.timeout || 10
    };

    log.info('Validation options:', options);

    // Validate emails
    const results = await EmailValidator.validateBatch(input.emails, options);

    // Summary statistics
    const stats = {
        total: results.length,
        valid: results.filter(r => r.status === 'valid').length,
        invalid: results.filter(r => r.status === 'invalid').length,
        risky: results.filter(r => r.status === 'risky').length,
        disposable: results.filter(r => r.validation.isDisposable).length,
        roleAccounts: results.filter(r => r.validation.isRoleAccount).length
    };

    log.info('Validation complete!');
    log.info('Summary:', stats);

    // Set output
    await Actor.setValue('OUTPUT', {
        summary: stats,
        results: results
    });

    log.info('Email Validation Engine finished successfully! 🎉');
});

