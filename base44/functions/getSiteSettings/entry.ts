import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getPrelaunchMode } from '../../shared/prelaunch.js';

// Public: the one setting any visitor's page needs. Never exposes anything else.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    return Response.json({ prelaunch_mode: await getPrelaunchMode(base44) });
  } catch {
    return Response.json({ prelaunch_mode: true });
  }
}