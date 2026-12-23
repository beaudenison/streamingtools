const face = <img src="/portrait-clip/face.webp" alt="" width={800} height={450} />;
const game = <img className="pan" src="/portrait-clip/game.webp" alt="" width={1280} height={720} />;

/** The finished vertical clip: camera on top, gameplay below. */
export function ClipFrame() {
  return (
    <div className="clip" role="img" aria-label="A vertical clip with the camera on top and the gameplay below">
      {face}
      <div className="clip-game">{game}</div>
      <span className="clip-bar" />
    </div>
  );
}

/** A landscape recording and the vertical clip made from it. The clip follows the moving frame. */
export default function VerticalCut() {
  return (
    <div className="cut">
      <img className="glow" src="/portrait-clip/game.webp" alt="" width={1280} height={720} />
      <div className="cut-source" role="img" aria-label="A landscape stream recording with the camera in the corner">
        <img src="/portrait-clip/game.webp" alt="" width={1280} height={720} />
        <span className="cut-frame" />
        <img className="cut-cam" src="/portrait-clip/face.webp" alt="" width={800} height={450} />
      </div>
      <ClipFrame />
    </div>
  );
}
