//#region Helpers
function ShuffleBag(items, last = ""){
	let bag = [];

	return() => {
		if(!bag.length){
			bag = [...items];
		}
		
		let i = Math.floor(Math.random() * bag.length);
		
		if(bag[i] === last){
			i = (i + 1) % bag.length;
		}
		
		[last] = bag.splice(i, 1);
		return last;
	};
}

async function ReadLines(path){
	try{
		const response = await fetch(path, {
			cache: "no-cache"
		});
		
		if(!response.ok){
			return [];
		}

		const text = await response.text();
		return [...new Set(text.split("\n").map(line => line.trim()).filter(Boolean))];
	}
	catch (error){
		console.error(`Could not load ${path}`, error);
		return [];
	}
}

const FileName = path => path.split("/").pop();
//#endregion

//#region GetAge
	const BIRTHDAY = {
		year: 2012,
		month: 1,
		day: 19
	};

	function GetAge({ year, month, day }, today = new Date()){
		const thisMonth = today.getMonth() + 1;
		const beforeBirthday = thisMonth < month || (thisMonth === month && today.getDate() < day);
		return today.getFullYear() - year - (beforeBirthday ? 1 : 0);
	}

	document.getElementById("age").textContent = GetAge(BIRTHDAY);
//#endregion

//#region ImageOfTheDay
	ReadLines("side.txt").then(paths => {
		if(!paths.length){
			return;
		}

		const img = document.querySelector("#side-image img");
		const NextPath = ShuffleBag(paths);

		function NextImage(){
			const src = NextPath();
			img.src = src;
			img.alt = FileName(src);
		}

		NextImage();
		img.addEventListener("click", NextImage);
	});
//#endregion

//#region MessageOfTheDay
	ReadLines("motd.txt").then(messages => {
		if (!messages.length) return;

		const el = document.getElementById("motd");
		const NextText = ShuffleBag(messages, el.textContent.trim());
		const NextMessage = () => el.textContent = NextText();

		NextMessage();
		el.addEventListener("animationiteration", NextMessage);
	});
	//#endregion

//#region MusicPlayer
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
	const NEXT_BUTTON = document.getElementById("next");
	const MAX_ERRORS = 3;
	const NextSong = ShuffleBag(SONGS);

	let player;
	let ready = false;
	let errors = 0;

	function ShowTitle(){
		TRACK.textContent = player.getVideoData().title;
	}

	function PlayNext(){
		if(ready){
			player.loadVideoById(NextSong());
		}
	}
	
	function onYouTubeIframeAPIReady(){
		player = new YT.Player("yt", {
			width: 200,
			height: 200,
			videoId: NextSong(),
			
			events: {
				onReady: () => {
					ready = true;
					
					ShowTitle();
				},
				
				onStateChange: ({ data }) => {
					ShowTitle();
					
					PLAY_BUTTON.textContent = data === YT.PlayerState.PLAYING ? "pause" : "play";
					
					if(data === YT.PlayerState.PLAYING){
						errors = 0;
					}
					if(data === YT.PlayerState.ENDED){
						PlayNext();
					}
				},
				
				onError: ({ data }) => {
					TRACK.textContent = "player error " + data;
					if(++errors <= MAX_ERRORS){
						PlayNext();					
					}
				}
			}
		});
	}

	PLAY_BUTTON.addEventListener("click", event => {
		event.preventDefault();
		
		if(!ready){
			return;
		}

		if(player.getPlayerState() === YT.PlayerState.PLAYING){
			player.pauseVideo();
		}
		else{
			player.playVideo();
		}
	});

	NEXT_BUTTON.addEventListener("click", event => {
		event.preventDefault();
		PlayNext();
	});
//#endregion

//#region ImageGallery
function AddImage(src) {
	const gallery = document.getElementById(src.split("/")[1]);
	
	if(!gallery){
		console.warn(`No gallery for ${src}`);
		return;
	}

	const name = FileName(src);
	const figure = document.createElement("figure");
	const link = document.createElement("a");
	const img = document.createElement("img");
	const figcaption = document.createElement("figcaption");

	link.href = src;
	img.loading = "lazy";
	img.src = src;
	img.alt = name;
	figcaption.textContent = name;

	link.append(img);
	figure.append(link, figcaption);
	gallery.append(figure);
}

ReadLines("gallery.txt").then(paths => paths.forEach(AddImage));
//#endregion

//#region PageSwitcher
const PAGES = [...document.querySelectorAll("article > section")];

function ShowPage(id) {
	const name = PAGES.some(page => page.id === id) ? id : "about";
	PAGES.forEach(page => page.hidden = page.id !== name);
}

window.addEventListener("hashchange", () => {
	const hash = location.hash.slice(1);
	if(hash !== "contact"){
		ShowPage(hash);
	}
});

ShowPage(location.hash.slice(1));
//#endregion
