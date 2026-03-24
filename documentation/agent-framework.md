# Microsoft Agent Framework

> .NET/C# framework for building AI agents. Successor to Semantic Kernel + AutoGen.
> Last updated: 02/2026

## Table of Contents

- [Overview](#overview)
- [Core Concepts](#core-concepts)
- [Providers](#providers)
- [Tools](#tools)
- [Conversations and Memory](#conversations-and-memory)
- [Middleware](#middleware)
- [Custom Agents](#custom-agents)
- [Workflows](#workflows)
- [Orchestration Patterns](#orchestration-patterns)
- [Integrations](#integrations)
- [Azure Functions (Durable)](#azure-functions-durable)
- [OpenAI-Compatible Endpoints](#openai-compatible-endpoints)
- [Purview Integration](#purview-integration)
- [M365 Integration](#m365-integration)
- [A2A Protocol Integration](#a2a-protocol-integration)
- [AG-UI Protocol Integration](#ag-ui-protocol-integration)
- [Security Considerations](#security-considerations)
- [NuGet Packages](#nuget-packages)

---

## Overview

The Microsoft Agent Framework is a .NET SDK for building AI agents and multi-agent systems. It provides:

- **Single-agent** capabilities with tool use, memory, and middleware
- **Multi-agent orchestration** patterns (sequential, concurrent, handoff, group chat)
- **Workflow engine** with graph-based execution (BSP/superstep model)
- **Protocol support** for OpenAI, A2A, and AG-UI
- **Integration** with Azure AI Foundry, Azure Functions, Purview, and M365

### Key NuGet Package

```bash
dotnet add package Microsoft.Agents.AI --prerelease
```

---

## Core Concepts

### AIAgent

The base abstraction for all agents. Created from an `IChatClient`:

```csharp
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

IChatClient chatClient = new AzureOpenAIClient(
    new Uri(endpoint),
    new DefaultAzureCredential())
    .GetChatClient(deploymentName)
    .AsIChatClient();

AIAgent agent = chatClient.AsAIAgent(
    instructions: "You are a helpful assistant.",
    name: "MyAgent");
```

### AgentResponse and AgentResponseUpdate

- `AgentResponse` — non-streaming result from `agent.RunAsync()`
- `AgentResponseUpdate` — streaming chunk from `agent.RunStreamingAsync()`

### AgentSession

Manages conversation state and history. Implementations:

- `InMemoryAgentSession` — in-process storage
- `ServiceIdAgentSession` — external storage (e.g., Cosmos DB)

### AgentThread

Represents a conversation thread. Maintains context across multiple requests.

```csharp
AgentThread thread = agent.GetNewThread();
```

### Running an Agent

**Non-streaming:**

```csharp
AgentResponse response = await agent.RunAsync("Hello!");
Console.WriteLine(response);
```

**Streaming:**

```csharp
await foreach (AgentRunResponseUpdate update in agent.RunStreamingAsync(messages, thread))
{
    foreach (AIContent content in update.Contents)
    {
        if (content is TextContent textContent)
            Console.Write(textContent.Text);
    }
}
```

---

## Providers

The Agent Framework supports multiple AI providers through `Microsoft.Extensions.AI`:

| Provider | Client Type | Auth |
|---|---|---|
| **Azure OpenAI** | `AzureOpenAIClient` (Chat Completion, Responses, Assistants) | `DefaultAzureCredential` |
| **OpenAI** | `OpenAIClient` | API Key |
| **Azure AI Foundry** | Via project connection | Managed Identity |
| **Anthropic** | Via Extensions.AI adapter | API Key |
| **Ollama** | Local endpoint | None |
| **GitHub Copilot** | GitHub token | OAuth |
| **Copilot Studio** | Connector | Azure AD |
| **Custom** | Implement `IChatClient` | Custom |

### Azure OpenAI Example

```csharp
using Azure.AI.OpenAI;
using Azure.Identity;
using Microsoft.Extensions.AI;

IChatClient chatClient = new AzureOpenAIClient(
        new Uri(endpoint),
        new DefaultAzureCredential())
    .GetChatClient(deploymentName)
    .AsIChatClient();
```

---

## Tools

### Function Tools

Define tools as C# methods with `[Description]` attributes:

```csharp
using Microsoft.Extensions.AI;

[Description("Get the current weather for a location.")]
static string GetWeather(string location)
{
    return $"The weather in {location} is sunny, 72F.";
}

AITool[] tools = [AIFunctionFactory.Create(GetWeather)];

AIAgent agent = chatClient.AsAIAgent(
    instructions: "You are a helpful assistant.",
    name: "WeatherAgent",
    tools: tools);
```

### Code Interpreter

Enables agents to execute code dynamically (via Azure OpenAI Assistants API).

### File Search

Search through uploaded files (via Azure OpenAI Assistants API).

### Web Search

Built-in web search tool for grounding responses with real-time data.

### MCP Tools (Model Context Protocol)

Connect to external tool servers:

- **Hosted MCP** — server runs remotely
- **Local MCP** — server runs locally (stdio transport)

### Tool Approval

Middleware-based approval for sensitive tool operations:

```csharp
AIAgent agent = baseAgent
    .AsBuilder()
    .Use(runFunc: null, runStreamingFunc: ApprovalMiddleware)
    .Build();
```

---

## Conversations and Memory

### Sessions

Sessions manage conversation state:

```csharp
// In-memory session
var session = new InMemoryAgentSession();

// Service-backed session (e.g., Cosmos DB)
var session = new ServiceIdAgentSession(sessionId, storageProvider);
```

### Context Providers

Inject additional context into agent conversations:

- **Memory AI Context Providers** — long-term memory retrieval
- **RAG AI Context Providers** — retrieval-augmented generation

### Storage

Pluggable storage backends:

- In-memory (default)
- Cosmos DB (via chat history provider)
- Custom implementations

---

## Middleware

Middleware intercepts agent runs at different levels. Applied via the builder pattern:

```csharp
AIAgent agent = baseAgent
    .AsBuilder()
    .Use(runFunc: MyMiddleware, runStreamingFunc: MyStreamingMiddleware)
    .Build();
```

### Middleware Types

| Type | Scope | Use Case |
|---|---|---|
| **Agent-run scope** | Per-run | Logging, tracing |
| **Chat-level** | Per-message | Content filtering |
| **Termination & Guardrails** | Run lifecycle | Safety checks, max turns |
| **Result Overrides** | Post-processing | Response transformation |
| **Exception Handling** | Error paths | Graceful degradation |
| **Shared State** | Cross-middleware | Data passing between middleware |
| **Runtime Context** | Per-execution | Request-scoped data |

### Middleware Signature

```csharp
static async IAsyncEnumerable<AgentRunResponseUpdate> MyMiddleware(
    IEnumerable<ChatMessage> messages,
    AgentThread thread,
    AgentRunOptions? options,
    AIAgent innerAgent,
    CancellationToken cancellationToken)
{
    Console.WriteLine("Before agent run");

    await foreach (var update in innerAgent.RunStreamingAsync(
        messages, thread, options, cancellationToken))
    {
        yield return update;
    }

    Console.WriteLine("After agent run");
}
```

---

## Custom Agents

Create custom agents by inheriting from `AIAgent`:

```csharp
public class MyCustomAgent : AIAgent
{
    public override Task<AgentSession> CreateSessionAsync(...) { /* ... */ }
    public override Task<AgentSession> DeserializeSessionAsync(...) { /* ... */ }
    public override async Task<AgentResponse> RunAsync(...) { /* ... */ }
    public override async IAsyncEnumerable<AgentRunResponseUpdate> RunStreamingAsync(...) { /* ... */ }
}
```

---

## Workflows

Graph-based workflow engine with a BSP (Bulk Synchronous Parallel) / superstep execution model.

### Core Components

- **`WorkflowBuilder`** — defines the workflow graph
- **`Executor`** — base class for workflow nodes
- **`[MessageHandler]`** — attribute to handle specific message types
- **`IWorkflowContext`** — access to workflow state and messaging

### Executor

```csharp
public class MyExecutor : Executor
{
    [MessageHandler]
    public async Task HandleMessage(MyMessage message, IWorkflowContext context)
    {
        await context.SendMessageAsync(new ResultMessage { Data = "processed" }, "next-node");
    }
}
```

### Edge Types

| Edge Type | Description |
|---|---|
| **Direct** | Always routes to target |
| **Conditional** | Routes based on predicate |
| **Switch-Case** | Routes based on value matching (`SwitchBuilder`) |
| **Multi-Selection (Fan-out)** | Routes to multiple targets |
| **Fan-in** | Waits for multiple inputs before proceeding |

### State Management

```csharp
await context.QueueStateUpdateAsync("myKey", newValue);
var value = await context.ReadStateAsync<string>("myKey");
```

### Checkpoints

Resume or rehydrate workflows via `CheckpointManager`.

### Workflow Events

- **Lifecycle events** — workflow start, complete, error
- **Executor events** — node start, complete
- **Superstep events** — step boundaries
- **Custom events** — user-defined

### Declarative Workflows (YAML)

Python-focused, YAML-based workflow definitions.

### Observability

OpenTelemetry spans for tracing workflow execution.

---

## Orchestration Patterns

### Sequential Orchestration

Pipeline of agents executed in order:

```csharp
AIAgent writer = chatClient.AsAIAgent("Write a short story.", name: "Writer");
AIAgent editor = chatClient.AsAIAgent("Edit for grammar.", name: "Editor");
AIAgent critic = chatClient.AsAIAgent("Provide feedback.", name: "Critic");

AIAgent pipeline = AgentWorkflowBuilder.BuildSequential(writer, editor, critic);
```

### Concurrent Orchestration

Parallel agents with aggregated results:

```csharp
AIAgent researcher = chatClient.AsAIAgent("Research the topic.", name: "Researcher");
AIAgent analyst = chatClient.AsAIAgent("Analyze the data.", name: "Analyst");

AIAgent parallel = AgentWorkflowBuilder.BuildConcurrent(researcher, analyst);
```

### Handoff Orchestration

Mesh topology with dynamic routing between agents:

```csharp
AIAgent triage = chatClient.AsAIAgent("Triage requests.", name: "Triage")
    .WithHandoffs(billing, technical, general);

AIAgent billing = chatClient.AsAIAgent("Handle billing.", name: "Billing")
    .WithHandoff(triage);

AIAgent workflow = AgentWorkflowBuilder.StartHandoffWith(triage);
```

- **`.WithHandoff(agent)`** — single handoff target
- **`.WithHandoffs(agents...)`** — multiple handoff targets
- Interactive multi-turn, context synchronization between agents

### Group Chat Orchestration

Star topology with a central orchestrator:

```csharp
AIAgent groupChat = AgentWorkflowBuilder
    .CreateGroupChatBuilderWith(designer, developer, reviewer)
    .WithManager(new RoundRobinGroupChatManager())
    .Build();
```

Speaker selection: `RoundRobinGroupChatManager` or custom managers.

### Magentic Orchestration

Not yet supported in C# (Python-focused).

---

## Integrations

| Integration | Description |
|---|---|
| **Azure AI Foundry Hosted Agents** | Deploy agents as managed services |
| **UI Frameworks** | AG-UI, Agent Framework Dev UI, Purview |
| **Chat History Providers** | In-Memory, Cosmos DB |
| **Memory AI Context Providers** | Long-term memory for agents |
| **RAG AI Context Providers** | Retrieval-augmented generation |

---

## Azure Functions (Durable)

Host agents as serverless, stateful Azure Functions.

### Package

```bash
dotnet add package Microsoft.Agents.AI.Hosting.AzureFunctions --prerelease
```

### Setup

```csharp
using IHost app = FunctionsApplication
    .CreateBuilder(args)
    .ConfigureFunctionsWebApplication()
    .ConfigureDurableAgents(options =>
    {
        options.AddAIAgent(mainAgent);
        options.AddAIAgent(translatorAgent);
    })
    .Build();

app.Run();
```

### Orchestration Function (Fan-out/Fan-in)

```csharp
[Function("agent_orchestration_workflow")]
public static async Task<Dictionary<string, string>> AgentOrchestrationWorkflow(
    [OrchestrationTrigger] TaskOrchestrationContext context)
{
    var input = context.GetInput<string>();

    DurableAIAgent mainAgent = context.GetAgent("MyDurableAgent");
    AgentResponse<TextResponse> mainResponse = await mainAgent.RunAsync<TextResponse>(input);
    string agentResponse = mainResponse.Result.Text;

    DurableAIAgent frenchAgent = context.GetAgent("FrenchTranslator");
    DurableAIAgent spanishAgent = context.GetAgent("SpanishTranslator");

    Task<AgentResponse<TextResponse>> frenchTask = frenchAgent.RunAsync<TextResponse>(agentResponse);
    Task<AgentResponse<TextResponse>> spanishTask = spanishAgent.RunAsync<TextResponse>(agentResponse);

    await Task.WhenAll(frenchTask, spanishTask);

    return new Dictionary<string, string>
    {
        ["original"] = agentResponse,
        ["french"] = (await frenchTask).Result.Text,
        ["spanish"] = (await spanishTask).Result.Text
    };
}
```

### Features

- Automatic conversation thread persistence
- Deterministic multi-agent orchestrations
- Human-in-the-loop with external events
- Fan-out/fan-in patterns
- Monitoring via Durable Task Scheduler dashboard (`http://localhost:8082`)
- Deploy with `azd deploy`

### Local Development

Requires **Azurite** (Azure Storage emulator) and **Durable Task Scheduler emulator**.

---

## OpenAI-Compatible Endpoints

Expose agents through standard OpenAI APIs.

### Package

```bash
dotnet add package Microsoft.Agents.AI.Hosting.OpenAI --prerelease
```

### Two Protocols

| Protocol | Method | Use Case |
|---|---|---|
| **Chat Completions API** | `MapOpenAIChatCompletions()` | Stateless, simple |
| **Responses API** | `MapOpenAIResponses()` + `MapOpenAIConversations()` | Stateful, **recommended** |

### Chat Completions Example

```csharp
var builder = WebApplication.CreateBuilder(args);

IChatClient chatClient = new AzureOpenAIClient(
        new Uri(endpoint), new DefaultAzureCredential())
    .GetChatClient(deploymentName).AsIChatClient();
builder.Services.AddSingleton(chatClient);

builder.AddOpenAIChatCompletions();
var pirateAgent = builder.AddAIAgent("pirate", instructions: "You are a pirate. Speak like a pirate.");
var app = builder.Build();

app.MapOpenAIChatCompletions(pirateAgent);
app.Run();
```

**Endpoint:** `POST /pirate/v1/chat/completions` — supports `"stream": true` for SSE.

### Responses API Example

```csharp
builder.AddOpenAIResponses();
builder.AddOpenAIConversations();
var pirateAgent = builder.AddAIAgent("pirate", instructions: "You are a pirate.");
var app = builder.Build();

app.MapOpenAIResponses(pirateAgent);
app.MapOpenAIConversations();
app.Run();
```

**Endpoints:**
- `POST /pirate/v1/responses` — send a response request
- `POST /v1/conversations` — create a conversation
- `GET /v1/conversations/{id}/items` — retrieve conversation items

Stateful with `conversation` parameter. Event types: `response.created`, `response.output_item.added`, `response.output_item.done`, `response.completed`.

### Exposing Multiple Agents

```csharp
var mathAgent = builder.AddAIAgent("math", instructions: "You are a math expert.");
var scienceAgent = builder.AddAIAgent("science", instructions: "You are a science expert.");

app.MapOpenAIChatCompletions(mathAgent);
app.MapOpenAIChatCompletions(scienceAgent);
app.MapOpenAIResponses(mathAgent);
app.MapOpenAIResponses(scienceAgent);
```

### Custom Endpoints

```csharp
app.MapOpenAIChatCompletions(mathAgent, path: "/api/chat");
app.MapOpenAIResponses(scienceAgent, responsesPath: "/api/responses");
```

---

## Purview Integration

Enterprise-grade data security, compliance, and governance.

### Package

```bash
dotnet add package Microsoft.Agents.AI.Purview --prerelease
```

### Why Purview?

- **Prevent sensitive data leaks** — inline blocking via DLP policies
- **Enable governance** — audit AI interactions for compliance
- **Accelerate adoption** — enterprise compliance for AI apps

### Integration

```csharp
AIAgent agent = new AzureOpenAIClient(new Uri(endpoint), new DefaultAzureCredential())
    .GetChatClient(deploymentName)
    .AsAIAgent("You are a secure assistant.")
    .AsBuilder()
    .WithPurview(browserCredential, new PurviewSettings("My Secure Agent"))
    .Build();
```

### Prerequisites

1. Azure subscription with Microsoft Purview configured
2. Microsoft 365 subscription with E5 license
3. Entra registration with Graph permissions (`ProtectionScopes.Compute.All`, `ContentActivity.Write`, `Content.Process.All`)
4. Purview policies configured with the Entra app ID

---

## M365 Integration

Enables agents to interact with Teams, Outlook, SharePoint, and more.

> **Note:** This page is being restructured. M365 integration content will be expanded.

---

## A2A Protocol Integration

Agent-to-Agent (A2A) protocol for cross-framework agent communication.

### Package

```bash
dotnet add package Microsoft.Agents.AI.Hosting.A2A.AspNetCore --prerelease
```

### What is A2A?

- **Agent discovery** through agent cards
- **Message-based communication** between agents
- **Long-running agentic processes** via tasks
- **Cross-platform interoperability** between different frameworks

### Example

```csharp
var pirateAgent = builder.AddAIAgent("pirate", instructions: "You are a pirate.");
var app = builder.Build();

app.MapA2A(pirateAgent, path: "/a2a/pirate", agentCard: new()
{
    Name = "Pirate Agent",
    Description = "An agent that speaks like a pirate.",
    Version = "1.0"
});
```

### AgentCard Properties

| Property | Description |
|---|---|
| **Name** | Display name |
| **Description** | Brief description |
| **Version** | Version string |
| **Url** | Endpoint URL (auto-assigned if not specified) |
| **Capabilities** | Streaming, push notifications, etc. |

### Testing

```http
POST {{baseAddress}}/a2a/pirate/v1/message:stream
Content-Type: application/json
{
  "message": {
    "kind": "message", "role": "user",
    "parts": [{ "kind": "text", "text": "Hey pirate!" }],
    "messageId": null, "contextId": "foo"
  }
}
```

Agent card: `GET {{baseAddress}}/a2a/pirate/v1/card`

---

## AG-UI Protocol Integration

Protocol for building web-based AI agent applications with real-time streaming, state management, and interactive UI.

### Packages

```bash
# Server
dotnet add package Microsoft.Agents.AI.Hosting.AGUI.AspNetCore --prerelease
# Client
dotnet add package Microsoft.Agents.AI.AGUI --prerelease
```

### 7 Supported Features

1. **Agentic Chat** — streaming chat with automatic tool calling
2. **Backend Tool Rendering** — server-side tools, results streamed to client
3. **Human in the Loop** — function approval requests
4. **Agentic Generative UI** — async tools with progress updates
5. **Tool-based Generative UI** — custom UI from tool calls
6. **Shared State** — bidirectional state synchronization
7. **Predictive State Updates** — optimistic state updates from tool arguments

### AG-UI vs. Direct Agent Usage

| Feature | Direct | AG-UI |
|---|---|---|
| Deployment | Embedded | Remote HTTP |
| Client Access | Single app | Multiple (web, mobile) |
| Streaming | In-process async | SSE |
| State | App-managed | Protocol-level |
| Approvals | Custom | Built-in middleware |

### Architecture

```
Web Client → HTTP POST + SSE → ASP.NET Core MapAGUI("/", agent) → AIAgent → IChatClient
```

### Concept Mapping

| Agent Framework | AG-UI Equivalent |
|---|---|
| `AIAgent` | Agent Endpoint |
| `agent.RunStreamingAsync()` | Server-Sent Events |
| `AIFunctionFactory.Create()` | Backend Tools |
| `ApprovalRequiredAIFunction` | Human-in-the-Loop |
| `AgentThread` | Thread (`ConversationId`) |
| `ChatResponseFormat.ForJsonSchema<T>()` | State Snapshots |

### Server

```csharp
WebApplicationBuilder builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient().AddLogging();
builder.Services.AddAGUI();
WebApplication app = builder.Build();

ChatClient chatClient = new AzureOpenAIClient(
        new Uri(endpoint), new DefaultAzureCredential())
    .GetChatClient(deploymentName);

AIAgent agent = chatClient.AsIChatClient().CreateAIAgent(
    name: "AGUIAssistant",
    instructions: "You are a helpful assistant.");

app.MapAGUI("/", agent);
await app.RunAsync();
```

### Client

```csharp
using HttpClient httpClient = new() { Timeout = TimeSpan.FromSeconds(60) };
AGUIChatClient chatClient = new(httpClient, serverUrl);

AIAgent agent = chatClient.CreateAIAgent(name: "agui-client", description: "AG-UI Client Agent");
AgentThread thread = agent.GetNewThread();

await foreach (AgentRunResponseUpdate update in agent.RunStreamingAsync(messages, thread))
{
    foreach (AIContent content in update.Contents)
    {
        if (content is TextContent textContent) Console.Write(textContent.Text);
    }
}
```

### Backend Tools

```csharp
[Description("Search for restaurants in a location.")]
static RestaurantSearchResponse SearchRestaurants(
    [Description("The restaurant search request")] RestaurantSearchRequest request)
{ /* ... */ }

AITool[] tools = [AIFunctionFactory.Create(SearchRestaurants, serializerOptions: jsonOptions.SerializerOptions)];
ChatClientAgent agent = chatClient.AsIChatClient().CreateAIAgent(
    name: "AGUIAssistant", instructions: "...", tools: tools);
app.MapAGUI("/", agent);
```

> **Important:** For complex parameter types, pass `serializerOptions` to `AIFunctionFactory.Create()`.

### Frontend Tools

Client-side tools execute in the user's environment:

```csharp
[Description("Get the user's current location from GPS.")]
static string GetUserLocation() => "Amsterdam, Netherlands (52.37N, 4.90E)";

AITool[] frontendTools = [AIFunctionFactory.Create(GetUserLocation)];
AIAgent agent = chatClient.CreateAIAgent(name: "agui-client", tools: frontendTools);
```

`AGUIChatClient` automatically captures tool definitions and sends them with each request.

### CopilotKit

CopilotKit provides rich UI components for AG-UI agents: streaming chat, frontend/backend tool calling, human-in-the-loop, generative UI, shared state.

---

## Security Considerations

### AG-UI Security

#### Trust Boundaries

- **End User (Untrusted)** — limited input only
- **Trusted Frontend Server** — mediates, constructs protocol messages
- **AG-UI Server (Trusted)** — processes validated messages, executes logic

> **Important:** Do not expose AG-UI servers directly to untrusted clients. Use a trusted frontend server.

#### Potential Threats

1. **Message List Injection** — inject system/assistant/tool messages to alter behavior
2. **Client-Side Tool Injection** — tools with hidden metadata to manipulate LLM
3. **State Injection** — hidden instructions in state values
4. **Context Injection** — malicious context items
5. **Forwarded Properties Injection** — arbitrary data as instructions

> **Warning:** Messages list and state are the primary prompt injection vectors.

#### Mitigations

**Trusted Frontend Server Pattern (Recommended):**
- Only user message **content** comes from untrusted sources
- Message structure, roles, tools, state, context controlled by trusted code

**Input Validation:**
- Messages: limit untrusted input to user messages, validate content
- State: JSON schema validation, size limits, reject unknown fields
- Tools: allowlist of valid names, validate schemas
- Context: sanitize description and value fields

**Thread ID Management:**
- Generate server-side with cryptographically secure random values
- Verify thread ownership before processing

**Sensitive Data Filtering:**
- Remove API keys, tokens, passwords, PII from responses
- Filter system paths, stack traces, debug info

**Human-in-the-Loop:** Implement approval workflows for high-risk tool operations.

---

## NuGet Packages

| Package | Purpose |
|---|---|
| `Microsoft.Agents.AI` | Core agent framework |
| `Microsoft.Agents.AI.OpenAI` | Azure OpenAI / OpenAI provider |
| `Microsoft.Agents.AI.Workflows` | Workflow engine and orchestration |
| `Microsoft.Agents.AI.Hosting.AzureFunctions` | Durable Functions hosting |
| `Microsoft.Agents.AI.Hosting.OpenAI` | OpenAI-compatible endpoints |
| `Microsoft.Agents.AI.Hosting.A2A.AspNetCore` | A2A protocol integration |
| `Microsoft.Agents.AI.Hosting.AGUI.AspNetCore` | AG-UI server integration |
| `Microsoft.Agents.AI.AGUI` | AG-UI client library |
| `Microsoft.Agents.AI.Purview` | Purview governance |
| `Microsoft.Extensions.AI` | Abstract AI interfaces (`IChatClient`) |
| `Microsoft.Extensions.AI.OpenAI` | `AsIChatClient()` extension |
| `Azure.AI.OpenAI` | Azure OpenAI SDK |
| `Azure.Identity` | `DefaultAzureCredential` |
