type YouTubeAudioPlayerProps = {
  embedUrl: string;
  onError: () => void;
  title: string;
};

export function YouTubeAudioPlayer({
  embedUrl,
  onError,
  title,
}: YouTubeAudioPlayerProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden">
      <iframe
        allow="autoplay; encrypted-media"
        className="h-px w-px opacity-0"
        onError={onError}
        src={embedUrl}
        tabIndex={-1}
        title={`Audio de YouTube: ${title}`}
      />
    </div>
  );
}
