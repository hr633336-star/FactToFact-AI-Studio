import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

const allowedRatios = new Set(["16:9", "9:16", "1:1", "4:3", "3:4"]);

export async function POST(request: Request) {
  try {
    const configuredPassword = process.env.STUDIO_ACCESS_PASSWORD;
    if (!configuredPassword) return NextResponse.json({ error: "Studio is locked until STUDIO_ACCESS_PASSWORD is configured by the owner." }, { status: 503 });
    if (request.headers.get("x-studio-password") !== configuredPassword) return NextResponse.json({ error: "Incorrect studio password." }, { status: 401 });
    const apiKey = process.env.FAL_KEY;
    if (!apiKey) return NextResponse.json({ error: "Video engine is not configured. Add FAL_KEY to the server environment." }, { status: 503 });

    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const mode = body.mode === "image" ? "image" : "text";
    const ratio = allowedRatios.has(body.ratio) ? body.ratio : "16:9";
    const n = Number(body.duration);
    const duration = Number.isFinite(n) ? Math.min(15, Math.max(5, Math.round(n))) : 5;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";

    if (!prompt || prompt.length > 2000) return NextResponse.json({ error: "Enter a prompt of up to 2,000 characters." }, { status: 400 });
    if (mode === "image") {
      let parsed: URL;
      try { parsed = new URL(imageUrl); } catch { return NextResponse.json({ error: "Enter a valid public image URL." }, { status: 400 }); }
      if (!["https:", "http:"].includes(parsed.protocol)) return NextResponse.json({ error: "Image URL must use HTTP or HTTPS." }, { status: 400 });
    }

    fal.config({ credentials: apiKey });
    const model = mode === "image" ? "bytedance/seedance-2.0/fast/image-to-video" : "bytedance/seedance-2.0/fast/text-to-video";
    const input: Record<string, unknown> = { prompt, duration: String(duration), aspect_ratio: ratio, resolution: "720p", generate_audio: true };
    if (mode === "image") input.image_url = imageUrl;

    const queued = await fal.queue.submit(model, { input });
    return NextResponse.json({ requestId: queued.request_id, mode });
  } catch (error) {
    console.error("Video submission error:", error);
    return NextResponse.json({ error: "Could not submit video generation. Check your provider account and try again." }, { status: 502 });
  }
}
