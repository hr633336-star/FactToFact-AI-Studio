"use client";
import { useState } from "react";
import { Clapperboard, WandSparkles, Video, Image as ImageIcon, Sparkles, Settings2, Clock3, Play, Layers3, Film, ArrowUpRight, Loader2 } from "lucide-react";

export default function Home() {
  const [prompt,setPrompt]=useState("");
  const [accessPassword,setAccessPassword]=useState("");
  const [mode,setMode]=useState("text");
  const [ratio,setRatio]=useState("16:9");
  const [duration,setDuration]=useState("5");
  const [imageUrl,setImageUrl]=useState("");
  const [videoUrl,setVideoUrl]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const estimatedCost = (Number(duration) * 0.2419).toFixed(2);
  async function generate() {
    setBusy(true); setError(""); setVideoUrl("");
    try {
      const response=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json","x-studio-password":accessPassword},body:JSON.stringify({prompt,mode,ratio,duration,imageUrl})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Generation failed");
      const requestId=data.requestId as string;
      for(let attempt=0;attempt<120;attempt++){
        await new Promise(resolve=>setTimeout(resolve,3000));
        const statusResponse=await fetch("/api/generate/status",{method:"POST",headers:{"Content-Type":"application/json","x-studio-password":accessPassword},body:JSON.stringify({requestId,mode})});
        const statusData=await statusResponse.json();
        if(!statusResponse.ok) throw new Error(statusData.error||"Could not check generation status");
        if(statusData.status==="COMPLETED"){
          if(!statusData.videoUrl) throw new Error(statusData.error||"Video generation did not return a video.");
          setVideoUrl(statusData.videoUrl);
          return;
        }
      }
      throw new Error("Your video is taking longer than expected. Please try checking again later.");
    } catch(e) { setError(e instanceof Error?e.message:"Something went wrong"); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-[#080a12] text-white">
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0c15]/90 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
      <a href="#" className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500"><Clapperboard size={21}/></div><div><div className="font-semibold">FactToFact <span className="text-violet-300">AI Studio</span></div><div className="text-[10px] uppercase tracking-[.25em] text-slate-500">Create beyond imagination</div></div></a>
      <nav className="hidden gap-7 text-sm text-slate-400 md:flex"><a className="text-white" href="#">Studio</a><a href="#workflow">How it works</a><a href="#features">Features</a></nav><span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">AI beta</span>
    </div></header>
    <section className="mx-auto max-w-7xl px-5 pb-20 pt-14"><div className="mx-auto max-w-3xl text-center">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs text-violet-200"><Sparkles size={14}/> YOUR CREATIVE AI WORKSPACE</div>
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Your ideas.<br/><span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">Cinematic videos.</span></h1>
      <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">Create AI video clips from a text prompt or animate an image with cinematic motion.</p>
    </div>
    <div className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-[1.35fr_.8fr]">
      <section className="rounded-3xl border border-white/10 bg-[#101320] p-5 shadow-2xl sm:p-7">
        <div className="mb-6 flex items-center justify-between"><div><div className="text-lg font-semibold">Create a video</div><div className="mt-1 text-xs text-slate-500">Describe the scene you want to bring to life</div></div><div className="rounded-xl bg-violet-500/15 p-3 text-violet-300"><WandSparkles size={20}/></div></div>
        <div className="mb-5 grid grid-cols-2 gap-2">{[["text","Text to Video",Video],["image","Image to Video",ImageIcon]].map(([value,label,Icon]:any)=><button key={value} onClick={()=>{setMode(value);setError("");}} className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm ${mode===value?"border-violet-400/60 bg-violet-500/15":"border-white/10 bg-white/[.03] text-slate-400"}`}><Icon size={16}/> {label}</button>)}</div>
        <label className="mb-2 block text-xs text-slate-300">STUDIO ACCESS PASSWORD</label><input type="password" value={accessPassword} onChange={e=>setAccessPassword(e.target.value)} placeholder="Enter the studio password" autoComplete="current-password" className="mb-5 w-full rounded-xl border border-white/10 bg-[#090c16] px-4 py-3 text-sm outline-none focus:border-violet-400/60"/><label className="mb-2 block text-xs text-slate-300">YOUR PROMPT</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A cinematic shot of a futuristic city at sunrise, soft golden light, slow camera movement..." className="min-h-40 w-full rounded-2xl border border-white/10 bg-[#090c16] p-4 text-sm leading-6 outline-none placeholder:text-slate-600 focus:border-violet-400/60"/>
        {mode==="image"&&<div className="mt-4"><label className="mb-2 block text-xs text-slate-300">PUBLIC IMAGE URL</label><input value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://example.com/your-image.jpg" className="w-full rounded-xl border border-white/10 bg-[#090c16] px-4 py-3 text-sm outline-none focus:border-violet-400/60"/><p className="mt-2 text-[11px] text-slate-500">Image must be publicly accessible (JPG, PNG or WebP).</p></div>}
        <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-xs text-slate-400">ASPECT RATIO</label><select value={ratio} onChange={e=>setRatio(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#090c16] px-3 py-3 text-sm"><option>16:9</option><option>9:16</option><option>1:1</option><option>4:3</option><option>3:4</option></select></div><div><label className="mb-2 block text-xs text-slate-400">DURATION</label><select value={duration} onChange={e=>setDuration(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#090c16] px-3 py-3 text-sm"><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="15">15 seconds</option></select></div></div>
        <div className="mt-3 rounded-xl border border-amber-300/15 bg-amber-300/[.06] px-4 py-3"><div className="flex items-center justify-between text-xs"><span className="text-slate-300">Estimated generation cost</span><strong className="text-amber-200">~${estimatedCost}</strong></div><p className="mt-1 text-[10px] leading-4 text-slate-500">Approximate Seedance 2.0 Fast 720p provider price. Actual billing may vary; provider pricing can change.</p></div>
        <button onClick={generate} disabled={busy||!prompt.trim()||!accessPassword.trim()||(mode==="image"&&!imageUrl.trim())} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 text-sm font-semibold disabled:opacity-40">{busy?<><Loader2 className="animate-spin" size={17}/> Generating video…</>:<><WandSparkles size={17}/> Generate video <ArrowUpRight size={16}/></>}</button>
        {error&&<p role="alert" className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-xs leading-5 text-amber-200">{error}</p>}
        <p className="mt-3 text-center text-[11px] text-slate-600">Seedance 2.0 Fast · 720p · {ratio} · {duration}s</p>
      </section>
      <aside className="space-y-5"><div className="overflow-hidden rounded-3xl border border-white/10 bg-[#101320]"><div className="flex justify-between border-b border-white/10 px-5 py-4"><span className="font-medium">Preview canvas</span><span className="text-[10px] uppercase text-slate-500">{videoUrl?"Generated video":"Output preview"}</span></div><div className="relative grid min-h-56 place-items-center bg-[radial-gradient(ellipse_at_50%_40%,rgba(124,58,237,.25),transparent_55%),linear-gradient(135deg,#17172b,#090c16)]">{videoUrl?<video className="w-full" src={videoUrl} controls playsInline/>:<div className="text-center"><div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5 text-violet-200"><Film size={25}/></div><div className="text-sm text-slate-300">Your story starts here</div><div className="mt-1 text-xs text-slate-500">Generated video will appear here</div></div>}</div>{videoUrl&&<div className="p-4"><a href={videoUrl} target="_blank" rel="noreferrer" className="text-xs text-violet-300 underline">Open / save generated video</a></div>}</div>
      <div className="rounded-3xl border border-white/10 bg-[#101320] p-5"><div className="mb-4 flex items-center gap-2 font-medium"><Settings2 size={17} className="text-violet-300"/> Studio capabilities</div><div className="space-y-4">{[[Video,"Text and image to video","Generate from prompts or animate a still image"],[Layers3,"Flexible formats","Landscape, portrait and square"],[Clock3,"5–15 second clips","Choose a target clip length"]].map(([Icon,title,desc]:any)=><div key={title} className="flex gap-3"><div className="rounded-lg bg-white/5 p-2 text-violet-300"><Icon size={16}/></div><div><div className="text-sm">{title}</div><div className="mt-1 text-xs text-slate-500">{desc}</div></div></div>)}</div></div></aside>
    </div>
    <div id="features" className="mx-auto mt-16 grid max-w-6xl gap-4 sm:grid-cols-3">{[[WandSparkles,"Simple prompting","Start with an idea and refine your creative direction."],[Video,"Video-first workspace","Generate video using a hosted AI model."],[Settings2,"Creative controls","Set aspect ratio and duration before generation."]].map(([Icon,title,desc]:any)=><div key={title} className="rounded-2xl border border-white/10 bg-white/[.03] p-5"><Icon size={20} className="mb-4 text-violet-300"/><div className="font-medium">{title}</div><p className="mt-2 text-xs leading-5 text-slate-500">{desc}</p></div>)}</div>
    <div id="workflow" className="mt-14 text-center text-xs text-slate-600">FACTTOFACT AI STUDIO · POWERED BY AI VIDEO GENERATION</div></section>
  </main>;
}
