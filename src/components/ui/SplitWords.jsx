import { Fragment } from "react";

// Splits text into words so GSAP can animate them (class "sw").
// mask=true clips each word so it slides up from behind a line.
export default function SplitWords({ text, accent, mask = true }) {
  const words = (str, cls = "") =>
    str.split(" ").map((w, i) => (
      <Fragment key={`${w}-${i}`}>
        <span className={mask ? "inline-block overflow-hidden align-bottom pb-[0.15em] -mb-[0.15em]" : "inline-block"}>
          <span className={`sw inline-block ${cls}`}>{w}</span>
        </span>{" "}
      </Fragment>
    ));

  return (
    <>
      {words(text)}
      {accent && words(accent, "text-gradient")}
    </>
  );
}
