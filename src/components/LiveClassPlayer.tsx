"use client";

export default function LiveClassPlayer({
  videoId,
  title,
  isLive,
}: {
  videoId: string;
  title: string;
  isLive: boolean;
}) {
  const src = isLive
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
    : `https://www.youtube.com/embed/${videoId}?rel=0`;

  return (
    <div className="aspect-video w-full bg-black">
      <iframe
        src={src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="w-full h-full"
      />
    </div>
  );
}
