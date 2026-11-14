const birthdayConfig = {
	music: "assets/audio/bday-audio.mp3",
	video: "assets/video/bday-video.mp4",
	photos: [
		["IMG-20261114-WA0018.jpg", "A little moment worth keeping"],
		["IMG-20261114-WA0019.jpg", "That smile, every single time"],
		["IMG-20261114-WA0020.jpg", "One for the memory book"],
		["IMG-20261114-WA0021.jpg", "A favorite kind of day"],
		["IMG-20261114-WA0022.jpg", "Proof that the little things are big things"],
		["IMG-20261114-WA0023.jpg", "The main character, always"],
		["IMG-20261114-WA0024.jpg", "A day made brighter by you"],
		["IMG-20261114-WA0025.jpg", "A tiny snapshot of happy"],
		["IMG-20261114-WA0026.jpg", "Keep this one close"],
		["IMG-20261114-WA0027.jpg", "One of those lovely little moments"],
		["IMG-20261114-WA0028.jpg", "The kind of memory that stays"],
		["IMG-20261114-WA0029.jpg", "All the good things in one frame"],
		["IMG-20261114-WA0030.jpg", "More reasons to celebrate you"],
		["IMG-20261114-WA0031.jpg", "A favorite, for obvious reasons"],
		["IMG-20261114-WA0032.jpg", "A little sunshine, just because"],
		["IMG-20261114-WA0033.jpg", "Another moment for the keeps"],
		["IMG-20261114-WA0034.jpg", "Happy looks good on you"],
		["IMG-20261114-WA0035.jpg", "One more reason to smile"],
		["IMG-20261114-WA0036.jpg", "A memory with your name on it"],
		["IMG-20261114-WA0037.jpg", "The best days have you in them"],
		["IMG-20261114-WA0038.jpg", "A little joy, saved forever"],
		["IMG-20261114-WA0039.jpg", "A moment as lovely as you"],
		["IMG-20261114-WA0040.jpg", "Here's to a million more"],
	],
};

const photoGrid = document.querySelector("#photo-grid");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const audio = document.querySelector("#birthday-audio");
const musicToggle = document.querySelector("#music-toggle");
const musicLabel = document.querySelector("#music-label");
const audioStatus = document.querySelector("#audio-status");
const videoDialog = document.querySelector("#video-dialog");
const video = document.querySelector("#surprise-video");
const videoStatus = document.querySelector("#video-status");
const downloadVideo = document.querySelector("#download-video");
let activePhotoIndex = 0;
let countdownTimers = [];
let resumeMusicAfterVideo = false;

function renderGallery() {
	birthdayConfig.photos.forEach(([filename, caption], index) => {
		const figure = document.createElement("figure");
		figure.className = "photo-card";
		figure.dataset.reveal = "";

		const button = document.createElement("button");
		button.className = "photo-button";
		button.type = "button";
		button.setAttribute("aria-label", `Open photo ${index + 1}: ${caption}`);
		button.dataset.photoIndex = String(index);

		const image = document.createElement("img");
		image.src = `assets/images/${filename}`;
		image.alt = `Birthday memory ${index + 1}`;
		image.loading = "lazy";
		image.decoding = "async";
		image.addEventListener("error", () => {
			image.alt = `${caption} (photo file not found)`;
			image.classList.add("image-missing");
			button.disabled = true;
		}, { once: true });

		const figcaption = document.createElement("figcaption");
		figcaption.textContent = caption;
		button.append(image);
		figure.append(button, figcaption);
		photoGrid.append(figure);
	});
}

function updateLightbox(index) {
	activePhotoIndex = (index + birthdayConfig.photos.length) % birthdayConfig.photos.length;
	const [filename, caption] = birthdayConfig.photos[activePhotoIndex];
	lightboxImage.src = `assets/images/${filename}`;
	lightboxImage.alt = `Birthday memory ${activePhotoIndex + 1}`;
	lightboxCaption.textContent = `${caption}  ·  ${activePhotoIndex + 1} of ${birthdayConfig.photos.length}`;
}

function openLightbox(index) {
	updateLightbox(index);
	lightbox.showModal();
}

function setMusicState(isPlaying) {
	musicToggle.setAttribute("aria-pressed", String(isPlaying));
	musicToggle.setAttribute("aria-label", isPlaying ? "Pause birthday music" : "Play birthday music");
	musicLabel.textContent = isPlaying ? "Pause music" : "Play music";
	audioStatus.textContent = isPlaying ? "A little soundtrack for your day." : "A song is waiting whenever you are.";
}

async function toggleMusic() {
	if (!audio.src) audio.src = birthdayConfig.music;
	if (!audio.paused) {
		audio.pause();
		setMusicState(false);
		return;
	}

	try {
		await audio.play();
		setMusicState(true);
	} catch {
		setMusicState(false);
		audioStatus.textContent = "Add your song at assets/audio/birthday-song.mp3, then tap to play.";
	}
}

function tryAutoplayOnce() {
	audio.src = birthdayConfig.music;
	audio.play().then(() => setMusicState(true)).catch(() => {
		setMusicState(false);
		audioStatus.textContent = "Tap Play music for a little birthday soundtrack.";
	});
}

function fireConfetti() {
	const layer = document.querySelector("#confetti-layer");
	const colors = ["#c93855", "#f4d978", "#91a48a", "#f5c5a9", "#fff8f4"];
	const count = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 44;

	for (let index = 0; index < count; index += 1) {
		const piece = document.createElement("span");
		piece.className = "confetti-piece";
		piece.style.left = `${Math.random() * 100}%`;
		piece.style.backgroundColor = colors[index % colors.length];
		piece.style.setProperty("--drift", `${Math.random() * 150 - 75}px`);
		piece.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
		piece.style.animationDelay = `${Math.random() * 0.35}s`;
		layer.append(piece);
		window.setTimeout(() => piece.remove(), 2200);
	}
}

function openVideo() {
	videoStatus.textContent = "Your surprise is ready.";
	resumeMusicAfterVideo = !audio.paused;
	if (resumeMusicAfterVideo) {
		audio.pause();
		setMusicState(false);
	}
	if (!video.src) video.src = birthdayConfig.video;
	video.muted = false;
	video.volume = 1;
	videoDialog.showModal();
	video.play().then(() => {
		videoStatus.textContent = "Enjoy your surprise.";
	}).catch(() => {
		videoStatus.textContent = "Add your video at assets/video/special-surprise.mp4 to make this surprise yours.";
	});
}

function closeVideo() {
	video.pause();
	videoDialog.close();
	if (resumeMusicAfterVideo) {
		resumeMusicAfterVideo = false;
		audio.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
	}
}

function makeWish() {
	const output = document.querySelector("#wish-countdown");
	const button = document.querySelector("#make-wish");
	countdownTimers.forEach(window.clearTimeout);
	countdownTimers = [];
	button.disabled = true;

	["3", "2", "1", "Make a wish!"].forEach((message, index) => {
		const timer = window.setTimeout(() => {
			output.textContent = message;
			if (index === 3) {
				fireConfetti();
				button.disabled = false;
			}
		}, index * 650);
		countdownTimers.push(timer);
	});
}

function setupReveal() {
	const revealItems = document.querySelectorAll("[data-reveal]");
	if (!("IntersectionObserver" in window)) {
		revealItems.forEach((item) => item.classList.add("is-visible"));
		return;
	}

	const observer = new IntersectionObserver((entries, currentObserver) => {
		entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("is-visible");
				currentObserver.unobserve(entry.target);
			}
		});
	}, { threshold: 0.12 });

	revealItems.forEach((item) => observer.observe(item));
}

downloadVideo.href = birthdayConfig.video;
renderGallery();
setupReveal();
tryAutoplayOnce();

photoGrid.addEventListener("click", (event) => {
	const button = event.target.closest(".photo-button");
	if (button && !button.disabled) openLightbox(Number(button.dataset.photoIndex));
});

document.querySelector("[data-close-lightbox]").addEventListener("click", () => lightbox.close());
document.querySelector(".lightbox-previous").addEventListener("click", () => updateLightbox(activePhotoIndex - 1));
document.querySelector(".lightbox-next").addEventListener("click", () => updateLightbox(activePhotoIndex + 1));
lightbox.addEventListener("click", (event) => {
	if (event.target === lightbox) lightbox.close();
});
document.addEventListener("keydown", (event) => {
	if (event.key === "Escape") {
		if (lightbox.open) lightbox.close();
		if (videoDialog.open) closeVideo();
		return;
	}
	if (!lightbox.open) return;
	if (event.key === "ArrowLeft") updateLightbox(activePhotoIndex - 1);
	if (event.key === "ArrowRight") updateLightbox(activePhotoIndex + 1);
});

musicToggle.addEventListener("click", toggleMusic);
audio.addEventListener("play", () => setMusicState(true));
audio.addEventListener("pause", () => setMusicState(false));
audio.addEventListener("error", () => {
	if (audioStatus.textContent !== "Tap Play music for a little birthday soundtrack.") {
		audioStatus.textContent = "Add your song at assets/audio/birthday-song.mp3, then tap to play.";
	}
});

document.querySelector("#open-video").addEventListener("click", openVideo);
document.querySelector("#close-video").addEventListener("click", closeVideo);
videoDialog.addEventListener("click", (event) => {
	if (event.target === videoDialog) closeVideo();
});
video.addEventListener("error", () => {
	videoStatus.textContent = "Add your video at assets/video/special-surprise.mp4 to make this surprise yours.";
});

document.querySelector("#make-wish").addEventListener("click", makeWish);
