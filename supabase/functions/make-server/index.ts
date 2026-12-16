import { Hono } from "jsr:@hono/hono@^4.0.0";
import { cors } from "jsr:@hono/hono@^4.0.0/cors";
import { logger } from "jsr:@hono/hono@^4.0.0/logger";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Initialize Hono with base path for Supabase Edge Functions
// This is critical for routing to work correctly when deployed
const app = new Hono().basePath('/functions/v1/make-server');

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "X-Client-Version"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Assets endpoints
app.get("/assets", async (c) => {
  try {
    // Return some mock assets
    const mockAssets = [
      {
        id: "asset-001",
        name: "年度健康体检报告 2024",
        type: "Report",
        date: "2024-01-15",
        status: "Verified",
        cid: "QmX7...",
        mintDate: "2024-01-16",
        serverTimestamp: new Date().toISOString()
      },
      {
        id: "asset-002",
        name: "疫苗接种记录",
        type: "Record",
        date: "2023-11-20",
        status: "Pending",
        cid: "QmY8...",
        mintDate: "2023-11-21",
        serverTimestamp: new Date().toISOString()
      }
    ];
    return c.json({ success: true, data: mockAssets });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/assets", async (c) => {
  try {
    const body = await c.req.json();
    const id = body.id || crypto.randomUUID();
    
    const newAsset = {
      ...body,
      id,
      mintDate: body.mintDate || new Date().toISOString().split('T')[0],
      serverTimestamp: new Date().toISOString(),
    };

    return c.json({ success: true, data: newAsset });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Swarm endpoints
app.get("/swarm/health", (c) => {
  return c.json({ 
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

app.post("/swarm/upload", async (c) => {
  try {
    const mockHash = `swarm-${crypto.randomUUID()}`;
    return c.json({
      success: true,
      data: {
        hash: mockHash,
        url: `https://swarm.example.com/${mockHash}`,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// IPFS endpoints
app.post("/ipfs/upload", async (c) => {
  try {
    const mockCID = `Qm${crypto.randomUUID().replace(/-/g, '')}`;
    return c.json({
      success: true,
      data: {
        cid: mockCID,
        url: `https://ipfs.io/ipfs/${mockCID}`,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/ipfs/get", (c) => {
  const cid = c.req.query('cid');
  return c.json({
    success: true,
    data: {
      metadata: {
        name: "Health Record " + (cid?.substring(0, 6) || "Unknown"),
        description: "Encrypted health data securely stored on IPFS",
        created: new Date().toISOString(),
        verified: true,
        author: "Dr. Hai Lan"
      }
    }
  });
});

app.post("/ipfs/reputation", async (c) => {
  return c.json({ success: true, message: "Reputation score updated" });
});

app.post("/ipfs/receipt", async (c) => {
  return c.json({ success: true, message: "Receipt generated" });
});

app.post("/ipfs/moderate", async (c) => {
  return c.json({ success: true, message: "Content moderation action recorded" });
});

app.post("/ipfs/pin", async (c) => {
  return c.json({ success: true, message: "Content pinned to local cluster" });
});

// Guardian/Moderator endpoints
app.get("/guardian/stats", (c) => {
  return c.json({
    success: true,
    data: {
      totalReviewed: 128,
      pending: 5,
      accuracy: 98.5,
      credits: 350
    }
  });
});

app.get("/guardian/leaderboard", (c) => {
  return c.json({
    success: true,
    data: [
      { id: "1", name: "Guardian_Alpha", score: 1250, rank: 1 },
      { id: "2", name: "HealthKeeper", score: 980, rank: 2 },
      { id: "3", name: "MediMod", score: 875, rank: 3 },
    ]
  });
});

app.get("/guardian/weekly-report", (c) => {
  return c.json({
    success: true,
    data: {
      week: "2024-W05",
      actions: 42,
      rewards: 15.5
    }
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// Database Migration Endpoint
// Creates the medical_records table for the Zero-Knowledge Medical Vault
// ──────────────────────────────────────────────────────────────────────────────
app.post("/db/migrate", async (c) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return c.json({ success: false, error: "Missing Supabase env vars" }, 500);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    // Try to select from medical_records — if it fails, table doesn't exist
    const { error: checkError } = await supabase
      .from("medical_records")
      .select("id")
      .limit(1);

    if (checkError && checkError.message.includes("does not exist")) {
      // Table doesn't exist — create it via raw SQL through the REST API
      // We use the postgrest RPC endpoint with a plpgsql function
      // First create a helper function, then the table
      const { error: rpcError } = await supabase.rpc("exec_sql", {
        query: `
          CREATE TABLE IF NOT EXISTS medical_records (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id TEXT NOT NULL DEFAULT 'anonymous',
            encrypted_payload TEXT NOT NULL,
            iv TEXT NOT NULL,
            salt TEXT NOT NULL,
            record_type TEXT NOT NULL DEFAULT 'Lab Result',
            security_level TEXT NOT NULL DEFAULT 'High',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          );
          ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
          CREATE POLICY "Allow all for demo" ON medical_records
            FOR ALL USING (true) WITH CHECK (true);
        `,
      });

      if (rpcError) {
        // If exec_sql doesn't exist, return the SQL for manual execution
        return c.json({
          success: false,
          error: "Auto-migration requires the exec_sql RPC function. Run this SQL manually in the Supabase SQL Editor.",
          sql: `
CREATE TABLE IF NOT EXISTS medical_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL DEFAULT 'anonymous',
  encrypted_payload TEXT NOT NULL,
  iv TEXT NOT NULL,
  salt TEXT NOT NULL,
  record_type TEXT NOT NULL DEFAULT 'Lab Result',
  security_level TEXT NOT NULL DEFAULT 'High',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for demo" ON medical_records
  FOR ALL USING (true) WITH CHECK (true);
          `.trim(),
          timestamp: new Date().toISOString(),
        });
      }

      return c.json({
        success: true,
        message: "medical_records table created successfully",
        timestamp: new Date().toISOString(),
      });
    }

    // Table already exists
    return c.json({
      success: true,
      message: "medical_records table already exists",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Check migration status
app.get("/db/status", async (c) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return c.json({ success: false, tables: { medical_records: false } });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const { error } = await supabase
      .from("medical_records")
      .select("id")
      .limit(1);

    return c.json({
      success: true,
      tables: {
        medical_records: !error,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

// AI Chat endpoint
app.post("/chat/completions", async (c) => {
  try {
    const body = await c.req.json();
    const userMessage = body.message || "";
    
    return c.json({
      success: true,
      data: {
        content: `这是来自海蓝健康助手的模拟回复。我收到了您的消息："${userMessage}"。作为演示版本，我无法进行真实的医学分析，但您的数据已安全加密。`,
        suggestions: [
          { text: "查看今日健康数据", action: "view_stats" },
          { text: "预约体检", action: "book_appointment" }
        ]
      }
    });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 500);
  }
});

Deno.serve(app.fetch);