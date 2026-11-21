
/* ==========================================
   SNAP TUNE - MUSIC PLAYER
   SEARCH + FAVOURITES + AUDIO CONTROLS
========================================== */


// 1. GET HTML ELEMENTS

const audio = document.getElementById("audio");

const cover = document.getElementById("cover");

const title = document.getElementById("song-title");

const artist = document.getElementById("artist");

const playBtn = document.getElementById("play");

const prevBtn = document.getElementById("prev");

const nextBtn = document.getElementById("next");

const progress = document.getElementById("progress");

const currentTime = document.getElementById("current-time");

const duration = document.getElementById("duration");

const volume = document.getElementById("volume");

const playlist = document.getElementById("playlist");

const autoplayBtn = document.getElementById("autoplay");

const songCount = document.getElementById("song-count");

const searchInput = document.getElementById("search-input");

const clearSearch = document.getElementById("clear-search");

const emptyMessage = document.getElementById("empty-message");

const filterButtons = document.querySelectorAll(".filter-btn");


// 2. SONG DETAILS

const songs = [

    {
        id: 1,
        title: "Ala Bolelo",
        artist: "Anirudh",
        src: "songs/song1.mp3",
        cover: "images/cover1.jpeg"
    },

    {
        id: 2,
        title: "Netru Ponaai",
        artist: "Shankar",
        src: "songs/song2.mp3",
        cover: "images/cover2.jpeg"
    },

    {
        id: 3,
        title: "One Sun One Moon",
        artist: "Anirudh",
        src: "songs/song3.mp3",
        cover: "images/cover3.jpeg"
    }

];


// 3. PLAYER VARIABLES

let songIndex = 0;

let autoplay = true;

let currentFilter = "all";

let searchTerm = "";


// 4. LOAD FAVOURITES FROM LOCAL STORAGE

function getSavedFavorites() {

    try {

        const saved = JSON.parse(
            localStorage.getItem("snaptune-favorites")
        );

        if (!Array.isArray(saved)) {
            return [];
        }

        return saved.filter(id =>
            songs.some(song => song.id === id)
        );

    } catch (error) {

        console.error("Could not load favourites:", error);

        return [];

    }

}


let favorites = getSavedFavorites();


// 5. SAVE FAVOURITES

function saveFavorites() {

    localStorage.setItem(
        "snaptune-favorites",
        JSON.stringify(favorites)
    );

}


// 6. FORMAT SONG TIME

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);

    const secs = Math.floor(seconds % 60);

    return `${minutes}:${String(secs).padStart(2, "0")}`;

}


// 7. LOAD SONG

function loadSong(index) {

    const song = songs[index];

    title.textContent = song.title;

    artist.textContent = song.artist;

    cover.src = song.cover;

    cover.alt = song.title + " album cover";

    audio.src = song.src;

    audio.load();

    progress.value = 0;

    currentTime.textContent = "0:00";

    duration.textContent = "0:00";

    renderPlaylist();

}


// 8. PLAY SONG

async function playSong() {

    try {

        await audio.play();

    } catch (error) {

        console.error("Playback error:", error);

        if (error.name !== "AbortError") {

            alert(
                "Unable to play this song. Please check your audio file."
            );

        }

    }

}


// 9. PAUSE SONG

function pauseSong() {

    audio.pause();

}


// 10. PLAY / PAUSE BUTTON

playBtn.addEventListener("click", () => {

    if (audio.paused) {

        playSong();

    } else {

        pauseSong();

    }

});


// 11. PREVIOUS SONG

function previousSong() {

    songIndex =
        (songIndex - 1 + songs.length) % songs.length;

    loadSong(songIndex);

    playSong();

}


// 12. NEXT SONG

function nextSong() {

    songIndex =
        (songIndex + 1) % songs.length;

    loadSong(songIndex);

    playSong();

}


prevBtn.addEventListener("click", previousSong);

nextBtn.addEventListener("click", nextSong);


// 13. UPDATE PLAY BUTTON

audio.addEventListener("play", () => {

    playBtn.textContent = "⏸";

    playBtn.setAttribute("aria-label", "Pause");

    renderPlaylist();

});


audio.addEventListener("pause", () => {

    playBtn.textContent = "▶";

    playBtn.setAttribute("aria-label", "Play");

    renderPlaylist();

});


// 14. SONG DURATION

audio.addEventListener("loadedmetadata", () => {

    duration.textContent =
        formatTime(audio.duration);

});


// 15. UPDATE PROGRESS BAR

audio.addEventListener("timeupdate", () => {

    if (
        audio.duration &&
        Number.isFinite(audio.duration)
    ) {

        progress.value =
            (audio.currentTime / audio.duration) * 100;

        currentTime.textContent =
            formatTime(audio.currentTime);

    }

});


// 16. SEEK SONG

progress.addEventListener("input", () => {

    if (
        audio.duration &&
        Number.isFinite(audio.duration)
    ) {

        audio.currentTime =
            (progress.value / 100) * audio.duration;

    }

});


// 17. VOLUME CONTROL

volume.addEventListener("input", () => {

    audio.volume = Number(volume.value);

});


// 18. AUTOPLAY

audio.addEventListener("ended", () => {

    if (autoplay) {

        nextSong();

    } else {

        progress.value = 0;

        currentTime.textContent = "0:00";

    }

});


// 19. AUTOPLAY ON / OFF

autoplayBtn.addEventListener("click", () => {

    autoplay = !autoplay;

    autoplayBtn.textContent =
        autoplay ? "↻ Autoplay: ON" : "↻ Autoplay: OFF";

    autoplayBtn.classList.toggle("active", autoplay);

});


// 20. TOGGLE FAVOURITE

function toggleFavorite(id) {

    if (favorites.includes(id)) {

        favorites = favorites.filter(
            favoriteId => favoriteId !== id
        );

    } else {

        favorites.push(id);

    }

    saveFavorites();

    renderPlaylist();

}


// 21. SEARCH SONGS

searchInput.addEventListener("input", () => {

    searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    clearSearch.hidden = searchTerm.length === 0;

    renderPlaylist();

});


// CLEAR SEARCH

clearSearch.addEventListener("click", () => {

    searchInput.value = "";

    searchTerm = "";

    clearSearch.hidden = true;

    renderPlaylist();

    searchInput.focus();

});


// 22. FILTER ALL SONGS / FAVOURITES

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {

            btn.classList.toggle(
                "active",
                btn === button
            );

        });

        renderPlaylist();

    });

});


// 23. GET FILTERED SONGS

function getFilteredSongs() {

    return songs.filter(song => {

        const matchesSearch =
            song.title.toLowerCase().includes(searchTerm) ||
            song.artist.toLowerCase().includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" ||
            favorites.includes(song.id);

        return matchesSearch && matchesFilter;

    });

}


// 24. DISPLAY PLAYLIST

function renderPlaylist() {

    playlist.innerHTML = "";

    const filteredSongs = getFilteredSongs();

    songCount.textContent =
        `${filteredSongs.length} ${
            filteredSongs.length === 1 ? "Song" : "Songs"
        }`;

    emptyMessage.hidden = filteredSongs.length !== 0;

    filteredSongs.forEach(song => {

        const index = songs.findIndex(
            item => item.id === song.id
        );

        const li = document.createElement("li");

        // Song number

        const number = document.createElement("span");

        number.className = "song-number";

        number.textContent =
            String(index + 1).padStart(2, "0");


        // Song title and artist

        const name = document.createElement("span");

        name.className = "song-name";

        name.textContent =
            `${song.title} - ${song.artist}`;

        name.setAttribute("role", "button");

        name.setAttribute("tabindex", "0");

        name.setAttribute(
            "aria-label",
            `Play ${song.title} by ${song.artist}`
        );


        // Highlight current song

        if (index === songIndex) {

            li.classList.add("active");

            name.setAttribute("aria-current", "true");

        }


        // Click to play song

        function selectSong() {

            songIndex = index;

            loadSong(songIndex);

            playSong();

        }

        name.addEventListener("click", selectSong);

        name.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                selectSong();

            }

        });


        // Favourite button

        const favoriteBtn =
            document.createElement("button");

        favoriteBtn.className = "favorite-btn";

        const isFavorite =
            favorites.includes(song.id);

        favoriteBtn.textContent =
            isFavorite ? "♥" : "♡";

        favoriteBtn.classList.toggle(
            "liked",
            isFavorite
        );

        favoriteBtn.setAttribute(
            "aria-label",
            isFavorite
                ? `Remove ${song.title} from favourites`
                : `Add ${song.title} to favourites`
        );

        favoriteBtn.setAttribute(
            "aria-pressed",
            String(isFavorite)
        );

        favoriteBtn.addEventListener("click", () => {

            toggleFavorite(song.id);

        });


        // Playing indicator

        li.appendChild(number);

        li.appendChild(name);


        if (index === songIndex && !audio.paused) {

            const indicator =
                document.createElement("span");

            indicator.className = "playing-indicator";

            indicator.textContent = "♫";

            li.appendChild(indicator);

        }

        li.appendChild(favoriteBtn);

        playlist.appendChild(li);

    });

}


// 25. HANDLE AUDIO ERRORS

audio.addEventListener("error", () => {

    console.error(
        "Unable to load audio file:",
        audio.src
    );

});


// 26. INITIALIZE PLAYER

audio.volume = Number(volume.value);

loadSong(songIndex);

renderPlaylist();
