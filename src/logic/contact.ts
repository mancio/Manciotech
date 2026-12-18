export const CONTACT_EMAIL = 'andrea@manciotech.net';
const ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;

export async function sendContactMessage(payload: Record<string, string>): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
        const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
        const result: {success?: boolean | string; message?: string} = await response.json();
        if (!response.ok || !(result.success === true || result.success === 'true')) {
            throw new Error(typeof result.message === 'string' ? result.message.trim() : '');
        }
    } finally {
        clearTimeout(timeout);
    }
}
