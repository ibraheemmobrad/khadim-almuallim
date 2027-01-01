import { z } from 'zod';

// Zod's faster mode builds functions from strings, which the Content-Security-Policy forbids.
z.config({ jitless: true });

export { z };
