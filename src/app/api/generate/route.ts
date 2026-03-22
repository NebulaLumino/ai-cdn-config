import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { content, regions, provider, security } = body;
    const prompt = `You are a CDN and edge computing expert. Generate a comprehensive CDN configuration.

Content Types:
${content || "N/A"}
Geographic Regions: ${regions || "Global"}
Provider: ${provider || "Cloudflare"}
Security: ${security || "Standard HTTPS, basic DDoS protection"}

Generate a comprehensive CDN configuration for ${provider || "Cloudflare"} including:

1. **Cache Rules** - TTL settings per content type, cache key optimization, origin shield
2. **Content-type specific settings** - For each content type listed (images, static assets, HTML, API, video)
3. **Performance optimizations** - Compression, brotli/gzip, HTTP/2 or HTTP/3, early hints
4. **Security headers** - CSP, HSTS, X-Frame-Options, etc.
5. **Edge compute/Workers** - If applicable, edge logic for ${provider}
6. **Geographic routing** - ${regions || "Global"} coverage, geo-routing rules

For ${provider === "Cloudflare" ? "Cloudflare Workers and Page Rules (or next-gen config)" : provider === "AWS CloudFront" ? "CloudFront behaviors, functions, distributions" : provider === "Fastly" ? "Fastly VCL or Compute@Edge snippets" : "Generic CDN configuration"}.

Provide the configuration in the appropriate format (Terraform, YAML, JSON, or DSL depending on provider). Include explanations for each setting.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.3, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
