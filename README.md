# iterm-mcp 
A Model Context Protocol server that provides access to your iTerm2 session.

![Main Image](.github/images/demo.gif)

### Features

**Efficient Token Use:** iterm-mcp gives the model the ability to inspect only the output that the model is interested in. The model typically only wants to see the last few lines of output even for long running commands. 

**Natural Integration:** You share iTerm2 with the model. You can ask questions about what's on the screen, or delegate a task to the model and watch as it performs each step.

**Full Terminal Control and REPL support:** The model can start and interact with REPL's as well as send control characters like ctrl-c, ctrl-z, etc.

**Easy on the Dependencies:** iterm-mcp is built with minimal dependencies and is runnable via npx. It's designed to be easy to add to Claude Desktop and other MCP clients. It should just work.


## Safety Considerations

* The user is responsible for using the tool safely.
* No built-in restrictions: iterm-mcp makes no attempt to evaluate the safety of commands that are executed.
* Models can behave in unexpected ways. The user is expected to monitor activity and abort when appropriate.
* For multi-step tasks, you may need to interrupt the model if it goes off track. Start with smaller, focused tasks until you're familiar with how the model behaves. 

### Tools
- `write_to_terminal` - Writes to the active iTerm2 terminal, often used to run a command. Returns the number of lines of output produced by the command.
- `read_terminal_output` - Reads the requested number of lines from the active iTerm2 terminal.
- `send_control_character` - Sends a control character to the active iTerm2 terminal.

### Requirements

* iTerm2 must be running
* Node version 18 or greater


## Installation

To use with Claude Desktop, add the server config:

On macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
On Windows: `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "iterm-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "iterm-mcp"
      ]
    }
  }
}
```

### Installing globally via npm

As an alternative to npx, you can install iterm-mcp globally for a stable binary path. This requires npm, which can be installed via [Homebrew](https://brew.sh):

```bash
brew install node
```

Then install iterm-mcp globally:

```bash
npm install -g iterm-mcp
```

Then point Claude Desktop directly at the binary:

```json
{
  "mcpServers": {
    "iterm-mcp": {
      "command": "/opt/homebrew/bin/iterm-mcp"
    }
  }
}
```

> **Note:** The binary location depends on your npm prefix. Run `npm bin -g` to find yours. On Apple Silicon Macs with Homebrew-managed npm it is typically `/opt/homebrew/bin/iterm-mcp`, on Intel Macs `/usr/local/bin/iterm-mcp`.

### Installing via Smithery

To install iTerm2 for Claude Desktop automatically via [Smithery](https://smithery.ai/server/iterm-mcp):

```bash
npx -y @smithery/cli install iterm-mcp --client claude
```
[![smithery badge](https://smithery.ai/badge/iterm-mcp)](https://smithery.ai/server/iterm-mcp)

## Configuration

### Command Logging

iterm-mcp can optionally log every command it executes to a file. Logging is disabled by default and is enabled by setting the `ITERM_MCP_LOG_FILE` environment variable.

| Environment variable | Description |
|---|---|
| `ITERM_MCP_LOG_FILE` | Path to the log file. Supports `~/` prefix. Logging is disabled when unset. |
| `ITERM_MCP_LOG_FORMAT` | Format string for log entries. Optional, see below. |

**`ITERM_MCP_LOG_FORMAT` placeholders:**

| Placeholder | Value |
|---|---|
| `{timestamp}` | ISO 8601 timestamp in UTC (e.g. `2026-03-07T10:39:08.000Z`) |
| `{unix}` | Unix timestamp in seconds (e.g. `1741342748`) |
| `{command}` | The command that was executed |

Default format: `[{timestamp}] {command}`

**Example config with logging enabled:**

```json
{
  "mcpServers": {
    "iterm-mcp": {
      "command": "npx",
      "args": ["-y", "iterm-mcp"],
      "env": {
        "ITERM_MCP_LOG_FILE": "~/.iterm-mcp.log"
      }
    }
  }
}
```

**Example with a custom zsh-style format:**

```json
{
  "env": {
    "ITERM_MCP_LOG_FILE": "~/.iterm-mcp.log",
    "ITERM_MCP_LOG_FORMAT": ": {unix};{command}"
  }
}
```

This produces entries like:
```
: 1741342748;ls -la
```

## Development

Install dependencies:
```bash
yarn install
```

Build the server:
```bash
yarn run build
```

For development with auto-rebuild:
```bash
yarn run watch
```

### Debugging

Since MCP servers communicate over stdio, debugging can be challenging. We recommend using the [MCP Inspector](https://github.com/modelcontextprotocol/inspector), which is available as a package script:

```bash
yarn run inspector
yarn debug <command>
```

The Inspector will provide a URL to access debugging tools in your browser.
