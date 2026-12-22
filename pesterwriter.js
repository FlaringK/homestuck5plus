let currentPWlog = ""
let isWriterActive = false
let linesCount = 0
let linesShown = 0
let speed = 50

const populateWriter = () => {
	const writerContent = document.getElementById("writerContent")

	let outputLines = currentPWlog.split("\n")
	let workingLines = []
	outputLines.forEach(line => {
		if (line.trim() !== "") {
			workingLines.push(`<div>${line}</div>`)
			linesCount += 1
		}
	})
	
	writerContent.innerHTML = workingLines.join(" ")
}

const startWriter = () => {
	isWriterActive = true

	// Have defautls set font
	document.querySelectorAll("#writerHelp input").forEach(element => {
		if (element.onkeyup) element.onkeyup()
		if (element.onchange) element.onchange()
	})

	// Write log to content
	populateWriter()
	linesShown = linesCount
	setSpeed(4)
}

const closeWriter = () => {
	isWriterActive = false
}

const setWContentStyle = (rule, value, id) => {
	document.getElementById(id ? id : "writerContent").style.setProperty(rule, value)
	console.log("vriska")
}

// Writer Functions
document.addEventListener("keydown", (event) => {
	if (!isWriterActive) { return }
    switch (event.key) {
        case "ArrowUp":
			linesShown = linesCount
			setShownLines()
            break;

        case "ArrowDown":
			linesShown = 0
            setShownLines()
            break;

        case "ArrowLeft":
			linesShown = Math.max(0, linesShown - 1)
            setShownLines()
            break;

        case "ArrowRight":
			linesShown = Math.min(linesCount, linesShown + 1)
            setShownLines(true)
            break;

        case "Escape":
            let helpOptions = document.getElementById("writerHelp")
			helpOptions.className = helpOptions.className == "writerHide" ? "writerShow" : "writerHide"
            break;

		default:
            if (/^[0-9]$/.test(event.key)) {
                setSpeed(Number(event.key))
            }
            break;
    }
});

const setShownLines = (aniamteLine) => {
	populateWriter() // Remake everything
	let lines = document.querySelectorAll("#writerContent > div")
	lines.forEach((line, i) => {
		if (i == linesShown - 1 && speed > 0 && aniamteLine) typeText(line)
		if (i < linesShown) line.style.display = "block"
		else line.style.display = "none"
	})
}

const setSpeed = numberPressed => {
	speed = numberPressed * 10
	document.getElementById("speedShow").innerText = speed + "ms"
}

// Typing functions
let stopFunction

const typeText = (el) => {

	// Stop previous typing
	if (stopFunction) {stopFunction.stop()}

	// Get all text
	const treeWalker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)

	// Collect text elements
	let textNodes = []
	let nextNode
	while (nextNode = treeWalker.nextNode()) {
		textNodes.push({
			"node": nextNode,
			"text": nextNode.textContent
		})
	}

	// Create shown and hidden spans
	textNodes.forEach(({ node, text }) => {
		const shown = document.createElement("span")
		const hidden = document.createElement("span")

		shown.textContent = ""
		hidden.textContent = text
		hidden.style.color = "transparent"

		const wrapper = document.createDocumentFragment()
		wrapper.appendChild(shown)
		wrapper.appendChild(hidden)

		node.parentNode.replaceChild(wrapper, node)

		// Put refs back into text Nodes
		const nodeInfo = textNodes.find(item => item.node === node)
		nodeInfo.shown = shown
		nodeInfo.hidden = hidden
	})

	// Type in text
	const controller = new AbortController()
	const signal = controller.signal

	const typeWait = (ms) => {
		return new Promise(resolve => {
			const timer = setTimeout(resolve, ms)

			signal.addEventListener("abort", () => {
				clearTimeout(timer)
				resolve()
			}, { once: true })
		})
	}

	const stop = () => {
		controller.abort()

		// Show all text immediately
		textNodes.forEach(({ shown, hidden, text }) => {
			shown.textContent = text
			hidden.textContent = ""
		})
	}

	const typeAnimate = async () => {
		for (const item of textNodes) {
			let shownText = ""
			let hiddenText = item.text

			for (const char of item.text) {
				if (signal.aborted) return

				shownText += hiddenText[0]
				hiddenText = hiddenText.substring(1)

				item.shown.textContent = shownText
				item.hidden.textContent = hiddenText

				await typeWait(speed)

				if (signal.aborted) return
				if (speed == 0) stop()
			}
		}
	}

	typeAnimate()

	stopFunction = {
		stop
	}
}

// Overlay
let isDefaultOverlay = true
const updateOverlay = (event) => {
	if (!event) return
	const overlayImage = document.getElementById("writerOverlay")

	const file = event.target.files[0];
	if (file && file.type.startsWith('image/')) {
        overlayImage.src = URL.createObjectURL(file);
    }
}