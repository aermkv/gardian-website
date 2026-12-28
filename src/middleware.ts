import { defineMiddleware } from 'astro:middleware';
import { keepNamesTogether } from './lib/product-names';

/** Every page: product names stay on one line (src/lib/product-names.ts). */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  return new Response(keepNamesTogether(await response.text()), response);
});
