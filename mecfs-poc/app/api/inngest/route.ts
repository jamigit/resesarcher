import { serve } from 'inngest/next'
import { inngest } from '../../../inngest/client'
import { processPapers } from '../../../inngest/functions/process-papers'

// Teaching: Inngest uses a single webhook endpoint (this route) to receive
// all events and function calls. The serve() helper registers all your
// functions and handles the GET/POST/PUT verbs that Inngest's protocol needs.
//
// GET  → Inngest introspects which functions are registered here
// POST → Inngest sends event payloads to trigger functions
// PUT  → Inngest syncs the function list on deploy
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processPapers],
})
