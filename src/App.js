import React, { useEffect, useRef, useState } from "react";

// ============================
// CONFIG
// ============================
const YOUTUBE_ID = "A5-Bul0q08E"; // your video
const PAUSE_AT = 279; // 4:39 in seconds

const STORY_TEXT = `It was Friday morning at Broadmeadow Elementary, and the entire second-grade class was buzzing with excitement. Today was the Spring Bake Sale! Mrs. Chen's class had spent all week making chocolate cupcakes with pink, strawberry frosting. Twenty-four perfect cupcakes sat in two white boxes on the counter by the window, waiting to be taken to the cafeteria at lunchtime. "Remember, class," said Mrs. Chen, looking at her watch. "The bake sale starts right after recess.” Amalie raised her hand. "Can I be the helper who carries them down?" "We'll see," Mrs. Chen smiled. "First, let's finish our art projects." Everyone got busy with their collages. Marcus was cutting out pictures of dinosaurs. David was drawing gold stars. Amalie squeezed out a big blob of glue for her flower pictures, but some of it dripped on her fingers. "Oops," she said, wiping her hands on a paper towel. John bounced his clean basketball by his desk. "Can we play knockout at recess?" "John, please put that away," said Mrs. Chen. "Snack time first, then recess." At 10:15, everyone pulled out their snacks. Marcus munched on crackers. David had apple slices. "Amalie, where's your snack?" asked Mrs. Chen. Amalie shrugged. "I forgot it at home. It's okay, I'm not hungry." But her stomach made a little growling sound. After snack time, the bell rang for recess. Everyone rushed outside. "I'll be right there!" Amalie called to her friends. "I’m so thirsty, I need to get my water bottle first."

Twenty minutes later, everyone came back inside, red-cheeked and laughing. John's sneakers left little trails of orange court dust near his desk. His basketball still had dust on it, too. "I made three shots in a row!" John announced proudly. Mrs. Chen clapped her hands. "Wonderful! Now wash your hands, everyone. It's almost time for the bake sale!" She walked over to the counter by the window. Then she gasped. "Oh no! One of the cupcake boxes is EMPTY!" Everyone rushed over. Sure enough, one white box was empty except for a few pink frosting smudges. The other box still had twelve cupcakes. "But... but... where did they go?" Marcus asked. Mrs. Chen looked serious. "Someone must have taken them. Did anyone see anything unusual?" Everyone shook their heads. Marcus touched the counter where the boxes sat. "Ew, why is this all sticky?" He pulled his hand back. The sticky stuff was clear and tacky.

"Let's all sit down," said Mrs. Chen. "I need to know where everyone was during recess." John raised his hand. "Marcus and I played basketball the whole time. We never left the court." "That's right," said Marcus. "We were practicing for the tournament." "What about you, Amalie?" asked Mrs. Chen. "I came inside to get my water bottle," said Amalie, tucking her hair behind her ear. "Then I went right back outside." The water bottle on Amalie's desk was blue with unicorn stickers. It was filled to the top. “What about you, David?” Mrs. Chen asked next. "I was on the monkey bars," said David. His palms were still bright red from gripping the bars. “I made it across three times without falling.” Amalie and he high-fived. When they did, their sleeves inched up. David’s sleeves were lined with bold stripes, and Amalie’s were plain white aside from a pink stain. "Hmmm… How can we get to the bottom of this?" asked Mrs. Chen.`;

const CHARACTERS = [
  { id: "amalie", name: "Amalie" },
  { id: "john", name: "John" },
  { id: "marcus", name: "Marcus" },
  { id: "david", name: "David" },
];

const CULPRIT_ID = "amalie";

// ============================
// CLUE SCORING
// ============================
function containsAny(text, terms) {
  const t = text.toLowerCase();
  return terms.some((w) => t.includes(w));
}

const REQUIRED_RULES = [
  {
    id: "glue",
    label: "Sticky clear glue on counter",
    tester: (t) => containsAny(t, ["glue", "sticky", "clear film", "tacky"]),
  },
  {
    id: "water",
    label: "Water bottle still full",
    tester: (t) =>
      containsAny(t, ["water bottle", "filled to the top", "still full"]),
  },
  {
    id: "pink",
    label: "Pink smear on sleeve",
    tester: (t) => containsAny(t, ["pink smear", "pink stain", "frosting"]),
  },
  {
    id: "hungry",
    label: "Amalie was hungry / had no snack.",
    tester: (t) =>
      containsAny(t, [
        "forgot it at home",
        "no snack",
        "not hungry",
        "stomach",
        "growling",
      ]),
  },
  {
    id: "carry",
    label: "Amalie asked to carry the cupcakes down.",
    tester: (t) =>
      containsAny(t, [
        "helper who carries",
        "carry the cupcakes",
        "carry them down",
      ]),
  },
];

const OPTIONAL_RULES = [
  {
    id: "courtDust",
    label: "Orange court dust (John)",
    tester: (t) => containsAny(t, ["court dust", "orange dust"]),
  },
  {
    id: "monkey",
    label: "Monkey bars palms red (David)",
    tester: (t) => containsAny(t, ["monkey bars", "palms", "red"]),
  },
  {
    id: "basketball",
    label: "Basketball whole time (John & Marcus)",
    tester: (t) => containsAny(t, ["basketball", "whole time", "tournament"]),
  },
];

function scoreHints(hints) {
  const lower = hints.map((h) => h.toLowerCase());
  const found = new Set();

  for (const r of REQUIRED_RULES) {
    if (lower.some((t) => r.tester(t))) found.add(r.id);
  }

  const missing = REQUIRED_RULES.filter((r) => !found.has(r.id)).map(
    (r) => r.label
  );

  const optional = OPTIONAL_RULES.filter((r) =>
    lower.some((t) => r.tester(t))
  ).map((r) => r.label);

  return { missing, optional, found };
}

// ============================
// YOUTUBE HOOK
// ============================
function useYouTubePlayer(videoId) {
  const playerRef = useRef(null);
  const mountRef = useRef(null);
  const readyRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    function create() {
      if (cancelled) return;
      playerRef.current = new window.YT.Player(mountRef.current, {
        height: "100%",
        width: "100%",
        videoId,
        playerVars: { modestbranding: 1, rel: 0, playsinline: 1 },
        events: {
          onReady: () => {
            readyRef.current = true;
          },
        },
      });
    }

    if (window.YT && window.YT.Player) {
      create();
    } else {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      window.onYouTubeIframeAPIReady = () => create();
      document.body.appendChild(tag);
    }

    return () => {
      cancelled = true;
    };
  }, [videoId]);

  return {
    containerRef: mountRef,
    player: () => playerRef.current,
    isReady: () => readyRef.current,
  };
}

// ============================
// MAIN APP
// ============================
export default function App() {
  const { containerRef, player } = useYouTubePlayer(YOUTUBE_ID);

  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState("");

  const [gateUnlocked, setGateUnlocked] = useState(false);

  const [journal, setJournal] = useState([]);
  const [currentSelection, setCurrentSelection] = useState("");
  const [selectionBoxPos, setSelectionBoxPos] = useState(null);

  const [eliminated, setEliminated] = useState([]);
  const [finalPick, setFinalPick] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // 🔁 Always poll the player; safely skip until ready
  useEffect(() => {
    const timer = setInterval(() => {
      try {
        const p = player();
        if (!p || !p.getCurrentTime || !p.getPlayerState) return;

        const now = p.getCurrentTime();
        setTime(now);

        const state = p.getPlayerState();
        setPlaying(state === 1);

        if (!gateUnlocked && now > PAUSE_AT) {
          p.pauseVideo();
          p.seekTo(PAUSE_AT, true);
          setPlaying(false);
          setToast(
            "Pause! Add at least one clue to your Journal and drag your final suspect into the green box to keep watching."
          );
        }
      } catch {
        // ignore
      }
    }, 300);

    return () => clearInterval(timer);
  }, [player, gateUnlocked]);

  const play = () => {
    try {
      const p = player();
      p && p.playVideo && p.playVideo();
      setPlaying(true);
    } catch {
      // ignore
    }
  };

  const pause = () => {
    try {
      const p = player();
      p && p.pauseVideo && p.pauseVideo();
      setPlaying(false);
    } catch {
      // ignore
    }
  };

  // ============== HIGHLIGHT → JOURNAL (no drag) =================
  const handleStoryMouseUp = () => {
    const sel = window.getSelection();
    const text = sel ? String(sel.toString()).trim() : "";
    if (text) {
      setCurrentSelection(text);
      try {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionBoxPos({
          top: rect.bottom + 8,
          left: rect.left,
        });
      } catch {
        setSelectionBoxPos(null);
      }
    } else {
      setCurrentSelection("");
      setSelectionBoxPos(null);
    }
  };

  const collectCurrentSelection = () => {
    if (!currentSelection) {
      setToast("Highlight some text first.");
      return;
    }
    pause();
    setJournal((prev) =>
      prev.includes(currentSelection) ? prev : [...prev, currentSelection]
    );
    setToast("Nice work, Detective! Your clue is now in the Journal.");
    setCurrentSelection("");
    setSelectionBoxPos(null);
    if (!gateUnlocked && time < PAUSE_AT - 0.5) play();
  };

  // ============== SUSPECT DRAG =================
  const onNameDragStart = (id) => (e) => {
    e.dataTransfer.setData("suspectId", id);
  };

  const onEliminateDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("suspectId");
    if (!id) return;
    if (!eliminated.includes(id)) {
      setEliminated((prev) => [...prev, id]);
    }
    setToast("You eliminated a suspect. Keep looking for clues!");
  };

  const onFinalDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("suspectId");
    if (!id) return;

    if (journal.length === 0) {
      setToast(
        "Add at least one clue to your Journal before making your final accusation."
      );
      return;
    }

    setFinalPick(id);
    setGateUnlocked(true);

    const scored = scoreHints(journal);
    setFeedback(scored);
    setShowFeedback(false);

    if (id === CULPRIT_ID) {
      ding();
    }

    try {
      const p = player();
      if (p && p.seekTo && p.playVideo) {
        p.seekTo(PAUSE_AT, true);
        p.playVideo();
        setPlaying(true);
      }
    } catch {
      // ignore
    }

    setToast(
      "Final accusation locked in! Watch the rest of the video to see what really happened."
    );
  };

  // ============== DING SOUND =================
  const ding = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.28);
    } catch {
      // ignore
    }
  };

  // ============================
  // RENDER
  // ============================
  return (
    <div
      style={{
        fontFamily:
          "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        background: "#f9fafb",
        minHeight: "100vh",
        padding: 16,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 12,
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
          Story Detectives
        </h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={play}>{playing ? "Playing" : "Play"}</button>
          <button onClick={pause}>Pause</button>
        </div>
      </header>

      {/* Instructions panel */}
      <div
        style={{
          marginBottom: 12,
          padding: 10,
          borderRadius: 8,
          background: "#e0f2fe",
          border: "1px solid #bae6fd",
          fontSize: 14,
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: 4 }}>
          Your Detective Mission
        </div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          <li>
            Listen to the video podcast and read the story text underneath as it
            plays.
          </li>
          <li>
            When you see a hint about who might have taken the cupcakes,{" "}
            <b>highlight those words in the story text</b>. A small box will pop
            up next to your highlighted words.
          </li>
          <li>
            Click <b>Collect Hint</b> in that box. The sentence you highlighted
            will be added straight into your <b>Journal</b>.
          </li>
          <li>
            If you think a character did not take the cupcakes, drag their{" "}
            <b>name</b> into the <b>Eliminate Suspect</b> box.
          </li>
          <li>
            You can make your final accusation once you have{" "}
            <b>collected at least one clue</b> in your Journal. Drag the name of
            the person you think took the cupcakes into the{" "}
            <b>Final Accusation</b> box.
          </li>
          <li>
            The answer will only be revealed after there is{" "}
            <b>at least one clue in your Journal</b> and a{" "}
            <b>suspect in the Final Accusation box</b>.
          </li>
          <li>
            At the end, click <b>Reveal correct hints</b> to check your clues
            against the answer.
          </li>
        </ul>
      </div>

      {toast && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fef08a",
            padding: 10,
            borderRadius: 8,
            marginBottom: 12,
          }}
        >
          {toast}
        </div>
      )}

      {/* Video */}
      <div
        style={{
          position: "relative",
          borderRadius: 12,
          overflow: "hidden",
          background: "#000",
          border: "1px solid #e5e7eb",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            paddingTop: "56.25%",
          }}
        >
          <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
        </div>
      </div>

      {/* Below video */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 2fr",
          gap: 16,
          marginTop: 16,
        }}
      >
        {/* STORY COLUMN */}
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 12,
            background: "#fff",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ fontWeight: 700 }}>Story Text</div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            Highlight any phrase in the story. A box will appear next to the
            highlighted words where you can click <b>Collect Hint</b> to add it
            to your Journal.
          </div>
          <div
            id="story"
            onMouseUp={handleStoryMouseUp}
            style={{
              fontSize: 15,
              lineHeight: 1.55,
              marginTop: 4,
              userSelect: "text",
              whiteSpace: "pre-wrap",
            }}
          >
            {STORY_TEXT}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Suspects */}
          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              padding: 12,
              background: "#fff",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              Suspects (drag names)
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {CHARACTERS.map((c) => (
                <div
                  key={c.id}
                  draggable
                  onDragStart={onNameDragStart(c.id)}
                  style={{
                    minWidth: 80,
                    textAlign: "center",
                    padding: "6px 10px",
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "#f3f4f6",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "grab",
                    userSelect: "none",
                    opacity: eliminated.includes(c.id) ? 0.5 : 1,
                  }}
                >
                  {c.name}
                </div>
              ))}
            </div>
          </div>

          {/* Journal */}
          <div
            style={{
              border: "2px dashed #d1d5db",
              borderRadius: 12,
              padding: 12,
              background: "#fff",
            }}
          >
            <div style={{ fontWeight: 700 }}>Journal</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Your collected clues will appear here when you click{" "}
              <b>Collect Hint</b>.
            </div>
            <ul style={{ margin: 8, paddingLeft: 18 }}>
              {journal.length === 0 && (
                <li style={{ color: "#9ca3af" }}>No hints yet</li>
              )}
              {journal.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>

            {feedback && !showFeedback && (
              <button
                style={{ marginTop: 8 }}
                onClick={() => setShowFeedback(true)}
              >
                Reveal correct hints
              </button>
            )}

            {showFeedback && feedback && (
              <div
                style={{
                  marginTop: 8,
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: 8,
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  Correct key clues for this mystery:
                </div>

                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {REQUIRED_RULES.map((r) => {
                    const gotIt = !feedback.missing.includes(r.label);
                    return (
                      <li
                        key={r.id}
                        style={{ color: gotIt ? "#10b981" : "#ef4444" }}
                      >
                        {gotIt ? "✓ " : "✗ "}
                        {r.label}
                      </li>
                    );
                  })}
                </ul>

                {feedback.optional.length > 0 && (
                  <>
                    <div style={{ fontWeight: 700, marginTop: 6 }}>
                      You also noticed:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18 }}>
                      {feedback.optional.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </>
                )}

                <div style={{ fontWeight: 700, marginTop: 8 }}>
                  Additional important details:
                </div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  <li>
                    John was telling the truth because his shoes had orange
                    court dust.
                  </li>
                  <li>
                    David was telling the truth because his palms were red from
                    the monkey bars.
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Eliminate box */}
          <div
            id="eliminate-box"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onEliminateDrop}
            style={{
              border: "2px dashed #ef4444",
              borderRadius: 12,
              padding: 12,
              background: "#fff",
              textAlign: "center",
            }}
          >
            <div style={{ fontWeight: 700, color: "#ef4444" }}>
              Eliminate Suspect
            </div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Drop non-culprits here
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                justifyContent: "center",
                marginTop: 6,
              }}
            >
              {eliminated.map((id) => {
                const c = CHARACTERS.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <div
                    key={id}
                    style={{
                      padding: "4px 8px",
                      border: "1px solid #e5e7eb",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    {c.name}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Accusation box */}
          <div
            id="final-box"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onFinalDrop}
            style={{
              border: "2px dashed #10b981",
              borderRadius: 12,
              padding: 12,
              background: "#fff",
              textAlign: "center",
            }}
          >
            <div style={{ fontWeight: 700, color: "#10b981" }}>
              Final Accusation
            </div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Drop the remaining suspect here to continue the video
            </div>
            {finalPick && (
              <div style={{ marginTop: 6, fontSize: 14 }}>
                Final pick: {CHARACTERS.find((x) => x.id === finalPick)?.name}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating selection box near highlighted text */}
      {currentSelection && selectionBoxPos && (
        <div
          style={{
            position: "fixed",
            top: selectionBoxPos.top,
            left: selectionBoxPos.left,
            zIndex: 50,
            maxWidth: 320,
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            padding: 8,
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
          }}
        >
          <div style={{ flex: 1, color: "#374151" }}>“{currentSelection}”</div>
          <button onClick={collectCurrentSelection}>Collect Hint</button>
          <button
            onClick={() => {
              setCurrentSelection("");
              setSelectionBoxPos(null);
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
