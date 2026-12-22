# Gassed

**When do you pull the pitcher?** A fatigue meter for MLB starting pitchers.

Live: **https://trazeure.github.io/gassed/** (English and Spanish, works on phones)

Pick one of ten pitchers, open any of his 2026 starts and press play. You see real game video with his body tracked frame by frame, and a meter that moves with every pitch: blue is fresh, red means it is time to pull him.

## What the meter reads

Every pitch is compared with the same pitcher when he is fresh (his own recent starts, same pitch type, same delivery: windup or stretch). The meter goes up when he loses something or stops repeating it:

- velocity, spin and movement
- release point, arm angle and extension
- how evenly he repeats his velocity and his release from pitch to pitch
- whiffs and control, against his own normal level

Throwing harder never raises it. Pitch count, inning and score are not inputs. Every reading uses only what had already happened at that moment.

## Does it work?

It was trained on 2025 (338,023 pitches, 3,850 starts) and tested on 2026, which it had never seen (341,382 pitches, 3,906 starts).

- In the same start, the arm reading was higher late than early in 90% of 3,078 starts.
- From pitch 45 on, hitters went from a .310 wOBA with the meter below 40 to .326 above 90. Strikeouts fell from 22.1% to 20.0% and walks rose from 8.3% to 9.6%.
- What it does **not** do: at the start of an inning it does not predict whether runs will score in that inning. It reads the arm, not the scoreboard.

## How the body lines are made

A pose model (MediaPipe) finds the joints in every frame of the center-field camera. In the fast part of the delivery each frame is read up to ten more times (other crops, mirrored, tilted), and the readings that agree carry more weight. Both arms are then solved together to keep them from trading places, and the lines are drawn on the exact video frame they came from. The release frame of every clip was checked by eye. In the blurriest frames, just before release, the arm lines can still be off for an instant.

## Built with

Python (pandas, scikit-learn, SciPy, OpenCV, MediaPipe) for the data and the model. Plain JavaScript, SVG and canvas for the site. No frameworks, no server.

## Credits

Pitch data: MLB Statcast, 2025 and 2026 seasons. Game video is played from MLB's own servers and belongs to MLB. Team names and logos belong to their owners. This is an independent, non-commercial project and is not affiliated with MLB or any team.
