Geometry Game — Robot Jumper

What this is
- A tiny canvas-based geometry jumper where the player sprite is the uploaded "robot face.png" image.
- The page uses a purple background (body) so the game has a purple backdrop.

How to run
- Open `index.html` in your browser. For best results, open it from a local server rather than the file:// scheme.

Quick local server (PowerShell):

```powershell
# from the project folder c:\Users\PC1\OneDrive\Desktop\geometrygame
python -m http.server 8000; # then open http://localhost:8000/
```

Controls
- Press SPACE or click/tap anywhere to make the robot jump.

Notes
- The robot image file must be present in the project root and named exactly `robot face.png` (this file was detected in the workspace).
- If you want a different size, replace the image or edit `player.w`/`player.h` in `game.js`.

Next steps you might want
- Add scoring and restart on collision
- Add mobile-friendly UI/buttons
- Add sound effects
