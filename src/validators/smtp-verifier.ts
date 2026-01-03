/**
 * SMTP mailbox verifier
 * Connects to mail server to verify if mailbox exists
 * WARNING: This can be rate-limited by mail servers
 */

import * as net from 'net';
import * as dns from 'dns/promises';

export interface SmtpVerificationResult {
    mailboxExists: boolean;
    smtpResponse?: string;
    error?: string;
}

export class SmtpVerifier {
    private static readonly TIMEOUT = 10000; // 10 seconds
    private static readonly FROM_EMAIL = 'verify@apify.com';

    /**
     * Verify if mailbox exists via SMTP
     * Note: Many servers block this, so results may be unreliable
     */
    static async verify(email: string, mxRecords: string[]): Promise<SmtpVerificationResult> {
        if (!mxRecords || mxRecords.length === 0) {
            return {
                mailboxExists: false,
                error: 'No MX records available'
            };
        }

        // Try first MX server (highest priority)
        const mxHost = mxRecords[0];

        try {
            const result = await this.verifyViaSMTP(email, mxHost);
            return result;
        } catch (error: any) {
            return {
                mailboxExists: false,
                error: `SMTP verification failed: ${error.message}`
            };
        }
    }

    /**
     * Perform actual SMTP check
     */
    private static async verifyViaSMTP(email: string, mxHost: string): Promise<SmtpVerificationResult> {
        return new Promise((resolve, reject) => {
            const client = net.createConnection(25, mxHost);
            let step = 0;
            let response = '';

            const timeout = setTimeout(() => {
                client.destroy();
                reject(new Error('SMTP connection timeout'));
            }, this.TIMEOUT);

            client.on('data', (data) => {
                response += data.toString();
                const lines = response.split('\r\n');

                // Process each complete line
                for (const line of lines) {
                    if (!line) continue;

                    const code = parseInt(line.substring(0, 3));

                    // Handle different steps
                    if (step === 0 && code === 220) {
                        // Server ready
                        client.write(`HELO apify.com\r\n`);
                        step = 1;
                    } else if (step === 1 && code === 250) {
                        // HELO accepted
                        client.write(`MAIL FROM:<${this.FROM_EMAIL}>\r\n`);
                        step = 2;
                    } else if (step === 2 && code === 250) {
                        // MAIL FROM accepted
                        client.write(`RCPT TO:<${email}>\r\n`);
                        step = 3;
                    } else if (step === 3) {
                        // RCPT TO response
                        clearTimeout(timeout);
                        client.write('QUIT\r\n');
                        client.end();

                        if (code === 250) {
                            resolve({
                                mailboxExists: true,
                                smtpResponse: line
                            });
                        } else if (code === 550 || code === 551 || code === 553) {
                            resolve({
                                mailboxExists: false,
                                smtpResponse: line
                            });
                        } else {
                            resolve({
                                mailboxExists: false,
                                smtpResponse: line,
                                error: 'Uncertain SMTP response'
                            });
                        }
                    }
                }
            });

            client.on('error', (error) => {
                clearTimeout(timeout);
                reject(error);
            });

            client.on('end', () => {
                clearTimeout(timeout);
                if (step < 3) {
                    reject(new Error('SMTP connection ended prematurely'));
                }
            });
        });
    }
}

