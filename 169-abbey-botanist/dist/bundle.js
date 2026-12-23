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

  // ../tmp/pf-build-phaser-shim-7gpqMs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-7gpqMs/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/conservatory_bgm.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const files = {
        pot_place: "assets/audio/sfx_pot_place.wav",
        brush: "assets/audio/sfx_brush.wav",
        cell_click: "assets/audio/sfx_cell_click.wav",
        bloom_chime: "assets/audio/sfx_bloom_chime.wav",
        rare_bloom: "assets/audio/sfx_rare_bloom.wav",
        badge_jingle: "assets/audio/sfx_badge_jingle.wav",
        coin: "assets/audio/sfx_coin.wav",
        error: "assets/audio/sfx_error.wav"
      };
      Object.keys(files).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [files[key]],
          volume: key === "cell_click" ? 0.45 : 0.62,
          preload: true
        });
      });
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
      if (this.muted) return;
      if (!this.unlocked) this.unlock();
      try {
        this.sfx[key]?.play();
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/genetics.ts
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function normalizeAllelePair(a, b) {
    const aUpper = a === a.toUpperCase();
    const bUpper = b === b.toUpperCase();
    if (aUpper && !bUpper) return a + b;
    if (!aUpper && bUpper) return b + a;
    return a + b;
  }
  function getPhenotypeLabel(g) {
    if (g.species === "pea") {
      const color = g.color.includes("A") ? "Purple" : "White";
      const height = g.height.includes("T") ? "Tall" : "Dwarf";
      return `${height} ${color} Pea`;
    }
    const snapColor = g.color === "RR" ? "Crimson" : g.color === "Rr" ? "Striped" : "Ivory";
    return `${snapColor} Snapdragon`;
  }
  function getShortPhenotype(g, mode) {
    if (g.species === "pea") {
      if (mode === "color") return g.color.includes("A") ? "Purple" : "White";
      if (mode === "height") return g.height.includes("T") ? "Tall" : "Dwarf";
      const c = g.color.includes("A") ? "Purple" : "White";
      const h = g.height.includes("T") ? "Tall" : "Dwarf";
      return `${h} ${c}`;
    }
    return g.color === "RR" ? "Crimson" : g.color === "Rr" ? "Striped" : "Ivory";
  }
  function getSpriteKey(g) {
    if (g.species === "pea") {
      const isPurple = g.color.includes("A");
      const isTall = g.height.includes("T");
      if (isTall && isPurple) return "pea_purple";
      if (isTall && !isPurple) return "pea_white";
      if (!isTall && isPurple) return "pea_dwarf_purple";
      return "pea_dwarf_white";
    }
    if (g.color === "RR") return "snapdragon_crimson";
    if (g.color === "Rr") return "snapdragon_striped";
    return "snapdragon_ivory";
  }
  function getDisplayGenotype(g, mode) {
    const heightStr = g.mysteryHeight ? "T?" : g.height;
    if (mode === "color") return g.color;
    if (mode === "height") return heightStr;
    if (g.species === "snapdragon") return g.color;
    return `${g.color}${heightStr}`;
  }
  function getSeedDotColor(g) {
    if (g.species === "pea") {
      return g.color.includes("A") ? "#8c56b8" : "#f4f0e4";
    }
    if (g.color === "RR") return "#b52a37";
    if (g.color === "Rr") return "#e59a32";
    return "#f5ebd6";
  }
  function getGametes(g, mode) {
    if (mode === "color") {
      return [g.color[0], g.color[1]];
    }
    if (mode === "height") {
      return [g.height[0], g.height[1]];
    }
    const c0 = g.color[0];
    const c1 = g.color[1];
    const h0 = g.height[0];
    const h1 = g.height[1];
    return [c0 + h0, c0 + h1, c1 + h0, c1 + h1];
  }
  function chooseDefaultCrossMode(a, b, preferredMode) {
    if (a.species === "snapdragon") return "color";
    if (a.mysteryHeight || b.mysteryHeight) return "height";
    if (preferredMode) return preferredMode;
    if (a.height === "tt" && b.height.includes("T") || b.height === "tt" && a.height.includes("T")) {
      return "height";
    }
    if (a.color === "Aa" && a.height === "Tt" && b.color === "Aa" && b.height === "Tt") {
      return "dihybrid";
    }
    return "color";
  }
  function buildPunnettSquare(parentAPlot, parentBPlot, parentA, parentB, mode) {
    const gA = parentA.genotype;
    const gB = parentB.genotype;
    const gametesTop = getGametes(gA, mode);
    const gametesLeft = getGametes(gB, mode);
    const isTestCross = gA.species === "pea" && mode === "height" && (Boolean(gA.mysteryHeight) && gB.height === "tt" || Boolean(gB.mysteryHeight) && gA.height === "tt");
    const revealedGenotype = isTestCross ? gA.mysteryHeight ? gA.height : gB.height : void 0;
    const cells = [];
    const phenotypeCounts = {};
    for (let r = 0; r < gametesLeft.length; r++) {
      for (let c = 0; c < gametesTop.length; c++) {
        const gRow = gametesLeft[r];
        const gCol = gametesTop[c];
        let childColor = gA.color;
        let childHeight = gA.height;
        if (mode === "color") {
          childColor = normalizeAllelePair(gRow, gCol);
          childHeight = normalizeAllelePair(gA.height[r % 2], gB.height[c % 2]);
        } else if (mode === "height") {
          childHeight = normalizeAllelePair(gRow, gCol);
          childColor = normalizeAllelePair(gA.color[r % 2], gB.color[c % 2]);
        } else {
          childColor = normalizeAllelePair(gRow[0], gCol[0]);
          childHeight = normalizeAllelePair(gRow[1], gCol[1]);
        }
        const childGenotype = {
          species: gA.species,
          color: childColor,
          height: childHeight,
          mysteryHeight: false
        };
        const pheno = getShortPhenotype(childGenotype, mode);
        phenotypeCounts[pheno] = (phenotypeCounts[pheno] ?? 0) + 1;
        const isRecessiveReveal = mode === "color" && childColor === "aa" && gA.color === "Aa" && gB.color === "Aa" || mode === "color" && childColor === "rr" && gA.color === "Rr" && gB.color === "Rr" || mode === "height" && childHeight === "tt" || mode === "dihybrid" && childColor === "aa" && childHeight === "tt";
        cells.push({
          row: r,
          col: c,
          gameteRow: gRow,
          gameteCol: gCol,
          genotype: childGenotype,
          displayGenotype: getDisplayGenotype(childGenotype, mode),
          phenotypeLabel: pheno,
          spriteKey: getSpriteKey(childGenotype),
          isRecessiveReveal,
          filled: false
        });
      }
    }
    let orderedCounts;
    if (gA.species === "snapdragon" && phenotypeCounts["Crimson"] && phenotypeCounts["Striped"] && phenotypeCounts["Ivory"]) {
      orderedCounts = [
        phenotypeCounts["Crimson"],
        phenotypeCounts["Striped"],
        phenotypeCounts["Ivory"]
      ];
    } else {
      orderedCounts = Object.values(phenotypeCounts).sort((x, y) => y - x);
    }
    let divisor = orderedCounts[0] ?? 1;
    for (let i = 1; i < orderedCounts.length; i++) {
      divisor = gcd(divisor, orderedCounts[i]);
    }
    const simplified = orderedCounts.map((n) => Math.round(n / divisor));
    const ratioString = simplified.length === 1 ? "1:0" : simplified.join(":");
    return {
      species: gA.species,
      mode,
      parentAPlot,
      parentBPlot,
      parentA,
      parentB,
      gametesTop,
      gametesLeft,
      cells,
      ratioString,
      phenotypeCounts,
      isTestCross,
      revealedGenotype
    };
  }
  function getDiscoveredTag(g) {
    if (g.species === "pea") {
      const cDesc = g.color === "AA" ? "AA (True-Breeding Purple Pea)" : g.color === "Aa" ? "Aa (Purple Pea Carrier)" : "aa (Recessive White Pea)";
      const hDesc = g.height === "tt" ? "tt (Dwarf Pea)" : g.height === "Tt" ? "Tt (Tall Carrier)" : "TT (Pure Tall)";
      return `${cDesc} \u2022 ${hDesc}`;
    }
    if (g.color === "RR") return "RR (Crimson Snapdragon)";
    if (g.color === "Rr") return "Rr (Striped Snapdragon)";
    return "rr (Ivory Snapdragon)";
  }

  // src/orders.ts
  var CORE_ROYAL_ORDERS = [
    {
      id: "order_1_monohybrid_3_1",
      number: 1,
      title: "Royal Abbey Bouquet",
      description: "Cross two heterozygous Purple Peas (Aa \xD7 Aa) to reveal hidden White blossoms in a 3:1 ratio.",
      targetRatioLabel: "3:1 Purple:White",
      rewardCoins: 40,
      rewardBadges: 1,
      species: "pea",
      requiredMode: "color",
      matchType: "ratio",
      expectedRatio: "3:1",
      hint: "Select the two Aa Purple Pea pots with the Pollination Brush!"
    },
    {
      id: "order_2_testcross",
      number: 2,
      title: "The Abbot\u2019s Tall Pea Mystery",
      description: "Test-cross Mystery Tall Pea (T?) with a Dwarf Tester (tt) to reveal its hidden genotype!",
      targetRatioLabel: "Test-Cross T? \xD7 tt",
      rewardCoins: 55,
      rewardBadges: 1,
      species: "pea",
      requiredMode: "height",
      matchType: "testcross",
      hint: "Cross the pot marked T? with the short Dwarf Pea (tt) pot."
    },
    {
      id: "order_3_snapdragon_1_2_1",
      number: 3,
      title: "Conservatory Striped Display",
      description: "Cross two Striped Snapdragons (Rr \xD7 Rr) to bloom a 1:2:1 Crimson:Striped:Ivory ratio.",
      targetRatioLabel: "1:2:1 Snapdragons",
      rewardCoins: 65,
      rewardBadges: 1,
      species: "snapdragon",
      requiredMode: "color",
      matchType: "ratio",
      expectedRatio: "1:2:1",
      hint: "Select both Striped Snapdragon (Rr) pots to cross them!"
    },
    {
      id: "order_4_ratio_1_1",
      number: 4,
      title: "Monastery Seed Split",
      description: "Breed a balanced 1:1 Purple:White pea batch by crossing a carrier (Aa) with a recessive white pea (aa).",
      targetRatioLabel: "1:1 Purple:White",
      rewardCoins: 75,
      rewardBadges: 1,
      species: "pea",
      requiredMode: "color",
      matchType: "ratio",
      expectedRatio: "1:1",
      hint: "Cross a Purple Carrier (Aa) with a White Pea (aa) pot."
    },
    {
      id: "order_5_dihybrid",
      number: 5,
      title: "Grand Royal Prize Exhibition",
      description: "Perform a 4\xD74 Dihybrid Cross (AaTt \xD7 AaTt) to hit the classic 9:3:3:1 phenotype ratio!",
      targetRatioLabel: "9:3:3:1 Dihybrid",
      rewardCoins: 110,
      rewardBadges: 2,
      species: "pea",
      requiredMode: "dihybrid",
      matchType: "ratio",
      expectedRatio: "9:3:3:1",
      hint: "Cross two AaTt Purple Peas and make sure the workbench is in 4\xD74 Dihybrid mode!"
    }
  ];
  function getOrderForIndex(completedCount) {
    if (completedCount < CORE_ROYAL_ORDERS.length) {
      return CORE_ROYAL_ORDERS[completedCount];
    }
    const cycle = (completedCount - CORE_ROYAL_ORDERS.length) % 4;
    const num = completedCount + 1;
    if (cycle === 0) {
      return {
        id: `endless_${num}_3_1`,
        number: num,
        title: `Royal Gala Commission #${num}`,
        description: "Deliver a fresh 3:1 Purple:White pea cross (Aa \xD7 Aa) for the Duke\u2019s banquet.",
        targetRatioLabel: "3:1 Purple:White",
        rewardCoins: 60,
        rewardBadges: 1,
        species: "pea",
        requiredMode: "color",
        matchType: "ratio",
        expectedRatio: "3:1",
        hint: "Cross two Aa Purple Pea carriers."
      };
    }
    if (cycle === 1) {
      return {
        id: `endless_${num}_snap`,
        number: num,
        title: `Crimson & Gold Showcase #${num}`,
        description: "Cross Striped Snapdragons (Rr \xD7 Rr) to bloom a 1:2:1 bouquet.",
        targetRatioLabel: "1:2:1 Snapdragons",
        rewardCoins: 70,
        rewardBadges: 1,
        species: "snapdragon",
        requiredMode: "color",
        matchType: "ratio",
        expectedRatio: "1:2:1",
        hint: "Cross two Rr Striped Snapdragons."
      };
    }
    if (cycle === 2) {
      return {
        id: `endless_${num}_1_1`,
        number: num,
        title: `Abbey Apothecary Order #${num}`,
        description: "Cross a carrier with a recessive plant to achieve a 1:1 ratio.",
        targetRatioLabel: "1:1 Ratio",
        rewardCoins: 65,
        rewardBadges: 1,
        species: "pea",
        matchType: "ratio",
        expectedRatio: "1:1",
        hint: "Cross Aa \xD7 aa (color) or Tt \xD7 tt (height)."
      };
    }
    return {
      id: `endless_${num}_dihybrid`,
      number: num,
      title: `Grand Scholar\u2019s Dihybrid #${num}`,
      description: "Produce a 9:3:3:1 dihybrid batch using two double-heterozygous peas (AaTt \xD7 AaTt).",
      targetRatioLabel: "9:3:3:1 Dihybrid",
      rewardCoins: 120,
      rewardBadges: 2,
      species: "pea",
      requiredMode: "dihybrid",
      matchType: "ratio",
      expectedRatio: "9:3:3:1",
      hint: "Cross two AaTt peas in 4\xD74 Dihybrid mode."
    };
  }
  function doesCrossFulfillOrder(result, order) {
    if (result.species !== order.species) return false;
    if (order.requiredMode && result.mode !== order.requiredMode) return false;
    if (order.matchType === "testcross") {
      return result.isTestCross;
    }
    if (order.matchType === "ratio" && order.expectedRatio) {
      return result.ratioString === order.expectedRatio;
    }
    return false;
  }

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 40,
    badges: 0,
    generation: 1,
    completedOrderCount: 0,
    upgrades: {
      extraPlotsLevel: 0,
      autoWaterer: false,
      goldenBrush: false
    },
    discoveredGenotypes: ["Aa (Purple Pea Carrier)", "tt (Dwarf Pea Tester)"],
    pedigree: [],
    bestBadges: 0
  };
  function getLocalStorageSafe() {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    if (storage?.get) {
      try {
        raw = await Promise.race([
          storage.get("abbey_botanist_save_v1", null),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
      } catch {
        raw = null;
      }
    } else {
      const ls = getLocalStorageSafe();
      if (ls) {
        try {
          const text = ls.getItem("abbey_botanist_save_v1");
          if (text) raw = JSON.parse(text);
        } catch {
          raw = memoryStore.get("abbey_botanist_save_v1") ?? null;
        }
      } else {
        raw = memoryStore.get("abbey_botanist_save_v1") ?? null;
      }
    }
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const u = r.upgrades && typeof r.upgrades === "object" ? r.upgrades : {};
    return {
      schemaVersion: 1,
      coins: Number.isFinite(r.coins) ? Math.max(0, Number(r.coins)) : DEFAULT_SAVE.coins,
      badges: Number.isFinite(r.badges) ? Math.max(0, Number(r.badges)) : DEFAULT_SAVE.badges,
      generation: Number.isFinite(r.generation) ? Math.max(1, Number(r.generation)) : DEFAULT_SAVE.generation,
      completedOrderCount: Number.isFinite(r.completedOrderCount) ? Math.max(0, Number(r.completedOrderCount)) : 0,
      upgrades: {
        extraPlotsLevel: Number.isFinite(u.extraPlotsLevel) ? Math.min(2, Math.max(0, Number(u.extraPlotsLevel))) : 0,
        autoWaterer: Boolean(u.autoWaterer),
        goldenBrush: Boolean(u.goldenBrush)
      },
      discoveredGenotypes: Array.isArray(r.discoveredGenotypes) ? r.discoveredGenotypes.filter((x) => typeof x === "string") : [...DEFAULT_SAVE.discoveredGenotypes],
      pedigree: Array.isArray(r.pedigree) ? r.pedigree.slice(0, 30) : [],
      bestBadges: Number.isFinite(r.bestBadges) ? Math.max(0, Number(r.bestBadges)) : 0
    };
  }
  async function saveGameData(data) {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set("abbey_botanist_save_v1", data);
        await storage.set("best_badges", Math.max(data.bestBadges, data.badges));
        return;
      } catch {
      }
    }
    const ls = getLocalStorageSafe();
    if (ls) {
      try {
        ls.setItem("abbey_botanist_save_v1", JSON.stringify(data));
        return;
      } catch {
      }
    }
    memoryStore.set("abbey_botanist_save_v1", structuredClone(data));
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          const snap = getSnapshot();
          return {
            abbey_botanist_save_v1: snap,
            best_badges: Math.max(snap.bestBadges, snap.badges)
          };
        },
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/gameController.ts
  var GameController = class extends eventemitter3_default {
    constructor(audio) {
      super();
      this.audio = audio;
      this.initStartingGreenhouse();
      this.hydrateSaveAsync();
      this.registerWindowHandle();
    }
    audio;
    screen = "title";
    paused = false;
    coins = DEFAULT_SAVE.coins;
    badges = DEFAULT_SAVE.badges;
    bestBadges = 0;
    generation = 1;
    completedOrderCount = 0;
    upgrades = structuredClone(DEFAULT_SAVE.upgrades);
    discoveredGenotypes = new Set(DEFAULT_SAVE.discoveredGenotypes);
    pedigree = [];
    plots = [];
    seeds = [];
    toolMode = "pollinate";
    selectedSeedId = null;
    selectedPlots = [];
    activePunnett = null;
    festival = {
      active: false,
      title: "Spring Conservatory Festival",
      goalText: "Breed a 1:2:1 Striped Snapdragon cross before Scholar Cedric!",
      species: "snapdragon",
      expectedRatio: "1:2:1",
      timeRemaining: 0,
      duration: 45,
      rivalProgress: 0,
      rewardCoins: 90
    };
    nextPlantUid = 1;
    passiveWaterTimer = 0;
    unsubscribeAutoSave = null;
    createPlant(genotype, label) {
      return {
        id: `plant_${this.nextPlantUid++}`,
        label: label ?? getPhenotypeLabel(genotype),
        genotype: { ...genotype },
        generation: this.generation,
        plantedAt: Date.now()
      };
    }
    initStartingGreenhouse() {
      const unlockedCount = this.getUnlockedPlotCount();
      this.plots = [];
      for (let i = 0; i < 16; i++) {
        this.plots.push({
          index: i,
          unlocked: i < unlockedCount,
          plant: null
        });
      }
      this.plots[0].plant = this.createPlant({ species: "pea", color: "Aa", height: "Tt" }, "Purple Carrier");
      this.plots[1].plant = this.createPlant({ species: "pea", color: "Aa", height: "Tt" }, "Purple Carrier");
      this.plots[2].plant = this.createPlant(
        { species: "pea", color: "AA", height: "Tt", mysteryHeight: true },
        "Mystery Tall #1"
      );
      this.plots[3].plant = this.createPlant({ species: "pea", color: "aa", height: "tt" }, "Dwarf Tester");
      this.plots[4].plant = this.createPlant({ species: "snapdragon", color: "Rr", height: "TT" }, "Striped Snap");
      this.plots[5].plant = this.createPlant({ species: "snapdragon", color: "Rr", height: "TT" }, "Striped Snap");
      this.seeds = [
        {
          id: "seed_pea_AaTt",
          label: "Purple Pea",
          genotype: { species: "pea", color: "Aa", height: "Tt" },
          count: 3
        },
        {
          id: "seed_pea_aatt",
          label: "Dwarf Tester",
          genotype: { species: "pea", color: "aa", height: "tt" },
          count: 3
        },
        {
          id: "seed_snap_Rr",
          label: "Striped Snap",
          genotype: { species: "snapdragon", color: "Rr", height: "TT" },
          count: 2
        }
      ];
      this.selectedSeedId = this.seeds[0].id;
    }
    hydrateSaveAsync() {
      void loadSaveData().then((save) => {
        this.coins = save.coins;
        this.badges = save.badges;
        this.bestBadges = Math.max(save.bestBadges, save.badges);
        this.generation = save.generation;
        this.completedOrderCount = save.completedOrderCount;
        this.upgrades = { ...save.upgrades };
        this.discoveredGenotypes = new Set(save.discoveredGenotypes);
        this.pedigree = [...save.pedigree];
        this.syncUnlockedPlots();
        this.emitState();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.buildSaveSnapshot());
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        coins: this.coins,
        badges: this.badges,
        bestBadges: Math.max(this.bestBadges, this.badges),
        generation: this.generation,
        completedOrderCount: this.completedOrderCount,
        upgrades: { ...this.upgrades },
        discoveredGenotypes: Array.from(this.discoveredGenotypes),
        pedigree: this.pedigree.slice(0, 25)
      };
    }
    persistCheckpoint() {
      void saveGameData(this.buildSaveSnapshot());
    }
    getUnlockedPlotCount() {
      if (this.upgrades.extraPlotsLevel >= 2) return 16;
      if (this.upgrades.extraPlotsLevel === 1) return 12;
      return 8;
    }
    syncUnlockedPlots() {
      const count = this.getUnlockedPlotCount();
      for (let i = 0; i < this.plots.length; i++) {
        this.plots[i].unlocked = i < count;
      }
    }
    getActiveOrder() {
      return getOrderForIndex(this.completedOrderCount);
    }
    startGame() {
      this.audio.unlock();
      this.audio.play("bloom_chime");
      this.screen = "playing";
      this.emitState();
      this.emit("toast", "Select two flowering pots to open the Punnett Square!");
    }
    setToolMode(mode) {
      this.audio.unlock();
      this.audio.play("cell_click");
      this.toolMode = mode;
      if (mode !== "pollinate") {
        this.selectedPlots = [];
      }
      this.emitState();
    }
    selectSeed(seedId) {
      this.audio.unlock();
      this.audio.play("cell_click");
      this.selectedSeedId = seedId;
      this.toolMode = "plant";
      this.selectedPlots = [];
      this.emitState();
    }
    handlePlotClick(plotIndex) {
      if (this.screen !== "playing" || this.activePunnett) return;
      this.audio.unlock();
      const slot = this.plots[plotIndex];
      if (!slot || !slot.unlocked) {
        this.audio.play("error");
        this.emit("toast", "Unlock more plots in the Conservatory Shop!");
        return;
      }
      if (this.toolMode === "plant") {
        if (slot.plant) {
          this.audio.play("error");
          this.emit("toast", "That clay pot already holds a plant. Pick an empty pot!");
          return;
        }
        const pkt = this.seeds.find((s) => s.id === this.selectedSeedId && s.count > 0);
        if (!pkt) {
          this.audio.play("error");
          this.emit("toast", "No seeds left in that packet \u2014 buy more in Shop or breed offspring!");
          return;
        }
        pkt.count -= 1;
        slot.plant = this.createPlant(pkt.genotype, pkt.label);
        this.discoveredGenotypes.add(getDiscoveredTag(pkt.genotype));
        this.audio.play("pot_place");
        this.emit("bloom", { plotIndices: [plotIndex], rare: false, goldenFlash: false });
        this.emitState();
        return;
      }
      if (this.toolMode === "sell") {
        if (!slot.plant) {
          this.audio.play("error");
          return;
        }
        const occupied = this.plots.filter((p) => p.unlocked && p.plant).length;
        if (occupied <= 2) {
          this.audio.play("error");
          this.emit("toast", "Keep at least 2 parent plants in the greenhouse!");
          return;
        }
        const value = slot.plant.genotype.rareMutation ? 28 : slot.plant.genotype.species === "snapdragon" ? 16 : 12;
        slot.plant = null;
        this.coins += value;
        this.audio.play("coin");
        this.emit("toast", `Sold surplus pot for +${value} Coins!`);
        this.persistCheckpoint();
        this.emitState();
        return;
      }
      if (!slot.plant) {
        this.audio.play("error");
        this.emit("toast", "Empty pot! Switch to Plant Seed or select a flowering pot.");
        return;
      }
      if (this.selectedPlots.includes(plotIndex)) {
        this.selectedPlots = this.selectedPlots.filter((i) => i !== plotIndex);
        this.audio.play("cell_click");
        this.emitState();
        return;
      }
      if (this.selectedPlots.length === 0) {
        this.selectedPlots = [plotIndex];
        this.audio.play("brush");
        this.emit("botanist_move", plotIndex);
        this.emitState();
        return;
      }
      const firstSlot = this.plots[this.selectedPlots[0]];
      if (!firstSlot?.plant) {
        this.selectedPlots = [plotIndex];
        this.emitState();
        return;
      }
      if (firstSlot.plant.genotype.species !== slot.plant.genotype.species) {
        this.audio.play("error");
        this.emit("toast", "Cross plants of the same species (Pea \xD7 Pea or Snapdragon \xD7 Snapdragon)!");
        return;
      }
      this.selectedPlots = [firstSlot.index, plotIndex];
      this.audio.play("brush");
      this.emit("botanist_move", plotIndex);
      const activeOrder = this.getActiveOrder();
      const preferredMode = activeOrder.species === firstSlot.plant.genotype.species ? activeOrder.requiredMode : void 0;
      const defaultMode = chooseDefaultCrossMode(firstSlot.plant.genotype, slot.plant.genotype, preferredMode);
      this.activePunnett = buildPunnettSquare(
        firstSlot.index,
        plotIndex,
        firstSlot.plant,
        slot.plant,
        defaultMode
      );
      this.emitState();
    }
    switchPunnettMode() {
      if (!this.activePunnett || this.activePunnett.species !== "pea") return;
      this.audio.play("cell_click");
      const modes = ["color", "height", "dihybrid"];
      const idx = modes.indexOf(this.activePunnett.mode);
      const nextMode = modes[(idx + 1) % modes.length];
      this.activePunnett = buildPunnettSquare(
        this.activePunnett.parentAPlot,
        this.activePunnett.parentBPlot,
        this.activePunnett.parentA,
        this.activePunnett.parentB,
        nextMode
      );
      this.emitState();
    }
    fillPunnettCell(cellIndex) {
      if (!this.activePunnett) return;
      const cell = this.activePunnett.cells[cellIndex];
      if (!cell || cell.filled) return;
      cell.filled = true;
      this.audio.play("cell_click");
      this.emitState();
    }
    autoFillPunnett() {
      if (!this.activePunnett) return;
      let changed = false;
      for (const c of this.activePunnett.cells) {
        if (!c.filled) {
          c.filled = true;
          changed = true;
        }
      }
      if (changed) {
        this.audio.play("bloom_chime");
        this.emitState();
      }
    }
    closePunnett() {
      this.activePunnett = null;
      this.selectedPlots = [];
      this.audio.play("cell_click");
      this.emitState();
    }
    confirmPunnettCross() {
      const res = this.activePunnett;
      if (!res) return;
      res.cells.forEach((c) => {
        c.filled = true;
      });
      this.generation += 1;
      const alteredPlots = [res.parentAPlot, res.parentBPlot];
      let triggeredRare = false;
      let popupText = `Ratio ${res.ratioString}!`;
      if (res.isTestCross) {
        const mysteryPlot = res.parentA.genotype.mysteryHeight ? res.parentAPlot : res.parentBPlot;
        const targetPlant = this.plots[mysteryPlot]?.plant;
        if (targetPlant) {
          targetPlant.genotype.mysteryHeight = false;
          targetPlant.label = targetPlant.genotype.height === "Tt" ? "Revealed Tall (Tt)" : "Revealed Tall (TT)";
          triggeredRare = true;
          popupText = `Revealed: ${targetPlant.genotype.height}!`;
        }
      }
      const emptySlots = this.plots.filter((p) => p.unlocked && !p.plant);
      const sortedCells = [...res.cells].sort(
        (a, b) => Number(b.isRecessiveReveal) - Number(a.isRecessiveReveal)
      );
      const uniqueCells = [];
      const seenKeys = /* @__PURE__ */ new Set();
      for (const cell of sortedCells) {
        const k = `${cell.genotype.color}_${cell.genotype.height}`;
        if (!seenKeys.has(k)) {
          seenKeys.add(k);
          uniqueCells.push(cell);
        }
      }
      const toPlantCount = Math.min(emptySlots.length, 2, uniqueCells.length);
      for (let i = 0; i < toPlantCount; i++) {
        const chosen = uniqueCells[i];
        const mutationRoll = this.upgrades.goldenBrush ? 0.35 : 0.14;
        const isRare = chosen.isRecessiveReveal || Math.random() < mutationRoll;
        if (isRare) triggeredRare = true;
        const childGeno = {
          ...chosen.genotype,
          rareMutation: isRare
        };
        emptySlots[i].plant = this.createPlant(childGeno);
        alteredPlots.push(emptySlots[i].index);
        this.discoveredGenotypes.add(getDiscoveredTag(childGeno));
      }
      for (const cell of uniqueCells.slice(0, 2)) {
        this.addSeedToTray(cell.genotype, 1);
        this.discoveredGenotypes.add(getDiscoveredTag(cell.genotype));
      }
      this.pedigree.unshift({
        id: `ped_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        generation: this.generation,
        summary: `${res.parentA.label} \xD7 ${res.parentB.label} (${res.mode})`,
        ratio: res.ratioString,
        note: res.isTestCross ? `Test-cross revealed ${res.revealedGenotype}` : void 0
      });
      if (this.pedigree.length > 25) this.pedigree.pop();
      const order = this.getActiveOrder();
      let orderFulfilled = false;
      if (doesCrossFulfillOrder(res, order)) {
        orderFulfilled = true;
        const bonus = this.upgrades.goldenBrush ? Math.round(order.rewardCoins * 0.25) : 0;
        const totalCoins = order.rewardCoins + bonus;
        this.coins += totalCoins;
        this.badges += order.rewardBadges;
        this.bestBadges = Math.max(this.bestBadges, this.badges);
        this.completedOrderCount += 1;
        triggeredRare = true;
        popupText = `Order Filled! +${totalCoins} Coins`;
        this.audio.play("badge_jingle");
        this.emit("toast", `Royal Order Complete! +${totalCoins} Coins & +${order.rewardBadges} Badge!`);
        const nextOrder = this.getActiveOrder();
        if (nextOrder.matchType === "testcross") {
          const hasMystery = this.plots.some((p) => p.unlocked && p.plant?.genotype.mysteryHeight);
          if (!hasMystery) {
            const open = this.plots.find((p) => p.unlocked && !p.plant);
            if (open) {
              open.plant = this.createPlant(
                { species: "pea", color: "AA", height: "Tt", mysteryHeight: true },
                "Mystery Tall"
              );
            }
          }
        }
      }
      if (this.festival.active && res.species === this.festival.species && res.ratioString === this.festival.expectedRatio) {
        this.festival.active = false;
        this.coins += this.festival.rewardCoins;
        this.badges += 2;
        this.bestBadges = Math.max(this.bestBadges, this.badges);
        triggeredRare = true;
        this.audio.play("badge_jingle");
        this.emit("toast", `Festival Victory! You beat Scholar Cedric! +${this.festival.rewardCoins} Coins & +2 Badges!`);
      }
      if (!orderFulfilled) {
        this.audio.play(triggeredRare ? "rare_bloom" : "bloom_chime");
        if (res.isTestCross) {
          this.emit("toast", `Test-Cross Complete! Hidden genotype revealed: ${res.revealedGenotype}`);
        } else {
          this.emit("toast", `Cross complete! Offspring ratio: ${res.ratioString}`);
        }
      }
      this.activePunnett = null;
      this.selectedPlots = [];
      this.emit("bloom", {
        plotIndices: alteredPlots,
        rare: triggeredRare,
        goldenFlash: triggeredRare || orderFulfilled,
        popupText
      });
      this.persistCheckpoint();
      this.emitState();
    }
    addSeedToTray(genotype, amount) {
      const id = `seed_${genotype.species}_${genotype.color}_${genotype.height}`;
      const existing = this.seeds.find((s) => s.id === id);
      if (existing) {
        existing.count += amount;
      } else {
        this.seeds.push({
          id,
          label: getPhenotypeLabel(genotype).replace(" Pea", "").replace(" Snapdragon", " Snap"),
          genotype: { ...genotype, mysteryHeight: false },
          count: amount
        });
      }
    }
    startFestival() {
      if (this.festival.active) {
        this.emit("toast", "A Seasonal Festival race is already underway!");
        return;
      }
      this.audio.unlock();
      this.audio.play("rare_bloom");
      const variants = [
        {
          title: "Spring Blossom Race vs. Scholar Cedric",
          goalText: "Breed a 1:2:1 Striped Snapdragon cross (Rr \xD7 Rr) first!",
          species: "snapdragon",
          expectedRatio: "1:2:1",
          duration: 45,
          rewardCoins: 85
        },
        {
          title: "Summer Pea Trial vs. Scholar Cedric",
          goalText: "Breed a 3:1 Purple:White Pea cross (Aa \xD7 Aa) first!",
          species: "pea",
          expectedRatio: "3:1",
          duration: 40,
          rewardCoins: 75
        }
      ];
      const pick = variants[this.generation % variants.length];
      this.festival = {
        ...pick,
        active: true,
        timeRemaining: pick.duration,
        rivalProgress: 0
      };
      this.emit("toast", `Festival Started! ${pick.goalText}`);
      this.emitState();
    }
    buyUpgrade(kind) {
      this.audio.unlock();
      if (kind === "extra_plots") {
        if (this.upgrades.extraPlotsLevel >= 2) return;
        const cost = this.upgrades.extraPlotsLevel === 0 ? 50 : 95;
        if (this.coins < cost) {
          this.audio.play("error");
          this.emit("toast", `Need ${cost} Coins for Extra Clay Plots!`);
          return;
        }
        this.coins -= cost;
        this.upgrades.extraPlotsLevel += 1;
        this.syncUnlockedPlots();
        this.audio.play("badge_jingle");
        this.emit("toast", `Greenhouse expanded to ${this.getUnlockedPlotCount()} plots!`);
      } else if (kind === "auto_waterer") {
        if (this.upgrades.autoWaterer) return;
        const cost = 65;
        if (this.coins < cost) {
          this.audio.play("error");
          this.emit("toast", `Need ${cost} Coins for Auto-Waterer!`);
          return;
        }
        this.coins -= cost;
        this.upgrades.autoWaterer = true;
        this.audio.play("badge_jingle");
        this.emit("toast", "Auto-Waterer installed! Earns passive nectar coins.");
      } else if (kind === "golden_brush") {
        if (this.upgrades.goldenBrush) return;
        const cost = 80;
        if (this.coins < cost) {
          this.audio.play("error");
          this.emit("toast", `Need ${cost} Coins for Golden Pollination Brush!`);
          return;
        }
        this.coins -= cost;
        this.upgrades.goldenBrush = true;
        this.audio.play("rare_bloom");
        this.emit("toast", "Golden Brush equipped! +25% Order Coins & higher rare mutations!");
      }
      this.persistCheckpoint();
      this.emitState();
    }
    buySeedPacket(kind) {
      this.audio.unlock();
      const costs = {
        AaTt: 18,
        aatt: 15,
        Rr: 22,
        mystery: 20
      };
      const cost = costs[kind];
      if (this.coins < cost) {
        this.audio.play("error");
        this.emit("toast", `Need ${cost} Coins to buy this seed packet.`);
        return;
      }
      this.coins -= cost;
      this.audio.play("coin");
      if (kind === "AaTt") {
        this.addSeedToTray({ species: "pea", color: "Aa", height: "Tt" }, 2);
      } else if (kind === "aatt") {
        this.addSeedToTray({ species: "pea", color: "aa", height: "tt" }, 2);
      } else if (kind === "Rr") {
        this.addSeedToTray({ species: "snapdragon", color: "Rr", height: "TT" }, 2);
      } else {
        const open = this.plots.find((p) => p.unlocked && !p.plant);
        if (open) {
          const hiddenHeight = Math.random() < 0.7 ? "Tt" : "TT";
          open.plant = this.createPlant(
            { species: "pea", color: "AA", height: hiddenHeight, mysteryHeight: true },
            "Mystery Tall"
          );
          this.emit("bloom", { plotIndices: [open.index], rare: false, goldenFlash: false });
        } else {
          this.addSeedToTray({ species: "pea", color: "AA", height: "Tt", mysteryHeight: true }, 1);
        }
      }
      this.emit("toast", "Botanical stock added to your conservatory!");
      this.persistCheckpoint();
      this.emitState();
    }
    step(dtSeconds) {
      if (this.screen !== "playing" || this.paused) return;
      if (this.upgrades.autoWaterer) {
        this.passiveWaterTimer += dtSeconds;
        if (this.passiveWaterTimer >= 8) {
          this.passiveWaterTimer -= 8;
          this.coins += 3;
          this.emitState();
        }
      }
      if (this.festival.active) {
        this.festival.timeRemaining = Math.max(0, this.festival.timeRemaining - dtSeconds);
        this.festival.rivalProgress = Math.min(
          100,
          (this.festival.duration - this.festival.timeRemaining) / this.festival.duration * 100
        );
        if (this.festival.timeRemaining <= 0) {
          this.festival.active = false;
          this.audio.play("error");
          this.emit("toast", "Scholar Cedric finished the festival specimen first! Try again anytime.");
        }
        this.emitState();
      }
    }
    emitState() {
      this.syncWindowHandle();
      this.emit("state");
    }
    registerWindowHandle() {
      const ctrl = this;
      window.game = {
        state: {
          screen: this.screen,
          score: this.badges * 100 + this.coins,
          coins: this.coins,
          badges: this.badges,
          generation: this.generation,
          activeOrderId: this.getActiveOrder().id,
          selectedPlots: [...this.selectedPlots],
          punnettOpen: Boolean(this.activePunnett),
          festivalActive: this.festival.active,
          player: { x: 0, y: 0 }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.1));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            ctrl.step(dt);
          }
        },
        pause() {
          ctrl.paused = true;
        },
        resume() {
          ctrl.paused = false;
        },
        startGame() {
          ctrl.startGame();
        }
      };
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.score = this.badges * 100 + this.coins;
      window.game.state.coins = this.coins;
      window.game.state.badges = this.badges;
      window.game.state.generation = this.generation;
      window.game.state.activeOrderId = this.getActiveOrder().id;
      window.game.state.selectedPlots = [...this.selectedPlots];
      window.game.state.punnettOpen = Boolean(this.activePunnett);
      window.game.state.festivalActive = this.festival.active;
    }
    destroy() {
      this.unsubscribeAutoSave?.();
    }
  };

  // src/scenes/GreenhouseScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var GreenhouseScene = class extends import_phaser.default.Scene {
    controller;
    bg;
    tableGraphics;
    plotVisuals = [];
    botanist;
    scholar;
    scholarLabel;
    dustMotes = [];
    goldenFlashRect;
    botanistTargetX = 0;
    botanistTargetY = 0;
    elapsed = 0;
    boundOnState = () => this.syncFromState();
    boundOnBloom = (ev) => this.playBloomVfx(ev);
    boundOnBotanistMove = (plotIdx) => this.moveBotanistToPlot(plotIdx);
    boundOnResize = () => this.layoutScene();
    constructor() {
      super({ key: "GreenhouseScene" });
    }
    setController(ctrl) {
      this.controller = ctrl;
    }
    preload() {
      this.load.image("conservatory_floor", "assets/backgrounds/conservatory_floor.png");
      this.load.image("pot_empty", "assets/sprites/pot_empty.png");
      this.load.image("pea_purple", "assets/sprites/pea_purple.png");
      this.load.image("pea_white", "assets/sprites/pea_white.png");
      this.load.image("pea_dwarf_purple", "assets/sprites/pea_dwarf_purple.png");
      this.load.image("pea_dwarf_white", "assets/sprites/pea_dwarf_white.png");
      this.load.image("snapdragon_striped", "assets/sprites/snapdragon_striped.png");
      this.load.image("snapdragon_crimson", "assets/sprites/snapdragon_crimson.png");
      this.load.image("snapdragon_ivory", "assets/sprites/snapdragon_ivory.png");
      this.load.image("botanist", "assets/sprites/botanist.png");
      this.load.image("scholar_npc", "assets/sprites/scholar_npc.png");
    }
    create() {
      this.plotVisuals = [];
      this.dustMotes = [];
      this.elapsed = 0;
      if (!this.textures.exists("sparkle_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16771481, 1);
        g.fillCircle(12, 12, 10);
        g.fillStyle(16777215, 0.9);
        g.fillCircle(12, 12, 5);
        g.generateTexture("sparkle_dot", 24, 24);
        g.destroy();
      }
      this.bg = this.add.image(0, 0, "conservatory_floor").setOrigin(0.5, 0.5).setDepth(0);
      this.tableGraphics = this.add.graphics().setDepth(2);
      for (let i = 0; i < 16; i++) {
        const container = this.add.container(0, 0).setDepth(10 + i);
        const shadow = this.add.ellipse(0, 12, 74, 26, 2956302, 0.32);
        const glowHalo = this.add.ellipse(0, 4, 88, 42, 16242027, 0);
        const selectionRing = this.add.ellipse(0, 10, 84, 34, 0, 0);
        selectionRing.setStrokeStyle(3.5, 16108380, 1);
        selectionRing.setVisible(false);
        const potSprite = this.add.image(0, 14, "pot_empty").setOrigin(0.5, 0.88);
        const labelBg = this.add.rectangle(0, 32, 84, 20, 3875860, 0.86).setStrokeStyle(1.5, 13935690, 0.9);
        const labelText = this.add.text(0, 32, "Empty", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#fdf6e6",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5);
        const mysteryBadge = this.add.text(22, -46, "T?", {
          fontFamily: "Spectral, serif",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#fff6d6",
          backgroundColor: "#a84725",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const hitZone = this.add.zone(0, -10, 96, 108).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          this.controller?.handlePlotClick(i);
        });
        hitZone.on("pointerover", () => {
          if (this.controller?.screen === "playing" && !this.controller.activePunnett) {
            this.tweens.add({
              targets: potSprite,
              y: 9,
              duration: 110,
              ease: "Sine.easeOut"
            });
          }
        });
        hitZone.on("pointerout", () => {
          this.tweens.add({
            targets: potSprite,
            y: 14,
            duration: 120,
            ease: "Sine.easeOut"
          });
        });
        container.add([shadow, glowHalo, selectionRing, potSprite, labelBg, labelText, mysteryBadge, hitZone]);
        this.plotVisuals.push({
          index: i,
          container,
          shadow,
          selectionRing,
          glowHalo,
          potSprite,
          labelBg,
          labelText,
          mysteryBadge,
          hitZone,
          baseY: 0
        });
      }
      this.botanist = this.add.image(0, 0, "botanist").setOrigin(0.5, 0.85).setDepth(40);
      this.scholar = this.add.image(0, 0, "scholar_npc").setOrigin(0.5, 0.85).setDepth(40).setVisible(false);
      this.scholarLabel = this.add.text(0, 0, "Scholar Cedric", {
        fontFamily: "Spectral, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fdf3e2",
        backgroundColor: "#522938",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(41).setVisible(false);
      for (let i = 0; i < 22; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width || 1280),
          import_phaser.default.Math.Between(0, this.scale.height || 720),
          import_phaser.default.Math.FloatBetween(1.8, 3.6),
          16774084,
          import_phaser.default.Math.FloatBetween(0.25, 0.6)
        ).setDepth(45);
        this.dustMotes.push({
          obj: mote,
          vx: import_phaser.default.Math.FloatBetween(6, 16),
          vy: import_phaser.default.Math.FloatBetween(-6, 6),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.goldenFlashRect = this.add.rectangle(0, 0, 100, 100, 16770180, 0).setOrigin(0, 0).setDepth(60);
      this.scale.on("resize", this.boundOnResize);
      if (this.controller) {
        this.controller.on("state", this.boundOnState);
        this.controller.on("bloom", this.boundOnBloom);
        this.controller.on("botanist_move", this.boundOnBotanistMove);
      }
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.boundOnResize);
        if (this.controller) {
          this.controller.off("state", this.boundOnState);
          this.controller.off("bloom", this.boundOnBloom);
          this.controller.off("botanist_move", this.boundOnBotanistMove);
        }
      });
      this.layoutScene();
      this.syncFromState();
    }
    layoutScene() {
      const w = Math.max(320, this.scale.width);
      const h = Math.max(320, this.scale.height);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.goldenFlashRect.setSize(w, h);
      const isNarrow = w < 720;
      const topSafe = isNarrow ? 132 : 96;
      const bottomSafe = isNarrow ? 128 : 94;
      const availW = w - (isNarrow ? 36 : 210);
      const availH = Math.max(180, h - topSafe - bottomSafe);
      const unlockedCount = this.controller ? this.controller.getUnlockedPlotCount() : 8;
      const cols = unlockedCount <= 8 ? 4 : unlockedCount <= 12 ? 4 : 4;
      const rows = Math.ceil(unlockedCount / cols);
      const cellW = Math.min(150, availW / cols);
      const cellH = Math.min(138, availH / Math.max(2, rows));
      const gridW = cols * cellW;
      const gridH = rows * cellH;
      const startX = w * 0.5 - gridW * 0.5 + cellW * 0.5;
      const startY = topSafe + availH * 0.5 - gridH * 0.5 + cellH * 0.5 + 8;
      this.tableGraphics.clear();
      const benchPadX = 24;
      const benchPadY = 18;
      const bx = w * 0.5 - gridW * 0.5 - benchPadX;
      const by = startY - cellH * 0.5 - benchPadY;
      const bw = gridW + benchPadX * 2;
      const bh = gridH + benchPadY * 2;
      this.tableGraphics.fillStyle(2627594, 0.3);
      this.tableGraphics.fillRoundedRect(bx + 6, by + 10, bw, bh, 18);
      this.tableGraphics.fillStyle(8213299, 0.92);
      this.tableGraphics.fillRoundedRect(bx, by, bw, bh, 16);
      this.tableGraphics.lineStyle(4, 4927260, 1);
      this.tableGraphics.strokeRoundedRect(bx, by, bw, bh, 16);
      this.tableGraphics.lineStyle(1.5, 13935690, 0.55);
      this.tableGraphics.strokeRoundedRect(bx + 7, by + 7, bw - 14, bh - 14, 12);
      this.tableGraphics.lineStyle(1, 6044450, 0.45);
      for (let r = 1; r < rows; r++) {
        const py = by + benchPadY + r * cellH;
        this.tableGraphics.lineBetween(bx + 12, py, bx + bw - 12, py);
      }
      const potScaleBase = Math.min(cellW, cellH) / 138;
      for (let i = 0; i < this.plotVisuals.length; i++) {
        const pv = this.plotVisuals[i];
        if (i < unlockedCount) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const px = startX + col * cellW;
          const py = startY + row * cellH;
          pv.container.setVisible(true).setPosition(px, py).setScale(Math.max(0.72, Math.min(1.1, potScaleBase)));
          pv.baseY = py;
        } else {
          pv.container.setVisible(false);
        }
      }
      const charScale = Math.max(0.36, Math.min(0.62, h / 1150));
      const botX = isNarrow ? Math.max(54, bx - 10) : Math.max(72, bx - 64);
      const botY = startY + gridH * 0.45;
      this.botanist.setScale(charScale);
      if (this.botanistTargetX === 0 && this.botanistTargetY === 0) {
        this.botanist.setPosition(botX, botY);
      }
      this.botanistTargetX = botX;
      this.botanistTargetY = botY;
      const schX = Math.min(w - 68, bx + bw + 66);
      const schY = startY + gridH * 0.42;
      this.scholar.setPosition(schX, schY).setScale(charScale * 0.96);
      this.scholarLabel.setPosition(schX, schY + 18);
    }
    moveBotanistToPlot(plotIdx) {
      const pv = this.plotVisuals[plotIdx];
      if (!pv || !pv.container.visible) return;
      this.tweens.add({
        targets: this.botanist,
        y: this.botanistTargetY - 12,
        duration: 130,
        yoyo: true,
        ease: "Sine.easeOut"
      });
    }
    syncFromState() {
      if (!this.controller || this.plotVisuals.length === 0) return;
      this.layoutScene();
      for (let i = 0; i < this.plotVisuals.length; i++) {
        const slot = this.controller.plots[i];
        const pv = this.plotVisuals[i];
        if (!slot || !slot.unlocked) {
          pv.container.setVisible(false);
          continue;
        }
        pv.container.setVisible(true);
        const selIdx = this.controller.selectedPlots.indexOf(i);
        if (selIdx === 0) {
          pv.selectionRing.setVisible(true).setStrokeStyle(4, 16108380, 1);
        } else if (selIdx === 1) {
          pv.selectionRing.setVisible(true).setStrokeStyle(4, 6799996, 1);
        } else {
          pv.selectionRing.setVisible(false);
        }
        if (!slot.plant) {
          pv.potSprite.setTexture("pot_empty").setScale(0.27);
          pv.labelText.setText("Empty Pot");
          pv.labelBg.setFillStyle(3875860, 0.72);
          pv.mysteryBadge.setVisible(false);
          pv.glowHalo.setFillStyle(16242027, 0);
        } else {
          const key = getSpriteKey(slot.plant.genotype);
          const spriteScale = key === "pea_white" ? 0.46 : 0.44;
          pv.potSprite.setTexture(key).setScale(spriteScale);
          const gText = getDisplayGenotype(slot.plant.genotype);
          pv.labelText.setText(gText);
          pv.labelBg.setFillStyle(slot.plant.genotype.rareMutation ? 7030548 : 3875860, 0.9);
          pv.mysteryBadge.setVisible(Boolean(slot.plant.genotype.mysteryHeight));
          pv.glowHalo.setFillStyle(16242027, slot.plant.genotype.rareMutation ? 0.28 : 0);
        }
      }
      const showScholar = this.controller.festival.active;
      this.scholar.setVisible(showScholar);
      this.scholarLabel.setVisible(showScholar);
      if (window.game) {
        window.game.state.player = {
          x: Math.round(this.botanist.x),
          y: Math.round(this.botanist.y)
        };
      }
    }
    playBloomVfx(ev) {
      if (ev.goldenFlash) {
        this.goldenFlashRect.setAlpha(0.36);
        this.tweens.add({
          targets: this.goldenFlashRect,
          alpha: 0,
          duration: 520,
          ease: "Cubic.easeOut"
        });
      }
      for (const idx of ev.plotIndices) {
        const pv = this.plotVisuals[idx];
        if (!pv || !pv.container.visible) continue;
        pv.glowHalo.setFillStyle(ev.rare ? 16770168 : 10216077, 0.65);
        this.tweens.add({
          targets: pv.glowHalo,
          alpha: 0.18,
          duration: 900,
          ease: "Sine.easeOut"
        });
        this.tweens.add({
          targets: pv.potSprite,
          scaleY: pv.potSprite.scaleY * 1.18,
          scaleX: pv.potSprite.scaleX * 0.92,
          duration: 150,
          yoyo: true,
          ease: "Back.easeOut"
        });
        const emitter = this.add.particles(pv.container.x, pv.container.y - 16, "sparkle_dot", {
          speed: { min: 35, max: 120 },
          angle: { min: 200, max: 340 },
          scale: { start: ev.rare ? 0.75 : 0.5, end: 0 },
          alpha: { start: 0.95, end: 0 },
          tint: ev.rare ? [16770168, 16758861, 16777215] : [16773286, 10477717, 14199029],
          lifespan: 750,
          quantity: ev.rare ? 16 : 9,
          emitting: false
        });
        emitter.setDepth(50);
        emitter.explode(ev.rare ? 16 : 9);
        this.time.delayedCall(900, () => emitter.destroy());
      }
      if (ev.popupText && ev.plotIndices.length > 0) {
        const firstPv = this.plotVisuals[ev.plotIndices[0]];
        if (firstPv) {
          const pop = this.add.text(firstPv.container.x, firstPv.container.y - 54, ev.popupText, {
            fontFamily: "Spectral, serif",
            fontSize: "18px",
            fontStyle: "bold",
            color: "#fff9df",
            stroke: "#4b2d15",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5).setDepth(55);
          this.tweens.add({
            targets: pop,
            y: pop.y - 42,
            alpha: 0,
            duration: 1250,
            ease: "Cubic.easeOut",
            onComplete: () => pop.destroy()
          });
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.1, delta / 1e3);
      this.elapsed += dt;
      this.controller?.step(dt);
      for (let i = 0; i < this.plotVisuals.length; i++) {
        const pv = this.plotVisuals[i];
        if (!pv.container.visible) continue;
        const slot = this.controller?.plots[i];
        if (slot?.plant) {
          pv.potSprite.rotation = Math.sin(this.elapsed * 2.1 + i * 0.9) * 0.028;
        } else {
          pv.potSprite.rotation = 0;
        }
      }
      if (this.botanist) {
        this.botanist.rotation = Math.sin(this.elapsed * 1.7) * 0.015;
      }
      if (this.scholar?.visible) {
        this.scholar.rotation = Math.sin(this.elapsed * 2.3 + 1.2) * 0.02;
      }
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      for (const m of this.dustMotes) {
        m.obj.x += m.vx * dt;
        m.obj.y += (m.vy + Math.sin(this.elapsed * 1.4 + m.phase) * 8) * dt;
        if (m.obj.x > w + 10) m.obj.x = -10;
        if (m.obj.y < -10) m.obj.y = h + 10;
        if (m.obj.y > h + 10) m.obj.y = -10;
      }
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    constructor(controller, audio) {
      this.controller = controller;
      this.audio = audio;
      this.bindEvents();
      this.controller.on("state", () => this.render());
      this.controller.on("toast", (msg) => this.showToast(msg));
      this.render();
    }
    controller;
    audio;
    titleOverlay = document.getElementById("title-overlay");
    uiRoot = document.getElementById("ui-root");
    hudCoins = document.getElementById("hud-coins");
    hudBadges = document.getElementById("hud-badges");
    hudGen = document.getElementById("hud-gen");
    orderTag = document.getElementById("order-tag");
    orderReward = document.getElementById("order-reward");
    orderTitle = document.getElementById("order-title");
    orderGoal = document.getElementById("order-goal");
    orderRatioChip = document.getElementById("order-ratio-chip");
    festivalBar = document.getElementById("festival-bar");
    festivalTitle = document.getElementById("festival-title");
    festivalTimer = document.getElementById("festival-timer");
    festivalGoal = document.getElementById("festival-goal");
    festivalRivalPct = document.getElementById("festival-rival-pct");
    festivalFill = document.getElementById("festival-progress-fill");
    toastBanner = document.getElementById("toast-banner");
    seedStrip = document.getElementById("seed-strip");
    selectionHint = document.getElementById("selection-hint");
    toolPollinate = document.getElementById("tool-pollinate");
    toolPlant = document.getElementById("tool-plant");
    toolSell = document.getElementById("tool-sell");
    btnMute = document.getElementById("btn-mute");
    // Punnett Modal
    punnettModal = document.getElementById("punnett-modal");
    punnettTitle = document.getElementById("punnett-title");
    punnettParents = document.getElementById("punnett-parents");
    punnettGrid = document.getElementById("punnett-grid");
    punnettRatioText = document.getElementById("punnett-ratio-text");
    punnettOrderMatch = document.getElementById("punnett-order-match");
    punnettTestCrossNote = document.getElementById("punnett-testcross-note");
    btnPunnettMode = document.getElementById("btn-punnett-mode");
    btnConfirmCross = document.getElementById("btn-confirm-cross");
    // Ledger & Shop Modals
    ledgerModal = document.getElementById("ledger-modal");
    ledgerDiscovered = document.getElementById("ledger-discovered");
    ledgerHistory = document.getElementById("ledger-history");
    shopModal = document.getElementById("shop-modal");
    shopUpgrades = document.getElementById("shop-upgrades");
    shopSeeds = document.getElementById("shop-seeds");
    toastTimer = null;
    bindEvents() {
      document.getElementById("btn-start-game")?.addEventListener("click", () => {
        this.controller.startGame();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.controller.startGame();
        }
      });
      this.toolPollinate.addEventListener("click", () => this.controller.setToolMode("pollinate"));
      this.toolPlant.addEventListener("click", () => this.controller.setToolMode("plant"));
      this.toolSell.addEventListener("click", () => this.controller.setToolMode("sell"));
      document.getElementById("order-banner")?.addEventListener("click", () => {
        const order = this.controller.getActiveOrder();
        this.showToast(`Hint: ${order.hint}`);
      });
      document.getElementById("btn-festival")?.addEventListener("click", () => {
        this.controller.startFestival();
      });
      document.getElementById("btn-ledger")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("cell_click");
        this.renderLedger();
        this.ledgerModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-ledger")?.addEventListener("click", () => {
        this.audio.play("cell_click");
        this.ledgerModal.classList.add("hidden");
      });
      document.getElementById("btn-shop")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("cell_click");
        this.renderShop();
        this.shopModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-shop")?.addEventListener("click", () => {
        this.audio.play("cell_click");
        this.shopModal.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      document.getElementById("btn-close-punnett")?.addEventListener("click", () => {
        this.controller.closePunnett();
      });
      this.btnPunnettMode.addEventListener("click", () => {
        this.controller.switchPunnettMode();
      });
      document.getElementById("btn-autofill")?.addEventListener("click", () => {
        this.controller.autoFillPunnett();
      });
      this.btnConfirmCross.addEventListener("click", () => {
        this.controller.confirmPunnettCross();
      });
    }
    showToast(msg) {
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 3200);
    }
    render() {
      const isPlaying = this.controller.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", isPlaying);
      this.uiRoot.classList.toggle("hidden", !isPlaying);
      if (!isPlaying) return;
      this.hudCoins.textContent = String(this.controller.coins);
      this.hudBadges.textContent = String(this.controller.badges);
      this.hudGen.textContent = String(this.controller.generation);
      const order = this.controller.getActiveOrder();
      this.orderTag.textContent = `Royal Order #${order.number}`;
      this.orderReward.textContent = `+${order.rewardCoins} Coins \u2022 ${order.rewardBadges} Badge`;
      this.orderTitle.textContent = order.title;
      this.orderGoal.textContent = order.description;
      this.orderRatioChip.textContent = order.targetRatioLabel;
      const fest = this.controller.festival;
      this.festivalBar.classList.toggle("hidden", !fest.active);
      if (fest.active) {
        this.festivalTitle.textContent = fest.title;
        this.festivalTimer.textContent = `${Math.ceil(fest.timeRemaining)}s`;
        this.festivalGoal.textContent = fest.goalText;
        this.festivalRivalPct.textContent = `Scholar: ${Math.round(fest.rivalProgress)}%`;
        this.festivalFill.style.width = `${fest.rivalProgress.toFixed(1)}%`;
      }
      this.toolPollinate.classList.toggle("active-tool", this.controller.toolMode === "pollinate");
      this.toolPlant.classList.toggle("active-tool", this.controller.toolMode === "plant");
      this.toolSell.classList.toggle("active-tool", this.controller.toolMode === "sell");
      if (this.controller.toolMode === "pollinate") {
        if (this.controller.selectedPlots.length === 1) {
          const p1 = this.controller.plots[this.controller.selectedPlots[0]]?.plant;
          this.selectionHint.textContent = `Parent 1: ${p1?.label ?? "Picked"} \u2014 tap 2nd pot`;
        } else {
          this.selectionHint.textContent = "Tap 2 pots to cross";
        }
      } else if (this.controller.toolMode === "plant") {
        this.selectionHint.textContent = "Tap an Empty Pot to plant";
      } else {
        this.selectionHint.textContent = "Tap a pot to sell for Coins";
      }
      this.seedStrip.innerHTML = "";
      for (const pkt of this.controller.seeds) {
        if (pkt.count <= 0) continue;
        const chip = document.createElement("button");
        chip.className = `seed-chip${this.controller.toolMode === "plant" && this.controller.selectedSeedId === pkt.id ? " selected" : ""}`;
        const dot = document.createElement("span");
        dot.className = "seed-dot";
        dot.style.background = getSeedDotColor(pkt.genotype);
        const name = document.createElement("span");
        name.textContent = pkt.label;
        const geno = document.createElement("span");
        geno.className = "geno-tag";
        geno.textContent = getDisplayGenotype(pkt.genotype);
        const qty = document.createElement("span");
        qty.textContent = `\xD7${pkt.count}`;
        qty.style.color = "#8a5a18";
        chip.append(dot, name, geno, qty);
        chip.addEventListener("click", () => this.controller.selectSeed(pkt.id));
        this.seedStrip.appendChild(chip);
      }
      this.renderPunnettModal();
      if (!this.shopModal.classList.contains("hidden")) {
        this.renderShop();
      }
    }
    renderPunnettModal() {
      const res = this.controller.activePunnett;
      this.punnettModal.classList.toggle("hidden", !res);
      if (!res) return;
      const modeTitle = res.mode === "dihybrid" ? "4\xD74 Dihybrid Punnett Square" : res.isTestCross ? "Test-Cross Punnett Square (T? \xD7 tt)" : res.mode === "height" ? "2\xD72 Height Punnett Square" : "2\xD72 Blossom Color Punnett Square";
      this.punnettTitle.textContent = modeTitle;
      if (res.species === "pea") {
        this.btnPunnettMode.classList.remove("hidden");
        const nextLabel = res.mode === "color" ? "Switch to Height (T/t)" : res.mode === "height" ? "Switch to 4\xD74 Dihybrid" : "Switch to Color (A/a)";
        this.btnPunnettMode.textContent = nextLabel;
      } else {
        this.btnPunnettMode.classList.add("hidden");
      }
      const imgA = `assets/sprites/${getSpriteKey(res.parentA.genotype)}.png`;
      const imgB = `assets/sprites/${getSpriteKey(res.parentB.genotype)}.png`;
      const genoA = getDisplayGenotype(res.parentA.genotype, res.mode);
      const genoB = getDisplayGenotype(res.parentB.genotype, res.mode);
      this.punnettParents.innerHTML = `
      <div class="parent-box">
        <img src="${imgA}" alt="${res.parentA.label}" />
        <div>
          <div style="font-weight:700;font-size:14px;">${res.parentA.label}</div>
          <div style="font-size:12.5px;color:var(--ink-soft);">Genotype: <strong>${genoA}</strong></div>
        </div>
      </div>
      <div class="cross-x">&times;</div>
      <div class="parent-box" style="justify-content:flex-end;text-align:right;">
        <div>
          <div style="font-weight:700;font-size:14px;">${res.parentB.label}</div>
          <div style="font-size:12.5px;color:var(--ink-soft);">Genotype: <strong>${genoB}</strong></div>
        </div>
        <img src="${imgB}" alt="${res.parentB.label}" />
      </div>
    `;
      const cols = res.gametesTop.length;
      this.punnettGrid.style.gridTemplateColumns = `56px repeat(${cols}, minmax(0, 1fr))`;
      this.punnettGrid.innerHTML = "";
      const corner = document.createElement("div");
      corner.className = "punnett-header-cell";
      corner.textContent = "\xD7";
      this.punnettGrid.appendChild(corner);
      for (const g of res.gametesTop) {
        const hCell = document.createElement("div");
        hCell.className = "punnett-header-cell";
        hCell.textContent = g;
        this.punnettGrid.appendChild(hCell);
      }
      for (let r = 0; r < res.gametesLeft.length; r++) {
        const rowHead = document.createElement("div");
        rowHead.className = "punnett-header-cell";
        rowHead.textContent = res.gametesLeft[r];
        this.punnettGrid.appendChild(rowHead);
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const cell = res.cells[idx];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `punnett-cell${cell.filled ? " filled" : ""}${cell.filled && cell.isRecessiveReveal ? " recessive-reveal" : ""}`;
          if (cell.filled) {
            btn.innerHTML = `
            <span class="cell-geno">${cell.displayGenotype}</span>
            <span class="cell-pheno">${cell.phenotypeLabel}</span>
          `;
          } else {
            btn.innerHTML = `<span style="font-size:18px;color:var(--wood-light);font-weight:700;">?</span>`;
          }
          btn.addEventListener("click", () => this.controller.fillPunnettCell(idx));
          this.punnettGrid.appendChild(btn);
        }
      }
      const filledCount = res.cells.filter((c) => c.filled).length;
      const allFilled = filledCount === res.cells.length;
      if (allFilled) {
        const breakdown = Object.entries(res.phenotypeCounts).map(([k, v]) => `${v} ${k}`).join(" \u2022 ");
        this.punnettRatioText.textContent = `${res.ratioString}  (${breakdown})`;
        const order = this.controller.getActiveOrder();
        if (doesCrossFulfillOrder(res, order)) {
          this.punnettOrderMatch.textContent = `\u2713 Matches Royal Order #${order.number}!`;
          this.punnettOrderMatch.style.color = "#2f7a44";
        } else {
          this.punnettOrderMatch.textContent = `Active Order needs: ${order.targetRatioLabel}`;
          this.punnettOrderMatch.style.color = "#8b572a";
        }
      } else {
        this.punnettRatioText.textContent = `${filledCount}/${res.cells.length} cells predicted`;
        this.punnettOrderMatch.textContent = "Tap cells or Auto-Fill to calculate ratio";
        this.punnettOrderMatch.style.color = "#5c4534";
      }
      if (res.isTestCross) {
        this.punnettTestCrossNote.textContent = allFilled ? `Test-Cross Reveal: Mystery Tall Pea is ${res.revealedGenotype}!` : "Test-Cross active: filling this grid reveals the hidden T? allele!";
      } else {
        this.punnettTestCrossNote.textContent = "";
      }
      this.btnConfirmCross.disabled = !allFilled;
    }
    renderLedger() {
      this.ledgerDiscovered.innerHTML = "";
      for (const entry of this.controller.discoveredGenotypes) {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `<h4>${entry}</h4><p>Cataloged in the Abbey Conservatory archive.</p>`;
        this.ledgerDiscovered.appendChild(card);
      }
      this.ledgerHistory.innerHTML = "";
      if (this.controller.pedigree.length === 0) {
        this.ledgerHistory.innerHTML = `<div class="ledger-entry">No crosses recorded yet. Pollinate two plants to begin your pedigree!</div>`;
      } else {
        for (const item of this.controller.pedigree) {
          const row = document.createElement("div");
          row.className = "ledger-entry";
          row.innerHTML = `<strong>Gen ${item.generation}:</strong> ${item.summary} &rarr; <strong>${item.ratio}</strong>${item.note ? ` <span style="color:var(--terracotta);">(${item.note})</span>` : ""}`;
          this.ledgerHistory.appendChild(row);
        }
      }
    }
    renderShop() {
      const u = this.controller.upgrades;
      const plotCost = u.extraPlotsLevel === 0 ? 50 : 95;
      const plotMax = u.extraPlotsLevel >= 2;
      this.shopUpgrades.innerHTML = "";
      const upgradeItems = [
        {
          title: `Extra Clay Plots (${this.controller.getUnlockedPlotCount()}/16)`,
          desc: "Expand the wooden conservatory bench with 4 additional clay pot plots.",
          btnText: plotMax ? "Maxed (16)" : `Buy (${plotCost} Coins)`,
          disabled: plotMax,
          onClick: () => this.controller.buyUpgrade("extra_plots")
        },
        {
          title: "Copper Auto-Waterer",
          desc: "Gently mists your conservatory for +3 passive Coins every 8 seconds.",
          btnText: u.autoWaterer ? "Installed" : "Buy (65 Coins)",
          disabled: u.autoWaterer,
          onClick: () => this.controller.buyUpgrade("auto_waterer")
        },
        {
          title: "Golden Pollination Brush",
          desc: "+25% bonus Coins on Royal Orders and higher golden mutation bloom chance.",
          btnText: u.goldenBrush ? "Equipped" : "Buy (80 Coins)",
          disabled: u.goldenBrush,
          onClick: () => this.controller.buyUpgrade("golden_brush")
        }
      ];
      for (const up of upgradeItems) {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `<div><h4>${up.title}</h4><p>${up.desc}</p></div>`;
        const btn = document.createElement("button");
        btn.className = "btn btn-gold";
        btn.textContent = up.btnText;
        btn.disabled = up.disabled;
        btn.addEventListener("click", up.onClick);
        card.appendChild(btn);
        this.shopUpgrades.appendChild(card);
      }
      this.shopSeeds.innerHTML = "";
      const seedOffers = [
        {
          title: "Double Carrier Pea (AaTt \xD72)",
          desc: "Ideal for 3:1 monohybrid or 9:3:3:1 dihybrid crosses.",
          cost: 18,
          kind: "AaTt"
        },
        {
          title: "Dwarf Recessive Tester (aatt \xD72)",
          desc: "Essential homozygous recessive tester for test-crosses.",
          cost: 15,
          kind: "aatt"
        },
        {
          title: "Striped Snapdragon (Rr \xD72)",
          desc: "Incomplete dominance parent for 1:2:1 Crimson:Striped:Ivory blooms.",
          cost: 22,
          kind: "Rr"
        },
        {
          title: "Mystery Tall Pea (T?)",
          desc: "Unknown tall pea specimen ready for a test-cross investigation.",
          cost: 20,
          kind: "mystery"
        }
      ];
      for (const s of seedOffers) {
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `<div><h4>${s.title}</h4><p>${s.desc}</p></div>`;
        const btn = document.createElement("button");
        btn.className = "btn btn-primary";
        btn.textContent = `Buy (${s.cost} Coins)`;
        btn.addEventListener("click", () => this.controller.buySeedPacket(s.kind));
        card.appendChild(btn);
        this.shopSeeds.appendChild(card);
      }
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = new AudioManager();
    const controller = new GameController(audio);
    const greenhouseScene = new GreenhouseScene();
    greenhouseScene.setController(controller);
    new OverlayUI(controller, audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2f2419",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [greenhouseScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTdncHFNcy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZ2VuZXRpY3MudHMiLCAiLi4vc3JjL29yZGVycy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2dhbWVDb250cm9sbGVyLnRzIiwgIi4uL3NyYy9zY2VuZXMvR3JlZW5ob3VzZVNjZW5lLnRzIiwgIi4uL3NyYy91aS9PdmVybGF5VUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9nYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgeyBHcmVlbmhvdXNlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HcmVlbmhvdXNlU2NlbmUnO1xuaW1wb3J0IHsgT3ZlcmxheVVJIH0gZnJvbSAnLi91aS9PdmVybGF5VUknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHNvIENhbnZhcy9XZWJHTCBsYWJlbHMgcmVuZGVyIGNyaXNwbHlcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzLnJlYWR5IHJlamVjdHNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuICBjb25zdCBjb250cm9sbGVyID0gbmV3IEdhbWVDb250cm9sbGVyKGF1ZGlvKTtcbiAgY29uc3QgZ3JlZW5ob3VzZVNjZW5lID0gbmV3IEdyZWVuaG91c2VTY2VuZSgpO1xuICBncmVlbmhvdXNlU2NlbmUuc2V0Q29udHJvbGxlcihjb250cm9sbGVyKTtcblxuICBuZXcgT3ZlcmxheVVJKGNvbnRyb2xsZXIsIGF1ZGlvKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyZjI0MTknLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtncmVlbmhvdXNlU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gYW55IGZpcnN0IHBvaW50ZXIgb3Iga2V5Ym9hcmQgZ2VzdHVyZVxuICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UpO1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3BvdF9wbGFjZSdcbiAgfCAnYnJ1c2gnXG4gIHwgJ2NlbGxfY2xpY2snXG4gIHwgJ2Jsb29tX2NoaW1lJ1xuICB8ICdyYXJlX2Jsb29tJ1xuICB8ICdiYWRnZV9qaW5nbGUnXG4gIHwgJ2NvaW4nXG4gIHwgJ2Vycm9yJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vY29uc2VydmF0b3J5X2JnbS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3QgZmlsZXM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gICAgICBwb3RfcGxhY2U6ICdhc3NldHMvYXVkaW8vc2Z4X3BvdF9wbGFjZS53YXYnLFxuICAgICAgYnJ1c2g6ICdhc3NldHMvYXVkaW8vc2Z4X2JydXNoLndhdicsXG4gICAgICBjZWxsX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jZWxsX2NsaWNrLndhdicsXG4gICAgICBibG9vbV9jaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfYmxvb21fY2hpbWUud2F2JyxcbiAgICAgIHJhcmVfYmxvb206ICdhc3NldHMvYXVkaW8vc2Z4X3JhcmVfYmxvb20ud2F2JyxcbiAgICAgIGJhZGdlX2ppbmdsZTogJ2Fzc2V0cy9hdWRpby9zZnhfYmFkZ2VfamluZ2xlLndhdicsXG4gICAgICBjb2luOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb2luLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKGZpbGVzKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtmaWxlc1trZXldXSxcbiAgICAgICAgdm9sdW1lOiBrZXkgPT09ICdjZWxsX2NsaWNrJyA/IDAuNDUgOiAwLjYyLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBIb3dsZXIuY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGVycm9ycyBpbiBoZWFkbGVzcyBicm93c2Vyc1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgdGhpcy51bmxvY2soKTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zZnhba2V5XT8ucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUge1xuICBDcm9zc01vZGUsXG4gIFBsYW50R2Vub3R5cGUsXG4gIFBsYW50SW5zdGFuY2UsXG4gIFB1bm5ldHRDZWxsLFxuICBQdW5uZXR0UmVzdWx0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhhKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhiKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geTtcbiAgICB5ID0geCAlIHk7XG4gICAgeCA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggfHwgMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZUFsbGVsZVBhaXIoYTogc3RyaW5nLCBiOiBzdHJpbmcpOiBzdHJpbmcge1xuICAvLyBVcHBlcmNhc2UgKGRvbWluYW50KSBhbGxlbGUgYWx3YXlzIGNvbWVzIGZpcnN0XG4gIGNvbnN0IGFVcHBlciA9IGEgPT09IGEudG9VcHBlckNhc2UoKTtcbiAgY29uc3QgYlVwcGVyID0gYiA9PT0gYi50b1VwcGVyQ2FzZSgpO1xuICBpZiAoYVVwcGVyICYmICFiVXBwZXIpIHJldHVybiBhICsgYjtcbiAgaWYgKCFhVXBwZXIgJiYgYlVwcGVyKSByZXR1cm4gYiArIGE7XG4gIHJldHVybiBhICsgYjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBoZW5vdHlwZUxhYmVsKGc6IFBsYW50R2Vub3R5cGUpOiBzdHJpbmcge1xuICBpZiAoZy5zcGVjaWVzID09PSAncGVhJykge1xuICAgIGNvbnN0IGNvbG9yID0gZy5jb2xvci5pbmNsdWRlcygnQScpID8gJ1B1cnBsZScgOiAnV2hpdGUnO1xuICAgIGNvbnN0IGhlaWdodCA9IGcuaGVpZ2h0LmluY2x1ZGVzKCdUJykgPyAnVGFsbCcgOiAnRHdhcmYnO1xuICAgIHJldHVybiBgJHtoZWlnaHR9ICR7Y29sb3J9IFBlYWA7XG4gIH1cbiAgY29uc3Qgc25hcENvbG9yID1cbiAgICBnLmNvbG9yID09PSAnUlInID8gJ0NyaW1zb24nIDogZy5jb2xvciA9PT0gJ1JyJyA/ICdTdHJpcGVkJyA6ICdJdm9yeSc7XG4gIHJldHVybiBgJHtzbmFwQ29sb3J9IFNuYXBkcmFnb25gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2hvcnRQaGVub3R5cGUoZzogUGxhbnRHZW5vdHlwZSwgbW9kZTogQ3Jvc3NNb2RlKTogc3RyaW5nIHtcbiAgaWYgKGcuc3BlY2llcyA9PT0gJ3BlYScpIHtcbiAgICBpZiAobW9kZSA9PT0gJ2NvbG9yJykgcmV0dXJuIGcuY29sb3IuaW5jbHVkZXMoJ0EnKSA/ICdQdXJwbGUnIDogJ1doaXRlJztcbiAgICBpZiAobW9kZSA9PT0gJ2hlaWdodCcpIHJldHVybiBnLmhlaWdodC5pbmNsdWRlcygnVCcpID8gJ1RhbGwnIDogJ0R3YXJmJztcbiAgICBjb25zdCBjID0gZy5jb2xvci5pbmNsdWRlcygnQScpID8gJ1B1cnBsZScgOiAnV2hpdGUnO1xuICAgIGNvbnN0IGggPSBnLmhlaWdodC5pbmNsdWRlcygnVCcpID8gJ1RhbGwnIDogJ0R3YXJmJztcbiAgICByZXR1cm4gYCR7aH0gJHtjfWA7XG4gIH1cbiAgcmV0dXJuIGcuY29sb3IgPT09ICdSUicgPyAnQ3JpbXNvbicgOiBnLmNvbG9yID09PSAnUnInID8gJ1N0cmlwZWQnIDogJ0l2b3J5Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNwcml0ZUtleShnOiBQbGFudEdlbm90eXBlKTogc3RyaW5nIHtcbiAgaWYgKGcuc3BlY2llcyA9PT0gJ3BlYScpIHtcbiAgICBjb25zdCBpc1B1cnBsZSA9IGcuY29sb3IuaW5jbHVkZXMoJ0EnKTtcbiAgICBjb25zdCBpc1RhbGwgPSBnLmhlaWdodC5pbmNsdWRlcygnVCcpO1xuICAgIGlmIChpc1RhbGwgJiYgaXNQdXJwbGUpIHJldHVybiAncGVhX3B1cnBsZSc7XG4gICAgaWYgKGlzVGFsbCAmJiAhaXNQdXJwbGUpIHJldHVybiAncGVhX3doaXRlJztcbiAgICBpZiAoIWlzVGFsbCAmJiBpc1B1cnBsZSkgcmV0dXJuICdwZWFfZHdhcmZfcHVycGxlJztcbiAgICByZXR1cm4gJ3BlYV9kd2FyZl93aGl0ZSc7XG4gIH1cbiAgaWYgKGcuY29sb3IgPT09ICdSUicpIHJldHVybiAnc25hcGRyYWdvbl9jcmltc29uJztcbiAgaWYgKGcuY29sb3IgPT09ICdScicpIHJldHVybiAnc25hcGRyYWdvbl9zdHJpcGVkJztcbiAgcmV0dXJuICdzbmFwZHJhZ29uX2l2b3J5Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldERpc3BsYXlHZW5vdHlwZShnOiBQbGFudEdlbm90eXBlLCBtb2RlPzogQ3Jvc3NNb2RlKTogc3RyaW5nIHtcbiAgY29uc3QgaGVpZ2h0U3RyID0gZy5teXN0ZXJ5SGVpZ2h0ID8gJ1Q/JyA6IGcuaGVpZ2h0O1xuICBpZiAobW9kZSA9PT0gJ2NvbG9yJykgcmV0dXJuIGcuY29sb3I7XG4gIGlmIChtb2RlID09PSAnaGVpZ2h0JykgcmV0dXJuIGhlaWdodFN0cjtcbiAgaWYgKGcuc3BlY2llcyA9PT0gJ3NuYXBkcmFnb24nKSByZXR1cm4gZy5jb2xvcjtcbiAgcmV0dXJuIGAke2cuY29sb3J9JHtoZWlnaHRTdHJ9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNlZWREb3RDb2xvcihnOiBQbGFudEdlbm90eXBlKTogc3RyaW5nIHtcbiAgaWYgKGcuc3BlY2llcyA9PT0gJ3BlYScpIHtcbiAgICByZXR1cm4gZy5jb2xvci5pbmNsdWRlcygnQScpID8gJyM4YzU2YjgnIDogJyNmNGYwZTQnO1xuICB9XG4gIGlmIChnLmNvbG9yID09PSAnUlInKSByZXR1cm4gJyNiNTJhMzcnO1xuICBpZiAoZy5jb2xvciA9PT0gJ1JyJykgcmV0dXJuICcjZTU5YTMyJztcbiAgcmV0dXJuICcjZjVlYmQ2Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEdhbWV0ZXMoZzogUGxhbnRHZW5vdHlwZSwgbW9kZTogQ3Jvc3NNb2RlKTogc3RyaW5nW10ge1xuICBpZiAobW9kZSA9PT0gJ2NvbG9yJykge1xuICAgIHJldHVybiBbZy5jb2xvclswXSwgZy5jb2xvclsxXV07XG4gIH1cbiAgaWYgKG1vZGUgPT09ICdoZWlnaHQnKSB7XG4gICAgcmV0dXJuIFtnLmhlaWdodFswXSwgZy5oZWlnaHRbMV1dO1xuICB9XG4gIC8vIERpaHlicmlkOiA0IGdhbWV0ZXMgKGUuZy4gQVQsIEF0LCBhVCwgYXQpXG4gIGNvbnN0IGMwID0gZy5jb2xvclswXTtcbiAgY29uc3QgYzEgPSBnLmNvbG9yWzFdO1xuICBjb25zdCBoMCA9IGcuaGVpZ2h0WzBdO1xuICBjb25zdCBoMSA9IGcuaGVpZ2h0WzFdO1xuICByZXR1cm4gW2MwICsgaDAsIGMwICsgaDEsIGMxICsgaDAsIGMxICsgaDFdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2hvb3NlRGVmYXVsdENyb3NzTW9kZShcbiAgYTogUGxhbnRHZW5vdHlwZSxcbiAgYjogUGxhbnRHZW5vdHlwZSxcbiAgcHJlZmVycmVkTW9kZT86IENyb3NzTW9kZVxuKTogQ3Jvc3NNb2RlIHtcbiAgaWYgKGEuc3BlY2llcyA9PT0gJ3NuYXBkcmFnb24nKSByZXR1cm4gJ2NvbG9yJztcbiAgLy8gQWx3YXlzIHByaW9yaXRpemUgaGVpZ2h0IHRlc3QtY3Jvc3Mgd2hlbiBhIG15c3RlcnkgdGFsbCBwbGFudCBpcyBjcm9zc2VkIHdpdGggYSBkd2FyZiB0ZXN0ZXJcbiAgaWYgKGEubXlzdGVyeUhlaWdodCB8fCBiLm15c3RlcnlIZWlnaHQpIHJldHVybiAnaGVpZ2h0JztcbiAgaWYgKHByZWZlcnJlZE1vZGUpIHJldHVybiBwcmVmZXJyZWRNb2RlO1xuICBpZiAoKGEuaGVpZ2h0ID09PSAndHQnICYmIGIuaGVpZ2h0LmluY2x1ZGVzKCdUJykpIHx8IChiLmhlaWdodCA9PT0gJ3R0JyAmJiBhLmhlaWdodC5pbmNsdWRlcygnVCcpKSkge1xuICAgIHJldHVybiAnaGVpZ2h0JztcbiAgfVxuICBpZiAoYS5jb2xvciA9PT0gJ0FhJyAmJiBhLmhlaWdodCA9PT0gJ1R0JyAmJiBiLmNvbG9yID09PSAnQWEnICYmIGIuaGVpZ2h0ID09PSAnVHQnKSB7XG4gICAgcmV0dXJuICdkaWh5YnJpZCc7XG4gIH1cbiAgcmV0dXJuICdjb2xvcic7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFB1bm5ldHRTcXVhcmUoXG4gIHBhcmVudEFQbG90OiBudW1iZXIsXG4gIHBhcmVudEJQbG90OiBudW1iZXIsXG4gIHBhcmVudEE6IFBsYW50SW5zdGFuY2UsXG4gIHBhcmVudEI6IFBsYW50SW5zdGFuY2UsXG4gIG1vZGU6IENyb3NzTW9kZVxuKTogUHVubmV0dFJlc3VsdCB7XG4gIGNvbnN0IGdBID0gcGFyZW50QS5nZW5vdHlwZTtcbiAgY29uc3QgZ0IgPSBwYXJlbnRCLmdlbm90eXBlO1xuICBjb25zdCBnYW1ldGVzVG9wID0gZ2V0R2FtZXRlcyhnQSwgbW9kZSk7XG4gIGNvbnN0IGdhbWV0ZXNMZWZ0ID0gZ2V0R2FtZXRlcyhnQiwgbW9kZSk7XG5cbiAgY29uc3QgaXNUZXN0Q3Jvc3MgPVxuICAgIGdBLnNwZWNpZXMgPT09ICdwZWEnICYmXG4gICAgbW9kZSA9PT0gJ2hlaWdodCcgJiZcbiAgICAoKEJvb2xlYW4oZ0EubXlzdGVyeUhlaWdodCkgJiYgZ0IuaGVpZ2h0ID09PSAndHQnKSB8fFxuICAgICAgKEJvb2xlYW4oZ0IubXlzdGVyeUhlaWdodCkgJiYgZ0EuaGVpZ2h0ID09PSAndHQnKSk7XG5cbiAgY29uc3QgcmV2ZWFsZWRHZW5vdHlwZSA9IGlzVGVzdENyb3NzXG4gICAgPyBnQS5teXN0ZXJ5SGVpZ2h0XG4gICAgICA/IGdBLmhlaWdodFxuICAgICAgOiBnQi5oZWlnaHRcbiAgICA6IHVuZGVmaW5lZDtcblxuICBjb25zdCBjZWxsczogUHVubmV0dENlbGxbXSA9IFtdO1xuICBjb25zdCBwaGVub3R5cGVDb3VudHM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7fTtcblxuICBmb3IgKGxldCByID0gMDsgciA8IGdhbWV0ZXNMZWZ0Lmxlbmd0aDsgcisrKSB7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBnYW1ldGVzVG9wLmxlbmd0aDsgYysrKSB7XG4gICAgICBjb25zdCBnUm93ID0gZ2FtZXRlc0xlZnRbcl07XG4gICAgICBjb25zdCBnQ29sID0gZ2FtZXRlc1RvcFtjXTtcblxuICAgICAgbGV0IGNoaWxkQ29sb3IgPSBnQS5jb2xvcjtcbiAgICAgIGxldCBjaGlsZEhlaWdodCA9IGdBLmhlaWdodDtcblxuICAgICAgaWYgKG1vZGUgPT09ICdjb2xvcicpIHtcbiAgICAgICAgY2hpbGRDb2xvciA9IG5vcm1hbGl6ZUFsbGVsZVBhaXIoZ1JvdywgZ0NvbCk7XG4gICAgICAgIC8vIEluaGVyaXQgaGVpZ2h0IHJhbmRvbWx5L2RldGVybWluaXN0aWNhbGx5IGZyb20gcGFyZW50cycgZmlyc3QgYWxsZWxlc1xuICAgICAgICBjaGlsZEhlaWdodCA9IG5vcm1hbGl6ZUFsbGVsZVBhaXIoZ0EuaGVpZ2h0W3IgJSAyXSwgZ0IuaGVpZ2h0W2MgJSAyXSk7XG4gICAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdoZWlnaHQnKSB7XG4gICAgICAgIGNoaWxkSGVpZ2h0ID0gbm9ybWFsaXplQWxsZWxlUGFpcihnUm93LCBnQ29sKTtcbiAgICAgICAgY2hpbGRDb2xvciA9IG5vcm1hbGl6ZUFsbGVsZVBhaXIoZ0EuY29sb3JbciAlIDJdLCBnQi5jb2xvcltjICUgMl0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gZGloeWJyaWRcbiAgICAgICAgY2hpbGRDb2xvciA9IG5vcm1hbGl6ZUFsbGVsZVBhaXIoZ1Jvd1swXSwgZ0NvbFswXSk7XG4gICAgICAgIGNoaWxkSGVpZ2h0ID0gbm9ybWFsaXplQWxsZWxlUGFpcihnUm93WzFdLCBnQ29sWzFdKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgY2hpbGRHZW5vdHlwZTogUGxhbnRHZW5vdHlwZSA9IHtcbiAgICAgICAgc3BlY2llczogZ0Euc3BlY2llcyxcbiAgICAgICAgY29sb3I6IGNoaWxkQ29sb3IsXG4gICAgICAgIGhlaWdodDogY2hpbGRIZWlnaHQsXG4gICAgICAgIG15c3RlcnlIZWlnaHQ6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgY29uc3QgcGhlbm8gPSBnZXRTaG9ydFBoZW5vdHlwZShjaGlsZEdlbm90eXBlLCBtb2RlKTtcbiAgICAgIHBoZW5vdHlwZUNvdW50c1twaGVub10gPSAocGhlbm90eXBlQ291bnRzW3BoZW5vXSA/PyAwKSArIDE7XG5cbiAgICAgIGNvbnN0IGlzUmVjZXNzaXZlUmV2ZWFsID1cbiAgICAgICAgKG1vZGUgPT09ICdjb2xvcicgJiYgY2hpbGRDb2xvciA9PT0gJ2FhJyAmJiBnQS5jb2xvciA9PT0gJ0FhJyAmJiBnQi5jb2xvciA9PT0gJ0FhJykgfHxcbiAgICAgICAgKG1vZGUgPT09ICdjb2xvcicgJiYgY2hpbGRDb2xvciA9PT0gJ3JyJyAmJiBnQS5jb2xvciA9PT0gJ1JyJyAmJiBnQi5jb2xvciA9PT0gJ1JyJykgfHxcbiAgICAgICAgKG1vZGUgPT09ICdoZWlnaHQnICYmIGNoaWxkSGVpZ2h0ID09PSAndHQnKSB8fFxuICAgICAgICAobW9kZSA9PT0gJ2RpaHlicmlkJyAmJiBjaGlsZENvbG9yID09PSAnYWEnICYmIGNoaWxkSGVpZ2h0ID09PSAndHQnKTtcblxuICAgICAgY2VsbHMucHVzaCh7XG4gICAgICAgIHJvdzogcixcbiAgICAgICAgY29sOiBjLFxuICAgICAgICBnYW1ldGVSb3c6IGdSb3csXG4gICAgICAgIGdhbWV0ZUNvbDogZ0NvbCxcbiAgICAgICAgZ2Vub3R5cGU6IGNoaWxkR2Vub3R5cGUsXG4gICAgICAgIGRpc3BsYXlHZW5vdHlwZTogZ2V0RGlzcGxheUdlbm90eXBlKGNoaWxkR2Vub3R5cGUsIG1vZGUpLFxuICAgICAgICBwaGVub3R5cGVMYWJlbDogcGhlbm8sXG4gICAgICAgIHNwcml0ZUtleTogZ2V0U3ByaXRlS2V5KGNoaWxkR2Vub3R5cGUpLFxuICAgICAgICBpc1JlY2Vzc2l2ZVJldmVhbCxcbiAgICAgICAgZmlsbGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIFNvcnQgcGhlbm90eXBlIGNvdW50cyBkZXNjZW5kaW5nIGZvciBjYW5vbmljYWwgTWVuZGVsaWFuIHJhdGlvICgzOjEsIDE6MSwgOTozOjM6MSlcbiAgLy8gRXhjZXB0aW9uOiBmb3IgU25hcGRyYWdvbiBpbmNvbXBsZXRlIGRvbWluYW5jZSB3aXRoIGFsbCAzIHBoZW5vdHlwZXMsIHVzZSAxOjI6MSBvcmRlciAoQ3JpbXNvbjpTdHJpcGVkOkl2b3J5KVxuICBsZXQgb3JkZXJlZENvdW50czogbnVtYmVyW107XG4gIGlmIChcbiAgICBnQS5zcGVjaWVzID09PSAnc25hcGRyYWdvbicgJiZcbiAgICBwaGVub3R5cGVDb3VudHNbJ0NyaW1zb24nXSAmJlxuICAgIHBoZW5vdHlwZUNvdW50c1snU3RyaXBlZCddICYmXG4gICAgcGhlbm90eXBlQ291bnRzWydJdm9yeSddXG4gICkge1xuICAgIG9yZGVyZWRDb3VudHMgPSBbXG4gICAgICBwaGVub3R5cGVDb3VudHNbJ0NyaW1zb24nXSxcbiAgICAgIHBoZW5vdHlwZUNvdW50c1snU3RyaXBlZCddLFxuICAgICAgcGhlbm90eXBlQ291bnRzWydJdm9yeSddLFxuICAgIF07XG4gIH0gZWxzZSB7XG4gICAgb3JkZXJlZENvdW50cyA9IE9iamVjdC52YWx1ZXMocGhlbm90eXBlQ291bnRzKS5zb3J0KCh4LCB5KSA9PiB5IC0geCk7XG4gIH1cblxuICBsZXQgZGl2aXNvciA9IG9yZGVyZWRDb3VudHNbMF0gPz8gMTtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBvcmRlcmVkQ291bnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgZGl2aXNvciA9IGdjZChkaXZpc29yLCBvcmRlcmVkQ291bnRzW2ldKTtcbiAgfVxuICBjb25zdCBzaW1wbGlmaWVkID0gb3JkZXJlZENvdW50cy5tYXAoKG4pID0+IE1hdGgucm91bmQobiAvIGRpdmlzb3IpKTtcbiAgY29uc3QgcmF0aW9TdHJpbmcgPSBzaW1wbGlmaWVkLmxlbmd0aCA9PT0gMSA/ICcxOjAnIDogc2ltcGxpZmllZC5qb2luKCc6Jyk7XG5cbiAgcmV0dXJuIHtcbiAgICBzcGVjaWVzOiBnQS5zcGVjaWVzLFxuICAgIG1vZGUsXG4gICAgcGFyZW50QVBsb3QsXG4gICAgcGFyZW50QlBsb3QsXG4gICAgcGFyZW50QSxcbiAgICBwYXJlbnRCLFxuICAgIGdhbWV0ZXNUb3AsXG4gICAgZ2FtZXRlc0xlZnQsXG4gICAgY2VsbHMsXG4gICAgcmF0aW9TdHJpbmcsXG4gICAgcGhlbm90eXBlQ291bnRzLFxuICAgIGlzVGVzdENyb3NzLFxuICAgIHJldmVhbGVkR2Vub3R5cGUsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXREaXNjb3ZlcmVkVGFnKGc6IFBsYW50R2Vub3R5cGUpOiBzdHJpbmcge1xuICBpZiAoZy5zcGVjaWVzID09PSAncGVhJykge1xuICAgIGNvbnN0IGNEZXNjID1cbiAgICAgIGcuY29sb3IgPT09ICdBQSdcbiAgICAgICAgPyAnQUEgKFRydWUtQnJlZWRpbmcgUHVycGxlIFBlYSknXG4gICAgICAgIDogZy5jb2xvciA9PT0gJ0FhJ1xuICAgICAgICAgID8gJ0FhIChQdXJwbGUgUGVhIENhcnJpZXIpJ1xuICAgICAgICAgIDogJ2FhIChSZWNlc3NpdmUgV2hpdGUgUGVhKSc7XG4gICAgY29uc3QgaERlc2MgPSBnLmhlaWdodCA9PT0gJ3R0JyA/ICd0dCAoRHdhcmYgUGVhKScgOiBnLmhlaWdodCA9PT0gJ1R0JyA/ICdUdCAoVGFsbCBDYXJyaWVyKScgOiAnVFQgKFB1cmUgVGFsbCknO1xuICAgIHJldHVybiBgJHtjRGVzY30gXHUyMDIyICR7aERlc2N9YDtcbiAgfVxuICBpZiAoZy5jb2xvciA9PT0gJ1JSJykgcmV0dXJuICdSUiAoQ3JpbXNvbiBTbmFwZHJhZ29uKSc7XG4gIGlmIChnLmNvbG9yID09PSAnUnInKSByZXR1cm4gJ1JyIChTdHJpcGVkIFNuYXBkcmFnb24pJztcbiAgcmV0dXJuICdyciAoSXZvcnkgU25hcGRyYWdvbiknO1xufVxuIiwgImltcG9ydCB0eXBlIHsgUHVubmV0dFJlc3VsdCwgUm95YWxPcmRlciB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09SRV9ST1lBTF9PUkRFUlM6IFJveWFsT3JkZXJbXSA9IFtcbiAge1xuICAgIGlkOiAnb3JkZXJfMV9tb25vaHlicmlkXzNfMScsXG4gICAgbnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnUm95YWwgQWJiZXkgQm91cXVldCcsXG4gICAgZGVzY3JpcHRpb246ICdDcm9zcyB0d28gaGV0ZXJvenlnb3VzIFB1cnBsZSBQZWFzIChBYSBcdTAwRDcgQWEpIHRvIHJldmVhbCBoaWRkZW4gV2hpdGUgYmxvc3NvbXMgaW4gYSAzOjEgcmF0aW8uJyxcbiAgICB0YXJnZXRSYXRpb0xhYmVsOiAnMzoxIFB1cnBsZTpXaGl0ZScsXG4gICAgcmV3YXJkQ29pbnM6IDQwLFxuICAgIHJld2FyZEJhZGdlczogMSxcbiAgICBzcGVjaWVzOiAncGVhJyxcbiAgICByZXF1aXJlZE1vZGU6ICdjb2xvcicsXG4gICAgbWF0Y2hUeXBlOiAncmF0aW8nLFxuICAgIGV4cGVjdGVkUmF0aW86ICczOjEnLFxuICAgIGhpbnQ6ICdTZWxlY3QgdGhlIHR3byBBYSBQdXJwbGUgUGVhIHBvdHMgd2l0aCB0aGUgUG9sbGluYXRpb24gQnJ1c2ghJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfMl90ZXN0Y3Jvc3MnLFxuICAgIG51bWJlcjogMixcbiAgICB0aXRsZTogJ1RoZSBBYmJvdFx1MjAxOXMgVGFsbCBQZWEgTXlzdGVyeScsXG4gICAgZGVzY3JpcHRpb246ICdUZXN0LWNyb3NzIE15c3RlcnkgVGFsbCBQZWEgKFQ/KSB3aXRoIGEgRHdhcmYgVGVzdGVyICh0dCkgdG8gcmV2ZWFsIGl0cyBoaWRkZW4gZ2Vub3R5cGUhJyxcbiAgICB0YXJnZXRSYXRpb0xhYmVsOiAnVGVzdC1Dcm9zcyBUPyBcdTAwRDcgdHQnLFxuICAgIHJld2FyZENvaW5zOiA1NSxcbiAgICByZXdhcmRCYWRnZXM6IDEsXG4gICAgc3BlY2llczogJ3BlYScsXG4gICAgcmVxdWlyZWRNb2RlOiAnaGVpZ2h0JyxcbiAgICBtYXRjaFR5cGU6ICd0ZXN0Y3Jvc3MnLFxuICAgIGhpbnQ6ICdDcm9zcyB0aGUgcG90IG1hcmtlZCBUPyB3aXRoIHRoZSBzaG9ydCBEd2FyZiBQZWEgKHR0KSBwb3QuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfM19zbmFwZHJhZ29uXzFfMl8xJyxcbiAgICBudW1iZXI6IDMsXG4gICAgdGl0bGU6ICdDb25zZXJ2YXRvcnkgU3RyaXBlZCBEaXNwbGF5JyxcbiAgICBkZXNjcmlwdGlvbjogJ0Nyb3NzIHR3byBTdHJpcGVkIFNuYXBkcmFnb25zIChSciBcdTAwRDcgUnIpIHRvIGJsb29tIGEgMToyOjEgQ3JpbXNvbjpTdHJpcGVkOkl2b3J5IHJhdGlvLicsXG4gICAgdGFyZ2V0UmF0aW9MYWJlbDogJzE6MjoxIFNuYXBkcmFnb25zJyxcbiAgICByZXdhcmRDb2luczogNjUsXG4gICAgcmV3YXJkQmFkZ2VzOiAxLFxuICAgIHNwZWNpZXM6ICdzbmFwZHJhZ29uJyxcbiAgICByZXF1aXJlZE1vZGU6ICdjb2xvcicsXG4gICAgbWF0Y2hUeXBlOiAncmF0aW8nLFxuICAgIGV4cGVjdGVkUmF0aW86ICcxOjI6MScsXG4gICAgaGludDogJ1NlbGVjdCBib3RoIFN0cmlwZWQgU25hcGRyYWdvbiAoUnIpIHBvdHMgdG8gY3Jvc3MgdGhlbSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvcmRlcl80X3JhdGlvXzFfMScsXG4gICAgbnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnTW9uYXN0ZXJ5IFNlZWQgU3BsaXQnLFxuICAgIGRlc2NyaXB0aW9uOiAnQnJlZWQgYSBiYWxhbmNlZCAxOjEgUHVycGxlOldoaXRlIHBlYSBiYXRjaCBieSBjcm9zc2luZyBhIGNhcnJpZXIgKEFhKSB3aXRoIGEgcmVjZXNzaXZlIHdoaXRlIHBlYSAoYWEpLicsXG4gICAgdGFyZ2V0UmF0aW9MYWJlbDogJzE6MSBQdXJwbGU6V2hpdGUnLFxuICAgIHJld2FyZENvaW5zOiA3NSxcbiAgICByZXdhcmRCYWRnZXM6IDEsXG4gICAgc3BlY2llczogJ3BlYScsXG4gICAgcmVxdWlyZWRNb2RlOiAnY29sb3InLFxuICAgIG1hdGNoVHlwZTogJ3JhdGlvJyxcbiAgICBleHBlY3RlZFJhdGlvOiAnMToxJyxcbiAgICBoaW50OiAnQ3Jvc3MgYSBQdXJwbGUgQ2FycmllciAoQWEpIHdpdGggYSBXaGl0ZSBQZWEgKGFhKSBwb3QuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3JkZXJfNV9kaWh5YnJpZCcsXG4gICAgbnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnR3JhbmQgUm95YWwgUHJpemUgRXhoaWJpdGlvbicsXG4gICAgZGVzY3JpcHRpb246ICdQZXJmb3JtIGEgNFx1MDBENzQgRGloeWJyaWQgQ3Jvc3MgKEFhVHQgXHUwMEQ3IEFhVHQpIHRvIGhpdCB0aGUgY2xhc3NpYyA5OjM6MzoxIHBoZW5vdHlwZSByYXRpbyEnLFxuICAgIHRhcmdldFJhdGlvTGFiZWw6ICc5OjM6MzoxIERpaHlicmlkJyxcbiAgICByZXdhcmRDb2luczogMTEwLFxuICAgIHJld2FyZEJhZGdlczogMixcbiAgICBzcGVjaWVzOiAncGVhJyxcbiAgICByZXF1aXJlZE1vZGU6ICdkaWh5YnJpZCcsXG4gICAgbWF0Y2hUeXBlOiAncmF0aW8nLFxuICAgIGV4cGVjdGVkUmF0aW86ICc5OjM6MzoxJyxcbiAgICBoaW50OiAnQ3Jvc3MgdHdvIEFhVHQgUHVycGxlIFBlYXMgYW5kIG1ha2Ugc3VyZSB0aGUgd29ya2JlbmNoIGlzIGluIDRcdTAwRDc0IERpaHlicmlkIG1vZGUhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRPcmRlckZvckluZGV4KGNvbXBsZXRlZENvdW50OiBudW1iZXIpOiBSb3lhbE9yZGVyIHtcbiAgaWYgKGNvbXBsZXRlZENvdW50IDwgQ09SRV9ST1lBTF9PUkRFUlMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIENPUkVfUk9ZQUxfT1JERVJTW2NvbXBsZXRlZENvdW50XTtcbiAgfVxuICBjb25zdCBjeWNsZSA9IChjb21wbGV0ZWRDb3VudCAtIENPUkVfUk9ZQUxfT1JERVJTLmxlbmd0aCkgJSA0O1xuICBjb25zdCBudW0gPSBjb21wbGV0ZWRDb3VudCArIDE7XG4gIGlmIChjeWNsZSA9PT0gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogYGVuZGxlc3NfJHtudW19XzNfMWAsXG4gICAgICBudW1iZXI6IG51bSxcbiAgICAgIHRpdGxlOiBgUm95YWwgR2FsYSBDb21taXNzaW9uICMke251bX1gLFxuICAgICAgZGVzY3JpcHRpb246ICdEZWxpdmVyIGEgZnJlc2ggMzoxIFB1cnBsZTpXaGl0ZSBwZWEgY3Jvc3MgKEFhIFx1MDBENyBBYSkgZm9yIHRoZSBEdWtlXHUyMDE5cyBiYW5xdWV0LicsXG4gICAgICB0YXJnZXRSYXRpb0xhYmVsOiAnMzoxIFB1cnBsZTpXaGl0ZScsXG4gICAgICByZXdhcmRDb2luczogNjAsXG4gICAgICByZXdhcmRCYWRnZXM6IDEsXG4gICAgICBzcGVjaWVzOiAncGVhJyxcbiAgICAgIHJlcXVpcmVkTW9kZTogJ2NvbG9yJyxcbiAgICAgIG1hdGNoVHlwZTogJ3JhdGlvJyxcbiAgICAgIGV4cGVjdGVkUmF0aW86ICczOjEnLFxuICAgICAgaGludDogJ0Nyb3NzIHR3byBBYSBQdXJwbGUgUGVhIGNhcnJpZXJzLicsXG4gICAgfTtcbiAgfVxuICBpZiAoY3ljbGUgPT09IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGBlbmRsZXNzXyR7bnVtfV9zbmFwYCxcbiAgICAgIG51bWJlcjogbnVtLFxuICAgICAgdGl0bGU6IGBDcmltc29uICYgR29sZCBTaG93Y2FzZSAjJHtudW19YCxcbiAgICAgIGRlc2NyaXB0aW9uOiAnQ3Jvc3MgU3RyaXBlZCBTbmFwZHJhZ29ucyAoUnIgXHUwMEQ3IFJyKSB0byBibG9vbSBhIDE6MjoxIGJvdXF1ZXQuJyxcbiAgICAgIHRhcmdldFJhdGlvTGFiZWw6ICcxOjI6MSBTbmFwZHJhZ29ucycsXG4gICAgICByZXdhcmRDb2luczogNzAsXG4gICAgICByZXdhcmRCYWRnZXM6IDEsXG4gICAgICBzcGVjaWVzOiAnc25hcGRyYWdvbicsXG4gICAgICByZXF1aXJlZE1vZGU6ICdjb2xvcicsXG4gICAgICBtYXRjaFR5cGU6ICdyYXRpbycsXG4gICAgICBleHBlY3RlZFJhdGlvOiAnMToyOjEnLFxuICAgICAgaGludDogJ0Nyb3NzIHR3byBSciBTdHJpcGVkIFNuYXBkcmFnb25zLicsXG4gICAgfTtcbiAgfVxuICBpZiAoY3ljbGUgPT09IDIpIHtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGBlbmRsZXNzXyR7bnVtfV8xXzFgLFxuICAgICAgbnVtYmVyOiBudW0sXG4gICAgICB0aXRsZTogYEFiYmV5IEFwb3RoZWNhcnkgT3JkZXIgIyR7bnVtfWAsXG4gICAgICBkZXNjcmlwdGlvbjogJ0Nyb3NzIGEgY2FycmllciB3aXRoIGEgcmVjZXNzaXZlIHBsYW50IHRvIGFjaGlldmUgYSAxOjEgcmF0aW8uJyxcbiAgICAgIHRhcmdldFJhdGlvTGFiZWw6ICcxOjEgUmF0aW8nLFxuICAgICAgcmV3YXJkQ29pbnM6IDY1LFxuICAgICAgcmV3YXJkQmFkZ2VzOiAxLFxuICAgICAgc3BlY2llczogJ3BlYScsXG4gICAgICBtYXRjaFR5cGU6ICdyYXRpbycsXG4gICAgICBleHBlY3RlZFJhdGlvOiAnMToxJyxcbiAgICAgIGhpbnQ6ICdDcm9zcyBBYSBcdTAwRDcgYWEgKGNvbG9yKSBvciBUdCBcdTAwRDcgdHQgKGhlaWdodCkuJyxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgaWQ6IGBlbmRsZXNzXyR7bnVtfV9kaWh5YnJpZGAsXG4gICAgbnVtYmVyOiBudW0sXG4gICAgdGl0bGU6IGBHcmFuZCBTY2hvbGFyXHUyMDE5cyBEaWh5YnJpZCAjJHtudW19YCxcbiAgICBkZXNjcmlwdGlvbjogJ1Byb2R1Y2UgYSA5OjM6MzoxIGRpaHlicmlkIGJhdGNoIHVzaW5nIHR3byBkb3VibGUtaGV0ZXJvenlnb3VzIHBlYXMgKEFhVHQgXHUwMEQ3IEFhVHQpLicsXG4gICAgdGFyZ2V0UmF0aW9MYWJlbDogJzk6MzozOjEgRGloeWJyaWQnLFxuICAgIHJld2FyZENvaW5zOiAxMjAsXG4gICAgcmV3YXJkQmFkZ2VzOiAyLFxuICAgIHNwZWNpZXM6ICdwZWEnLFxuICAgIHJlcXVpcmVkTW9kZTogJ2RpaHlicmlkJyxcbiAgICBtYXRjaFR5cGU6ICdyYXRpbycsXG4gICAgZXhwZWN0ZWRSYXRpbzogJzk6MzozOjEnLFxuICAgIGhpbnQ6ICdDcm9zcyB0d28gQWFUdCBwZWFzIGluIDRcdTAwRDc0IERpaHlicmlkIG1vZGUuJyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRvZXNDcm9zc0Z1bGZpbGxPcmRlcihyZXN1bHQ6IFB1bm5ldHRSZXN1bHQsIG9yZGVyOiBSb3lhbE9yZGVyKTogYm9vbGVhbiB7XG4gIGlmIChyZXN1bHQuc3BlY2llcyAhPT0gb3JkZXIuc3BlY2llcykgcmV0dXJuIGZhbHNlO1xuICBpZiAob3JkZXIucmVxdWlyZWRNb2RlICYmIHJlc3VsdC5tb2RlICE9PSBvcmRlci5yZXF1aXJlZE1vZGUpIHJldHVybiBmYWxzZTtcbiAgaWYgKG9yZGVyLm1hdGNoVHlwZSA9PT0gJ3Rlc3Rjcm9zcycpIHtcbiAgICByZXR1cm4gcmVzdWx0LmlzVGVzdENyb3NzO1xuICB9XG4gIGlmIChvcmRlci5tYXRjaFR5cGUgPT09ICdyYXRpbycgJiYgb3JkZXIuZXhwZWN0ZWRSYXRpbykge1xuICAgIHJldHVybiByZXN1bHQucmF0aW9TdHJpbmcgPT09IG9yZGVyLmV4cGVjdGVkUmF0aW87XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuIiwgImltcG9ydCB0eXBlIHsgUGVyc2lzdGVkU2F2ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBQZXJzaXN0ZWRTYXZlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogNDAsXG4gIGJhZGdlczogMCxcbiAgZ2VuZXJhdGlvbjogMSxcbiAgY29tcGxldGVkT3JkZXJDb3VudDogMCxcbiAgdXBncmFkZXM6IHtcbiAgICBleHRyYVBsb3RzTGV2ZWw6IDAsXG4gICAgYXV0b1dhdGVyZXI6IGZhbHNlLFxuICAgIGdvbGRlbkJydXNoOiBmYWxzZSxcbiAgfSxcbiAgZGlzY292ZXJlZEdlbm90eXBlczogWydBYSAoUHVycGxlIFBlYSBDYXJyaWVyKScsICd0dCAoRHdhcmYgUGVhIFRlc3RlciknXSxcbiAgcGVkaWdyZWU6IFtdLFxuICBiZXN0QmFkZ2VzOiAwLFxufTtcblxuZnVuY3Rpb24gZ2V0TG9jYWxTdG9yYWdlU2FmZSgpOiBTdG9yYWdlIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2U7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBudWxsO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxQZXJzaXN0ZWRTYXZlPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG5cbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldCgnYWJiZXlfYm90YW5pc3Rfc2F2ZV92MScsIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmF3ID0gbnVsbDtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgbHMgPSBnZXRMb2NhbFN0b3JhZ2VTYWZlKCk7XG4gICAgaWYgKGxzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCB0ZXh0ID0gbHMuZ2V0SXRlbSgnYWJiZXlfYm90YW5pc3Rfc2F2ZV92MScpO1xuICAgICAgICBpZiAodGV4dCkgcmF3ID0gSlNPTi5wYXJzZSh0ZXh0KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXcgPSBtZW1vcnlTdG9yZS5nZXQoJ2FiYmV5X2JvdGFuaXN0X3NhdmVfdjEnKSA/PyBudWxsO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSBtZW1vcnlTdG9yZS5nZXQoJ2FiYmV5X2JvdGFuaXN0X3NhdmVfdjEnKSA/PyBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG5cbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFBlcnNpc3RlZFNhdmU+O1xuICBjb25zdCB1ID0gKHIudXBncmFkZXMgJiYgdHlwZW9mIHIudXBncmFkZXMgPT09ICdvYmplY3QnID8gci51cGdyYWRlcyA6IHt9KSBhcyBQYXJ0aWFsPFBlcnNpc3RlZFNhdmVbJ3VwZ3JhZGVzJ10+O1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjb2luczogTnVtYmVyLmlzRmluaXRlKHIuY29pbnMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHIuY29pbnMpKSA6IERFRkFVTFRfU0FWRS5jb2lucyxcbiAgICBiYWRnZXM6IE51bWJlci5pc0Zpbml0ZShyLmJhZGdlcykgPyBNYXRoLm1heCgwLCBOdW1iZXIoci5iYWRnZXMpKSA6IERFRkFVTFRfU0FWRS5iYWRnZXMsXG4gICAgZ2VuZXJhdGlvbjogTnVtYmVyLmlzRmluaXRlKHIuZ2VuZXJhdGlvbikgPyBNYXRoLm1heCgxLCBOdW1iZXIoci5nZW5lcmF0aW9uKSkgOiBERUZBVUxUX1NBVkUuZ2VuZXJhdGlvbixcbiAgICBjb21wbGV0ZWRPcmRlckNvdW50OiBOdW1iZXIuaXNGaW5pdGUoci5jb21wbGV0ZWRPcmRlckNvdW50KVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIoci5jb21wbGV0ZWRPcmRlckNvdW50KSlcbiAgICAgIDogMCxcbiAgICB1cGdyYWRlczoge1xuICAgICAgZXh0cmFQbG90c0xldmVsOiBOdW1iZXIuaXNGaW5pdGUodS5leHRyYVBsb3RzTGV2ZWwpID8gTWF0aC5taW4oMiwgTWF0aC5tYXgoMCwgTnVtYmVyKHUuZXh0cmFQbG90c0xldmVsKSkpIDogMCxcbiAgICAgIGF1dG9XYXRlcmVyOiBCb29sZWFuKHUuYXV0b1dhdGVyZXIpLFxuICAgICAgZ29sZGVuQnJ1c2g6IEJvb2xlYW4odS5nb2xkZW5CcnVzaCksXG4gICAgfSxcbiAgICBkaXNjb3ZlcmVkR2Vub3R5cGVzOiBBcnJheS5pc0FycmF5KHIuZGlzY292ZXJlZEdlbm90eXBlcylcbiAgICAgID8gci5kaXNjb3ZlcmVkR2Vub3R5cGVzLmZpbHRlcigoeCk6IHggaXMgc3RyaW5nID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJylcbiAgICAgIDogWy4uLkRFRkFVTFRfU0FWRS5kaXNjb3ZlcmVkR2Vub3R5cGVzXSxcbiAgICBwZWRpZ3JlZTogQXJyYXkuaXNBcnJheShyLnBlZGlncmVlKSA/IHIucGVkaWdyZWUuc2xpY2UoMCwgMzApIDogW10sXG4gICAgYmVzdEJhZGdlczogTnVtYmVyLmlzRmluaXRlKHIuYmVzdEJhZGdlcykgPyBNYXRoLm1heCgwLCBOdW1iZXIoci5iZXN0QmFkZ2VzKSkgOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUdhbWVEYXRhKGRhdGE6IFBlcnNpc3RlZFNhdmUpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KCdhYmJleV9ib3RhbmlzdF9zYXZlX3YxJywgZGF0YSk7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldCgnYmVzdF9iYWRnZXMnLCBNYXRoLm1heChkYXRhLmJlc3RCYWRnZXMsIGRhdGEuYmFkZ2VzKSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBmYWxsIHRocm91Z2ggdG8gbWVtb3J5XG4gICAgfVxuICB9XG4gIGNvbnN0IGxzID0gZ2V0TG9jYWxTdG9yYWdlU2FmZSgpO1xuICBpZiAobHMpIHtcbiAgICB0cnkge1xuICAgICAgbHMuc2V0SXRlbSgnYWJiZXlfYm90YW5pc3Rfc2F2ZV92MScsIEpTT04uc3RyaW5naWZ5KGRhdGEpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGZhbGwgdGhyb3VnaFxuICAgIH1cbiAgfVxuICBtZW1vcnlTdG9yZS5zZXQoJ2FiYmV5X2JvdGFuaXN0X3NhdmVfdjEnLCBzdHJ1Y3R1cmVkQ2xvbmUoZGF0YSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gUGVyc2lzdGVkU2F2ZSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+IHtcbiAgICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYWJiZXlfYm90YW5pc3Rfc2F2ZV92MTogc25hcCxcbiAgICAgICAgICBiZXN0X2JhZGdlczogTWF0aC5tYXgoc25hcC5iZXN0QmFkZ2VzLCBzbmFwLmJhZGdlcyksXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIGJ1aWxkUHVubmV0dFNxdWFyZSxcbiAgY2hvb3NlRGVmYXVsdENyb3NzTW9kZSxcbiAgZ2V0RGlzY292ZXJlZFRhZyxcbiAgZ2V0UGhlbm90eXBlTGFiZWwsXG59IGZyb20gJy4vZ2VuZXRpY3MnO1xuaW1wb3J0IHsgZG9lc0Nyb3NzRnVsZmlsbE9yZGVyLCBnZXRPcmRlckZvckluZGV4IH0gZnJvbSAnLi9vcmRlcnMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVHYW1lRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgQ3Jvc3NNb2RlLFxuICBGZXN0aXZhbFN0YXRlLFxuICBQZWRpZ3JlZUVudHJ5LFxuICBQZXJzaXN0ZWRTYXZlLFxuICBQbGFudEdlbm90eXBlLFxuICBQbGFudEluc3RhbmNlLFxuICBQbG90U2xvdCxcbiAgUHVubmV0dFJlc3VsdCxcbiAgUm95YWxPcmRlcixcbiAgU2VlZFBhY2tldCxcbiAgVG9vbE1vZGUsXG4gIFVwZ3JhZGVTdGF0ZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQmxvb21FdmVudCB7XG4gIHBsb3RJbmRpY2VzOiBudW1iZXJbXTtcbiAgcmFyZTogYm9vbGVhbjtcbiAgZ29sZGVuRmxhc2g6IGJvb2xlYW47XG4gIHBvcHVwVGV4dD86IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVDb250cm9sbGVyIGV4dGVuZHMgRXZlbnRFbWl0dGVyIHtcbiAgcHVibGljIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIGNvaW5zID0gREVGQVVMVF9TQVZFLmNvaW5zO1xuICBwdWJsaWMgYmFkZ2VzID0gREVGQVVMVF9TQVZFLmJhZGdlcztcbiAgcHVibGljIGJlc3RCYWRnZXMgPSAwO1xuICBwdWJsaWMgZ2VuZXJhdGlvbiA9IDE7XG4gIHB1YmxpYyBjb21wbGV0ZWRPcmRlckNvdW50ID0gMDtcbiAgcHVibGljIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFLnVwZ3JhZGVzKTtcbiAgcHVibGljIGRpc2NvdmVyZWRHZW5vdHlwZXM6IFNldDxzdHJpbmc+ID0gbmV3IFNldChERUZBVUxUX1NBVkUuZGlzY292ZXJlZEdlbm90eXBlcyk7XG4gIHB1YmxpYyBwZWRpZ3JlZTogUGVkaWdyZWVFbnRyeVtdID0gW107XG5cbiAgcHVibGljIHBsb3RzOiBQbG90U2xvdFtdID0gW107XG4gIHB1YmxpYyBzZWVkczogU2VlZFBhY2tldFtdID0gW107XG4gIHB1YmxpYyB0b29sTW9kZTogVG9vbE1vZGUgPSAncG9sbGluYXRlJztcbiAgcHVibGljIHNlbGVjdGVkU2VlZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHNlbGVjdGVkUGxvdHM6IG51bWJlcltdID0gW107XG5cbiAgcHVibGljIGFjdGl2ZVB1bm5ldHQ6IFB1bm5ldHRSZXN1bHQgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGZlc3RpdmFsOiBGZXN0aXZhbFN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgdGl0bGU6ICdTcHJpbmcgQ29uc2VydmF0b3J5IEZlc3RpdmFsJyxcbiAgICBnb2FsVGV4dDogJ0JyZWVkIGEgMToyOjEgU3RyaXBlZCBTbmFwZHJhZ29uIGNyb3NzIGJlZm9yZSBTY2hvbGFyIENlZHJpYyEnLFxuICAgIHNwZWNpZXM6ICdzbmFwZHJhZ29uJyxcbiAgICBleHBlY3RlZFJhdGlvOiAnMToyOjEnLFxuICAgIHRpbWVSZW1haW5pbmc6IDAsXG4gICAgZHVyYXRpb246IDQ1LFxuICAgIHJpdmFsUHJvZ3Jlc3M6IDAsXG4gICAgcmV3YXJkQ29pbnM6IDkwLFxuICB9O1xuXG4gIHByaXZhdGUgbmV4dFBsYW50VWlkID0gMTtcbiAgcHJpdmF0ZSBwYXNzaXZlV2F0ZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyKSB7XG4gICAgc3VwZXIoKTtcbiAgICB0aGlzLmluaXRTdGFydGluZ0dyZWVuaG91c2UoKTtcbiAgICB0aGlzLmh5ZHJhdGVTYXZlQXN5bmMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBsYW50KGdlbm90eXBlOiBQbGFudEdlbm90eXBlLCBsYWJlbD86IHN0cmluZyk6IFBsYW50SW5zdGFuY2Uge1xuICAgIHJldHVybiB7XG4gICAgICBpZDogYHBsYW50XyR7dGhpcy5uZXh0UGxhbnRVaWQrK31gLFxuICAgICAgbGFiZWw6IGxhYmVsID8/IGdldFBoZW5vdHlwZUxhYmVsKGdlbm90eXBlKSxcbiAgICAgIGdlbm90eXBlOiB7IC4uLmdlbm90eXBlIH0sXG4gICAgICBnZW5lcmF0aW9uOiB0aGlzLmdlbmVyYXRpb24sXG4gICAgICBwbGFudGVkQXQ6IERhdGUubm93KCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFN0YXJ0aW5nR3JlZW5ob3VzZSgpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tlZENvdW50ID0gdGhpcy5nZXRVbmxvY2tlZFBsb3RDb3VudCgpO1xuICAgIHRoaXMucGxvdHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMucGxvdHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICB1bmxvY2tlZDogaSA8IHVubG9ja2VkQ291bnQsXG4gICAgICAgIHBsYW50OiBudWxsLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3RhcnRpbmcgZ3JlZW5ob3VzZSBsYXlvdXQgY2FyZWZ1bGx5IGN1cmF0ZWQgc28gZXZlcnkgY29yZSBvcmRlciBpcyBpbW1lZGlhdGVseSBwbGF5YWJsZSAmIGludml0aW5nIVxuICAgIHRoaXMucGxvdHNbMF0ucGxhbnQgPSB0aGlzLmNyZWF0ZVBsYW50KHsgc3BlY2llczogJ3BlYScsIGNvbG9yOiAnQWEnLCBoZWlnaHQ6ICdUdCcgfSwgJ1B1cnBsZSBDYXJyaWVyJyk7XG4gICAgdGhpcy5wbG90c1sxXS5wbGFudCA9IHRoaXMuY3JlYXRlUGxhbnQoeyBzcGVjaWVzOiAncGVhJywgY29sb3I6ICdBYScsIGhlaWdodDogJ1R0JyB9LCAnUHVycGxlIENhcnJpZXInKTtcbiAgICB0aGlzLnBsb3RzWzJdLnBsYW50ID0gdGhpcy5jcmVhdGVQbGFudChcbiAgICAgIHsgc3BlY2llczogJ3BlYScsIGNvbG9yOiAnQUEnLCBoZWlnaHQ6ICdUdCcsIG15c3RlcnlIZWlnaHQ6IHRydWUgfSxcbiAgICAgICdNeXN0ZXJ5IFRhbGwgIzEnXG4gICAgKTtcbiAgICB0aGlzLnBsb3RzWzNdLnBsYW50ID0gdGhpcy5jcmVhdGVQbGFudCh7IHNwZWNpZXM6ICdwZWEnLCBjb2xvcjogJ2FhJywgaGVpZ2h0OiAndHQnIH0sICdEd2FyZiBUZXN0ZXInKTtcbiAgICB0aGlzLnBsb3RzWzRdLnBsYW50ID0gdGhpcy5jcmVhdGVQbGFudCh7IHNwZWNpZXM6ICdzbmFwZHJhZ29uJywgY29sb3I6ICdScicsIGhlaWdodDogJ1RUJyB9LCAnU3RyaXBlZCBTbmFwJyk7XG4gICAgdGhpcy5wbG90c1s1XS5wbGFudCA9IHRoaXMuY3JlYXRlUGxhbnQoeyBzcGVjaWVzOiAnc25hcGRyYWdvbicsIGNvbG9yOiAnUnInLCBoZWlnaHQ6ICdUVCcgfSwgJ1N0cmlwZWQgU25hcCcpO1xuICAgIC8vIFBsb3RzIDYgJiA3IHN0YXJ0IGVtcHR5IHJlYWR5IGZvciBvZmZzcHJpbmcgb3IgcGxhbnRpbmchXG5cbiAgICB0aGlzLnNlZWRzID0gW1xuICAgICAge1xuICAgICAgICBpZDogJ3NlZWRfcGVhX0FhVHQnLFxuICAgICAgICBsYWJlbDogJ1B1cnBsZSBQZWEnLFxuICAgICAgICBnZW5vdHlwZTogeyBzcGVjaWVzOiAncGVhJywgY29sb3I6ICdBYScsIGhlaWdodDogJ1R0JyB9LFxuICAgICAgICBjb3VudDogMyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2VlZF9wZWFfYWF0dCcsXG4gICAgICAgIGxhYmVsOiAnRHdhcmYgVGVzdGVyJyxcbiAgICAgICAgZ2Vub3R5cGU6IHsgc3BlY2llczogJ3BlYScsIGNvbG9yOiAnYWEnLCBoZWlnaHQ6ICd0dCcgfSxcbiAgICAgICAgY291bnQ6IDMsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NlZWRfc25hcF9ScicsXG4gICAgICAgIGxhYmVsOiAnU3RyaXBlZCBTbmFwJyxcbiAgICAgICAgZ2Vub3R5cGU6IHsgc3BlY2llczogJ3NuYXBkcmFnb24nLCBjb2xvcjogJ1JyJywgaGVpZ2h0OiAnVFQnIH0sXG4gICAgICAgIGNvdW50OiAyLFxuICAgICAgfSxcbiAgICBdO1xuICAgIHRoaXMuc2VsZWN0ZWRTZWVkSWQgPSB0aGlzLnNlZWRzWzBdLmlkO1xuICB9XG5cbiAgcHJpdmF0ZSBoeWRyYXRlU2F2ZUFzeW5jKCk6IHZvaWQge1xuICAgIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgICAgdGhpcy5jb2lucyA9IHNhdmUuY29pbnM7XG4gICAgICB0aGlzLmJhZGdlcyA9IHNhdmUuYmFkZ2VzO1xuICAgICAgdGhpcy5iZXN0QmFkZ2VzID0gTWF0aC5tYXgoc2F2ZS5iZXN0QmFkZ2VzLCBzYXZlLmJhZGdlcyk7XG4gICAgICB0aGlzLmdlbmVyYXRpb24gPSBzYXZlLmdlbmVyYXRpb247XG4gICAgICB0aGlzLmNvbXBsZXRlZE9yZGVyQ291bnQgPSBzYXZlLmNvbXBsZXRlZE9yZGVyQ291bnQ7XG4gICAgICB0aGlzLnVwZ3JhZGVzID0geyAuLi5zYXZlLnVwZ3JhZGVzIH07XG4gICAgICB0aGlzLmRpc2NvdmVyZWRHZW5vdHlwZXMgPSBuZXcgU2V0KHNhdmUuZGlzY292ZXJlZEdlbm90eXBlcyk7XG4gICAgICB0aGlzLnBlZGlncmVlID0gWy4uLnNhdmUucGVkaWdyZWVdO1xuICAgICAgdGhpcy5zeW5jVW5sb2NrZWRQbG90cygpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogUGVyc2lzdGVkU2F2ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBjb2luczogdGhpcy5jb2lucyxcbiAgICAgIGJhZGdlczogdGhpcy5iYWRnZXMsXG4gICAgICBiZXN0QmFkZ2VzOiBNYXRoLm1heCh0aGlzLmJlc3RCYWRnZXMsIHRoaXMuYmFkZ2VzKSxcbiAgICAgIGdlbmVyYXRpb246IHRoaXMuZ2VuZXJhdGlvbixcbiAgICAgIGNvbXBsZXRlZE9yZGVyQ291bnQ6IHRoaXMuY29tcGxldGVkT3JkZXJDb3VudCxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgIGRpc2NvdmVyZWRHZW5vdHlwZXM6IEFycmF5LmZyb20odGhpcy5kaXNjb3ZlcmVkR2Vub3R5cGVzKSxcbiAgICAgIHBlZGlncmVlOiB0aGlzLnBlZGlncmVlLnNsaWNlKDAsIDI1KSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0Q2hlY2twb2ludCgpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVHYW1lRGF0YSh0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIGdldFVubG9ja2VkUGxvdENvdW50KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMudXBncmFkZXMuZXh0cmFQbG90c0xldmVsID49IDIpIHJldHVybiAxNjtcbiAgICBpZiAodGhpcy51cGdyYWRlcy5leHRyYVBsb3RzTGV2ZWwgPT09IDEpIHJldHVybiAxMjtcbiAgICByZXR1cm4gODtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VubG9ja2VkUGxvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmdldFVubG9ja2VkUGxvdENvdW50KCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnBsb3RzW2ldLnVubG9ja2VkID0gaSA8IGNvdW50O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVPcmRlcigpOiBSb3lhbE9yZGVyIHtcbiAgICByZXR1cm4gZ2V0T3JkZXJGb3JJbmRleCh0aGlzLmNvbXBsZXRlZE9yZGVyQ291bnQpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnYmxvb21fY2hpbWUnKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU2VsZWN0IHR3byBmbG93ZXJpbmcgcG90cyB0byBvcGVuIHRoZSBQdW5uZXR0IFNxdWFyZSEnKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUb29sTW9kZShtb2RlOiBUb29sTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjZWxsX2NsaWNrJyk7XG4gICAgdGhpcy50b29sTW9kZSA9IG1vZGU7XG4gICAgaWYgKG1vZGUgIT09ICdwb2xsaW5hdGUnKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxvdHMgPSBbXTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTZWVkKHNlZWRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NlbGxfY2xpY2snKTtcbiAgICB0aGlzLnNlbGVjdGVkU2VlZElkID0gc2VlZElkO1xuICAgIHRoaXMudG9vbE1vZGUgPSAncGxhbnQnO1xuICAgIHRoaXMuc2VsZWN0ZWRQbG90cyA9IFtdO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUGxvdENsaWNrKHBsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVQdW5uZXR0KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5wbG90c1twbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC51bmxvY2tlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdVbmxvY2sgbW9yZSBwbG90cyBpbiB0aGUgQ29uc2VydmF0b3J5IFNob3AhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudG9vbE1vZGUgPT09ICdwbGFudCcpIHtcbiAgICAgIGlmIChzbG90LnBsYW50KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdUaGF0IGNsYXkgcG90IGFscmVhZHkgaG9sZHMgYSBwbGFudC4gUGljayBhbiBlbXB0eSBwb3QhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHBrdCA9IHRoaXMuc2VlZHMuZmluZCgocykgPT4gcy5pZCA9PT0gdGhpcy5zZWxlY3RlZFNlZWRJZCAmJiBzLmNvdW50ID4gMCk7XG4gICAgICBpZiAoIXBrdCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnTm8gc2VlZHMgbGVmdCBpbiB0aGF0IHBhY2tldCBcdTIwMTQgYnV5IG1vcmUgaW4gU2hvcCBvciBicmVlZCBvZmZzcHJpbmchJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHBrdC5jb3VudCAtPSAxO1xuICAgICAgc2xvdC5wbGFudCA9IHRoaXMuY3JlYXRlUGxhbnQocGt0Lmdlbm90eXBlLCBwa3QubGFiZWwpO1xuICAgICAgdGhpcy5kaXNjb3ZlcmVkR2Vub3R5cGVzLmFkZChnZXREaXNjb3ZlcmVkVGFnKHBrdC5nZW5vdHlwZSkpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdwb3RfcGxhY2UnKTtcbiAgICAgIHRoaXMuZW1pdCgnYmxvb20nLCB7IHBsb3RJbmRpY2VzOiBbcGxvdEluZGV4XSwgcmFyZTogZmFsc2UsIGdvbGRlbkZsYXNoOiBmYWxzZSB9IHNhdGlzZmllcyBCbG9vbUV2ZW50KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudG9vbE1vZGUgPT09ICdzZWxsJykge1xuICAgICAgaWYgKCFzbG90LnBsYW50KSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgLy8gS2VlcCBhdCBsZWFzdCAyIHBsYW50cyBpbiBncmVlbmhvdXNlIHNvIHBsYXllciBuZXZlciBzb2Z0LWxvY2tzXG4gICAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMucGxvdHMuZmlsdGVyKChwKSA9PiBwLnVubG9ja2VkICYmIHAucGxhbnQpLmxlbmd0aDtcbiAgICAgIGlmIChvY2N1cGllZCA8PSAyKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdLZWVwIGF0IGxlYXN0IDIgcGFyZW50IHBsYW50cyBpbiB0aGUgZ3JlZW5ob3VzZSEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgdmFsdWUgPSBzbG90LnBsYW50Lmdlbm90eXBlLnJhcmVNdXRhdGlvbiA/IDI4IDogc2xvdC5wbGFudC5nZW5vdHlwZS5zcGVjaWVzID09PSAnc25hcGRyYWdvbicgPyAxNiA6IDEyO1xuICAgICAgc2xvdC5wbGFudCA9IG51bGw7XG4gICAgICB0aGlzLmNvaW5zICs9IHZhbHVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjb2luJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYFNvbGQgc3VycGx1cyBwb3QgZm9yICske3ZhbHVlfSBDb2lucyFgKTtcbiAgICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUG9sbGluYXRlIG1vZGVcbiAgICBpZiAoIXNsb3QucGxhbnQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnRW1wdHkgcG90ISBTd2l0Y2ggdG8gUGxhbnQgU2VlZCBvciBzZWxlY3QgYSBmbG93ZXJpbmcgcG90LicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGxvdHMuaW5jbHVkZXMocGxvdEluZGV4KSkge1xuICAgICAgdGhpcy5zZWxlY3RlZFBsb3RzID0gdGhpcy5zZWxlY3RlZFBsb3RzLmZpbHRlcigoaSkgPT4gaSAhPT0gcGxvdEluZGV4KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2VsbF9jbGljaycpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZFBsb3RzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFBsb3RzID0gW3Bsb3RJbmRleF07XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JydXNoJyk7XG4gICAgICB0aGlzLmVtaXQoJ2JvdGFuaXN0X21vdmUnLCBwbG90SW5kZXgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBmaXJzdFNsb3QgPSB0aGlzLnBsb3RzW3RoaXMuc2VsZWN0ZWRQbG90c1swXV07XG4gICAgaWYgKCFmaXJzdFNsb3Q/LnBsYW50KSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxvdHMgPSBbcGxvdEluZGV4XTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGZpcnN0U2xvdC5wbGFudC5nZW5vdHlwZS5zcGVjaWVzICE9PSBzbG90LnBsYW50Lmdlbm90eXBlLnNwZWNpZXMpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQ3Jvc3MgcGxhbnRzIG9mIHRoZSBzYW1lIHNwZWNpZXMgKFBlYSBcdTAwRDcgUGVhIG9yIFNuYXBkcmFnb24gXHUwMEQ3IFNuYXBkcmFnb24pIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2VsZWN0ZWRQbG90cyA9IFtmaXJzdFNsb3QuaW5kZXgsIHBsb3RJbmRleF07XG4gICAgdGhpcy5hdWRpby5wbGF5KCdicnVzaCcpO1xuICAgIHRoaXMuZW1pdCgnYm90YW5pc3RfbW92ZScsIHBsb3RJbmRleCk7XG4gICAgY29uc3QgYWN0aXZlT3JkZXIgPSB0aGlzLmdldEFjdGl2ZU9yZGVyKCk7XG4gICAgY29uc3QgcHJlZmVycmVkTW9kZSA9XG4gICAgICBhY3RpdmVPcmRlci5zcGVjaWVzID09PSBmaXJzdFNsb3QucGxhbnQuZ2Vub3R5cGUuc3BlY2llcyA/IGFjdGl2ZU9yZGVyLnJlcXVpcmVkTW9kZSA6IHVuZGVmaW5lZDtcbiAgICBjb25zdCBkZWZhdWx0TW9kZSA9IGNob29zZURlZmF1bHRDcm9zc01vZGUoZmlyc3RTbG90LnBsYW50Lmdlbm90eXBlLCBzbG90LnBsYW50Lmdlbm90eXBlLCBwcmVmZXJyZWRNb2RlKTtcbiAgICB0aGlzLmFjdGl2ZVB1bm5ldHQgPSBidWlsZFB1bm5ldHRTcXVhcmUoXG4gICAgICBmaXJzdFNsb3QuaW5kZXgsXG4gICAgICBwbG90SW5kZXgsXG4gICAgICBmaXJzdFNsb3QucGxhbnQsXG4gICAgICBzbG90LnBsYW50LFxuICAgICAgZGVmYXVsdE1vZGVcbiAgICApO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3dpdGNoUHVubmV0dE1vZGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZVB1bm5ldHQgfHwgdGhpcy5hY3RpdmVQdW5uZXR0LnNwZWNpZXMgIT09ICdwZWEnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjZWxsX2NsaWNrJyk7XG4gICAgY29uc3QgbW9kZXM6IENyb3NzTW9kZVtdID0gWydjb2xvcicsICdoZWlnaHQnLCAnZGloeWJyaWQnXTtcbiAgICBjb25zdCBpZHggPSBtb2Rlcy5pbmRleE9mKHRoaXMuYWN0aXZlUHVubmV0dC5tb2RlKTtcbiAgICBjb25zdCBuZXh0TW9kZSA9IG1vZGVzWyhpZHggKyAxKSAlIG1vZGVzLmxlbmd0aF07XG4gICAgdGhpcy5hY3RpdmVQdW5uZXR0ID0gYnVpbGRQdW5uZXR0U3F1YXJlKFxuICAgICAgdGhpcy5hY3RpdmVQdW5uZXR0LnBhcmVudEFQbG90LFxuICAgICAgdGhpcy5hY3RpdmVQdW5uZXR0LnBhcmVudEJQbG90LFxuICAgICAgdGhpcy5hY3RpdmVQdW5uZXR0LnBhcmVudEEsXG4gICAgICB0aGlzLmFjdGl2ZVB1bm5ldHQucGFyZW50QixcbiAgICAgIG5leHRNb2RlXG4gICAgKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGZpbGxQdW5uZXR0Q2VsbChjZWxsSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVQdW5uZXR0KSByZXR1cm47XG4gICAgY29uc3QgY2VsbCA9IHRoaXMuYWN0aXZlUHVubmV0dC5jZWxsc1tjZWxsSW5kZXhdO1xuICAgIGlmICghY2VsbCB8fCBjZWxsLmZpbGxlZCkgcmV0dXJuO1xuICAgIGNlbGwuZmlsbGVkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NlbGxfY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGF1dG9GaWxsUHVubmV0dCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlUHVubmV0dCkgcmV0dXJuO1xuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuYWN0aXZlUHVubmV0dC5jZWxscykge1xuICAgICAgaWYgKCFjLmZpbGxlZCkge1xuICAgICAgICBjLmZpbGxlZCA9IHRydWU7XG4gICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdibG9vbV9jaGltZScpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xvc2VQdW5uZXR0KCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlUHVubmV0dCA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZFBsb3RzID0gW107XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjZWxsX2NsaWNrJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maXJtUHVubmV0dENyb3NzKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuYWN0aXZlUHVubmV0dDtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIC8vIEVuc3VyZSBhbGwgY2VsbHMgYXJlIGZpbGxlZFxuICAgIHJlcy5jZWxscy5mb3JFYWNoKChjKSA9PiB7XG4gICAgICBjLmZpbGxlZCA9IHRydWU7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdlbmVyYXRpb24gKz0gMTtcbiAgICBjb25zdCBhbHRlcmVkUGxvdHM6IG51bWJlcltdID0gW3Jlcy5wYXJlbnRBUGxvdCwgcmVzLnBhcmVudEJQbG90XTtcbiAgICBsZXQgdHJpZ2dlcmVkUmFyZSA9IGZhbHNlO1xuICAgIGxldCBwb3B1cFRleHQgPSBgUmF0aW8gJHtyZXMucmF0aW9TdHJpbmd9IWA7XG5cbiAgICAvLyAxLiBJZiB0aGlzIHdhcyBhIFRlc3QtQ3Jvc3MsIHJldmVhbCB0aGUgbXlzdGVyeSB0YWxsIHBsYW50J3MgaGlkZGVuIGdlbm90eXBlIVxuICAgIGlmIChyZXMuaXNUZXN0Q3Jvc3MpIHtcbiAgICAgIGNvbnN0IG15c3RlcnlQbG90ID0gcmVzLnBhcmVudEEuZ2Vub3R5cGUubXlzdGVyeUhlaWdodCA/IHJlcy5wYXJlbnRBUGxvdCA6IHJlcy5wYXJlbnRCUGxvdDtcbiAgICAgIGNvbnN0IHRhcmdldFBsYW50ID0gdGhpcy5wbG90c1tteXN0ZXJ5UGxvdF0/LnBsYW50O1xuICAgICAgaWYgKHRhcmdldFBsYW50KSB7XG4gICAgICAgIHRhcmdldFBsYW50Lmdlbm90eXBlLm15c3RlcnlIZWlnaHQgPSBmYWxzZTtcbiAgICAgICAgdGFyZ2V0UGxhbnQubGFiZWwgPSB0YXJnZXRQbGFudC5nZW5vdHlwZS5oZWlnaHQgPT09ICdUdCcgPyAnUmV2ZWFsZWQgVGFsbCAoVHQpJyA6ICdSZXZlYWxlZCBUYWxsIChUVCknO1xuICAgICAgICB0cmlnZ2VyZWRSYXJlID0gdHJ1ZTtcbiAgICAgICAgcG9wdXBUZXh0ID0gYFJldmVhbGVkOiAke3RhcmdldFBsYW50Lmdlbm90eXBlLmhlaWdodH0hYDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBQbGFudCByZXByZXNlbnRhdGl2ZSBvZmZzcHJpbmcgaW50byBlbXB0eSB1bmxvY2tlZCBwbG90cyAmIGFkZCBzZWVkcyB0byB0cmF5XG4gICAgY29uc3QgZW1wdHlTbG90cyA9IHRoaXMucGxvdHMuZmlsdGVyKChwKSA9PiBwLnVubG9ja2VkICYmICFwLnBsYW50KTtcbiAgICAvLyBQaWNrIHVwIHRvIDIgZGl2ZXJzZSBvZmZzcHJpbmcgY2VsbHMgKHByZWZlcnJpbmcgcmVjZXNzaXZlIHJldmVhbHMgc28gcGxheWVycyBzZWUgaGlkZGVuIHRyYWl0cyBibG9vbSEpXG4gICAgY29uc3Qgc29ydGVkQ2VsbHMgPSBbLi4ucmVzLmNlbGxzXS5zb3J0KFxuICAgICAgKGEsIGIpID0+IE51bWJlcihiLmlzUmVjZXNzaXZlUmV2ZWFsKSAtIE51bWJlcihhLmlzUmVjZXNzaXZlUmV2ZWFsKVxuICAgICk7XG4gICAgY29uc3QgdW5pcXVlQ2VsbHM6IHR5cGVvZiBzb3J0ZWRDZWxscyA9IFtdO1xuICAgIGNvbnN0IHNlZW5LZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBjZWxsIG9mIHNvcnRlZENlbGxzKSB7XG4gICAgICBjb25zdCBrID0gYCR7Y2VsbC5nZW5vdHlwZS5jb2xvcn1fJHtjZWxsLmdlbm90eXBlLmhlaWdodH1gO1xuICAgICAgaWYgKCFzZWVuS2V5cy5oYXMoaykpIHtcbiAgICAgICAgc2VlbktleXMuYWRkKGspO1xuICAgICAgICB1bmlxdWVDZWxscy5wdXNoKGNlbGwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvUGxhbnRDb3VudCA9IE1hdGgubWluKGVtcHR5U2xvdHMubGVuZ3RoLCAyLCB1bmlxdWVDZWxscy5sZW5ndGgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG9QbGFudENvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGNob3NlbiA9IHVuaXF1ZUNlbGxzW2ldO1xuICAgICAgY29uc3QgbXV0YXRpb25Sb2xsID0gdGhpcy51cGdyYWRlcy5nb2xkZW5CcnVzaCA/IDAuMzUgOiAwLjE0O1xuICAgICAgY29uc3QgaXNSYXJlID0gY2hvc2VuLmlzUmVjZXNzaXZlUmV2ZWFsIHx8IE1hdGgucmFuZG9tKCkgPCBtdXRhdGlvblJvbGw7XG4gICAgICBpZiAoaXNSYXJlKSB0cmlnZ2VyZWRSYXJlID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGNoaWxkR2VubzogUGxhbnRHZW5vdHlwZSA9IHtcbiAgICAgICAgLi4uY2hvc2VuLmdlbm90eXBlLFxuICAgICAgICByYXJlTXV0YXRpb246IGlzUmFyZSxcbiAgICAgIH07XG4gICAgICBlbXB0eVNsb3RzW2ldLnBsYW50ID0gdGhpcy5jcmVhdGVQbGFudChjaGlsZEdlbm8pO1xuICAgICAgYWx0ZXJlZFBsb3RzLnB1c2goZW1wdHlTbG90c1tpXS5pbmRleCk7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRHZW5vdHlwZXMuYWRkKGdldERpc2NvdmVyZWRUYWcoY2hpbGRHZW5vKSk7XG4gICAgfVxuXG4gICAgLy8gQWRkIG9mZnNwcmluZyBzZWVkcyBpbnRvIHRoZSBwbGF5ZXIncyBzZWVkIHN0cmlwIHNvIHRoZXkgYWx3YXlzIGdhaW4gcmV1c2FibGUgc3RvY2tcbiAgICBmb3IgKGNvbnN0IGNlbGwgb2YgdW5pcXVlQ2VsbHMuc2xpY2UoMCwgMikpIHtcbiAgICAgIHRoaXMuYWRkU2VlZFRvVHJheShjZWxsLmdlbm90eXBlLCAxKTtcbiAgICAgIHRoaXMuZGlzY292ZXJlZEdlbm90eXBlcy5hZGQoZ2V0RGlzY292ZXJlZFRhZyhjZWxsLmdlbm90eXBlKSk7XG4gICAgfVxuXG4gICAgLy8gMy4gTG9nIGluIEFuY2llbnQgR2VuZXRpYyBMZWRnZXJcbiAgICB0aGlzLnBlZGlncmVlLnVuc2hpZnQoe1xuICAgICAgaWQ6IGBwZWRfJHtEYXRlLm5vdygpfV8ke01hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnNsaWNlKDIsIDYpfWAsXG4gICAgICBnZW5lcmF0aW9uOiB0aGlzLmdlbmVyYXRpb24sXG4gICAgICBzdW1tYXJ5OiBgJHtyZXMucGFyZW50QS5sYWJlbH0gXHUwMEQ3ICR7cmVzLnBhcmVudEIubGFiZWx9ICgke3Jlcy5tb2RlfSlgLFxuICAgICAgcmF0aW86IHJlcy5yYXRpb1N0cmluZyxcbiAgICAgIG5vdGU6IHJlcy5pc1Rlc3RDcm9zcyA/IGBUZXN0LWNyb3NzIHJldmVhbGVkICR7cmVzLnJldmVhbGVkR2Vub3R5cGV9YCA6IHVuZGVmaW5lZCxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5wZWRpZ3JlZS5sZW5ndGggPiAyNSkgdGhpcy5wZWRpZ3JlZS5wb3AoKTtcblxuICAgIC8vIDQuIENoZWNrIEFjdGl2ZSBSb3lhbCBPcmRlciBmdWxmaWxsbWVudFxuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRBY3RpdmVPcmRlcigpO1xuICAgIGxldCBvcmRlckZ1bGZpbGxlZCA9IGZhbHNlO1xuICAgIGlmIChkb2VzQ3Jvc3NGdWxmaWxsT3JkZXIocmVzLCBvcmRlcikpIHtcbiAgICAgIG9yZGVyRnVsZmlsbGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGJvbnVzID0gdGhpcy51cGdyYWRlcy5nb2xkZW5CcnVzaCA/IE1hdGgucm91bmQob3JkZXIucmV3YXJkQ29pbnMgKiAwLjI1KSA6IDA7XG4gICAgICBjb25zdCB0b3RhbENvaW5zID0gb3JkZXIucmV3YXJkQ29pbnMgKyBib251cztcbiAgICAgIHRoaXMuY29pbnMgKz0gdG90YWxDb2lucztcbiAgICAgIHRoaXMuYmFkZ2VzICs9IG9yZGVyLnJld2FyZEJhZGdlcztcbiAgICAgIHRoaXMuYmVzdEJhZGdlcyA9IE1hdGgubWF4KHRoaXMuYmVzdEJhZGdlcywgdGhpcy5iYWRnZXMpO1xuICAgICAgdGhpcy5jb21wbGV0ZWRPcmRlckNvdW50ICs9IDE7XG4gICAgICB0cmlnZ2VyZWRSYXJlID0gdHJ1ZTtcbiAgICAgIHBvcHVwVGV4dCA9IGBPcmRlciBGaWxsZWQhICske3RvdGFsQ29pbnN9IENvaW5zYDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFkZ2VfamluZ2xlJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYFJveWFsIE9yZGVyIENvbXBsZXRlISArJHt0b3RhbENvaW5zfSBDb2lucyAmICske29yZGVyLnJld2FyZEJhZGdlc30gQmFkZ2UhYCk7XG5cbiAgICAgIC8vIEVuc3VyZSBhIG15c3RlcnkgcGxhbnQgZXhpc3RzIGlmIG5leHQgb3JkZXIgaXMgYSB0ZXN0LWNyb3NzXG4gICAgICBjb25zdCBuZXh0T3JkZXIgPSB0aGlzLmdldEFjdGl2ZU9yZGVyKCk7XG4gICAgICBpZiAobmV4dE9yZGVyLm1hdGNoVHlwZSA9PT0gJ3Rlc3Rjcm9zcycpIHtcbiAgICAgICAgY29uc3QgaGFzTXlzdGVyeSA9IHRoaXMucGxvdHMuc29tZSgocCkgPT4gcC51bmxvY2tlZCAmJiBwLnBsYW50Py5nZW5vdHlwZS5teXN0ZXJ5SGVpZ2h0KTtcbiAgICAgICAgaWYgKCFoYXNNeXN0ZXJ5KSB7XG4gICAgICAgICAgY29uc3Qgb3BlbiA9IHRoaXMucGxvdHMuZmluZCgocCkgPT4gcC51bmxvY2tlZCAmJiAhcC5wbGFudCk7XG4gICAgICAgICAgaWYgKG9wZW4pIHtcbiAgICAgICAgICAgIG9wZW4ucGxhbnQgPSB0aGlzLmNyZWF0ZVBsYW50KFxuICAgICAgICAgICAgICB7IHNwZWNpZXM6ICdwZWEnLCBjb2xvcjogJ0FBJywgaGVpZ2h0OiAnVHQnLCBteXN0ZXJ5SGVpZ2h0OiB0cnVlIH0sXG4gICAgICAgICAgICAgICdNeXN0ZXJ5IFRhbGwnXG4gICAgICAgICAgICApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIENoZWNrIFRpbWVkIFNlYXNvbmFsIEZlc3RpdmFsIHJhY2VcbiAgICBpZiAoXG4gICAgICB0aGlzLmZlc3RpdmFsLmFjdGl2ZSAmJlxuICAgICAgcmVzLnNwZWNpZXMgPT09IHRoaXMuZmVzdGl2YWwuc3BlY2llcyAmJlxuICAgICAgcmVzLnJhdGlvU3RyaW5nID09PSB0aGlzLmZlc3RpdmFsLmV4cGVjdGVkUmF0aW9cbiAgICApIHtcbiAgICAgIHRoaXMuZmVzdGl2YWwuYWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLmNvaW5zICs9IHRoaXMuZmVzdGl2YWwucmV3YXJkQ29pbnM7XG4gICAgICB0aGlzLmJhZGdlcyArPSAyO1xuICAgICAgdGhpcy5iZXN0QmFkZ2VzID0gTWF0aC5tYXgodGhpcy5iZXN0QmFkZ2VzLCB0aGlzLmJhZGdlcyk7XG4gICAgICB0cmlnZ2VyZWRSYXJlID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYmFkZ2VfamluZ2xlJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEZlc3RpdmFsIFZpY3RvcnkhIFlvdSBiZWF0IFNjaG9sYXIgQ2VkcmljISArJHt0aGlzLmZlc3RpdmFsLnJld2FyZENvaW5zfSBDb2lucyAmICsyIEJhZGdlcyFgKTtcbiAgICB9XG5cbiAgICBpZiAoIW9yZGVyRnVsZmlsbGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkodHJpZ2dlcmVkUmFyZSA/ICdyYXJlX2Jsb29tJyA6ICdibG9vbV9jaGltZScpO1xuICAgICAgaWYgKHJlcy5pc1Rlc3RDcm9zcykge1xuICAgICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYFRlc3QtQ3Jvc3MgQ29tcGxldGUhIEhpZGRlbiBnZW5vdHlwZSByZXZlYWxlZDogJHtyZXMucmV2ZWFsZWRHZW5vdHlwZX1gKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgQ3Jvc3MgY29tcGxldGUhIE9mZnNwcmluZyByYXRpbzogJHtyZXMucmF0aW9TdHJpbmd9YCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVQdW5uZXR0ID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdGVkUGxvdHMgPSBbXTtcblxuICAgIHRoaXMuZW1pdCgnYmxvb20nLCB7XG4gICAgICBwbG90SW5kaWNlczogYWx0ZXJlZFBsb3RzLFxuICAgICAgcmFyZTogdHJpZ2dlcmVkUmFyZSxcbiAgICAgIGdvbGRlbkZsYXNoOiB0cmlnZ2VyZWRSYXJlIHx8IG9yZGVyRnVsZmlsbGVkLFxuICAgICAgcG9wdXBUZXh0LFxuICAgIH0gc2F0aXNmaWVzIEJsb29tRXZlbnQpO1xuXG4gICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkZFNlZWRUb1RyYXkoZ2Vub3R5cGU6IFBsYW50R2Vub3R5cGUsIGFtb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaWQgPSBgc2VlZF8ke2dlbm90eXBlLnNwZWNpZXN9XyR7Z2Vub3R5cGUuY29sb3J9XyR7Z2Vub3R5cGUuaGVpZ2h0fWA7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNlZWRzLmZpbmQoKHMpID0+IHMuaWQgPT09IGlkKTtcbiAgICBpZiAoZXhpc3RpbmcpIHtcbiAgICAgIGV4aXN0aW5nLmNvdW50ICs9IGFtb3VudDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWVkcy5wdXNoKHtcbiAgICAgICAgaWQsXG4gICAgICAgIGxhYmVsOiBnZXRQaGVub3R5cGVMYWJlbChnZW5vdHlwZSkucmVwbGFjZSgnIFBlYScsICcnKS5yZXBsYWNlKCcgU25hcGRyYWdvbicsICcgU25hcCcpLFxuICAgICAgICBnZW5vdHlwZTogeyAuLi5nZW5vdHlwZSwgbXlzdGVyeUhlaWdodDogZmFsc2UgfSxcbiAgICAgICAgY291bnQ6IGFtb3VudCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZlc3RpdmFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZlc3RpdmFsLmFjdGl2ZSkge1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsICdBIFNlYXNvbmFsIEZlc3RpdmFsIHJhY2UgaXMgYWxyZWFkeSB1bmRlcndheSEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JhcmVfYmxvb20nKTtcbiAgICBjb25zdCB2YXJpYW50czogQXJyYXk8T21pdDxGZXN0aXZhbFN0YXRlLCAnYWN0aXZlJyB8ICd0aW1lUmVtYWluaW5nJyB8ICdyaXZhbFByb2dyZXNzJz4+ID0gW1xuICAgICAge1xuICAgICAgICB0aXRsZTogJ1NwcmluZyBCbG9zc29tIFJhY2UgdnMuIFNjaG9sYXIgQ2VkcmljJyxcbiAgICAgICAgZ29hbFRleHQ6ICdCcmVlZCBhIDE6MjoxIFN0cmlwZWQgU25hcGRyYWdvbiBjcm9zcyAoUnIgXHUwMEQ3IFJyKSBmaXJzdCEnLFxuICAgICAgICBzcGVjaWVzOiAnc25hcGRyYWdvbicsXG4gICAgICAgIGV4cGVjdGVkUmF0aW86ICcxOjI6MScsXG4gICAgICAgIGR1cmF0aW9uOiA0NSxcbiAgICAgICAgcmV3YXJkQ29pbnM6IDg1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdTdW1tZXIgUGVhIFRyaWFsIHZzLiBTY2hvbGFyIENlZHJpYycsXG4gICAgICAgIGdvYWxUZXh0OiAnQnJlZWQgYSAzOjEgUHVycGxlOldoaXRlIFBlYSBjcm9zcyAoQWEgXHUwMEQ3IEFhKSBmaXJzdCEnLFxuICAgICAgICBzcGVjaWVzOiAncGVhJyxcbiAgICAgICAgZXhwZWN0ZWRSYXRpbzogJzM6MScsXG4gICAgICAgIGR1cmF0aW9uOiA0MCxcbiAgICAgICAgcmV3YXJkQ29pbnM6IDc1LFxuICAgICAgfSxcbiAgICBdO1xuICAgIGNvbnN0IHBpY2sgPSB2YXJpYW50c1t0aGlzLmdlbmVyYXRpb24gJSB2YXJpYW50cy5sZW5ndGhdO1xuICAgIHRoaXMuZmVzdGl2YWwgPSB7XG4gICAgICAuLi5waWNrLFxuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgdGltZVJlbWFpbmluZzogcGljay5kdXJhdGlvbixcbiAgICAgIHJpdmFsUHJvZ3Jlc3M6IDAsXG4gICAgfTtcbiAgICB0aGlzLmVtaXQoJ3RvYXN0JywgYEZlc3RpdmFsIFN0YXJ0ZWQhICR7cGljay5nb2FsVGV4dH1gKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGJ1eVVwZ3JhZGUoa2luZDogJ2V4dHJhX3Bsb3RzJyB8ICdhdXRvX3dhdGVyZXInIHwgJ2dvbGRlbl9icnVzaCcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmIChraW5kID09PSAnZXh0cmFfcGxvdHMnKSB7XG4gICAgICBpZiAodGhpcy51cGdyYWRlcy5leHRyYVBsb3RzTGV2ZWwgPj0gMikgcmV0dXJuO1xuICAgICAgY29uc3QgY29zdCA9IHRoaXMudXBncmFkZXMuZXh0cmFQbG90c0xldmVsID09PSAwID8gNTAgOiA5NTtcbiAgICAgIGlmICh0aGlzLmNvaW5zIDwgY29zdCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAke2Nvc3R9IENvaW5zIGZvciBFeHRyYSBDbGF5IFBsb3RzIWApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLmNvaW5zIC09IGNvc3Q7XG4gICAgICB0aGlzLnVwZ3JhZGVzLmV4dHJhUGxvdHNMZXZlbCArPSAxO1xuICAgICAgdGhpcy5zeW5jVW5sb2NrZWRQbG90cygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdiYWRnZV9qaW5nbGUnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgR3JlZW5ob3VzZSBleHBhbmRlZCB0byAke3RoaXMuZ2V0VW5sb2NrZWRQbG90Q291bnQoKX0gcGxvdHMhYCk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYXV0b193YXRlcmVyJykge1xuICAgICAgaWYgKHRoaXMudXBncmFkZXMuYXV0b1dhdGVyZXIpIHJldHVybjtcbiAgICAgIGNvbnN0IGNvc3QgPSA2NTtcbiAgICAgIGlmICh0aGlzLmNvaW5zIDwgY29zdCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAke2Nvc3R9IENvaW5zIGZvciBBdXRvLVdhdGVyZXIhYCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29pbnMgLT0gY29zdDtcbiAgICAgIHRoaXMudXBncmFkZXMuYXV0b1dhdGVyZXIgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdiYWRnZV9qaW5nbGUnKTtcbiAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQXV0by1XYXRlcmVyIGluc3RhbGxlZCEgRWFybnMgcGFzc2l2ZSBuZWN0YXIgY29pbnMuJyk7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnZ29sZGVuX2JydXNoJykge1xuICAgICAgaWYgKHRoaXMudXBncmFkZXMuZ29sZGVuQnJ1c2gpIHJldHVybjtcbiAgICAgIGNvbnN0IGNvc3QgPSA4MDtcbiAgICAgIGlmICh0aGlzLmNvaW5zIDwgY29zdCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCBgTmVlZCAke2Nvc3R9IENvaW5zIGZvciBHb2xkZW4gUG9sbGluYXRpb24gQnJ1c2ghYCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuY29pbnMgLT0gY29zdDtcbiAgICAgIHRoaXMudXBncmFkZXMuZ29sZGVuQnJ1c2ggPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdyYXJlX2Jsb29tJyk7XG4gICAgICB0aGlzLmVtaXQoJ3RvYXN0JywgJ0dvbGRlbiBCcnVzaCBlcXVpcHBlZCEgKzI1JSBPcmRlciBDb2lucyAmIGhpZ2hlciByYXJlIG11dGF0aW9ucyEnKTtcbiAgICB9XG4gICAgdGhpcy5wZXJzaXN0Q2hlY2twb2ludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgYnV5U2VlZFBhY2tldChraW5kOiAnQWFUdCcgfCAnYWF0dCcgfCAnUnInIHwgJ215c3RlcnknKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjb3N0czogUmVjb3JkPHR5cGVvZiBraW5kLCBudW1iZXI+ID0ge1xuICAgICAgQWFUdDogMTgsXG4gICAgICBhYXR0OiAxNSxcbiAgICAgIFJyOiAyMixcbiAgICAgIG15c3Rlcnk6IDIwLFxuICAgIH07XG4gICAgY29uc3QgY29zdCA9IGNvc3RzW2tpbmRdO1xuICAgIGlmICh0aGlzLmNvaW5zIDwgY29zdCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5lbWl0KCd0b2FzdCcsIGBOZWVkICR7Y29zdH0gQ29pbnMgdG8gYnV5IHRoaXMgc2VlZCBwYWNrZXQuYCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY29pbnMgLT0gY29zdDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvaW4nKTtcbiAgICBpZiAoa2luZCA9PT0gJ0FhVHQnKSB7XG4gICAgICB0aGlzLmFkZFNlZWRUb1RyYXkoeyBzcGVjaWVzOiAncGVhJywgY29sb3I6ICdBYScsIGhlaWdodDogJ1R0JyB9LCAyKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdhYXR0Jykge1xuICAgICAgdGhpcy5hZGRTZWVkVG9UcmF5KHsgc3BlY2llczogJ3BlYScsIGNvbG9yOiAnYWEnLCBoZWlnaHQ6ICd0dCcgfSwgMik7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnUnInKSB7XG4gICAgICB0aGlzLmFkZFNlZWRUb1RyYXkoeyBzcGVjaWVzOiAnc25hcGRyYWdvbicsIGNvbG9yOiAnUnInLCBoZWlnaHQ6ICdUVCcgfSwgMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG9wZW4gPSB0aGlzLnBsb3RzLmZpbmQoKHApID0+IHAudW5sb2NrZWQgJiYgIXAucGxhbnQpO1xuICAgICAgaWYgKG9wZW4pIHtcbiAgICAgICAgY29uc3QgaGlkZGVuSGVpZ2h0ID0gTWF0aC5yYW5kb20oKSA8IDAuNyA/ICdUdCcgOiAnVFQnO1xuICAgICAgICBvcGVuLnBsYW50ID0gdGhpcy5jcmVhdGVQbGFudChcbiAgICAgICAgICB7IHNwZWNpZXM6ICdwZWEnLCBjb2xvcjogJ0FBJywgaGVpZ2h0OiBoaWRkZW5IZWlnaHQsIG15c3RlcnlIZWlnaHQ6IHRydWUgfSxcbiAgICAgICAgICAnTXlzdGVyeSBUYWxsJ1xuICAgICAgICApO1xuICAgICAgICB0aGlzLmVtaXQoJ2Jsb29tJywgeyBwbG90SW5kaWNlczogW29wZW4uaW5kZXhdLCByYXJlOiBmYWxzZSwgZ29sZGVuRmxhc2g6IGZhbHNlIH0gc2F0aXNmaWVzIEJsb29tRXZlbnQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hZGRTZWVkVG9UcmF5KHsgc3BlY2llczogJ3BlYScsIGNvbG9yOiAnQUEnLCBoZWlnaHQ6ICdUdCcsIG15c3RlcnlIZWlnaHQ6IHRydWUgfSwgMSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnQm90YW5pY2FsIHN0b2NrIGFkZGVkIHRvIHlvdXIgY29uc2VydmF0b3J5IScpO1xuICAgIHRoaXMucGVyc2lzdENoZWNrcG9pbnQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gQXV0by13YXRlcmVyIHBhc3NpdmUgaW5jb21lXG4gICAgaWYgKHRoaXMudXBncmFkZXMuYXV0b1dhdGVyZXIpIHtcbiAgICAgIHRoaXMucGFzc2l2ZVdhdGVyVGltZXIgKz0gZHRTZWNvbmRzO1xuICAgICAgaWYgKHRoaXMucGFzc2l2ZVdhdGVyVGltZXIgPj0gOCkge1xuICAgICAgICB0aGlzLnBhc3NpdmVXYXRlclRpbWVyIC09IDg7XG4gICAgICAgIHRoaXMuY29pbnMgKz0gMztcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTZWFzb25hbCBGZXN0aXZhbCByaXZhbCB0aW1lclxuICAgIGlmICh0aGlzLmZlc3RpdmFsLmFjdGl2ZSkge1xuICAgICAgdGhpcy5mZXN0aXZhbC50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5mZXN0aXZhbC50aW1lUmVtYWluaW5nIC0gZHRTZWNvbmRzKTtcbiAgICAgIHRoaXMuZmVzdGl2YWwucml2YWxQcm9ncmVzcyA9IE1hdGgubWluKFxuICAgICAgICAxMDAsXG4gICAgICAgICgodGhpcy5mZXN0aXZhbC5kdXJhdGlvbiAtIHRoaXMuZmVzdGl2YWwudGltZVJlbWFpbmluZykgLyB0aGlzLmZlc3RpdmFsLmR1cmF0aW9uKSAqIDEwMFxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLmZlc3RpdmFsLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmZlc3RpdmFsLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHRoaXMuZW1pdCgndG9hc3QnLCAnU2Nob2xhciBDZWRyaWMgZmluaXNoZWQgdGhlIGZlc3RpdmFsIHNwZWNpbWVuIGZpcnN0ISBUcnkgYWdhaW4gYW55dGltZS4nKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJyk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0cmwgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuYmFkZ2VzICogMTAwICsgdGhpcy5jb2lucyxcbiAgICAgICAgY29pbnM6IHRoaXMuY29pbnMsXG4gICAgICAgIGJhZGdlczogdGhpcy5iYWRnZXMsXG4gICAgICAgIGdlbmVyYXRpb246IHRoaXMuZ2VuZXJhdGlvbixcbiAgICAgICAgYWN0aXZlT3JkZXJJZDogdGhpcy5nZXRBY3RpdmVPcmRlcigpLmlkLFxuICAgICAgICBzZWxlY3RlZFBsb3RzOiBbLi4udGhpcy5zZWxlY3RlZFBsb3RzXSxcbiAgICAgICAgcHVubmV0dE9wZW46IEJvb2xlYW4odGhpcy5hY3RpdmVQdW5uZXR0KSxcbiAgICAgICAgZmVzdGl2YWxBY3RpdmU6IHRoaXMuZmVzdGl2YWwuYWN0aXZlLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgY3RybC5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBjdHJsLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBjdHJsLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgY3RybC5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLmJhZGdlcyAqIDEwMCArIHRoaXMuY29pbnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY29pbnMgPSB0aGlzLmNvaW5zO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmJhZGdlcyA9IHRoaXMuYmFkZ2VzO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmdlbmVyYXRpb24gPSB0aGlzLmdlbmVyYXRpb247XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYWN0aXZlT3JkZXJJZCA9IHRoaXMuZ2V0QWN0aXZlT3JkZXIoKS5pZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zZWxlY3RlZFBsb3RzID0gWy4uLnRoaXMuc2VsZWN0ZWRQbG90c107XG4gICAgd2luZG93LmdhbWUuc3RhdGUucHVubmV0dE9wZW4gPSBCb29sZWFuKHRoaXMuYWN0aXZlUHVubmV0dCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZmVzdGl2YWxBY3RpdmUgPSB0aGlzLmZlc3RpdmFsLmFjdGl2ZTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBnZXREaXNwbGF5R2Vub3R5cGUsIGdldFNwcml0ZUtleSB9IGZyb20gJy4uL2dlbmV0aWNzJztcbmltcG9ydCB0eXBlIHsgQmxvb21FdmVudCwgR2FtZUNvbnRyb2xsZXIgfSBmcm9tICcuLi9nYW1lQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBQbG90VmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBzZWxlY3Rpb25SaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgZ2xvd0hhbG86IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwb3RTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWxCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbXlzdGVyeUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGJhc2VZOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmVlbmhvdXNlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNvbnRyb2xsZXIhOiBHYW1lQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YWJsZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsb3RWaXN1YWxzOiBQbG90VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBib3RhbmlzdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY2hvbGFyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjaG9sYXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGR1c3RNb3RlczogQXJyYXk8eyBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBnb2xkZW5GbGFzaFJlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgYm90YW5pc3RUYXJnZXRYID0gMDtcbiAgcHJpdmF0ZSBib3RhbmlzdFRhcmdldFkgPSAwO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRPblN0YXRlID0gKCkgPT4gdGhpcy5zeW5jRnJvbVN0YXRlKCk7XG4gIHByaXZhdGUgYm91bmRPbkJsb29tID0gKGV2OiBCbG9vbUV2ZW50KSA9PiB0aGlzLnBsYXlCbG9vbVZmeChldik7XG4gIHByaXZhdGUgYm91bmRPbkJvdGFuaXN0TW92ZSA9IChwbG90SWR4OiBudW1iZXIpID0+IHRoaXMubW92ZUJvdGFuaXN0VG9QbG90KHBsb3RJZHgpO1xuICBwcml2YXRlIGJvdW5kT25SZXNpemUgPSAoKSA9PiB0aGlzLmxheW91dFNjZW5lKCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHcmVlbmhvdXNlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldENvbnRyb2xsZXIoY3RybDogR2FtZUNvbnRyb2xsZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSBjdHJsO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbnNlcnZhdG9yeV9mbG9vcicsICdhc3NldHMvYmFja2dyb3VuZHMvY29uc2VydmF0b3J5X2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG90X2VtcHR5JywgJ2Fzc2V0cy9zcHJpdGVzL3BvdF9lbXB0eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BlYV9wdXJwbGUnLCAnYXNzZXRzL3Nwcml0ZXMvcGVhX3B1cnBsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BlYV93aGl0ZScsICdhc3NldHMvc3ByaXRlcy9wZWFfd2hpdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwZWFfZHdhcmZfcHVycGxlJywgJ2Fzc2V0cy9zcHJpdGVzL3BlYV9kd2FyZl9wdXJwbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwZWFfZHdhcmZfd2hpdGUnLCAnYXNzZXRzL3Nwcml0ZXMvcGVhX2R3YXJmX3doaXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc25hcGRyYWdvbl9zdHJpcGVkJywgJ2Fzc2V0cy9zcHJpdGVzL3NuYXBkcmFnb25fc3RyaXBlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NuYXBkcmFnb25fY3JpbXNvbicsICdhc3NldHMvc3ByaXRlcy9zbmFwZHJhZ29uX2NyaW1zb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbmFwZHJhZ29uX2l2b3J5JywgJ2Fzc2V0cy9zcHJpdGVzL3NuYXBkcmFnb25faXZvcnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3RhbmlzdCcsICdhc3NldHMvc3ByaXRlcy9ib3RhbmlzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NjaG9sYXJfbnBjJywgJ2Fzc2V0cy9zcHJpdGVzL3NjaG9sYXJfbnBjLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGxvdFZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG5cbiAgICAvLyBTb2Z0IGdvbGRlbiBnbG93IHRleHR1cmUgZm9yIHBhcnRpY2xlcyAoY2hlY2sgZXhpc3RlbmNlIGFjcm9zcyByZXN0YXJ0cylcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya2xlX2RvdCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlOTk5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgxMiwgMTIsIDEwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKDEyLCAxMiwgNSk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnc3BhcmtsZV9kb3QnLCAyNCwgMjQpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gMS4gU3VubGl0IENvbnNlcnZhdG9yeSBGbG9vciBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb25zZXJ2YXRvcnlfZmxvb3InKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gV29vZGVuIFBvdHRpbmcgVGFibGVzIEdyYXBoaWNzIExheWVyXG4gICAgdGhpcy50YWJsZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDMuIENyZWF0ZSAxNiBQbG90IENvbnRhaW5lcnMgKHVubG9ja2VkIG9uZXMgdmlzaWJsZSwgbG9ja2VkIG9uZXMgc3VidGx5IGRpbW1lZClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCArIGkpO1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxMiwgNzQsIDI2LCAweDJkMWMwZSwgMC4zMik7XG4gICAgICBjb25zdCBnbG93SGFsbyA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgNCwgODgsIDQyLCAweGY3ZDU2YiwgMCk7XG4gICAgICBjb25zdCBzZWxlY3Rpb25SaW5nID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxMCwgODQsIDM0LCAweDAwMDAwMCwgMCk7XG4gICAgICBzZWxlY3Rpb25SaW5nLnNldFN0cm9rZVN0eWxlKDMuNSwgMHhmNWNiNWMsIDEpO1xuICAgICAgc2VsZWN0aW9uUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgcG90U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMTQsICdwb3RfZW1wdHknKS5zZXRPcmlnaW4oMC41LCAwLjg4KTtcblxuICAgICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAzMiwgODQsIDIwLCAweDNiMjQxNCwgMC44Nikuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGQ0YTQ0YSwgMC45KTtcbiAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDMyLCAnRW1wdHknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZkZjZlNicsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBteXN0ZXJ5QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgyMiwgLTQ2LCAnVD8nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY2ZDYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNhODQ3MjUnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIC0xMCwgOTYsIDEwOCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY29udHJvbGxlcj8uaGFuZGxlUGxvdENsaWNrKGkpO1xuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY29udHJvbGxlcj8uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuY29udHJvbGxlci5hY3RpdmVQdW5uZXR0KSB7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHBvdFNwcml0ZSxcbiAgICAgICAgICAgIHk6IDksXG4gICAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBwb3RTcHJpdGUsXG4gICAgICAgICAgeTogMTQsXG4gICAgICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbc2hhZG93LCBnbG93SGFsbywgc2VsZWN0aW9uUmluZywgcG90U3ByaXRlLCBsYWJlbEJnLCBsYWJlbFRleHQsIG15c3RlcnlCYWRnZSwgaGl0Wm9uZV0pO1xuXG4gICAgICB0aGlzLnBsb3RWaXN1YWxzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzaGFkb3csXG4gICAgICAgIHNlbGVjdGlvblJpbmcsXG4gICAgICAgIGdsb3dIYWxvLFxuICAgICAgICBwb3RTcHJpdGUsXG4gICAgICAgIGxhYmVsQmcsXG4gICAgICAgIGxhYmVsVGV4dCxcbiAgICAgICAgbXlzdGVyeUJhZGdlLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDQuIENoZWVyZnVsIEFiYmV5IEJvdGFuaXN0ICYgVmlzaXRpbmcgU2Nob2xhciBOUENcbiAgICB0aGlzLmJvdGFuaXN0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JvdGFuaXN0Jykuc2V0T3JpZ2luKDAuNSwgMC44NSkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMuc2Nob2xhciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzY2hvbGFyX25wYycpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldERlcHRoKDQwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNjaG9sYXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU2Nob2xhciBDZWRyaWMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRmM2UyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzUyMjkzOCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNDEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA1LiBGbG9hdGluZyBTdW5saXQgRHVzdCBNb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgY29uc3QgbW90ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLndpZHRoIHx8IDEyODApLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwKSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS44LCAzLjYpLFxuICAgICAgICAgIDB4ZmZmM2M0LFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjI1LCAwLjYpXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDQ1KTtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICBvYmo6IG1vdGUsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNiwgMTYpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC02LCA2KSxcbiAgICAgICAgcGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBHb2xkZW4gU2NyZWVuIEZsYXNoIE92ZXJsYXlcbiAgICB0aGlzLmdvbGRlbkZsYXNoUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweGZmZTQ4NCwgMClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCg2MCk7XG5cbiAgICAvLyBCaW5kIGV2ZW50cyAmIGNsZWFuIHVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICBpZiAodGhpcy5jb250cm9sbGVyKSB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIub24oJ3N0YXRlJywgdGhpcy5ib3VuZE9uU3RhdGUpO1xuICAgICAgdGhpcy5jb250cm9sbGVyLm9uKCdibG9vbScsIHRoaXMuYm91bmRPbkJsb29tKTtcbiAgICAgIHRoaXMuY29udHJvbGxlci5vbignYm90YW5pc3RfbW92ZScsIHRoaXMuYm91bmRPbkJvdGFuaXN0TW92ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZE9uUmVzaXplKTtcbiAgICAgIGlmICh0aGlzLmNvbnRyb2xsZXIpIHtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLm9mZignc3RhdGUnLCB0aGlzLmJvdW5kT25TdGF0ZSk7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5vZmYoJ2Jsb29tJywgdGhpcy5ib3VuZE9uQmxvb20pO1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIub2ZmKCdib3RhbmlzdF9tb3ZlJywgdGhpcy5ib3VuZE9uQm90YW5pc3RNb3ZlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnN5bmNGcm9tU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgdGhpcy5zY2FsZS53aWR0aCk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KDMyMCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBzZWFtbGVzc2x5XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIDIwNDg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIDEwMjQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgdGhpcy5nb2xkZW5GbGFzaFJlY3Quc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIENvbXB1dGUgcmVzcG9uc2l2ZSBjb25zZXJ2YXRvcnkgcG90dGluZyBncmlkIGluc2lkZSBzYWZlIEhVRCBhcmVhXG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgNzIwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc05hcnJvdyA/IDEzMiA6IDk2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc05hcnJvdyA/IDEyOCA6IDk0O1xuICAgIGNvbnN0IGF2YWlsVyA9IHcgLSAoaXNOYXJyb3cgPyAzNiA6IDIxMCk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3QgdW5sb2NrZWRDb3VudCA9IHRoaXMuY29udHJvbGxlciA/IHRoaXMuY29udHJvbGxlci5nZXRVbmxvY2tlZFBsb3RDb3VudCgpIDogODtcbiAgICBjb25zdCBjb2xzID0gdW5sb2NrZWRDb3VudCA8PSA4ID8gNCA6IHVubG9ja2VkQ291bnQgPD0gMTIgPyA0IDogNDtcbiAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKHVubG9ja2VkQ291bnQgLyBjb2xzKTtcblxuICAgIGNvbnN0IGNlbGxXID0gTWF0aC5taW4oMTUwLCBhdmFpbFcgLyBjb2xzKTtcbiAgICBjb25zdCBjZWxsSCA9IE1hdGgubWluKDEzOCwgYXZhaWxIIC8gTWF0aC5tYXgoMiwgcm93cykpO1xuICAgIGNvbnN0IGdyaWRXID0gY29scyAqIGNlbGxXO1xuICAgIGNvbnN0IGdyaWRIID0gcm93cyAqIGNlbGxIO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHcgKiAwLjUgLSBncmlkVyAqIDAuNSArIGNlbGxXICogMC41O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjUgLSBncmlkSCAqIDAuNSArIGNlbGxIICogMC41ICsgODtcblxuICAgIC8vIERyYXcgd2FybSB3b29kZW4gcG90dGluZyBiZW5jaGVzIGJlbmVhdGggdGhlIHJvd3NcbiAgICB0aGlzLnRhYmxlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCBiZW5jaFBhZFggPSAyNDtcbiAgICBjb25zdCBiZW5jaFBhZFkgPSAxODtcbiAgICBjb25zdCBieCA9IHcgKiAwLjUgLSBncmlkVyAqIDAuNSAtIGJlbmNoUGFkWDtcbiAgICBjb25zdCBieSA9IHN0YXJ0WSAtIGNlbGxIICogMC41IC0gYmVuY2hQYWRZO1xuICAgIGNvbnN0IGJ3ID0gZ3JpZFcgKyBiZW5jaFBhZFggKiAyO1xuICAgIGNvbnN0IGJoID0gZ3JpZEggKyBiZW5jaFBhZFkgKiAyO1xuXG4gICAgLy8gU29mdCBiZW5jaCBkcm9wIHNoYWRvd1xuICAgIHRoaXMudGFibGVHcmFwaGljcy5maWxsU3R5bGUoMHgyODE4MGEsIDAuMyk7XG4gICAgdGhpcy50YWJsZUdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChieCArIDYsIGJ5ICsgMTAsIGJ3LCBiaCwgMTgpO1xuXG4gICAgLy8gUmljaCBjZWRhciBncmVlbmhvdXNlIGJlbmNoIHN1cmZhY2VcbiAgICB0aGlzLnRhYmxlR3JhcGhpY3MuZmlsbFN0eWxlKDB4N2Q1MzMzLCAwLjkyKTtcbiAgICB0aGlzLnRhYmxlR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxNik7XG4gICAgdGhpcy50YWJsZUdyYXBoaWNzLmxpbmVTdHlsZSg0LCAweDRiMmYxYywgMSk7XG4gICAgdGhpcy50YWJsZUdyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxNik7XG5cbiAgICAvLyBJbm5lciBicmFzcyB0cmltXG4gICAgdGhpcy50YWJsZUdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4ZDRhNDRhLCAwLjU1KTtcbiAgICB0aGlzLnRhYmxlR3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoYnggKyA3LCBieSArIDcsIGJ3IC0gMTQsIGJoIC0gMTQsIDEyKTtcblxuICAgIC8vIFN1YnRsZSB3b29kZW4gcGxhbmsgbGluZXNcbiAgICB0aGlzLnRhYmxlR3JhcGhpY3MubGluZVN0eWxlKDEsIDB4NWMzYjIyLCAwLjQ1KTtcbiAgICBmb3IgKGxldCByID0gMTsgciA8IHJvd3M7IHIrKykge1xuICAgICAgY29uc3QgcHkgPSBieSArIGJlbmNoUGFkWSArIHIgKiBjZWxsSDtcbiAgICAgIHRoaXMudGFibGVHcmFwaGljcy5saW5lQmV0d2VlbihieCArIDEyLCBweSwgYnggKyBidyAtIDEyLCBweSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gcGxvdCB2aXN1YWxzXG4gICAgY29uc3QgcG90U2NhbGVCYXNlID0gTWF0aC5taW4oY2VsbFcsIGNlbGxIKSAvIDEzODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGxvdFZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wbG90VmlzdWFsc1tpXTtcbiAgICAgIGlmIChpIDwgdW5sb2NrZWRDb3VudCkge1xuICAgICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgY29sICogY2VsbFc7XG4gICAgICAgIGNvbnN0IHB5ID0gc3RhcnRZICsgcm93ICogY2VsbEg7XG4gICAgICAgIHB2LmNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHB4LCBweSkuc2V0U2NhbGUoTWF0aC5tYXgoMC43MiwgTWF0aC5taW4oMS4xLCBwb3RTY2FsZUJhc2UpKSk7XG4gICAgICAgIHB2LmJhc2VZID0gcHk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwdi5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gQm90YW5pc3Qgb24gbGVmdCBzaWRlIG9mIGJlbmNoICYgU2Nob2xhciBvbiByaWdodCBzaWRlXG4gICAgY29uc3QgY2hhclNjYWxlID0gTWF0aC5tYXgoMC4zNiwgTWF0aC5taW4oMC42MiwgaCAvIDExNTApKTtcbiAgICBjb25zdCBib3RYID0gaXNOYXJyb3cgPyBNYXRoLm1heCg1NCwgYnggLSAxMCkgOiBNYXRoLm1heCg3MiwgYnggLSA2NCk7XG4gICAgY29uc3QgYm90WSA9IHN0YXJ0WSArIGdyaWRIICogMC40NTtcbiAgICB0aGlzLmJvdGFuaXN0LnNldFNjYWxlKGNoYXJTY2FsZSk7XG4gICAgaWYgKHRoaXMuYm90YW5pc3RUYXJnZXRYID09PSAwICYmIHRoaXMuYm90YW5pc3RUYXJnZXRZID09PSAwKSB7XG4gICAgICB0aGlzLmJvdGFuaXN0LnNldFBvc2l0aW9uKGJvdFgsIGJvdFkpO1xuICAgIH1cbiAgICB0aGlzLmJvdGFuaXN0VGFyZ2V0WCA9IGJvdFg7XG4gICAgdGhpcy5ib3RhbmlzdFRhcmdldFkgPSBib3RZO1xuXG4gICAgY29uc3Qgc2NoWCA9IE1hdGgubWluKHcgLSA2OCwgYnggKyBidyArIDY2KTtcbiAgICBjb25zdCBzY2hZID0gc3RhcnRZICsgZ3JpZEggKiAwLjQyO1xuICAgIHRoaXMuc2Nob2xhci5zZXRQb3NpdGlvbihzY2hYLCBzY2hZKS5zZXRTY2FsZShjaGFyU2NhbGUgKiAwLjk2KTtcbiAgICB0aGlzLnNjaG9sYXJMYWJlbC5zZXRQb3NpdGlvbihzY2hYLCBzY2hZICsgMTgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlQm90YW5pc3RUb1Bsb3QocGxvdElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHYgPSB0aGlzLnBsb3RWaXN1YWxzW3Bsb3RJZHhdO1xuICAgIGlmICghcHYgfHwgIXB2LmNvbnRhaW5lci52aXNpYmxlKSByZXR1cm47XG4gICAgLy8gR2VudGx5IGxlYW4gLyBob3AgYm90YW5pc3QgdG93YXJkIHRoZSBiZW5jaFxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJvdGFuaXN0LFxuICAgICAgeTogdGhpcy5ib3RhbmlzdFRhcmdldFkgLSAxMixcbiAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNGcm9tU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNvbnRyb2xsZXIgfHwgdGhpcy5wbG90VmlzdWFscy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5wbG90VmlzdWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuY29udHJvbGxlci5wbG90c1tpXTtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wbG90VmlzdWFsc1tpXTtcbiAgICAgIGlmICghc2xvdCB8fCAhc2xvdC51bmxvY2tlZCkge1xuICAgICAgICBwdi5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcHYuY29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIGNvbnN0IHNlbElkeCA9IHRoaXMuY29udHJvbGxlci5zZWxlY3RlZFBsb3RzLmluZGV4T2YoaSk7XG4gICAgICBpZiAoc2VsSWR4ID09PSAwKSB7XG4gICAgICAgIHB2LnNlbGVjdGlvblJpbmcuc2V0VmlzaWJsZSh0cnVlKS5zZXRTdHJva2VTdHlsZSg0LCAweGY1Y2I1YywgMSk7XG4gICAgICB9IGVsc2UgaWYgKHNlbElkeCA9PT0gMSkge1xuICAgICAgICBwdi5zZWxlY3Rpb25SaW5nLnNldFZpc2libGUodHJ1ZSkuc2V0U3Ryb2tlU3R5bGUoNCwgMHg2N2MyN2MsIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHYuc2VsZWN0aW9uUmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFzbG90LnBsYW50KSB7XG4gICAgICAgIHB2LnBvdFNwcml0ZS5zZXRUZXh0dXJlKCdwb3RfZW1wdHknKS5zZXRTY2FsZSgwLjI3KTtcbiAgICAgICAgcHYubGFiZWxUZXh0LnNldFRleHQoJ0VtcHR5IFBvdCcpO1xuICAgICAgICBwdi5sYWJlbEJnLnNldEZpbGxTdHlsZSgweDNiMjQxNCwgMC43Mik7XG4gICAgICAgIHB2Lm15c3RlcnlCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgcHYuZ2xvd0hhbG8uc2V0RmlsbFN0eWxlKDB4ZjdkNTZiLCAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IGdldFNwcml0ZUtleShzbG90LnBsYW50Lmdlbm90eXBlKTtcbiAgICAgICAgY29uc3Qgc3ByaXRlU2NhbGUgPSBrZXkgPT09ICdwZWFfd2hpdGUnID8gMC40NiA6IDAuNDQ7XG4gICAgICAgIHB2LnBvdFNwcml0ZS5zZXRUZXh0dXJlKGtleSkuc2V0U2NhbGUoc3ByaXRlU2NhbGUpO1xuXG4gICAgICAgIGNvbnN0IGdUZXh0ID0gZ2V0RGlzcGxheUdlbm90eXBlKHNsb3QucGxhbnQuZ2Vub3R5cGUpO1xuICAgICAgICBwdi5sYWJlbFRleHQuc2V0VGV4dChnVGV4dCk7XG4gICAgICAgIHB2LmxhYmVsQmcuc2V0RmlsbFN0eWxlKHNsb3QucGxhbnQuZ2Vub3R5cGUucmFyZU11dGF0aW9uID8gMHg2YjQ3MTQgOiAweDNiMjQxNCwgMC45KTtcbiAgICAgICAgcHYubXlzdGVyeUJhZGdlLnNldFZpc2libGUoQm9vbGVhbihzbG90LnBsYW50Lmdlbm90eXBlLm15c3RlcnlIZWlnaHQpKTtcbiAgICAgICAgcHYuZ2xvd0hhbG8uc2V0RmlsbFN0eWxlKDB4ZjdkNTZiLCBzbG90LnBsYW50Lmdlbm90eXBlLnJhcmVNdXRhdGlvbiA/IDAuMjggOiAwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaG93IHZpc2l0aW5nIFNjaG9sYXIgQ2VkcmljIGR1cmluZyBhY3RpdmUgU2Vhc29uYWwgRmVzdGl2YWwgcmFjZXNcbiAgICBjb25zdCBzaG93U2Nob2xhciA9IHRoaXMuY29udHJvbGxlci5mZXN0aXZhbC5hY3RpdmU7XG4gICAgdGhpcy5zY2hvbGFyLnNldFZpc2libGUoc2hvd1NjaG9sYXIpO1xuICAgIHRoaXMuc2Nob2xhckxhYmVsLnNldFZpc2libGUoc2hvd1NjaG9sYXIpO1xuXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5ib3RhbmlzdC54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJvdGFuaXN0LnkpLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYXlCbG9vbVZmeChldjogQmxvb21FdmVudCk6IHZvaWQge1xuICAgIC8vIEdvbGRlbiBzY3JlZW4gZmxhc2ggb24gcmFyZSBtdXRhdGlvbnMgLyBvcmRlciBjb21wbGV0aW9uXG4gICAgaWYgKGV2LmdvbGRlbkZsYXNoKSB7XG4gICAgICB0aGlzLmdvbGRlbkZsYXNoUmVjdC5zZXRBbHBoYSgwLjM2KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuZ29sZGVuRmxhc2hSZWN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDUyMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBpZHggb2YgZXYucGxvdEluZGljZXMpIHtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wbG90VmlzdWFsc1tpZHhdO1xuICAgICAgaWYgKCFwdiB8fCAhcHYuY29udGFpbmVyLnZpc2libGUpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBTb2Z0IHBhcnRpY2xlIGdsb3cgYXJvdW5kIGFsdGVyZWQgcG90c1xuICAgICAgcHYuZ2xvd0hhbG8uc2V0RmlsbFN0eWxlKGV2LnJhcmUgPyAweGZmZTQ3OCA6IDB4OWJlMjhkLCAwLjY1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHB2Lmdsb3dIYWxvLFxuICAgICAgICBhbHBoYTogMC4xOCxcbiAgICAgICAgZHVyYXRpb246IDkwMCxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgLy8gUG9wIGJvdW5jZSBvbiBuZXdseSBibG9vbWVkIHBvdFxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcHYucG90U3ByaXRlLFxuICAgICAgICBzY2FsZVk6IHB2LnBvdFNwcml0ZS5zY2FsZVkgKiAxLjE4LFxuICAgICAgICBzY2FsZVg6IHB2LnBvdFNwcml0ZS5zY2FsZVggKiAwLjkyLFxuICAgICAgICBkdXJhdGlvbjogMTUwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTaGltbWVyaW5nIHBldGFsL3BvbGxlbiBidXJzdCBwYXJ0aWNsZXNcbiAgICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMocHYuY29udGFpbmVyLngsIHB2LmNvbnRhaW5lci55IC0gMTYsICdzcGFya2xlX2RvdCcsIHtcbiAgICAgICAgc3BlZWQ6IHsgbWluOiAzNSwgbWF4OiAxMjAgfSxcbiAgICAgICAgYW5nbGU6IHsgbWluOiAyMDAsIG1heDogMzQwIH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiBldi5yYXJlID8gMC43NSA6IDAuNSwgZW5kOiAwIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjk1LCBlbmQ6IDAgfSxcbiAgICAgICAgdGludDogZXYucmFyZSA/IFsweGZmZTQ3OCwgMHhmZmI4NGQsIDB4ZmZmZmZmXSA6IFsweGZmZjBhNiwgMHg5ZmUwOTUsIDB4ZDhhOGY1XSxcbiAgICAgICAgbGlmZXNwYW46IDc1MCxcbiAgICAgICAgcXVhbnRpdHk6IGV2LnJhcmUgPyAxNiA6IDksXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgZW1pdHRlci5zZXREZXB0aCg1MCk7XG4gICAgICBlbWl0dGVyLmV4cGxvZGUoZXYucmFyZSA/IDE2IDogOSk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTAwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gICAgfVxuXG4gICAgaWYgKGV2LnBvcHVwVGV4dCAmJiBldi5wbG90SW5kaWNlcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBmaXJzdFB2ID0gdGhpcy5wbG90VmlzdWFsc1tldi5wbG90SW5kaWNlc1swXV07XG4gICAgICBpZiAoZmlyc3RQdikge1xuICAgICAgICBjb25zdCBwb3AgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGZpcnN0UHYuY29udGFpbmVyLngsIGZpcnN0UHYuY29udGFpbmVyLnkgLSA1NCwgZXYucG9wdXBUZXh0LCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZjlkZicsXG4gICAgICAgICAgICBzdHJva2U6ICcjNGIyZDE1JyxcbiAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgICAgLnNldERlcHRoKDU1KTtcblxuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHBvcCxcbiAgICAgICAgICB5OiBwb3AueSAtIDQyLFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjUwLFxuICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwb3AuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIHRoaXMuY29udHJvbGxlcj8uc3RlcChkdCk7XG5cbiAgICAvLyBHZW50bGUgYnJlZXplIHN3YXkgb24gZmxvd2VyaW5nIHBvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGxvdFZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wbG90VmlzdWFsc1tpXTtcbiAgICAgIGlmICghcHYuY29udGFpbmVyLnZpc2libGUpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuY29udHJvbGxlcj8ucGxvdHNbaV07XG4gICAgICBpZiAoc2xvdD8ucGxhbnQpIHtcbiAgICAgICAgcHYucG90U3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4xICsgaSAqIDAuOSkgKiAwLjAyODtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHB2LnBvdFNwcml0ZS5yb3RhdGlvbiA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGlkbGUgYnJlYXRoaW5nIG9uIEJvdGFuaXN0IGFuZCBTY2hvbGFyXG4gICAgaWYgKHRoaXMuYm90YW5pc3QpIHtcbiAgICAgIHRoaXMuYm90YW5pc3Qucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjcpICogMC4wMTU7XG4gICAgfVxuICAgIGlmICh0aGlzLnNjaG9sYXI/LnZpc2libGUpIHtcbiAgICAgIHRoaXMuc2Nob2xhci5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMyArIDEuMikgKiAwLjAyO1xuICAgIH1cblxuICAgIC8vIFN1bmxpdCBkdXN0IG1vdGVzIGRyaWZ0aW5nIGFjcm9zcyB0aGUgY29uc2VydmF0b3J5XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgNzIwO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5vYmoueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLm9iai55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40ICsgbS5waGFzZSkgKiA4KSAqIGR0O1xuICAgICAgaWYgKG0ub2JqLnggPiB3ICsgMTApIG0ub2JqLnggPSAtMTA7XG4gICAgICBpZiAobS5vYmoueSA8IC0xMCkgbS5vYmoueSA9IGggKyAxMDtcbiAgICAgIGlmIChtLm9iai55ID4gaCArIDEwKSBtLm9iai55ID0gLTEwO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IGdldERpc3BsYXlHZW5vdHlwZSwgZ2V0U2VlZERvdENvbG9yLCBnZXRTcHJpdGVLZXkgfSBmcm9tICcuLi9nZW5ldGljcyc7XG5pbXBvcnQgeyBkb2VzQ3Jvc3NGdWxmaWxsT3JkZXIgfSBmcm9tICcuLi9vcmRlcnMnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi4vZ2FtZUNvbnRyb2xsZXInO1xuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcblxuICBwcml2YXRlIGh1ZENvaW5zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb2lucycpITtcbiAgcHJpdmF0ZSBodWRCYWRnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhZGdlcycpITtcbiAgcHJpdmF0ZSBodWRHZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdlbicpITtcblxuICBwcml2YXRlIG9yZGVyVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVyLXRhZycpITtcbiAgcHJpdmF0ZSBvcmRlclJld2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1yZXdhcmQnKSE7XG4gIHByaXZhdGUgb3JkZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci10aXRsZScpITtcbiAgcHJpdmF0ZSBvcmRlckdvYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JkZXItZ29hbCcpITtcbiAgcHJpdmF0ZSBvcmRlclJhdGlvQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1yYXRpby1jaGlwJykhO1xuXG4gIHByaXZhdGUgZmVzdGl2YWxCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVzdGl2YWwtYmFyJykhO1xuICBwcml2YXRlIGZlc3RpdmFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVzdGl2YWwtdGl0bGUnKSE7XG4gIHByaXZhdGUgZmVzdGl2YWxUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZXN0aXZhbC10aW1lcicpITtcbiAgcHJpdmF0ZSBmZXN0aXZhbEdvYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVzdGl2YWwtZ29hbCcpITtcbiAgcHJpdmF0ZSBmZXN0aXZhbFJpdmFsUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Zlc3RpdmFsLXJpdmFsLXBjdCcpITtcbiAgcHJpdmF0ZSBmZXN0aXZhbEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVzdGl2YWwtcHJvZ3Jlc3MtZmlsbCcpITtcblxuICBwcml2YXRlIHRvYXN0QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBzZWVkU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VlZC1zdHJpcCcpITtcbiAgcHJpdmF0ZSBzZWxlY3Rpb25IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbGVjdGlvbi1oaW50JykhO1xuXG4gIHByaXZhdGUgdG9vbFBvbGxpbmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXBvbGxpbmF0ZScpITtcbiAgcHJpdmF0ZSB0b29sUGxhbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbC1wbGFudCcpITtcbiAgcHJpdmF0ZSB0b29sU2VsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b29sLXNlbGwnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICAvLyBQdW5uZXR0IE1vZGFsXG4gIHByaXZhdGUgcHVubmV0dE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtbW9kYWwnKSE7XG4gIHByaXZhdGUgcHVubmV0dFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcHVubmV0dFBhcmVudHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHVubmV0dC1wYXJlbnRzJykhO1xuICBwcml2YXRlIHB1bm5ldHRHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtZ3JpZCcpITtcbiAgcHJpdmF0ZSBwdW5uZXR0UmF0aW9UZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtcmF0aW8tdGV4dCcpITtcbiAgcHJpdmF0ZSBwdW5uZXR0T3JkZXJNYXRjaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwdW5uZXR0LW9yZGVyLW1hdGNoJykhO1xuICBwcml2YXRlIHB1bm5ldHRUZXN0Q3Jvc3NOb3RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3B1bm5ldHQtdGVzdGNyb3NzLW5vdGUnKSE7XG4gIHByaXZhdGUgYnRuUHVubmV0dE1vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB1bm5ldHQtbW9kZScpITtcbiAgcHJpdmF0ZSBidG5Db25maXJtQ3Jvc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbmZpcm0tY3Jvc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBMZWRnZXIgJiBTaG9wIE1vZGFsc1xuICBwcml2YXRlIGxlZGdlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlZGdlci1tb2RhbCcpITtcbiAgcHJpdmF0ZSBsZWRnZXJEaXNjb3ZlcmVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xlZGdlci1kaXNjb3ZlcmVkJykhO1xuICBwcml2YXRlIGxlZGdlckhpc3RvcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGVkZ2VyLWhpc3RvcnknKSE7XG5cbiAgcHJpdmF0ZSBzaG9wTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBzaG9wVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC11cGdyYWRlcycpITtcbiAgcHJpdmF0ZSBzaG9wU2VlZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1zZWVkcycpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXIsIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcikge1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuY29udHJvbGxlci5vbignc3RhdGUnLCAoKSA9PiB0aGlzLnJlbmRlcigpKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIub24oJ3RvYXN0JywgKG1zZzogc3RyaW5nKSA9PiB0aGlzLnNob3dUb2FzdChtc2cpKTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyB0aGUgdGl0bGUgb3ZlcmxheSBiYWNrZ3JvdW5kIGNhcmQgdG8gc3RhcnQgc2VhbWxlc3NseSBvbiBtb2JpbGVcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMudG9vbFBvbGxpbmF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci5zZXRUb29sTW9kZSgncG9sbGluYXRlJykpO1xuICAgIHRoaXMudG9vbFBsYW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLnNldFRvb2xNb2RlKCdwbGFudCcpKTtcbiAgICB0aGlzLnRvb2xTZWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLnNldFRvb2xNb2RlKCdzZWxsJykpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ29yZGVyLWJhbm5lcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG9yZGVyID0gdGhpcy5jb250cm9sbGVyLmdldEFjdGl2ZU9yZGVyKCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgSGludDogJHtvcmRlci5oaW50fWApO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mZXN0aXZhbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEZlc3RpdmFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWxlZGdlcicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NlbGxfY2xpY2snKTtcbiAgICAgIHRoaXMucmVuZGVyTGVkZ2VyKCk7XG4gICAgICB0aGlzLmxlZGdlck1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1sZWRnZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NlbGxfY2xpY2snKTtcbiAgICAgIHRoaXMubGVkZ2VyTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjZWxsX2NsaWNrJyk7XG4gICAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1zaG9wJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjZWxsX2NsaWNrJyk7XG4gICAgICB0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG5cbiAgICAvLyBQdW5uZXR0IG1vZGFsIGFjdGlvbnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXB1bm5ldHQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuY2xvc2VQdW5uZXR0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5QdW5uZXR0TW9kZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zd2l0Y2hQdW5uZXR0TW9kZSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYXV0b2ZpbGwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuYXV0b0ZpbGxQdW5uZXR0KCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Db25maXJtQ3Jvc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuY29uZmlybVB1bm5ldHRDcm9zcygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLmNvbnRyb2xsZXIuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNQbGF5aW5nKTtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcblxuICAgIGlmICghaXNQbGF5aW5nKSByZXR1cm47XG5cbiAgICB0aGlzLmh1ZENvaW5zLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuY29udHJvbGxlci5jb2lucyk7XG4gICAgdGhpcy5odWRCYWRnZXMudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5jb250cm9sbGVyLmJhZGdlcyk7XG4gICAgdGhpcy5odWRHZW4udGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5jb250cm9sbGVyLmdlbmVyYXRpb24pO1xuXG4gICAgLy8gQWN0aXZlIFJveWFsIE9yZGVyXG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0QWN0aXZlT3JkZXIoKTtcbiAgICB0aGlzLm9yZGVyVGFnLnRleHRDb250ZW50ID0gYFJveWFsIE9yZGVyICMke29yZGVyLm51bWJlcn1gO1xuICAgIHRoaXMub3JkZXJSZXdhcmQudGV4dENvbnRlbnQgPSBgKyR7b3JkZXIucmV3YXJkQ29pbnN9IENvaW5zIFx1MjAyMiAke29yZGVyLnJld2FyZEJhZGdlc30gQmFkZ2VgO1xuICAgIHRoaXMub3JkZXJUaXRsZS50ZXh0Q29udGVudCA9IG9yZGVyLnRpdGxlO1xuICAgIHRoaXMub3JkZXJHb2FsLnRleHRDb250ZW50ID0gb3JkZXIuZGVzY3JpcHRpb247XG4gICAgdGhpcy5vcmRlclJhdGlvQ2hpcC50ZXh0Q29udGVudCA9IG9yZGVyLnRhcmdldFJhdGlvTGFiZWw7XG5cbiAgICAvLyBGZXN0aXZhbCBSYWNlIEJhclxuICAgIGNvbnN0IGZlc3QgPSB0aGlzLmNvbnRyb2xsZXIuZmVzdGl2YWw7XG4gICAgdGhpcy5mZXN0aXZhbEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhZmVzdC5hY3RpdmUpO1xuICAgIGlmIChmZXN0LmFjdGl2ZSkge1xuICAgICAgdGhpcy5mZXN0aXZhbFRpdGxlLnRleHRDb250ZW50ID0gZmVzdC50aXRsZTtcbiAgICAgIHRoaXMuZmVzdGl2YWxUaW1lci50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChmZXN0LnRpbWVSZW1haW5pbmcpfXNgO1xuICAgICAgdGhpcy5mZXN0aXZhbEdvYWwudGV4dENvbnRlbnQgPSBmZXN0LmdvYWxUZXh0O1xuICAgICAgdGhpcy5mZXN0aXZhbFJpdmFsUGN0LnRleHRDb250ZW50ID0gYFNjaG9sYXI6ICR7TWF0aC5yb3VuZChmZXN0LnJpdmFsUHJvZ3Jlc3MpfSVgO1xuICAgICAgdGhpcy5mZXN0aXZhbEZpbGwuc3R5bGUud2lkdGggPSBgJHtmZXN0LnJpdmFsUHJvZ3Jlc3MudG9GaXhlZCgxKX0lYDtcbiAgICB9XG5cbiAgICAvLyBUb29sIE1vZGUgQnV0dG9uc1xuICAgIHRoaXMudG9vbFBvbGxpbmF0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtdG9vbCcsIHRoaXMuY29udHJvbGxlci50b29sTW9kZSA9PT0gJ3BvbGxpbmF0ZScpO1xuICAgIHRoaXMudG9vbFBsYW50LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS10b29sJywgdGhpcy5jb250cm9sbGVyLnRvb2xNb2RlID09PSAncGxhbnQnKTtcbiAgICB0aGlzLnRvb2xTZWxsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS10b29sJywgdGhpcy5jb250cm9sbGVyLnRvb2xNb2RlID09PSAnc2VsbCcpO1xuXG4gICAgLy8gQm90dG9tIEhpbnRcbiAgICBpZiAodGhpcy5jb250cm9sbGVyLnRvb2xNb2RlID09PSAncG9sbGluYXRlJykge1xuICAgICAgaWYgKHRoaXMuY29udHJvbGxlci5zZWxlY3RlZFBsb3RzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBjb25zdCBwMSA9IHRoaXMuY29udHJvbGxlci5wbG90c1t0aGlzLmNvbnRyb2xsZXIuc2VsZWN0ZWRQbG90c1swXV0/LnBsYW50O1xuICAgICAgICB0aGlzLnNlbGVjdGlvbkhpbnQudGV4dENvbnRlbnQgPSBgUGFyZW50IDE6ICR7cDE/LmxhYmVsID8/ICdQaWNrZWQnfSBcdTIwMTQgdGFwIDJuZCBwb3RgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3Rpb25IaW50LnRleHRDb250ZW50ID0gJ1RhcCAyIHBvdHMgdG8gY3Jvc3MnO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5jb250cm9sbGVyLnRvb2xNb2RlID09PSAncGxhbnQnKSB7XG4gICAgICB0aGlzLnNlbGVjdGlvbkhpbnQudGV4dENvbnRlbnQgPSAnVGFwIGFuIEVtcHR5IFBvdCB0byBwbGFudCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0aW9uSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSBwb3QgdG8gc2VsbCBmb3IgQ29pbnMnO1xuICAgIH1cblxuICAgIC8vIFNlZWQgU3RyaXBcbiAgICB0aGlzLnNlZWRTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHBrdCBvZiB0aGlzLmNvbnRyb2xsZXIuc2VlZHMpIHtcbiAgICAgIGlmIChwa3QuY291bnQgPD0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9IGBzZWVkLWNoaXAke3RoaXMuY29udHJvbGxlci50b29sTW9kZSA9PT0gJ3BsYW50JyAmJiB0aGlzLmNvbnRyb2xsZXIuc2VsZWN0ZWRTZWVkSWQgPT09IHBrdC5pZCA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSAnc2VlZC1kb3QnO1xuICAgICAgZG90LnN0eWxlLmJhY2tncm91bmQgPSBnZXRTZWVkRG90Q29sb3IocGt0Lmdlbm90eXBlKTtcblxuICAgICAgY29uc3QgbmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG5hbWUudGV4dENvbnRlbnQgPSBwa3QubGFiZWw7XG5cbiAgICAgIGNvbnN0IGdlbm8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBnZW5vLmNsYXNzTmFtZSA9ICdnZW5vLXRhZyc7XG4gICAgICBnZW5vLnRleHRDb250ZW50ID0gZ2V0RGlzcGxheUdlbm90eXBlKHBrdC5nZW5vdHlwZSk7XG5cbiAgICAgIGNvbnN0IHF0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHF0eS50ZXh0Q29udGVudCA9IGBcdTAwRDcke3BrdC5jb3VudH1gO1xuICAgICAgcXR5LnN0eWxlLmNvbG9yID0gJyM4YTVhMTgnO1xuXG4gICAgICBjaGlwLmFwcGVuZChkb3QsIG5hbWUsIGdlbm8sIHF0eSk7XG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jb250cm9sbGVyLnNlbGVjdFNlZWQocGt0LmlkKSk7XG4gICAgICB0aGlzLnNlZWRTdHJpcC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICB9XG5cbiAgICAvLyBQdW5uZXR0IE1vZGFsXG4gICAgdGhpcy5yZW5kZXJQdW5uZXR0TW9kYWwoKTtcblxuICAgIC8vIEtlZXAgU2hvcCByZWZyZXNoZWQgaWYgb3BlblxuICAgIGlmICghdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgdGhpcy5yZW5kZXJTaG9wKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQdW5uZXR0TW9kYWwoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5jb250cm9sbGVyLmFjdGl2ZVB1bm5ldHQ7XG4gICAgdGhpcy5wdW5uZXR0TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXJlcyk7XG4gICAgaWYgKCFyZXMpIHJldHVybjtcblxuICAgIGNvbnN0IG1vZGVUaXRsZSA9XG4gICAgICByZXMubW9kZSA9PT0gJ2RpaHlicmlkJ1xuICAgICAgICA/ICc0XHUwMEQ3NCBEaWh5YnJpZCBQdW5uZXR0IFNxdWFyZSdcbiAgICAgICAgOiByZXMuaXNUZXN0Q3Jvc3NcbiAgICAgICAgICA/ICdUZXN0LUNyb3NzIFB1bm5ldHQgU3F1YXJlIChUPyBcdTAwRDcgdHQpJ1xuICAgICAgICAgIDogcmVzLm1vZGUgPT09ICdoZWlnaHQnXG4gICAgICAgICAgICA/ICcyXHUwMEQ3MiBIZWlnaHQgUHVubmV0dCBTcXVhcmUnXG4gICAgICAgICAgICA6ICcyXHUwMEQ3MiBCbG9zc29tIENvbG9yIFB1bm5ldHQgU3F1YXJlJztcbiAgICB0aGlzLnB1bm5ldHRUaXRsZS50ZXh0Q29udGVudCA9IG1vZGVUaXRsZTtcblxuICAgIC8vIE1vZGUgdG9nZ2xlIGJ1dHRvbiBmb3IgcGVhcyAoQ29sb3IgLT4gSGVpZ2h0IC0+IDR4NCBEaWh5YnJpZClcbiAgICBpZiAocmVzLnNwZWNpZXMgPT09ICdwZWEnKSB7XG4gICAgICB0aGlzLmJ0blB1bm5ldHRNb2RlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgbmV4dExhYmVsID1cbiAgICAgICAgcmVzLm1vZGUgPT09ICdjb2xvcidcbiAgICAgICAgICA/ICdTd2l0Y2ggdG8gSGVpZ2h0IChUL3QpJ1xuICAgICAgICAgIDogcmVzLm1vZGUgPT09ICdoZWlnaHQnXG4gICAgICAgICAgICA/ICdTd2l0Y2ggdG8gNFx1MDBENzQgRGloeWJyaWQnXG4gICAgICAgICAgICA6ICdTd2l0Y2ggdG8gQ29sb3IgKEEvYSknO1xuICAgICAgdGhpcy5idG5QdW5uZXR0TW9kZS50ZXh0Q29udGVudCA9IG5leHRMYWJlbDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5QdW5uZXR0TW9kZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBQYXJlbnQgc3VtbWFyeSBjYXJkc1xuICAgIGNvbnN0IGltZ0EgPSBgYXNzZXRzL3Nwcml0ZXMvJHtnZXRTcHJpdGVLZXkocmVzLnBhcmVudEEuZ2Vub3R5cGUpfS5wbmdgO1xuICAgIGNvbnN0IGltZ0IgPSBgYXNzZXRzL3Nwcml0ZXMvJHtnZXRTcHJpdGVLZXkocmVzLnBhcmVudEIuZ2Vub3R5cGUpfS5wbmdgO1xuICAgIGNvbnN0IGdlbm9BID0gZ2V0RGlzcGxheUdlbm90eXBlKHJlcy5wYXJlbnRBLmdlbm90eXBlLCByZXMubW9kZSk7XG4gICAgY29uc3QgZ2Vub0IgPSBnZXREaXNwbGF5R2Vub3R5cGUocmVzLnBhcmVudEIuZ2Vub3R5cGUsIHJlcy5tb2RlKTtcblxuICAgIHRoaXMucHVubmV0dFBhcmVudHMuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInBhcmVudC1ib3hcIj5cbiAgICAgICAgPGltZyBzcmM9XCIke2ltZ0F9XCIgYWx0PVwiJHtyZXMucGFyZW50QS5sYWJlbH1cIiAvPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXdlaWdodDo3MDA7Zm9udC1zaXplOjE0cHg7XCI+JHtyZXMucGFyZW50QS5sYWJlbH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDtjb2xvcjp2YXIoLS1pbmstc29mdCk7XCI+R2Vub3R5cGU6IDxzdHJvbmc+JHtnZW5vQX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJjcm9zcy14XCI+JnRpbWVzOzwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInBhcmVudC1ib3hcIiBzdHlsZT1cImp1c3RpZnktY29udGVudDpmbGV4LWVuZDt0ZXh0LWFsaWduOnJpZ2h0O1wiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXdlaWdodDo3MDA7Zm9udC1zaXplOjE0cHg7XCI+JHtyZXMucGFyZW50Qi5sYWJlbH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDtjb2xvcjp2YXIoLS1pbmstc29mdCk7XCI+R2Vub3R5cGU6IDxzdHJvbmc+JHtnZW5vQn08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxpbWcgc3JjPVwiJHtpbWdCfVwiIGFsdD1cIiR7cmVzLnBhcmVudEIubGFiZWx9XCIgLz5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBQdW5uZXR0IEdyaWRcbiAgICBjb25zdCBjb2xzID0gcmVzLmdhbWV0ZXNUb3AubGVuZ3RoO1xuICAgIHRoaXMucHVubmV0dEdyaWQuc3R5bGUuZ3JpZFRlbXBsYXRlQ29sdW1ucyA9IGA1NnB4IHJlcGVhdCgke2NvbHN9LCBtaW5tYXgoMCwgMWZyKSlgO1xuICAgIHRoaXMucHVubmV0dEdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICAvLyBDb3JuZXIgY2VsbFxuICAgIGNvbnN0IGNvcm5lciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGNvcm5lci5jbGFzc05hbWUgPSAncHVubmV0dC1oZWFkZXItY2VsbCc7XG4gICAgY29ybmVyLnRleHRDb250ZW50ID0gJ1x1MDBENyc7XG4gICAgdGhpcy5wdW5uZXR0R3JpZC5hcHBlbmRDaGlsZChjb3JuZXIpO1xuXG4gICAgLy8gVG9wIGdhbWV0ZXNcbiAgICBmb3IgKGNvbnN0IGcgb2YgcmVzLmdhbWV0ZXNUb3ApIHtcbiAgICAgIGNvbnN0IGhDZWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoQ2VsbC5jbGFzc05hbWUgPSAncHVubmV0dC1oZWFkZXItY2VsbCc7XG4gICAgICBoQ2VsbC50ZXh0Q29udGVudCA9IGc7XG4gICAgICB0aGlzLnB1bm5ldHRHcmlkLmFwcGVuZENoaWxkKGhDZWxsKTtcbiAgICB9XG5cbiAgICAvLyBSb3dzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByZXMuZ2FtZXRlc0xlZnQubGVuZ3RoOyByKyspIHtcbiAgICAgIGNvbnN0IHJvd0hlYWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvd0hlYWQuY2xhc3NOYW1lID0gJ3B1bm5ldHQtaGVhZGVyLWNlbGwnO1xuICAgICAgcm93SGVhZC50ZXh0Q29udGVudCA9IHJlcy5nYW1ldGVzTGVmdFtyXTtcbiAgICAgIHRoaXMucHVubmV0dEdyaWQuYXBwZW5kQ2hpbGQocm93SGVhZCk7XG5cbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHIgKiBjb2xzICsgYztcbiAgICAgICAgY29uc3QgY2VsbCA9IHJlcy5jZWxsc1tpZHhdO1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGBwdW5uZXR0LWNlbGwke2NlbGwuZmlsbGVkID8gJyBmaWxsZWQnIDogJyd9JHtjZWxsLmZpbGxlZCAmJiBjZWxsLmlzUmVjZXNzaXZlUmV2ZWFsID8gJyByZWNlc3NpdmUtcmV2ZWFsJyA6ICcnfWA7XG5cbiAgICAgICAgaWYgKGNlbGwuZmlsbGVkKSB7XG4gICAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2VsbC1nZW5vXCI+JHtjZWxsLmRpc3BsYXlHZW5vdHlwZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNlbGwtcGhlbm9cIj4ke2NlbGwucGhlbm90eXBlTGFiZWx9PC9zcGFuPlxuICAgICAgICAgIGA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxOHB4O2NvbG9yOnZhcigtLXdvb2QtbGlnaHQpO2ZvbnQtd2VpZ2h0OjcwMDtcIj4/PC9zcGFuPmA7XG4gICAgICAgIH1cblxuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNvbnRyb2xsZXIuZmlsbFB1bm5ldHRDZWxsKGlkeCkpO1xuICAgICAgICB0aGlzLnB1bm5ldHRHcmlkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZmlsbGVkQ291bnQgPSByZXMuY2VsbHMuZmlsdGVyKChjKSA9PiBjLmZpbGxlZCkubGVuZ3RoO1xuICAgIGNvbnN0IGFsbEZpbGxlZCA9IGZpbGxlZENvdW50ID09PSByZXMuY2VsbHMubGVuZ3RoO1xuXG4gICAgaWYgKGFsbEZpbGxlZCkge1xuICAgICAgY29uc3QgYnJlYWtkb3duID0gT2JqZWN0LmVudHJpZXMocmVzLnBoZW5vdHlwZUNvdW50cylcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBgJHt2fSAke2t9YClcbiAgICAgICAgLmpvaW4oJyBcdTIwMjIgJyk7XG4gICAgICB0aGlzLnB1bm5ldHRSYXRpb1RleHQudGV4dENvbnRlbnQgPSBgJHtyZXMucmF0aW9TdHJpbmd9ICAoJHticmVha2Rvd259KWA7XG5cbiAgICAgIGNvbnN0IG9yZGVyID0gdGhpcy5jb250cm9sbGVyLmdldEFjdGl2ZU9yZGVyKCk7XG4gICAgICBpZiAoZG9lc0Nyb3NzRnVsZmlsbE9yZGVyKHJlcywgb3JkZXIpKSB7XG4gICAgICAgIHRoaXMucHVubmV0dE9yZGVyTWF0Y2gudGV4dENvbnRlbnQgPSBgXHUyNzEzIE1hdGNoZXMgUm95YWwgT3JkZXIgIyR7b3JkZXIubnVtYmVyfSFgO1xuICAgICAgICB0aGlzLnB1bm5ldHRPcmRlck1hdGNoLnN0eWxlLmNvbG9yID0gJyMyZjdhNDQnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wdW5uZXR0T3JkZXJNYXRjaC50ZXh0Q29udGVudCA9IGBBY3RpdmUgT3JkZXIgbmVlZHM6ICR7b3JkZXIudGFyZ2V0UmF0aW9MYWJlbH1gO1xuICAgICAgICB0aGlzLnB1bm5ldHRPcmRlck1hdGNoLnN0eWxlLmNvbG9yID0gJyM4YjU3MmEnO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnB1bm5ldHRSYXRpb1RleHQudGV4dENvbnRlbnQgPSBgJHtmaWxsZWRDb3VudH0vJHtyZXMuY2VsbHMubGVuZ3RofSBjZWxscyBwcmVkaWN0ZWRgO1xuICAgICAgdGhpcy5wdW5uZXR0T3JkZXJNYXRjaC50ZXh0Q29udGVudCA9ICdUYXAgY2VsbHMgb3IgQXV0by1GaWxsIHRvIGNhbGN1bGF0ZSByYXRpbyc7XG4gICAgICB0aGlzLnB1bm5ldHRPcmRlck1hdGNoLnN0eWxlLmNvbG9yID0gJyM1YzQ1MzQnO1xuICAgIH1cblxuICAgIGlmIChyZXMuaXNUZXN0Q3Jvc3MpIHtcbiAgICAgIHRoaXMucHVubmV0dFRlc3RDcm9zc05vdGUudGV4dENvbnRlbnQgPSBhbGxGaWxsZWRcbiAgICAgICAgPyBgVGVzdC1Dcm9zcyBSZXZlYWw6IE15c3RlcnkgVGFsbCBQZWEgaXMgJHtyZXMucmV2ZWFsZWRHZW5vdHlwZX0hYFxuICAgICAgICA6ICdUZXN0LUNyb3NzIGFjdGl2ZTogZmlsbGluZyB0aGlzIGdyaWQgcmV2ZWFscyB0aGUgaGlkZGVuIFQ/IGFsbGVsZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnB1bm5ldHRUZXN0Q3Jvc3NOb3RlLnRleHRDb250ZW50ID0gJyc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5Db25maXJtQ3Jvc3MuZGlzYWJsZWQgPSAhYWxsRmlsbGVkO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZWRnZXIoKTogdm9pZCB7XG4gICAgdGhpcy5sZWRnZXJEaXNjb3ZlcmVkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgZW50cnkgb2YgdGhpcy5jb250cm9sbGVyLmRpc2NvdmVyZWRHZW5vdHlwZXMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2l0ZW0tY2FyZCc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGA8aDQ+JHtlbnRyeX08L2g0PjxwPkNhdGFsb2dlZCBpbiB0aGUgQWJiZXkgQ29uc2VydmF0b3J5IGFyY2hpdmUuPC9wPmA7XG4gICAgICB0aGlzLmxlZGdlckRpc2NvdmVyZWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy5sZWRnZXJIaXN0b3J5LmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLmNvbnRyb2xsZXIucGVkaWdyZWUubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmxlZGdlckhpc3RvcnkuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJsZWRnZXItZW50cnlcIj5ObyBjcm9zc2VzIHJlY29yZGVkIHlldC4gUG9sbGluYXRlIHR3byBwbGFudHMgdG8gYmVnaW4geW91ciBwZWRpZ3JlZSE8L2Rpdj5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5jb250cm9sbGVyLnBlZGlncmVlKSB7XG4gICAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICByb3cuY2xhc3NOYW1lID0gJ2xlZGdlci1lbnRyeSc7XG4gICAgICAgIHJvdy5pbm5lckhUTUwgPSBgPHN0cm9uZz5HZW4gJHtpdGVtLmdlbmVyYXRpb259Ojwvc3Ryb25nPiAke2l0ZW0uc3VtbWFyeX0gJnJhcnI7IDxzdHJvbmc+JHtpdGVtLnJhdGlvfTwvc3Ryb25nPiR7XG4gICAgICAgICAgaXRlbS5ub3RlID8gYCA8c3BhbiBzdHlsZT1cImNvbG9yOnZhcigtLXRlcnJhY290dGEpO1wiPigke2l0ZW0ubm90ZX0pPC9zcGFuPmAgOiAnJ1xuICAgICAgICB9YDtcbiAgICAgICAgdGhpcy5sZWRnZXJIaXN0b3J5LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaG9wKCk6IHZvaWQge1xuICAgIGNvbnN0IHUgPSB0aGlzLmNvbnRyb2xsZXIudXBncmFkZXM7XG4gICAgY29uc3QgcGxvdENvc3QgPSB1LmV4dHJhUGxvdHNMZXZlbCA9PT0gMCA/IDUwIDogOTU7XG4gICAgY29uc3QgcGxvdE1heCA9IHUuZXh0cmFQbG90c0xldmVsID49IDI7XG5cbiAgICB0aGlzLnNob3BVcGdyYWRlcy5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IHVwZ3JhZGVJdGVtczogQXJyYXk8e1xuICAgICAgdGl0bGU6IHN0cmluZztcbiAgICAgIGRlc2M6IHN0cmluZztcbiAgICAgIGJ0blRleHQ6IHN0cmluZztcbiAgICAgIGRpc2FibGVkOiBib29sZWFuO1xuICAgICAgb25DbGljazogKCkgPT4gdm9pZDtcbiAgICB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6IGBFeHRyYSBDbGF5IFBsb3RzICgke3RoaXMuY29udHJvbGxlci5nZXRVbmxvY2tlZFBsb3RDb3VudCgpfS8xNilgLFxuICAgICAgICBkZXNjOiAnRXhwYW5kIHRoZSB3b29kZW4gY29uc2VydmF0b3J5IGJlbmNoIHdpdGggNCBhZGRpdGlvbmFsIGNsYXkgcG90IHBsb3RzLicsXG4gICAgICAgIGJ0blRleHQ6IHBsb3RNYXggPyAnTWF4ZWQgKDE2KScgOiBgQnV5ICgke3Bsb3RDb3N0fSBDb2lucylgLFxuICAgICAgICBkaXNhYmxlZDogcGxvdE1heCxcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5jb250cm9sbGVyLmJ1eVVwZ3JhZGUoJ2V4dHJhX3Bsb3RzJyksXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ0NvcHBlciBBdXRvLVdhdGVyZXInLFxuICAgICAgICBkZXNjOiAnR2VudGx5IG1pc3RzIHlvdXIgY29uc2VydmF0b3J5IGZvciArMyBwYXNzaXZlIENvaW5zIGV2ZXJ5IDggc2Vjb25kcy4nLFxuICAgICAgICBidG5UZXh0OiB1LmF1dG9XYXRlcmVyID8gJ0luc3RhbGxlZCcgOiAnQnV5ICg2NSBDb2lucyknLFxuICAgICAgICBkaXNhYmxlZDogdS5hdXRvV2F0ZXJlcixcbiAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5jb250cm9sbGVyLmJ1eVVwZ3JhZGUoJ2F1dG9fd2F0ZXJlcicpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdHb2xkZW4gUG9sbGluYXRpb24gQnJ1c2gnLFxuICAgICAgICBkZXNjOiAnKzI1JSBib251cyBDb2lucyBvbiBSb3lhbCBPcmRlcnMgYW5kIGhpZ2hlciBnb2xkZW4gbXV0YXRpb24gYmxvb20gY2hhbmNlLicsXG4gICAgICAgIGJ0blRleHQ6IHUuZ29sZGVuQnJ1c2ggPyAnRXF1aXBwZWQnIDogJ0J1eSAoODAgQ29pbnMpJyxcbiAgICAgICAgZGlzYWJsZWQ6IHUuZ29sZGVuQnJ1c2gsXG4gICAgICAgIG9uQ2xpY2s6ICgpID0+IHRoaXMuY29udHJvbGxlci5idXlVcGdyYWRlKCdnb2xkZW5fYnJ1c2gnKSxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgdXAgb2YgdXBncmFkZUl0ZW1zKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdpdGVtLWNhcmQnO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgPGRpdj48aDQ+JHt1cC50aXRsZX08L2g0PjxwPiR7dXAuZGVzY308L3A+PC9kaXY+YDtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLWdvbGQnO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gdXAuYnRuVGV4dDtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IHVwLmRpc2FibGVkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdXAub25DbGljayk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnNob3BVcGdyYWRlcy5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLnNob3BTZWVkcy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBzZWVkT2ZmZXJzOiBBcnJheTx7XG4gICAgICB0aXRsZTogc3RyaW5nO1xuICAgICAgZGVzYzogc3RyaW5nO1xuICAgICAgY29zdDogbnVtYmVyO1xuICAgICAga2luZDogJ0FhVHQnIHwgJ2FhdHQnIHwgJ1JyJyB8ICdteXN0ZXJ5JztcbiAgICB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdEb3VibGUgQ2FycmllciBQZWEgKEFhVHQgXHUwMEQ3MiknLFxuICAgICAgICBkZXNjOiAnSWRlYWwgZm9yIDM6MSBtb25vaHlicmlkIG9yIDk6MzozOjEgZGloeWJyaWQgY3Jvc3Nlcy4nLFxuICAgICAgICBjb3N0OiAxOCxcbiAgICAgICAga2luZDogJ0FhVHQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdEd2FyZiBSZWNlc3NpdmUgVGVzdGVyIChhYXR0IFx1MDBENzIpJyxcbiAgICAgICAgZGVzYzogJ0Vzc2VudGlhbCBob21venlnb3VzIHJlY2Vzc2l2ZSB0ZXN0ZXIgZm9yIHRlc3QtY3Jvc3Nlcy4nLFxuICAgICAgICBjb3N0OiAxNSxcbiAgICAgICAga2luZDogJ2FhdHQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGl0bGU6ICdTdHJpcGVkIFNuYXBkcmFnb24gKFJyIFx1MDBENzIpJyxcbiAgICAgICAgZGVzYzogJ0luY29tcGxldGUgZG9taW5hbmNlIHBhcmVudCBmb3IgMToyOjEgQ3JpbXNvbjpTdHJpcGVkOkl2b3J5IGJsb29tcy4nLFxuICAgICAgICBjb3N0OiAyMixcbiAgICAgICAga2luZDogJ1JyJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnTXlzdGVyeSBUYWxsIFBlYSAoVD8pJyxcbiAgICAgICAgZGVzYzogJ1Vua25vd24gdGFsbCBwZWEgc3BlY2ltZW4gcmVhZHkgZm9yIGEgdGVzdC1jcm9zcyBpbnZlc3RpZ2F0aW9uLicsXG4gICAgICAgIGNvc3Q6IDIwLFxuICAgICAgICBraW5kOiAnbXlzdGVyeScsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHMgb2Ygc2VlZE9mZmVycykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnaXRlbS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYDxkaXY+PGg0PiR7cy50aXRsZX08L2g0PjxwPiR7cy5kZXNjfTwvcD48L2Rpdj5gO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBgQnV5ICgke3MuY29zdH0gQ29pbnMpYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY29udHJvbGxlci5idXlTZWVkUGFja2V0KHMua2luZCkpO1xuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5zaG9wU2VlZHMuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFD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QUFFLEtBQUssV0FBVyxFQUFFLElBQUk7QUFDckQsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksWUFBWTtBQUNoQixZQUFJLGNBQWMsUUFBUSxFQUFFLElBQUk7QUFDaEMsWUFBSSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssV0FBVyxjQUFjLEVBQUUsSUFBSSxDQUFDO0FBQ3pFLGFBQUssWUFBWSxHQUFHO0FBQ3BCLGFBQUssVUFBVSxZQUFZLElBQUk7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QVIzZEEsaUJBQWUsT0FBc0I7QUFFbkMsUUFBSTtBQUNGLFlBQU0sUUFBUSxLQUFLO0FBQUEsUUFDakIsU0FBUyxNQUFNO0FBQUEsUUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxNQUN6RCxDQUFDO0FBQUEsSUFDSCxRQUFRO0FBQUEsSUFFUjtBQUVBLFVBQU0sUUFBUSxJQUFJLGFBQWE7QUFDL0IsVUFBTSxhQUFhLElBQUksZUFBZSxLQUFLO0FBQzNDLFVBQU0sa0JBQWtCLElBQUksZ0JBQWdCO0FBQzVDLG9CQUFnQixjQUFjLFVBQVU7QUFFeEMsUUFBSSxVQUFVLFlBQVksS0FBSztBQUUvQixVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLGVBQWU7QUFBQSxJQUN6QixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQ3hELFNBQUcsZUFBZTtBQUFBLElBQ3BCLENBQUM7QUFHRCxVQUFNLGFBQWEsTUFBTTtBQUN2QixZQUFNLE9BQU87QUFDYixhQUFPLG9CQUFvQixlQUFlLFVBQVU7QUFDcEQsYUFBTyxvQkFBb0IsV0FBVyxVQUFVO0FBQUEsSUFDbEQ7QUFDQSxXQUFPLGlCQUFpQixlQUFlLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUNwRSxXQUFPLGlCQUFpQixXQUFXLFlBQVksRUFBRSxTQUFTLEtBQUssQ0FBQztBQUFBLEVBQ2xFO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
