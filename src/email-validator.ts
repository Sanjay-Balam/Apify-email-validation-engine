/**
 * Main email validator
 * Orchestrates all validation steps
 */

import { Actor, log } from 'apify';
import { SyntaxValidator } from './validators/syntax-validator.js';
import { DomainValidator } from './validators/domain-validator.js';
import { DisposableDetector } from './validators/disposable-detector.js';
import { RoleAccountDetector } from './validators/role-account-detector.js';
import { SmtpVerifier } from './validators/smtp-verifier.js';
import { EmailEnricher } from './enrichment/email-enricher.js';

export interface ValidationOptions {
    validateSyntax: boolean;
    checkDomain: boolean;
    checkMailbox: boolean;
    detectDisposable: boolean;
    detectRoleAccount: boolean;
    enrichData: boolean;
    timeout: number;
}

export interface ValidationResult {
    email: string;
    isValid: boolean;
    status: 'valid' | 'invalid' | 'risky' | 'unknown';
    
    // Validation details
    validation: {
        syntaxValid: boolean;
        domainExists: boolean;
        hasMxRecords: boolean;
        mailboxExists?: boolean;
        isDisposable: boolean;
        isRoleAccount: boolean;
    };

    // Additional info
    info: {
        localPart?: string;
        domain?: string;
        mxRecords?: string[];
        accountType?: 'personal' | 'role' | 'unknown';
        roleType?: string;
        disposableConfidence?: number;
    };

    // Enrichment data (if enabled)
    enrichment?: {
        firstName?: string;
        lastName?: string;
        fullName?: string;
        company?: string;
        jobTitle?: string;
        location?: string;
        confidence?: number;
    };

    // Errors and warnings
    errors: string[];
    warnings: string[];
}

export class EmailValidator {
    /**
     * Validate a single email address
     */
    static async validateEmail(
        email: string,
        options: ValidationOptions
    ): Promise<ValidationResult> {
        const result: ValidationResult = {
            email: email.trim().toLowerCase(),
            isValid: false,
            status: 'unknown',
            validation: {
                syntaxValid: false,
                domainExists: false,
                hasMxRecords: false,
                isDisposable: false,
                isRoleAccount: false
            },
            info: {},
            errors: [],
            warnings: []
        };

        try {
            // Step 1: Syntax validation
            if (options.validateSyntax) {
                log.info(`Validating syntax for: ${email}`);
                const syntaxResult = SyntaxValidator.validate(email);

                result.validation.syntaxValid = syntaxResult.isValid;
                result.info.localPart = syntaxResult.localPart;
                result.info.domain = syntaxResult.domain;

                if (!syntaxResult.isValid) {
                    result.errors.push(syntaxResult.error || 'Invalid syntax');
                    result.status = 'invalid';
                    return result;
                }
            }

            const domain = result.info.domain!;
            const localPart = result.info.localPart!;

            // Step 2: Domain validation
            if (options.checkDomain) {
                log.info(`Checking domain for: ${email}`);
                const domainResult = await DomainValidator.validate(domain);

                result.validation.domainExists = domainResult.domainExists;
                result.validation.hasMxRecords = domainResult.hasMxRecords;
                result.info.mxRecords = domainResult.mxRecords;

                if (!domainResult.domainExists) {
                    result.errors.push('Domain does not exist');
                    result.status = 'invalid';
                    return result;
                }

                if (!domainResult.hasMxRecords) {
                    result.warnings.push('Domain has no MX records');
                }
            }

            // Step 3: Disposable email detection
            if (options.detectDisposable) {
                log.info(`Checking for disposable email: ${email}`);
                result.validation.isDisposable = DisposableDetector.isDisposable(domain);
                result.info.disposableConfidence = DisposableDetector.getDisposableConfidence(domain);

                if (result.validation.isDisposable) {
                    result.warnings.push('Disposable/temporary email address');
                    result.status = 'risky';
                }
            }

            // Step 4: Role account detection
            if (options.detectRoleAccount) {
                log.info(`Checking for role account: ${email}`);
                result.validation.isRoleAccount = RoleAccountDetector.isRoleAccount(localPart);
                result.info.accountType = RoleAccountDetector.getAccountType(localPart);
                result.info.roleType = RoleAccountDetector.getRoleType(localPart) || undefined;

                if (result.validation.isRoleAccount) {
                    result.warnings.push(`Role/generic email (${result.info.roleType})`);
                }
            }

            // Step 5: SMTP verification (optional, can be slow)
            if (options.checkMailbox && result.info.mxRecords && result.info.mxRecords.length > 0) {
                log.info(`Verifying mailbox via SMTP: ${email}`);
                try {
                    const smtpResult = await SmtpVerifier.verify(email, result.info.mxRecords);
                    result.validation.mailboxExists = smtpResult.mailboxExists;

                    if (!smtpResult.mailboxExists) {
                        result.errors.push('Mailbox does not exist');
                        result.status = 'invalid';
                        return result;
                    }
                } catch (error: any) {
                    result.warnings.push(`SMTP verification unavailable: ${error.message}`);
                }
            }

            // Step 6: Enrichment (optional)
            if (options.enrichData) {
                log.info(`Enriching data for: ${email}`);
                try{
                    const enrichmentData = await EmailEnricher.enrich(email, domain);
                    result.enrichment = enrichmentData;
                } catch (error: any) {
                    result.warnings.push(`Enrichment failed: ${error.message}`);
                }
            }

            // Determine final status
            if (result.errors.length === 0) {
                if (result.validation.isDisposable) {
                    result.status = 'risky';
                } else {
                    result.status = 'valid';
                }
                result.isValid = true;
            }

        } catch (error: any) {
            result.errors.push(`Validation failed: ${error.message}`);
            result.status = 'invalid';
        }

        return result;
    }

    /**
     * Validate multiple emails
     */
    static async validateBatch(
        emails: string[],
        options: ValidationOptions
    ): Promise<ValidationResult[]> {
        const results: ValidationResult[] = [];

        for (const email of emails) {
            try {
                const result = await this.validateEmail(email, options);
                results.push(result);

                // Save to dataset
                await Actor.pushData(result);

            } catch (error: any) {
                log.error(`Failed to validate ${email}: ${error.message}`);
                results.push({
                    email: email,
                    isValid: false,
                    status: 'invalid',
                    validation: {
                        syntaxValid: false,
                        domainExists: false,
                        hasMxRecords: false,
                        isDisposable: false,
                        isRoleAccount: false
                    },
                    info: {},
                    errors: [error.message],
                    warnings: []
                });
            }
        }

        return results;
    }
}

