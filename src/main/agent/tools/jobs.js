import { z } from "zod";
import { tool } from "./define.js";
import { AgentError } from "../schemas.js";

/**
 * The full edition's job tracker and mail queue. This source is the lite edition, which has no
 * job or queue store, so these are defined for the registry (and app_get_info) but only
 * registered in a full build; calling one here returns edition_unavailable.
 */
const unavailable = () => {
  throw new AgentError("edition_unavailable", "The job tracker and mail queue are only in the full edition of Blackhole Email.");
};

const full = (def) => tool({ edition: "full", output: { result: z.looseObject({}) }, run: unavailable, ...def });

export function jobTools() {
  return [
    full({ name: "jobs_list", title: "List tracked jobs", description: "Jobs in the tracker, with status and stage. Full edition only.", scope: "jobs:read", input: { status: z.string().optional() } }),
    full({ name: "jobs_get", title: "Get a tracked job", description: "One job with notes, interview dates and linked thread or event. Full edition only.", scope: "jobs:read", input: { jobId: z.string() } }),
    full({ name: "jobs_add", kind: "write", title: "Add a job", description: "Adds a job to the tracker. Full edition only.", scope: "jobs:write", input: { company: z.string(), role: z.string(), url: z.string().optional(), status: z.string().optional() } }),
    full({
      name: "jobs_update",
      kind: "write",
      title: "Change a job",
      description: "Changes a job's status, stage, notes, interview dates, or linked thread or event. Full edition only.",
      scope: "jobs:write",
      input: { jobId: z.string(), status: z.string().optional(), stage: z.string().optional(), notes: z.string().optional(), interviewAt: z.string().optional(), threadId: z.string().optional(), eventId: z.string().optional() }
    }),
    full({ name: "jobs_remove", kind: "write", title: "Remove a job", description: "Removes a job. Needs approval. Full edition only.", scope: "jobs:write", annotations: { destructiveHint: true }, approval: () => ({ summary: "Remove a job." }), input: { jobId: z.string(), approvalId: z.string().optional() } }),
    full({ name: "queue_list", title: "List the mail queue", description: "Addresses queued for mailing. Full edition only.", scope: "jobs:read", input: {} }),
    full({ name: "queue_add", kind: "write", title: "Queue an address", description: "Adds an address to the mail queue. Full edition only.", scope: "jobs:write", input: { email: z.string(), pageUrl: z.string().optional() } }),
    full({ name: "queue_remove", kind: "write", title: "Unqueue an address", description: "Removes an address from the mail queue. Full edition only.", scope: "jobs:write", input: { email: z.string() } }),
    full({ name: "queue_send", kind: "send", title: "Send the mail queue", description: "Sends queued mail. Needs approval. Full edition only.", scope: "mail:send", approval: () => ({ summary: "Send the mail queue." }), input: { approvalId: z.string().optional() } })
  ];
}
