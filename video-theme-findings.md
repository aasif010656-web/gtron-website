# APK theme video findings

Source: user-provided `/home/ubuntu/upload/IMG_0055.MOV`, analyzed on 2026-08-17 with frame-by-frame video analysis.

The recording starts with the GTRON app already open in dark theme. The user taps the bulb; the app changes immediately to light theme. The user taps it again; the app changes immediately back to dark theme. The user then swipes the app away. The video does not show a reopen, so it cannot prove whether dark persists across a cold start. The bulb toggle itself is responsive. Green vertical lines are physical phone display damage, not an app defect.

Implementation implication: the remaining defect is specifically the launch/default or persisted-state behavior, not the tap toggle. The next fix must make a cold launch reliably light-first while retaining correct bulb switching; a full cold-reopen test should be requested after installation.
