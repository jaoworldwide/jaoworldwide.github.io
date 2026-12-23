const BIRTHDAY = {
	year: 2012,
	MONTH: 1,
	day: 19
};
const TODAY = new Date();
const MONTH = TODAY.getMonth() + 1;
let age = TODAY.getFullYear() - BIRTHDAY.year;

if (MONTH < BIRTHDAY.MONTH || (MONTH === BIRTHDAY.MONTH && TODAY.getDate() < BIRTHDAY.day)) {
	age--;
}

document.getElementById("age").textContent = age;

async function ReadLines(path) {
	const response = await fetch(path,{
		cache: "no-cache"
	});
	
	if (!response.ok){
		return [];
	}
	
	const text = await response.text();
	return text.split("\n").map(line => line.trim()).filter(line => line);
}

ReadLines("motd.txt").then(lines => {
	if (!lines.length) {
		return;
	}

	document.getElementById("motd").textContent = lines[Math.floor(Math.random() * lines.length)];
});

const MUSIC_API = "https://api.github.com/repos/jaoworldwide/jaoworldwide.github.io/contents/music";
const AUDIO = document.getElementById("audio");
const TRACK = document.getElementById("track");
const PLAY_BUTTON = document.getElementById("play");
let tracks = [];
let current = "";

async function ListTracks(){
	const local = location.hostname === "localhost";
	const response = await fetch(local ? "music/" : MUSIC_API, { cache: "no-cache" });
	if (!response.ok) {
		return [];
	}

	let names;
	if(local){
		const page = new DOMParser().parseFromString(await response.text(), "text/html");
		names = [...page.querySelectorAll("a")].map(a => decodeURIComponent(a.getAttribute("href")));
	}
	else{
		names = (await response.json()).map(file => file.name);
	}

	return names.filter(name => name.toLowerCase().endsWith(".mp3"));
}

function ShowTrackName(name, path) {
	TRACK.textContent = name.replace(/\.mp3$/i, "");

	if (!window.jsmediatags) {
		return;
	}

	window.jsmediatags.read(new URL(path, location.href).href, {
		onSuccess: result => {
			const { artist, title } = result.tags;
			if (name === current && title) {
				TRACK.textContent = artist ? artist + " - " + title : title;
			}
		},
		onError: error => console.log("could not read tags:", error.info)
	});
}

function PickTrack() {
	const OTHERS = tracks.filter(name => name !== current);
	const POOL = OTHERS.length ? OTHERS : tracks;
	current = POOL[Math.floor(Math.random() * POOL.length)];

	const path = "music/" + encodeURIComponent(current);
	AUDIO.src = path;
	ShowTrackName(current, path);
}

function PlayNext() {
	if (!tracks.length) {
		return;
	}

	PickTrack();
	AUDIO.play();
}

ListTracks().then(names => {
	tracks = names;
	if (tracks.length) PickTrack();
});

PLAY_BUTTON.addEventListener("click", event => {
	event.preventDefault();

	if (!current) {
		return;
	}

	if (AUDIO.paused) {
		AUDIO.play();
	}
	else {
		AUDIO.pause();
	}
});

AUDIO.addEventListener("play", () => PLAY_BUTTON.textContent = "pause");
AUDIO.addEventListener("pause", () => PLAY_BUTTON.textContent = "play");
AUDIO.addEventListener("ended", PlayNext);
document.getElementById("next").addEventListener("click", event => {
	event.preventDefault();
	PlayNext();
});
