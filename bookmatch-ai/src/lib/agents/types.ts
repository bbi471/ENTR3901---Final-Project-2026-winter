export type AgentName = "reader-profile" | "book-research" | "book-analysis" | "recommendation";

export class AgentError extends Error {
  readonly agent: AgentName;
  readonly cause: unknown;

  constructor(agent: AgentName, message: string, cause?: unknown) {
    super(message);
    this.name = "AgentError";
    this.agent = agent;
    this.cause = cause;
  }
}

export function wrapAgentError(agent: AgentName, message: string, error: unknown): AgentError {
  return error instanceof AgentError ? error : new AgentError(agent, message, error);
}