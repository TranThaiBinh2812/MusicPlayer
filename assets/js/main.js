const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const heading = $('header h2');
const cdThumb = $('.cd-thumb');
const audio = $('#audio');
const cd = $('.cd');
const playBtn = $('.btn-toggle-play');
const player = $('.player');
const progress = $('#progress');
const nextBtn = $('.btn-next');
const prevBtn = $('.btn-prev');
const randomBtn = $('.btn-random');
const repeatBtn = $('.btn-repeat');
const playlist = $('.playlist');

const PLAYER_STORAGE_KEY = 'TB_PLAYER';

const app = {
    currentIndex: 0,
    isPlaying: false,
    isRepeat: false,
    isRandom: false,
    config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
    songs: [
        {
            name: 'Mở Mắt',
            singer: 'Lil Wuyn',
            path: 'assets/music/song1.mp3',
            image: 'assets/image/song1.jpg'
        },
        {
            name: 'Ánh Sao Và Bầu Trời',
            singer: 'TRI & Cá',
            path: 'assets/music/song2.mp3',
            image: 'assets/image/song2.jpg'
        },
        {
            name: '3107 4',
            singer: 'W/n, Erik, Nâu',
            path: 'assets/music/song3.mp3',
            image: 'assets/image/song3.jpg'
        },
        {
            name: 'Ai Đâu Hay',
            singer: 'Nguyên',
            path: 'assets/music/song4.mp3',
            image: 'assets/image/song4.jpg'
        },
        {
            name: 'Phía Sau Một Cô Gái',
            singer: 'Soobin Hoàng Sơn',
            path: 'assets/music/song5.mp3',
            image: 'assets/image/song5.jpg'
        },
        {
            name: 'Em Không Sai Chúng Ta Sai',
            singer: 'Erik',
            path: 'assets/music/song6.mp3',
            image: 'assets/image/song6.jpg'
        },
        {
            name: 'Trước Khi Em Tồn Tại',
            singer: 'HMC Cover',
            path: 'assets/music/song7.mp3',
            image: 'assets/image/song7.jpg'
        },
        {
            name: 'Những Cơn Đau Ngày Đầu',
            singer: 'Duongg ft.Chinn',
            path: 'assets/music/song8.mp3',
            image: 'assets/image/song8.jpg'
        },
        {
            name: 'Anh Đã Quen Với Cô Đơn',
            singer: 'Soobin Hoàng Sơn',
            path: 'assets/music/song9.mp3',
            image: 'assets/image/song9.jpg'
        },
        {
            name: 'Tự Tình',
            singer: 'Quang Huy',
            path: 'assets/music/song10.mp3',
            image: 'assets/image/song10.jpg'
        },
        {
            name: 'Ôm Em Được Không',
            singer: 'DICKSON',
            path: 'assets/music/song11.mp3',
            image: 'assets/image/song11.jpg'
        },
        {
            name: 'Tình Yêu Chậm Trễ',
            singer: 'MONSTRA',
            path: 'assets/music/song12.mp3',
            image: 'assets/image/song12.jpg'
        }
    ],

    setConfig: function(key, value) {
        this.config[key] = value;
        localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config));
    },

    defineProperties: function() {
        Object.defineProperty(this, 'currentSong', {
            get: function(){
                return this.songs[this.currentIndex];
            }
        })
    },

    loadConfig: function() {
        this.isRepeat = this.config.isRepeat;
        this.isRandom = this.config.isRandom;
    },

    render: function() {
        const htmls = this.songs.map((song, index) => {
            return `
                <div class="song ${index === this.currentIndex ? 'active' : ''}" data-index="${index}">
                <div class="thumb" style="background-image: url('${song.image}');"></div>
                <div class="body">
                    <h3 class="title">${song.name}</h3>
                    <p class="author">${song.singer}</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
            `
        })
        playlist.innerHTML = htmls.join('');
    },

    handleEvents: function() {
        const _this = this;

        // Scroll
        const cdWidth = cd.offsetWidth;
        playlist.addEventListener('scroll', function() {
            const scrollTop = playlist.scrollTop;
            const newCdWidth = cdWidth - scrollTop;

            cd.style.width = newCdWidth > 0 ? newCdWidth + "px" : 0;
            cd.style.opacity = newCdWidth / cdWidth;
        });

        // Click play
        playBtn.onclick = function() {
            if(!_this.isPlaying) {
                audio.play();
                
            } else {
                audio.pause();
            }
        }

        // Playing
        const cdAnimate = cdThumb.animate([
            {
                transform: 'rotate(360deg)'
            }

        ], {
            duration: 10000,
            iterations: Infinity
        })
        cdAnimate.pause()

        audio.onplay = function() {
            player.classList.add('playing');
            _this.isPlaying = true;
            cdAnimate.play();
        }


        // Pause
        audio.onpause = function() {
            player.classList.remove('playing');
            _this.isPlaying = false;
            cdAnimate.pause();
        }

        // Seek
        audio.ontimeupdate = function() {
            if(audio.duration) {
                const progressPercent = Math.floor(audio.currentTime / audio.duration * 100);
                progress.value = progressPercent;
                progress.style.background = `linear-gradient(to right, var(--pink-color) ${progressPercent}%, #ddd ${progressPercent}%)`;
            }
        }

        // Tua
        progress.onchange = function(e) {
            const seekTime = audio.duration / 100 * e.target.value; 
            audio.currentTime = seekTime;
            progress.style.background = `linear-gradient(to right, var(--pink-color) ${e.target.value}%, #ddd ${e.target.value}%)`;
        }
        
        // Next
        nextBtn.onclick = function() {
            if(_this.isRandom) {
                _this.playRandom();
            } else {
                _this.currentIndex++;
                if(_this.currentIndex >= _this.songs.length) {
                    _this.currentIndex = 0;
                };
            }
            _this.loadCurrentSong();
            _this.render();
            _this.scrollToActiveSong();
            audio.play();
        }

        // Prev
        prevBtn.onclick = function() {
            if(_this.isRandom) {
                _this.playRandom();
            } else {
                _this.currentIndex--;
                if(_this.currentIndex < 0){
                    _this.currentIndex = _this.songs.length - 1;
                };
            }
            _this.loadCurrentSong();
            _this.render();
            _this.scrollToActiveSong();
            audio.play();
        }

        // Random
        randomBtn.onclick = function() {
            _this.isRandom = !_this.isRandom;
            _this.setConfig('isRandom', _this.isRandom);
            randomBtn.classList.toggle('active', _this.isRandom);
        }

        // Khi audio end
        audio.onended = function() {
            if(_this.isRepeat){
                audio.play();
            } else {
                nextBtn.click();
            }
        }

        // Repeat
        repeatBtn.onclick = function() {
            _this.isRepeat = !_this.isRepeat;
            _this.setConfig('isRepeat', _this.isRepeat);
            repeatBtn.classList.toggle('active', _this.isRepeat);
        }

        // Click vao playlist
        playlist.onclick = function(e) {
            const songNode = e.target.closest('.song:not(.active)');
            if(songNode || e.target.closest('.option')) {
                if(songNode) {
                    _this.currentIndex = Number(songNode.dataset.index);
                    _this.loadCurrentSong();
                    _this.render();
                    audio.play();
                }
                if(e.target.closest('.option')){
                    // Click option
                }
            }
        }
    },

    scrollToActiveSong: function() {
        setTimeout(() => {
            $('.song.active').scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }, 500)
    },

    loadCurrentSong: function(){
        heading.textContent = this.currentSong.name;
        cdThumb.style.backgroundImage = `url(${this.currentSong.image})`;
        audio.src = this.currentSong.path;
    },

    playRandom: function(){
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * this.songs.length);
        } while (newIndex === this.currentIndex);
        
        this.currentIndex = newIndex;
        this.loadCurrentSong();
    },

    start: function() {
        this.loadConfig();
        this.defineProperties()
        this.handleEvents()

        this.loadCurrentSong();
        this.render();

        repeatBtn.classList.toggle('active', this.isRepeat);
        randomBtn.classList.toggle('active', this.isRandom);
    },
}

app.start();