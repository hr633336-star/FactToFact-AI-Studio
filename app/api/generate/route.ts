import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export const maxDuration = 300;

const allowedRatios = new Set(["16:9", "9:16", "1:1", "4:3", "3:4"]);

export async function POST(request: Request) {
  try {
    const apiKey = process.env.FAL_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Video engine is not configured yet. Add FAL_KEY to the server environment, then try again." }, { status: 503 });
    }

    const body = await request.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const mode = body.mode === "image" ? "image" : "text";
    const ratio = allowedRatios.has(body.ratio) ? body.ratio : "16:9";
    const durationNumber = Number(body.duration);
    const duration = Number.isFinite(durationNumber) ? Math.min(15, Math.max(5, Math.round(durationNumber))) : 5;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";

    if (!prompt || prompt.length > 2000) {
      return NextResponse.json({ error: "Please enter a prompt (maximum 2,000 characters)." }, { status: 400 });
    }
    if (mode === "image") {
      let parsed: URL;
      try { parsed = new URL(imageUrl); } catch { return NextResponse.json({ error: "Enter a valid public image URL." }, { status: 400 }); }
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return NextResponse.json({ error: "Image URL must use HTTP or HTTPS." }, { status: 400 });
      }
    }

    fal.config({ credentials: apiKey });
    const model = mode === "image"
      ? "bytedance/seedance-2.0/fast/image-to-video"
      : "bytedance/seedance-2.0/fast/text-to-video";

    const input: Record<string, unknown> = {
      prompt,
      duration: String(duration),
      aspect_ratio: ratio,
      resolution: "720p",
      generate_audio: true,
    };
    if (mode === "image") input.image_url = imageUrl;

    const result = await fal.subscribe(model, { input, logs: false });
    const videoUrl = (result.data as { video?: { url?: string } })?.video?.url;
    if (!videoUrl) {
      return NextResponse.json({ error: "The video provider returned no video URL. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ videoUrl, requestId: result.requestId });
  } catch (error) {
    console.error("Video generation error:", error);
    return NextResponse.json({ error: "Video generation failed. Check your provider credits and settings, then try again." }, { status: 502 });
  }
}
