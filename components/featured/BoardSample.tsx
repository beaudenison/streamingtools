/** What the board looks like in Discord, with made-up streamers. */
export default function BoardSample() {
  return (
    <div className="discord" role="img" aria-label="Example board in Discord: Nova and Rook are live">
      <div className="discord-bot">
        <img src="/icons/streamer-notis.svg" alt="" width={40} height={40} />
        <b>Streamer Notis</b>
        <span>App</span>
      </div>
      <div className="fs-preview" style={{ borderLeftColor: "#ffc933" }}>
        <p className="fs-title">⭐ Our streamers</p>
        <p className="fs-dim">2 live now</p>
        <div className="fs-live">
          <p className="fs-name">🔴 Nova</p>
          <p>Ranked until we hit Diamond</p>
          <p className="fs-dim">Neon District • live for 42m</p>
          <img src="/portrait-clip/game.webp" alt="" width={1280} height={720} />
          <div className="fs-watches">
            <span className="fs-watch">Watch on Twitch</span>
            <span className="fs-watch">Watch on Kick</span>
          </div>
        </div>
        <p className="fs-live">
          <span>
            🔴 <b>Rook</b> • Just Chatting
          </span>
        </p>
      </div>
    </div>
  );
}
