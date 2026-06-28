import type { AssistantMessageInput, AssistantMessageOutput } from "../types.js";

export interface PipelineContext {
  input: AssistantMessageInput;
  output?: AssistantMessageOutput;
  [key: string]: any;
}

export interface Stage {
  execute(context: PipelineContext): Promise<PipelineContext>;
}
