/** Three stage lights, one in each tool's color. */
export default function Beams() {
  return (
    <div className="beams" aria-hidden="true">
      <span className="lamp lamp-clip" />
      <span className="lamp lamp-chat" />
      <span className="lamp lamp-notis" />
    </div>
  );
}
