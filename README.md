# Rebel Chess Studio

Independent responsive chess training site.

Features include legal chess moves, local two-player play, Stockfish 19 Lite practice profiles, Caro-Kann Exchange/Advance/Classical move trainer, short lessons, local progress, position analysis, FEN loading, PGN import/export, and a standalone HTML download.

The Download app file button creates Rebel-Chess-Studio.html and embeds chess.js. The downloaded file supports offline two-player chess and lessons. Stockfish needs the hosted site and an internet connection.

To use at school: attach the HTML file to an email or upload it to Google Drive, download it to the device, then open it in a browser. Managed school devices or networks may restrict local HTML files; ask a teacher or school IT administrator if blocked.

Fair play: use engine help only for practice or after a game. Do not consult an engine during a game against a person or a rated event unless its rules explicitly allow it.

Run tests with npm install, npx playwright install chromium, and npm run test:e2e.

The current live site remains on main until the replacement is reviewed and intentionally deployed. The previous code is preserved in archive/pre-reset-2026-12-13.
