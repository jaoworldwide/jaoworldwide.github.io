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

const SONGS = `
QJuQYcKqSYk pSVbF6DGH9U G223WQ6vSII NruQh0QDTTM czYx6MMrBaM NrVqLGQlieA KEfYI_jvk4s
SbROFJzWNpc yWSfBM8c2QE 8INsFwQV6tc QtomFGE6tq0 gSYwlvVCjLg BlaWhtHmUw4 cOouM9dz0F4
NEdk9hHOLI0 9WRcTdl9Y9g WydjiuoeA6k 3IktO5czpVY TADxdahPBUA WRzGQ2fnJSU x7u-aajgBj4
SA0-V9FJKno nlF4Nx30njc fJ4IRRoUDy0 0BRJlBUpDi8 73u6V_4iTwY V3qUoiwr5kQ _k1lnWjfr_E
yYfzC8cY4j8 6PYiDUeEsDA vF0E_16GOO8 EFP8cSvNRHQ soPZaf1PdBs V_2_CN_MCvc wmTOTgsl4vA
invtIKKl2Hw KHkG15UXXew JQl-xfER3RU
`.trim().split(/\s+/);

const TRACK = document.getElementById("track");
const PLAY_BUTTON = document.getElementById("play");
let player;
let ready = false;
let current = "";
current = RandomSong();

function RandomSong() {
	const others = SONGS.filter(id => id !== current);
	return others[Math.floor(Math.random() * others.length)];
}

function PlayNext() {
	if (!ready) return;
	current = RandomSong();
	player.loadVideoById(current);
}

function onYouTubeIframeAPIReady() {
	player = new YT.Player("yt", {
		width: 200,
		height: 200,
		videoId: current,
		events: {
			onReady: () => {
				ready = true;
				TRACK.textContent = player.getVideoData().title;
			},
			onStateChange: event => {
				TRACK.textContent = player.getVideoData().title;
				PLAY_BUTTON.textContent = event.data === YT.PlayerState.PLAYING ? "pause" : "play";
				if (event.data === YT.PlayerState.ENDED) PlayNext();
			},
			onError: event => {
				TRACK.textContent = "player error " + event.data;
			}
		}
	});
}

PLAY_BUTTON.addEventListener("click", event => {
	event.preventDefault();
	if (!ready) return;
	if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
	else player.playVideo();
});

document.getElementById("next").addEventListener("click", event => {
	event.preventDefault();
	PlayNext();
});
