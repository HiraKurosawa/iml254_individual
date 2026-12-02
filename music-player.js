
/* =========================================
   ANTIQUE STORYBOOK MUSIC PLAYER
   Entrance + Continuous Playback
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const audio = document.getElementById("libraryAudio");
    const playButton = document.getElementById("musicPlayButton");
    const progress = document.getElementById("musicProgress");
    const volume = document.getElementById("musicVolume");

    const currentTime = document.getElementById("musicCurrentTime");
    const duration = document.getElementById("musicDuration");

    const entrance = document.getElementById("libraryEntrance");
    const enterButton = document.getElementById("enterLibraryButton");

    const STORAGE_KEY = "libraryMusicState";
    const ENTERED_KEY = "libraryEntered";

    if (!audio || !playButton || !progress || !volume) {
        return;
    }

    // =========================================
    // LOAD SAVED SETTINGS
    // =========================================

    let savedState = null;

    try {
        savedState = JSON.parse(
            sessionStorage.getItem(STORAGE_KEY)
        );
    } catch (error) {
        savedState = null;
    }

    const startTime = savedState &&
        Number.isFinite(savedState.time)
        ? savedState.time
        : 0;

    const savedVolume = savedState &&
        Number.isFinite(savedState.volume)
        ? savedState.volume
        : 0.65;

    const alreadyEntered =
        sessionStorage.getItem(ENTERED_KEY) === "true";

    let shouldPlay = alreadyEntered &&
        (!savedState || savedState.playing !== false);

    // =========================================
    // ENTRANCE SCREEN
    // =========================================

    if (entrance) {

        if (alreadyEntered) {
            entrance.classList.add("hidden");
        } else {
            entrance.classList.remove("hidden");
        }

    }

    // =========================================
    // RESTORE VOLUME
    // =========================================

    audio.volume = Math.max(0, Math.min(1, savedVolume));
    volume.value = audio.volume;

    // =========================================
    // FORMAT TIME
    // =========================================

    function formatTime(seconds) {

        if (!Number.isFinite(seconds)) {
            return "0:00";
        }

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return minutes + ":" +
            String(remainingSeconds).padStart(2, "0");
    }

    // =========================================
    // SAVE MUSIC POSITION
    // =========================================

    function saveMusicState() {

        try {
            sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    time: audio.currentTime || 0,
                    volume: audio.volume,
                    playing: !audio.paused
                })
            );
        } catch (error) {
            console.warn("Unable to save music state.");
        }

    }

    // =========================================
    // UPDATE PLAY BUTTON
    // =========================================

    function updatePlayButton() {

        if (audio.paused) {

            playButton.textContent = "▶";
            playButton.setAttribute("aria-label", "Play music");

        } else {

            playButton.textContent = "Ⅱ";
            playButton.setAttribute("aria-label", "Pause music");

        }

    }

    // =========================================
    // PLAY MUSIC
    // =========================================

    function playMusic() {

        audio.play()
            .then(function () {

                updatePlayButton();
                saveMusicState();

            })
            .catch(function (error) {

                updatePlayButton();

                console.warn("Music playback failed:", error);

            });

    }

    // =========================================
    // ENTER LIBRARY BUTTON
    // =========================================

    if (enterButton) {

        enterButton.addEventListener("click", function () {

            // Remember that the visitor entered
            sessionStorage.setItem(ENTERED_KEY, "true");

            shouldPlay = true;

            // Hide entrance screen
            if (entrance) {
                entrance.classList.add("hidden");
            }

            // Start music directly from this user click
            playMusic();

        });

    }

    // =========================================
    // RESTORE MUSIC POSITION
    // =========================================

    audio.addEventListener("loadedmetadata", function () {

        if (
            startTime > 0 &&
            Number.isFinite(audio.duration) &&
            startTime < audio.duration
        ) {

            audio.currentTime = startTime;

        }

        duration.textContent = formatTime(audio.duration);

        progress.value = audio.duration > 0
            ? (audio.currentTime / audio.duration) * 1000
            : 0;

        currentTime.textContent =
            formatTime(audio.currentTime);

        // Resume music on pages after the first entrance
        if (shouldPlay) {
            playMusic();
        } else {
            updatePlayButton();
        }

    });

    // =========================================
    // PLAY / PAUSE BUTTON
    // =========================================

    playButton.addEventListener("click", function () {

        if (audio.paused) {

            playMusic();

        } else {

            audio.pause();
            updatePlayButton();
            saveMusicState();

        }

    });

    // =========================================
    // UPDATE PROGRESS
    // =========================================

    audio.addEventListener("timeupdate", function () {

        if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
            return;
        }

        progress.value =
            (audio.currentTime / audio.duration) * 1000;

        currentTime.textContent =
            formatTime(audio.currentTime);

        saveMusicState();

    });

    // =========================================
    // SEEK MUSIC
    // =========================================

    progress.addEventListener("input", function () {

        if (Number.isFinite(audio.duration) && audio.duration > 0) {

            audio.currentTime =
                (Number(progress.value) / 1000) * audio.duration;

            saveMusicState();

        }

    });

    // =========================================
    // VOLUME CONTROL
    // =========================================

    volume.addEventListener("input", function () {

        audio.volume = Number(volume.value);
        saveMusicState();

    });

    // =========================================
    // PLAY / PAUSE EVENTS
    // =========================================

    audio.addEventListener("play", updatePlayButton);

    audio.addEventListener("pause", function () {

        updatePlayButton();
        saveMusicState();

    });

    // =========================================
    // SAVE BEFORE NAVIGATION
    // =========================================

    window.addEventListener("pagehide", saveMusicState);

    document.addEventListener("visibilitychange", function () {

        if (document.visibilityState === "hidden") {
            saveMusicState();
        }

    });

    // =========================================
    // AUDIO ERROR
    // =========================================

    audio.addEventListener("error", function () {

        playButton.textContent = "▶";
        playButton.disabled = false;

        playButton.setAttribute(
            "aria-label",
            "Play music"
        );

        console.error("Audio loading error:", audio.error);

    });

    // =========================================
    // INITIAL BUTTON STATUS
    // =========================================

    updatePlayButton();

});
