// Greeting message logic
function updateGreeting() {
    const greetingElem = document.getElementById('greeting-message');
    if (!greetingElem) return;
    const now = new Date();
    const hour = now.getHours();
    let greeting = 'Hello';
    if (hour >= 5 && hour < 12) {
        greeting = 'Good morning';
    } else if (hour >= 12 && hour < 18) {
        greeting = 'Good afternoon';
    } else if (hour >= 18 && hour < 22) {
        greeting = 'Good evening';
    } else {
        greeting = 'Good night';
    }
    greetingElem.textContent = greeting + '!';
}
updateGreeting();
setInterval(updateGreeting, 60 * 1000); // Update every minute

// Motivational quote logic
const quotes = [
    "Believe you can and you're halfway there.",
    "Every day is a new beginning.",
    "Dream big and dare to fail.",
    "Stay positive, work hard, make it happen.",
    "Success is not for the lazy.",
    "The best time for new beginnings is now.",
    "Push yourself, because no one else is going to do it for you.",
    "Great things never come from comfort zones.",
    "Don't watch the clock; do what it does. Keep going.",
    "You are capable of amazing things."
];
function showRandomQuote() {
    const quoteElem = document.getElementById('quote-widget');
    if (!quoteElem) return;
    const idx = Math.floor(Math.random() * quotes.length);
    quoteElem.textContent = quotes[idx];
}
showRandomQuote();
// Temperature widget logic for Feni, Bangladesh with day/night indicator, humidity, wind, and weather icon
async function updateTemperature() {
    const tempElem = document.getElementById('temperature-value');
    const indicatorElem = document.getElementById('temperature-indicator');
    const humidityElem = document.getElementById('humidity-value');
    const windElem = document.getElementById('wind-value');
    const iconElem = document.getElementById('weather-icon');
    if (!tempElem || !indicatorElem || !humidityElem || !windElem || !iconElem) return;
    try {
        // Open-Meteo API for Feni, Bangladesh (approximate lat/lon)
        const lat = 23.0186;
        const lon = 91.4179;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relative_humidity_2m,windspeed_10m,weathercode&timezone=Asia%2FDhaka`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        // Temperature
        if (data && data.current_weather && typeof data.current_weather.temperature === 'number') {
            tempElem.textContent = data.current_weather.temperature + '°C';
        } else {
            tempElem.textContent = '--°C';
        }
        // Humidity (from hourly, find current hour)
        let humidity = '--';
        if (data && data.hourly && data.hourly.time && data.hourly.relative_humidity_2m) {
            const now = new Date();
            const localISO = now.toISOString().slice(0, 13); // e.g. '2025-09-21T14'
            const idx = data.hourly.time.findIndex(t => t.startsWith(localISO));
            if (idx !== -1 && typeof data.hourly.relative_humidity_2m[idx] === 'number') {
                humidity = data.hourly.relative_humidity_2m[idx];
            }
        }
        humidityElem.textContent = humidity + '%';
        // Wind speed
        if (data && data.current_weather && typeof data.current_weather.windspeed === 'number') {
            windElem.textContent = data.current_weather.windspeed + ' km/h';
        } else {
            windElem.textContent = '-- km/h';
        }
        // Weather icon (using weathercode)
        // Weather icon (using weathercode)
        let weatherIcon = '⛅';
        if (data && data.current_weather && typeof data.current_weather.weathercode === 'number') {
            const code = data.current_weather.weathercode;
            // Open-Meteo weathercode mapping (simplified)
            if (code === 0) weatherIcon = '☀️'; // Clear
            else if ([1,2,3].includes(code)) weatherIcon = '⛅'; // Mainly clear/partly cloudy
            else if ([45,48].includes(code)) weatherIcon = '🌫️'; // Fog
            else if ([51,53,55,56,57].includes(code)) weatherIcon = '🌦️'; // Drizzle
            else if ([61,63,65,66,67,80,81,82].includes(code)) weatherIcon = '🌧️'; // Rain
            else if ([71,73,75,77,85,86].includes(code)) weatherIcon = '❄️'; // Snow
            else if ([95,96,99].includes(code)) weatherIcon = '⛈️'; // Thunderstorm
        }
        iconElem.textContent = weatherIcon;
        // Day/Night indicator
        let isDay = null;
        if (data && data.current_weather && typeof data.current_weather.is_day === 'number') {
            isDay = data.current_weather.is_day === 1;
        } else {
            // Fallback: calculate local hour in Feni (UTC+6)
            const now = new Date();
            const utcHour = now.getUTCHours();
            const feniHour = (utcHour + 6) % 24;
            isDay = feniHour >= 6 && feniHour < 18;
        }
        if (isDay === true) {
            indicatorElem.textContent = '☀️';
            indicatorElem.title = 'Day';
        } else if (isDay === false) {
            indicatorElem.textContent = '🌙';
            indicatorElem.title = 'Night';
        } else {
            indicatorElem.textContent = '🌗';
            indicatorElem.title = 'Day or Night';
        }
    } catch (e) {
        tempElem.textContent = '--°C';
        humidityElem.textContent = '--%';
        windElem.textContent = '-- km/h';
    iconElem.textContent = '⛅';
        indicatorElem.textContent = '🌗';
        indicatorElem.title = 'Day or Night';
    }
}
updateTemperature();
setInterval(updateTemperature, 10 * 60 * 1000); // Update every 10 minutes
async function getVideo(video_origin) {
    let filesArray = [];
    let fileBlob;

    if (video_origin === 'file') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'video/*';
        input.multiple = true;

        input.addEventListener('change', async (event) => {
            const files = event.target.files;
            if (files.length > 0) {
                for (const file of files) {
                    const extension = file.name.split('.').pop().toLowerCase();
                    if (['mp4', 'webm', 'ogg', 'mov'].includes(extension)) {
                        fileBlob = file;
                        try {
                            let thumbnail = await getThumbnail(fileBlob);
                            const db = await openDB(['videoDB'], 1);
                            const tx = db.transaction('videos', 'readwrite');
                            const store = tx.objectStore('videos');
                            const request = store.put([fileBlob, thumbnail]);
                            await new Promise((resolve) => (request.onsuccess = resolve));
                            const key = [request.result];
                            updateSettings(key);
                            await tx.done;
                            showPush(`${file.name} added successfully!`, 'success');
                        } catch (err) {
                            console.error(`Error adding ${file.name} to object store: ${err}`);
                        }
                    } else {
                        updateSettings([0], 'error', 'format unsupported', file.name);
                        console.error(`Error: .${extension} file format is not supported`);
                    }
                }
                updateVideo('getVideo');
            }
        });

        input.click();
    } else {
        console.log('ERROR: WRONG VIDEO ORIGIN');
        return false;
    }
}

// Automatically create thumbnail from uploaded video
async function getThumbnail(fileBlob) {
    //Create the video element
    const video = document.createElement('video');
    const videoBlob = URL.createObjectURL(fileBlob);
    video.setAttribute('preload', 'metadata');
    video.src = videoBlob;
    video.currentTime = 2;
    await new Promise((resolve) =>
        video.addEventListener('loadeddata', resolve)
    );
    const w = video.videoWidth;
    const h = video.videoHeight;

    //Create a canvas element
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;

    //Draw the current frame of the video onto the canvas
    canvas.getContext('2d').drawImage(video, 0, 0, w, h);

    //Convert the image to a data URL
    const thumbnail = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.1)
    );
    return thumbnail;
}

async function openDB(name, version) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(name, version);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
            const db = request.result;
            db.createObjectStore('videos', {
                keyPath: 'num',
                autoIncrement: true,
            });
        };
    });
}

// Retrieve a video from the DB by the defined key value
async function getVideoBlob(key) {
    // Open an IndexedDB database
    const db = await openDB('videoDB', 1);
    // Start a transaction and get a reference to the 'videos' object store
    const tx = db.transaction('videos', 'readonly');
    const store = tx.objectStore('videos');
    // Get the Blob from the object store
    const request = store.get(key);

    // Wait for the transaction to complete
    await new Promise((resolve) => {
        request.onsuccess = resolve;
    });
    return request.result;
}

// Call this function when a video is successfully deleted
async function deleteVideoBlob(key) {
    const db = await openDB('videoDB', 1);
    const tx = db.transaction('videos', 'readwrite');
    const store = tx.objectStore('videos');
    try {
        store.delete(key);
        await tx.done;
        updateVideo('deleteVideoBlob');
        showPush('Animated Wallpaper deleted successfully!', 'error');
    } catch (e) {
        console.error('Error:', e);
    }
}

// Retrieve all the keys in the DB to present videos and thumbnails
async function getAllKeys() {
    const db = await openDB('videoDB', 1);
    const tx = db.transaction('videos', 'readonly');
    const store = tx.objectStore('videos');
    const keys = [];
    await tx.done;
    return new Promise((resolve) => {
        store.openCursor().onsuccess = (event) => {
            const cursor = event.target.result;
            if (cursor) {
                keys.push(cursor.key);
                cursor.continue();
            } else {
                resolve(keys);
            }
        };
    });
}

// Retrieve a random video, if one exists, and set it as the background
async function updateVideo(calledFrom) {
    const allKeys = await getAllKeys();
    const keys = allKeys;
    let videoBlob;
    let video;

    if (keys[0] === undefined) {
        // Utilizează videoclipul predefinit
        video = '../videos/default.mp4';
    } else {
        let key = keys[Math.floor(Math.random() * keys.length)];
        videoBlob = await getVideoBlob(key);
        video = URL.createObjectURL(videoBlob[0]);
    }

    if (calledFrom === 'deleteVideoBlob') {
        // do nothing
    } else if (calledFrom === 'getVideo') {
        // do nothing
    } else {
        updateSettings(keys, 'all');
    }

    if (document.getElementById('mainVideo')) {
        let doc = document.getElementById('mainVideo');
        doc.setAttribute('id', 'removing');
        doc.style.filter = 'opacity(1)';
        setTimeout(function () {
            doc.style.filter = 'opacity(0)';
        }, 100);
        setTimeout(function () {
            doc.remove();
        }, 1100);
    }
    
    if (video !== 'null') {
        let src = document.getElementById('background');
        let setVideo = document.createElement('video');
        setVideo.setAttribute('id', 'mainVideo');
        setVideo.src = video;
        src.prepend(setVideo);
        playVideo(setVideo);
    } else {
        console.log('No videos found');
    }
}

// Play the background elem video
function playVideo(video_elem) {
    video_elem.play();
    video_elem.muted = true;
    video_elem.setAttribute('autoplay', 'autoplay');
    video_elem.setAttribute('preload', 'metadata');
    video_elem.setAttribute('loop', 'loop');
    setTimeout(function () {
        video_elem.style.filter = 'blur(0px)';
        video_elem.style.opacity = '1';
    }, 50);
}

// Update the settings menu with all the users videos using the thumbnails
async function updateSettings(keys, toUpdate, errorMsg, fileName) {
    if (toUpdate === 'last') {
        keys = keys.slice(-1);
    }

    for (const key of keys) {
        let src;
        let srcChild;
        let divImg;
        let divRemove;
        let pElemText = 'Remove Wallpaper';

        if (toUpdate !== 'error') {
            let videoBlob = await getVideoBlob(key);
            let thumbnail = URL.createObjectURL(videoBlob[1]);

            src = document.getElementById('manage_video');

            srcChild = document.createElement('div');
            srcChild.setAttribute('id', key);
            srcChild.setAttribute('class', 'settings');

            divImg = document.createElement('img');
            divImg.setAttribute('id', 'video_sett');
            divImg.src = thumbnail;

            divRemove = document.createElement('p');
            divRemove.setAttribute('id', key);
            divRemove.setAttribute('class', 'settings_button');
            divRemove.innerHTML = pElemText + '</br>';
        } else if (toUpdate === 'error') {
            pElemText = errorMsg;

            src = document.getElementById('manage_video');

            srcChild = document.createElement('div');
            srcChild.setAttribute('id', key);
            srcChild.setAttribute('class', 'settings');

            divImg = document.createElement('img');
            divImg.setAttribute('id', 'video_sett');

            divRemove = document.createElement('p');
            divRemove.setAttribute('id', key);
            divRemove.setAttribute('class', 'settings_button');
            divRemove.style.background = 'rgba(50,0,0,0.8)';
            divRemove.style.transform = 'scale(1)';
            divRemove.innerHTML = pElemText + '</br>' + fileName;
        }

        srcChild.appendChild(divImg);
        srcChild.appendChild(divRemove);
        src.appendChild(srcChild);

        srcChild.addEventListener('click', (e) => {
            let key = parseInt(e.target.id);
            console.log('removing video key id: ' + key);
            deleteVideoBlob(key, fileName);
            srcChild.style.transform = 'translateX(350px)';
            setTimeout(function () {
                srcChild.remove();
            }, 1000);
            setTimeout(function () {
                srcChild.style.height = '0px';
                srcChild.style.margin = '0px';
            }, 100);
        });
    }
}

// PUSH WARNING
function showPush(message, type) {
    const push = document.getElementById('push-container');
    const messageElement = push.querySelector('.push-message');

    // Set message and type class
    messageElement.textContent = message;
    push.className = `push push-${type} show`;

    // Hide push after 3 seconds
    setTimeout(() => {
        hidePush();
    }, 3000); // 3 seconds
}

// Function to hide push notification
function hidePush() {
    const push = document.getElementById('push-container');
    push.classList.remove('show');
    push.classList.add('hide');
}
// PUSH WARNING

// Retrieve favicons at size 32x32 using urls provided by the topSites api
function faviconURL(u) {
    const url = new URL(chrome.runtime.getURL('/_favicon/'));
    url.searchParams.set('pageUrl', u); // this encodes the URL as well
    url.searchParams.set('size', '32');
    return url.toString();
}

// Format the hostnames of the topSites to be more easily readable
function getFormattedName(hostname) {
    if (/^[0-9.]+$/.test(hostname)) {
        return hostname;
    } else {
        let name = hostname.replace(/^www\./, '');
        const parts = name.split('.');
        name = parts.slice(0, -1).join('.');
        return name;
    }
}

const search_input = document.getElementById('searchInput');
const search_trigger = document.getElementById('searchTrigger');

search_trigger.addEventListener('click', function() {
    const query = search_input.value;
    if (query !== "") {
        chrome.search.query({ text: query }, function() {
            // Nu trebuie să mai redirecționezi manual, chrome.search.query() va utiliza motorul implicit
        });
    } else {
        search_input.setAttribute("placeholder", "Enter something to search");
        setTimeout(() => {
            search_input.setAttribute("placeholder", "Search");
        }, 2000);
    }
});

// Permite căutarea și prin apăsarea tastei Enter
search_input.addEventListener('keyup', function(event) {
    if (event.key === 'Enter') {
        search_trigger.click();
    }
});

// Create the menu for users to add and manage their uploaded videos
function createManager() {
    let videoFile = document.getElementById('add_video_file');
    videoFile.addEventListener('click', function () {
        getVideo('file');
    });

    let openClose = document.getElementById('open_close');
    let addVideoBtn = document.getElementById('add_video');
    let gear = document.getElementById('gear');
    let sideNav = document.getElementById('mySidenav');

    // Adaugă un ascultător de evenimente pentru clicurile în afara containerului
    document.addEventListener('click', function (event) {
        const isClickInside = sideNav.contains(event.target) || openClose.contains(event.target);
        const status = sideNav.getAttribute('status');
        if (!isClickInside && status === 'open') {
            gear.style.transform = 'rotate(0deg)';
            sideNav.setAttribute('status', 'closed');
            sideNav.style = 'none';
            openClose.style = 'none';
            addVideoBtn.style = 'none';
        }
    });

    openClose.addEventListener('click', function () {
        const status = sideNav.getAttribute('status');
        if (status === 'closed') {
            gear.style.transform = 'rotate(-180deg)';
            sideNav.style.transform = 'translateX(0px)';
            openClose.style.transform = 'translateX(0px)';
            sideNav.setAttribute('status', 'open');
            openClose.style.filter = 'opacity(1)';
        } else if (status === 'open') {
            gear.style.transform = 'rotate(0deg)';
            sideNav.setAttribute('status', 'closed');
            sideNav.style = 'none';
            openClose.style = 'none';
            addVideoBtn.style = 'none';
        }
    });
}


// Clock widget logic
function updateDateTime() {
    const dateElem = document.getElementById('current-date');
    const timeElem = document.getElementById('current-time');
    if (dateElem && timeElem) {
        const now = new Date();
        dateElem.textContent = now.toLocaleDateString();
        timeElem.textContent = now.toLocaleTimeString();
    }
}
setInterval(updateDateTime, 1000);
updateDateTime();

const sites_div = document.getElementById('tile_group');

updateVideo();
createManager();
