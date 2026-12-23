import type { CSSProperties } from "react";

/** Text split into letters that can move on their own. Screen readers get the whole text. */
export default function Letters({ text }: { text: string }) {
  let at = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="letters" aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <span key={index}>
            {index ? " " : null}
            <span className="word">
              {[...word].map((letter) => {
                const i = at++;
                // A fixed scatter per position, so the server and the browser agree.
                const style = {
                  "--i": i,
                  "--sx": ((i * 37) % 23) / 11 - 1,
                  "--sy": ((i * 53) % 19) / 18,
                  "--sr": ((i * 29) % 17) / 8 - 1,
                } as CSSProperties;
                return (
                  <span key={i} className="letter" style={style}>
                    {letter}
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
