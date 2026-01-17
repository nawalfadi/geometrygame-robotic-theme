// Geometry game with robot face sprite
(function() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const gameOverEl = document.getElementById('gameOver');
  const finalScoreEl = document.getElementById('finalScore');
  // const restartBtn = document.getElementById('restartBtn');
  const scoresListEl = document.getElementById('scores');
  const highScoreMessage = document.getElementById('highScoreMessage');

  let isGameOver = false;
  let score = 0;
  let highScores = parseInt(localStorage.getItem('robotJumperHighScore') || '0');

  function updateLeaderboard() {
    scoresListEl.innerHTML = `<li>${highScores.toLocaleString()} pts</li>`;
  }
  updateLeaderboard();

  function resize(){
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', resize);
  resize();

  const gravity = 1600;
  // Tuned jump velocity: slightly lower than before so jumps stay between obstacles at higher speed
  const jumpVelocity = -780;

  function groundY(){
    return window.innerHeight - 100;
  }

  const player = {
    x: 80,
    y: 0,
    // increased base player size so robot face is larger
    w: 140,
    h: 140,
    vy: 0,
    onGround: false,
    rotation: 0,
    targetRotation: 0,
  baseRotationSpeed: Math.PI * 4,
  rotationSpeed: Math.PI * 4,
    flips: 0,
    distance: 0,
    lastSpaceTime: 0,
    isDoubleFlip: false
  };
  // track when player was last on the ground (for a short coyote window)
  player.lastGroundTime = 0;
  // Track completed quarter-rotations (90° units) to count flips reliably
  player.quarterCount = 0;

  const robotImg = new Image();
  robotImg.src = 'robot face.png';
  robotImg.onload = function(){
    const aspect = robotImg.width / (robotImg.height || 1);
    // set a larger width but preserve aspect ratio
    player.w = 140;
    player.h = Math.round(player.w / aspect);
    player.y = groundY() - player.h;
  };

  function resetGame() {
    // Reset all game state
    score = 0;
    isGameOver = false;
    
    // Reset player state
    player.y = groundY() - player.h;
    player.vy = 0;
    player.onGround = true;
    player.rotation = 0;
    player.targetRotation = 0;
    player.rotationSpeed = player.baseRotationSpeed;
    player.flips = 0;
    player.distance = 0;
    player.lastSpaceTime = 0;
    player.isDoubleFlip = false;
  player.quarterCount = Math.floor(player.rotation / (Math.PI / 2));
  player.lastGroundTime = performance.now();
    
    // Reset game settings
    gameSettings.speed = gameSettings.baseSpeed;
    
    // Clear and reset obstacles
    obstacles.length = 0;
    obstacles.push(createObstacle());
    
    // Reset UI
    gameOverEl.style.display = 'none';
    gameOverEl.classList.remove('visible');
    
    // Reset timing
    last = performance.now();
  }

  function jump(isSpaceKey = false){
    if(player.onGround && !isGameOver){
      const now = performance.now();
      
      // Check for double space (within 300ms) and allow a short coyote window
      // so a slightly late second tap still triggers the double flip.
      if(isSpaceKey && now - player.lastSpaceTime < 300 && (player.onGround || (now - (player.lastGroundTime || 0) < 150))) {
        // Double flip
    player.isDoubleFlip = true;
    // stronger upward impulse for double-flip to allow higher arc
    player.vy = jumpVelocity * 1.4;
        // two quarter-rotations (180deg) for double-tap
        player.targetRotation = player.rotation + Math.PI; // Two quarters (180°)
      } else {
        // Normal jump
        player.isDoubleFlip = false;
        player.vy = jumpVelocity;
        // single quarter-rotation (90deg) clockwise per flip
        player.targetRotation = player.rotation + Math.PI / 2; // One quarter (90°)
      }

      if(isSpaceKey){
        player.lastSpaceTime = now;
      }
      
      player.onGround = false;
        // initialize quarterCount baseline so we only count new quarter-rotations
        player.quarterCount = Math.floor(player.rotation / (Math.PI / 2));
    }
  }

  window.addEventListener('keydown', e => {
    if(e.code === 'Space') {
      e.preventDefault();
      jump(true); // Pass true for space key
    }
  });
  // Support double-tap / quick double click for pointer and touch to trigger double-flip
  let lastPointerTime = 0;
  window.addEventListener('pointerdown', (e) => {
    const now = performance.now();
    if (now - lastPointerTime < 300) {
      // treat as quick double tap -> trigger double-flip behavior
      jump(true);
    } else {
      jump(false);
    }
    lastPointerTime = now;
  });

  window.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - lastPointerTime < 300) {
      jump(true);
    } else {
      jump(false);
    }
    lastPointerTime = now;
  }, { passive: false });
  
  // Add restart button event listener
  document.addEventListener('DOMContentLoaded', () => {
    const restartBtn = document.getElementById('restartBtn');
    if (!restartBtn) {
      console.error('Restart button not found in the DOM');
      return;
    }
    
    restartBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('Restart clicked'); // Debug log
      resetGame();
      requestAnimationFrame(function() {
        isGameOver = false;
        last = performance.now();
        loop(last);
      });
    });
  });

  const gameSettings = {
    baseSpeed: 360,
    speed: 360,
    getSpeedForDistance: function(distance) {
      // Increase speed by 10% every 1000 pixels, up to 3x the base speed
      const speedMultiplier = Math.min(3, 1 + Math.floor(distance / 1000) * 0.1);
      return this.baseSpeed * speedMultiplier;
    },
    getObstacleCount: function() {
  // Increase obstacles as speed increases: more bullets and nuts at higher speeds
  const speedRatio = this.speed / this.baseSpeed;
  if (speedRatio >= 2.5) return 5;
  if (speedRatio >= 2.0) return 4;
  if (speedRatio >= 1.5) return 3;
  return Math.min(3, 1 + Math.floor((speedRatio - 1) * 2));
    }
  };

  function createObstacle(x) {
    const types = ['bolt', 'nut'];
    // Size obstacles relative to the player's current size so jumps feel natural.
    // Use proportions but clamp to reasonable min/max values.
  // Make obstacles smaller so robot face has more room to jump
  const w = Math.max(32, Math.round(player.w * 0.5));
  const h = Math.max(40, Math.round(player.h * 0.55));
    const yBase = groundY() - h;
    return {
      x: x || window.innerWidth + 200,
      // Position just on the ground with a small vertical variance for variety
      y: yBase - Math.round(Math.random() * 12),
      w: w,
      h: h,
      type: types[Math.floor(Math.random() * types.length)], // Randomly choose between bolt and nut
      rotation: Math.random() * Math.PI * 2 // Random initial rotation
    };
  }

  function drawBolt(ctx, x, y, w, h, rotation) {
    ctx.save();
    ctx.translate(x + w/2, y + h/2);
    ctx.rotate(rotation);
    
    // Draw hexagonal head with metallic blue gradient
    ctx.beginPath();
    const headSize = w * 0.85;
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const px = Math.cos(angle) * headSize/2;
      const py = Math.sin(angle) * headSize/2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    
  // Create metallic blue-grey gradient for head (bolt)
  const headGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, headSize/2);
  headGradient.addColorStop(0, '#8fb3df');
  headGradient.addColorStop(0.6, '#5f86b3');
  headGradient.addColorStop(1, '#34567f');
  ctx.fillStyle = headGradient;
  ctx.fill();
  ctx.strokeStyle = '#203552';
  ctx.lineWidth = 3;
  ctx.stroke();

    // Draw shaft with metallic effect
    const shaftWidth = w * 0.35;
  const shaftGradient = ctx.createLinearGradient(-shaftWidth/2, 0, shaftWidth/2, 0);
  shaftGradient.addColorStop(0, '#6f91b7');
  shaftGradient.addColorStop(0.5, '#9fc0e6');
  shaftGradient.addColorStop(1, '#6f91b7');
    ctx.fillStyle = shaftGradient;
    ctx.fillRect(-shaftWidth/2, 0, shaftWidth, h/2);
    
    // Draw thread lines
    ctx.beginPath();
    const threadCount = 7;
    const threadSpacing = (h/2) / threadCount;
    for (let i = 0; i < threadCount; i++) {
      const y = i * threadSpacing;
      ctx.moveTo(-shaftWidth/2, y);
      ctx.lineTo(shaftWidth/2, y);
    }
  ctx.strokeStyle = '#2b4a71';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }

  function drawNut(ctx, x, y, w, h, rotation) {
    ctx.save();
    ctx.translate(x + w/2, y + h/2);
    ctx.rotate(rotation);
    
    // Draw hexagonal shape with metallic gradient
    ctx.beginPath();
    const nutSize = w * 0.95;
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const px = Math.cos(angle) * nutSize/2;
      const py = Math.sin(angle) * nutSize/2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    
  // Create metallic grey-blue gradient for nut
  const nutGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, nutSize/2);
  nutGradient.addColorStop(0, '#c4d6e9');
  nutGradient.addColorStop(0.5, '#9fb3c9');
  nutGradient.addColorStop(1, '#6f7f92');
  ctx.fillStyle = nutGradient;
  ctx.fill();
  ctx.strokeStyle = '#394855';
  ctx.lineWidth = 3;
  ctx.stroke();

    // Draw center hole with shadow effect
    ctx.beginPath();
    ctx.arc(0, 0, nutSize * 0.25, 0, Math.PI * 2);
  const holeGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, nutSize * 0.25);
  holeGradient.addColorStop(0, '#2a3342');
  holeGradient.addColorStop(1, '#0f1720');
  ctx.fillStyle = holeGradient;
  ctx.fill();
    
    ctx.restore();
  }

  let obstacles = [createObstacle()];

  let last = performance.now();
  function loop(now){
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    if (!isGameOver) {
      player.vy += gravity * dt;
      player.y += player.vy * dt;

      const gY = groundY() - player.h;
      if(player.y >= gY){
        player.y = gY;
        player.vy = 0;
        player.onGround = true;
        player.lastGroundTime = performance.now();
      }

      if (player.rotation !== player.targetRotation) {
  // Make flips faster while airborne so rotations complete before landing.
  // Double flips get an extra boost.
  const rotationAmount = player.rotationSpeed * (player.onGround ? 1 : (player.isDoubleFlip ? 1.8 : 1.4)) * dt;
        // Move rotation toward targetRotation (targetRotation is usually less than rotation)
        if (Math.abs(player.rotation - player.targetRotation) > rotationAmount) {
          // decrement or increment depending on direction
          if (player.rotation > player.targetRotation) {
            player.rotation -= rotationAmount;
          } else {
            player.rotation += rotationAmount;
          }

          // Count completed quarter-rotations (90°) as flips
          const completed = Math.floor(player.rotation / (Math.PI / 2));
          if (completed > player.quarterCount) {
            const newlyCompleted = completed - player.quarterCount;
            // each quarter counts as one flip increment
            player.flips += newlyCompleted;
            player.quarterCount = completed;
          }
        } else {
          // Snap to target exactly and do final quarter count
          player.rotation = player.targetRotation;
          const completed = Math.floor(player.rotation / (Math.PI / 2));
          if (completed > player.quarterCount) {
            const newlyCompleted = completed - player.quarterCount;
            player.flips += newlyCompleted;
            player.quarterCount = completed;
          }
        }
      }

      // Update speed based on distance
      gameSettings.speed = gameSettings.getSpeedForDistance(player.distance);
      
  // Update player rotation speed based on game speed
  player.rotationSpeed = player.baseRotationSpeed * (gameSettings.speed / gameSettings.baseSpeed);
      
      // Update distance and obstacles
      const distanceThisFrame = gameSettings.speed * dt;
      player.distance += distanceThisFrame;

      // Update existing obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= distanceThisFrame;
        // Remove obstacles that are off screen
        if (obstacles[i].x + obstacles[i].w < -50) {
          obstacles.splice(i, 1);
        }
      }

      // Add new obstacles if needed
      const desiredObstacleCount = gameSettings.getObstacleCount(player.distance);
      while (obstacles.length < desiredObstacleCount) {
        // Space new obstacles apart based on speed. As game speed increases, make a little more
        // gap between obstacles so gameplay stays fair at higher speeds.
        const lastObstacle = obstacles[obstacles.length - 1];
        const baseMin = Math.max(280, window.innerWidth / desiredObstacleCount);
  const speedRatio = gameSettings.speed / gameSettings.baseSpeed;
  // Increase spacing up to ~120% as speed increases for more jump/flip room
  const spacingMultiplier = 1 + Math.max(0, (speedRatio - 1)) * 1.2;
  const minSpacing = Math.round(baseMin * spacingMultiplier);
  const spacing = minSpacing + Math.random() * 200;
        const x = lastObstacle ? Math.max(lastObstacle.x + spacing, window.innerWidth + 200) : window.innerWidth + 200;
        obstacles.push(createObstacle(x));
      }

      // Calculate score based on distance and flips
      // Base score from distance (1 point per pixel)
      const distanceScore = Math.floor(player.distance * 0.1);
      // Bonus score from flips (1 point per flip)
      const flipScore = player.flips * 1;
      score = distanceScore + flipScore;
    }

    ctx.clearRect(0,0,canvas.width,canvas.height);

  // Darker floor shadow for better contrast with blue-grey obstacles
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, groundY(), window.innerWidth, 100);

    // Draw all obstacles
    for (const obstacle of obstacles) {
      // Update rotation for spinning effect
      obstacle.rotation = (obstacle.rotation + dt) % (Math.PI * 2);
      
      if (obstacle.type === 'bolt') {
        drawBolt(ctx, Math.round(obstacle.x), Math.round(obstacle.y), 
                obstacle.w, obstacle.h, obstacle.rotation);
      } else {
        drawNut(ctx, Math.round(obstacle.x), Math.round(obstacle.y), 
               obstacle.w, obstacle.h, obstacle.rotation);
      }
    }

    // Draw player
    if(robotImg.complete && robotImg.naturalWidth !== 0){
      ctx.save();
      ctx.translate(
        Math.round(player.x + player.w/2),
        Math.round(player.y + player.h/2)
      );
      ctx.rotate(player.rotation);
      ctx.drawImage(
        robotImg,
        -player.w/2,
        -player.h/2,
        player.w,
        player.h
      );
      ctx.restore();
    }

    // Check collision with any obstacle with adjusted hitbox for nuts and bolts
    const px = player.x, py = player.y, pw = player.w, ph = player.h;
    const hit = obstacles.some(obstacle => {
      const ox = obstacle.x, oy = obstacle.y;
      const ow = obstacle.w * 0.8; // Slightly smaller hitbox than visual size
      const oh = obstacle.h * 0.8;
      const offsetX = (obstacle.w - ow) / 2; // Center the hitbox
      const offsetY = (obstacle.h - oh) / 2;
      return px < (ox + offsetX + ow) && (px + pw) > (ox + offsetX) && 
             py < (oy + offsetY + oh) && (py + ph) > (oy + offsetY);
    });

    if(hit && !isGameOver){
      // Wrap game-over handling in try/catch so any DOM/storage errors don't stop the RAF loop
      isGameOver = true;
      try {
        // flash screen
        ctx.fillStyle = 'rgba(255,0,0,0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const isNewHighScore = (typeof highScores === 'number') ? score > highScores : true;
        if (isNewHighScore) {
          highScores = score;
          try {
            localStorage.setItem('robotJumperHighScore', score.toString());
          } catch (e) {
            // localStorage might be disabled; log but continue
            console.warn('Could not save high score to localStorage:', e);
          }
        }

        if (finalScoreEl) {
          finalScoreEl.textContent = score.toLocaleString();
        }

        if (highScoreMessage) {
          if (isNewHighScore) {
            highScoreMessage.textContent = '🏆 New High Score! 🏆';
            highScoreMessage.style.color = '#ffdd44';
          } else {
            highScoreMessage.textContent = 'Keep trying!';
            highScoreMessage.style.color = '#ffffff';
          }
        }

        // Ensure the overlay is visible even if CSS class fails
        if (gameOverEl) {
          gameOverEl.style.display = 'block';
          gameOverEl.classList.add('visible');
        } else {
          console.error('Game over element not found');
        }

        // Update leaderboard safely
        try {
          updateLeaderboard();
        } catch (e) {
          console.warn('Could not update leaderboard:', e);
        }
      } catch (err) {
        console.error('Error during game over handling:', err);
        // Fallback: make sure the overlay shows so user can restart
        try {
          if (gameOverEl) {
            gameOverEl.style.display = 'block';
            gameOverEl.classList.add('visible');
          }
        } catch (e) {
          console.error('Fallback show failed:', e);
        }
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '24px Arial';
  ctx.fillText('Score: ' + score.toLocaleString(), 20, 70);

    requestAnimationFrame(loop);
  }

  player.y = groundY() - player.h;
  requestAnimationFrame(loop);
})();
