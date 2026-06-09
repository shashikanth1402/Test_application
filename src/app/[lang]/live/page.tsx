import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "@/dictionaries";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Radio, Calendar, PlayCircle, ExternalLink } from "lucide-react";

function YtIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.75 15.5v-7l6.5 3.5-6.5 3.5z"/>
    </svg>
  );
}
import LiveClassPlayer from "@/components/LiveClassPlayer";
import { getRecentVideos, getChannelLiveStatus, CHANNEL_ID, CHANNEL_HANDLE } from "@/lib/youtube";

export const revalidate = 60; // recheck live status every 60s

export default async function LivePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang as Locale);
  const isKn = lang === "kn";

  // Run all fetches in parallel
  const [liveStatus, recentVideos, upcoming] = await Promise.all([
    getChannelLiveStatus(),
    getRecentVideos(),
    prisma.liveClass.findMany({
      where: { scheduledAt: { gt: new Date() }, isLive: false },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b py-8 px-4">
        <div className="max-w-5xl mx-auto flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className={cn("text-3xl font-bold text-gray-900 mb-1", isKn ? "font-kannada" : "")}>
              {dict.live.title}
            </h1>
            <p className={cn("text-gray-500 text-sm", isKn ? "font-kannada" : "")}>
              {dict.live.subtitle}
            </p>
          </div>
          <a
            href={`https://www.youtube.com/${CHANNEL_HANDLE}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
          >
            <YtIcon className="w-4 h-4" />
            {isKn ? "ಚಾನೆಲ್ ಸಬ್ಸ್ಕ್ರೈಬ್ ಮಾಡಿ" : "Subscribe on YouTube"}
          </a>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">

        {/* ── LIVE NOW section ── */}
        {liveStatus.isLive && liveStatus.videoId ? (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse">
                <Radio className="w-3.5 h-3.5" />
                {dict.live.live_now}
              </span>
              <span className={cn("text-gray-700 font-medium truncate", isKn ? "font-kannada" : "")}>
                {liveStatus.title ?? (isKn ? "ನೇರ ಪ್ರಸಾರ ನಡೆಯುತ್ತಿದೆ" : "Live stream in progress")}
              </span>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <LiveClassPlayer videoId={liveStatus.videoId} title={liveStatus.title ?? ""} isLive={true} />
              <div className="p-4 flex items-center justify-between">
                <p className={cn("text-sm text-gray-600", isKn ? "font-kannada" : "")}>
                  {isKn ? "ಪ್ರಶ್ನೆಗಳನ್ನು YouTube ಚಾಟ್‌ನಲ್ಲಿ ಕೇಳಿ" : "Ask questions in the YouTube live chat"}
                </p>
                <a
                  href={`https://www.youtube.com/watch?v=${liveStatus.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-orange-600 font-medium hover:text-orange-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {isKn ? "YouTube ನಲ್ಲಿ ತೆರೆಯಿರಿ" : "Open in YouTube"}
                </a>
              </div>
            </div>
          </section>
        ) : (
          // Channel not live — show the channel live page embed (YouTube shows "no live stream" gracefully)
          <section>
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="aspect-video w-full bg-gray-900">
                <iframe
                  src={`https://www.youtube.com/embed/live_stream?channel=${CHANNEL_ID}&autoplay=0`}
                  title="Live Stream"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="p-5 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white">
                <div>
                  <p className={cn("font-semibold text-gray-800", isKn ? "font-kannada" : "")}>
                    {isKn ? "ಇಂದು ನೇರ ತರಗತಿ ಇಲ್ಲ" : "No live class right now"}
                  </p>
                  <p className={cn("text-sm text-gray-500 mt-0.5", isKn ? "font-kannada" : "")}>
                    {isKn
                      ? "ನೇರ ತರಗತಿ ಶುರುವಾದಾಗ ಇಲ್ಲೇ ತೋರಿಸುತ್ತದೆ"
                      : "This section will automatically show the stream when class goes live"}
                  </p>
                </div>
                <a
                  href={`https://www.youtube.com/${CHANNEL_HANDLE}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  <YtIcon className="w-4 h-4" />
                  {isKn ? "ಸೂಚನೆ ಪಡೆಯಿರಿ" : "Get Notified"}
                </a>
              </div>
            </div>
          </section>
        )}

        {/* ── Upcoming scheduled classes ── */}
        {upcoming.length > 0 && (
          <section>
            <h2 className={cn("text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2", isKn ? "font-kannada" : "")}>
              <Calendar className="w-5 h-5 text-orange-500" />
              {dict.live.upcoming}
            </h2>
            <div className="space-y-3">
              {upcoming.map((cls) => (
                <div key={cls.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                  <div>
                    <h3 className={cn("font-medium text-gray-900", isKn ? "font-kannada" : "")}>
                      {isKn ? cls.titleKn : cls.titleEn}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(cls.scheduledAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full shrink-0">
                    {dict.live.scheduled}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Recent videos from YouTube ── */}
        {recentVideos.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className={cn("text-lg font-semibold text-gray-900 flex items-center gap-2", isKn ? "font-kannada" : "")}>
                <PlayCircle className="w-5 h-5 text-orange-500" />
                {dict.live.recorded}
              </h2>
              <a
                href={`https://www.youtube.com/${CHANNEL_HANDLE}/videos`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-orange-600 font-medium hover:text-orange-700 flex items-center gap-1"
              >
                {isKn ? "ಎಲ್ಲಾ ವೀಡಿಯೋ" : "View all"} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentVideos.map((video) => (
                <a
                  key={video.id}
                  href={`https://www.youtube.com/watch?v=${video.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-video bg-gray-900 relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <PlayCircle className="w-12 h-12 text-white drop-shadow-lg" />
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                      <YtIcon className="w-3 h-3 inline mr-0.5" />
                      YouTube
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-orange-600 transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(video.published).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
