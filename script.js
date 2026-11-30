/* =====================================
   1. TERMINAL ELEMENTS AND COMMANDS
===================================== */

const terminal = document.querySelector(".terminal");
const terminalForm = document.querySelector(".terminal-form");
const commandInput = document.querySelector("#command-input");
const terminalOutput = document.querySelector("#terminal-output");

const commandSections = new Map([
    ["about", ".about-text"],
    ["projects", ".project-list"],
    ["ls projects", ".project-list"],
    ["skills", "#skills .skills-output"],
    ["stack", "#skills .skills-output"],
    ["education", ".education-text"],
    ["contact", "#contact .profile-links"],
    ["certification", ".certification-output"],
    ["certifications", ".certification-output"]
]);


    const helpItems = [
    ["about", "Learn about me"],
    ["projects", "View my work"],
    ["skills", "See my technical skills"],
    ["contact", "How to reach me"],
    ["education", "See my educational background"],
    ["certifications", "View my certifications"],
    ["clear", "Clear the terminal"]
];


const commandHistory = [];
let historyPosition = 0;
let unfinishedCommand = "";


/* =====================================
   2. COMMAND OUTPUT
===================================== */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let finishTyping = null;

function typeResponse(content) {
    if (reducedMotion.matches) return;

    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const parts = [];

    while (walker.nextNode()) {
        const node = walker.currentNode;

        if (node.textContent.trim()) {
            parts.push({ node, text: node.textContent });
        }
    }

    if (!parts.length) return;

    const projectRows = content.querySelectorAll(".project");

    for (const row of projectRows) {
        row.classList.add("waiting-to-type");
    }

    for (const part of parts) {
        part.node.textContent = "";
    }

    content.inert = true;
    terminalOutput.setAttribute("aria-busy", "true");

    let partIndex = 0;
    let letterIndex = 0;
    let timer;

    function finish() {
        clearTimeout(timer);

        for (const part of parts) {
            part.node.textContent = part.text;
        }

        for (const row of projectRows) {
            row.classList.remove("waiting-to-type");
        }

        content.inert = false;
        terminalOutput.removeAttribute("aria-busy");
        finishTyping = null;
    }

    function typeNextLetter() {
    const part = parts[partIndex];

    if (letterIndex === 0) {
        part.node.parentElement
            ?.closest(".project.waiting-to-type")
            ?.classList.remove("waiting-to-type");
    }

    letterIndex += 1;
    part.node.textContent = part.text.slice(0, letterIndex);

    if (letterIndex === part.text.length) {
        partIndex += 1;
        letterIndex = 0;
    }

    terminalForm.scrollIntoView({
        block: "nearest",
        behavior: "instant"
    });

    if (partIndex === parts.length) {
        finish();
    } else {
        timer = setTimeout(typeNextLetter, 8);
    }
}

    finishTyping = finish;
    typeNextLetter();
}

function showCommandOutput(typedCommand, command) {
    const entry = document.createElement("div");
    entry.className = "terminal-entry";

    const prompt = document.createElement("code");
    prompt.className = "command";
    prompt.textContent = `oluwatosin@portfolio:~$ ${typedCommand}`;

    const response = document.createElement("div");

    if (command === "help") {
        const heading = document.createElement("p");
        heading.className = "terminal-output-heading";
        heading.textContent = "Available commands:";

        const list = document.createElement("ul");
        list.className = "terminal-help-list";
        list.setAttribute("role", "list");

        for (const [name, description] of helpItems) {
            const item = document.createElement("li");

            const commandName = document.createElement("code");
            commandName.textContent = name;

            const separator = document.createElement("span");
            separator.textContent = "-";
            separator.setAttribute("aria-hidden", "true");

            const commandDescription = document.createElement("span");
            commandDescription.textContent = description;

            item.append(commandName, separator, commandDescription);
            list.append(item);
        }

        const hint = document.createElement("p");
        hint.className = "terminal-help-hint";
        hint.textContent = "Type any command to continue...";

        response.append(heading, list, hint);
    } else if (commandSections.has(command)) {
        const content = document.querySelector(commandSections.get(command));

        if (content) {
            response.append(content.cloneNode(true));
        } else {
            response.textContent = `Content for "${command}" is missing from index.html.`;
        }
    } else {
        response.textContent = "Unknown command. Type help to see available commands.";
    }

    entry.append(prompt, response);
    terminalOutput.append(entry);
    typeResponse(response);

    terminalForm.scrollIntoView({
        block: "nearest",
        behavior: "instant"
    });
}

/* =====================================
   3. RUN A COMMAND
===================================== */

function runCommand(value) {
    const typedCommand = value.trim();
    if (!typedCommand) return;

    if (finishTyping) finishTyping();

    const command = typedCommand.toLowerCase().replace(/\s+/g, " ");

    commandHistory.push(typedCommand);
    historyPosition = commandHistory.length;
    unfinishedCommand = "";
    commandInput.value = "";

    if (command === "clear") {
        terminalOutput.replaceChildren();
    } else {
        showCommandOutput(typedCommand, command);
    }
}

terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    runCommand(commandInput.value);
    commandInput.focus({ preventScroll: true });
});

const navCommands = new Map([
    ["#work", "projects"],
    ["#about", "about"],
    ["#contact", "contact"]
]);

document.querySelector(".nav-links").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    const command = link && navCommands.get(link.getAttribute("href"));

    if (!command || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;

    event.preventDefault();
    runCommand(command);

});

/* =====================================
   4. RECALL PREVIOUS COMMANDS
===================================== */

commandInput.addEventListener("keydown", (event) => {
    const goingBack = event.key === "ArrowUp";
    const goingForward = event.key === "ArrowDown";

    if ((!goingBack && !goingForward) || !commandHistory.length) {
        return;
    }

    event.preventDefault();

    if (goingBack && historyPosition === commandHistory.length) {
        unfinishedCommand = commandInput.value;
    }

    if (goingBack && historyPosition > 0) {
        historyPosition -= 1;
    }

    if (goingForward && historyPosition < commandHistory.length) {
        historyPosition += 1;
    }

    if (historyPosition === commandHistory.length) {
        commandInput.value = unfinishedCommand;
    } else {
        commandInput.value = commandHistory[historyPosition];
    }
});

terminal.hidden = false;

/* =====================================
   5. START THE TERMINAL
===================================== */

for (const section of document.querySelectorAll("#work, #about, #contact")) {
    section.hidden = true;
}

terminal.hidden = false;

/* =====================================
   6. FOOTER CLOCK
===================================== */

const portfolioClock = document.querySelector("#portfolio-clock");

function updatePortfolioClock() {
    const now = new Date();

    portfolioClock.dateTime = now.toISOString();
    portfolioClock.textContent = now.toLocaleString("en-NG");
}

updatePortfolioClock();
setInterval(updatePortfolioClock, 1000);