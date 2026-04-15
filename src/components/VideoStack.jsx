import { useState, useEffect, useRef, useCallback } from "react";

// Replace these with the original video data 

const VIDEOS = [

  { id: "lqFVbEvKwno", title: "Tracing the Curve - x^2y^2=a^2(y^2-x^2)", views: "168 views" },

  { id: "mIZmtX7lZf8", title: "Tracing the Curve - x^2 + y^2 = x^2 + 1",      views: "125" },

  { id: "jc-QXyK995I", title: "Tracing the Curve - xy^2=a^2(x^2-a^2)",        views: "176" },

  { id: "v477fvbj3rk", title: "THIS Is Where the Internet Lives",     views: "1.2M views" },

  { id: "Vx3xTo_-65A", title: "Going to School in Japan vs. United States",     views: "564K views" },
  
  { id: "V21kSOl8tWqI", title: "My family found my YouTube channel…",     views: "2.1M views" },

];


const N    = VIDEOS.length;

const mod  = (i) => ((i % N) + N) % N;

const thumb = (id) => `https://img.youtube.com/vi/${id}/mqdefault.jpg`;



const PEEK = 38; // px each card peeks behind the front card



// Pre-computed transforms for each "distance slot"

//   dist -1 → off left (hidden)   dist 0 → front

//   dist 1  → first peek          dist 2 → second peek

//   dist 3  → off right (hidden)

const SLOT = {

  "-1": { tx: "-115%",          scale: 1,    opacity: 0,    z: 0 },

  "0":  { tx: "0px",            scale: 1,    opacity: 1,    z: 3 },

  "1":  { tx: `${PEEK}px`,      scale: 0.94, opacity: 0.88, z: 2 },

  "2":  { tx: `${PEEK * 2}px`,  scale: 0.88, opacity: 0.62, z: 1 },

  "3":  { tx: `${PEEK * 3}px`,  scale: 0.82, opacity: 0,    z: 0 },

};

const DISTS = [-1, 0, 1, 2, 3];



export default function VideoStack() {

  const [front, setFront]  = useState(0);

  const cooldown = useRef(false);

  const touchX   = useRef(null);

  const mouseX   = useRef(null);



  // Advance forward (+1) or backward (-1)

  const go = useCallback((dir) => {

    if (cooldown.current) return;

    cooldown.current = true;

    setFront((f) => mod(f + dir));

    setTimeout(() => { cooldown.current = false; }, 430);

  }, []);



  // Auto-play

  useEffect(() => {

    const t = setInterval(() => go(1), 3400);

    return () => clearInterval(t);

  }, [go]);



  // Touch (mobile)

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };

  const onTouchEnd   = (e) => {

    const d = (touchX.current ?? 0) - e.changedTouches[0].clientX;

    if (Math.abs(d) > 40) go(d > 0 ? 1 : -1);

    touchX.current = null;

  };



  // Mouse drag (desktop preview)

  const onMouseDown = (e) => { mouseX.current = e.clientX; };

  const onMouseUp   = (e) => {

    const d = (mouseX.current ?? 0) - e.clientX;

    if (Math.abs(d) > 40) go(d > 0 ? 1 : -1);

    mouseX.current = null;

  };



  return (

    <div style={{

      background: "#0a0a0a",

      minHeight: "100dvh",

      display: "flex",

      flexDirection: "column",

      alignItems: "center",

      justifyContent: "center",

      fontFamily: "'Helvetica Neue', Arial, sans-serif",

      WebkitFontSmoothing: "antialiased",

      padding: "0 0 40px",

    }}>

      <div style={{ width: "100%", maxWidth: "400px", padding: "0 24px" }}>



        {/* Section Header*/}

        <div style={{ marginBottom: "22px" }}>

          <p style={{

            color: "rgba(255,255,255,0.33)",

            fontSize: "10px",

            letterSpacing: "2.5px",

            textTransform: "uppercase",

            margin: "0 0 5px",

          }}>

            Watch Now

          </p>

          <h2 style={{

            color: "#fff",

            fontSize: "21px",

            fontWeight: "700",

            margin: 0,

            letterSpacing: "-0.4px",

          }}>

            Manim

          </h2>

        </div>



        {/* Card Stack*/}

        <div

          style={{

            position: "relative",

            height: "25rem",

            overflow: "visible",

            cursor: "grab",

            marginBottom: "18px",

            userSelect: "none",

          }}

          onTouchStart={onTouchStart}

          onTouchEnd={onTouchEnd}

          onMouseDown={onMouseDown}

          onMouseUp={onMouseUp}

        >

          {DISTS.map((dist) => {

            const video = VIDEOS[mod(front + dist)];

            const s     = SLOT[String(dist)];

            const isFront = dist === 0;



            return (

              <div

                key={video.id}

                style={{

                  position: "absolute",

                  top: 0, left: 0,

                  width: "92%",

                  height: "100%",

                  borderRadius: "16px",

                  overflow: "hidden",

                  background: "#1e1e1e",

                  transform: `translateX(${s.tx}) scale(${s.scale})`,

                  opacity: s.opacity,

                  zIndex: s.z,

                  transition: "transform 0.42s cubic-bezier(0.22,1,0.36,1), opacity 0.42s ease",

                  willChange: "transform, opacity",

                  pointerEvents: isFront ? "auto" : "none",

                }}

              >

                {/* Thumbnail */}

                <img

                  src={thumb(video.id)}

                  alt={video.title}

                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}

                  draggable={false}

                />



                {/* Overlay – only on front card */}

                {isFront && (

                  <>

                    {/* Gradient scrim */}

                    <div style={{

                      position: "absolute", inset: 0,

                      background: "linear-gradient(to bottom, transparent 28%, rgba(0,0,0,0.80) 100%)",

                      pointerEvents: "none",

                    }} />



                    {/* View count – bottom left */}

                    <div style={{

                      position: "absolute",

                      bottom: "13px", left: "12px",

                      display: "flex", alignItems: "center", gap: "4px",

                      color: "rgba(255,255,255,0.72)",

                      fontSize: "11px", fontWeight: "500",

                      pointerEvents: "none",

                    }}>

                      <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">

                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11

                          11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5

                          5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3

                          3-1.34 3-3-1.34-3-3-3z"/>

                      </svg>

                      {video.views}

                    </div>



                    {/* Play button – bottom right */}

                    <div style={{

                      position: "absolute",

                      bottom: "9px", right: "10px",

                      width: "38px", height: "38px",

                      borderRadius: "50%",

                      background: "#9C9FA8",

                      border: "1.5px solid rgba(255,255,255,0.25)",

                      display: "flex", alignItems: "center", justifyContent: "center",

                      cursor: "pointer",

                    }}>

                      <svg viewBox="0 0 24 24" width="13" height="13" style={{ marginLeft: "2px" }}>

                        <polygon points="6,3 20,12 6,21" fill="black" />

                      </svg>

                    </div>

                  </>

                )}

              </div>

            );

          })}

        </div>



        {/* ── Video Title */}

        <p style={{

          color: "#fff",

          fontSize: "14px",

          fontWeight: "600",

          margin: "0 0 14px",

          lineHeight: "1.4",

          letterSpacing: "-0.1px",

          paddingRight: "18%",

        }}>

          {VIDEOS[front].title}

        </p>



        {/* Dot progress indicator */}

        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>

          {VIDEOS.map((_, i) => (

            <div key={i} style={{

              height: "3px",

              borderRadius: "2px",

              width: i === front ? "22px" : "5px",

              background: i === front ? "#ff0000" : "rgba(255,255,255,0.2)",

              transition: "all 0.3s ease",

            }} />

          ))}

        </div>



      </div>

    </div>

  );

}

