import data from '~/data/schemes.json';

export const GET = () =>
  new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
