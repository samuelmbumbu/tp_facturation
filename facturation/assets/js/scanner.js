document.addEventListener("DOMContentLoaded", function () {
    const startButtons = document.querySelectorAll("[data-start-scanner]");
    const stopButtons = document.querySelectorAll("[data-stop-scanner]");

    let codeReader = null;
    let activeVideo = null;
    let activeStream = null;

    function stopScanner() {
        if (codeReader) {
            try {
                codeReader.reset();
            } catch (e) {
                console.error("Erreur arrêt ZXing :", e);
            }
        }

        if (activeStream) {
            activeStream.getTracks().forEach(track => track.stop());
            activeStream = null;
        }

        if (activeVideo) {
            activeVideo.srcObject = null;
        }
    }

    startButtons.forEach(button => {
        button.addEventListener("click", async function () {
            const targetInputId = this.dataset.targetInput;
            const videoId = this.dataset.videoId;
            const resultId = this.dataset.resultId;

            const input = document.getElementById(targetInputId);
            const video = document.getElementById(videoId);
            const resultBox = document.getElementById(resultId);

            if (!input || !video || !resultBox) {
                console.error("Éléments scanner manquants.");
                return;
            }

            stopScanner();
            activeVideo = video;

            try {
                resultBox.textContent = "Demande d’accès à la caméra...";

                // 1. OUVRIR la caméra directement au clic (important pour Safari)
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                    audio: false
                });

                activeStream = stream;
                video.srcObject = stream;

                await video.play();

                resultBox.textContent = "Caméra activée. Recherche du code-barres...";

                // 2. Lancer ZXing sur la vidéo déjà ouverte
                codeReader = new ZXing.BrowserMultiFormatReader();

                codeReader.decodeFromVideoElement(video, (result, err) => {
                    if (result) {
                        input.value = result.text;
                        resultBox.textContent = "Code détecté : " + result.text;

                        stopScanner();

                        const form = input.closest("form");
                        if (form) {
                            form.submit();
                        }
                    }

                    if (err && !(err instanceof ZXing.NotFoundException)) {
                        console.error("Erreur lecture code-barres :", err);
                    }
                });

            } catch (error) {
                console.error("Erreur caméra/scanner :", error);
                resultBox.textContent = "Impossible d’accéder à la caméra : " + error.message;
            }
        });
    });

    stopButtons.forEach(button => {
        button.addEventListener("click", function () {
            stopScanner();

            const resultId = this.dataset.resultId;
            const resultBox = document.getElementById(resultId);

            if (resultBox) {
                resultBox.textContent = "Scanner arrêté.";
            }
        });
    });

    window.addEventListener("beforeunload", function () {
        stopScanner();
    });
});
