import { config } from 'dotenv';
config();

import '@/ai/flows/generate-initial-caption.ts';
import '@/ai/flows/add-emotional-tone-to-caption.ts';
import '@/ai/flows/generate-image-prompt.ts';
