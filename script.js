const playButton = document.getElementById("play");
const pauseButton = document.getElementById("pause");
const nextButton = document.getElementById("next");
const prevButton = document.getElementById("previous");
const songTitle = document.getElementById("player-song-title");
const songArtist = document.getElementById("player-album-artist");
const progressBar = document.getElementById("progress-bar");
const currentTimeEl = document.getElementById("current-time");
const totalDurationEl = document.getElementById("total-duration");
const playlistSongs = document.getElementById("playlist-songs");

// Start with empty userData state
let userData = {
    songs: [],
    currentSong: null,
    currentSongTime: 0,
};

// Fallback song list using global Cloudinary cloud URLs
const fallbackSongs = [
  { id: 1, title: "Maand", artist: "Hasan Raheem", duration: "4:20", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176218/maand_dsczuo.mp3" },
  { id: 2, title: "Sun Saawariya", artist: "Yaani Karnawat", duration: "2:39", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176298/sunsaawaariya_zth8xe.mp3" },
  { id: 3, title: "Bairan", artist: "Sumit, Anuj", duration: "2:30", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176162/bairan_xohymf.mp3" },
  { id: 4, title: "Arz Kiya Hai", artist: "Anuv Jain", duration: "4:54", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176103/arzkiyahai_onngog.mp3" },
  { id: 5, title: "Jahaan", artist: "Jai Dhir", duration: "3:26", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176189/Jahaan_zndbja.mp3" },
  { id: 6, title: "Ve Haaniyaan", artist: "Danny, Avvy Sra, Sagar", duration: "4:00", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176326/vehaniya_rlrhup.mp3" },
  { id: 7, title: "Manchala", artist: "Shafqat Amanat Ali, Nupur Pant", duration: "3:47", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176245/manchala_n6xcms.mp3" },
  { id: 8, title: "Saal", artist: "Ishpreet Singh, Khushraj Hussain", duration: "3:08", src: "https://res.cloudinary.com/pvzkywce/video/upload/v1786176274/saal_zpowzz.mp3" }
];

const audio = new Audio();

// Function to fetch songs from MySQL backend with Fallback handling
async function fetchSongsFromBackend() {
    try {
        const response = await fetch("http://localhost/music_player_backend/fetch_songs.php");
        
        if (!response.ok) {
            throw new Error(`HTTP status ${response.status}`);
        }
        
        const songsFromDatabase = await response.json();
        
        if (Array.isArray(songsFromDatabase) && songsFromDatabase.length > 0) {
            userData.songs = songsFromDatabase;
            console.log("Songs fetched from database:", userData.songs);
        } else {
            throw new Error("Database returned an empty song list.");
        }
    } catch (error) {
        console.warn("Backend unavailable. Switching to fallback songs:", error);
        userData.songs = fallbackSongs;
    }
    renderPlaylist(userData.songs);
}

function getCurrentSongIndex() {
    if (!userData.currentSong || !userData.songs.length) return -1;
    return userData.songs.findIndex((song) => Number(song.id) === Number(userData.currentSong.id));
}

function playSong(songId) {
    const song = userData.songs.find((song) => Number(song.id) === Number(songId));
    if (!song) {
        console.warn("Song not found for ID:", songId);
        return;
    }

    playButton.classList.add("playing");

    if (userData.currentSong === null || Number(userData.currentSong.id) !== Number(song.id)) {
        audio.src = song.src;
        audio.title = song.title;
        audio.currentTime = 0;
    } else {
        audio.currentTime = userData.currentSongTime;
    }

    userData.currentSong = song;
    songTitle.innerHTML = song.title;
    songArtist.innerHTML = song.artist;
    highlightCurrentSong();
    
    audio.play().catch((err) => {
        console.error("Audio playback error:", err);
    });
}

function pauseSong() {
    playButton.classList.remove("playing");
    userData.currentSongTime = audio.currentTime;
    audio.pause();
}

function getNextSong() {
    if (!userData.songs.length) return;
    if (userData.currentSong === null) {
        playSong(userData.songs[0].id);
    } else {
        const currentSongIndex = getCurrentSongIndex();
        if (currentSongIndex >= 0 && currentSongIndex < userData.songs.length - 1) {
            playSong(userData.songs[currentSongIndex + 1].id);
        } else {
            playSong(userData.songs[0].id);
        }
    }
}

function playPrevSong() {
    if (!userData.songs.length) return;
    if (userData.currentSong === null) {
        playSong(userData.songs[0].id);
    } else {
        if (audio.currentTime > 5) {
            userData.currentSongTime = 0;
            playSong(userData.currentSong.id);
        } else {
            const currentSongIndex = getCurrentSongIndex();
            if (currentSongIndex > 0) {
                playSong(userData.songs[currentSongIndex - 1].id);
            } else {
                playSong(userData.songs[userData.songs.length - 1].id);
            }
        }
    }
}

function highlightCurrentSong() {
    const prevCurrentSong = document.querySelectorAll(".highlight-current-song");
    prevCurrentSong.forEach((el) => el.classList.remove("highlight-current-song"));

    const currentSongIndex = getCurrentSongIndex();
    if (currentSongIndex >= 0) {
        const currentSongElement = document.getElementById("song-" + currentSongIndex);
        if (currentSongElement) {
            currentSongElement.classList.add("highlight-current-song");
        }
    }
}

playButton.addEventListener("click", () => {
    if (!userData.songs.length) return;
    if (userData.currentSong === null) {
        playSong(userData.songs[0].id);
    } else {
        playSong(userData.currentSong.id);
    }
});

pauseButton.addEventListener("click", pauseSong);
nextButton.addEventListener("click", getNextSong);
prevButton.addEventListener("click", playPrevSong);
audio.addEventListener("ended", getNextSong);

function formatTime(seconds) {
    if (isNaN(seconds) || seconds === 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

audio.addEventListener("timeupdate", () => {
    if (audio.duration) {
        const progressPercent = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progressPercent;
        currentTimeEl.innerText = formatTime(audio.currentTime);
        totalDurationEl.innerText = formatTime(audio.duration);
    }
});

progressBar.addEventListener("input", () => {
    if (audio.duration) {
        const seekTime = (progressBar.value / 100) * audio.duration;
        audio.currentTime = seekTime;
    }
});

function renderPlaylist(songs) {
    playlistSongs.innerHTML = "";
    
    songs.forEach((song, index) => {
        playlistSongs.innerHTML += `
            <li id="song-${index}" class="playlist-songs">
                <button class="playlist-song-info">
                    <span class="playlist-song-title">${song.title}</span>
                    <span class="playlist-song-artist">${song.artist}</span>
                    <span class="playlist-song-duration">${song.duration}</span>
                </button>
            </li>
        `;
    });
    
    const songElements = document.querySelectorAll(".playlist-songs");
    songElements.forEach((songElement, index) => {
        const button = songElement.querySelector("button");
        if (button) {
            button.addEventListener("click", () => {
                if (userData.songs[index]) {
                    playSong(userData.songs[index].id);
                }
            });
        }
    });
}

// Initialize song fetching on page load
fetchSongsFromBackend();
