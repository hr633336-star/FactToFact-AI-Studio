import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export async function POST(request: Request) {
  try {
    const configuredPassword = process.env.STUDIO_ACCESS_PASSWORD;
    if (!configuredPassword) return NextResponse.json({ error: "Studio is locked until STUDIO_ACCESS_PASSWORD is configured by the owner." }, { status: 503 });
    if (request.headers.get("x-studio-password") !== configuredPassword) return NextResponse.json({ error: "Incorrect studio password." }, { status: 401 });
    const apiKey = process.env.FAL_KEY;
    if (!apiKey) return NextResponse.json({ error: "Video engine is not configured." }, { status: 503 });
    const body = await request.json();
    const requestId = typeof body.requestId === "string" ? body.requestId : "";
    const mode = body.mode === "image" ? "image" : "text";
    if (!/^[0-9a-f-]{20,}$/i.test(requestId)) return NextResponse.json({ error: "Invalid generation request ID." }, { status: 400 });

    fal.config({ credentials: apiKey });
    const model = mode === "image" ? "bytedance/seedance-2.0/fast/image-to-video" : "bytedance/seedance-2.0/fast/text-to-video";
    const state = await fal.queue.status(model, { requestId });
    if (state.status !== "COMPLETED") return NextResponse.json({ status: state.status });

    if ("error" in state && state.error) return NextResponse.json({ status: "COMPLETED", error: "The video provider could not complete this generation." });
    const result = await fal.queue.result(model, { requestId });
    const videoUrl = (result.data as { video?: { url?: string } })?.video?.url;
    return NextResponse.json({ status: "COMPLETED", videoUrl, error: videoUrl ? undefined : "The provider returned no video URL." });
  } catch (error) {
    console.error("Video status error:", error);
    return NextResponse.json({ error: "Could not retrieve video status." }, { status: 502 });
  }
}
