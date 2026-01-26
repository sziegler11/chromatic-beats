const audioPlayer = document.getElementById('audio-player');
const trackCards = document.querySelectorAll('.track-card');
const trackGrid = document.querySelector('.track-grid');

// Calculate grid columns to form a square-ish layout
const numTracks = trackCards.length;
const cols = Math.ceil(Math.sqrt(numTracks));
trackGrid.style.setProperty('--grid-cols', cols);

let currentTrack = null;
let isPlaying = false;

trackCards.forEach(card => {
    const playBtn = card.querySelector('.play-btn');

    playBtn.addEventListener('click', () => {
        const src = card.dataset.src;

        if (currentTrack === card) {
            // Same track - toggle play/pause
            if (isPlaying) {
                audioPlayer.pause();
                card.classList.remove('playing');
                isPlaying = false;
            } else {
                audioPlayer.play();
                card.classList.add('playing');
                isPlaying = true;
            }
        } else {
            // Different track - stop current and play new
            if (currentTrack) {
                currentTrack.classList.remove('playing');
            }

            audioPlayer.src = src;
            audioPlayer.play();
            card.classList.add('playing');
            currentTrack = card;
            isPlaying = true;
        }
    });
});

// Reset UI when track ends
audioPlayer.addEventListener('ended', () => {
    if (currentTrack) {
        currentTrack.classList.remove('playing');
        currentTrack = null;
        isPlaying = false;
    }
});
