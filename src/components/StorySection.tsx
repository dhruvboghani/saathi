"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const SPARK_PATH =
  "M0 70 L40 62 L80 68 L120 50 L160 55 L200 38 L240 44 L280 26 L320 32 L360 14 L400 18";

function StoryPane({ index, active }: { index: number; active: boolean }) {
  const cls = `pane${active ? " on" : ""}`;

  if (index === 0) {
    return (
      <div className={cls}>
        <div className="ph">
          <b>Gold rate, Surat</b>
          <span>Sample</span>
        </div>
        <div className="r1" style={{ "--d": ".1s" } as CSSProperties}>
          <span>Gold 24K, 10 g</span>
          <b>₹74,180</b>
        </div>
        <div className="r1" style={{ "--d": ".25s" } as CSSProperties}>
          <span>Gold 22K, 10 g</span>
          <b>₹67,990</b>
        </div>
        <div className="r1" style={{ "--d": ".4s" } as CSSProperties}>
          <span>Silver, 1 kg</span>
          <b>₹92,350</b>
        </div>
        <div className="r1" style={{ "--d": ".55s" } as CSSProperties}>
          <span>Petrol, 1 L</span>
          <b>₹94.70</b>
        </div>
        <svg
          viewBox="0 0 400 90"
          style={{ width: "100%", height: 90, marginTop: 22 }}
          aria-hidden="true"
        >
          <path
            className="dr"
            pathLength={1}
            d={SPARK_PATH}
            fill="none"
            stroke="#FF5A1F"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="nt">Last 30 days</p>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className={cls}>
        <div className="ph">
          <b>Your answers</b>
        </div>
        <div className="fr" style={{ "--d": ".1s" } as CSSProperties}>
          <span>Occupation</span>
          <em>Farmer</em>
        </div>
        <div className="fr" style={{ "--d": ".45s" } as CSSProperties}>
          <span>Income</span>
          <em>₹1 to 3 lakh</em>
        </div>
        <div className="fr" style={{ "--d": ".8s" } as CSSProperties}>
          <span>State</span>
          <em>Gujarat</em>
        </div>
        <div className="ph" style={{ marginTop: 22 }}>
          <b>Schemes</b>
        </div>
        <div className="sc" style={{ "--d": "1.4s" } as CSSProperties}>
          <span>PM Kisan Samman Nidhi</span>
          <span className="stp" style={{ "--d": "1.7s" } as CSSProperties}>
            LIKELY
          </span>
        </div>
        <div className="sc" style={{ "--d": "1.9s" } as CSSProperties}>
          <span>Ayushman Bharat PM-JAY</span>
          <span className="stp" style={{ "--d": "2.2s" } as CSSProperties}>
            LIKELY
          </span>
        </div>
        <div className="sc" style={{ "--d": "2.4s" } as CSSProperties}>
          <span>PM Jan Dhan account</span>
          <span className="stp" style={{ "--d": "2.7s" } as CSSProperties}>
            LIKELY
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cls}>
      <div className="ph">
        <b>RTI application</b>
        <span>Free</span>
      </div>
      <div className="pp">
        <h4>To the Public Information Officer</h4>
        <span className="ln" style={{ "--d": ".3s" } as CSSProperties}>
          Under the RTI Act, 2005, I, <mark>Ramesh Patel</mark>,
        </span>
        <span className="ln" style={{ "--d": "1.3s" } as CSSProperties}>
          request the status of my application
        </span>
        <span className="ln" style={{ "--d": "2.3s" } as CSSProperties}>
          filed on <mark>12 October 2026</mark> at <mark>Ahmedabad</mark>.
        </span>
        <span className="stp big" style={{ "--d": "3.5s" } as CSSProperties}>
          READY
        </span>
      </div>
      <p className="nt">Template, not legal advice</p>
    </div>
  );
}

const STEPS = [
  {
    num: "1",
    title: "Check the rate",
    body: "Pick your city and watch the price roll in, like the meter at a petrol pump. Rates show when they were updated.",
  },
  {
    num: "2",
    title: "See what you qualify for",
    body: "Four answers give you a list. Each scheme is marked likely, with the documents to keep ready and the official link.",
  },
  {
    num: "3",
    title: "Draft what they ask for",
    body: "Your details are already filled in. Preview the page, stamp it ready, download and print.",
  },
];

export function StorySection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.i);
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px" }
    );
    for (const el of stepRefs.current) {
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <section
      className="sec lite"
      id="story"
      style={{ paddingBottom: "clamp(40px, 6vw, 80px)" }}
    >
      <div className="in">
        <div className="sh">
          <h2>One visit, three jobs done</h2>
        </div>

        <div className="story">
          <div className="steps">
            {STEPS.map((step, i) => (
              <div
                key={step.num}
                className="step"
                data-i={i}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
              >
                <div className="n">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <div className="inl">
                  <div className="dev" style={{ minHeight: 0, height: "auto" }}>
                    <StoryPane index={i} active={true} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="stagecol">
            <div className="stage">
              <div className="dev">
                <StoryPane index={0} active={activeIdx === 0} />
                <StoryPane index={1} active={activeIdx === 1} />
                <StoryPane index={2} active={activeIdx === 2} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
