import { createClient } from "@/lib/supabase/server";
import { runRecommendationWorkflow, WorkflowExecutionError } from "@/lib/agents/run-recommendation-workflow";
import { AgentError } from "@/lib/agents/types";

export async function GET() {
  return Response.json({ error: "Use POST to request recommendations." }, { status: 405 });
}

export async function POST(request: Request) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return Response.json({ error: "Supabase authentication is not configured." }, { status: 503 });
  }

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json({ error: "Sign in to request recommendations." }, { status: 401 });
    }
  } catch {
    return Response.json({ error: "Supabase authentication is temporarily unavailable." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const readerRequest = body && typeof body === "object" && "request" in body
    ? (body as { request?: unknown }).request
    : undefined;
  if (typeof readerRequest !== "string" || !readerRequest.trim() || readerRequest.length > 3000) {
    return Response.json({ error: "Provide a reading request between 1 and 3000 characters." }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const emit = (event: unknown) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The client may have disconnected while an agent was running.
        }
      };

      void runRecommendationWorkflow(readerRequest, {
        onProgress: (record) => emit({ event: "progress", record }),
      })
        .then((result) => emit({ event: "result", result }))
        .catch((error) => {
          if (error instanceof WorkflowExecutionError) {
            const agentError = error.cause instanceof AgentError ? error.cause : undefined;
            emit({
              event: "error",
              error: error.message,
              agent: agentError?.agent,
              executionTrace: error.executionTrace,
            });
            return;
          }
          emit({ event: "error", error: "The recommendation workflow failed." });
        })
        .finally(() => {
          try {
            controller.close();
          } catch {
            // The stream may already be canceled after a client disconnect.
          }
        });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}