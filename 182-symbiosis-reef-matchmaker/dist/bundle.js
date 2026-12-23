(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-zKLYGM/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-zKLYGM/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/tropical_theme.mp3"],
        loop: true,
        volume: 0.28,
        preload: true
      });
      const keys = [
        "place",
        "mutualism",
        "commensalism",
        "parasite",
        "cleaner",
        "collapse",
        "apex",
        "event",
        "ui_click"
      ];
      for (const key of keys) {
        this.sfx[key] = new import_howler.Howl({
          src: [`assets/audio/${key}.wav`],
          volume: key === "ui_click" ? 0.35 : 0.55,
          preload: true
        });
      }
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
        if (!this.muted && this.bgm && !this.bgm.playing()) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(key) {
      if (this.muted || !this.unlocked) return;
      try {
        this.sfx[key]?.play();
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key, defaultValue) {
    try {
      const raw = window.localStorage.getItem(`symbiosis_${key}`);
      if (raw !== null) {
        return JSON.parse(raw);
      }
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : defaultValue;
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(`symbiosis_${key}`, JSON.stringify(value));
    } catch {
    }
  }
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestMutualisms: 0
  };
  async function loadLifetimeRecords() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const highScore = await Promise.race([
          storage.get("high_score", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        const bestMutualisms = await Promise.race([
          storage.get("best_mutualisms", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        return {
          highScore: Number.isFinite(highScore) ? Math.max(0, highScore) : 0,
          bestMutualisms: Number.isFinite(bestMutualisms) ? Math.max(0, bestMutualisms) : 0
        };
      } catch {
        return { ...DEFAULT_RECORDS };
      }
    }
    return {
      highScore: Number(readLocalFallback("high_score", 0)) || 0,
      bestMutualisms: Number(readLocalFallback("best_mutualisms", 0)) || 0
    };
  }
  async function saveLifetimeRecords(records) {
    const safeHigh = Number.isFinite(records.highScore) ? Math.max(0, Math.round(records.highScore)) : 0;
    const safeMut = Number.isFinite(records.bestMutualisms) ? Math.max(0, Math.round(records.bestMutualisms)) : 0;
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set("high_score", safeHigh);
        await storage.set("best_mutualisms", safeMut);
      } catch {
      }
      return;
    }
    writeLocalFallback("high_score", safeHigh);
    writeLocalFallback("best_mutualisms", safeMut);
  }

  // src/scenes/DioramaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/ecology.ts
  var HABITAT_INFO = {
    anemone: {
      id: "anemone",
      label: "Anemone",
      biome: "reef",
      fillColor: 1465971,
      borderColor: 5693656,
      accentHex: "#56e0d8",
      symbol: "\u273F"
    },
    coral: {
      id: "coral",
      label: "Reef Coral",
      biome: "reef",
      fillColor: 1332078,
      borderColor: 5032432,
      accentHex: "#4cc9f0",
      symbol: "\u25C8"
    },
    lagoon: {
      id: "lagoon",
      label: "Lagoon",
      biome: "reef",
      fillColor: 1001832,
      borderColor: 3718648,
      accentHex: "#38bdf8",
      symbol: "\u2248"
    },
    canopy: {
      id: "canopy",
      label: "Canopy",
      biome: "land",
      fillColor: 1922100,
      borderColor: 7268231,
      accentHex: "#6ee787",
      symbol: "\u2663"
    },
    savanna: {
      id: "savanna",
      label: "Savanna",
      biome: "land",
      fillColor: 5069348,
      borderColor: 14272091,
      accentHex: "#d9c65b",
      symbol: "\u2756"
    }
  };
  var INITIAL_GRID_LAYOUT = [
    ["lagoon", "coral", "coral", "canopy", "canopy"],
    ["anemone", "coral", "lagoon", "canopy", "savanna"],
    ["anemone", "anemone", "coral", "savanna", "savanna"],
    ["coral", "lagoon", "canopy", "canopy", "savanna"],
    ["lagoon", "coral", "savanna", "savanna", "canopy"]
  ];
  var SPECIES_DB = {
    clownfish: {
      id: "clownfish",
      name: "Clownfish",
      biome: "reef",
      habitats: ["anemone", "coral"],
      roleLabel: "+/+",
      roleClass: "mutual",
      hint: "Pairs +/+ with Sea Anemone",
      baseVitality: 72,
      maxVitality: 100,
      spriteKey: "clownfish"
    },
    anemone: {
      id: "anemone",
      name: "Sea Anemone",
      biome: "reef",
      habitats: ["anemone", "coral"],
      roleLabel: "+/+",
      roleClass: "mutual",
      hint: "Pairs +/+ with Clownfish",
      baseVitality: 70,
      maxVitality: 100,
      spriteKey: "anemone"
    },
    cleaner_shrimp: {
      id: "cleaner_shrimp",
      name: "Cleaner Shrimp",
      biome: "reef",
      habitats: ["coral", "lagoon", "anemone"],
      roleLabel: "CLEAN",
      roleClass: "cleaner",
      hint: "Cleans Isopods & +/+ Fish",
      baseVitality: 68,
      maxVitality: 100,
      isCleaner: true,
      heatTolerant: true,
      spriteKey: "cleaner_shrimp"
    },
    reef_fish: {
      id: "reef_fish",
      name: "Reef Tang",
      biome: "reef",
      habitats: ["coral", "lagoon"],
      roleLabel: "+/+",
      roleClass: "mutual",
      hint: "Heat-safe; +/+ w/ Shrimp",
      baseVitality: 76,
      maxVitality: 100,
      heatTolerant: true,
      spriteKey: "reef_fish"
    },
    remora: {
      id: "remora",
      name: "Remora",
      biome: "reef",
      habitats: ["lagoon", "coral"],
      roleLabel: "+/0",
      roleClass: "commensal",
      hint: "+/0 hitchhike on Shark/Tang",
      baseVitality: 66,
      maxVitality: 100,
      heatTolerant: true,
      spriteKey: "remora"
    },
    sea_isopod: {
      id: "sea_isopod",
      name: "Sea Isopod",
      biome: "reef",
      habitats: ["coral", "lagoon"],
      roleLabel: "+/-",
      roleClass: "parasite",
      hint: "Drains reef hosts if uncleaned",
      baseVitality: 65,
      maxVitality: 100,
      isParasite: true,
      spriteKey: "sea_isopod"
    },
    reef_shark: {
      id: "reef_shark",
      name: "Reef Shark",
      biome: "reef",
      habitats: ["lagoon", "coral"],
      roleLabel: "APEX",
      roleClass: "apex",
      hint: "Clears Invasives; +/0 Remora",
      baseVitality: 95,
      maxVitality: 120,
      isApex: true,
      heatTolerant: true,
      floodResistant: true,
      spriteKey: "reef_shark"
    },
    oxpecker: {
      id: "oxpecker",
      name: "Oxpecker",
      biome: "land",
      habitats: ["savanna", "canopy"],
      roleLabel: "CLEAN",
      roleClass: "cleaner",
      hint: "Cleans Ticks & +/+ Buffalo",
      baseVitality: 70,
      maxVitality: 100,
      isCleaner: true,
      spriteKey: "oxpecker"
    },
    buffalo: {
      id: "buffalo",
      name: "Cape Buffalo",
      biome: "land",
      habitats: ["savanna"],
      roleLabel: "+/+",
      roleClass: "mutual",
      hint: "Flood-safe; +/+ w/ Oxpecker",
      baseVitality: 84,
      maxVitality: 110,
      floodResistant: true,
      spriteKey: "buffalo"
    },
    deer: {
      id: "deer",
      name: "Forest Deer",
      biome: "land",
      habitats: ["savanna", "canopy"],
      roleLabel: "+/+",
      roleClass: "mutual",
      hint: "+/+ Oxpecker; +/0 Bromeliad",
      baseVitality: 74,
      maxVitality: 100,
      spriteKey: "deer"
    },
    bromeliad: {
      id: "bromeliad",
      name: "Bromeliad",
      biome: "land",
      habitats: ["canopy"],
      roleLabel: "+/0",
      roleClass: "commensal",
      hint: "+/0 on Canopy hosts; sturdy",
      baseVitality: 72,
      maxVitality: 100,
      heatTolerant: true,
      floodResistant: true,
      spriteKey: "bromeliad"
    },
    tick: {
      id: "tick",
      name: "Forest Tick",
      biome: "land",
      habitats: ["savanna", "canopy"],
      roleLabel: "+/-",
      roleClass: "parasite",
      hint: "Drains Buffalo/Deer if uncleaned",
      baseVitality: 65,
      maxVitality: 100,
      isParasite: true,
      spriteKey: "tick"
    },
    harpy_eagle: {
      id: "harpy_eagle",
      name: "Harpy Eagle",
      biome: "land",
      habitats: ["canopy", "savanna"],
      roleLabel: "APEX",
      roleClass: "apex",
      hint: "Clears Invasives; +/0 Bromeliad",
      baseVitality: 95,
      maxVitality: 120,
      isApex: true,
      heatTolerant: true,
      floodResistant: true,
      spriteKey: "harpy_eagle"
    },
    invasive: {
      id: "invasive",
      name: "Invasive Crab",
      biome: "reef",
      habitats: ["anemone", "coral", "lagoon", "canopy", "savanna"],
      roleLabel: "HAZARD",
      roleClass: "parasite",
      hint: "Blocks node! Place Apex nearby",
      baseVitality: 100,
      maxVitality: 100,
      isInvasive: true,
      spriteKey: "invasive"
    }
  };
  var DRAFTABLE_SPECIES = [
    "clownfish",
    "anemone",
    "cleaner_shrimp",
    "reef_fish",
    "remora",
    "sea_isopod",
    "oxpecker",
    "buffalo",
    "deer",
    "bromeliad",
    "tick"
  ];
  var APEX_SPECIES = ["reef_shark", "harpy_eagle"];
  var MUTUAL_PAIRS = [
    ["clownfish", "anemone"],
    ["cleaner_shrimp", "reef_fish"],
    ["cleaner_shrimp", "reef_shark"],
    ["cleaner_shrimp", "clownfish"],
    ["oxpecker", "buffalo"],
    ["oxpecker", "deer"]
  ];
  var COMMENSAL_PAIRS = [
    ["remora", "reef_shark"],
    ["remora", "reef_fish"],
    ["bromeliad", "harpy_eagle"],
    ["bromeliad", "deer"],
    ["bromeliad", "oxpecker"]
  ];
  var PARASITE_PAIRS = [
    ["sea_isopod", "reef_fish"],
    ["sea_isopod", "clownfish"],
    ["sea_isopod", "reef_shark"],
    ["tick", "buffalo"],
    ["tick", "deer"],
    ["tick", "harpy_eagle"]
  ];
  function evaluatePair(a, b) {
    if (a === "invasive" || b === "invasive") return null;
    for (const [x, y] of MUTUAL_PAIRS) {
      if (a === x && b === y || a === y && b === x) {
        return { type: "mutualism", beneficiary: "both" };
      }
    }
    for (const [ben, host] of COMMENSAL_PAIRS) {
      if (a === ben && b === host) return { type: "commensalism", beneficiary: "a" };
      if (b === ben && a === host) return { type: "commensalism", beneficiary: "b" };
    }
    for (const [par, host] of PARASITE_PAIRS) {
      if (a === par && b === host) return { type: "parasitism", beneficiary: "a" };
      if (b === par && a === host) return { type: "parasitism", beneficiary: "b" };
    }
    if (a === b) {
      return { type: "competition", beneficiary: "both" };
    }
    return null;
  }
  function cleanerForParasite(parasite) {
    if (parasite === "sea_isopod") return "cleaner_shrimp";
    if (parasite === "tick") return "oxpecker";
    return null;
  }

  // src/simulation.ts
  var GRID_ROWS = 5;
  var GRID_COLS = 5;
  var MAX_TURNS = 20;
  var MAX_COLLAPSES = 5;
  var ORTHO_DIRS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  var EcoSimulation = class {
    grid = [];
    draft = [];
    deck = [];
    selectedDraftIndex = 0;
    screen = "title";
    score = 0;
    highScore = 0;
    turn = 1;
    collapses = 0;
    mutualisms = 0;
    commensalisms = 0;
    parasitesCleaned = 0;
    apexMeter = 0;
    freeRefreshAvailable = true;
    activeLinks = [];
    eventState = {
      active: "none",
      activeTurnsLeft: 0,
      upcoming: "nutrient_bloom",
      turnsUntilUpcoming: 4
    };
    nextUid = 1;
    rngSeed = 1337;
    constructor() {
      this.reset(false);
    }
    nextRand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967296;
    }
    shuffle(arr) {
      const out = [...arr];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(this.nextRand() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    }
    reset(startPlaying = true) {
      this.rngSeed = (Date.now() ^ 5913759) >>> 0;
      this.screen = startPlaying ? "playing" : "title";
      this.score = 0;
      this.turn = 1;
      this.collapses = 0;
      this.mutualisms = 0;
      this.commensalisms = 0;
      this.parasitesCleaned = 0;
      this.apexMeter = 0;
      this.freeRefreshAvailable = true;
      this.selectedDraftIndex = 0;
      this.eventState = {
        active: "none",
        activeTurnsLeft: 0,
        upcoming: "nutrient_bloom",
        turnsUntilUpcoming: 4
      };
      this.grid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const row = [];
        for (let c = 0; c < GRID_COLS; c++) {
          row.push({
            row: r,
            col: c,
            habitat: INITIAL_GRID_LAYOUT[r][c],
            speciesId: null,
            vitality: 0,
            maxVitality: 100,
            shielded: false,
            bleachingStress: false,
            placedTurn: 0
          });
        }
        this.grid.push(row);
      }
      this.seedSpecies(1, 0, "anemone");
      this.seedSpecies(1, 1, "reef_fish");
      this.seedSpecies(2, 3, "buffalo");
      this.buildDiscoveryDeck();
      this.draft = [];
      this.draft.push({ uid: this.nextUid++, speciesId: "clownfish" });
      this.draft.push({ uid: this.nextUid++, speciesId: "oxpecker" });
      this.draft.push({ uid: this.nextUid++, speciesId: "cleaner_shrimp" });
      this.draft.push({ uid: this.nextUid++, speciesId: "deer" });
      this.recomputeLinks();
    }
    seedSpecies(row, col, id) {
      const def = SPECIES_DB[id];
      const node = this.grid[row][col];
      node.speciesId = id;
      node.vitality = def.baseVitality;
      node.maxVitality = def.maxVitality;
      node.placedTurn = 0;
    }
    buildDiscoveryDeck() {
      const pool = [];
      const weights = {
        clownfish: 3,
        anemone: 3,
        cleaner_shrimp: 3,
        reef_fish: 3,
        remora: 2,
        sea_isopod: 2,
        oxpecker: 3,
        buffalo: 3,
        deer: 3,
        bromeliad: 2,
        tick: 2
      };
      for (const id of DRAFTABLE_SPECIES) {
        const count = weights[id] ?? 2;
        for (let i = 0; i < count; i++) {
          pool.push(id);
        }
      }
      this.deck = this.shuffle(pool);
    }
    drawFromDeck() {
      if (this.deck.length === 0) {
        this.buildDiscoveryDeck();
      }
      return this.deck.pop();
    }
    getSelectedDraft() {
      if (this.selectedDraftIndex < 0 || this.selectedDraftIndex >= this.draft.length) {
        return null;
      }
      return this.draft[this.selectedDraftIndex];
    }
    selectDraft(index) {
      if (index >= 0 && index < this.draft.length) {
        this.selectedDraftIndex = index;
      }
    }
    refreshDraftFromDeck() {
      if (this.screen !== "playing") return { refreshed: false, cost: 0 };
      const cost = this.freeRefreshAvailable ? 0 : 10;
      if (cost > 0 && this.score < cost) {
        return { refreshed: false, cost };
      }
      if (cost > 0) {
        this.score = Math.max(0, this.score - cost);
      }
      this.freeRefreshAvailable = false;
      for (let i = 0; i < this.draft.length; i++) {
        if (!this.draft[i].isApexBonus) {
          this.draft[i] = { uid: this.nextUid++, speciesId: this.drawFromDeck() };
        }
      }
      this.selectedDraftIndex = Math.min(this.selectedDraftIndex, this.draft.length - 1);
      return { refreshed: true, cost };
    }
    claimApexIfReady() {
      if (this.screen !== "playing" || this.apexMeter < 100) return null;
      this.apexMeter = 0;
      const apexId = APEX_SPECIES[Math.floor(this.nextRand() * APEX_SPECIES.length)];
      const replaceIdx = this.draft.findIndex((s) => !s.isApexBonus);
      const slot = { uid: this.nextUid++, speciesId: apexId, isApexBonus: true };
      if (replaceIdx >= 0) {
        this.draft[replaceIdx] = slot;
        this.selectedDraftIndex = replaceIdx;
      } else {
        this.draft[0] = slot;
        this.selectedDraftIndex = 0;
      }
      return apexId;
    }
    canPlace(speciesId, row, col) {
      if (this.screen !== "playing") return false;
      if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return false;
      const node = this.grid[row][col];
      if (node.speciesId !== null) return false;
      const def = SPECIES_DB[speciesId];
      return def.habitats.includes(node.habitat);
    }
    getValidNodes(speciesId) {
      const valid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (this.canPlace(speciesId, r, c)) {
            valid.push({ row: r, col: c });
          }
        }
      }
      return valid;
    }
    /** Preview what ecological links would form if placing speciesId at (row, col) */
    previewPlacement(speciesId, row, col) {
      if (!this.canPlace(speciesId, row, col)) return [];
      const preview = [];
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
        const other = this.grid[nr][nc];
        if (!other.speciesId) continue;
        if (other.speciesId === "invasive" && SPECIES_DB[speciesId].isApex) {
          preview.push({
            r1: row,
            c1: col,
            r2: nr,
            c2: nc,
            type: "biocontrol",
            beneficiary: "both",
            cleaned: true
          });
          continue;
        }
        const ev = evaluatePair(speciesId, other.speciesId);
        if (ev) {
          let type = ev.type;
          let cleaned = false;
          if (type === "parasitism") {
            const parasiteId = ev.beneficiary === "a" ? speciesId : other.speciesId;
            const cleanerId = cleanerForParasite(parasiteId);
            if (cleanerId && (this.hasAdjacentSpecies(row, col, cleanerId) || this.hasAdjacentSpecies(nr, nc, cleanerId))) {
              type = "biocontrol";
              cleaned = true;
            }
          }
          preview.push({
            r1: row,
            c1: col,
            r2: nr,
            c2: nc,
            type,
            beneficiary: ev.beneficiary,
            cleaned
          });
        }
      }
      return preview;
    }
    hasAdjacentSpecies(row, col, target) {
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
        if (this.grid[nr][nc].speciesId === target) return true;
      }
      return false;
    }
    recomputeLinks() {
      const links = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const a = this.grid[r][c];
          if (!a.speciesId) continue;
          const checks = [
            [r, c + 1],
            [r + 1, c]
          ];
          for (const [nr, nc] of checks) {
            if (nr >= GRID_ROWS || nc >= GRID_COLS) continue;
            const b = this.grid[nr][nc];
            if (!b.speciesId) continue;
            const ev = evaluatePair(a.speciesId, b.speciesId);
            if (!ev) continue;
            let type = ev.type;
            let cleaned = false;
            if (type === "parasitism") {
              const parasiteId = ev.beneficiary === "a" ? a.speciesId : b.speciesId;
              const cleanerId = cleanerForParasite(parasiteId);
              if (cleanerId && (this.hasAdjacentSpecies(r, c, cleanerId) || this.hasAdjacentSpecies(nr, nc, cleanerId))) {
                type = "biocontrol";
                cleaned = true;
              }
            }
            links.push({
              r1: r,
              c1: c,
              r2: nr,
              c2: nc,
              type,
              beneficiary: ev.beneficiary,
              cleaned
            });
          }
        }
      }
      this.activeLinks = links;
      return links;
    }
    placeSelectedAt(row, col) {
      const emptyRes = {
        success: false,
        links: [],
        pulses: [],
        collapses: [],
        clearedInvasives: [],
        scoreDelta: 0,
        eventTriggered: null,
        apexUnlocked: false,
        flushedNodes: []
      };
      const slot = this.getSelectedDraft();
      if (!slot || !this.canPlace(slot.speciesId, row, col)) {
        return emptyRes;
      }
      const def = SPECIES_DB[slot.speciesId];
      const node = this.grid[row][col];
      node.speciesId = slot.speciesId;
      node.vitality = def.baseVitality;
      node.maxVitality = def.maxVitality;
      node.placedTurn = this.turn;
      node.bleachingStress = false;
      const pulses = [];
      const clearedInvasives = [];
      let scoreDelta = 12;
      if (def.isApex) {
        scoreDelta += 25;
        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
          const adj = this.grid[nr][nc];
          if (adj.speciesId === "invasive") {
            adj.speciesId = null;
            adj.vitality = 0;
            clearedInvasives.push({ row: nr, col: nc });
            scoreDelta += 50;
            pulses.push({
              row: nr,
              col: nc,
              text: "CLEARED!",
              color: "#fbbf24",
              subText: "+50"
            });
          }
        }
      }
      const links = this.recomputeLinks();
      const bloomMultiplier = this.eventState.active === "nutrient_bloom" ? 2 : 1;
      let apexGain = 0;
      for (const link of links) {
        const n1 = this.grid[link.r1][link.c1];
        const n2 = this.grid[link.r2][link.c2];
        const involvesNew = link.r1 === row && link.c1 === col || link.r2 === row && link.c2 === col;
        if (link.type === "mutualism") {
          const pts = (involvesNew ? 35 : 14) * bloomMultiplier;
          scoreDelta += pts;
          this.adjustVitality(n1, involvesNew ? 14 : 6);
          this.adjustVitality(n2, involvesNew ? 14 : 6);
          if (involvesNew) {
            this.mutualisms += 1;
            apexGain += 28;
            pulses.push({
              row: link.r1,
              col: link.c1,
              text: bloomMultiplier > 1 ? "+/+ 2\xD7!" : "+/+",
              color: "#4ade80",
              subText: `+${Math.round(pts / 2)}`
            });
            pulses.push({
              row: link.r2,
              col: link.c2,
              text: bloomMultiplier > 1 ? "+/+ 2\xD7!" : "+/+",
              color: "#4ade80",
              subText: `+${Math.round(pts / 2)}`
            });
          }
        } else if (link.type === "commensalism") {
          const benNode = link.beneficiary === "a" ? n1 : n2;
          const hostNode = link.beneficiary === "a" ? n2 : n1;
          const pts = involvesNew ? 24 : 8;
          scoreDelta += pts;
          this.adjustVitality(benNode, involvesNew ? 12 : 5);
          if (involvesNew) {
            this.commensalisms += 1;
            apexGain += 14;
            pulses.push({
              row: benNode.row,
              col: benNode.col,
              text: "+",
              color: "#60a5fa",
              subText: `+${pts}`
            });
            pulses.push({
              row: hostNode.row,
              col: hostNode.col,
              text: "0",
              color: "#cbd5e1"
            });
          }
        } else if (link.type === "biocontrol") {
          const hostNode = link.beneficiary === "a" ? n2 : n1;
          const pts = involvesNew ? 40 : 15;
          scoreDelta += pts;
          this.adjustVitality(hostNode, 12);
          if (involvesNew) {
            this.parasitesCleaned += 1;
            apexGain += 25;
          }
          pulses.push({
            row: hostNode.row,
            col: hostNode.col,
            text: "CLEAN +",
            color: "#2dd4bf",
            subText: `+${pts}`
          });
        } else if (link.type === "parasitism") {
          const parNode = link.beneficiary === "a" ? n1 : n2;
          const hostNode = link.beneficiary === "a" ? n2 : n1;
          this.adjustVitality(parNode, 10);
          this.adjustVitality(hostNode, -26);
          scoreDelta -= 10;
          pulses.push({
            row: parNode.row,
            col: parNode.col,
            text: "+",
            color: "#fb7185"
          });
          pulses.push({
            row: hostNode.row,
            col: hostNode.col,
            text: "-26",
            color: "#f43f5e",
            subText: "PARASITE"
          });
        } else if (link.type === "competition") {
          this.adjustVitality(n1, -8);
          this.adjustVitality(n2, -8);
          if (involvesNew) {
            pulses.push({ row: n1.row, col: n1.col, text: "-/-", color: "#fb923c" });
            pulses.push({ row: n2.row, col: n2.col, text: "-/-", color: "#fb923c" });
          }
        }
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (this.grid[r][c].speciesId !== "invasive") continue;
          for (const [dr, dc] of ORTHO_DIRS) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
            const adj = this.grid[nr][nc];
            if (adj.speciesId && adj.speciesId !== "invasive") {
              this.adjustVitality(adj, -10);
              pulses.push({ row: nr, col: nc, text: "-10", color: "#ef4444" });
            }
          }
        }
      }
      if (this.eventState.active === "coral_bleaching") {
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const n = this.grid[r][c];
            if (!n.speciesId || n.speciesId === "invasive") continue;
            if (n.habitat === "coral" || n.habitat === "anemone") {
              const sp = SPECIES_DB[n.speciesId];
              const inMutualism = this.activeLinks.some(
                (l) => l.type === "mutualism" && (l.r1 === r && l.c1 === c || l.r2 === r && l.c2 === c)
              );
              if (!sp.heatTolerant && !inMutualism) {
                n.bleachingStress = true;
                this.adjustVitality(n, -18);
                pulses.push({
                  row: r,
                  col: c,
                  text: "-18",
                  color: "#fb923c",
                  subText: "HEAT"
                });
              } else {
                n.bleachingStress = false;
              }
            }
          }
        }
      }
      const collapses = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const n = this.grid[r][c];
          if (n.speciesId && n.speciesId !== "invasive" && n.vitality <= 0) {
            n.speciesId = "invasive";
            n.vitality = 100;
            n.maxVitality = 100;
            n.bleachingStress = false;
            this.collapses += 1;
            scoreDelta -= 60;
            collapses.push({ row: r, col: c });
            pulses.push({
              row: r,
              col: c,
              text: "COLLAPSE!",
              color: "#ef4444",
              subText: "-60"
            });
            for (const [dr, dc] of ORTHO_DIRS) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
              const adj = this.grid[nr][nc];
              if (adj.speciesId && adj.speciesId !== "invasive") {
                this.adjustVitality(adj, -12);
              }
            }
          }
        }
      }
      const prevApex = this.apexMeter;
      this.apexMeter = Math.min(100, this.apexMeter + apexGain);
      const apexUnlocked = prevApex < 100 && this.apexMeter >= 100;
      this.score = Math.max(0, this.score + scoreDelta);
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.draft[this.selectedDraftIndex] = {
        uid: this.nextUid++,
        speciesId: this.drawFromDeck()
      };
      this.turn += 1;
      if (this.turn % 2 === 1) {
        this.freeRefreshAvailable = true;
      }
      const { triggered, flushed } = this.advanceEnvironmentalEvents(pulses);
      this.recomputeLinks();
      const occupied = this.countOccupied();
      const emptyRemaining = GRID_ROWS * GRID_COLS - occupied;
      if (this.collapses >= MAX_COLLAPSES || this.turn > MAX_TURNS || emptyRemaining === 0) {
        this.screen = "gameover";
      }
      return {
        success: true,
        links: this.activeLinks,
        pulses,
        collapses,
        clearedInvasives,
        scoreDelta,
        eventTriggered: triggered,
        apexUnlocked,
        flushedNodes: flushed
      };
    }
    adjustVitality(node, delta) {
      node.vitality = Math.max(0, Math.min(node.maxVitality, node.vitality + delta));
    }
    advanceEnvironmentalEvents(pulses) {
      let triggered = null;
      const flushed = [];
      if (this.eventState.active !== "none") {
        this.eventState.activeTurnsLeft -= 1;
        if (this.eventState.activeTurnsLeft <= 0) {
          this.eventState.active = "none";
          for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
              this.grid[r][c].bleachingStress = false;
            }
          }
        }
      }
      if (this.turn === 5) {
        this.eventState.active = "nutrient_bloom";
        this.eventState.activeTurnsLeft = 3;
        this.eventState.upcoming = "coral_bleaching";
        this.eventState.turnsUntilUpcoming = 5;
        triggered = "nutrient_bloom";
      } else if (this.turn === 10) {
        this.eventState.active = "coral_bleaching";
        this.eventState.activeTurnsLeft = 2;
        this.eventState.upcoming = "monsoon_flood";
        this.eventState.turnsUntilUpcoming = 5;
        triggered = "coral_bleaching";
      } else if (this.turn === 15) {
        this.eventState.active = "monsoon_flood";
        this.eventState.activeTurnsLeft = 1;
        this.eventState.upcoming = "none";
        this.eventState.turnsUntilUpcoming = 0;
        triggered = "monsoon_flood";
        const openHabitats = [];
        const openCoords = [];
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const n = this.grid[r][c];
            if (n.speciesId && n.speciesId !== "invasive") {
              const sp = SPECIES_DB[n.speciesId];
              if (!sp.floodResistant && n.vitality < 48) {
                n.speciesId = null;
                n.vitality = 0;
                flushed.push({ row: r, col: c });
                pulses.push({
                  row: r,
                  col: c,
                  text: "FLUSHED",
                  color: "#38bdf8"
                });
              }
            }
            if (n.speciesId === null) {
              openHabitats.push(n.habitat);
              openCoords.push({ row: r, col: c });
            }
          }
        }
        const shuffledHabitats = this.shuffle(openHabitats);
        for (let i = 0; i < openCoords.length; i++) {
          const { row, col } = openCoords[i];
          this.grid[row][col].habitat = shuffledHabitats[i];
        }
      } else {
        if (this.turn < 5) {
          this.eventState.upcoming = "nutrient_bloom";
          this.eventState.turnsUntilUpcoming = 5 - this.turn;
        } else if (this.turn < 10) {
          this.eventState.upcoming = "coral_bleaching";
          this.eventState.turnsUntilUpcoming = 10 - this.turn;
        } else if (this.turn < 15) {
          this.eventState.upcoming = "monsoon_flood";
          this.eventState.turnsUntilUpcoming = 15 - this.turn;
        } else {
          this.eventState.upcoming = "none";
          this.eventState.turnsUntilUpcoming = 0;
        }
      }
      return { triggered, flushed };
    }
    countOccupied() {
      let count = 0;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (this.grid[r][c].speciesId !== null) count++;
        }
      }
      return count;
    }
  };

  // src/scenes/DioramaScene.ts
  var DioramaScene = class extends import_phaser.default.Scene {
    sim;
    onNodeClicked;
    bgImage;
    ambientGfx;
    linkGfx;
    previewGfx;
    weatherGfx;
    cells = [];
    boardCenterX = 640;
    boardCenterY = 360;
    cellSize = 84;
    cellGap = 10;
    hoveredCell = null;
    elapsedSec = 0;
    weatherDrops = [];
    motes = [];
    constructor() {
      super({ key: "DioramaScene" });
    }
    bindController(sim, onNodeClicked) {
      this.sim = sim;
      this.onNodeClicked = onNodeClicked;
    }
    preload() {
      this.load.image("diorama_bg", "assets/backgrounds/diorama_bg.png");
      const speciesIds = Object.keys(SPECIES_DB);
      for (const id of speciesIds) {
        const key = SPECIES_DB[id].spriteKey;
        this.load.image(key, `assets/sprites/${key}.png`);
      }
    }
    create() {
      this.hoveredCell = null;
      this.elapsedSec = 0;
      this.cells = [];
      this.bgImage = this.add.image(0, 0, "diorama_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.ambientGfx = this.add.graphics().setDepth(2);
      this.motes = [];
      for (let i = 0; i < 24; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02,
          radius: 2 + Math.random() * 3
        });
      }
      this.weatherDrops = [];
      for (let i = 0; i < 42; i++) {
        this.weatherDrops.push({
          x: Math.random(),
          y: Math.random(),
          speed: 0.45 + Math.random() * 0.45,
          size: 10 + Math.random() * 14
        });
      }
      for (let r = 0; r < GRID_ROWS; r++) {
        const rowArr = [];
        for (let c = 0; c < GRID_COLS; c++) {
          const container = this.add.container(0, 0).setDepth(10);
          const plateGfx = this.add.graphics();
          const ringGfx = this.add.graphics();
          const labelText = this.add.text(0, 26, "", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "11px",
            color: "#fff7e6",
            stroke: "#0b2226",
            strokeThickness: 3,
            align: "center"
          }).setOrigin(0.5, 0.5);
          const hitZone = this.add.zone(0, 0, 80, 80).setInteractive({ useHandCursor: true });
          hitZone.on("pointerover", () => {
            this.hoveredCell = { row: r, col: c };
          });
          hitZone.on("pointerout", () => {
            if (this.hoveredCell?.row === r && this.hoveredCell?.col === c) {
              this.hoveredCell = null;
            }
          });
          hitZone.on("pointerdown", () => {
            this.hoveredCell = { row: r, col: c };
            if (this.onNodeClicked) {
              this.onNodeClicked(r, c);
            }
          });
          container.add([plateGfx, ringGfx, labelText, hitZone]);
          rowArr.push({
            row: r,
            col: c,
            x: 0,
            y: 0,
            container,
            plateGfx,
            ringGfx,
            labelText,
            sprite: null,
            hitZone
          });
        }
        this.cells.push(rowArr);
      }
      this.linkGfx = this.add.graphics().setDepth(20);
      this.previewGfx = this.add.graphics().setDepth(22);
      this.weatherGfx = this.add.graphics().setDepth(30);
      this.layoutBoard(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.syncBoard();
    }
    handleResize(gameSize) {
      this.layoutBoard(gameSize.width, gameSize.height);
      this.syncBoard();
    }
    layoutBoard(width, height) {
      if (!this.bgImage || width <= 0 || height <= 0) return;
      const tex = this.textures.get("diorama_bg").getSourceImage();
      const imgW = tex ? tex.width : 2048;
      const imgH = tex ? tex.height : 1024;
      const coverScale = Math.max(width / imgW, height / imgH);
      this.bgImage.setPosition(width / 2, height / 2).setScale(coverScale);
      const isShortLandscape = height <= 460;
      const topSafe = isShortLandscape ? 54 : 82;
      const bottomSafe = isShortLandscape ? 118 : 222;
      const sideSafe = Math.max(20, width * 0.04);
      const availW = Math.max(220, width - sideSafe * 2);
      const availH = Math.max(180, height - topSafe - bottomSafe);
      this.cellGap = isShortLandscape ? 6 : 10;
      const maxCellW = (availW - this.cellGap * (GRID_COLS - 1)) / GRID_COLS;
      const maxCellH = (availH - this.cellGap * (GRID_ROWS - 1)) / GRID_ROWS;
      this.cellSize = Math.max(40, Math.min(96, Math.floor(Math.min(maxCellW, maxCellH))));
      const totalW = this.cellSize * GRID_COLS + this.cellGap * (GRID_COLS - 1);
      const totalH = this.cellSize * GRID_ROWS + this.cellGap * (GRID_ROWS - 1);
      this.boardCenterX = width / 2;
      this.boardCenterY = topSafe + availH / 2;
      const startX = this.boardCenterX - totalW / 2 + this.cellSize / 2;
      const startY = this.boardCenterY - totalH / 2 + this.cellSize / 2;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.cells[r]?.[c];
          if (!cell) continue;
          cell.x = startX + c * (this.cellSize + this.cellGap);
          cell.y = startY + r * (this.cellSize + this.cellGap);
          cell.container.setPosition(cell.x, cell.y);
          cell.hitZone.setSize(this.cellSize, this.cellSize);
          const fontSize = this.cellSize < 58 ? "9px" : "11px";
          cell.labelText.setFontSize(fontSize);
          cell.labelText.setPosition(0, this.cellSize * 0.37);
        }
      }
    }
    syncBoard() {
      if (!this.sim || this.cells.length === 0) return;
      const selectedDraft = this.sim.getSelectedDraft();
      const playing = this.sim.screen === "playing";
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const node = this.sim.grid[r][c];
          const cell = this.cells[r][c];
          const hab = HABITAT_INFO[node.habitat];
          const isValidTarget = playing && selectedDraft !== null && this.sim.canPlace(selectedDraft.speciesId, r, c);
          cell.plateGfx.clear();
          const half = this.cellSize * 0.48;
          const radius = Math.max(8, this.cellSize * 0.18);
          cell.plateGfx.fillStyle(399645, 0.42);
          cell.plateGfx.fillRoundedRect(-half, -half + 3, half * 2, half * 2, radius);
          const fillAlpha = node.speciesId ? 0.82 : isValidTarget ? 0.72 : 0.56;
          cell.plateGfx.fillStyle(hab.fillColor, fillAlpha);
          cell.plateGfx.fillRoundedRect(-half, -half, half * 2, half * 2, radius);
          const borderColor = node.bleachingStress ? 16486972 : isValidTarget ? 16765286 : hab.borderColor;
          const borderW = isValidTarget ? 3 : 2;
          cell.plateGfx.lineStyle(borderW, borderColor, isValidTarget ? 0.98 : 0.72);
          cell.plateGfx.strokeRoundedRect(-half, -half, half * 2, half * 2, radius);
          if (!node.speciesId) {
            cell.labelText.setText(hab.label).setVisible(true);
          } else {
            cell.labelText.setVisible(false);
          }
          if (node.speciesId) {
            const def = SPECIES_DB[node.speciesId];
            if (!cell.sprite) {
              cell.sprite = this.add.image(0, -2, def.spriteKey).setOrigin(0.5, 0.5);
              cell.container.addAt(cell.sprite, 2);
            } else if (cell.sprite.texture.key !== def.spriteKey) {
              cell.sprite.setTexture(def.spriteKey);
            }
            const targetSpritePx = this.cellSize * 0.72;
            const baseScale = targetSpritePx / 256;
            cell.sprite.setScale(baseScale).setVisible(true);
            cell.sprite.setData("baseScale", baseScale);
          } else if (cell.sprite) {
            cell.sprite.setVisible(false);
          }
          this.drawVitalityRing(cell, node.speciesId, node.vitality, node.maxVitality);
        }
      }
    }
    drawVitalityRing(cell, speciesId, vitality, maxVitality) {
      cell.ringGfx.clear();
      if (!speciesId) return;
      const r = this.cellSize * 0.4;
      const pct = Math.max(0, Math.min(1, vitality / Math.max(1, maxVitality)));
      const strokeW = Math.max(3, this.cellSize * 0.06);
      cell.ringGfx.lineStyle(strokeW, 597281, 0.65);
      cell.ringGfx.beginPath();
      cell.ringGfx.arc(0, -1, r, 0, Math.PI * 2);
      cell.ringGfx.strokePath();
      let color = 4906624;
      if (speciesId === "invasive") {
        color = 15680580;
      } else if (pct < 0.35) {
        color = 16007006;
      } else if (pct < 0.65) {
        color = 16498468;
      }
      cell.ringGfx.lineStyle(strokeW, color, 0.95);
      cell.ringGfx.beginPath();
      cell.ringGfx.arc(0, -1, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct, false);
      cell.ringGfx.strokePath();
    }
    playPlacementEffects(row, col, result) {
      const cell = this.cells[row]?.[col];
      if (cell && cell.sprite) {
        const baseScale = cell.sprite.getData("baseScale") || 0.25;
        cell.sprite.setScale(baseScale * 0.35);
        this.tweens.add({
          targets: cell.sprite,
          scale: baseScale,
          duration: 240,
          ease: "Back.easeOut"
        });
      }
      for (let i = 0; i < result.pulses.length; i++) {
        this.spawnPulse(result.pulses[i], i * 45);
      }
      if (result.collapses.length > 0) {
        this.cameras.main.shake(260, 8e-3);
      }
      this.syncBoard();
    }
    spawnPulse(pulse, delayMs = 0) {
      const cell = this.cells[pulse.row]?.[pulse.col];
      if (!cell) return;
      const label = pulse.subText ? `${pulse.text} ${pulse.subText}` : pulse.text;
      const textObj = this.add.text(cell.x, cell.y - this.cellSize * 0.15, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: this.cellSize < 60 ? "14px" : "18px",
        color: pulse.color,
        stroke: "#0a1f22",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(40).setAlpha(0);
      this.tweens.add({
        targets: textObj,
        y: cell.y - this.cellSize * 0.78,
        alpha: { from: 1, to: 0 },
        scale: { from: 0.85, to: 1.15 },
        delay: delayMs,
        duration: 980,
        ease: "Cubic.easeOut",
        onComplete: () => textObj.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsedSec += dt;
      this.renderAmbient(dt);
      this.renderSpritesIdle();
      this.renderLinks();
      this.renderHoverPreview();
      this.renderWeather(dt);
    }
    renderAmbient(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.ambientGfx.clear();
      for (const m of this.motes) {
        m.y -= m.speed * dt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        const px = m.x * w + Math.sin(this.elapsedSec * 1.4 + m.phase) * 14;
        const py = m.y * h;
        const alpha = 0.14 + 0.12 * Math.sin(this.elapsedSec * 2.1 + m.phase);
        const color = m.x < 0.5 ? 10221311 : 16707722;
        this.ambientGfx.fillStyle(color, alpha);
        this.ambientGfx.fillCircle(px, py, m.radius);
      }
    }
    renderSpritesIdle() {
      if (!this.sim) return;
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.cells[r]?.[c];
          if (!cell || !cell.sprite || !cell.sprite.visible) continue;
          const phase = r * 1.1 + c * 0.8;
          cell.sprite.y = -2 + Math.sin(this.elapsedSec * 2.6 + phase) * 2.2;
        }
      }
    }
    renderLinks() {
      this.linkGfx.clear();
      if (!this.sim) return;
      for (const link of this.sim.activeLinks) {
        this.drawLinkTether(this.linkGfx, link, 0.85, false);
      }
    }
    renderHoverPreview() {
      this.previewGfx.clear();
      if (!this.sim || this.sim.screen !== "playing" || !this.hoveredCell) return;
      const slot = this.sim.getSelectedDraft();
      if (!slot) return;
      const { row, col } = this.hoveredCell;
      if (!this.sim.canPlace(slot.speciesId, row, col)) return;
      const cell = this.cells[row]?.[col];
      if (!cell) return;
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsedSec * 6);
      const half = this.cellSize * 0.5;
      this.previewGfx.lineStyle(3.5, 16765286, pulse);
      this.previewGfx.strokeRoundedRect(
        cell.x - half,
        cell.y - half,
        half * 2,
        half * 2,
        Math.max(8, this.cellSize * 0.18)
      );
      const previewLinks = this.sim.previewPlacement(slot.speciesId, row, col);
      for (const link of previewLinks) {
        this.drawLinkTether(this.previewGfx, link, 0.95, true);
      }
    }
    drawLinkTether(gfx, link, alpha, isPreview) {
      const a = this.cells[link.r1]?.[link.c1];
      const b = this.cells[link.r2]?.[link.c2];
      if (!a || !b) return;
      let color = 4906624;
      if (link.type === "commensalism") color = 6333946;
      else if (link.type === "parasitism") color = 16007006;
      else if (link.type === "biocontrol") color = 3003583;
      else if (link.type === "competition") color = 16486972;
      const pulse = 0.72 + 0.28 * Math.sin(this.elapsedSec * (isPreview ? 7 : 4));
      const width = isPreview ? 5 : 4;
      gfx.lineStyle(width + 4, color, alpha * 0.28 * pulse);
      gfx.beginPath();
      gfx.moveTo(a.x, a.y);
      gfx.lineTo(b.x, b.y);
      gfx.strokePath();
      gfx.lineStyle(width, color, alpha * pulse);
      gfx.beginPath();
      gfx.moveTo(a.x, a.y);
      gfx.lineTo(b.x, b.y);
      gfx.strokePath();
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      gfx.fillStyle(729638, 0.92);
      gfx.fillCircle(mx, my, isPreview ? 7 : 6);
      gfx.fillStyle(color, 1);
      gfx.fillCircle(mx, my, isPreview ? 4.5 : 3.5);
    }
    renderWeather(dt) {
      this.weatherGfx.clear();
      if (!this.sim) return;
      const ev = this.sim.eventState.active;
      if (ev === "none") return;
      const w = this.scale.width;
      const h = this.scale.height;
      if (ev === "nutrient_bloom") {
        for (const d of this.weatherDrops) {
          d.y -= d.speed * 0.14 * dt;
          if (d.y < 0) {
            d.y = 1;
            d.x = Math.random();
          }
          this.weatherGfx.fillStyle(8843180, 0.38);
          this.weatherGfx.fillCircle(d.x * w, d.y * h, 3.5);
        }
      } else if (ev === "coral_bleaching") {
        const pulse = 0.1 + 0.05 * Math.sin(this.elapsedSec * 3.5);
        this.weatherGfx.fillStyle(16347926, pulse);
        this.weatherGfx.fillRect(0, 0, w * 0.55, h);
      } else if (ev === "monsoon_flood") {
        this.weatherGfx.lineStyle(2, 12248829, 0.42);
        for (const d of this.weatherDrops) {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.25 * dt;
          if (d.y > 1) {
            d.y = 0;
            d.x = Math.random();
          }
          if (d.x < 0) d.x = 1;
          const px = d.x * w;
          const py = d.y * h;
          this.weatherGfx.beginPath();
          this.weatherGfx.moveTo(px, py);
          this.weatherGfx.lineTo(px - d.size * 0.35, py + d.size);
          this.weatherGfx.strokePath();
        }
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    sim;
    audio;
    callbacks;
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    scoreEl = document.getElementById("hud-score");
    turnEl = document.getElementById("hud-turn");
    bestEl = document.getElementById("hud-best");
    eventBanner = document.getElementById("event-banner");
    eventBadge = document.getElementById("event-badge");
    eventText = document.getElementById("event-text");
    draftCardsEl = document.getElementById("draft-cards");
    deckSubEl = document.getElementById("deck-sub");
    apexBox = document.getElementById("apex-box");
    apexPctEl = document.getElementById("apex-pct");
    apexFillEl = document.getElementById("apex-bar-fill");
    btnStart = document.getElementById("btn-start");
    btnPlayAgain = document.getElementById("btn-play-again");
    btnRestart = document.getElementById("btn-restart");
    btnMute = document.getElementById("btn-mute");
    btnDeck = document.getElementById("btn-deck");
    summaryBadge = document.getElementById("summary-badge");
    summaryTitle = document.getElementById("summary-title");
    summaryDesc = document.getElementById("summary-desc");
    sumScore = document.getElementById("sum-score");
    sumBest = document.getElementById("sum-best");
    sumMutual = document.getElementById("sum-mutual");
    sumCleaned = document.getElementById("sum-cleaned");
    constructor(sim, audio, callbacks) {
      this.sim = sim;
      this.audio = audio;
      this.callbacks = callbacks;
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click");
        this.callbacks.onStart();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click");
        this.callbacks.onRestart();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click");
        this.callbacks.onRestart();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.btnDeck.addEventListener("click", () => {
        this.audio.unlock();
        this.callbacks.onRefreshDeck();
      });
      this.apexBox.addEventListener("click", () => {
        this.audio.unlock();
        this.callbacks.onClaimApex();
      });
    }
    sync() {
      const isTitle = this.sim.screen === "title";
      const isOver = this.sim.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.gameoverOverlay.classList.toggle("hidden", !isOver);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.hudBottom.classList.toggle("hidden", isTitle || isOver);
      this.scoreEl.textContent = String(this.sim.score);
      this.turnEl.textContent = `${Math.min(this.sim.turn, MAX_TURNS)} / ${MAX_TURNS}`;
      this.bestEl.textContent = String(this.sim.highScore);
      this.syncEventBanner();
      this.syncDraftDock();
      if (isOver) {
        this.syncSummary();
      }
    }
    syncEventBanner() {
      const ev = this.sim.eventState;
      this.eventBanner.classList.remove("event-bloom", "event-bleaching", "event-monsoon");
      if (ev.active !== "none") {
        const info = this.describeEvent(ev.active);
        this.eventBanner.classList.add(info.cssClass);
        this.eventBadge.textContent = `ACTIVE (${ev.activeTurnsLeft}T)`;
        this.eventText.innerHTML = `<strong>${info.title}</strong>: ${info.desc}`;
        return;
      }
      if (ev.upcoming !== "none") {
        const info = this.describeEvent(ev.upcoming);
        this.eventBadge.textContent = `IN ${ev.turnsUntilUpcoming} TURN${ev.turnsUntilUpcoming === 1 ? "" : "S"}`;
        this.eventText.innerHTML = `<strong>${info.title}</strong>: ${info.desc}`;
        return;
      }
      this.eventBadge.textContent = "CALM SEAS";
      this.eventText.innerHTML = "<strong>Final Stretch</strong>: Maximize healthy pairs!";
    }
    describeEvent(type) {
      switch (type) {
        case "nutrient_bloom":
          return {
            title: "Nutrient Bloom",
            desc: "2\xD7 points for active Mutualism (+/+)!",
            cssClass: "event-bloom"
          };
        case "coral_bleaching":
          return {
            title: "Coral Bleaching",
            desc: "Pair reef nodes or use heat-tolerant fish!",
            cssClass: "event-bleaching"
          };
        case "monsoon_flood":
          return {
            title: "Monsoon Flood",
            desc: "Flushes weak (<48) tokens & reshuffles open tiles!",
            cssClass: "event-monsoon"
          };
        default:
          return { title: "Tropical Breeze", desc: "Ecosystem stable.", cssClass: "" };
      }
    }
    syncDraftDock() {
      this.draftCardsEl.innerHTML = "";
      this.sim.draft.forEach((slot, idx) => {
        const def = SPECIES_DB[slot.speciesId];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "draft-card";
        if (idx === this.sim.selectedDraftIndex) card.classList.add("selected");
        if (def.isApex) card.classList.add("apex-card");
        if (def.isParasite) card.classList.add("parasite-card");
        const biomeLabel = def.biome === "reef" ? "Reef" : "Canopy";
        const biomeCls = def.biome === "reef" ? "biome-reef" : "biome-land";
        card.innerHTML = `
        <div class="card-top-row">
          <span class="card-biome-pill ${biomeCls}">${biomeLabel}</span>
          <span class="card-role-pill role-${def.roleClass}">${def.roleLabel}</span>
        </div>
        <img class="card-thumb" src="assets/sprites/${def.spriteKey}.png" alt="${def.name}">
        <div class="card-name">${def.name}</div>
        <div class="card-hint">${def.hint}</div>
      `;
        card.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click");
          this.callbacks.onSelectDraft(idx);
        });
        this.draftCardsEl.appendChild(card);
      });
      const refreshLabel = this.sim.freeRefreshAvailable ? "Free Refresh" : "Refresh (-10)";
      this.deckSubEl.textContent = `${refreshLabel} (${this.sim.deck.length})`;
      const pct = Math.min(100, Math.round(this.sim.apexMeter));
      this.apexPctEl.textContent = pct >= 100 ? "READY!" : `${pct}%`;
      this.apexFillEl.style.width = `${pct}%`;
      this.apexBox.classList.toggle("ready", pct >= 100);
    }
    syncSummary() {
      const collapsedOut = this.sim.collapses >= MAX_COLLAPSES;
      if (collapsedOut) {
        this.summaryBadge.textContent = "Ecosystem Collapse";
        this.summaryTitle.textContent = "Invasive Takeover!";
        this.summaryDesc.textContent = "Too many habitats collapsed under unchecked stress. Pair Cleaner species beside parasites and summon Apex protectors next run!";
      } else if (this.sim.score >= 800) {
        this.summaryBadge.textContent = "Master Ecologist";
        this.summaryTitle.textContent = "Radiant Symbiosis!";
        this.summaryDesc.textContent = "Your tropical reef and rainforest canopy are flourishing with balanced mutualism, commensalism, and biocontrol.";
      } else {
        this.summaryBadge.textContent = "Expedition Complete";
        this.summaryTitle.textContent = "Thriving Habitat!";
        this.summaryDesc.textContent = "Great field work! Chain more Mutualism (+/+) pairs during Nutrient Blooms to unlock Apex anchors even faster.";
      }
      this.sumScore.textContent = String(this.sim.score);
      this.sumBest.textContent = String(this.sim.highScore);
      this.sumMutual.textContent = String(this.sim.mutualisms);
      this.sumCleaned.textContent = String(this.sim.parasitesCleaned);
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const sim = new EcoSimulation();
    const audio = new AudioManager();
    const scene = new DioramaScene();
    void loadLifetimeRecords().then((records) => {
      if (records.highScore > sim.highScore) {
        sim.highScore = records.highScore;
        hud.sync();
        syncWindowState();
      }
    });
    const handlePlaceAt = (row, col) => {
      audio.unlock();
      const res = sim.placeSelectedAt(row, col);
      if (!res.success) return false;
      audio.play("place");
      if (res.collapses.length > 0) {
        audio.play("collapse");
      } else if (res.apexUnlocked) {
        audio.play("apex");
      } else if (res.links.some((l) => l.type === "biocontrol")) {
        audio.play("cleaner");
      } else if (res.links.some((l) => l.type === "mutualism")) {
        audio.play("mutualism");
      } else if (res.links.some((l) => l.type === "commensalism")) {
        audio.play("commensalism");
      } else if (res.links.some((l) => l.type === "parasitism")) {
        audio.play("parasite");
      }
      if (res.eventTriggered) {
        audio.play("event");
      }
      scene.playPlacementEffects(row, col, res);
      hud.sync();
      syncWindowState();
      if (sim.screen === "gameover" || sim.score >= sim.highScore) {
        void saveLifetimeRecords({
          highScore: sim.highScore,
          bestMutualisms: sim.mutualisms
        });
      }
      return true;
    };
    scene.bindController(sim, (row, col) => {
      handlePlaceAt(row, col);
    });
    const hud = new HudController(sim, audio, {
      onStart: () => {
        sim.reset(true);
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      },
      onRestart: () => {
        sim.reset(true);
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      },
      onSelectDraft: (index) => {
        sim.selectDraft(index);
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      },
      onRefreshDeck: () => {
        const { refreshed } = sim.refreshDraftFromDeck();
        if (refreshed) {
          audio.play("ui_click");
          scene.syncBoard();
          hud.sync();
          syncWindowState();
        }
      },
      onClaimApex: () => {
        const unlocked = sim.claimApexIfReady();
        if (unlocked) {
          audio.play("apex");
          scene.syncBoard();
          hud.sync();
          syncWindowState();
        }
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0d3b46",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      if (sim.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        audio.unlock();
        audio.play("ui_click");
        sim.reset(true);
        scene.syncBoard();
        hud.sync();
        syncWindowState();
        return;
      }
      if (sim.screen === "playing") {
        if (e.key >= "1" && e.key <= "4") {
          const idx = Number(e.key) - 1;
          sim.selectDraft(idx);
          audio.unlock();
          audio.play("ui_click");
          scene.syncBoard();
          hud.sync();
          syncWindowState();
        } else if (e.key.toLowerCase() === "d") {
          audio.unlock();
          const { refreshed } = sim.refreshDraftFromDeck();
          if (refreshed) {
            audio.play("ui_click");
            scene.syncBoard();
            hud.sync();
            syncWindowState();
          }
        } else if (e.key.toLowerCase() === "a") {
          audio.unlock();
          if (sim.claimApexIfReady()) {
            audio.play("apex");
            scene.syncBoard();
            hud.sync();
            syncWindowState();
          }
        }
      }
      if (e.key.toLowerCase() === "m") {
        audio.unlock();
        const muted = audio.toggleMute();
        const btnMute = document.getElementById("btn-mute");
        if (btnMute) btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      }
    });
    const gameState = {
      screen: sim.screen,
      score: sim.score,
      highScore: sim.highScore,
      turn: sim.turn,
      maxTurns: MAX_TURNS,
      lives: MAX_COLLAPSES - sim.collapses,
      collapses: sim.collapses,
      mutualisms: sim.mutualisms,
      commensalisms: sim.commensalisms,
      parasitesCleaned: sim.parasitesCleaned,
      apexMeter: sim.apexMeter,
      activeEvent: sim.eventState.active,
      selectedDraftIndex: sim.selectedDraftIndex,
      occupiedCount: sim.countOccupied(),
      player: { x: 0, y: 0 }
    };
    function syncWindowState() {
      gameState.screen = sim.screen;
      gameState.score = sim.score;
      gameState.highScore = sim.highScore;
      gameState.turn = sim.turn;
      gameState.lives = Math.max(0, MAX_COLLAPSES - sim.collapses);
      gameState.collapses = sim.collapses;
      gameState.mutualisms = sim.mutualisms;
      gameState.commensalisms = sim.commensalisms;
      gameState.parasitesCleaned = sim.parasitesCleaned;
      gameState.apexMeter = sim.apexMeter;
      gameState.activeEvent = sim.eventState.active;
      gameState.selectedDraftIndex = sim.selectedDraftIndex;
      gameState.occupiedCount = sim.countOccupied();
    }
    window.game = {
      state: gameState,
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          game.step(performance.now() + i * 16.6667, 16.6667);
        }
        syncWindowState();
      },
      pause: () => {
        game.scene.pause("DioramaScene");
      },
      resume: () => {
        game.scene.resume("DioramaScene");
      },
      startGame: () => {
        sim.reset(true);
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      },
      placeSelectedAt: (row, col) => handlePlaceAt(row, col)
    };
    hud.sync();
    syncWindowState();
  }
  void boot();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXpLTFlHTS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9EaW9yYW1hU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvZWNvbG9neS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkTGlmZXRpbWVSZWNvcmRzLCBzYXZlTGlmZXRpbWVSZWNvcmRzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBEaW9yYW1hU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EaW9yYW1hU2NlbmUnO1xuaW1wb3J0IHsgRWNvU2ltdWxhdGlvbiwgTUFYX0NPTExBUFNFUywgTUFYX1RVUk5TIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIENvbnRpbnVlIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgY2hlY2sgZmFpbHNcbiAgfVxuXG4gIGNvbnN0IHNpbSA9IG5ldyBFY29TaW11bGF0aW9uKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBEaW9yYW1hU2NlbmUoKTtcblxuICAvLyBIeWRyYXRlIGxpZmV0aW1lIGJlc3Qgc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBpbml0aWFsIHJlbmRlclxuICB2b2lkIGxvYWRMaWZldGltZVJlY29yZHMoKS50aGVuKChyZWNvcmRzKSA9PiB7XG4gICAgaWYgKHJlY29yZHMuaGlnaFNjb3JlID4gc2ltLmhpZ2hTY29yZSkge1xuICAgICAgc2ltLmhpZ2hTY29yZSA9IHJlY29yZHMuaGlnaFNjb3JlO1xuICAgICAgaHVkLnN5bmMoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaGFuZGxlUGxhY2VBdCA9IChyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBjb25zdCByZXMgPSBzaW0ucGxhY2VTZWxlY3RlZEF0KHJvdywgY29sKTtcbiAgICBpZiAoIXJlcy5zdWNjZXNzKSByZXR1cm4gZmFsc2U7XG5cbiAgICBhdWRpby5wbGF5KCdwbGFjZScpO1xuXG4gICAgaWYgKHJlcy5jb2xsYXBzZXMubGVuZ3RoID4gMCkge1xuICAgICAgYXVkaW8ucGxheSgnY29sbGFwc2UnKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5hcGV4VW5sb2NrZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2FwZXgnKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5saW5rcy5zb21lKChsKSA9PiBsLnR5cGUgPT09ICdiaW9jb250cm9sJykpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsZWFuZXInKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5saW5rcy5zb21lKChsKSA9PiBsLnR5cGUgPT09ICdtdXR1YWxpc20nKSkge1xuICAgICAgYXVkaW8ucGxheSgnbXV0dWFsaXNtJyk7XG4gICAgfSBlbHNlIGlmIChyZXMubGlua3Muc29tZSgobCkgPT4gbC50eXBlID09PSAnY29tbWVuc2FsaXNtJykpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NvbW1lbnNhbGlzbScpO1xuICAgIH0gZWxzZSBpZiAocmVzLmxpbmtzLnNvbWUoKGwpID0+IGwudHlwZSA9PT0gJ3BhcmFzaXRpc20nKSkge1xuICAgICAgYXVkaW8ucGxheSgncGFyYXNpdGUnKTtcbiAgICB9XG5cbiAgICBpZiAocmVzLmV2ZW50VHJpZ2dlcmVkKSB7XG4gICAgICBhdWRpby5wbGF5KCdldmVudCcpO1xuICAgIH1cblxuICAgIHNjZW5lLnBsYXlQbGFjZW1lbnRFZmZlY3RzKHJvdywgY29sLCByZXMpO1xuICAgIGh1ZC5zeW5jKCk7XG4gICAgc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCBzaW0uc2NvcmUgPj0gc2ltLmhpZ2hTY29yZSkge1xuICAgICAgdm9pZCBzYXZlTGlmZXRpbWVSZWNvcmRzKHtcbiAgICAgICAgaGlnaFNjb3JlOiBzaW0uaGlnaFNjb3JlLFxuICAgICAgICBiZXN0TXV0dWFsaXNtczogc2ltLm11dHVhbGlzbXMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfTtcblxuICBzY2VuZS5iaW5kQ29udHJvbGxlcihzaW0sIChyb3csIGNvbCkgPT4ge1xuICAgIGhhbmRsZVBsYWNlQXQocm93LCBjb2wpO1xuICB9KTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIGF1ZGlvLCB7XG4gICAgb25TdGFydDogKCkgPT4ge1xuICAgICAgc2ltLnJlc2V0KHRydWUpO1xuICAgICAgc2NlbmUuc3luY0JvYXJkKCk7XG4gICAgICBodWQuc3luYygpO1xuICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSxcbiAgICBvblJlc3RhcnQ6ICgpID0+IHtcbiAgICAgIHNpbS5yZXNldCh0cnVlKTtcbiAgICAgIHNjZW5lLnN5bmNCb2FyZCgpO1xuICAgICAgaHVkLnN5bmMoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25TZWxlY3REcmFmdDogKGluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgIHNpbS5zZWxlY3REcmFmdChpbmRleCk7XG4gICAgICBzY2VuZS5zeW5jQm9hcmQoKTtcbiAgICAgIGh1ZC5zeW5jKCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICB9LFxuICAgIG9uUmVmcmVzaERlY2s6ICgpID0+IHtcbiAgICAgIGNvbnN0IHsgcmVmcmVzaGVkIH0gPSBzaW0ucmVmcmVzaERyYWZ0RnJvbURlY2soKTtcbiAgICAgIGlmIChyZWZyZXNoZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgc2NlbmUuc3luY0JvYXJkKCk7XG4gICAgICAgIGh1ZC5zeW5jKCk7XG4gICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25DbGFpbUFwZXg6ICgpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc2ltLmNsYWltQXBleElmUmVhZHkoKTtcbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBhdWRpby5wbGF5KCdhcGV4Jyk7XG4gICAgICAgIHNjZW5lLnN5bmNCb2FyZCgpO1xuICAgICAgICBodWQuc3luYygpO1xuICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwZDNiNDYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIFdlYkdMIGNvbnRleHQgbG9zcyByZXNpbGllbmNlXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgcGxheWVyc1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNpbS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICBzaW0ucmVzZXQodHJ1ZSk7XG4gICAgICBzY2VuZS5zeW5jQm9hcmQoKTtcbiAgICAgIGh1ZC5zeW5jKCk7XG4gICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc0Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgc2ltLnNlbGVjdERyYWZ0KGlkeCk7XG4gICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBzY2VuZS5zeW5jQm9hcmQoKTtcbiAgICAgICAgaHVkLnN5bmMoKTtcbiAgICAgICAgc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdkJykge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgeyByZWZyZXNoZWQgfSA9IHNpbS5yZWZyZXNoRHJhZnRGcm9tRGVjaygpO1xuICAgICAgICBpZiAocmVmcmVzaGVkKSB7XG4gICAgICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgICBzY2VuZS5zeW5jQm9hcmQoKTtcbiAgICAgICAgICBodWQuc3luYygpO1xuICAgICAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdhJykge1xuICAgICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgICAgaWYgKHNpbS5jbGFpbUFwZXhJZlJlYWR5KCkpIHtcbiAgICAgICAgICBhdWRpby5wbGF5KCdhcGV4Jyk7XG4gICAgICAgICAgc2NlbmUuc3luY0JvYXJkKCk7XG4gICAgICAgICAgaHVkLnN5bmMoKTtcbiAgICAgICAgICBzeW5jV2luZG93U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBjb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk7XG4gICAgICBpZiAoYnRuTXV0ZSkgYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWVTdGF0ZTogR2FtZUhhbmRsZVN0YXRlID0ge1xuICAgIHNjcmVlbjogc2ltLnNjcmVlbixcbiAgICBzY29yZTogc2ltLnNjb3JlLFxuICAgIGhpZ2hTY29yZTogc2ltLmhpZ2hTY29yZSxcbiAgICB0dXJuOiBzaW0udHVybixcbiAgICBtYXhUdXJuczogTUFYX1RVUk5TLFxuICAgIGxpdmVzOiBNQVhfQ09MTEFQU0VTIC0gc2ltLmNvbGxhcHNlcyxcbiAgICBjb2xsYXBzZXM6IHNpbS5jb2xsYXBzZXMsXG4gICAgbXV0dWFsaXNtczogc2ltLm11dHVhbGlzbXMsXG4gICAgY29tbWVuc2FsaXNtczogc2ltLmNvbW1lbnNhbGlzbXMsXG4gICAgcGFyYXNpdGVzQ2xlYW5lZDogc2ltLnBhcmFzaXRlc0NsZWFuZWQsXG4gICAgYXBleE1ldGVyOiBzaW0uYXBleE1ldGVyLFxuICAgIGFjdGl2ZUV2ZW50OiBzaW0uZXZlbnRTdGF0ZS5hY3RpdmUsXG4gICAgc2VsZWN0ZWREcmFmdEluZGV4OiBzaW0uc2VsZWN0ZWREcmFmdEluZGV4LFxuICAgIG9jY3VwaWVkQ291bnQ6IHNpbS5jb3VudE9jY3VwaWVkKCksXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfTtcblxuICBmdW5jdGlvbiBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgZ2FtZVN0YXRlLnNjcmVlbiA9IHNpbS5zY3JlZW47XG4gICAgZ2FtZVN0YXRlLnNjb3JlID0gc2ltLnNjb3JlO1xuICAgIGdhbWVTdGF0ZS5oaWdoU2NvcmUgPSBzaW0uaGlnaFNjb3JlO1xuICAgIGdhbWVTdGF0ZS50dXJuID0gc2ltLnR1cm47XG4gICAgZ2FtZVN0YXRlLmxpdmVzID0gTWF0aC5tYXgoMCwgTUFYX0NPTExBUFNFUyAtIHNpbS5jb2xsYXBzZXMpO1xuICAgIGdhbWVTdGF0ZS5jb2xsYXBzZXMgPSBzaW0uY29sbGFwc2VzO1xuICAgIGdhbWVTdGF0ZS5tdXR1YWxpc21zID0gc2ltLm11dHVhbGlzbXM7XG4gICAgZ2FtZVN0YXRlLmNvbW1lbnNhbGlzbXMgPSBzaW0uY29tbWVuc2FsaXNtcztcbiAgICBnYW1lU3RhdGUucGFyYXNpdGVzQ2xlYW5lZCA9IHNpbS5wYXJhc2l0ZXNDbGVhbmVkO1xuICAgIGdhbWVTdGF0ZS5hcGV4TWV0ZXIgPSBzaW0uYXBleE1ldGVyO1xuICAgIGdhbWVTdGF0ZS5hY3RpdmVFdmVudCA9IHNpbS5ldmVudFN0YXRlLmFjdGl2ZTtcbiAgICBnYW1lU3RhdGUuc2VsZWN0ZWREcmFmdEluZGV4ID0gc2ltLnNlbGVjdGVkRHJhZnRJbmRleDtcbiAgICBnYW1lU3RhdGUub2NjdXBpZWRDb3VudCA9IHNpbS5jb3VudE9jY3VwaWVkKCk7XG4gIH1cblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogZ2FtZVN0YXRlLFxuICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWUuc3RlcChwZXJmb3JtYW5jZS5ub3coKSArIGkgKiAxNi42NjY3LCAxNi42NjY3KTtcbiAgICAgIH1cbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2U6ICgpID0+IHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ0Rpb3JhbWFTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnRGlvcmFtYVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgIHNpbS5yZXNldCh0cnVlKTtcbiAgICAgIHNjZW5lLnN5bmNCb2FyZCgpO1xuICAgICAgaHVkLnN5bmMoKTtcbiAgICAgIHN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGxhY2VTZWxlY3RlZEF0OiAocm93OiBudW1iZXIsIGNvbDogbnVtYmVyKSA9PiBoYW5kbGVQbGFjZUF0KHJvdywgY29sKSxcbiAgfTtcblxuICBodWQuc3luYygpO1xuICBzeW5jV2luZG93U3RhdGUoKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGxhY2UnXG4gIHwgJ211dHVhbGlzbSdcbiAgfCAnY29tbWVuc2FsaXNtJ1xuICB8ICdwYXJhc2l0ZSdcbiAgfCAnY2xlYW5lcidcbiAgfCAnY29sbGFwc2UnXG4gIHwgJ2FwZXgnXG4gIHwgJ2V2ZW50J1xuICB8ICd1aV9jbGljayc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4S2V5LCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL3Ryb3BpY2FsX3RoZW1lLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBrZXlzOiBTZnhLZXlbXSA9IFtcbiAgICAgICdwbGFjZScsXG4gICAgICAnbXV0dWFsaXNtJyxcbiAgICAgICdjb21tZW5zYWxpc20nLFxuICAgICAgJ3BhcmFzaXRlJyxcbiAgICAgICdjbGVhbmVyJyxcbiAgICAgICdjb2xsYXBzZScsXG4gICAgICAnYXBleCcsXG4gICAgICAnZXZlbnQnLFxuICAgICAgJ3VpX2NsaWNrJyxcbiAgICBdO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIGtleXMpIHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2Bhc3NldHMvYXVkaW8vJHtrZXl9LndhdmBdLFxuICAgICAgICB2b2x1bWU6IGtleSA9PT0gJ3VpX2NsaWNrJyA/IDAuMzUgOiAwLjU1LFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIEhvd2xlci5jdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzIGluIGhlYWRsZXNzIGNvbnRleHRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNmeFtrZXldPy5wbGF5KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oYHN5bWJpb3Npc18ke2tleX1gKTtcbiAgICBpZiAocmF3ICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCB1c2UgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cbiAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmhhcyhrZXkpID8gKG1lbW9yeUZhbGxiYWNrLmdldChrZXkpIGFzIFQpIDogZGVmYXVsdFZhbHVlO1xufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oYHN5bWJpb3Npc18ke2tleX1gLCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbnNpZGUgc2FuZGJveGVkIGlmcmFtZXNcbiAgfVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIExpZmV0aW1lUmVjb3JkcyB7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBiZXN0TXV0dWFsaXNtczogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IExpZmV0aW1lUmVjb3JkcyA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0TXV0dWFsaXNtczogMCxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkTGlmZXRpbWVSZWNvcmRzKCk6IFByb21pc2U8TGlmZXRpbWVSZWNvcmRzPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaGlnaFNjb3JlID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8bnVtYmVyPignaGlnaF9zY29yZScsIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudW1iZXI+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoMCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBjb25zdCBiZXN0TXV0dWFsaXNtcyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PG51bWJlcj4oJ2Jlc3RfbXV0dWFsaXNtcycsIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudW1iZXI+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoMCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShoaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgaGlnaFNjb3JlKSA6IDAsXG4gICAgICAgIGJlc3RNdXR1YWxpc21zOiBOdW1iZXIuaXNGaW5pdGUoYmVzdE11dHVhbGlzbXMpID8gTWF0aC5tYXgoMCwgYmVzdE11dHVhbGlzbXMpIDogMCxcbiAgICAgIH07XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBoaWdoU2NvcmU6IE51bWJlcihyZWFkTG9jYWxGYWxsYmFjaygnaGlnaF9zY29yZScsIDApKSB8fCAwLFxuICAgIGJlc3RNdXR1YWxpc21zOiBOdW1iZXIocmVhZExvY2FsRmFsbGJhY2soJ2Jlc3RfbXV0dWFsaXNtcycsIDApKSB8fCAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUxpZmV0aW1lUmVjb3JkcyhyZWNvcmRzOiBMaWZldGltZVJlY29yZHMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2FmZUhpZ2ggPSBOdW1iZXIuaXNGaW5pdGUocmVjb3Jkcy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChyZWNvcmRzLmhpZ2hTY29yZSkpIDogMDtcbiAgY29uc3Qgc2FmZU11dCA9IE51bWJlci5pc0Zpbml0ZShyZWNvcmRzLmJlc3RNdXR1YWxpc21zKVxuICAgID8gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChyZWNvcmRzLmJlc3RNdXR1YWxpc21zKSlcbiAgICA6IDA7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoJ2hpZ2hfc2NvcmUnLCBzYWZlSGlnaCk7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldCgnYmVzdF9tdXR1YWxpc21zJywgc2FmZU11dCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWxcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjaygnaGlnaF9zY29yZScsIHNhZmVIaWdoKTtcbiAgd3JpdGVMb2NhbEZhbGxiYWNrKCdiZXN0X211dHVhbGlzbXMnLCBzYWZlTXV0KTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBIQUJJVEFUX0lORk8sIFNQRUNJRVNfREIgfSBmcm9tICcuLi9kYXRhL2Vjb2xvZ3knO1xuaW1wb3J0IHsgRWNvU2ltdWxhdGlvbiwgR1JJRF9DT0xTLCBHUklEX1JPV1MgfSBmcm9tICcuLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEFjdGl2ZUxpbmssIEVudkV2ZW50VHlwZSwgUGxhY2VtZW50UmVzdWx0LCBQdWxzZUV2ZW50LCBTcGVjaWVzSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDZWxsVmlzdWFsIHtcbiAgcm93OiBudW1iZXI7XG4gIGNvbDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwbGF0ZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICByaW5nR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmV4cG9ydCBjbGFzcyBEaW9yYW1hU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEVjb1NpbXVsYXRpb247XG4gIHByaXZhdGUgb25Ob2RlQ2xpY2tlZCE6IChyb3c6IG51bWJlciwgY29sOiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFtYmllbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGlua0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmV2aWV3R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlYXRoZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VsbHM6IENlbGxWaXN1YWxbXVtdID0gW107XG5cbiAgcHJpdmF0ZSBib2FyZENlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgYm9hcmRDZW50ZXJZID0gMzYwO1xuICBwcml2YXRlIGNlbGxTaXplID0gODQ7XG4gIHByaXZhdGUgY2VsbEdhcCA9IDEwO1xuXG4gIHByaXZhdGUgaG92ZXJlZENlbGw6IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSB3ZWF0aGVyRHJvcHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHNpemU6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIG1vdGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBwaGFzZTogbnVtYmVyOyBzcGVlZDogbnVtYmVyOyByYWRpdXM6IG51bWJlciB9PiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGlvcmFtYVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kQ29udHJvbGxlcihcbiAgICBzaW06IEVjb1NpbXVsYXRpb24sXG4gICAgb25Ob2RlQ2xpY2tlZDogKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcikgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNpbSA9IHNpbTtcbiAgICB0aGlzLm9uTm9kZUNsaWNrZWQgPSBvbk5vZGVDbGlja2VkO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaW9yYW1hX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kaW9yYW1hX2JnLnBuZycpO1xuICAgIGNvbnN0IHNwZWNpZXNJZHMgPSBPYmplY3Qua2V5cyhTUEVDSUVTX0RCKSBhcyBTcGVjaWVzSWRbXTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIHNwZWNpZXNJZHMpIHtcbiAgICAgIGNvbnN0IGtleSA9IFNQRUNJRVNfREJbaWRdLnNwcml0ZUtleTtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShrZXksIGBhc3NldHMvc3ByaXRlcy8ke2tleX0ucG5nYCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyZWRDZWxsID0gbnVsbDtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuICAgIHRoaXMuY2VsbHMgPSBbXTtcblxuICAgIC8vIEZ1bGwtYmxlZWQgdHJvcGljYWwgZGlvcmFtYSBiYWNrZHJvcFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkaW9yYW1hX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCB3YXRlciBjYXVzdGljIHNoaW1tZXIgJiBkcmlmdGluZyBzdW4gbW90ZXNcbiAgICB0aGlzLmFtYmllbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBhbWJpZW50IHN1biBtb3RlcyAmIHJhaW4gcGFydGljbGVzXG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BlZWQ6IDAuMDE1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDIsXG4gICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMud2VhdGhlckRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLndlYXRoZXJEcm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgc2l6ZTogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgNXg1IGludGVyYWN0aXZlIGhhYml0YXQgbm9kZSBncmlkXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgY29uc3Qgcm93QXJyOiBDZWxsVmlzdWFsW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICAgICAgY29uc3QgcGxhdGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjb25zdCByaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgbGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAyNiwgJycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmN2U2JyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMwYjIyMjYnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUoMCwgMCwgODAsIDgwKVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkQ2VsbCA9IHsgcm93OiByLCBjb2w6IGMgfTtcbiAgICAgICAgfSk7XG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuaG92ZXJlZENlbGw/LnJvdyA9PT0gciAmJiB0aGlzLmhvdmVyZWRDZWxsPy5jb2wgPT09IGMpIHtcbiAgICAgICAgICAgIHRoaXMuaG92ZXJlZENlbGwgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuaG92ZXJlZENlbGwgPSB7IHJvdzogciwgY29sOiBjIH07XG4gICAgICAgICAgaWYgKHRoaXMub25Ob2RlQ2xpY2tlZCkge1xuICAgICAgICAgICAgdGhpcy5vbk5vZGVDbGlja2VkKHIsIGMpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgY29udGFpbmVyLmFkZChbcGxhdGVHZngsIHJpbmdHZngsIGxhYmVsVGV4dCwgaGl0Wm9uZV0pO1xuXG4gICAgICAgIHJvd0Fyci5wdXNoKHtcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgY29sOiBjLFxuICAgICAgICAgIHg6IDAsXG4gICAgICAgICAgeTogMCxcbiAgICAgICAgICBjb250YWluZXIsXG4gICAgICAgICAgcGxhdGVHZngsXG4gICAgICAgICAgcmluZ0dmeCxcbiAgICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgICAgc3ByaXRlOiBudWxsLFxuICAgICAgICAgIGhpdFpvbmUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5jZWxscy5wdXNoKHJvd0Fycik7XG4gICAgfVxuXG4gICAgLy8gTGluayB0ZXRoZXJzICYgcHJldmlldyBsYXllcnMgYWJvdmUgY2VsbCBwbGF0ZXMsIGJlbG93IGZsb2F0aW5nIHB1bHNlc1xuICAgIHRoaXMubGlua0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucHJldmlld0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMud2VhdGhlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dEJvYXJkKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jQm9hcmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRCb2FyZChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNCb2FyZCgpO1xuICB9XG5cbiAgcHVibGljIGxheW91dEJvYXJkKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UgfHwgd2lkdGggPD0gMCB8fCBoZWlnaHQgPD0gMCkgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgZnVsbCB2aWV3cG9ydCBjbGVhbmx5IHdpdGggZGlvcmFtYV9iZ1xuICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdkaW9yYW1hX2JnJykuZ2V0U291cmNlSW1hZ2UoKTtcbiAgICBjb25zdCBpbWdXID0gdGV4ID8gdGV4LndpZHRoIDogMjA0ODtcbiAgICBjb25zdCBpbWdIID0gdGV4ID8gdGV4LmhlaWdodCA6IDEwMjQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gaW1nVywgaGVpZ2h0IC8gaW1nSCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHNhZmUgdmVydGljYWwgem9uZXMgZm9yIHRvcCBIVUQgYW5kIGJvdHRvbSBMZWdlbmQgKyBEcmFmdCBEb2NrXG4gICAgY29uc3QgaXNTaG9ydExhbmRzY2FwZSA9IGhlaWdodCA8PSA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzU2hvcnRMYW5kc2NhcGUgPyA1NCA6IDgyO1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1Nob3J0TGFuZHNjYXBlID8gMTE4IDogMjIyO1xuICAgIGNvbnN0IHNpZGVTYWZlID0gTWF0aC5tYXgoMjAsIHdpZHRoICogMC4wNCk7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMjAsIHdpZHRoIC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIHRoaXMuY2VsbEdhcCA9IGlzU2hvcnRMYW5kc2NhcGUgPyA2IDogMTA7XG4gICAgY29uc3QgbWF4Q2VsbFcgPSAoYXZhaWxXIC0gdGhpcy5jZWxsR2FwICogKEdSSURfQ09MUyAtIDEpKSAvIEdSSURfQ09MUztcbiAgICBjb25zdCBtYXhDZWxsSCA9IChhdmFpbEggLSB0aGlzLmNlbGxHYXAgKiAoR1JJRF9ST1dTIC0gMSkpIC8gR1JJRF9ST1dTO1xuICAgIHRoaXMuY2VsbFNpemUgPSBNYXRoLm1heCg0MCwgTWF0aC5taW4oOTYsIE1hdGguZmxvb3IoTWF0aC5taW4obWF4Q2VsbFcsIG1heENlbGxIKSkpKTtcblxuICAgIGNvbnN0IHRvdGFsVyA9IHRoaXMuY2VsbFNpemUgKiBHUklEX0NPTFMgKyB0aGlzLmNlbGxHYXAgKiAoR1JJRF9DT0xTIC0gMSk7XG4gICAgY29uc3QgdG90YWxIID0gdGhpcy5jZWxsU2l6ZSAqIEdSSURfUk9XUyArIHRoaXMuY2VsbEdhcCAqIChHUklEX1JPV1MgLSAxKTtcblxuICAgIHRoaXMuYm9hcmRDZW50ZXJYID0gd2lkdGggLyAyO1xuICAgIHRoaXMuYm9hcmRDZW50ZXJZID0gdG9wU2FmZSArIGF2YWlsSCAvIDI7XG5cbiAgICBjb25zdCBzdGFydFggPSB0aGlzLmJvYXJkQ2VudGVyWCAtIHRvdGFsVyAvIDIgKyB0aGlzLmNlbGxTaXplIC8gMjtcbiAgICBjb25zdCBzdGFydFkgPSB0aGlzLmJvYXJkQ2VudGVyWSAtIHRvdGFsSCAvIDIgKyB0aGlzLmNlbGxTaXplIC8gMjtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuY2VsbHNbcl0/LltjXTtcbiAgICAgICAgaWYgKCFjZWxsKSBjb250aW51ZTtcbiAgICAgICAgY2VsbC54ID0gc3RhcnRYICsgYyAqICh0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwKTtcbiAgICAgICAgY2VsbC55ID0gc3RhcnRZICsgciAqICh0aGlzLmNlbGxTaXplICsgdGhpcy5jZWxsR2FwKTtcbiAgICAgICAgY2VsbC5jb250YWluZXIuc2V0UG9zaXRpb24oY2VsbC54LCBjZWxsLnkpO1xuICAgICAgICBjZWxsLmhpdFpvbmUuc2V0U2l6ZSh0aGlzLmNlbGxTaXplLCB0aGlzLmNlbGxTaXplKTtcbiAgICAgICAgY29uc3QgZm9udFNpemUgPSB0aGlzLmNlbGxTaXplIDwgNTggPyAnOXB4JyA6ICcxMXB4JztcbiAgICAgICAgY2VsbC5sYWJlbFRleHQuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgICAgICBjZWxsLmxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCB0aGlzLmNlbGxTaXplICogMC4zNyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNCb2FyZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltIHx8IHRoaXMuY2VsbHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzZWxlY3RlZERyYWZ0ID0gdGhpcy5zaW0uZ2V0U2VsZWN0ZWREcmFmdCgpO1xuICAgIGNvbnN0IHBsYXlpbmcgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJztcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuc2ltLmdyaWRbcl1bY107XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxzW3JdW2NdO1xuICAgICAgICBjb25zdCBoYWIgPSBIQUJJVEFUX0lORk9bbm9kZS5oYWJpdGF0XTtcbiAgICAgICAgY29uc3QgaXNWYWxpZFRhcmdldCA9XG4gICAgICAgICAgcGxheWluZyAmJiBzZWxlY3RlZERyYWZ0ICE9PSBudWxsICYmIHRoaXMuc2ltLmNhblBsYWNlKHNlbGVjdGVkRHJhZnQuc3BlY2llc0lkLCByLCBjKTtcblxuICAgICAgICAvLyBEcmF3IGhhYml0YXQgbWVkYWxsaW9uIHBsYXRlXG4gICAgICAgIGNlbGwucGxhdGVHZnguY2xlYXIoKTtcbiAgICAgICAgY29uc3QgaGFsZiA9IHRoaXMuY2VsbFNpemUgKiAwLjQ4O1xuICAgICAgICBjb25zdCByYWRpdXMgPSBNYXRoLm1heCg4LCB0aGlzLmNlbGxTaXplICogMC4xOCk7XG5cbiAgICAgICAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICAgICAgICBjZWxsLnBsYXRlR2Z4LmZpbGxTdHlsZSgweDA2MTkxZCwgMC40Mik7XG4gICAgICAgIGNlbGwucGxhdGVHZnguZmlsbFJvdW5kZWRSZWN0KC1oYWxmLCAtaGFsZiArIDMsIGhhbGYgKiAyLCBoYWxmICogMiwgcmFkaXVzKTtcblxuICAgICAgICAvLyBCaW9tZS10aW50ZWQgZ2xhc3Mvc3RvbmUgbWVkYWxsaW9uXG4gICAgICAgIGNvbnN0IGZpbGxBbHBoYSA9IG5vZGUuc3BlY2llc0lkID8gMC44MiA6IGlzVmFsaWRUYXJnZXQgPyAwLjcyIDogMC41NjtcbiAgICAgICAgY2VsbC5wbGF0ZUdmeC5maWxsU3R5bGUoaGFiLmZpbGxDb2xvciwgZmlsbEFscGhhKTtcbiAgICAgICAgY2VsbC5wbGF0ZUdmeC5maWxsUm91bmRlZFJlY3QoLWhhbGYsIC1oYWxmLCBoYWxmICogMiwgaGFsZiAqIDIsIHJhZGl1cyk7XG5cbiAgICAgICAgLy8gQm9yZGVyIGhpZ2hsaWdodFxuICAgICAgICBjb25zdCBib3JkZXJDb2xvciA9IG5vZGUuYmxlYWNoaW5nU3RyZXNzXG4gICAgICAgICAgPyAweGZiOTIzY1xuICAgICAgICAgIDogaXNWYWxpZFRhcmdldFxuICAgICAgICAgICAgPyAweGZmZDE2NlxuICAgICAgICAgICAgOiBoYWIuYm9yZGVyQ29sb3I7XG4gICAgICAgIGNvbnN0IGJvcmRlclcgPSBpc1ZhbGlkVGFyZ2V0ID8gMyA6IDI7XG4gICAgICAgIGNlbGwucGxhdGVHZngubGluZVN0eWxlKGJvcmRlclcsIGJvcmRlckNvbG9yLCBpc1ZhbGlkVGFyZ2V0ID8gMC45OCA6IDAuNzIpO1xuICAgICAgICBjZWxsLnBsYXRlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1oYWxmLCAtaGFsZiwgaGFsZiAqIDIsIGhhbGYgKiAyLCByYWRpdXMpO1xuXG4gICAgICAgIC8vIEhhYml0YXQgbGFiZWwgKHZpc2libGUgb24gZW1wdHkgbm9kZXMpXG4gICAgICAgIGlmICghbm9kZS5zcGVjaWVzSWQpIHtcbiAgICAgICAgICBjZWxsLmxhYmVsVGV4dC5zZXRUZXh0KGhhYi5sYWJlbCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjZWxsLmxhYmVsVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFN5bmMgc3BlY2llcyBzcHJpdGVcbiAgICAgICAgaWYgKG5vZGUuc3BlY2llc0lkKSB7XG4gICAgICAgICAgY29uc3QgZGVmID0gU1BFQ0lFU19EQltub2RlLnNwZWNpZXNJZF07XG4gICAgICAgICAgaWYgKCFjZWxsLnNwcml0ZSkge1xuICAgICAgICAgICAgY2VsbC5zcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMiwgZGVmLnNwcml0ZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgICAgIGNlbGwuY29udGFpbmVyLmFkZEF0KGNlbGwuc3ByaXRlLCAyKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGNlbGwuc3ByaXRlLnRleHR1cmUua2V5ICE9PSBkZWYuc3ByaXRlS2V5KSB7XG4gICAgICAgICAgICBjZWxsLnNwcml0ZS5zZXRUZXh0dXJlKGRlZi5zcHJpdGVLZXkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCB0YXJnZXRTcHJpdGVQeCA9IHRoaXMuY2VsbFNpemUgKiAwLjcyO1xuICAgICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRhcmdldFNwcml0ZVB4IC8gMjU2O1xuICAgICAgICAgIGNlbGwuc3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICBjZWxsLnNwcml0ZS5zZXREYXRhKCdiYXNlU2NhbGUnLCBiYXNlU2NhbGUpO1xuICAgICAgICB9IGVsc2UgaWYgKGNlbGwuc3ByaXRlKSB7XG4gICAgICAgICAgY2VsbC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBWaXRhbGl0eSByaW5nXG4gICAgICAgIHRoaXMuZHJhd1ZpdGFsaXR5UmluZyhjZWxsLCBub2RlLnNwZWNpZXNJZCwgbm9kZS52aXRhbGl0eSwgbm9kZS5tYXhWaXRhbGl0eSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Vml0YWxpdHlSaW5nKFxuICAgIGNlbGw6IENlbGxWaXN1YWwsXG4gICAgc3BlY2llc0lkOiBTcGVjaWVzSWQgfCBudWxsLFxuICAgIHZpdGFsaXR5OiBudW1iZXIsXG4gICAgbWF4Vml0YWxpdHk6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjZWxsLnJpbmdHZnguY2xlYXIoKTtcbiAgICBpZiAoIXNwZWNpZXNJZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgciA9IHRoaXMuY2VsbFNpemUgKiAwLjQ7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdml0YWxpdHkgLyBNYXRoLm1heCgxLCBtYXhWaXRhbGl0eSkpKTtcbiAgICBjb25zdCBzdHJva2VXID0gTWF0aC5tYXgoMywgdGhpcy5jZWxsU2l6ZSAqIDAuMDYpO1xuXG4gICAgLy8gVHJhY2sgcmluZ1xuICAgIGNlbGwucmluZ0dmeC5saW5lU3R5bGUoc3Ryb2tlVywgMHgwOTFkMjEsIDAuNjUpO1xuICAgIGNlbGwucmluZ0dmeC5iZWdpblBhdGgoKTtcbiAgICBjZWxsLnJpbmdHZnguYXJjKDAsIC0xLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgY2VsbC5yaW5nR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENvbG9yIGJ5IHZpdGFsaXR5IG9yIGludmFzaXZlIHN0YXR1c1xuICAgIGxldCBjb2xvciA9IDB4NGFkZTgwO1xuICAgIGlmIChzcGVjaWVzSWQgPT09ICdpbnZhc2l2ZScpIHtcbiAgICAgIGNvbG9yID0gMHhlZjQ0NDQ7XG4gICAgfSBlbHNlIGlmIChwY3QgPCAwLjM1KSB7XG4gICAgICBjb2xvciA9IDB4ZjQzZjVlO1xuICAgIH0gZWxzZSBpZiAocGN0IDwgMC42NSkge1xuICAgICAgY29sb3IgPSAweGZiYmYyNDtcbiAgICB9XG5cbiAgICBjZWxsLnJpbmdHZngubGluZVN0eWxlKHN0cm9rZVcsIGNvbG9yLCAwLjk1KTtcbiAgICBjZWxsLnJpbmdHZnguYmVnaW5QYXRoKCk7XG4gICAgY2VsbC5yaW5nR2Z4LmFyYygwLCAtMSwgciwgLU1hdGguUEkgLyAyLCAtTWF0aC5QSSAvIDIgKyBNYXRoLlBJICogMiAqIHBjdCwgZmFsc2UpO1xuICAgIGNlbGwucmluZ0dmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlbWVudEVmZmVjdHMocm93OiBudW1iZXIsIGNvbDogbnVtYmVyLCByZXN1bHQ6IFBsYWNlbWVudFJlc3VsdCk6IHZvaWQge1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxzW3Jvd10/Lltjb2xdO1xuICAgIGlmIChjZWxsICYmIGNlbGwuc3ByaXRlKSB7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAoY2VsbC5zcHJpdGUuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjI1O1xuICAgICAgY2VsbC5zcHJpdGUuc2V0U2NhbGUoYmFzZVNjYWxlICogMC4zNSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjZWxsLnNwcml0ZSxcbiAgICAgICAgc2NhbGU6IGJhc2VTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyArIC8gMCAvIC0gdml0YWxpdHkgcHVsc2VzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCByZXN1bHQucHVsc2VzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduUHVsc2UocmVzdWx0LnB1bHNlc1tpXSwgaSAqIDQ1KTtcbiAgICB9XG5cbiAgICAvLyBDYW1lcmEgc2hha2Ugb24gaGFiaXRhdCBjb2xsYXBzZVxuICAgIGlmIChyZXN1bHQuY29sbGFwc2VzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMDgpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0JvYXJkKCk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25QdWxzZShwdWxzZTogUHVsc2VFdmVudCwgZGVsYXlNcyA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBjZWxsID0gdGhpcy5jZWxsc1twdWxzZS5yb3ddPy5bcHVsc2UuY29sXTtcbiAgICBpZiAoIWNlbGwpIHJldHVybjtcblxuICAgIGNvbnN0IGxhYmVsID0gcHVsc2Uuc3ViVGV4dCA/IGAke3B1bHNlLnRleHR9ICR7cHVsc2Uuc3ViVGV4dH1gIDogcHVsc2UudGV4dDtcbiAgICBjb25zdCB0ZXh0T2JqID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNlbGwueCwgY2VsbC55IC0gdGhpcy5jZWxsU2l6ZSAqIDAuMTUsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGhpcy5jZWxsU2l6ZSA8IDYwID8gJzE0cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogcHVsc2UuY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwYTFmMjInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0MClcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0ZXh0T2JqLFxuICAgICAgeTogY2VsbC55IC0gdGhpcy5jZWxsU2l6ZSAqIDAuNzgsXG4gICAgICBhbHBoYTogeyBmcm9tOiAxLCB0bzogMCB9LFxuICAgICAgc2NhbGU6IHsgZnJvbTogMC44NSwgdG86IDEuMTUgfSxcbiAgICAgIGRlbGF5OiBkZWxheU1zLFxuICAgICAgZHVyYXRpb246IDk4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRleHRPYmouZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcblxuICAgIHRoaXMucmVuZGVyQW1iaWVudChkdCk7XG4gICAgdGhpcy5yZW5kZXJTcHJpdGVzSWRsZSgpO1xuICAgIHRoaXMucmVuZGVyTGlua3MoKTtcbiAgICB0aGlzLnJlbmRlckhvdmVyUHJldmlldygpO1xuICAgIHRoaXMucmVuZGVyV2VhdGhlcihkdCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFtYmllbnQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmFtYmllbnRHZnguY2xlYXIoKTtcblxuICAgIC8vIEdlbnRsZSBzdW5saXQgd2F0ZXIgcmlwcGxlcyAmIGNhbm9weSBsaWdodCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnkgLT0gbS5zcGVlZCAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSB7XG4gICAgICAgIG0ueSA9IDEuMDU7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBjb25zdCBweCA9IG0ueCAqIHcgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjQgKyBtLnBoYXNlKSAqIDE0O1xuICAgICAgY29uc3QgcHkgPSBtLnkgKiBoO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjE0ICsgMC4xMiAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuMSArIG0ucGhhc2UpO1xuICAgICAgY29uc3QgY29sb3IgPSBtLnggPCAwLjUgPyAweDliZjZmZiA6IDB4ZmVmMDhhO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUocHgsIHB5LCBtLnJhZGl1cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTcHJpdGVzSWRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2ltKSByZXR1cm47XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5jZWxsc1tyXT8uW2NdO1xuICAgICAgICBpZiAoIWNlbGwgfHwgIWNlbGwuc3ByaXRlIHx8ICFjZWxsLnNwcml0ZS52aXNpYmxlKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcGhhc2UgPSByICogMS4xICsgYyAqIDAuODtcbiAgICAgICAgY2VsbC5zcHJpdGUueSA9IC0yICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMi42ICsgcGhhc2UpICogMi4yO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGlua3MoKTogdm9pZCB7XG4gICAgdGhpcy5saW5rR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgbGluayBvZiB0aGlzLnNpbS5hY3RpdmVMaW5rcykge1xuICAgICAgdGhpcy5kcmF3TGlua1RldGhlcih0aGlzLmxpbmtHZngsIGxpbmssIDAuODUsIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhvdmVyUHJldmlldygpOiB2b2lkIHtcbiAgICB0aGlzLnByZXZpZXdHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuc2ltIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmhvdmVyZWRDZWxsKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2ltLmdldFNlbGVjdGVkRHJhZnQoKTtcbiAgICBpZiAoIXNsb3QpIHJldHVybjtcblxuICAgIGNvbnN0IHsgcm93LCBjb2wgfSA9IHRoaXMuaG92ZXJlZENlbGw7XG4gICAgaWYgKCF0aGlzLnNpbS5jYW5QbGFjZShzbG90LnNwZWNpZXNJZCwgcm93LCBjb2wpKSByZXR1cm47XG5cbiAgICBjb25zdCBjZWxsID0gdGhpcy5jZWxsc1tyb3ddPy5bY29sXTtcbiAgICBpZiAoIWNlbGwpIHJldHVybjtcblxuICAgIC8vIFB1bHNpbmcgcGxhY2VtZW50IGhhbG9cbiAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNik7XG4gICAgY29uc3QgaGFsZiA9IHRoaXMuY2VsbFNpemUgKiAwLjU7XG4gICAgdGhpcy5wcmV2aWV3R2Z4LmxpbmVTdHlsZSgzLjUsIDB4ZmZkMTY2LCBwdWxzZSk7XG4gICAgdGhpcy5wcmV2aWV3R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgY2VsbC54IC0gaGFsZixcbiAgICAgIGNlbGwueSAtIGhhbGYsXG4gICAgICBoYWxmICogMixcbiAgICAgIGhhbGYgKiAyLFxuICAgICAgTWF0aC5tYXgoOCwgdGhpcy5jZWxsU2l6ZSAqIDAuMTgpXG4gICAgKTtcblxuICAgIGNvbnN0IHByZXZpZXdMaW5rcyA9IHRoaXMuc2ltLnByZXZpZXdQbGFjZW1lbnQoc2xvdC5zcGVjaWVzSWQsIHJvdywgY29sKTtcbiAgICBmb3IgKGNvbnN0IGxpbmsgb2YgcHJldmlld0xpbmtzKSB7XG4gICAgICB0aGlzLmRyYXdMaW5rVGV0aGVyKHRoaXMucHJldmlld0dmeCwgbGluaywgMC45NSwgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGlua1RldGhlcihcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBsaW5rOiBBY3RpdmVMaW5rLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgaXNQcmV2aWV3OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmNlbGxzW2xpbmsucjFdPy5bbGluay5jMV07XG4gICAgY29uc3QgYiA9IHRoaXMuY2VsbHNbbGluay5yMl0/LltsaW5rLmMyXTtcbiAgICBpZiAoIWEgfHwgIWIpIHJldHVybjtcblxuICAgIGxldCBjb2xvciA9IDB4NGFkZTgwO1xuICAgIGlmIChsaW5rLnR5cGUgPT09ICdjb21tZW5zYWxpc20nKSBjb2xvciA9IDB4NjBhNWZhO1xuICAgIGVsc2UgaWYgKGxpbmsudHlwZSA9PT0gJ3BhcmFzaXRpc20nKSBjb2xvciA9IDB4ZjQzZjVlO1xuICAgIGVsc2UgaWYgKGxpbmsudHlwZSA9PT0gJ2Jpb2NvbnRyb2wnKSBjb2xvciA9IDB4MmRkNGJmO1xuICAgIGVsc2UgaWYgKGxpbmsudHlwZSA9PT0gJ2NvbXBldGl0aW9uJykgY29sb3IgPSAweGZiOTIzYztcblxuICAgIGNvbnN0IHB1bHNlID0gMC43MiArIDAuMjggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAoaXNQcmV2aWV3ID8gNyA6IDQpKTtcbiAgICBjb25zdCB3aWR0aCA9IGlzUHJldmlldyA/IDUgOiA0O1xuXG4gICAgLy8gU29mdCBnbG93IGxpbmVcbiAgICBnZngubGluZVN0eWxlKHdpZHRoICsgNCwgY29sb3IsIGFscGhhICogMC4yOCAqIHB1bHNlKTtcbiAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgZ2Z4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgZ2Z4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgZ2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENvcmUgdGV0aGVyIGxpbmVcbiAgICBnZngubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEgKiBwdWxzZSk7XG4gICAgZ2Z4LmJlZ2luUGF0aCgpO1xuICAgIGdmeC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgIGdmeC5saW5lVG8oYi54LCBiLnkpO1xuICAgIGdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBNaWRwb2ludCBub2RlIGRvdFxuICAgIGNvbnN0IG14ID0gKGEueCArIGIueCkgLyAyO1xuICAgIGNvbnN0IG15ID0gKGEueSArIGIueSkgLyAyO1xuICAgIGdmeC5maWxsU3R5bGUoMHgwYjIyMjYsIDAuOTIpO1xuICAgIGdmeC5maWxsQ2lyY2xlKG14LCBteSwgaXNQcmV2aWV3ID8gNyA6IDYpO1xuICAgIGdmeC5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgIGdmeC5maWxsQ2lyY2xlKG14LCBteSwgaXNQcmV2aWV3ID8gNC41IDogMy41KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV2VhdGhlcihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53ZWF0aGVyR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLnNpbSkgcmV0dXJuO1xuICAgIGNvbnN0IGV2OiBFbnZFdmVudFR5cGUgPSB0aGlzLnNpbS5ldmVudFN0YXRlLmFjdGl2ZTtcbiAgICBpZiAoZXYgPT09ICdub25lJykgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgaWYgKGV2ID09PSAnbnV0cmllbnRfYmxvb20nKSB7XG4gICAgICAvLyBHb2xkZW4gc3VubGl0IGJsb29tIHNwYXJrbGVzXG4gICAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy53ZWF0aGVyRHJvcHMpIHtcbiAgICAgICAgZC55IC09IGQuc3BlZWQgKiAwLjE0ICogZHQ7XG4gICAgICAgIGlmIChkLnkgPCAwKSB7XG4gICAgICAgICAgZC55ID0gMTtcbiAgICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHg4NmVmYWMsIDAuMzgpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguZmlsbENpcmNsZShkLnggKiB3LCBkLnkgKiBoLCAzLjUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZXYgPT09ICdjb3JhbF9ibGVhY2hpbmcnKSB7XG4gICAgICAvLyBXYXJtIGNvcmFsIGhlYXQgc2hpbW1lciBvdmVyIHRoZSBsZWZ0IHJlZWYgaGFsZlxuICAgICAgY29uc3QgcHVsc2UgPSAwLjEgKyAwLjA1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMy41KTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsU3R5bGUoMHhmOTczMTYsIHB1bHNlKTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5maWxsUmVjdCgwLCAwLCB3ICogMC41NSwgaCk7XG4gICAgfSBlbHNlIGlmIChldiA9PT0gJ21vbnNvb25fZmxvb2QnKSB7XG4gICAgICAvLyBEaWFnb25hbCBtb25zb29uIHJhaW4gc3RyZWFrc1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmxpbmVTdHlsZSgyLCAweGJhZTZmZCwgMC40Mik7XG4gICAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy53ZWF0aGVyRHJvcHMpIHtcbiAgICAgICAgZC55ICs9IGQuc3BlZWQgKiBkdDtcbiAgICAgICAgZC54IC09IGQuc3BlZWQgKiAwLjI1ICogZHQ7XG4gICAgICAgIGlmIChkLnkgPiAxKSB7XG4gICAgICAgICAgZC55ID0gMDtcbiAgICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChkLnggPCAwKSBkLnggPSAxO1xuICAgICAgICBjb25zdCBweCA9IGQueCAqIHc7XG4gICAgICAgIGNvbnN0IHB5ID0gZC55ICogaDtcbiAgICAgICAgdGhpcy53ZWF0aGVyR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndlYXRoZXJHZngubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5saW5lVG8ocHggLSBkLnNpemUgKiAwLjM1LCBweSArIGQuc2l6ZSk7XG4gICAgICAgIHRoaXMud2VhdGhlckdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgSGFiaXRhdFR5cGUsIFJlbGF0aW9uVHlwZSwgU3BlY2llc0RlZiwgU3BlY2llc0lkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEhhYml0YXRNZXRhIHtcbiAgaWQ6IEhhYml0YXRUeXBlO1xuICBsYWJlbDogc3RyaW5nO1xuICBiaW9tZTogJ3JlZWYnIHwgJ2xhbmQnO1xuICBmaWxsQ29sb3I6IG51bWJlcjtcbiAgYm9yZGVyQ29sb3I6IG51bWJlcjtcbiAgYWNjZW50SGV4OiBzdHJpbmc7XG4gIHN5bWJvbDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgSEFCSVRBVF9JTkZPOiBSZWNvcmQ8SGFiaXRhdFR5cGUsIEhhYml0YXRNZXRhPiA9IHtcbiAgYW5lbW9uZToge1xuICAgIGlkOiAnYW5lbW9uZScsXG4gICAgbGFiZWw6ICdBbmVtb25lJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGZpbGxDb2xvcjogMHgxNjVlNzMsXG4gICAgYm9yZGVyQ29sb3I6IDB4NTZlMGQ4LFxuICAgIGFjY2VudEhleDogJyM1NmUwZDgnLFxuICAgIHN5bWJvbDogJ1x1MjczRicsXG4gIH0sXG4gIGNvcmFsOiB7XG4gICAgaWQ6ICdjb3JhbCcsXG4gICAgbGFiZWw6ICdSZWVmIENvcmFsJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGZpbGxDb2xvcjogMHgxNDUzNmUsXG4gICAgYm9yZGVyQ29sb3I6IDB4NGNjOWYwLFxuICAgIGFjY2VudEhleDogJyM0Y2M5ZjAnLFxuICAgIHN5bWJvbDogJ1x1MjVDOCcsXG4gIH0sXG4gIGxhZ29vbjoge1xuICAgIGlkOiAnbGFnb29uJyxcbiAgICBsYWJlbDogJ0xhZ29vbicsXG4gICAgYmlvbWU6ICdyZWVmJyxcbiAgICBmaWxsQ29sb3I6IDB4MGY0OTY4LFxuICAgIGJvcmRlckNvbG9yOiAweDM4YmRmOCxcbiAgICBhY2NlbnRIZXg6ICcjMzhiZGY4JyxcbiAgICBzeW1ib2w6ICdcdTIyNDgnLFxuICB9LFxuICBjYW5vcHk6IHtcbiAgICBpZDogJ2Nhbm9weScsXG4gICAgbGFiZWw6ICdDYW5vcHknLFxuICAgIGJpb21lOiAnbGFuZCcsXG4gICAgZmlsbENvbG9yOiAweDFkNTQzNCxcbiAgICBib3JkZXJDb2xvcjogMHg2ZWU3ODcsXG4gICAgYWNjZW50SGV4OiAnIzZlZTc4NycsXG4gICAgc3ltYm9sOiAnXHUyNjYzJyxcbiAgfSxcbiAgc2F2YW5uYToge1xuICAgIGlkOiAnc2F2YW5uYScsXG4gICAgbGFiZWw6ICdTYXZhbm5hJyxcbiAgICBiaW9tZTogJ2xhbmQnLFxuICAgIGZpbGxDb2xvcjogMHg0ZDVhMjQsXG4gICAgYm9yZGVyQ29sb3I6IDB4ZDljNjViLFxuICAgIGFjY2VudEhleDogJyNkOWM2NWInLFxuICAgIHN5bWJvbDogJ1x1Mjc1NicsXG4gIH0sXG59O1xuXG4vKiogNXg1IHRyb3BpY2FsIGNvYXN0bGluZSBncmlkOiBsZWZ0IGNvbHVtbnMgYXJlIENvcmFsIFJlZWYsIHJpZ2h0IGNvbHVtbnMgYXJlIFJhaW5mb3Jlc3QgJiBTYXZhbm5hICovXG5leHBvcnQgY29uc3QgSU5JVElBTF9HUklEX0xBWU9VVDogSGFiaXRhdFR5cGVbXVtdID0gW1xuICBbJ2xhZ29vbicsICAnY29yYWwnLCAgICdjb3JhbCcsICAgJ2Nhbm9weScsICAnY2Fub3B5J10sXG4gIFsnYW5lbW9uZScsICdjb3JhbCcsICAgJ2xhZ29vbicsICAnY2Fub3B5JywgICdzYXZhbm5hJ10sXG4gIFsnYW5lbW9uZScsICdhbmVtb25lJywgJ2NvcmFsJywgICAnc2F2YW5uYScsICdzYXZhbm5hJ10sXG4gIFsnY29yYWwnLCAgICdsYWdvb24nLCAgJ2Nhbm9weScsICAnY2Fub3B5JywgICdzYXZhbm5hJ10sXG4gIFsnbGFnb29uJywgICdjb3JhbCcsICAgJ3NhdmFubmEnLCAnc2F2YW5uYScsICdjYW5vcHknXSxcbl07XG5cbmV4cG9ydCBjb25zdCBTUEVDSUVTX0RCOiBSZWNvcmQ8U3BlY2llc0lkLCBTcGVjaWVzRGVmPiA9IHtcbiAgY2xvd25maXNoOiB7XG4gICAgaWQ6ICdjbG93bmZpc2gnLFxuICAgIG5hbWU6ICdDbG93bmZpc2gnLFxuICAgIGJpb21lOiAncmVlZicsXG4gICAgaGFiaXRhdHM6IFsnYW5lbW9uZScsICdjb3JhbCddLFxuICAgIHJvbGVMYWJlbDogJysvKycsXG4gICAgcm9sZUNsYXNzOiAnbXV0dWFsJyxcbiAgICBoaW50OiAnUGFpcnMgKy8rIHdpdGggU2VhIEFuZW1vbmUnLFxuICAgIGJhc2VWaXRhbGl0eTogNzIsXG4gICAgbWF4Vml0YWxpdHk6IDEwMCxcbiAgICBzcHJpdGVLZXk6ICdjbG93bmZpc2gnLFxuICB9LFxuICBhbmVtb25lOiB7XG4gICAgaWQ6ICdhbmVtb25lJyxcbiAgICBuYW1lOiAnU2VhIEFuZW1vbmUnLFxuICAgIGJpb21lOiAncmVlZicsXG4gICAgaGFiaXRhdHM6IFsnYW5lbW9uZScsICdjb3JhbCddLFxuICAgIHJvbGVMYWJlbDogJysvKycsXG4gICAgcm9sZUNsYXNzOiAnbXV0dWFsJyxcbiAgICBoaW50OiAnUGFpcnMgKy8rIHdpdGggQ2xvd25maXNoJyxcbiAgICBiYXNlVml0YWxpdHk6IDcwLFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgc3ByaXRlS2V5OiAnYW5lbW9uZScsXG4gIH0sXG4gIGNsZWFuZXJfc2hyaW1wOiB7XG4gICAgaWQ6ICdjbGVhbmVyX3NocmltcCcsXG4gICAgbmFtZTogJ0NsZWFuZXIgU2hyaW1wJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGhhYml0YXRzOiBbJ2NvcmFsJywgJ2xhZ29vbicsICdhbmVtb25lJ10sXG4gICAgcm9sZUxhYmVsOiAnQ0xFQU4nLFxuICAgIHJvbGVDbGFzczogJ2NsZWFuZXInLFxuICAgIGhpbnQ6ICdDbGVhbnMgSXNvcG9kcyAmICsvKyBGaXNoJyxcbiAgICBiYXNlVml0YWxpdHk6IDY4LFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgaXNDbGVhbmVyOiB0cnVlLFxuICAgIGhlYXRUb2xlcmFudDogdHJ1ZSxcbiAgICBzcHJpdGVLZXk6ICdjbGVhbmVyX3NocmltcCcsXG4gIH0sXG4gIHJlZWZfZmlzaDoge1xuICAgIGlkOiAncmVlZl9maXNoJyxcbiAgICBuYW1lOiAnUmVlZiBUYW5nJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGhhYml0YXRzOiBbJ2NvcmFsJywgJ2xhZ29vbiddLFxuICAgIHJvbGVMYWJlbDogJysvKycsXG4gICAgcm9sZUNsYXNzOiAnbXV0dWFsJyxcbiAgICBoaW50OiAnSGVhdC1zYWZlOyArLysgdy8gU2hyaW1wJyxcbiAgICBiYXNlVml0YWxpdHk6IDc2LFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgaGVhdFRvbGVyYW50OiB0cnVlLFxuICAgIHNwcml0ZUtleTogJ3JlZWZfZmlzaCcsXG4gIH0sXG4gIHJlbW9yYToge1xuICAgIGlkOiAncmVtb3JhJyxcbiAgICBuYW1lOiAnUmVtb3JhJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGhhYml0YXRzOiBbJ2xhZ29vbicsICdjb3JhbCddLFxuICAgIHJvbGVMYWJlbDogJysvMCcsXG4gICAgcm9sZUNsYXNzOiAnY29tbWVuc2FsJyxcbiAgICBoaW50OiAnKy8wIGhpdGNoaGlrZSBvbiBTaGFyay9UYW5nJyxcbiAgICBiYXNlVml0YWxpdHk6IDY2LFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgaGVhdFRvbGVyYW50OiB0cnVlLFxuICAgIHNwcml0ZUtleTogJ3JlbW9yYScsXG4gIH0sXG4gIHNlYV9pc29wb2Q6IHtcbiAgICBpZDogJ3NlYV9pc29wb2QnLFxuICAgIG5hbWU6ICdTZWEgSXNvcG9kJyxcbiAgICBiaW9tZTogJ3JlZWYnLFxuICAgIGhhYml0YXRzOiBbJ2NvcmFsJywgJ2xhZ29vbiddLFxuICAgIHJvbGVMYWJlbDogJysvLScsXG4gICAgcm9sZUNsYXNzOiAncGFyYXNpdGUnLFxuICAgIGhpbnQ6ICdEcmFpbnMgcmVlZiBob3N0cyBpZiB1bmNsZWFuZWQnLFxuICAgIGJhc2VWaXRhbGl0eTogNjUsXG4gICAgbWF4Vml0YWxpdHk6IDEwMCxcbiAgICBpc1BhcmFzaXRlOiB0cnVlLFxuICAgIHNwcml0ZUtleTogJ3NlYV9pc29wb2QnLFxuICB9LFxuICByZWVmX3NoYXJrOiB7XG4gICAgaWQ6ICdyZWVmX3NoYXJrJyxcbiAgICBuYW1lOiAnUmVlZiBTaGFyaycsXG4gICAgYmlvbWU6ICdyZWVmJyxcbiAgICBoYWJpdGF0czogWydsYWdvb24nLCAnY29yYWwnXSxcbiAgICByb2xlTGFiZWw6ICdBUEVYJyxcbiAgICByb2xlQ2xhc3M6ICdhcGV4JyxcbiAgICBoaW50OiAnQ2xlYXJzIEludmFzaXZlczsgKy8wIFJlbW9yYScsXG4gICAgYmFzZVZpdGFsaXR5OiA5NSxcbiAgICBtYXhWaXRhbGl0eTogMTIwLFxuICAgIGlzQXBleDogdHJ1ZSxcbiAgICBoZWF0VG9sZXJhbnQ6IHRydWUsXG4gICAgZmxvb2RSZXNpc3RhbnQ6IHRydWUsXG4gICAgc3ByaXRlS2V5OiAncmVlZl9zaGFyaycsXG4gIH0sXG4gIG94cGVja2VyOiB7XG4gICAgaWQ6ICdveHBlY2tlcicsXG4gICAgbmFtZTogJ094cGVja2VyJyxcbiAgICBiaW9tZTogJ2xhbmQnLFxuICAgIGhhYml0YXRzOiBbJ3NhdmFubmEnLCAnY2Fub3B5J10sXG4gICAgcm9sZUxhYmVsOiAnQ0xFQU4nLFxuICAgIHJvbGVDbGFzczogJ2NsZWFuZXInLFxuICAgIGhpbnQ6ICdDbGVhbnMgVGlja3MgJiArLysgQnVmZmFsbycsXG4gICAgYmFzZVZpdGFsaXR5OiA3MCxcbiAgICBtYXhWaXRhbGl0eTogMTAwLFxuICAgIGlzQ2xlYW5lcjogdHJ1ZSxcbiAgICBzcHJpdGVLZXk6ICdveHBlY2tlcicsXG4gIH0sXG4gIGJ1ZmZhbG86IHtcbiAgICBpZDogJ2J1ZmZhbG8nLFxuICAgIG5hbWU6ICdDYXBlIEJ1ZmZhbG8nLFxuICAgIGJpb21lOiAnbGFuZCcsXG4gICAgaGFiaXRhdHM6IFsnc2F2YW5uYSddLFxuICAgIHJvbGVMYWJlbDogJysvKycsXG4gICAgcm9sZUNsYXNzOiAnbXV0dWFsJyxcbiAgICBoaW50OiAnRmxvb2Qtc2FmZTsgKy8rIHcvIE94cGVja2VyJyxcbiAgICBiYXNlVml0YWxpdHk6IDg0LFxuICAgIG1heFZpdGFsaXR5OiAxMTAsXG4gICAgZmxvb2RSZXNpc3RhbnQ6IHRydWUsXG4gICAgc3ByaXRlS2V5OiAnYnVmZmFsbycsXG4gIH0sXG4gIGRlZXI6IHtcbiAgICBpZDogJ2RlZXInLFxuICAgIG5hbWU6ICdGb3Jlc3QgRGVlcicsXG4gICAgYmlvbWU6ICdsYW5kJyxcbiAgICBoYWJpdGF0czogWydzYXZhbm5hJywgJ2Nhbm9weSddLFxuICAgIHJvbGVMYWJlbDogJysvKycsXG4gICAgcm9sZUNsYXNzOiAnbXV0dWFsJyxcbiAgICBoaW50OiAnKy8rIE94cGVja2VyOyArLzAgQnJvbWVsaWFkJyxcbiAgICBiYXNlVml0YWxpdHk6IDc0LFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgc3ByaXRlS2V5OiAnZGVlcicsXG4gIH0sXG4gIGJyb21lbGlhZDoge1xuICAgIGlkOiAnYnJvbWVsaWFkJyxcbiAgICBuYW1lOiAnQnJvbWVsaWFkJyxcbiAgICBiaW9tZTogJ2xhbmQnLFxuICAgIGhhYml0YXRzOiBbJ2Nhbm9weSddLFxuICAgIHJvbGVMYWJlbDogJysvMCcsXG4gICAgcm9sZUNsYXNzOiAnY29tbWVuc2FsJyxcbiAgICBoaW50OiAnKy8wIG9uIENhbm9weSBob3N0czsgc3R1cmR5JyxcbiAgICBiYXNlVml0YWxpdHk6IDcyLFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgaGVhdFRvbGVyYW50OiB0cnVlLFxuICAgIGZsb29kUmVzaXN0YW50OiB0cnVlLFxuICAgIHNwcml0ZUtleTogJ2Jyb21lbGlhZCcsXG4gIH0sXG4gIHRpY2s6IHtcbiAgICBpZDogJ3RpY2snLFxuICAgIG5hbWU6ICdGb3Jlc3QgVGljaycsXG4gICAgYmlvbWU6ICdsYW5kJyxcbiAgICBoYWJpdGF0czogWydzYXZhbm5hJywgJ2Nhbm9weSddLFxuICAgIHJvbGVMYWJlbDogJysvLScsXG4gICAgcm9sZUNsYXNzOiAncGFyYXNpdGUnLFxuICAgIGhpbnQ6ICdEcmFpbnMgQnVmZmFsby9EZWVyIGlmIHVuY2xlYW5lZCcsXG4gICAgYmFzZVZpdGFsaXR5OiA2NSxcbiAgICBtYXhWaXRhbGl0eTogMTAwLFxuICAgIGlzUGFyYXNpdGU6IHRydWUsXG4gICAgc3ByaXRlS2V5OiAndGljaycsXG4gIH0sXG4gIGhhcnB5X2VhZ2xlOiB7XG4gICAgaWQ6ICdoYXJweV9lYWdsZScsXG4gICAgbmFtZTogJ0hhcnB5IEVhZ2xlJyxcbiAgICBiaW9tZTogJ2xhbmQnLFxuICAgIGhhYml0YXRzOiBbJ2Nhbm9weScsICdzYXZhbm5hJ10sXG4gICAgcm9sZUxhYmVsOiAnQVBFWCcsXG4gICAgcm9sZUNsYXNzOiAnYXBleCcsXG4gICAgaGludDogJ0NsZWFycyBJbnZhc2l2ZXM7ICsvMCBCcm9tZWxpYWQnLFxuICAgIGJhc2VWaXRhbGl0eTogOTUsXG4gICAgbWF4Vml0YWxpdHk6IDEyMCxcbiAgICBpc0FwZXg6IHRydWUsXG4gICAgaGVhdFRvbGVyYW50OiB0cnVlLFxuICAgIGZsb29kUmVzaXN0YW50OiB0cnVlLFxuICAgIHNwcml0ZUtleTogJ2hhcnB5X2VhZ2xlJyxcbiAgfSxcbiAgaW52YXNpdmU6IHtcbiAgICBpZDogJ2ludmFzaXZlJyxcbiAgICBuYW1lOiAnSW52YXNpdmUgQ3JhYicsXG4gICAgYmlvbWU6ICdyZWVmJyxcbiAgICBoYWJpdGF0czogWydhbmVtb25lJywgJ2NvcmFsJywgJ2xhZ29vbicsICdjYW5vcHknLCAnc2F2YW5uYSddLFxuICAgIHJvbGVMYWJlbDogJ0hBWkFSRCcsXG4gICAgcm9sZUNsYXNzOiAncGFyYXNpdGUnLFxuICAgIGhpbnQ6ICdCbG9ja3Mgbm9kZSEgUGxhY2UgQXBleCBuZWFyYnknLFxuICAgIGJhc2VWaXRhbGl0eTogMTAwLFxuICAgIG1heFZpdGFsaXR5OiAxMDAsXG4gICAgaXNJbnZhc2l2ZTogdHJ1ZSxcbiAgICBzcHJpdGVLZXk6ICdpbnZhc2l2ZScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgRFJBRlRBQkxFX1NQRUNJRVM6IFNwZWNpZXNJZFtdID0gW1xuICAnY2xvd25maXNoJyxcbiAgJ2FuZW1vbmUnLFxuICAnY2xlYW5lcl9zaHJpbXAnLFxuICAncmVlZl9maXNoJyxcbiAgJ3JlbW9yYScsXG4gICdzZWFfaXNvcG9kJyxcbiAgJ294cGVja2VyJyxcbiAgJ2J1ZmZhbG8nLFxuICAnZGVlcicsXG4gICdicm9tZWxpYWQnLFxuICAndGljaycsXG5dO1xuXG5leHBvcnQgY29uc3QgQVBFWF9TUEVDSUVTOiBTcGVjaWVzSWRbXSA9IFsncmVlZl9zaGFyaycsICdoYXJweV9lYWdsZSddO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBhaXJFdmFsdWF0aW9uIHtcbiAgdHlwZTogUmVsYXRpb25UeXBlO1xuICBiZW5lZmljaWFyeTogJ2JvdGgnIHwgJ2EnIHwgJ2InO1xufVxuXG5jb25zdCBNVVRVQUxfUEFJUlM6IEFycmF5PFtTcGVjaWVzSWQsIFNwZWNpZXNJZF0+ID0gW1xuICBbJ2Nsb3duZmlzaCcsICdhbmVtb25lJ10sXG4gIFsnY2xlYW5lcl9zaHJpbXAnLCAncmVlZl9maXNoJ10sXG4gIFsnY2xlYW5lcl9zaHJpbXAnLCAncmVlZl9zaGFyayddLFxuICBbJ2NsZWFuZXJfc2hyaW1wJywgJ2Nsb3duZmlzaCddLFxuICBbJ294cGVja2VyJywgJ2J1ZmZhbG8nXSxcbiAgWydveHBlY2tlcicsICdkZWVyJ10sXG5dO1xuXG4vKiogW2JlbmVmaWNpYXJ5LCBob3N0XSAqL1xuY29uc3QgQ09NTUVOU0FMX1BBSVJTOiBBcnJheTxbU3BlY2llc0lkLCBTcGVjaWVzSWRdPiA9IFtcbiAgWydyZW1vcmEnLCAncmVlZl9zaGFyayddLFxuICBbJ3JlbW9yYScsICdyZWVmX2Zpc2gnXSxcbiAgWydicm9tZWxpYWQnLCAnaGFycHlfZWFnbGUnXSxcbiAgWydicm9tZWxpYWQnLCAnZGVlciddLFxuICBbJ2Jyb21lbGlhZCcsICdveHBlY2tlciddLFxuXTtcblxuLyoqIFtwYXJhc2l0ZSwgaG9zdF0gKi9cbmNvbnN0IFBBUkFTSVRFX1BBSVJTOiBBcnJheTxbU3BlY2llc0lkLCBTcGVjaWVzSWRdPiA9IFtcbiAgWydzZWFfaXNvcG9kJywgJ3JlZWZfZmlzaCddLFxuICBbJ3NlYV9pc29wb2QnLCAnY2xvd25maXNoJ10sXG4gIFsnc2VhX2lzb3BvZCcsICdyZWVmX3NoYXJrJ10sXG4gIFsndGljaycsICdidWZmYWxvJ10sXG4gIFsndGljaycsICdkZWVyJ10sXG4gIFsndGljaycsICdoYXJweV9lYWdsZSddLFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlUGFpcihhOiBTcGVjaWVzSWQsIGI6IFNwZWNpZXNJZCk6IFBhaXJFdmFsdWF0aW9uIHwgbnVsbCB7XG4gIGlmIChhID09PSAnaW52YXNpdmUnIHx8IGIgPT09ICdpbnZhc2l2ZScpIHJldHVybiBudWxsO1xuXG4gIGZvciAoY29uc3QgW3gsIHldIG9mIE1VVFVBTF9QQUlSUykge1xuICAgIGlmICgoYSA9PT0geCAmJiBiID09PSB5KSB8fCAoYSA9PT0geSAmJiBiID09PSB4KSkge1xuICAgICAgcmV0dXJuIHsgdHlwZTogJ211dHVhbGlzbScsIGJlbmVmaWNpYXJ5OiAnYm90aCcgfTtcbiAgICB9XG4gIH1cblxuICBmb3IgKGNvbnN0IFtiZW4sIGhvc3RdIG9mIENPTU1FTlNBTF9QQUlSUykge1xuICAgIGlmIChhID09PSBiZW4gJiYgYiA9PT0gaG9zdCkgcmV0dXJuIHsgdHlwZTogJ2NvbW1lbnNhbGlzbScsIGJlbmVmaWNpYXJ5OiAnYScgfTtcbiAgICBpZiAoYiA9PT0gYmVuICYmIGEgPT09IGhvc3QpIHJldHVybiB7IHR5cGU6ICdjb21tZW5zYWxpc20nLCBiZW5lZmljaWFyeTogJ2InIH07XG4gIH1cblxuICBmb3IgKGNvbnN0IFtwYXIsIGhvc3RdIG9mIFBBUkFTSVRFX1BBSVJTKSB7XG4gICAgaWYgKGEgPT09IHBhciAmJiBiID09PSBob3N0KSByZXR1cm4geyB0eXBlOiAncGFyYXNpdGlzbScsIGJlbmVmaWNpYXJ5OiAnYScgfTtcbiAgICBpZiAoYiA9PT0gcGFyICYmIGEgPT09IGhvc3QpIHJldHVybiB7IHR5cGU6ICdwYXJhc2l0aXNtJywgYmVuZWZpY2lhcnk6ICdiJyB9O1xuICB9XG5cbiAgLy8gU2FtZSBzcGVjaWVzIGRpcmVjdGx5IGFkamFjZW50IGNvbXBldGVzIGZvciBpZGVudGljYWwgcmVzb3VyY2VzICgtLy0pXG4gIGlmIChhID09PSBiKSB7XG4gICAgcmV0dXJuIHsgdHlwZTogJ2NvbXBldGl0aW9uJywgYmVuZWZpY2lhcnk6ICdib3RoJyB9O1xuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGVhbmVyRm9yUGFyYXNpdGUocGFyYXNpdGU6IFNwZWNpZXNJZCk6IFNwZWNpZXNJZCB8IG51bGwge1xuICBpZiAocGFyYXNpdGUgPT09ICdzZWFfaXNvcG9kJykgcmV0dXJuICdjbGVhbmVyX3NocmltcCc7XG4gIGlmIChwYXJhc2l0ZSA9PT0gJ3RpY2snKSByZXR1cm4gJ294cGVja2VyJztcbiAgcmV0dXJuIG51bGw7XG59XG4iLCAiaW1wb3J0IHtcbiAgQVBFWF9TUEVDSUVTLFxuICBjbGVhbmVyRm9yUGFyYXNpdGUsXG4gIERSQUZUQUJMRV9TUEVDSUVTLFxuICBldmFsdWF0ZVBhaXIsXG4gIElOSVRJQUxfR1JJRF9MQVlPVVQsXG4gIFNQRUNJRVNfREIsXG59IGZyb20gJy4vZGF0YS9lY29sb2d5JztcbmltcG9ydCB7XG4gIEFjdGl2ZUxpbmssXG4gIERyYWZ0U2xvdCxcbiAgRW52RXZlbnRUeXBlLFxuICBFdmVudFNjaGVkdWxlU3RhdGUsXG4gIEdyaWROb2RlLFxuICBIYWJpdGF0VHlwZSxcbiAgUGxhY2VtZW50UmVzdWx0LFxuICBQdWxzZUV2ZW50LFxuICBTcGVjaWVzSWQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNTtcbmV4cG9ydCBjb25zdCBHUklEX0NPTFMgPSA1O1xuZXhwb3J0IGNvbnN0IE1BWF9UVVJOUyA9IDIwO1xuZXhwb3J0IGNvbnN0IE1BWF9DT0xMQVBTRVMgPSA1O1xuXG5jb25zdCBPUlRIT19ESVJTOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgWy0xLCAwXSxcbiAgWzEsIDBdLFxuICBbMCwgLTFdLFxuICBbMCwgMV0sXG5dO1xuXG5leHBvcnQgY2xhc3MgRWNvU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBncmlkOiBHcmlkTm9kZVtdW10gPSBbXTtcbiAgcHVibGljIGRyYWZ0OiBEcmFmdFNsb3RbXSA9IFtdO1xuICBwdWJsaWMgZGVjazogU3BlY2llc0lkW10gPSBbXTtcbiAgcHVibGljIHNlbGVjdGVkRHJhZnRJbmRleCA9IDA7XG5cbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIHR1cm4gPSAxO1xuICBwdWJsaWMgY29sbGFwc2VzID0gMDtcbiAgcHVibGljIG11dHVhbGlzbXMgPSAwO1xuICBwdWJsaWMgY29tbWVuc2FsaXNtcyA9IDA7XG4gIHB1YmxpYyBwYXJhc2l0ZXNDbGVhbmVkID0gMDtcbiAgcHVibGljIGFwZXhNZXRlciA9IDA7XG4gIHB1YmxpYyBmcmVlUmVmcmVzaEF2YWlsYWJsZSA9IHRydWU7XG4gIHB1YmxpYyBhY3RpdmVMaW5rczogQWN0aXZlTGlua1tdID0gW107XG5cbiAgcHVibGljIGV2ZW50U3RhdGU6IEV2ZW50U2NoZWR1bGVTdGF0ZSA9IHtcbiAgICBhY3RpdmU6ICdub25lJyxcbiAgICBhY3RpdmVUdXJuc0xlZnQ6IDAsXG4gICAgdXBjb21pbmc6ICdudXRyaWVudF9ibG9vbScsXG4gICAgdHVybnNVbnRpbFVwY29taW5nOiA0LFxuICB9O1xuXG4gIHByaXZhdGUgbmV4dFVpZCA9IDE7XG4gIHByaXZhdGUgcm5nU2VlZCA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIG5leHRSYW5kKCk6IG51bWJlciB7XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBMQ0cgZm9yIHJlcHJvZHVjaWJsZSBzaW11bGF0aW9uc1xuICAgIHRoaXMucm5nU2VlZCA9ICh0aGlzLnJuZ1NlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU2VlZCAvIDQyOTQ5NjcyOTY7XG4gIH1cblxuICBwcml2YXRlIHNodWZmbGU8VD4oYXJyOiBUW10pOiBUW10ge1xuICAgIGNvbnN0IG91dCA9IFsuLi5hcnJdO1xuICAgIGZvciAobGV0IGkgPSBvdXQubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IodGhpcy5uZXh0UmFuZCgpICogKGkgKyAxKSk7XG4gICAgICBbb3V0W2ldLCBvdXRbal1dID0gW291dFtqXSwgb3V0W2ldXTtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChzdGFydFBsYXlpbmcgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5ybmdTZWVkID0gKERhdGUubm93KCkgXiAweDVhM2M5ZikgPj4+IDA7XG4gICAgdGhpcy5zY3JlZW4gPSBzdGFydFBsYXlpbmcgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudHVybiA9IDE7XG4gICAgdGhpcy5jb2xsYXBzZXMgPSAwO1xuICAgIHRoaXMubXV0dWFsaXNtcyA9IDA7XG4gICAgdGhpcy5jb21tZW5zYWxpc21zID0gMDtcbiAgICB0aGlzLnBhcmFzaXRlc0NsZWFuZWQgPSAwO1xuICAgIHRoaXMuYXBleE1ldGVyID0gMDtcbiAgICB0aGlzLmZyZWVSZWZyZXNoQXZhaWxhYmxlID0gdHJ1ZTtcbiAgICB0aGlzLnNlbGVjdGVkRHJhZnRJbmRleCA9IDA7XG5cbiAgICB0aGlzLmV2ZW50U3RhdGUgPSB7XG4gICAgICBhY3RpdmU6ICdub25lJyxcbiAgICAgIGFjdGl2ZVR1cm5zTGVmdDogMCxcbiAgICAgIHVwY29taW5nOiAnbnV0cmllbnRfYmxvb20nLFxuICAgICAgdHVybnNVbnRpbFVwY29taW5nOiA0LFxuICAgIH07XG5cbiAgICAvLyBCdWlsZCA1eDUgZ3JpZFxuICAgIHRoaXMuZ3JpZCA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGNvbnN0IHJvdzogR3JpZE5vZGVbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICByb3cucHVzaCh7XG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICBoYWJpdGF0OiBJTklUSUFMX0dSSURfTEFZT1VUW3JdW2NdLFxuICAgICAgICAgIHNwZWNpZXNJZDogbnVsbCxcbiAgICAgICAgICB2aXRhbGl0eTogMCxcbiAgICAgICAgICBtYXhWaXRhbGl0eTogMTAwLFxuICAgICAgICAgIHNoaWVsZGVkOiBmYWxzZSxcbiAgICAgICAgICBibGVhY2hpbmdTdHJlc3M6IGZhbHNlLFxuICAgICAgICAgIHBsYWNlZFR1cm46IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5ncmlkLnB1c2gocm93KTtcbiAgICB9XG5cbiAgICAvLyBTZWVkIDMgaW52aXRpbmcgc3RhcnRlciBzcGVjaWVzIHNvIFR1cm4gMSBpbW1lZGlhdGVseSBvZmZlcnMgcmljaCBzeW1iaW9zaXMgcGFpcmluZ3NcbiAgICB0aGlzLnNlZWRTcGVjaWVzKDEsIDAsICdhbmVtb25lJyk7XG4gICAgdGhpcy5zZWVkU3BlY2llcygxLCAxLCAncmVlZl9maXNoJyk7XG4gICAgdGhpcy5zZWVkU3BlY2llcygyLCAzLCAnYnVmZmFsbycpO1xuXG4gICAgdGhpcy5idWlsZERpc2NvdmVyeURlY2soKTtcbiAgICB0aGlzLmRyYWZ0ID0gW107XG4gICAgLy8gR3VhcmFudGVlIFR1cm4gMSBkcmFmdCBpbmNsdWRlcyBDbG93bmZpc2ggJiBPeHBlY2tlciBzbyBmaXJzdCBtb3ZlIGZlZWxzIGdyZWF0XG4gICAgdGhpcy5kcmFmdC5wdXNoKHsgdWlkOiB0aGlzLm5leHRVaWQrKywgc3BlY2llc0lkOiAnY2xvd25maXNoJyB9KTtcbiAgICB0aGlzLmRyYWZ0LnB1c2goeyB1aWQ6IHRoaXMubmV4dFVpZCsrLCBzcGVjaWVzSWQ6ICdveHBlY2tlcicgfSk7XG4gICAgdGhpcy5kcmFmdC5wdXNoKHsgdWlkOiB0aGlzLm5leHRVaWQrKywgc3BlY2llc0lkOiAnY2xlYW5lcl9zaHJpbXAnIH0pO1xuICAgIHRoaXMuZHJhZnQucHVzaCh7IHVpZDogdGhpcy5uZXh0VWlkKyssIHNwZWNpZXNJZDogJ2RlZXInIH0pO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVMaW5rcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWVkU3BlY2llcyhyb3c6IG51bWJlciwgY29sOiBudW1iZXIsIGlkOiBTcGVjaWVzSWQpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBTUEVDSUVTX0RCW2lkXTtcbiAgICBjb25zdCBub2RlID0gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgICBub2RlLnNwZWNpZXNJZCA9IGlkO1xuICAgIG5vZGUudml0YWxpdHkgPSBkZWYuYmFzZVZpdGFsaXR5O1xuICAgIG5vZGUubWF4Vml0YWxpdHkgPSBkZWYubWF4Vml0YWxpdHk7XG4gICAgbm9kZS5wbGFjZWRUdXJuID0gMDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaXNjb3ZlcnlEZWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBvb2w6IFNwZWNpZXNJZFtdID0gW107XG4gICAgLy8gV2VpZ2h0ZWQgZGlzY292ZXJ5IGRlY2s6IHJpY2ggbXV0dWFsaXN0cywgY29tbWVuc2FscywgY2xlYW5lcnMsIGFuZCBvY2Nhc2lvbmFsIHBhcmFzaXRlc1xuICAgIGNvbnN0IHdlaWdodHM6IFBhcnRpYWw8UmVjb3JkPFNwZWNpZXNJZCwgbnVtYmVyPj4gPSB7XG4gICAgICBjbG93bmZpc2g6IDMsXG4gICAgICBhbmVtb25lOiAzLFxuICAgICAgY2xlYW5lcl9zaHJpbXA6IDMsXG4gICAgICByZWVmX2Zpc2g6IDMsXG4gICAgICByZW1vcmE6IDIsXG4gICAgICBzZWFfaXNvcG9kOiAyLFxuICAgICAgb3hwZWNrZXI6IDMsXG4gICAgICBidWZmYWxvOiAzLFxuICAgICAgZGVlcjogMyxcbiAgICAgIGJyb21lbGlhZDogMixcbiAgICAgIHRpY2s6IDIsXG4gICAgfTtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIERSQUZUQUJMRV9TUEVDSUVTKSB7XG4gICAgICBjb25zdCBjb3VudCA9IHdlaWdodHNbaWRdID8/IDI7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgcG9vbC5wdXNoKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5kZWNrID0gdGhpcy5zaHVmZmxlKHBvb2wpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJvbURlY2soKTogU3BlY2llc0lkIHtcbiAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5idWlsZERpc2NvdmVyeURlY2soKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZGVjay5wb3AoKSE7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWREcmFmdCgpOiBEcmFmdFNsb3QgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZERyYWZ0SW5kZXggPCAwIHx8IHRoaXMuc2VsZWN0ZWREcmFmdEluZGV4ID49IHRoaXMuZHJhZnQubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZHJhZnRbdGhpcy5zZWxlY3RlZERyYWZ0SW5kZXhdO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdERyYWZ0KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoaW5kZXggPj0gMCAmJiBpbmRleCA8IHRoaXMuZHJhZnQubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkRHJhZnRJbmRleCA9IGluZGV4O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZWZyZXNoRHJhZnRGcm9tRGVjaygpOiB7IHJlZnJlc2hlZDogYm9vbGVhbjsgY29zdDogbnVtYmVyIH0ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4geyByZWZyZXNoZWQ6IGZhbHNlLCBjb3N0OiAwIH07XG4gICAgY29uc3QgY29zdCA9IHRoaXMuZnJlZVJlZnJlc2hBdmFpbGFibGUgPyAwIDogMTA7XG4gICAgaWYgKGNvc3QgPiAwICYmIHRoaXMuc2NvcmUgPCBjb3N0KSB7XG4gICAgICByZXR1cm4geyByZWZyZXNoZWQ6IGZhbHNlLCBjb3N0IH07XG4gICAgfVxuICAgIGlmIChjb3N0ID4gMCkge1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSBjb3N0KTtcbiAgICB9XG4gICAgdGhpcy5mcmVlUmVmcmVzaEF2YWlsYWJsZSA9IGZhbHNlO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmRyYWZ0Lmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoIXRoaXMuZHJhZnRbaV0uaXNBcGV4Qm9udXMpIHtcbiAgICAgICAgdGhpcy5kcmFmdFtpXSA9IHsgdWlkOiB0aGlzLm5leHRVaWQrKywgc3BlY2llc0lkOiB0aGlzLmRyYXdGcm9tRGVjaygpIH07XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc2VsZWN0ZWREcmFmdEluZGV4ID0gTWF0aC5taW4odGhpcy5zZWxlY3RlZERyYWZ0SW5kZXgsIHRoaXMuZHJhZnQubGVuZ3RoIC0gMSk7XG4gICAgcmV0dXJuIHsgcmVmcmVzaGVkOiB0cnVlLCBjb3N0IH07XG4gIH1cblxuICBwdWJsaWMgY2xhaW1BcGV4SWZSZWFkeSgpOiBTcGVjaWVzSWQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFwZXhNZXRlciA8IDEwMCkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hcGV4TWV0ZXIgPSAwO1xuICAgIGNvbnN0IGFwZXhJZCA9IEFQRVhfU1BFQ0lFU1tNYXRoLmZsb29yKHRoaXMubmV4dFJhbmQoKSAqIEFQRVhfU1BFQ0lFUy5sZW5ndGgpXTtcbiAgICAvLyBSZXBsYWNlIHRoZSBsYXN0IG5vbi1hcGV4IHNsb3Qgb3IgcHVzaCBhIDR0aC9ib251cyBzbG90XG4gICAgY29uc3QgcmVwbGFjZUlkeCA9IHRoaXMuZHJhZnQuZmluZEluZGV4KChzKSA9PiAhcy5pc0FwZXhCb251cyk7XG4gICAgY29uc3Qgc2xvdDogRHJhZnRTbG90ID0geyB1aWQ6IHRoaXMubmV4dFVpZCsrLCBzcGVjaWVzSWQ6IGFwZXhJZCwgaXNBcGV4Qm9udXM6IHRydWUgfTtcbiAgICBpZiAocmVwbGFjZUlkeCA+PSAwKSB7XG4gICAgICB0aGlzLmRyYWZ0W3JlcGxhY2VJZHhdID0gc2xvdDtcbiAgICAgIHRoaXMuc2VsZWN0ZWREcmFmdEluZGV4ID0gcmVwbGFjZUlkeDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kcmFmdFswXSA9IHNsb3Q7XG4gICAgICB0aGlzLnNlbGVjdGVkRHJhZnRJbmRleCA9IDA7XG4gICAgfVxuICAgIHJldHVybiBhcGV4SWQ7XG4gIH1cblxuICBwdWJsaWMgY2FuUGxhY2Uoc3BlY2llc0lkOiBTcGVjaWVzSWQsIHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHJvdyA8IDAgfHwgcm93ID49IEdSSURfUk9XUyB8fCBjb2wgPCAwIHx8IGNvbCA+PSBHUklEX0NPTFMpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBub2RlID0gdGhpcy5ncmlkW3Jvd11bY29sXTtcbiAgICBpZiAobm9kZS5zcGVjaWVzSWQgIT09IG51bGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZWYgPSBTUEVDSUVTX0RCW3NwZWNpZXNJZF07XG4gICAgcmV0dXJuIGRlZi5oYWJpdGF0cy5pbmNsdWRlcyhub2RlLmhhYml0YXQpO1xuICB9XG5cbiAgcHVibGljIGdldFZhbGlkTm9kZXMoc3BlY2llc0lkOiBTcGVjaWVzSWQpOiBBcnJheTx7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9PiB7XG4gICAgY29uc3QgdmFsaWQ6IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBpZiAodGhpcy5jYW5QbGFjZShzcGVjaWVzSWQsIHIsIGMpKSB7XG4gICAgICAgICAgdmFsaWQucHVzaCh7IHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB2YWxpZDtcbiAgfVxuXG4gIC8qKiBQcmV2aWV3IHdoYXQgZWNvbG9naWNhbCBsaW5rcyB3b3VsZCBmb3JtIGlmIHBsYWNpbmcgc3BlY2llc0lkIGF0IChyb3csIGNvbCkgKi9cbiAgcHVibGljIHByZXZpZXdQbGFjZW1lbnQoc3BlY2llc0lkOiBTcGVjaWVzSWQsIHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcik6IEFjdGl2ZUxpbmtbXSB7XG4gICAgaWYgKCF0aGlzLmNhblBsYWNlKHNwZWNpZXNJZCwgcm93LCBjb2wpKSByZXR1cm4gW107XG4gICAgY29uc3QgcHJldmlldzogQWN0aXZlTGlua1tdID0gW107XG4gICAgZm9yIChjb25zdCBbZHIsIGRjXSBvZiBPUlRIT19ESVJTKSB7XG4gICAgICBjb25zdCBuciA9IHJvdyArIGRyO1xuICAgICAgY29uc3QgbmMgPSBjb2wgKyBkYztcbiAgICAgIGlmIChuciA8IDAgfHwgbnIgPj0gR1JJRF9ST1dTIHx8IG5jIDwgMCB8fCBuYyA+PSBHUklEX0NPTFMpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb3RoZXIgPSB0aGlzLmdyaWRbbnJdW25jXTtcbiAgICAgIGlmICghb3RoZXIuc3BlY2llc0lkKSBjb250aW51ZTtcbiAgICAgIGlmIChvdGhlci5zcGVjaWVzSWQgPT09ICdpbnZhc2l2ZScgJiYgU1BFQ0lFU19EQltzcGVjaWVzSWRdLmlzQXBleCkge1xuICAgICAgICBwcmV2aWV3LnB1c2goe1xuICAgICAgICAgIHIxOiByb3csXG4gICAgICAgICAgYzE6IGNvbCxcbiAgICAgICAgICByMjogbnIsXG4gICAgICAgICAgYzI6IG5jLFxuICAgICAgICAgIHR5cGU6ICdiaW9jb250cm9sJyxcbiAgICAgICAgICBiZW5lZmljaWFyeTogJ2JvdGgnLFxuICAgICAgICAgIGNsZWFuZWQ6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGV2ID0gZXZhbHVhdGVQYWlyKHNwZWNpZXNJZCwgb3RoZXIuc3BlY2llc0lkKTtcbiAgICAgIGlmIChldikge1xuICAgICAgICBsZXQgdHlwZSA9IGV2LnR5cGU7XG4gICAgICAgIGxldCBjbGVhbmVkID0gZmFsc2U7XG4gICAgICAgIGlmICh0eXBlID09PSAncGFyYXNpdGlzbScpIHtcbiAgICAgICAgICBjb25zdCBwYXJhc2l0ZUlkID0gZXYuYmVuZWZpY2lhcnkgPT09ICdhJyA/IHNwZWNpZXNJZCA6IG90aGVyLnNwZWNpZXNJZDtcbiAgICAgICAgICBjb25zdCBjbGVhbmVySWQgPSBjbGVhbmVyRm9yUGFyYXNpdGUocGFyYXNpdGVJZCk7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgY2xlYW5lcklkICYmXG4gICAgICAgICAgICAodGhpcy5oYXNBZGphY2VudFNwZWNpZXMocm93LCBjb2wsIGNsZWFuZXJJZCkgfHxcbiAgICAgICAgICAgICAgdGhpcy5oYXNBZGphY2VudFNwZWNpZXMobnIsIG5jLCBjbGVhbmVySWQpKVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgdHlwZSA9ICdiaW9jb250cm9sJztcbiAgICAgICAgICAgIGNsZWFuZWQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBwcmV2aWV3LnB1c2goe1xuICAgICAgICAgIHIxOiByb3csXG4gICAgICAgICAgYzE6IGNvbCxcbiAgICAgICAgICByMjogbnIsXG4gICAgICAgICAgYzI6IG5jLFxuICAgICAgICAgIHR5cGUsXG4gICAgICAgICAgYmVuZWZpY2lhcnk6IGV2LmJlbmVmaWNpYXJ5LFxuICAgICAgICAgIGNsZWFuZWQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gcHJldmlldztcbiAgfVxuXG4gIHByaXZhdGUgaGFzQWRqYWNlbnRTcGVjaWVzKHJvdzogbnVtYmVyLCBjb2w6IG51bWJlciwgdGFyZ2V0OiBTcGVjaWVzSWQpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IFtkciwgZGNdIG9mIE9SVEhPX0RJUlMpIHtcbiAgICAgIGNvbnN0IG5yID0gcm93ICsgZHI7XG4gICAgICBjb25zdCBuYyA9IGNvbCArIGRjO1xuICAgICAgaWYgKG5yIDwgMCB8fCBuciA+PSBHUklEX1JPV1MgfHwgbmMgPCAwIHx8IG5jID49IEdSSURfQ09MUykgY29udGludWU7XG4gICAgICBpZiAodGhpcy5ncmlkW25yXVtuY10uc3BlY2llc0lkID09PSB0YXJnZXQpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcmVjb21wdXRlTGlua3MoKTogQWN0aXZlTGlua1tdIHtcbiAgICBjb25zdCBsaW5rczogQWN0aXZlTGlua1tdID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAoIWEuc3BlY2llc0lkKSBjb250aW51ZTtcbiAgICAgICAgLy8gQ2hlY2sgUmlnaHQgYW5kIERvd24gdG8gYXZvaWQgZHVwbGljYXRlIGxpbmtzXG4gICAgICAgIGNvbnN0IGNoZWNrczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICAgICAgW3IsIGMgKyAxXSxcbiAgICAgICAgICBbciArIDEsIGNdLFxuICAgICAgICBdO1xuICAgICAgICBmb3IgKGNvbnN0IFtuciwgbmNdIG9mIGNoZWNrcykge1xuICAgICAgICAgIGlmIChuciA+PSBHUklEX1JPV1MgfHwgbmMgPj0gR1JJRF9DT0xTKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBiID0gdGhpcy5ncmlkW25yXVtuY107XG4gICAgICAgICAgaWYgKCFiLnNwZWNpZXNJZCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZXYgPSBldmFsdWF0ZVBhaXIoYS5zcGVjaWVzSWQsIGIuc3BlY2llc0lkKTtcbiAgICAgICAgICBpZiAoIWV2KSBjb250aW51ZTtcblxuICAgICAgICAgIGxldCB0eXBlID0gZXYudHlwZTtcbiAgICAgICAgICBsZXQgY2xlYW5lZCA9IGZhbHNlO1xuICAgICAgICAgIGlmICh0eXBlID09PSAncGFyYXNpdGlzbScpIHtcbiAgICAgICAgICAgIGNvbnN0IHBhcmFzaXRlSWQgPSBldi5iZW5lZmljaWFyeSA9PT0gJ2EnID8gYS5zcGVjaWVzSWQgOiBiLnNwZWNpZXNJZDtcbiAgICAgICAgICAgIGNvbnN0IGNsZWFuZXJJZCA9IGNsZWFuZXJGb3JQYXJhc2l0ZShwYXJhc2l0ZUlkKTtcbiAgICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICAgY2xlYW5lcklkICYmXG4gICAgICAgICAgICAgICh0aGlzLmhhc0FkamFjZW50U3BlY2llcyhyLCBjLCBjbGVhbmVySWQpIHx8XG4gICAgICAgICAgICAgICAgdGhpcy5oYXNBZGphY2VudFNwZWNpZXMobnIsIG5jLCBjbGVhbmVySWQpKVxuICAgICAgICAgICAgKSB7XG4gICAgICAgICAgICAgIHR5cGUgPSAnYmlvY29udHJvbCc7XG4gICAgICAgICAgICAgIGNsZWFuZWQgPSB0cnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBsaW5rcy5wdXNoKHtcbiAgICAgICAgICAgIHIxOiByLFxuICAgICAgICAgICAgYzE6IGMsXG4gICAgICAgICAgICByMjogbnIsXG4gICAgICAgICAgICBjMjogbmMsXG4gICAgICAgICAgICB0eXBlLFxuICAgICAgICAgICAgYmVuZWZpY2lhcnk6IGV2LmJlbmVmaWNpYXJ5LFxuICAgICAgICAgICAgY2xlYW5lZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFjdGl2ZUxpbmtzID0gbGlua3M7XG4gICAgcmV0dXJuIGxpbmtzO1xuICB9XG5cbiAgcHVibGljIHBsYWNlU2VsZWN0ZWRBdChyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiBQbGFjZW1lbnRSZXN1bHQge1xuICAgIGNvbnN0IGVtcHR5UmVzOiBQbGFjZW1lbnRSZXN1bHQgPSB7XG4gICAgICBzdWNjZXNzOiBmYWxzZSxcbiAgICAgIGxpbmtzOiBbXSxcbiAgICAgIHB1bHNlczogW10sXG4gICAgICBjb2xsYXBzZXM6IFtdLFxuICAgICAgY2xlYXJlZEludmFzaXZlczogW10sXG4gICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgZXZlbnRUcmlnZ2VyZWQ6IG51bGwsXG4gICAgICBhcGV4VW5sb2NrZWQ6IGZhbHNlLFxuICAgICAgZmx1c2hlZE5vZGVzOiBbXSxcbiAgICB9O1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmdldFNlbGVjdGVkRHJhZnQoKTtcbiAgICBpZiAoIXNsb3QgfHwgIXRoaXMuY2FuUGxhY2Uoc2xvdC5zcGVjaWVzSWQsIHJvdywgY29sKSkge1xuICAgICAgcmV0dXJuIGVtcHR5UmVzO1xuICAgIH1cblxuICAgIGNvbnN0IGRlZiA9IFNQRUNJRVNfREJbc2xvdC5zcGVjaWVzSWRdO1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLmdyaWRbcm93XVtjb2xdO1xuICAgIG5vZGUuc3BlY2llc0lkID0gc2xvdC5zcGVjaWVzSWQ7XG4gICAgbm9kZS52aXRhbGl0eSA9IGRlZi5iYXNlVml0YWxpdHk7XG4gICAgbm9kZS5tYXhWaXRhbGl0eSA9IGRlZi5tYXhWaXRhbGl0eTtcbiAgICBub2RlLnBsYWNlZFR1cm4gPSB0aGlzLnR1cm47XG4gICAgbm9kZS5ibGVhY2hpbmdTdHJlc3MgPSBmYWxzZTtcblxuICAgIGNvbnN0IHB1bHNlczogUHVsc2VFdmVudFtdID0gW107XG4gICAgY29uc3QgY2xlYXJlZEludmFzaXZlczogQXJyYXk8eyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfT4gPSBbXTtcbiAgICBsZXQgc2NvcmVEZWx0YSA9IDEyOyAvLyBCYXNlIGhlYWx0aHkgcGxhY2VtZW50IHNjb3JlXG5cbiAgICAvLyBBcGV4IHNwZWNpZXMgaW1tZWRpYXRlbHkgY2xlYXIgYWRqYWNlbnQgSW52YXNpdmUgU2NhdmVuZ2VycyFcbiAgICBpZiAoZGVmLmlzQXBleCkge1xuICAgICAgc2NvcmVEZWx0YSArPSAyNTtcbiAgICAgIGZvciAoY29uc3QgW2RyLCBkY10gb2YgT1JUSE9fRElSUykge1xuICAgICAgICBjb25zdCBuciA9IHJvdyArIGRyO1xuICAgICAgICBjb25zdCBuYyA9IGNvbCArIGRjO1xuICAgICAgICBpZiAobnIgPCAwIHx8IG5yID49IEdSSURfUk9XUyB8fCBuYyA8IDAgfHwgbmMgPj0gR1JJRF9DT0xTKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYWRqID0gdGhpcy5ncmlkW25yXVtuY107XG4gICAgICAgIGlmIChhZGouc3BlY2llc0lkID09PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgYWRqLnNwZWNpZXNJZCA9IG51bGw7XG4gICAgICAgICAgYWRqLnZpdGFsaXR5ID0gMDtcbiAgICAgICAgICBjbGVhcmVkSW52YXNpdmVzLnB1c2goeyByb3c6IG5yLCBjb2w6IG5jIH0pO1xuICAgICAgICAgIHNjb3JlRGVsdGEgKz0gNTA7XG4gICAgICAgICAgcHVsc2VzLnB1c2goe1xuICAgICAgICAgICAgcm93OiBucixcbiAgICAgICAgICAgIGNvbDogbmMsXG4gICAgICAgICAgICB0ZXh0OiAnQ0xFQVJFRCEnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgICAgIHN1YlRleHQ6ICcrNTAnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVjb21wdXRlIGFsbCBhY3RpdmUgZWNvbG9naWNhbCBsaW5rcyBhY3Jvc3MgdGhlIGRpb3JhbWFcbiAgICBjb25zdCBsaW5rcyA9IHRoaXMucmVjb21wdXRlTGlua3MoKTtcbiAgICBjb25zdCBibG9vbU11bHRpcGxpZXIgPSB0aGlzLmV2ZW50U3RhdGUuYWN0aXZlID09PSAnbnV0cmllbnRfYmxvb20nID8gMiA6IDE7XG4gICAgbGV0IGFwZXhHYWluID0gMDtcblxuICAgIC8vIFJlc29sdmUgZWFjaCBsaW5rJ3MgdHVybiBwdWxzZVxuICAgIGZvciAoY29uc3QgbGluayBvZiBsaW5rcykge1xuICAgICAgY29uc3QgbjEgPSB0aGlzLmdyaWRbbGluay5yMV1bbGluay5jMV07XG4gICAgICBjb25zdCBuMiA9IHRoaXMuZ3JpZFtsaW5rLnIyXVtsaW5rLmMyXTtcbiAgICAgIGNvbnN0IGludm9sdmVzTmV3ID1cbiAgICAgICAgKGxpbmsucjEgPT09IHJvdyAmJiBsaW5rLmMxID09PSBjb2wpIHx8IChsaW5rLnIyID09PSByb3cgJiYgbGluay5jMiA9PT0gY29sKTtcblxuICAgICAgaWYgKGxpbmsudHlwZSA9PT0gJ211dHVhbGlzbScpIHtcbiAgICAgICAgY29uc3QgcHRzID0gKGludm9sdmVzTmV3ID8gMzUgOiAxNCkgKiBibG9vbU11bHRpcGxpZXI7XG4gICAgICAgIHNjb3JlRGVsdGEgKz0gcHRzO1xuICAgICAgICB0aGlzLmFkanVzdFZpdGFsaXR5KG4xLCBpbnZvbHZlc05ldyA/IDE0IDogNik7XG4gICAgICAgIHRoaXMuYWRqdXN0Vml0YWxpdHkobjIsIGludm9sdmVzTmV3ID8gMTQgOiA2KTtcbiAgICAgICAgaWYgKGludm9sdmVzTmV3KSB7XG4gICAgICAgICAgdGhpcy5tdXR1YWxpc21zICs9IDE7XG4gICAgICAgICAgYXBleEdhaW4gKz0gMjg7XG4gICAgICAgICAgcHVsc2VzLnB1c2goe1xuICAgICAgICAgICAgcm93OiBsaW5rLnIxLFxuICAgICAgICAgICAgY29sOiBsaW5rLmMxLFxuICAgICAgICAgICAgdGV4dDogYmxvb21NdWx0aXBsaWVyID4gMSA/ICcrLysgMlx1MDBENyEnIDogJysvKycsXG4gICAgICAgICAgICBjb2xvcjogJyM0YWRlODAnLFxuICAgICAgICAgICAgc3ViVGV4dDogYCske01hdGgucm91bmQocHRzIC8gMil9YCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwdWxzZXMucHVzaCh7XG4gICAgICAgICAgICByb3c6IGxpbmsucjIsXG4gICAgICAgICAgICBjb2w6IGxpbmsuYzIsXG4gICAgICAgICAgICB0ZXh0OiBibG9vbU11bHRpcGxpZXIgPiAxID8gJysvKyAyXHUwMEQ3IScgOiAnKy8rJyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzRhZGU4MCcsXG4gICAgICAgICAgICBzdWJUZXh0OiBgKyR7TWF0aC5yb3VuZChwdHMgLyAyKX1gLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGxpbmsudHlwZSA9PT0gJ2NvbW1lbnNhbGlzbScpIHtcbiAgICAgICAgY29uc3QgYmVuTm9kZSA9IGxpbmsuYmVuZWZpY2lhcnkgPT09ICdhJyA/IG4xIDogbjI7XG4gICAgICAgIGNvbnN0IGhvc3ROb2RlID0gbGluay5iZW5lZmljaWFyeSA9PT0gJ2EnID8gbjIgOiBuMTtcbiAgICAgICAgY29uc3QgcHRzID0gaW52b2x2ZXNOZXcgPyAyNCA6IDg7XG4gICAgICAgIHNjb3JlRGVsdGEgKz0gcHRzO1xuICAgICAgICB0aGlzLmFkanVzdFZpdGFsaXR5KGJlbk5vZGUsIGludm9sdmVzTmV3ID8gMTIgOiA1KTtcbiAgICAgICAgaWYgKGludm9sdmVzTmV3KSB7XG4gICAgICAgICAgdGhpcy5jb21tZW5zYWxpc21zICs9IDE7XG4gICAgICAgICAgYXBleEdhaW4gKz0gMTQ7XG4gICAgICAgICAgcHVsc2VzLnB1c2goe1xuICAgICAgICAgICAgcm93OiBiZW5Ob2RlLnJvdyxcbiAgICAgICAgICAgIGNvbDogYmVuTm9kZS5jb2wsXG4gICAgICAgICAgICB0ZXh0OiAnKycsXG4gICAgICAgICAgICBjb2xvcjogJyM2MGE1ZmEnLFxuICAgICAgICAgICAgc3ViVGV4dDogYCske3B0c31gLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHB1bHNlcy5wdXNoKHtcbiAgICAgICAgICAgIHJvdzogaG9zdE5vZGUucm93LFxuICAgICAgICAgICAgY29sOiBob3N0Tm9kZS5jb2wsXG4gICAgICAgICAgICB0ZXh0OiAnMCcsXG4gICAgICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGxpbmsudHlwZSA9PT0gJ2Jpb2NvbnRyb2wnKSB7XG4gICAgICAgIGNvbnN0IGhvc3ROb2RlID0gbGluay5iZW5lZmljaWFyeSA9PT0gJ2EnID8gbjIgOiBuMTtcbiAgICAgICAgY29uc3QgcHRzID0gaW52b2x2ZXNOZXcgPyA0MCA6IDE1O1xuICAgICAgICBzY29yZURlbHRhICs9IHB0cztcbiAgICAgICAgdGhpcy5hZGp1c3RWaXRhbGl0eShob3N0Tm9kZSwgMTIpO1xuICAgICAgICBpZiAoaW52b2x2ZXNOZXcpIHtcbiAgICAgICAgICB0aGlzLnBhcmFzaXRlc0NsZWFuZWQgKz0gMTtcbiAgICAgICAgICBhcGV4R2FpbiArPSAyNTtcbiAgICAgICAgfVxuICAgICAgICBwdWxzZXMucHVzaCh7XG4gICAgICAgICAgcm93OiBob3N0Tm9kZS5yb3csXG4gICAgICAgICAgY29sOiBob3N0Tm9kZS5jb2wsXG4gICAgICAgICAgdGV4dDogJ0NMRUFOICsnLFxuICAgICAgICAgIGNvbG9yOiAnIzJkZDRiZicsXG4gICAgICAgICAgc3ViVGV4dDogYCske3B0c31gLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAobGluay50eXBlID09PSAncGFyYXNpdGlzbScpIHtcbiAgICAgICAgY29uc3QgcGFyTm9kZSA9IGxpbmsuYmVuZWZpY2lhcnkgPT09ICdhJyA/IG4xIDogbjI7XG4gICAgICAgIGNvbnN0IGhvc3ROb2RlID0gbGluay5iZW5lZmljaWFyeSA9PT0gJ2EnID8gbjIgOiBuMTtcbiAgICAgICAgdGhpcy5hZGp1c3RWaXRhbGl0eShwYXJOb2RlLCAxMCk7XG4gICAgICAgIHRoaXMuYWRqdXN0Vml0YWxpdHkoaG9zdE5vZGUsIC0yNik7XG4gICAgICAgIHNjb3JlRGVsdGEgLT0gMTA7XG4gICAgICAgIHB1bHNlcy5wdXNoKHtcbiAgICAgICAgICByb3c6IHBhck5vZGUucm93LFxuICAgICAgICAgIGNvbDogcGFyTm9kZS5jb2wsXG4gICAgICAgICAgdGV4dDogJysnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgIH0pO1xuICAgICAgICBwdWxzZXMucHVzaCh7XG4gICAgICAgICAgcm93OiBob3N0Tm9kZS5yb3csXG4gICAgICAgICAgY29sOiBob3N0Tm9kZS5jb2wsXG4gICAgICAgICAgdGV4dDogJy0yNicsXG4gICAgICAgICAgY29sb3I6ICcjZjQzZjVlJyxcbiAgICAgICAgICBzdWJUZXh0OiAnUEFSQVNJVEUnLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAobGluay50eXBlID09PSAnY29tcGV0aXRpb24nKSB7XG4gICAgICAgIHRoaXMuYWRqdXN0Vml0YWxpdHkobjEsIC04KTtcbiAgICAgICAgdGhpcy5hZGp1c3RWaXRhbGl0eShuMiwgLTgpO1xuICAgICAgICBpZiAoaW52b2x2ZXNOZXcpIHtcbiAgICAgICAgICBwdWxzZXMucHVzaCh7IHJvdzogbjEucm93LCBjb2w6IG4xLmNvbCwgdGV4dDogJy0vLScsIGNvbG9yOiAnI2ZiOTIzYycgfSk7XG4gICAgICAgICAgcHVsc2VzLnB1c2goeyByb3c6IG4yLnJvdywgY29sOiBuMi5jb2wsIHRleHQ6ICctLy0nLCBjb2xvcjogJyNmYjkyM2MnIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW52YXNpdmUgU2NhdmVuZ2VycyByYWRpYXRlIHN0cmVzcyB0byBhZGphY2VudCBsaXZpbmcgc3BlY2llc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtyXVtjXS5zcGVjaWVzSWQgIT09ICdpbnZhc2l2ZScpIGNvbnRpbnVlO1xuICAgICAgICBmb3IgKGNvbnN0IFtkciwgZGNdIG9mIE9SVEhPX0RJUlMpIHtcbiAgICAgICAgICBjb25zdCBuciA9IHIgKyBkcjtcbiAgICAgICAgICBjb25zdCBuYyA9IGMgKyBkYztcbiAgICAgICAgICBpZiAobnIgPCAwIHx8IG5yID49IEdSSURfUk9XUyB8fCBuYyA8IDAgfHwgbmMgPj0gR1JJRF9DT0xTKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBhZGogPSB0aGlzLmdyaWRbbnJdW25jXTtcbiAgICAgICAgICBpZiAoYWRqLnNwZWNpZXNJZCAmJiBhZGouc3BlY2llc0lkICE9PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgICB0aGlzLmFkanVzdFZpdGFsaXR5KGFkaiwgLTEwKTtcbiAgICAgICAgICAgIHB1bHNlcy5wdXNoKHsgcm93OiBuciwgY29sOiBuYywgdGV4dDogJy0xMCcsIGNvbG9yOiAnI2VmNDQ0NCcgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQXBwbHkgYWN0aXZlIENvcmFsIEJsZWFjaGluZyBXYXZlIHN0cmVzcyBvbiByZWVmIG5vZGVzXG4gICAgaWYgKHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmUgPT09ICdjb3JhbF9ibGVhY2hpbmcnKSB7XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBuID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICAgIGlmICghbi5zcGVjaWVzSWQgfHwgbi5zcGVjaWVzSWQgPT09ICdpbnZhc2l2ZScpIGNvbnRpbnVlO1xuICAgICAgICAgIGlmIChuLmhhYml0YXQgPT09ICdjb3JhbCcgfHwgbi5oYWJpdGF0ID09PSAnYW5lbW9uZScpIHtcbiAgICAgICAgICAgIGNvbnN0IHNwID0gU1BFQ0lFU19EQltuLnNwZWNpZXNJZF07XG4gICAgICAgICAgICBjb25zdCBpbk11dHVhbGlzbSA9IHRoaXMuYWN0aXZlTGlua3Muc29tZShcbiAgICAgICAgICAgICAgKGwpID0+XG4gICAgICAgICAgICAgICAgbC50eXBlID09PSAnbXV0dWFsaXNtJyAmJlxuICAgICAgICAgICAgICAgICgobC5yMSA9PT0gciAmJiBsLmMxID09PSBjKSB8fCAobC5yMiA9PT0gciAmJiBsLmMyID09PSBjKSlcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBpZiAoIXNwLmhlYXRUb2xlcmFudCAmJiAhaW5NdXR1YWxpc20pIHtcbiAgICAgICAgICAgICAgbi5ibGVhY2hpbmdTdHJlc3MgPSB0cnVlO1xuICAgICAgICAgICAgICB0aGlzLmFkanVzdFZpdGFsaXR5KG4sIC0xOCk7XG4gICAgICAgICAgICAgIHB1bHNlcy5wdXNoKHtcbiAgICAgICAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgICAgICAgY29sOiBjLFxuICAgICAgICAgICAgICAgIHRleHQ6ICctMTgnLFxuICAgICAgICAgICAgICAgIGNvbG9yOiAnI2ZiOTIzYycsXG4gICAgICAgICAgICAgICAgc3ViVGV4dDogJ0hFQVQnLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIG4uYmxlYWNoaW5nU3RyZXNzID0gZmFsc2U7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgSGFiaXRhdCBDb2xsYXBzZSAodml0YWxpdHkgPD0gMClcbiAgICBjb25zdCBjb2xsYXBzZXM6IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBjb25zdCBuID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAobi5zcGVjaWVzSWQgJiYgbi5zcGVjaWVzSWQgIT09ICdpbnZhc2l2ZScgJiYgbi52aXRhbGl0eSA8PSAwKSB7XG4gICAgICAgICAgbi5zcGVjaWVzSWQgPSAnaW52YXNpdmUnO1xuICAgICAgICAgIG4udml0YWxpdHkgPSAxMDA7XG4gICAgICAgICAgbi5tYXhWaXRhbGl0eSA9IDEwMDtcbiAgICAgICAgICBuLmJsZWFjaGluZ1N0cmVzcyA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuY29sbGFwc2VzICs9IDE7XG4gICAgICAgICAgc2NvcmVEZWx0YSAtPSA2MDtcbiAgICAgICAgICBjb2xsYXBzZXMucHVzaCh7IHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICAgIHB1bHNlcy5wdXNoKHtcbiAgICAgICAgICAgIHJvdzogcixcbiAgICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICAgIHRleHQ6ICdDT0xMQVBTRSEnLFxuICAgICAgICAgICAgY29sb3I6ICcjZWY0NDQ0JyxcbiAgICAgICAgICAgIHN1YlRleHQ6ICctNjAnLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIC8vIFNwcmVhZCBuZWlnaGJvciBzdHJlc3NcbiAgICAgICAgICBmb3IgKGNvbnN0IFtkciwgZGNdIG9mIE9SVEhPX0RJUlMpIHtcbiAgICAgICAgICAgIGNvbnN0IG5yID0gciArIGRyO1xuICAgICAgICAgICAgY29uc3QgbmMgPSBjICsgZGM7XG4gICAgICAgICAgICBpZiAobnIgPCAwIHx8IG5yID49IEdSSURfUk9XUyB8fCBuYyA8IDAgfHwgbmMgPj0gR1JJRF9DT0xTKSBjb250aW51ZTtcbiAgICAgICAgICAgIGNvbnN0IGFkaiA9IHRoaXMuZ3JpZFtucl1bbmNdO1xuICAgICAgICAgICAgaWYgKGFkai5zcGVjaWVzSWQgJiYgYWRqLnNwZWNpZXNJZCAhPT0gJ2ludmFzaXZlJykge1xuICAgICAgICAgICAgICB0aGlzLmFkanVzdFZpdGFsaXR5KGFkaiwgLTEyKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBcGV4IE1ldGVyIHByb2dyZXNzaW9uXG4gICAgY29uc3QgcHJldkFwZXggPSB0aGlzLmFwZXhNZXRlcjtcbiAgICB0aGlzLmFwZXhNZXRlciA9IE1hdGgubWluKDEwMCwgdGhpcy5hcGV4TWV0ZXIgKyBhcGV4R2Fpbik7XG4gICAgY29uc3QgYXBleFVubG9ja2VkID0gcHJldkFwZXggPCAxMDAgJiYgdGhpcy5hcGV4TWV0ZXIgPj0gMTAwO1xuXG4gICAgLy8gVXBkYXRlIHNjb3JlXG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgKyBzY29yZURlbHRhKTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuXG4gICAgLy8gUmVwbGFjZSB1c2VkIGRyYWZ0IGNhcmQgd2l0aCBuZXh0IHNwZWNpZXMgZnJvbSBEaXNjb3ZlcnkgRGVja1xuICAgIHRoaXMuZHJhZnRbdGhpcy5zZWxlY3RlZERyYWZ0SW5kZXhdID0ge1xuICAgICAgdWlkOiB0aGlzLm5leHRVaWQrKyxcbiAgICAgIHNwZWNpZXNJZDogdGhpcy5kcmF3RnJvbURlY2soKSxcbiAgICB9O1xuXG4gICAgLy8gQWR2YW5jZSB0dXJuICYgZW52aXJvbm1lbnRhbCBldmVudHNcbiAgICB0aGlzLnR1cm4gKz0gMTtcbiAgICBpZiAodGhpcy50dXJuICUgMiA9PT0gMSkge1xuICAgICAgdGhpcy5mcmVlUmVmcmVzaEF2YWlsYWJsZSA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgeyB0cmlnZ2VyZWQsIGZsdXNoZWQgfSA9IHRoaXMuYWR2YW5jZUVudmlyb25tZW50YWxFdmVudHMocHVsc2VzKTtcbiAgICB0aGlzLnJlY29tcHV0ZUxpbmtzKCk7XG5cbiAgICAvLyBDaGVjayBleHBlZGl0aW9uIGNvbXBsZXRpb24gb3IgY29sbGFwc2UgZ2FtZSBvdmVyXG4gICAgY29uc3Qgb2NjdXBpZWQgPSB0aGlzLmNvdW50T2NjdXBpZWQoKTtcbiAgICBjb25zdCBlbXB0eVJlbWFpbmluZyA9IEdSSURfUk9XUyAqIEdSSURfQ09MUyAtIG9jY3VwaWVkO1xuICAgIGlmICh0aGlzLmNvbGxhcHNlcyA+PSBNQVhfQ09MTEFQU0VTIHx8IHRoaXMudHVybiA+IE1BWF9UVVJOUyB8fCBlbXB0eVJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBzdWNjZXNzOiB0cnVlLFxuICAgICAgbGlua3M6IHRoaXMuYWN0aXZlTGlua3MsXG4gICAgICBwdWxzZXMsXG4gICAgICBjb2xsYXBzZXMsXG4gICAgICBjbGVhcmVkSW52YXNpdmVzLFxuICAgICAgc2NvcmVEZWx0YSxcbiAgICAgIGV2ZW50VHJpZ2dlcmVkOiB0cmlnZ2VyZWQsXG4gICAgICBhcGV4VW5sb2NrZWQsXG4gICAgICBmbHVzaGVkTm9kZXM6IGZsdXNoZWQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0Vml0YWxpdHkobm9kZTogR3JpZE5vZGUsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBub2RlLnZpdGFsaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4obm9kZS5tYXhWaXRhbGl0eSwgbm9kZS52aXRhbGl0eSArIGRlbHRhKSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VFbnZpcm9ubWVudGFsRXZlbnRzKHB1bHNlczogUHVsc2VFdmVudFtdKToge1xuICAgIHRyaWdnZXJlZDogRW52RXZlbnRUeXBlIHwgbnVsbDtcbiAgICBmbHVzaGVkOiBBcnJheTx7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9PjtcbiAgfSB7XG4gICAgbGV0IHRyaWdnZXJlZDogRW52RXZlbnRUeXBlIHwgbnVsbCA9IG51bGw7XG4gICAgY29uc3QgZmx1c2hlZDogQXJyYXk8eyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfT4gPSBbXTtcblxuICAgIC8vIFRpY2sgZG93biBhY3RpdmUgZXZlbnRcbiAgICBpZiAodGhpcy5ldmVudFN0YXRlLmFjdGl2ZSAhPT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLmV2ZW50U3RhdGUuYWN0aXZlVHVybnNMZWZ0IC09IDE7XG4gICAgICBpZiAodGhpcy5ldmVudFN0YXRlLmFjdGl2ZVR1cm5zTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmUgPSAnbm9uZSc7XG4gICAgICAgIC8vIENsZWFyIGJsZWFjaGluZyBzdHJlc3MgZmxhZ3NcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgICAgIHRoaXMuZ3JpZFtyXVtjXS5ibGVhY2hpbmdTdHJlc3MgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTY2hlZHVsZWQgbWlkLWdhbWUgc2hha2UtdXBzIGF0IHR1cm5zIDUsIDEwLCAxNVxuICAgIGlmICh0aGlzLnR1cm4gPT09IDUpIHtcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmUgPSAnbnV0cmllbnRfYmxvb20nO1xuICAgICAgdGhpcy5ldmVudFN0YXRlLmFjdGl2ZVR1cm5zTGVmdCA9IDM7XG4gICAgICB0aGlzLmV2ZW50U3RhdGUudXBjb21pbmcgPSAnY29yYWxfYmxlYWNoaW5nJztcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS50dXJuc1VudGlsVXBjb21pbmcgPSA1O1xuICAgICAgdHJpZ2dlcmVkID0gJ251dHJpZW50X2Jsb29tJztcbiAgICB9IGVsc2UgaWYgKHRoaXMudHVybiA9PT0gMTApIHtcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmUgPSAnY29yYWxfYmxlYWNoaW5nJztcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmVUdXJuc0xlZnQgPSAyO1xuICAgICAgdGhpcy5ldmVudFN0YXRlLnVwY29taW5nID0gJ21vbnNvb25fZmxvb2QnO1xuICAgICAgdGhpcy5ldmVudFN0YXRlLnR1cm5zVW50aWxVcGNvbWluZyA9IDU7XG4gICAgICB0cmlnZ2VyZWQgPSAnY29yYWxfYmxlYWNoaW5nJztcbiAgICB9IGVsc2UgaWYgKHRoaXMudHVybiA9PT0gMTUpIHtcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS5hY3RpdmUgPSAnbW9uc29vbl9mbG9vZCc7XG4gICAgICB0aGlzLmV2ZW50U3RhdGUuYWN0aXZlVHVybnNMZWZ0ID0gMTtcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS51cGNvbWluZyA9ICdub25lJztcbiAgICAgIHRoaXMuZXZlbnRTdGF0ZS50dXJuc1VudGlsVXBjb21pbmcgPSAwO1xuICAgICAgdHJpZ2dlcmVkID0gJ21vbnNvb25fZmxvb2QnO1xuXG4gICAgICAvLyBNb25zb29uIEZsb29kIGZsdXNoZXMgd2VhayAoPCA0OCB2aXRhbGl0eSkgbm9uLWZsb29kLXJlc2lzdGFudCBzcGVjaWVzICYgcmVzaHVmZmxlcyBvcGVuIG5vZGVzXG4gICAgICBjb25zdCBvcGVuSGFiaXRhdHM6IEhhYml0YXRUeXBlW10gPSBbXTtcbiAgICAgIGNvbnN0IG9wZW5Db29yZHM6IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0+ID0gW107XG5cbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICAgIGNvbnN0IG4gPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgICAgaWYgKG4uc3BlY2llc0lkICYmIG4uc3BlY2llc0lkICE9PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgICBjb25zdCBzcCA9IFNQRUNJRVNfREJbbi5zcGVjaWVzSWRdO1xuICAgICAgICAgICAgaWYgKCFzcC5mbG9vZFJlc2lzdGFudCAmJiBuLnZpdGFsaXR5IDwgNDgpIHtcbiAgICAgICAgICAgICAgbi5zcGVjaWVzSWQgPSBudWxsO1xuICAgICAgICAgICAgICBuLnZpdGFsaXR5ID0gMDtcbiAgICAgICAgICAgICAgZmx1c2hlZC5wdXNoKHsgcm93OiByLCBjb2w6IGMgfSk7XG4gICAgICAgICAgICAgIHB1bHNlcy5wdXNoKHtcbiAgICAgICAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgICAgICAgY29sOiBjLFxuICAgICAgICAgICAgICAgIHRleHQ6ICdGTFVTSEVEJyxcbiAgICAgICAgICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKG4uc3BlY2llc0lkID09PSBudWxsKSB7XG4gICAgICAgICAgICBvcGVuSGFiaXRhdHMucHVzaChuLmhhYml0YXQpO1xuICAgICAgICAgICAgb3BlbkNvb3Jkcy5wdXNoKHsgcm93OiByLCBjb2w6IGMgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNodWZmbGVkSGFiaXRhdHMgPSB0aGlzLnNodWZmbGUob3BlbkhhYml0YXRzKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3BlbkNvb3Jkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCB7IHJvdywgY29sIH0gPSBvcGVuQ29vcmRzW2ldO1xuICAgICAgICB0aGlzLmdyaWRbcm93XVtjb2xdLmhhYml0YXQgPSBzaHVmZmxlZEhhYml0YXRzW2ldO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBVcGRhdGUgY291bnRkb3duIHRvIG5leHQgc2NoZWR1bGVkIGV2ZW50XG4gICAgICBpZiAodGhpcy50dXJuIDwgNSkge1xuICAgICAgICB0aGlzLmV2ZW50U3RhdGUudXBjb21pbmcgPSAnbnV0cmllbnRfYmxvb20nO1xuICAgICAgICB0aGlzLmV2ZW50U3RhdGUudHVybnNVbnRpbFVwY29taW5nID0gNSAtIHRoaXMudHVybjtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50dXJuIDwgMTApIHtcbiAgICAgICAgdGhpcy5ldmVudFN0YXRlLnVwY29taW5nID0gJ2NvcmFsX2JsZWFjaGluZyc7XG4gICAgICAgIHRoaXMuZXZlbnRTdGF0ZS50dXJuc1VudGlsVXBjb21pbmcgPSAxMCAtIHRoaXMudHVybjtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50dXJuIDwgMTUpIHtcbiAgICAgICAgdGhpcy5ldmVudFN0YXRlLnVwY29taW5nID0gJ21vbnNvb25fZmxvb2QnO1xuICAgICAgICB0aGlzLmV2ZW50U3RhdGUudHVybnNVbnRpbFVwY29taW5nID0gMTUgLSB0aGlzLnR1cm47XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmV2ZW50U3RhdGUudXBjb21pbmcgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMuZXZlbnRTdGF0ZS50dXJuc1VudGlsVXBjb21pbmcgPSAwO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB7IHRyaWdnZXJlZCwgZmx1c2hlZCB9O1xuICB9XG5cbiAgcHVibGljIGNvdW50T2NjdXBpZWQoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9ST1dTOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtyXVtjXS5zcGVjaWVzSWQgIT09IG51bGwpIGNvdW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFNQRUNJRVNfREIgfSBmcm9tICcuLi9kYXRhL2Vjb2xvZ3knO1xuaW1wb3J0IHsgRWNvU2ltdWxhdGlvbiwgTUFYX0NPTExBUFNFUywgTUFYX1RVUk5TIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBFbnZFdmVudFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdERyYWZ0OiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25SZWZyZXNoRGVjazogKCkgPT4gdm9pZDtcbiAgb25DbGFpbUFwZXg6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzaW06IEVjb1NpbXVsYXRpb247XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcblxuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgdHVybkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10dXJuJykhO1xuICBwcml2YXRlIGJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmVzdCcpITtcblxuICBwcml2YXRlIGV2ZW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBldmVudEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhZGdlJykhO1xuICBwcml2YXRlIGV2ZW50VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC10ZXh0JykhO1xuXG4gIHByaXZhdGUgZHJhZnRDYXJkc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWZ0LWNhcmRzJykhO1xuICBwcml2YXRlIGRlY2tTdWJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWNrLXN1YicpITtcbiAgcHJpdmF0ZSBhcGV4Qm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwZXgtYm94JykhO1xuICBwcml2YXRlIGFwZXhQY3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcGV4LXBjdCcpITtcbiAgcHJpdmF0ZSBhcGV4RmlsbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwZXgtYmFyLWZpbGwnKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSE7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBidG5EZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZWNrJykhO1xuXG4gIHByaXZhdGUgc3VtbWFyeUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmFkZ2UnKSE7XG4gIHByaXZhdGUgc3VtbWFyeVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgc3VtbWFyeURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1kZXNjJykhO1xuICBwcml2YXRlIHN1bVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zY29yZScpITtcbiAgcHJpdmF0ZSBzdW1CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1iZXN0JykhO1xuICBwcml2YXRlIHN1bU11dHVhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW0tbXV0dWFsJykhO1xuICBwcml2YXRlIHN1bUNsZWFuZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWNsZWFuZWQnKSE7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBFY29TaW11bGF0aW9uLCBhdWRpbzogQXVkaW9NYW5hZ2VyLCBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2ltID0gc2ltO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGVjay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlZnJlc2hEZWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFwZXhCb3guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGFpbUFwZXgoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSB0aGlzLnNpbS5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNPdmVyID0gdGhpcy5zaW0uc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc092ZXIpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgaXNPdmVyKTtcblxuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5zY29yZSk7XG4gICAgdGhpcy50dXJuRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1pbih0aGlzLnNpbS50dXJuLCBNQVhfVFVSTlMpfSAvICR7TUFYX1RVUk5TfWA7XG4gICAgdGhpcy5iZXN0RWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uaGlnaFNjb3JlKTtcblxuICAgIHRoaXMuc3luY0V2ZW50QmFubmVyKCk7XG4gICAgdGhpcy5zeW5jRHJhZnREb2NrKCk7XG5cbiAgICBpZiAoaXNPdmVyKSB7XG4gICAgICB0aGlzLnN5bmNTdW1tYXJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jRXZlbnRCYW5uZXIoKTogdm9pZCB7XG4gICAgY29uc3QgZXYgPSB0aGlzLnNpbS5ldmVudFN0YXRlO1xuICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnZXZlbnQtYmxvb20nLCAnZXZlbnQtYmxlYWNoaW5nJywgJ2V2ZW50LW1vbnNvb24nKTtcblxuICAgIGlmIChldi5hY3RpdmUgIT09ICdub25lJykge1xuICAgICAgY29uc3QgaW5mbyA9IHRoaXMuZGVzY3JpYmVFdmVudChldi5hY3RpdmUpO1xuICAgICAgdGhpcy5ldmVudEJhbm5lci5jbGFzc0xpc3QuYWRkKGluZm8uY3NzQ2xhc3MpO1xuICAgICAgdGhpcy5ldmVudEJhZGdlLnRleHRDb250ZW50ID0gYEFDVElWRSAoJHtldi5hY3RpdmVUdXJuc0xlZnR9VClgO1xuICAgICAgdGhpcy5ldmVudFRleHQuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtpbmZvLnRpdGxlfTwvc3Ryb25nPjogJHtpbmZvLmRlc2N9YDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoZXYudXBjb21pbmcgIT09ICdub25lJykge1xuICAgICAgY29uc3QgaW5mbyA9IHRoaXMuZGVzY3JpYmVFdmVudChldi51cGNvbWluZyk7XG4gICAgICB0aGlzLmV2ZW50QmFkZ2UudGV4dENvbnRlbnQgPSBgSU4gJHtldi50dXJuc1VudGlsVXBjb21pbmd9IFRVUk4ke2V2LnR1cm5zVW50aWxVcGNvbWluZyA9PT0gMSA/ICcnIDogJ1MnfWA7XG4gICAgICB0aGlzLmV2ZW50VGV4dC5pbm5lckhUTUwgPSBgPHN0cm9uZz4ke2luZm8udGl0bGV9PC9zdHJvbmc+OiAke2luZm8uZGVzY31gO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRCYWRnZS50ZXh0Q29udGVudCA9ICdDQUxNIFNFQVMnO1xuICAgIHRoaXMuZXZlbnRUZXh0LmlubmVySFRNTCA9ICc8c3Ryb25nPkZpbmFsIFN0cmV0Y2g8L3N0cm9uZz46IE1heGltaXplIGhlYWx0aHkgcGFpcnMhJztcbiAgfVxuXG4gIHByaXZhdGUgZGVzY3JpYmVFdmVudCh0eXBlOiBFbnZFdmVudFR5cGUpOiB7IHRpdGxlOiBzdHJpbmc7IGRlc2M6IHN0cmluZzsgY3NzQ2xhc3M6IHN0cmluZyB9IHtcbiAgICBzd2l0Y2ggKHR5cGUpIHtcbiAgICAgIGNhc2UgJ251dHJpZW50X2Jsb29tJzpcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB0aXRsZTogJ051dHJpZW50IEJsb29tJyxcbiAgICAgICAgICBkZXNjOiAnMlx1MDBENyBwb2ludHMgZm9yIGFjdGl2ZSBNdXR1YWxpc20gKCsvKykhJyxcbiAgICAgICAgICBjc3NDbGFzczogJ2V2ZW50LWJsb29tJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ2NvcmFsX2JsZWFjaGluZyc6XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdGl0bGU6ICdDb3JhbCBCbGVhY2hpbmcnLFxuICAgICAgICAgIGRlc2M6ICdQYWlyIHJlZWYgbm9kZXMgb3IgdXNlIGhlYXQtdG9sZXJhbnQgZmlzaCEnLFxuICAgICAgICAgIGNzc0NsYXNzOiAnZXZlbnQtYmxlYWNoaW5nJyxcbiAgICAgICAgfTtcbiAgICAgIGNhc2UgJ21vbnNvb25fZmxvb2QnOlxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHRpdGxlOiAnTW9uc29vbiBGbG9vZCcsXG4gICAgICAgICAgZGVzYzogJ0ZsdXNoZXMgd2VhayAoPDQ4KSB0b2tlbnMgJiByZXNodWZmbGVzIG9wZW4gdGlsZXMhJyxcbiAgICAgICAgICBjc3NDbGFzczogJ2V2ZW50LW1vbnNvb24nLFxuICAgICAgICB9O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgcmV0dXJuIHsgdGl0bGU6ICdUcm9waWNhbCBCcmVlemUnLCBkZXNjOiAnRWNvc3lzdGVtIHN0YWJsZS4nLCBjc3NDbGFzczogJycgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNEcmFmdERvY2soKTogdm9pZCB7XG4gICAgdGhpcy5kcmFmdENhcmRzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICB0aGlzLnNpbS5kcmFmdC5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGRlZiA9IFNQRUNJRVNfREJbc2xvdC5zcGVjaWVzSWRdO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdkcmFmdC1jYXJkJztcbiAgICAgIGlmIChpZHggPT09IHRoaXMuc2ltLnNlbGVjdGVkRHJhZnRJbmRleCkgY2FyZC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgaWYgKGRlZi5pc0FwZXgpIGNhcmQuY2xhc3NMaXN0LmFkZCgnYXBleC1jYXJkJyk7XG4gICAgICBpZiAoZGVmLmlzUGFyYXNpdGUpIGNhcmQuY2xhc3NMaXN0LmFkZCgncGFyYXNpdGUtY2FyZCcpO1xuXG4gICAgICBjb25zdCBiaW9tZUxhYmVsID0gZGVmLmJpb21lID09PSAncmVlZicgPyAnUmVlZicgOiAnQ2Fub3B5JztcbiAgICAgIGNvbnN0IGJpb21lQ2xzID0gZGVmLmJpb21lID09PSAncmVlZicgPyAnYmlvbWUtcmVlZicgOiAnYmlvbWUtbGFuZCc7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC10b3Atcm93XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLWJpb21lLXBpbGwgJHtiaW9tZUNsc31cIj4ke2Jpb21lTGFiZWx9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1yb2xlLXBpbGwgcm9sZS0ke2RlZi5yb2xlQ2xhc3N9XCI+JHtkZWYucm9sZUxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxpbWcgY2xhc3M9XCJjYXJkLXRodW1iXCIgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvJHtkZWYuc3ByaXRlS2V5fS5wbmdcIiBhbHQ9XCIke2RlZi5uYW1lfVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1uYW1lXCI+JHtkZWYubmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtaGludFwiPiR7ZGVmLmhpbnR9PC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0RHJhZnQoaWR4KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRyYWZ0Q2FyZHNFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlZnJlc2hMYWJlbCA9IHRoaXMuc2ltLmZyZWVSZWZyZXNoQXZhaWxhYmxlID8gJ0ZyZWUgUmVmcmVzaCcgOiAnUmVmcmVzaCAoLTEwKSc7XG4gICAgdGhpcy5kZWNrU3ViRWwudGV4dENvbnRlbnQgPSBgJHtyZWZyZXNoTGFiZWx9ICgke3RoaXMuc2ltLmRlY2subGVuZ3RofSlgO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKHRoaXMuc2ltLmFwZXhNZXRlcikpO1xuICAgIHRoaXMuYXBleFBjdEVsLnRleHRDb250ZW50ID0gcGN0ID49IDEwMCA/ICdSRUFEWSEnIDogYCR7cGN0fSVgO1xuICAgIHRoaXMuYXBleEZpbGxFbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmFwZXhCb3guY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBwY3QgPj0gMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1N1bW1hcnkoKTogdm9pZCB7XG4gICAgY29uc3QgY29sbGFwc2VkT3V0ID0gdGhpcy5zaW0uY29sbGFwc2VzID49IE1BWF9DT0xMQVBTRVM7XG4gICAgaWYgKGNvbGxhcHNlZE91dCkge1xuICAgICAgdGhpcy5zdW1tYXJ5QmFkZ2UudGV4dENvbnRlbnQgPSAnRWNvc3lzdGVtIENvbGxhcHNlJztcbiAgICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gJ0ludmFzaXZlIFRha2VvdmVyISc7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RvbyBtYW55IGhhYml0YXRzIGNvbGxhcHNlZCB1bmRlciB1bmNoZWNrZWQgc3RyZXNzLiBQYWlyIENsZWFuZXIgc3BlY2llcyBiZXNpZGUgcGFyYXNpdGVzIGFuZCBzdW1tb24gQXBleCBwcm90ZWN0b3JzIG5leHQgcnVuISc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbS5zY29yZSA+PSA4MDApIHtcbiAgICAgIHRoaXMuc3VtbWFyeUJhZGdlLnRleHRDb250ZW50ID0gJ01hc3RlciBFY29sb2dpc3QnO1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnUmFkaWFudCBTeW1iaW9zaXMhJztcbiAgICAgIHRoaXMuc3VtbWFyeURlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAnWW91ciB0cm9waWNhbCByZWVmIGFuZCByYWluZm9yZXN0IGNhbm9weSBhcmUgZmxvdXJpc2hpbmcgd2l0aCBiYWxhbmNlZCBtdXR1YWxpc20sIGNvbW1lbnNhbGlzbSwgYW5kIGJpb2NvbnRyb2wuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdW1tYXJ5QmFkZ2UudGV4dENvbnRlbnQgPSAnRXhwZWRpdGlvbiBDb21wbGV0ZSc7XG4gICAgICB0aGlzLnN1bW1hcnlUaXRsZS50ZXh0Q29udGVudCA9ICdUaHJpdmluZyBIYWJpdGF0ISc7XG4gICAgICB0aGlzLnN1bW1hcnlEZXNjLnRleHRDb250ZW50ID1cbiAgICAgICAgJ0dyZWF0IGZpZWxkIHdvcmshIENoYWluIG1vcmUgTXV0dWFsaXNtICgrLyspIHBhaXJzIGR1cmluZyBOdXRyaWVudCBCbG9vbXMgdG8gdW5sb2NrIEFwZXggYW5jaG9ycyBldmVuIGZhc3Rlci4nO1xuICAgIH1cblxuICAgIHRoaXMuc3VtU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaW0uc2NvcmUpO1xuICAgIHRoaXMuc3VtQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNpbS5oaWdoU2NvcmUpO1xuICAgIHRoaXMuc3VtTXV0dWFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2ltLm11dHVhbGlzbXMpO1xuICAgIHRoaXMuc3VtQ2xlYW5lZC50ZXh0Q29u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QUFBLE1BQ2pDLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDdkI7QUFFQSxhQUFTLGtCQUF3QjtBQUMvQixnQkFBVSxTQUFTLElBQUk7QUFDdkIsZ0JBQVUsUUFBUSxJQUFJO0FBQ3RCLGdCQUFVLFlBQVksSUFBSTtBQUMxQixnQkFBVSxPQUFPLElBQUk7QUFDckIsZ0JBQVUsUUFBUSxLQUFLLElBQUksR0FBRyxnQkFBZ0IsSUFBSSxTQUFTO0FBQzNELGdCQUFVLFlBQVksSUFBSTtBQUMxQixnQkFBVSxhQUFhLElBQUk7QUFDM0IsZ0JBQVUsZ0JBQWdCLElBQUk7QUFDOUIsZ0JBQVUsbUJBQW1CLElBQUk7QUFDakMsZ0JBQVUsWUFBWSxJQUFJO0FBQzFCLGdCQUFVLGNBQWMsSUFBSSxXQUFXO0FBQ3ZDLGdCQUFVLHFCQUFxQixJQUFJO0FBQ25DLGdCQUFVLGdCQUFnQixJQUFJLGNBQWM7QUFBQSxJQUM5QztBQUVBLFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsS0FBSyxDQUFDLFlBQW9CO0FBQ3hCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGVBQUssS0FBSyxZQUFZLElBQUksSUFBSSxJQUFJLFNBQVMsT0FBTztBQUFBLFFBQ3BEO0FBQ0Esd0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxNQUNBLE9BQU8sTUFBTTtBQUNYLGFBQUssTUFBTSxNQUFNLGNBQWM7QUFBQSxNQUNqQztBQUFBLE1BQ0EsUUFBUSxNQUFNO0FBQ1osYUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxXQUFXLE1BQU07QUFDZixZQUFJLE1BQU0sSUFBSTtBQUNkLGNBQU0sVUFBVTtBQUNoQixZQUFJLEtBQUs7QUFDVCx3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsaUJBQWlCLENBQUMsS0FBYSxRQUFnQixjQUFjLEtBQUssR0FBRztBQUFBLElBQ3ZFO0FBRUEsUUFBSSxLQUFLO0FBQ1Qsb0JBQWdCO0FBQUEsRUFDbEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
