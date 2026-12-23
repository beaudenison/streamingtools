/** One landscape recording next to the vertical clip Portrait Clip makes from it. */
export default function VerticalCut() {
  return (
    <figure className="cut">
      <div className="cut-source">
        <img
          src="/portrait-clip/game.webp"
          alt="A landscape stream recording with the camera in the corner"
          width={1280}
          height={720}
        />
        <img className="cut-cam" src="/portrait-clip/face.webp" alt="" width={800} height={450} />
        <span className="cut-frame" aria-hidden />
      </div>
      <div className="cut-clip">
        <img
          src="/portrait-clip/face.webp"
          alt="The vertical clip, with the camera on top"
          width={800}
          height={450}
        />
        <img src="/portrait-clip/game.webp" alt="and the gameplay below" width={1280} height={720} />
      </div>
    </figure>
  );
}
