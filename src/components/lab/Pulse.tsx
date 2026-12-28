import { useState, useEffect } from "react";
import samples from "./events.json";
const names: Record<string, string> = {
  normal: "Normal",
  fr_collision: "Front collision",
  collision: "Collision",
  obstruction: "Obstruction",
};
const sensors = ["Fx", "Fy", "Fz", "Tx", "Ty", "Tz"];
export default function Pulse() {
  const [event, setEvent] = useState(samples[3]),
    [axis, setAxis] = useState(2),
    [point, setPoint] = useState(6);
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setPoint((i) => Math.min(i + 1, 14)), 460);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (point === 14) play(false);
  }, [point]);
  const values = event.readings.map((r) => r[axis]);
  const min = Math.min(...values),
    max = Math.max(...values);
  const x = (i: number) => 8 + i * 31,
    y = (v: number) => 112 - ((v - min) * 102) / (max - min || 1);
  return (
    <section className="trace pane" aria-label="RoboPulse replay">
      <div>
        <span className="eyebrow">RoboPulse / recorded data</span>
        <h3>Inspect a sensor trace</h3>
        <label>
          Event
          <select
            value={event.id}
            onChange={(e) => {
              play(false);
              setEvent(samples.find((s) => s.id === +e.target.value)!);
              setPoint(6);
            }}
          >
            {samples.map((s) => (
              <option key={s.id} value={s.id}>
                #{s.id} · {names[s.actual]}
                {s.predicted !== s.actual ? " (missed)" : ""}
              </option>
            ))}
          </select>
        </label>
        <div aria-live="polite">
          <p>
            Prediction <strong>{names[event.predicted]}</strong>
            <br />
            Model score <b>{+(event.score * 100).toFixed(1)}%</b>
          </p>
          <small>
            {event.actual === event.predicted
              ? "Correct classification"
              : "Actual class: " + names[event.actual]}{" "}
            · Held-out prediction
          </small>
        </div>
      </div>
      <div>
        <div className="axes">
          {sensors.map((a, i) => (
            <button key={a} aria-pressed={axis === i} onClick={() => setAxis(i)}>
              {a}
            </button>
          ))}
        </div>
        <svg
          viewBox="0 0 450 125"
          role="img"
          aria-label={sensors[axis] + " sequence " + values.join(", ")}
        >
          {[10, 44, 78, 112].map((v) => (
            <path key={v} d={"M8 " + v + "h434"} stroke="#384372" />
          ))}
          <polyline
            key={event.id + "-" + axis}
            className="lv-wave"
            pathLength="1"
            fill="none"
            stroke="var(--ice)"
            strokeWidth="2"
            points={values.map((v, i) => x(i) + "," + y(v)).join(" ")}
          />
          <path d={"M" + x(point) + " 0v123"} stroke="#ffe38b" strokeDasharray="4 4" />
          <circle
            key={point}
            className="lv-sample"
            cx={x(point)}
            cy={y(values[point])}
            r={5}
            fill="#ffe38b"
          />
        </svg>
        <input
          type="range"
          min={1}
          max={15}
          value={point + 1}
          aria-label="Reading"
          onChange={(e) => {
            play(false);
            setPoint(+e.target.value - 1);
          }}
        />
        <div className="spread">
          <button
            className="replay"
            onClick={() => {
              if (!playing) setPoint(0);
              play(!playing);
            }}
          >
            {playing ? "Pause" : "▶ Replay"}
          </button>
          <output>Reading {point + 1} / 15</output>
          <b>
            {sensors[axis]} = {values[point]}
          </b>
        </div>
        <small>
          Min {min} · Max {max} · Change {values[14] - values[0]}. The score uses all 15 readings.
        </small>
      </div>
    </section>
  );
}
