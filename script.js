(() => {
    const terminal = document.querySelector(".terminal-body");
    const lines = document.querySelector("#terminal-lines");
    const video = document.querySelector("#rickroll-video");
    const restartButton = document.querySelector("#restart-terminal");
    const videoButton = document.querySelector("#play-rickroll");
    const contactForm = document.querySelector("#contact-form");
    const formNote = document.querySelector("#form-note");

    contactForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(contactForm);
        const subject = `[Portfolio] ${data.get("subject")}`;
        const body = [
            `Nom : ${data.get("firstName")} ${data.get("lastName")}`,
            `E-mail : ${data.get("email")}`,
            "",
            data.get("message")
        ].join("\n");
        window.location.href = `mailto:leo.lefebvre@ynov.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        if (formNote) formNote.textContent = "Le brouillon est prêt dans ton logiciel de messagerie. Il ne reste qu'à l'envoyer.";
    });

    if (!terminal || !lines) return;

    const originalLines = lines.innerHTML;
    const typingSpeed = 42;
    const linePause = 350;
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let runNumber = 0;

    async function typeCommand(paragraph, currentRun) {
        const prompt = paragraph.querySelector(".prompt");
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        const pieces = [];
        let node;

        while ((node = walker.nextNode())) {
            if (prompt && prompt.contains(node)) continue;

            const text = node.data.trim();
            if (!text) continue;

            const needsSpace = node.previousElementSibling !== null;

            pieces.push({
                node,
                text: `${needsSpace ? " " : ""}${text}`
            });

            node.data = "";
        }

        paragraph.classList.add("is-visible");
        await wait(250);

        for (const piece of pieces) {
            for (const character of piece.text) {
                if (currentRun !== runNumber) return;

                piece.node.appendData(character);
                await wait(typingSpeed);
            }
        }
    }

    async function playTerminal() {
        const currentRun = ++runNumber;

        if (video) {
            video.pause();
            video.currentTime = 0;
            video.classList.remove("is-visible");
        }

        lines.classList.remove("is-hidden");
        lines.innerHTML = originalLines;
        terminal.classList.add("is-typing");

        const paragraphs = Array.from(lines.querySelectorAll("p"));

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            paragraphs.forEach((paragraph) => {
                paragraph.classList.add("is-visible");
            });

            terminal.classList.remove("is-typing");
            return;
        }

        for (const paragraph of paragraphs) {
            if (currentRun !== runNumber) return;

            if (paragraph.classList.contains("command")) {
                await typeCommand(paragraph, currentRun);
            } else {
                paragraph.classList.add("is-visible");
            }

            await wait(linePause);
        }

        if (currentRun === runNumber) {
            terminal.classList.remove("is-typing");
        }
    }

    function playVideoInTerminal() {
        ++runNumber;
        terminal.classList.remove("is-typing");
        lines.classList.add("is-hidden");

        if (!video) return;

        video.classList.add("is-visible");
        video.currentTime = 0;

        video.play().catch(() => {
            // Les commandes du lecteur restent disponibles si la lecture est bloquée.
        });
    }

    restartButton?.addEventListener("click", playTerminal);
    videoButton?.addEventListener("click", playVideoInTerminal);

    playTerminal();
})();
