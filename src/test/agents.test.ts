import * as assert from "assert";
import {
  AGENTS,
  getAgent,
  getAgentsWithStatus,
  getDefaultAgent,
} from "../acp/agents";

suite("agents", () => {
  suite("AGENTS", () => {
    test("should have at least one agent defined", () => {
      assert.ok(AGENTS.length > 0);
    });

    test("should have unique ids for all agents", () => {
      const ids = AGENTS.map((a) => a.id);
      const uniqueIds = new Set(ids);
      assert.strictEqual(uniqueIds.size, ids.length);
    });

    test("should have required properties for each agent", () => {
      for (const agent of AGENTS) {
        assert.ok(agent.id, "agent.id should be defined");
        assert.ok(agent.name, "agent.name should be defined");
        assert.ok(agent.command, "agent.command should be defined");
        assert.ok(Array.isArray(agent.args), "agent.args should be an array");
      }
    });

    test("should include opencode agent", () => {
      const opencode = AGENTS.find((a) => a.id === "opencode");
      assert.ok(opencode, "opencode agent should exist");
      assert.strictEqual(opencode?.command, "opencode");
    });

    test("should include claude-code agent", () => {
      const claude = AGENTS.find((a) => a.id === "claude-code");
      assert.ok(claude, "claude-code agent should exist");
      assert.strictEqual(claude?.command, "npx");
    });

    test("should start the standalone Rovo CLI in ACP mode", () => {
      assert.deepStrictEqual(getAgent("rovo"), {
        id: "rovo",
        name: "Rovo CLI",
        command: "rovo",
        args: ["acp"],
      });
    });
  });

  suite("getAgent", () => {
    test("should discover a Rovo override without changing the ACP arguments", () => {
      const env = { PATH: "" };
      const missing = getAgentsWithStatus({ env }).find((a) => a.id === "rovo");
      assert.strictEqual(missing?.available, false);

      // Use a known executable for discovery only. No agent is started.
      const configured = getAgentsWithStatus({
        env,
        agentPaths: { rovo: process.execPath },
      }).find((a) => a.id === "rovo");
      assert.strictEqual(configured?.available, true);
      assert.strictEqual(configured.command, process.execPath);
      assert.deepStrictEqual(configured.args, ["acp"]);
      assert.strictEqual(getAgent("rovo")?.command, "rovo");
    });

    test("should return agent by id", () => {
      const agent = getAgent("opencode");
      assert.ok(agent, "agent should be defined");
      assert.strictEqual(agent?.id, "opencode");
      assert.strictEqual(agent?.name, "OpenCode");
    });

    test("should return undefined for unknown id", () => {
      const agent = getAgent("nonexistent-agent");
      assert.strictEqual(agent, undefined);
    });

    test("should apply an explicit executable path override", () => {
      const agent = getAgent("opencode", {
        opencode: "C:\\trusted\\opencode.exe",
      });

      assert.strictEqual(agent?.command, "C:\\trusted\\opencode.exe");
      assert.deepStrictEqual(agent?.args, ["acp"]);
    });
  });

  suite("getDefaultAgent", () => {
    test("should return first agent as default", () => {
      const defaultAgent = getDefaultAgent();
      assert.strictEqual(defaultAgent, AGENTS[0]);
    });

    test("should return opencode as default", () => {
      const defaultAgent = getDefaultAgent();
      assert.strictEqual(defaultAgent.id, "opencode");
    });
  });
});
