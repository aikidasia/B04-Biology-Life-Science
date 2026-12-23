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

  // ../tmp/pf-build-phaser-shim-G1dbXu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-G1dbXu/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_FILES = {
    place: { src: "assets/audio/sfx_place.wav", vol: 0.55 },
    engulf: { src: "assets/audio/sfx_engulf.wav", vol: 0.45 },
    antibody: { src: "assets/audio/sfx_antibody.wav", vol: 0.35 },
    tcell: { src: "assets/audio/sfx_tcell.wav", vol: 0.35 },
    memory_swarm: { src: "assets/audio/sfx_memory_swarm.wav", vol: 0.6 },
    fever: { src: "assets/audio/sfx_fever.wav", vol: 0.6 },
    chemical: { src: "assets/audio/sfx_chemical.wav", vol: 0.58 },
    lymph: { src: "assets/audio/sfx_lymph.wav", vol: 0.55 },
    barrier: { src: "assets/audio/sfx_barrier.wav", vol: 0.52 },
    wave: { src: "assets/audio/sfx_wave.wav", vol: 0.52 },
    hit_tissue: { src: "assets/audio/sfx_hit_tissue.wav", vol: 0.65 },
    ui: { src: "assets/audio/sfx_ui.wav", vol: 0.38 }
  };
  var AudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    lastPlayedAt = {};
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        this.bgm = new import_howler.Howl({
          src: ["assets/audio/bgm_immune_force.mp3"],
          loop: true,
          volume: 0.32
        });
        if (!this.muted) {
          this.bgm.play();
        }
        Object.keys(SFX_FILES).forEach((key) => {
          const cfg = SFX_FILES[key];
          this.sfx[key] = new import_howler.Howl({
            src: [cfg.src],
            volume: cfg.vol
          });
        });
      } catch {
      }
    }
    play(key, minIntervalMs = 55) {
      if (!this.unlocked || this.muted) return;
      const now = performance.now();
      const prev = this.lastPlayedAt[key] ?? 0;
      if (now - prev < minIntervalMs) return;
      this.lastPlayedAt[key] = now;
      try {
        this.sfx[key]?.play();
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "immune_force_records_v1";
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    highScore: 0,
    bestWave: 0,
    victories: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function sanitizeRecord(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORD };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestWave: Number.isFinite(obj.bestWave) ? Math.max(0, Number(obj.bestWave)) : 0,
      victories: Number.isFinite(obj.victories) ? Math.max(0, Number(obj.victories)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadRecord() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const raw = await Promise.race([
          pfStorage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeRecord(raw);
      }
      try {
        const text = window.localStorage.getItem(STORAGE_KEY);
        if (text) return sanitizeRecord(JSON.parse(text));
      } catch {
      }
      return sanitizeRecord(memoryFallback.get(STORAGE_KEY));
    } catch {
      return { ...DEFAULT_RECORD };
    }
  }
  async function saveRecord(record) {
    const clean = sanitizeRecord(record);
    memoryFallback.set(STORAGE_KEY, clean);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        await pfStorage.set(STORAGE_KEY, clean);
        return;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
      }
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var STARTING_ATP = 220;
  var STARTING_HEALTH = 20;
  var VACCINATE_COST = 80;
  var BARRIER_COST = 45;
  var BARRIER_REPAIR_COST = 25;
  var BARRIER_MAX_HP = 180;
  var IDENTIFY_SECONDS = 3.2;
  var ANTIGEN_ORDER = ["triangle", "circle", "hexagon", "star"];
  var ANTIGEN_META = {
    triangle: { label: "Triangle", colorHex: "#38bdf8", colorNum: 3718648, darkNum: 805486 },
    circle: { label: "Circle", colorHex: "#fbbf24", colorNum: 16498468, darkNum: 7877903 },
    hexagon: { label: "Hexagon", colorHex: "#f472b6", colorNum: 16020150, darkNum: 8591427 },
    star: { label: "Star", colorHex: "#a3e635", colorNum: 10741301, darkNum: 3560212 }
  };
  var UNIT_CONFIGS = {
    macrophage: {
      type: "macrophage",
      name: "Macrophage",
      cost: 65,
      range: 138,
      damage: 34,
      fireRate: 0.95,
      upgradeCosts: [65, 110],
      role: "Engulfs Bacteria (2.2x)",
      spriteKey: "macrophage",
      color: 3718648
    },
    bcell: {
      type: "bcell",
      name: "B-Cell",
      cost: 85,
      range: 195,
      damage: 24,
      fireRate: 1.55,
      upgradeCosts: [80, 130],
      role: "Identifies Antigens & Fires Antibodies",
      spriteKey: "bcell",
      color: 3003583
    },
    tcell: {
      type: "tcell",
      name: "Killer T-Cell",
      cost: 105,
      range: 185,
      damage: 32,
      fireRate: 1.75,
      upgradeCosts: [95, 150],
      role: "Destroys Mutating Viruses (2.5x)",
      spriteKey: "tcell",
      color: 14239471
    }
  };
  var ABILITY_CONFIGS = {
    fever: { name: "Fever Surge", cooldown: 22, instant: true, radius: 0, duration: 7 },
    chemical: { name: "Chemical Flood", cooldown: 25, instant: false, radius: 145, duration: 6 },
    lymph: { name: "Lymph Node Drop", cooldown: 30, instant: false, radius: 135, duration: 12 }
  };
  var BLOOD_LANES = [
    // Upper Arterial Current
    [
      { x: -24, y: 235 },
      { x: 165, y: 235 },
      { x: 315, y: 175 },
      { x: 525, y: 175 },
      { x: 675, y: 275 },
      { x: 855, y: 275 },
      { x: 985, y: 355 },
      { x: 1135, y: 355 }
    ],
    // Lower Venous Current
    [
      { x: -24, y: 485 },
      { x: 165, y: 485 },
      { x: 315, y: 540 },
      { x: 525, y: 540 },
      { x: 675, y: 440 },
      { x: 855, y: 440 },
      { x: 985, y: 365 },
      { x: 1135, y: 365 }
    ]
  ];
  var TISSUE_CORE_POS = { x: 1152, y: 360 };
  var FATTY_POCKETS = [
    { x: 420, y: 86, rx: 145, ry: 42, label: "Fatty Tissue Pocket" },
    { x: 825, y: 86, rx: 135, ry: 42, label: "Fatty Tissue Pocket" },
    { x: 625, y: 606, rx: 185, ry: 38, label: "Fatty Tissue Pocket" }
  ];
  var BARRIER_SLOTS = [
    { id: "cap_upper", lane: 0, x: 425, y: 175, angle: 0, pathProgress: 0.36 },
    { id: "cap_lower", lane: 1, x: 425, y: 540, angle: 0, pathProgress: 0.36 },
    { id: "cap_merge", lane: 0, x: 1035, y: 360, angle: 0, pathProgress: 0.86 }
  ];
  var DEFENSE_PADS = [
    // Left entry flank
    { id: "pad_1", x: 175, y: 325, zone: "normal" },
    { id: "pad_2", x: 175, y: 398, zone: "normal" },
    // Upper curve & Fatty Pocket flank
    { id: "pad_3", x: 295, y: 268, zone: "normal" },
    { id: "pad_4", x: 425, y: 268, zone: "normal" },
    { id: "pad_5", x: 565, y: 268, zone: "normal" },
    { id: "pad_6", x: 565, y: 112, zone: "fatty" },
    // Lower curve & Fatty Pocket flank
    { id: "pad_7", x: 295, y: 452, zone: "normal" },
    { id: "pad_8", x: 425, y: 452, zone: "normal" },
    { id: "pad_9", x: 565, y: 452, zone: "normal" },
    { id: "pad_10", x: 625, y: 572, zone: "fatty" },
    // Central convergence & Capillary approach
    { id: "pad_11", x: 755, y: 195, zone: "fatty" },
    { id: "pad_12", x: 755, y: 360, zone: "normal" },
    { id: "pad_13", x: 755, y: 525, zone: "normal" },
    { id: "pad_14", x: 935, y: 255, zone: "normal" },
    { id: "pad_15", x: 935, y: 465, zone: "normal" }
  ];
  var WAVES = [
    {
      number: 1,
      title: "Primary Bacterial Entry",
      subtitle: "Triangle Bacteria enter! B-Cells identify new antigens; Macrophages engulf bacteria.",
      rewardAtp: 65,
      groups: [
        { kind: "bacteria", antigen: "triangle", count: 7, interval: 1.5, lane: "alternate", hpScale: 0.9 }
      ]
    },
    {
      number: 2,
      title: "Secondary Exposure!",
      subtitle: "Triangle strain returns \u2014 watch Memory B-Cells launch instant swarms! Circle strain arrives.",
      rewardAtp: 75,
      groups: [
        { kind: "bacteria", antigen: "triangle", count: 6, interval: 1.15, lane: 0, hpScale: 1.05 },
        { kind: "bacteria", antigen: "circle", count: 6, interval: 1.35, lane: 1, delay: 2.2, hpScale: 1.05 }
      ]
    },
    {
      number: 3,
      title: "Mutating Virus Alert",
      subtitle: "Spiky Mutating Viruses detected! Deploy Killer T-Cells to shatter their distortion shields.",
      rewardAtp: 85,
      groups: [
        { kind: "virus", antigen: "circle", count: 5, interval: 1.45, lane: 0, hpScale: 1 },
        { kind: "virus", antigen: "hexagon", count: 5, interval: 1.5, lane: 1, delay: 2.5, hpScale: 1.05 }
      ]
    },
    {
      number: 4,
      title: "Capillary Surge",
      subtitle: "Mixed bacteria & viruses flood both currents. Use Mucus Walls & Fever Surge!",
      rewardAtp: 95,
      groups: [
        { kind: "bacteria", antigen: "triangle", count: 8, interval: 0.95, lane: "alternate", hpScale: 1.25 },
        { kind: "virus", antigen: "hexagon", count: 7, interval: 1.2, lane: "alternate", delay: 2, hpScale: 1.15 }
      ]
    },
    {
      number: 5,
      title: "Novel Star Strain",
      subtitle: "Unknown Star antigen! Vaccinate in the Memory Bank or let B-Cells scan fast.",
      rewardAtp: 105,
      groups: [
        { kind: "bacteria", antigen: "star", count: 8, interval: 1.05, lane: 0, hpScale: 1.35 },
        { kind: "virus", antigen: "star", count: 6, interval: 1.25, lane: 1, delay: 2.2, hpScale: 1.25 }
      ]
    },
    {
      number: 6,
      title: "Hyper-Mutagen Wave",
      subtitle: "Rapidly mutating viruses surge! Chemical Flood & Lymph Node Drop can hold the line.",
      rewardAtp: 115,
      groups: [
        { kind: "virus", antigen: "circle", count: 7, interval: 0.95, lane: 0, hpScale: 1.35, speedScale: 1.12 },
        { kind: "virus", antigen: "hexagon", count: 7, interval: 0.95, lane: 1, delay: 1.2, hpScale: 1.35, speedScale: 1.12 },
        { kind: "bacteria", antigen: "star", count: 8, interval: 0.9, lane: "alternate", delay: 3.5, hpScale: 1.45 }
      ]
    },
    {
      number: 7,
      title: "Systemic Assault",
      subtitle: "All 4 antigen strains strike together \u2014 trained Memory B-Cells will light up the bloodstream!",
      rewardAtp: 130,
      groups: [
        { kind: "bacteria", antigen: "triangle", count: 7, interval: 0.75, lane: 0, hpScale: 1.5 },
        { kind: "virus", antigen: "circle", count: 7, interval: 0.8, lane: 1, delay: 0.8, hpScale: 1.45 },
        { kind: "virus", antigen: "hexagon", count: 7, interval: 0.85, lane: 0, delay: 3.2, hpScale: 1.5 },
        { kind: "bacteria", antigen: "star", count: 7, interval: 0.8, lane: 1, delay: 4, hpScale: 1.55 }
      ]
    },
    {
      number: 8,
      title: "Apex Super-Virus Boss",
      subtitle: "Final wave! Focus Killer T-Cells, Antibodies, and Emergency Abilities on the Apex Virus!",
      rewardAtp: 200,
      groups: [
        { kind: "bacteria", antigen: "triangle", count: 6, interval: 0.85, lane: "alternate", hpScale: 1.6 },
        { kind: "boss_virus", antigen: "star", count: 1, interval: 1, lane: 0, delay: 2.5, hpScale: 1 },
        { kind: "virus", antigen: "hexagon", count: 8, interval: 0.9, lane: 1, delay: 3, hpScale: 1.6 },
        { kind: "boss_virus", antigen: "hexagon", count: 1, interval: 1, lane: 1, delay: 8.5, hpScale: 0.9 }
      ]
    }
  ];

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    onSaveProgress;
    // Game State
    screen = "title";
    paused = false;
    speedMultiplier = 1;
    score = 0;
    lives = STARTING_HEALTH;
    atp = STARTING_ATP;
    wave = 0;
    waveActive = false;
    simTime = 0;
    idCounter = 1;
    // Selection & Inspector
    selectedDeploy = null;
    selectedAbility = null;
    inspectedUnitId = null;
    inspectedBarrierId = null;
    // Memory B-Cell Bank
    memory;
    // Abilities
    abilityCooldowns = { fever: 0, chemical: 0, lymph: 0 };
    feverRemaining = 0;
    // World Geometry (precomputed lane segment lengths)
    laneLengths = [[], []];
    laneTotalLength = [0, 0];
    // Entities
    pathogens = [];
    units = /* @__PURE__ */ new Map();
    barriers = /* @__PURE__ */ new Map();
    projectiles = [];
    beams = [];
    ringBursts = [];
    lymphDrones = [];
    spawnQueue = [];
    bloodMotes = [];
    // Visual Layers
    bgImage;
    tissueCoreSprite;
    vesselGfx;
    flowGfx;
    padGfx;
    fxGfx;
    feverOverlayGfx;
    boundResize;
    hudSyncAccum = 0;
    seenWaveSwarmBanner = /* @__PURE__ */ new Set();
    constructor() {
      super("GameScene");
    }
    attachServices(audio, ui, onSaveProgress) {
      this.audio = audio;
      this.ui = ui;
      this.onSaveProgress = onSaveProgress;
    }
    init() {
      this.resetRunState("title");
    }
    preload() {
      this.load.image("cellular_arena", "assets/backgrounds/cellular_arena.png");
      this.load.image("tissue_core", "assets/sprites/tissue_core.png");
      this.load.image("mucus_barrier", "assets/sprites/mucus_barrier.png");
      this.load.image("macrophage", "assets/sprites/macrophage.png");
      this.load.image("bcell", "assets/sprites/bcell.png");
      this.load.image("tcell", "assets/sprites/tcell.png");
      this.load.image("bacteria", "assets/sprites/bacteria.png");
      this.load.image("virus", "assets/sprites/virus.png");
    }
    create() {
      this.precomputeLanes();
      this.initBloodMotes();
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "cellular_arena").setDisplaySize(WORLD_WIDTH * 1.35, WORLD_HEIGHT * 1.35).setDepth(0);
      this.vesselGfx = this.add.graphics().setDepth(2);
      this.flowGfx = this.add.graphics().setDepth(3);
      this.padGfx = this.add.graphics().setDepth(4);
      this.createTerrainLabels();
      this.tissueCoreSprite = this.add.image(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, "tissue_core").setScale(0.54).setDepth(7);
      this.fxGfx = this.add.graphics().setDepth(25);
      this.feverOverlayGfx = this.add.graphics().setDepth(30);
      this.drawStaticVessels();
      this.drawPadsAndSlots();
      this.layoutCamera();
      this.boundResize = () => this.layoutCamera();
      this.scale.on("resize", this.boundResize);
      this.input.on("pointerdown", (pointer) => {
        this.audio?.unlock();
        if (this.screen !== "playing") return;
        this.handleWorldPointerDown(pointer.worldX, pointer.worldY);
      });
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
      });
      this.ui?.setScreen(this.screen);
      this.syncHUD();
    }
    resetRunState(targetScreen) {
      this.screen = targetScreen;
      this.paused = false;
      this.speedMultiplier = 1;
      this.score = 0;
      this.lives = STARTING_HEALTH;
      this.atp = STARTING_ATP;
      this.wave = 0;
      this.waveActive = false;
      this.simTime = 0;
      this.selectedDeploy = null;
      this.selectedAbility = null;
      this.inspectedUnitId = null;
      this.inspectedBarrierId = null;
      this.abilityCooldowns = { fever: 0, chemical: 0, lymph: 0 };
      this.feverRemaining = 0;
      this.spawnQueue = [];
      this.beams = [];
      this.ringBursts = [];
      this.seenWaveSwarmBanner.clear();
      this.memory = {
        triangle: { shape: "triangle", progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
        circle: { shape: "circle", progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
        hexagon: { shape: "hexagon", progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
        star: { shape: "star", progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 }
      };
      this.pathogens.forEach((p) => {
        p.sprite.destroy();
        p.badgeGfx.destroy();
      });
      this.pathogens = [];
      this.units.forEach((u) => {
        u.sprite.destroy();
        u.ringGfx.destroy();
      });
      this.units.clear();
      this.barriers.forEach((b) => {
        b.sprite.destroy();
        b.barGfx.destroy();
      });
      this.barriers.clear();
      this.projectiles.forEach((pr) => pr.gfx.destroy());
      this.projectiles = [];
      this.lymphDrones.forEach((d) => d.sprite.destroy());
      this.lymphDrones = [];
    }
    layoutCamera() {
      const cam = this.cameras?.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
      cam.setZoom(Math.max(0.35, zoom));
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      if (this.bgImage) {
        const worldVisW = w / cam.zoom;
        const worldVisH = h / cam.zoom;
        const bgScale = Math.max(worldVisW / 2048, worldVisH / 1024, WORLD_WIDTH / 2048);
        this.bgImage.setScale(bgScale * 1.04);
      }
    }
    precomputeLanes() {
      for (let l = 0; l < 2; l++) {
        const pts = BLOOD_LANES[l];
        const segs = [];
        let total = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const d = import_phaser.default.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
          segs.push(d);
          total += d;
        }
        this.laneLengths[l] = segs;
        this.laneTotalLength[l] = total;
      }
    }
    sampleLane(lane, dist) {
      const pts = BLOOD_LANES[lane];
      const segs = this.laneLengths[lane];
      let remaining = Math.max(0, dist);
      for (let i = 0; i < segs.length; i++) {
        const len = segs[i];
        if (remaining <= len || i === segs.length - 1) {
          const t = len > 0 ? Math.min(1, remaining / len) : 1;
          const a = pts[i];
          const b = pts[i + 1];
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const angle = Math.atan2(b.y - a.y, b.x - a.x);
          return { x, y, angle, done: i === segs.length - 1 && remaining >= len };
        }
        remaining -= len;
      }
      const last = pts[pts.length - 1];
      return { x: last.x, y: last.y, angle: 0, done: true };
    }
    initBloodMotes() {
      this.bloodMotes = [];
      for (let i = 0; i < 42; i++) {
        const lane = i % 2 === 0 ? 0 : 1;
        this.bloodMotes.push({
          lane,
          dist: i / 42 * this.laneTotalLength[lane],
          offset: i * 37 % 34 - 17,
          speed: 48 + i % 5 * 10,
          radius: 4 + i % 3 * 1.5,
          alpha: 0.25 + i % 4 * 0.08
        });
      }
    }
    createTerrainLabels() {
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#fde68a",
        stroke: "#1e0814",
        strokeThickness: 4
      };
      this.add.text(112, 198, "BLOOD VESSEL CURRENT", { ...labelStyle, color: "#fda4af" }).setOrigin(0.5).setAlpha(0.75).setDepth(5);
      this.add.text(425, 134, "NARROW CAPILLARY", { ...labelStyle, color: "#6ee7b7" }).setOrigin(0.5).setAlpha(0.75).setDepth(5);
      this.add.text(1035, 315, "CAPILLARY CHOKE", { ...labelStyle, color: "#6ee7b7" }).setOrigin(0.5).setAlpha(0.78).setDepth(5);
      this.add.text(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y + 82, "HEALTHY TISSUE", {
        ...labelStyle,
        fontSize: "13px",
        color: "#fbcfe8"
      }).setOrigin(0.5).setDepth(8);
      FATTY_POCKETS.forEach((p) => {
        this.add.text(p.x, p.y, p.label.toUpperCase(), { ...labelStyle, fontSize: "11px", color: "#fde68a" }).setOrigin(0.5).setAlpha(0.62).setDepth(5);
      });
    }
    drawStaticVessels() {
      const g = this.vesselGfx;
      g.clear();
      FATTY_POCKETS.forEach((p) => {
        g.fillStyle(16096779, 0.14);
        g.fillEllipse(p.x, p.y, p.rx * 2, p.ry * 2);
        g.lineStyle(2, 16498468, 0.32);
        g.strokeEllipse(p.x, p.y, p.rx * 2, p.ry * 2);
      });
      const strokeLane = (pts, width, color, alpha) => {
        g.lineStyle(width, color, alpha);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          g.lineTo(pts[i].x, pts[i].y);
        }
        g.strokePath();
      };
      BLOOD_LANES.forEach((pts) => {
        strokeLane(pts, 64, 3868440, 0.85);
        strokeLane(pts, 52, 8327472, 0.78);
        strokeLane(pts, 36, 12131400, 0.42);
        strokeLane(pts, 4, 16622767, 0.25);
      });
      g.fillStyle(16478597, 0.18);
      g.fillCircle(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, 82);
      g.lineStyle(2.5, 16622767, 0.48);
      g.strokeCircle(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, 76);
    }
    drawPadsAndSlots() {
      const g = this.padGfx;
      g.clear();
      const placingUnit = this.selectedDeploy !== null && this.selectedDeploy !== "barrier";
      const placingBarrier = this.selectedDeploy === "barrier";
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5.2);
      for (const pad of DEFENSE_PADS) {
        const occupied = Array.from(this.units.values()).some((u) => u.state.padId === pad.id);
        const highlight = placingUnit && !occupied;
        const baseColor = pad.zone === "fatty" ? 16498468 : 3718648;
        g.fillStyle(highlight ? 3003583 : baseColor, highlight ? 0.24 + pulse * 0.16 : 0.12);
        g.fillCircle(pad.x, pad.y, highlight ? 28 + pulse * 3 : 24);
        g.lineStyle(
          highlight ? 2.6 : 1.6,
          highlight ? 6220500 : baseColor,
          highlight ? 0.88 : occupied ? 0.22 : 0.48
        );
        g.strokeCircle(pad.x, pad.y, highlight ? 28 : 24);
        if (!occupied) {
          g.fillStyle(highlight ? 10090212 : baseColor, highlight ? 0.75 : 0.35);
          g.fillCircle(pad.x, pad.y, 4);
        }
      }
      for (const slot of BARRIER_SLOTS) {
        const occupied = Array.from(this.barriers.values()).some((b) => b.state.slotId === slot.id);
        const highlight = placingBarrier && !occupied;
        g.fillStyle(1096065, highlight ? 0.32 + pulse * 0.18 : 0.14);
        g.fillRoundedRect(slot.x - 22, slot.y - 26, 44, 52, 10);
        g.lineStyle(
          highlight ? 3 : 1.8,
          highlight ? 7268279 : 3462041,
          highlight ? 0.95 : occupied ? 0.2 : 0.52
        );
        g.strokeRoundedRect(slot.x - 22, slot.y - 26, 44, 52, 10);
      }
      if (this.inspectedUnitId) {
        const uv = this.units.get(this.inspectedUnitId);
        if (uv) {
          const range = this.getUnitRange(uv.state);
          g.fillStyle(UNIT_CONFIGS[uv.state.type].color, 0.1);
          g.fillCircle(uv.state.x, uv.state.y, range);
          g.lineStyle(2, UNIT_CONFIGS[uv.state.type].color, 0.7);
          g.strokeCircle(uv.state.x, uv.state.y, range);
        }
      }
    }
    drawFlowingBlood() {
      const g = this.flowGfx;
      g.clear();
      for (const m of this.bloodMotes) {
        const sample = this.sampleLane(m.lane, m.dist);
        const nx = -Math.sin(sample.angle) * m.offset;
        const ny = Math.cos(sample.angle) * m.offset;
        g.fillStyle(16478597, m.alpha);
        g.fillCircle(sample.x + nx, sample.y + ny, m.radius);
        g.fillStyle(8917815, m.alpha * 0.8);
        g.fillCircle(sample.x + nx, sample.y + ny, m.radius * 0.45);
      }
      for (let l = 0; l < 2; l++) {
        const total = this.laneTotalLength[l];
        const spacing = 140;
        const shift = this.simTime * 55 % spacing;
        for (let d = shift; d < total - 60; d += spacing) {
          const s = this.sampleLane(l, d);
          const cos = Math.cos(s.angle);
          const sin = Math.sin(s.angle);
          const sz = 7;
          g.lineStyle(2, 16622767, 0.34);
          g.beginPath();
          g.moveTo(s.x - cos * sz - sin * sz, s.y - sin * sz + cos * sz);
          g.lineTo(s.x + cos * sz, s.y + sin * sz);
          g.lineTo(s.x - cos * sz + sin * sz, s.y - sin * sz - cos * sz);
          g.strokePath();
        }
      }
    }
    // --- PUBLIC COMMANDS (called by UI & window.game) ---
    startGame() {
      this.audio?.unlock();
      this.audio?.play("ui");
      this.resetRunState("playing");
      this.drawPadsAndSlots();
      this.ui?.setScreen("playing");
      this.ui?.showToast(
        "Deploy White Blood Cells on glowing pads, then launch Wave 1!",
        "info",
        4e3
      );
      this.syncHUD();
    }
    restartGame() {
      this.startGame();
    }
    setPaused(p) {
      this.paused = p;
    }
    toggleSpeed() {
      this.audio?.unlock();
      this.audio?.play("ui");
      this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
      this.syncHUD();
    }
    selectDeploy(sel) {
      this.audio?.unlock();
      this.audio?.play("ui");
      this.selectedAbility = null;
      this.closeInspector();
      this.selectedDeploy = this.selectedDeploy === sel ? null : sel;
      this.drawPadsAndSlots();
      this.syncHUD();
    }
    selectAbility(ability) {
      this.audio?.unlock();
      if (!ability) {
        this.selectedAbility = null;
        this.syncHUD();
        return;
      }
      if (this.abilityCooldowns[ability] > 0.05) return;
      this.selectedDeploy = null;
      this.closeInspector();
      if (ABILITY_CONFIGS[ability].instant) {
        this.triggerFeverSurge();
        return;
      }
      this.audio?.play("ui");
      this.selectedAbility = this.selectedAbility === ability ? null : ability;
      this.syncHUD();
    }
    cancelAction() {
      this.selectedDeploy = null;
      this.selectedAbility = null;
      this.closeInspector();
      this.drawPadsAndSlots();
      this.syncHUD();
    }
    closeInspector() {
      this.inspectedUnitId = null;
      this.inspectedBarrierId = null;
      this.ui?.hideInspector();
      this.drawPadsAndSlots();
    }
    vaccinateNext() {
      this.audio?.unlock();
      if (this.screen !== "playing") return false;
      if (this.atp < VACCINATE_COST) return false;
      const nextShape = ANTIGEN_ORDER.find((s) => !this.memory[s].trained);
      if (!nextShape) return false;
      this.atp -= VACCINATE_COST;
      this.memory[nextShape].progress = 1;
      this.memory[nextShape].trained = true;
      this.memory[nextShape].vaccinated = true;
      this.score += 120;
      this.audio?.play("memory_swarm");
      this.ui?.showToast(
        `VACCINE TRAINED: ${ANTIGEN_META[nextShape].label} Memory B-Cells ready for instant swarms!`,
        "swarm",
        3800
      );
      const matching = this.pathogens.filter((p) => !p.dead && p.antigen === nextShape);
      if (matching.length > 0) {
        this.launchMemorySwarm(nextShape);
      }
      this.syncHUD();
      return true;
    }
    launchNextWave() {
      this.audio?.unlock();
      if (this.screen !== "playing" || this.waveActive) return;
      if (this.wave >= WAVES.length) return;
      this.wave += 1;
      const def = WAVES[this.wave - 1];
      this.waveActive = true;
      this.seenWaveSwarmBanner.clear();
      this.spawnQueue = [];
      for (const grp of def.groups) {
        const baseDelay = grp.delay ?? 0;
        for (let i = 0; i < grp.count; i++) {
          const lane = grp.lane === "alternate" ? i % 2 : grp.lane;
          this.spawnQueue.push({
            delay: baseDelay + i * grp.interval,
            kind: grp.kind,
            antigen: grp.antigen,
            lane,
            hpScale: grp.hpScale ?? 1,
            speedScale: grp.speedScale ?? 1
          });
        }
      }
      this.spawnQueue.sort((a, b) => a.delay - b.delay);
      this.audio?.play("wave");
      this.ui?.showToast(`Wave ${def.number}: ${def.title} \u2014 ${def.subtitle}`, "info", 4400);
      this.syncHUD();
    }
    upgradeSelected() {
      this.audio?.unlock();
      if (this.inspectedUnitId) {
        const uv = this.units.get(this.inspectedUnitId);
        if (!uv || uv.state.level >= 3) return;
        const cfg = UNIT_CONFIGS[uv.state.type];
        const cost = cfg.upgradeCosts[uv.state.level - 1];
        if (this.atp < cost) return;
        this.atp -= cost;
        uv.state.level = uv.state.level + 1;
        uv.state.totalSpent += cost;
        uv.baseScale = 0.24 + (uv.state.level - 1) * 0.025;
        uv.sprite.setScale(uv.baseScale);
        this.ringBursts.push({
          x: uv.state.x,
          y: uv.state.y,
          radius: 10,
          maxRadius: 56,
          color: cfg.color,
          life: 0.4,
          maxLife: 0.4
        });
        this.audio?.play("place");
        this.ui?.showUnitInspector(uv.state, this.atp);
        this.drawPadsAndSlots();
        this.syncHUD();
        return;
      }
      if (this.inspectedBarrierId) {
        const bv = this.barriers.get(this.inspectedBarrierId);
        if (!bv || bv.state.hp >= bv.state.maxHp - 1) return;
        if (this.atp < BARRIER_REPAIR_COST) return;
        this.atp -= BARRIER_REPAIR_COST;
        bv.state.hp = bv.state.maxHp;
        bv.state.totalSpent += BARRIER_REPAIR_COST;
        this.audio?.play("barrier");
        this.ringBursts.push({
          x: bv.state.x,
          y: bv.state.y,
          radius: 8,
          maxRadius: 46,
          color: 3462041,
          life: 0.35,
          maxLife: 0.35
        });
        this.ui?.showBarrierInspector(bv.state, this.atp);
        this.syncHUD();
      }
    }
    sellSelected() {
      this.audio?.unlock();
      if (this.inspectedUnitId) {
        const uv = this.units.get(this.inspectedUnitId);
        if (!uv) return;
        this.atp += Math.round(uv.state.totalSpent * 0.7);
        uv.sprite.destroy();
        uv.ringGfx.destroy();
        this.units.delete(this.inspectedUnitId);
        this.audio?.play("ui");
        this.closeInspector();
        this.syncHUD();
        return;
      }
      if (this.inspectedBarrierId) {
        const bv = this.barriers.get(this.inspectedBarrierId);
        if (!bv) return;
        this.atp += Math.round(bv.state.totalSpent * 0.65);
        bv.sprite.destroy();
        bv.barGfx.destroy();
        this.barriers.delete(this.inspectedBarrierId);
        this.audio?.play("ui");
        this.closeInspector();
        this.syncHUD();
      }
    }
    // --- POINTER INTERACTION ---
    handleWorldPointerDown(wx, wy) {
      if (this.selectedAbility === "chemical") {
        this.triggerChemicalFlood(wx, wy);
        return;
      }
      if (this.selectedAbility === "lymph") {
        this.triggerLymphDrop(wx, wy);
        return;
      }
      if (this.selectedDeploy === "barrier") {
        const slot = BARRIER_SLOTS.find(
          (s) => import_phaser.default.Math.Distance.Between(wx, wy, s.x, s.y) <= 44
        );
        if (slot) {
          const exists = Array.from(this.barriers.values()).some((b) => b.state.slotId === slot.id);
          if (!exists && this.atp >= BARRIER_COST) {
            this.placeBarrier(slot.id);
            return;
          }
        }
        this.selectedDeploy = null;
        this.drawPadsAndSlots();
        this.syncHUD();
        return;
      }
      if (this.selectedDeploy) {
        const pad = DEFENSE_PADS.find((p) => import_phaser.default.Math.Distance.Between(wx, wy, p.x, p.y) <= 40);
        if (pad) {
          const occupied = Array.from(this.units.values()).some((u) => u.state.padId === pad.id);
          const cfg = UNIT_CONFIGS[this.selectedDeploy];
          if (!occupied && this.atp >= cfg.cost) {
            this.placeUnit(this.selectedDeploy, pad.id);
            return;
          }
        }
        this.selectedDeploy = null;
        this.drawPadsAndSlots();
        this.syncHUD();
        return;
      }
      for (const [id, uv] of this.units.entries()) {
        if (import_phaser.default.Math.Distance.Between(wx, wy, uv.state.x, uv.state.y) <= 36) {
          this.inspectedUnitId = id;
          this.inspectedBarrierId = null;
          this.audio?.play("ui");
          this.ui?.showUnitInspector(uv.state, this.atp);
          this.drawPadsAndSlots();
          return;
        }
      }
      for (const [id, bv] of this.barriers.entries()) {
        if (import_phaser.default.Math.Distance.Between(wx, wy, bv.state.x, bv.state.y) <= 36) {
          this.inspectedBarrierId = id;
          this.inspectedUnitId = null;
          this.audio?.play("ui");
          this.ui?.showBarrierInspector(bv.state, this.atp);
          this.drawPadsAndSlots();
          return;
        }
      }
      this.closeInspector();
    }
    placeUnit(type, padId) {
      const pad = DEFENSE_PADS.find((p) => p.id === padId);
      if (!pad) return;
      const cfg = UNIT_CONFIGS[type];
      this.atp -= cfg.cost;
      const id = `unit_${this.idCounter++}`;
      const state = {
        id,
        type,
        padId,
        x: pad.x,
        y: pad.y,
        level: 1,
        cooldown: 0.1,
        kills: 0,
        totalSpent: cfg.cost,
        scanningAntigen: null
      };
      const baseScale = 0.24;
      const sprite = this.add.image(pad.x, pad.y, cfg.spriteKey).setScale(baseScale).setDepth(14);
      const ringGfx = this.add.graphics().setDepth(15);
      this.units.set(id, { state, sprite, ringGfx, baseScale, pulseTime: Math.random() * 6 });
      this.ringBursts.push({
        x: pad.x,
        y: pad.y,
        radius: 10,
        maxRadius: 48,
        color: cfg.color,
        life: 0.35,
        maxLife: 0.35
      });
      this.audio?.play("place");
      this.selectedDeploy = null;
      this.drawPadsAndSlots();
      this.syncHUD();
    }
    placeBarrier(slotId) {
      const slot = BARRIER_SLOTS.find((s) => s.id === slotId);
      if (!slot) return;
      this.atp -= BARRIER_COST;
      const id = `barrier_${this.idCounter++}`;
      const state = {
        id,
        slotId,
        lane: slot.lane,
        x: slot.x,
        y: slot.y,
        hp: BARRIER_MAX_HP,
        maxHp: BARRIER_MAX_HP,
        totalSpent: BARRIER_COST
      };
      const sprite = this.add.image(slot.x, slot.y, "mucus_barrier").setScale(0.22).setDepth(11);
      const barGfx = this.add.graphics().setDepth(16);
      this.barriers.set(id, { state, sprite, barGfx });
      this.ringBursts.push({
        x: slot.x,
        y: slot.y,
        radius: 8,
        maxRadius: 44,
        color: 3462041,
        life: 0.35,
        maxLife: 0.35
      });
      this.audio?.play("barrier");
      this.selectedDeploy = null;
      this.drawPadsAndSlots();
      this.syncHUD();
    }
    // --- EMERGENCY ABILITIES ---
    triggerFeverSurge() {
      const cfg = ABILITY_CONFIGS.fever;
      this.abilityCooldowns.fever = cfg.cooldown;
      this.feverRemaining = cfg.duration;
      this.audio?.play("fever");
      this.ui?.showToast(
        "FEVER SURGE ACTIVE! White Blood Cells boosted +55%, Pathogens slowed -35%!",
        "fever",
        3500
      );
      this.syncHUD();
    }
    triggerChemicalFlood(wx, wy) {
      const cfg = ABILITY_CONFIGS.chemical;
      this.abilityCooldowns.chemical = cfg.cooldown;
      this.selectedAbility = null;
      this.ringBursts.push({
        x: wx,
        y: wy,
        radius: 14,
        maxRadius: cfg.radius,
        color: 3003583,
        life: 0.6,
        maxLife: 0.6
      });
      this.ringBursts.push({
        x: wx,
        y: wy,
        radius: 8,
        maxRadius: cfg.radius * 0.72,
        color: 10741301,
        life: 0.45,
        maxLife: 0.45
      });
      let hits = 0;
      for (const p of this.pathogens) {
        if (p.dead) continue;
        if (import_phaser.default.Math.Distance.Between(wx, wy, p.x, p.y) <= cfg.radius) {
          p.weakenTimer = Math.max(p.weakenTimer, cfg.duration);
          p.slowTimer = Math.max(p.slowTimer, 2.5);
          this.damagePathogen(p, 85, null);
          hits++;
        }
      }
      this.audio?.play("chemical");
      this.ui?.showToast(
        `CHEMICAL FLOOD! Cytokine burst hit ${hits} pathogen${hits === 1 ? "" : "s"} & weakened armor!`,
        "swarm",
        2800
      );
      this.syncHUD();
    }
    triggerLymphDrop(wx, wy) {
      const cfg = ABILITY_CONFIGS.lymph;
      this.abilityCooldowns.lymph = cfg.cooldown;
      this.selectedAbility = null;
      for (let i = 0; i < 3; i++) {
        const angle = i * Math.PI * 2 / 3;
        const sprite = this.add.image(wx, wy, "bcell").setScale(0.16).setTint(15235577).setDepth(17);
        this.lymphDrones.push({
          centerX: wx,
          centerY: wy,
          angle,
          orbitRadius: 42,
          life: cfg.duration,
          fireCd: 0.15 * i,
          x: wx,
          y: wy,
          sprite
        });
      }
      this.ringBursts.push({
        x: wx,
        y: wy,
        radius: 10,
        maxRadius: 95,
        color: 12616956,
        life: 0.45,
        maxLife: 0.45
      });
      this.audio?.play("lymph");
      this.ui?.showToast("LYMPH NODE DROP! Rapid-response patrol squad deployed!", "info", 2800);
      this.syncHUD();
    }
    // --- SIMULATION LOOP (deterministic stepSimulation used by both update() and window.game.sim) ---
    update(_time, delta) {
      const clamped = Math.min(delta / 1e3, 0.05);
      if (this.screen === "title") {
        this.simTime += clamped;
        this.stepAmbientVisuals(clamped);
        return;
      }
      if (this.paused || this.screen !== "playing") return;
      this.stepSimulation(clamped * this.speedMultiplier);
    }
    stepSimulation(totalSeconds) {
      const fixedDt = 1 / 60;
      let remaining = Math.max(0, totalSeconds);
      while (remaining > 1e-6) {
        const dt = Math.min(fixedDt, remaining);
        this.simTime += dt;
        this.stepAmbientVisuals(dt);
        if (this.screen === "playing") {
          this.stepCooldowns(dt);
          this.stepSpawns(dt);
          this.stepPathogens(dt);
          this.stepUnits(dt);
          this.stepLymphDrones(dt);
          this.stepProjectiles(dt);
          this.stepEffects(dt);
          this.checkWaveComplete();
        }
        remaining -= dt;
      }
      this.renderEffects();
      this.hudSyncAccum += totalSeconds;
      if (this.hudSyncAccum >= 0.12) {
        this.hudSyncAccum = 0;
        this.syncHUD();
      }
    }
    stepAmbientVisuals(dt) {
      if (this.tissueCoreSprite) {
        const s = 0.53 + Math.sin(this.simTime * 2.6) * 0.022;
        this.tissueCoreSprite.setScale(s);
      }
      for (const m of this.bloodMotes) {
        m.dist += m.speed * dt;
        if (m.dist > this.laneTotalLength[m.lane]) {
          m.dist -= this.laneTotalLength[m.lane];
        }
      }
      this.drawFlowingBlood();
      if (this.selectedDeploy) {
        this.drawPadsAndSlots();
      }
    }
    stepCooldowns(dt) {
      if (this.feverRemaining > 0) {
        this.feverRemaining = Math.max(0, this.feverRemaining - dt);
      }
      Object.keys(this.abilityCooldowns).forEach((k) => {
        if (this.abilityCooldowns[k] > 0) {
          this.abilityCooldowns[k] = Math.max(0, this.abilityCooldowns[k] - dt);
        }
      });
      for (const shape of ANTIGEN_ORDER) {
        if (this.memory[shape].swarmCooldown > 0) {
          this.memory[shape].swarmCooldown = Math.max(0, this.memory[shape].swarmCooldown - dt);
        }
      }
    }
    stepSpawns(dt) {
      if (this.spawnQueue.length === 0) return;
      for (const s of this.spawnQueue) {
        s.delay -= dt;
      }
      while (this.spawnQueue.length > 0 && this.spawnQueue[0].delay <= 0) {
        const next = this.spawnQueue.shift();
        this.spawnPathogen(next);
      }
    }
    spawnPathogen(spec) {
      const start = this.sampleLane(spec.lane, 0);
      const isBoss = spec.kind === "boss_virus";
      const isVirus = spec.kind === "virus" || isBoss;
      const baseHp = isBoss ? 860 : isVirus ? 95 : 112;
      const baseSpeed = isBoss ? 40 : isVirus ? 66 : 54;
      const maxHp = Math.round(baseHp * spec.hpScale * (1 + (this.wave - 1) * 0.14));
      const spriteKey = isVirus ? "virus" : "bacteria";
      const scale = isBoss ? 0.36 : isVirus ? 0.21 : 0.22;
      const sprite = this.add.image(start.x, start.y, spriteKey).setScale(scale).setDepth(isBoss ? 14 : 12);
      const badgeGfx = this.add.graphics().setDepth(18);
      const entity = {
        id: `path_${this.idCounter++}`,
        kind: spec.kind,
        antigen: spec.antigen,
        lane: spec.lane,
        pathDist: 0,
        x: start.x,
        y: start.y,
        hp: maxHp,
        maxHp,
        baseSpeed: baseSpeed * spec.speedScale,
        rewardAtp: isBoss ? 90 : isVirus ? 18 : 15,
        scoreValue: isBoss ? 400 : isVirus ? 65 : 45,
        tissueDamage: isBoss ? 5 : 1,
        slowTimer: 0,
        weakenTimer: 0,
        mutatePhase: Math.random() * Math.PI * 2,
        mutationBoostTimer: 0,
        mutationDisruptedTimer: 0,
        sprite,
        badgeGfx,
        dead: false
      };
      this.pathogens.push(entity);
      const mem = this.memory[spec.antigen];
      if (mem.trained && mem.swarmCooldown <= 0) {
        mem.swarmCooldown = 4.2;
        this.launchMemorySwarm(spec.antigen);
        const bannerKey = `${this.wave}_${spec.antigen}`;
        if (!this.seenWaveSwarmBanner.has(bannerKey)) {
          this.seenWaveSwarmBanner.add(bannerKey);
          this.ui?.showToast(
            `SECONDARY EXPOSURE! ${ANTIGEN_META[spec.antigen].label} Memory B-Cells launch instant antibody swarm!`,
            "swarm",
            3400
          );
        }
      }
    }
    launchMemorySwarm(shape) {
      const targets = this.pathogens.filter((p) => !p.dead && p.antigen === shape);
      if (targets.length === 0) return;
      this.audio?.play("memory_swarm", 300);
      const bcells = Array.from(this.units.values()).filter((u) => u.state.type === "bcell");
      const origins = bcells.length > 0 ? bcells.map((b) => ({ x: b.state.x, y: b.state.y })) : [{ x: TISSUE_CORE_POS.x - 45, y: TISSUE_CORE_POS.y }];
      const swarmCount = Math.min(8, Math.max(4, targets.length * 2));
      for (let i = 0; i < swarmCount; i++) {
        const origin = origins[i % origins.length];
        const tgt = targets[i % targets.length];
        const ang = Math.atan2(tgt.y - origin.y, tgt.x - origin.x) + (i - swarmCount / 2) * 0.18;
        this.spawnProjectile({
          x: origin.x,
          y: origin.y,
          angle: ang,
          speed: 440,
          damage: 44,
          targetId: tgt.id,
          kind: "antibody",
          antigen: shape,
          isMemorySwarm: true
        });
      }
      origins.forEach((o) => {
        this.ringBursts.push({
          x: o.x,
          y: o.y,
          radius: 10,
          maxRadius: 72,
          color: ANTIGEN_META[shape].colorNum,
          life: 0.45,
          maxLife: 0.45
        });
      });
    }
    stepPathogens(dt) {
      for (const p of this.pathogens) {
        if (p.dead) continue;
        if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - dt);
        if (p.weakenTimer > 0) p.weakenTimer = Math.max(0, p.weakenTimer - dt);
        if (p.mutationDisruptedTimer > 0) {
          p.mutationDisruptedTimer = Math.max(0, p.mutationDisruptedTimer - dt);
        }
        const isVirus = p.kind === "virus" || p.kind === "boss_virus";
        if (isVirus) {
          p.mutatePhase += dt * 3.8;
          if (p.mutationDisruptedTimer <= 0 && Math.sin(p.mutatePhase * 0.45) > 0.88) {
            p.mutationBoostTimer = 0.6;
          }
          if (p.mutationBoostTimer > 0) p.mutationBoostTimer = Math.max(0, p.mutationBoostTimer - dt);
        }
        let speedMult = 1;
        if (this.feverRemaining > 0) speedMult *= 0.65;
        if (p.slowTimer > 0) speedMult *= 0.55;
        if (p.mutationBoostTimer > 0 && p.mutationDisruptedTimer <= 0) speedMult *= 1.32;
        for (const pocket of FATTY_POCKETS) {
          const dx = (p.x - pocket.x) / (pocket.rx + 42);
          const dy = (p.y - pocket.y) / (pocket.ry + 42);
          if (dx * dx + dy * dy <= 1) {
            speedMult *= 0.88;
            break;
          }
        }
        for (const [bId, bv] of this.barriers.entries()) {
          if (import_phaser.default.Math.Distance.Between(p.x, p.y, bv.state.x, bv.state.y) <= 36) {
            speedMult *= 0.42;
            bv.state.hp -= (p.kind === "boss_virus" ? 24 : 9) * dt;
            if (bv.state.hp <= 0) {
              bv.sprite.destroy();
              bv.barGfx.destroy();
              this.barriers.delete(bId);
              if (this.inspectedBarrierId === bId) this.closeInspector();
              this.drawPadsAndSlots();
            }
            break;
          }
        }
        p.pathDist += p.baseSpeed * speedMult * dt;
        const sample = this.sampleLane(p.lane, p.pathDist);
        p.x = sample.x;
        p.y = sample.y;
        p.sprite.setPosition(p.x, p.y);
        if (isVirus) {
          p.sprite.setRotation(this.simTime * 1.4 + p.mutatePhase * 0.25);
        } else {
          p.sprite.setRotation(sample.angle + Math.sin(this.simTime * 10 + p.mutatePhase) * 0.12);
        }
        this.drawPathogenOverlays(p);
        if (sample.done) {
          p.dead = true;
          p.sprite.destroy();
          p.badgeGfx.destroy();
          this.lives = Math.max(0, this.lives - p.tissueDamage);
          this.audio?.play("hit_tissue", 120);
          this.ringBursts.push({
            x: TISSUE_CORE_POS.x,
            y: TISSUE_CORE_POS.y,
            radius: 18,
            maxRadius: 96,
            color: 16007006,
            life: 0.45,
            maxLife: 0.45
          });
          if (this.lives <= 0) {
            this.triggerEndScreen("gameover");
            return;
          }
        }
      }
      for (const bv of this.barriers.values()) {
        const g = bv.barGfx;
        g.clear();
        const pct = Math.max(0, bv.state.hp / bv.state.maxHp);
        g.fillStyle(988970, 0.8);
        g.fillRect(bv.state.x - 20, bv.state.y - 30, 40, 5);
        g.fillStyle(pct > 0.4 ? 3462041 : 16478597, 1);
        g.fillRect(bv.state.x - 19, bv.state.y - 29, 38 * pct, 3);
      }
      this.pathogens = this.pathogens.filter((p) => !p.dead);
    }
    drawPathogenOverlays(p) {
      const g = p.badgeGfx;
      g.clear();
      const isVirus = p.kind === "virus" || p.kind === "boss_virus";
      const meta = ANTIGEN_META[p.antigen];
      if (isVirus) {
        const auraR = (p.kind === "boss_virus" ? 46 : 27) + Math.sin(p.mutatePhase * 2) * 4;
        const auraColor = p.mutationDisruptedTimer > 0 ? 3718648 : 14239471;
        g.lineStyle(2, auraColor, 0.42);
        g.strokeCircle(p.x, p.y, auraR);
        const rippleFrac = (this.simTime * 1.1 + p.mutatePhase) % 1;
        g.lineStyle(1.6, 16478597, (1 - rippleFrac) * 0.55);
        g.strokeCircle(p.x, p.y, auraR * (0.75 + rippleFrac * 0.75));
      }
      if (p.weakenTimer > 0) {
        g.lineStyle(2, 3003583, 0.65);
        g.strokeCircle(p.x, p.y, 24);
      }
      const bx = p.x + (p.kind === "boss_virus" ? 24 : 15);
      const by = p.y - (p.kind === "boss_virus" ? 26 : 16);
      g.fillStyle(988970, 0.88);
      g.fillCircle(bx, by, 10);
      g.lineStyle(1.6, meta.colorNum, 0.95);
      g.strokeCircle(bx, by, 10);
      this.drawAntigenShape(g, p.antigen, bx, by, 6, meta.colorNum);
      const barW = p.kind === "boss_virus" ? 54 : 32;
      const barY = p.y + (p.kind === "boss_virus" ? 38 : 22);
      const pct = Math.max(0, p.hp / p.maxHp);
      g.fillStyle(988970, 0.82);
      g.fillRect(p.x - barW / 2, barY, barW, 5);
      g.fillStyle(pct > 0.5 ? 4906624 : pct > 0.25 ? 16498468 : 16478597, 1);
      g.fillRect(p.x - barW / 2 + 1, barY + 1, (barW - 2) * pct, 3);
    }
    drawAntigenShape(g, shape, x, y, r, color) {
      g.fillStyle(color, 1);
      if (shape === "circle") {
        g.fillCircle(x, y, r * 0.85);
        return;
      }
      if (shape === "triangle") {
        g.fillTriangle(x, y - r, x + r * 0.92, y + r * 0.78, x - r * 0.92, y + r * 0.78);
        return;
      }
      if (shape === "hexagon") {
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i - Math.PI / 2;
          const px = x + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillPath();
        return;
      }
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 1.05 : r * 0.48;
        const a = Math.PI / 5 * i - Math.PI / 2;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fillPath();
    }
    getUnitRange(u) {
      const cfg = UNIT_CONFIGS[u.type];
      return cfg.range * (1 + (u.level - 1) * 0.12);
    }
    getUnitDamage(u) {
      const cfg = UNIT_CONFIGS[u.type];
      return cfg.damage * (1 + (u.level - 1) * 0.42);
    }
    stepUnits(dt) {
      const feverBoost = this.feverRemaining > 0 ? 1.55 : 1;
      for (const uv of this.units.values()) {
        const u = uv.state;
        uv.pulseTime += dt * 3.4;
        const breath = 1 + Math.sin(uv.pulseTime) * 0.04;
        uv.sprite.setScale(uv.baseScale * breath);
        const g = uv.ringGfx;
        g.clear();
        for (let i = 0; i < u.level; i++) {
          const px = u.x + (i - (u.level - 1) / 2) * 9;
          g.fillStyle(16639626, 0.95);
          g.fillCircle(px, u.y + 27, 2.8);
        }
        const range = this.getUnitRange(u);
        const inRange = this.pathogens.filter(
          (p) => !p.dead && import_phaser.default.Math.Distance.Between(u.x, u.y, p.x, p.y) <= range
        );
        u.scanningAntigen = null;
        if (inRange.length === 0) {
          u.cooldown = Math.max(0, u.cooldown - dt * feverBoost);
          continue;
        }
        let target;
        if (u.type === "tcell") {
          const viruses = inRange.filter((p) => p.kind === "virus" || p.kind === "boss_virus");
          const pool = viruses.length > 0 ? viruses : inRange;
          target = pool.reduce((best, cur) => cur.pathDist > best.pathDist ? cur : best, pool[0]);
        } else if (u.type === "macrophage") {
          const bacteria = inRange.filter((p) => p.kind === "bacteria");
          const pool = bacteria.length > 0 ? bacteria : inRange;
          target = pool.reduce((best, cur) => cur.pathDist > best.pathDist ? cur : best, pool[0]);
        } else {
          const trainedTargets = inRange.filter((p) => this.memory[p.antigen].trained);
          const pool = trainedTargets.length > 0 ? trainedTargets : inRange;
          target = pool.reduce((best, cur) => cur.pathDist > best.pathDist ? cur : best, pool[0]);
        }
        const angleToTarget = Math.atan2(target.y - u.y, target.x - u.x);
        uv.sprite.setRotation(angleToTarget);
        if (u.type === "bcell") {
          const untrainedTarget = inRange.find((p) => !this.memory[p.antigen].trained);
          if (untrainedTarget) {
            const shape = untrainedTarget.antigen;
            u.scanningAntigen = shape;
            const mem = this.memory[shape];
            const scanRate = 1 / IDENTIFY_SECONDS * (1 + (u.level - 1) * 0.25) * feverBoost;
            mem.progress = Math.min(1, mem.progress + scanRate * dt);
            const meta = ANTIGEN_META[shape];
            g.lineStyle(3.5, meta.colorNum, 0.92);
            g.beginPath();
            g.arc(u.x, u.y, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * mem.progress, false);
            g.strokePath();
            this.beams.push({
              x1: u.x,
              y1: u.y,
              x2: untrainedTarget.x,
              y2: untrainedTarget.y,
              color: meta.colorNum,
              width: 2,
              life: 0.05,
              maxLife: 0.05
            });
            if (mem.progress >= 1 && !mem.trained) {
              mem.trained = true;
              this.score += 150;
              this.ui?.showToast(
                `ANTIGEN IDENTIFIED! ${meta.label} Memory B-Cells unlocked \u2014 firing custom antibodies!`,
                "swarm",
                3600
              );
              this.launchMemorySwarm(shape);
            }
          }
        }
        u.cooldown -= dt * feverBoost;
        if (u.cooldown > 0) continue;
        const cfg = UNIT_CONFIGS[u.type];
        const baseDmg = this.getUnitDamage(u);
        u.cooldown = 1 / (cfg.fireRate * (1 + (u.level - 1) * 0.14));
        if (u.type === "macrophage") {
          const mult = target.kind === "bacteria" ? 2.2 : 1;
          this.damagePathogen(target, baseDmg * mult, u);
          for (const other of inRange) {
            if (other.id !== target.id && !other.dead && import_phaser.default.Math.Distance.Between(target.x, target.y, other.x, other.y) <= 44) {
              this.damagePathogen(other, baseDmg * 0.5, u);
            }
          }
          this.beams.push({
            x1: u.x,
            y1: u.y,
            x2: target.x,
            y2: target.y,
            color: 3718648,
            width: 7,
            life: 0.14,
            maxLife: 0.14
          });
          this.ringBursts.push({
            x: target.x,
            y: target.y,
            radius: 6,
            maxRadius: 30,
            color: 8246268,
            life: 0.22,
            maxLife: 0.22
          });
          this.audio?.play("engulf", 120);
        } else if (u.type === "bcell") {
          const isTrained = this.memory[target.antigen].trained;
          this.spawnProjectile({
            x: u.x,
            y: u.y,
            angle: angleToTarget,
            speed: isTrained ? 410 : 280,
            damage: isTrained ? baseDmg * 2.5 : baseDmg * 0.65,
            targetId: target.id,
            kind: isTrained ? "antibody" : "generic",
            antigen: isTrained ? target.antigen : null,
            isMemorySwarm: false
          });
          this.audio?.play("antibody", 110);
        } else if (u.type === "tcell") {
          const isVirus = target.kind === "virus" || target.kind === "boss_virus";
          const mult = isVirus ? 2.5 : 0.9;
          if (isVirus) {
            target.mutationDisruptedTimer = 3;
          }
          this.damagePathogen(target, baseDmg * mult, u);
          this.beams.push({
            x1: u.x,
            y1: u.y,
            x2: target.x,
            y2: target.y,
            color: 15235577,
            width: 4.5,
            life: 0.13,
            maxLife: 0.13
          });
          this.ringBursts.push({
            x: target.x,
            y: target.y,
            radius: 5,
            maxRadius: 24,
            color: 15772668,
            life: 0.18,
            maxLife: 0.18
          });
          this.audio?.play("tcell", 100);
        }
      }
    }
    stepLymphDrones(dt) {
      for (const d of this.lymphDrones) {
        d.life -= dt;
        d.angle += dt * 3.2;
        d.x = d.centerX + Math.cos(d.angle) * d.orbitRadius;
        d.y = d.centerY + Math.sin(d.angle) * d.orbitRadius;
        d.sprite.setPosition(d.x, d.y);
        d.sprite.setRotation(d.angle);
        d.fireCd -= dt;
        if (d.fireCd <= 0) {
          const tgt = this.pathogens.find(
            (p) => !p.dead && import_phaser.default.Math.Distance.Between(d.x, d.y, p.x, p.y) <= 175
          );
          if (tgt) {
            d.fireCd = 0.42;
            this.spawnProjectile({
              x: d.x,
              y: d.y,
              angle: Math.atan2(tgt.y - d.y, tgt.x - d.x),
              speed: 420,
              damage: 26,
              targetId: tgt.id,
              kind: "lymph",
              antigen: null,
              isMemorySwarm: false
            });
          }
        }
      }
      for (const d of this.lymphDrones) {
        if (d.life <= 0) d.sprite.destroy();
      }
      this.lymphDrones = this.lymphDrones.filter((d) => d.life > 0);
    }
    spawnProjectile(opts) {
      const gfx = this.add.graphics().setDepth(20);
      this.projectiles.push({
        x: opts.x,
        y: opts.y,
        vx: Math.cos(opts.angle) * opts.speed,
        vy: Math.sin(opts.angle) * opts.speed,
        speed: opts.speed,
        damage: opts.damage,
        targetId: opts.targetId,
        kind: opts.kind,
        antigen: opts.antigen,
        isMemorySwarm: opts.isMemorySwarm,
        life: 2.4,
        gfx
      });
    }
    stepProjectiles(dt) {
      for (const pr of this.projectiles) {
        pr.life -= dt;
        let target = pr.targetId ? this.pathogens.find((p) => p.id === pr.targetId && !p.dead) : null;
        if (!target && pr.kind === "antibody" && pr.antigen) {
          target = this.pathogens.find((p) => !p.dead && p.antigen === pr.antigen) ?? null;
          pr.targetId = target?.id ?? null;
        }
        if (target) {
          const dx = target.x - pr.x;
          const dy = target.y - pr.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 20) {
            this.damagePathogen(target, pr.damage, null);
            this.ringBursts.push({
              x: target.x,
              y: target.y,
              radius: 4,
              maxRadius: pr.isMemorySwarm ? 26 : 18,
              color: pr.antigen ? ANTIGEN_META[pr.antigen].colorNum : 6220500,
              life: 0.2,
              maxLife: 0.2
            });
            pr.life = 0;
            continue;
          }
          const desiredVx = dx / dist * pr.speed;
          const desiredVy = dy / dist * pr.speed;
          const turn = Math.min(1, dt * 11);
          pr.vx += (desiredVx - pr.vx) * turn;
          pr.vy += (desiredVy - pr.vy) * turn;
        }
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        const g = pr.gfx;
        g.clear();
        const ang = Math.atan2(pr.vy, pr.vx);
        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        if (pr.kind === "antibody" && pr.antigen) {
          const col = ANTIGEN_META[pr.antigen].colorNum;
          g.lineStyle(2.8, pr.isMemorySwarm ? 16639626 : 16777215, 0.95);
          g.beginPath();
          g.moveTo(pr.x - cos * 9, pr.y - sin * 9);
          g.lineTo(pr.x, pr.y);
          g.moveTo(pr.x, pr.y);
          g.lineTo(pr.x + cos * 7 - sin * 6, pr.y + sin * 7 + cos * 6);
          g.moveTo(pr.x, pr.y);
          g.lineTo(pr.x + cos * 7 + sin * 6, pr.y + sin * 7 - cos * 6);
          g.strokePath();
          this.drawAntigenShape(g, pr.antigen, pr.x + cos * 9, pr.y + sin * 9, 4.5, col);
        } else {
          const col = pr.kind === "lymph" ? 15235577 : 10090212;
          g.fillStyle(col, 0.92);
          g.fillCircle(pr.x, pr.y, 4.5);
        }
      }
      for (const pr of this.projectiles) {
        if (pr.life <= 0) pr.gfx.destroy();
      }
      this.projectiles = this.projectiles.filter((pr) => pr.life > 0);
    }
    damagePathogen(p, rawDmg, attacker) {
      if (p.dead) return;
      const mult = p.weakenTimer > 0 ? 1.35 : 1;
      p.hp -= rawDmg * mult;
      p.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
      this.time.delayedCall(65, () => {
        if (!p.dead && p.sprite?.scene) {
          p.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      });
      if (p.hp <= 0) {
        p.dead = true;
        p.sprite.destroy();
        p.badgeGfx.destroy();
        this.atp += p.rewardAtp;
        this.score += p.scoreValue;
        if (attacker) attacker.kills += 1;
        this.ringBursts.push({
          x: p.x,
          y: p.y,
          radius: 8,
          maxRadius: p.kind === "boss_virus" ? 70 : 34,
          color: ANTIGEN_META[p.antigen].colorNum,
          life: 0.32,
          maxLife: 0.32
        });
      }
    }
    stepEffects(dt) {
      for (const b of this.beams) b.life -= dt;
      this.beams = this.beams.filter((b) => b.life > 0);
      for (const r of this.ringBursts) {
        r.life -= dt;
        const t = 1 - Math.max(0, r.life / r.maxLife);
        r.radius = r.maxRadius * t;
      }
      this.ringBursts = this.ringBursts.filter((r) => r.life > 0);
    }
    renderEffects() {
      const g = this.fxGfx;
      g.clear();
      for (const b of this.beams) {
        const a = Math.max(0, b.life / b.maxLife);
        g.lineStyle(b.width, b.color, a * 0.9);
        g.beginPath();
        g.moveTo(b.x1, b.y1);
        g.lineTo(b.x2, b.y2);
        g.strokePath();
      }
      for (const r of this.ringBursts) {
        const a = Math.max(0, r.life / r.maxLife);
        g.lineStyle(3, r.color, a * 0.85);
        g.strokeCircle(r.x, r.y, r.radius);
        g.fillStyle(r.color, a * 0.14);
        g.fillCircle(r.x, r.y, r.radius);
      }
      const fg = this.feverOverlayGfx;
      fg.clear();
      if (this.feverRemaining > 0) {
        const pulse = 0.09 + 0.05 * Math.sin(this.simTime * 7);
        fg.fillStyle(16347926, pulse);
        fg.fillRect(-200, -200, WORLD_WIDTH + 400, WORLD_HEIGHT + 400);
      }
    }
    checkWaveComplete() {
      if (!this.waveActive) return;
      if (this.spawnQueue.length > 0 || this.pathogens.length > 0) return;
      this.waveActive = false;
      const def = WAVES[this.wave - 1];
      this.atp += def.rewardAtp;
      this.score += 100 * this.wave;
      this.onSaveProgress?.({
        highScore: this.score,
        bestWave: this.wave
      });
      if (this.wave >= WAVES.length) {
        this.triggerEndScreen("victory");
        return;
      }
      this.audio?.play("wave");
      this.ui?.showToast(
        `Wave ${this.wave} Cleared! +${def.rewardAtp} ATP \u2014 Upgrade cells, Vaccinate, or Launch Wave ${this.wave + 1}!`,
        "info",
        4e3
      );
      this.syncHUD();
    }
    triggerEndScreen(outcome) {
      this.screen = outcome;
      this.waveActive = false;
      const trainedCount = ANTIGEN_ORDER.filter((s) => this.memory[s].trained).length;
      this.onSaveProgress?.({
        highScore: this.score,
        bestWave: this.wave,
        victories: outcome === "victory" ? 1 : 0
      });
      const summary = outcome === "victory" ? `You neutralized all ${WAVES.length} pathogen waves with ${this.lives}/${STARTING_HEALTH} tissue integrity, ${trainedCount}/4 Memory B-Cell strains trained, and a final score of ${this.score}!` : `Reached Wave ${this.wave}/${WAVES.length} with ${trainedCount}/4 Memory B-Cell strains trained and a score of ${this.score}. Tip: Place Mucus Walls in capillaries & Vaccinate early!`;
      this.ui?.setScreen(outcome, summary);
      this.syncHUD();
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        maxLives: STARTING_HEALTH,
        atp: this.atp,
        wave: this.wave,
        totalWaves: WAVES.length,
        waveActive: this.waveActive,
        speedMultiplier: this.speedMultiplier,
        feverRemaining: this.feverRemaining,
        trainedAntigens: ANTIGEN_ORDER.filter((s) => this.memory?.[s]?.trained),
        unitCount: this.units.size,
        barrierCount: this.barriers.size,
        pathogenCount: this.pathogens.length,
        player: { x: TISSUE_CORE_POS.x, y: TISSUE_CORE_POS.y }
      };
    }
    syncHUD() {
      if (!this.ui) return;
      this.ui.updateHUD(
        this.getSnapshot(),
        this.memory,
        this.abilityCooldowns,
        this.selectedDeploy,
        this.selectedAbility
      );
      if (this.inspectedUnitId) {
        const uv = this.units.get(this.inspectedUnitId);
        if (uv) this.ui.showUnitInspector(uv.state, this.atp);
      } else if (this.inspectedBarrierId) {
        const bv = this.barriers.get(this.inspectedBarrierId);
        if (bv) this.ui.showBarrierInspector(bv.state, this.atp);
      }
    }
  };

  // src/ui.ts
  var GameUI = class {
    callbacks;
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    endOverlay = document.getElementById("end-overlay");
    titleRecord = document.getElementById("title-record");
    endBadge = document.getElementById("end-badge");
    endTitle = document.getElementById("end-title");
    endSummary = document.getElementById("end-summary");
    healthEl = document.getElementById("hud-health");
    atpEl = document.getElementById("hud-atp");
    waveEl = document.getElementById("hud-wave");
    scoreEl = document.getElementById("hud-score");
    btnWave = document.getElementById("btn-wave");
    btnVaccinate = document.getElementById("btn-vaccinate");
    vaccinateCostEl = document.getElementById("vaccinate-cost");
    btnSpeed = document.getElementById("btn-speed");
    btnMute = document.getElementById("btn-mute");
    toastContainer = document.getElementById("toast-container");
    actionHint = document.getElementById("action-hint");
    actionHintText = document.getElementById("action-hint-text");
    inspectorCard = document.getElementById("inspector-card");
    inspTitle = document.getElementById("insp-title");
    inspStats = document.getElementById("insp-stats");
    inspUpgrade = document.getElementById("insp-upgrade");
    inspSell = document.getElementById("insp-sell");
    unitButtons = /* @__PURE__ */ new Map();
    abilityButtons = /* @__PURE__ */ new Map();
    memorySlots = /* @__PURE__ */ new Map();
    isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindElements();
    }
    bindElements() {
      document.getElementById("btn-start-game")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.callbacks.onStartGame();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (!this.titleOverlay.classList.contains("hidden")) {
          this.callbacks.onStartGame();
        }
      });
      document.getElementById("btn-restart-game")?.addEventListener("click", () => {
        this.callbacks.onRestartGame();
      });
      this.btnWave.addEventListener("click", () => this.callbacks.onLaunchWave());
      this.btnVaccinate.addEventListener("click", () => this.callbacks.onVaccinate());
      this.btnSpeed.addEventListener("click", () => this.callbacks.onToggleSpeed());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      document.getElementById("btn-cancel-action")?.addEventListener("click", () => {
        this.callbacks.onCancelAction();
      });
      document.getElementById("insp-close")?.addEventListener("click", () => {
        this.callbacks.onCloseInspector();
      });
      this.inspUpgrade.addEventListener("click", () => this.callbacks.onUpgradeSelected());
      this.inspSell.addEventListener("click", () => this.callbacks.onSellSelected());
      document.querySelectorAll(".unit-card").forEach((btn) => {
        const unit = btn.dataset.unit;
        this.unitButtons.set(unit, btn);
        btn.addEventListener("click", () => this.callbacks.onSelectDeploy(unit));
      });
      document.querySelectorAll(".ability-btn").forEach((btn) => {
        const ability = btn.dataset.ability;
        this.abilityButtons.set(ability, btn);
        btn.addEventListener("click", () => this.callbacks.onSelectAbility(ability));
      });
      document.querySelectorAll(".memory-slot").forEach((slot) => {
        const antigen = slot.dataset.antigen;
        this.memorySlots.set(antigen, slot);
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.repeat) return;
        if (!this.titleOverlay.classList.contains("hidden")) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.callbacks.onStartGame();
          }
          return;
        }
        if (ev.key === "1") this.callbacks.onSelectDeploy("barrier");
        else if (ev.key === "2") this.callbacks.onSelectDeploy("macrophage");
        else if (ev.key === "3") this.callbacks.onSelectDeploy("bcell");
        else if (ev.key === "4") this.callbacks.onSelectDeploy("tcell");
        else if (ev.key.toLowerCase() === "q") this.callbacks.onSelectAbility("fever");
        else if (ev.key.toLowerCase() === "w") this.callbacks.onSelectAbility("chemical");
        else if (ev.key.toLowerCase() === "e") this.callbacks.onSelectAbility("lymph");
        else if (ev.key.toLowerCase() === "v") this.callbacks.onVaccinate();
        else if (ev.key === " ") {
          ev.preventDefault();
          this.callbacks.onLaunchWave();
        } else if (ev.key === "Escape") {
          this.callbacks.onCancelAction();
        }
      });
    }
    setRecord(record) {
      if (record.highScore > 0) {
        this.titleRecord.textContent = `Best Score: ${record.highScore}  \u2022  Best Wave: ${record.bestWave}/${WAVES.length}`;
      } else {
        this.titleRecord.textContent = "";
      }
      this.updateMute(record.muted);
    }
    updateMute(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
      this.btnMute.classList.toggle("active", !muted);
    }
    setScreen(screen, summaryText = "") {
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudRoot.classList.toggle("hidden", screen !== "playing");
      const isEnd = screen === "gameover" || screen === "victory";
      this.endOverlay.classList.toggle("hidden", !isEnd);
      if (isEnd) {
        this.hideInspector();
        this.setActionHint(null);
        if (screen === "victory") {
          this.endBadge.textContent = "Body Tissues Protected";
          this.endTitle.textContent = "IMMUNITY ACHIEVED!";
        } else {
          this.endBadge.textContent = "Infection Overwhelmed Tissue";
          this.endTitle.textContent = "TISSUE COMPROMISED";
        }
        this.endSummary.textContent = summaryText;
      }
    }
    updateHUD(snap, memory, abilityCooldowns, selectedDeploy, selectedAbility) {
      this.healthEl.textContent = `${Math.max(0, Math.ceil(snap.lives))}/${snap.maxLives}`;
      this.atpEl.textContent = `${Math.floor(snap.atp)}`;
      this.waveEl.textContent = `${snap.wave}/${snap.totalWaves}`;
      this.scoreEl.textContent = `${snap.score}`;
      this.btnSpeed.textContent = `${snap.speedMultiplier}x`;
      this.btnSpeed.classList.toggle("active", snap.speedMultiplier === 2);
      if (snap.wave >= snap.totalWaves && !snap.waveActive) {
        this.btnWave.disabled = true;
        this.btnWave.textContent = "All Waves Clear";
      } else if (snap.waveActive) {
        this.btnWave.disabled = true;
        this.btnWave.textContent = `Wave ${snap.wave} Active`;
      } else {
        this.btnWave.disabled = false;
        this.btnWave.textContent = `Launch Wave ${snap.wave + 1}`;
      }
      let hasUntrained = false;
      for (const shape of ANTIGEN_ORDER) {
        const m = memory[shape];
        const slot = this.memorySlots.get(shape);
        if (!slot) continue;
        if (!m.trained) hasUntrained = true;
        slot.classList.toggle("trained", m.trained);
        slot.classList.toggle("scanning", !m.trained && m.progress > 0.01);
        const pctEl = slot.querySelector(".scan-pct");
        if (pctEl) {
          pctEl.textContent = `${Math.min(99, Math.floor(m.progress * 100))}%`;
        }
      }
      this.btnVaccinate.disabled = !hasUntrained || snap.atp < VACCINATE_COST;
      this.vaccinateCostEl.textContent = hasUntrained ? `${VACCINATE_COST} ATP` : "ALL READY";
      const costs = {
        barrier: BARRIER_COST,
        macrophage: UNIT_CONFIGS.macrophage.cost,
        bcell: UNIT_CONFIGS.bcell.cost,
        tcell: UNIT_CONFIGS.tcell.cost
      };
      this.unitButtons.forEach((btn, key) => {
        btn.classList.toggle("selected", selectedDeploy === key);
        btn.classList.toggle("unaffordable", snap.atp < costs[key]);
      });
      Object.keys(ABILITY_CONFIGS).forEach((ab) => {
        const btn = this.abilityButtons.get(ab);
        if (!btn) return;
        const cd = abilityCooldowns[ab];
        const onCd = cd > 0.05;
        btn.disabled = onCd;
        btn.classList.toggle("on-cd", onCd);
        btn.classList.toggle("selected", selectedAbility === ab);
        const cdEl = btn.querySelector(".ability-cd");
        if (cdEl && onCd) {
          cdEl.textContent = `${Math.ceil(cd)}s`;
        }
      });
      const verb = this.isTouch ? "Tap" : "Click";
      if (selectedDeploy === "barrier") {
        this.setActionHint(`${verb} a Narrow Capillary slot on the vessel to place a Mucus Wall`);
      } else if (selectedDeploy) {
        const cfg = UNIT_CONFIGS[selectedDeploy];
        this.setActionHint(`${verb} any glowing tissue pad to deploy ${cfg.name} (${cfg.cost} ATP)`);
      } else if (selectedAbility === "chemical") {
        this.setActionHint(`${verb} anywhere on the bloodstream to unleash Chemical Flood`);
      } else if (selectedAbility === "lymph") {
        this.setActionHint(`${verb} a vessel zone to drop the Lymph Node Patrol Squad`);
      } else {
        this.setActionHint(null);
      }
    }
    setActionHint(text) {
      if (!text) {
        this.actionHint.classList.remove("visible");
        return;
      }
      this.actionHintText.textContent = text;
      this.actionHint.classList.add("visible");
    }
    showUnitInspector(unit, currentAtp) {
      const cfg = UNIT_CONFIGS[unit.type];
      const dmg = Math.round(cfg.damage * (1 + (unit.level - 1) * 0.42));
      const range = Math.round(cfg.range * (1 + (unit.level - 1) * 0.12));
      const refund = Math.round(unit.totalSpent * 0.7);
      this.inspTitle.textContent = `${cfg.name} Lv.${unit.level}`;
      this.inspStats.innerHTML = `${cfg.role}<br>Power: <strong>${dmg}</strong> \u2022 Range: <strong>${range}</strong> \u2022 Neutralized: <strong>${unit.kills}</strong>`;
      if (unit.level < 3) {
        const upCost = cfg.upgradeCosts[unit.level - 1];
        this.inspUpgrade.textContent = `Upgrade (${upCost})`;
        this.inspUpgrade.disabled = currentAtp < upCost;
      } else {
        this.inspUpgrade.textContent = "MAX LEVEL";
        this.inspUpgrade.disabled = true;
      }
      this.inspSell.textContent = `Recycle (+${refund})`;
      this.inspectorCard.classList.add("visible");
    }
    showBarrierInspector(barrier, currentAtp) {
      const hpPct = Math.round(barrier.hp / barrier.maxHp * 100);
      const refund = Math.round(barrier.totalSpent * 0.65);
      this.inspTitle.textContent = "Skin & Mucus Wall";
      this.inspStats.innerHTML = `Innate Barrier \u2014 Slows pathogens by 55% and absorbs hits.<br>Integrity: <strong>${Math.ceil(barrier.hp)}/${barrier.maxHp} (${hpPct}%)</strong>`;
      if (barrier.hp < barrier.maxHp - 1) {
        this.inspUpgrade.textContent = `Repair (${BARRIER_REPAIR_COST})`;
        this.inspUpgrade.disabled = currentAtp < BARRIER_REPAIR_COST;
      } else {
        this.inspUpgrade.textContent = "FULL INTEGRITY";
        this.inspUpgrade.disabled = true;
      }
      this.inspSell.textContent = `Remove (+${refund})`;
      this.inspectorCard.classList.add("visible");
    }
    hideInspector() {
      this.inspectorCard.classList.remove("visible");
    }
    showToast(message, variant = "info", durationMs = 3400) {
      while (this.toastContainer.children.length >= 1) {
        this.toastContainer.firstElementChild?.remove();
      }
      const el = document.createElement("div");
      el.className = `edu-toast ${variant}`;
      el.textContent = message;
      this.toastContainer.appendChild(el);
      window.setTimeout(() => {
        el.remove();
      }, durationMs);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    let record = await loadRecord();
    const audio = new AudioManager(record.muted);
    const scene = new GameScene();
    const ui = new GameUI({
      onStartGame: () => scene.startGame(),
      onRestartGame: () => scene.restartGame(),
      onLaunchWave: () => scene.launchNextWave(),
      onSelectDeploy: (sel) => scene.selectDeploy(sel),
      onSelectAbility: (ab) => scene.selectAbility(ab),
      onVaccinate: () => scene.vaccinateNext(),
      onToggleSpeed: () => scene.toggleSpeed(),
      onToggleMute: () => {
        audio.unlock();
        const muted = audio.toggleMute();
        ui.updateMute(muted);
        record = { ...record, muted };
        void saveRecord(record);
      },
      onCancelAction: () => scene.cancelAction(),
      onUpgradeSelected: () => scene.upgradeSelected(),
      onSellSelected: () => scene.sellSelected(),
      onCloseInspector: () => scene.closeInspector()
    });
    ui.setRecord(record);
    scene.attachServices(audio, ui, (partial) => {
      record = {
        ...record,
        highScore: Math.max(record.highScore, partial.highScore ?? 0),
        bestWave: Math.max(record.bestWave, partial.bestWave ?? 0),
        victories: record.victories + (partial.victories ?? 0)
      };
      ui.setRecord(record);
      void saveRecord(record);
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a0610",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        scene.stepSimulation(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startGame();
      },
      launchNextWave() {
        scene.launchNextWave();
      },
      selectDeploy(sel) {
        scene.selectDeploy(sel);
      },
      selectAbility(ab) {
        scene.selectAbility(ab);
      },
      vaccinateNext() {
        return scene.vaccinateNext();
      }
    };
    window.game = handle;
  }
  void bootstrap();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUcxZGJYdS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFJlY29yZCwgc2F2ZVJlY29yZCB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIGNyZWF0aW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGxldCByZWNvcmQ6IFNhdmVSZWNvcmQgPSBhd2FpdCBsb2FkUmVjb3JkKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcihyZWNvcmQubXV0ZWQpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBHYW1lU2NlbmUoKTtcblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoe1xuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiBzY2VuZS5zdGFydEdhbWUoKSxcbiAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiBzY2VuZS5yZXN0YXJ0R2FtZSgpLFxuICAgIG9uTGF1bmNoV2F2ZTogKCkgPT4gc2NlbmUubGF1bmNoTmV4dFdhdmUoKSxcbiAgICBvblNlbGVjdERlcGxveTogKHNlbCkgPT4gc2NlbmUuc2VsZWN0RGVwbG95KHNlbCksXG4gICAgb25TZWxlY3RBYmlsaXR5OiAoYWIpID0+IHNjZW5lLnNlbGVjdEFiaWxpdHkoYWIpLFxuICAgIG9uVmFjY2luYXRlOiAoKSA9PiBzY2VuZS52YWNjaW5hdGVOZXh0KCksXG4gICAgb25Ub2dnbGVTcGVlZDogKCkgPT4gc2NlbmUudG9nZ2xlU3BlZWQoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1aS51cGRhdGVNdXRlKG11dGVkKTtcbiAgICAgIHJlY29yZCA9IHsgLi4ucmVjb3JkLCBtdXRlZCB9O1xuICAgICAgdm9pZCBzYXZlUmVjb3JkKHJlY29yZCk7XG4gICAgfSxcbiAgICBvbkNhbmNlbEFjdGlvbjogKCkgPT4gc2NlbmUuY2FuY2VsQWN0aW9uKCksXG4gICAgb25VcGdyYWRlU2VsZWN0ZWQ6ICgpID0+IHNjZW5lLnVwZ3JhZGVTZWxlY3RlZCgpLFxuICAgIG9uU2VsbFNlbGVjdGVkOiAoKSA9PiBzY2VuZS5zZWxsU2VsZWN0ZWQoKSxcbiAgICBvbkNsb3NlSW5zcGVjdG9yOiAoKSA9PiBzY2VuZS5jbG9zZUluc3BlY3RvcigpLFxuICB9KTtcblxuICB1aS5zZXRSZWNvcmQocmVjb3JkKTtcblxuICBzY2VuZS5hdHRhY2hTZXJ2aWNlcyhhdWRpbywgdWksIChwYXJ0aWFsKSA9PiB7XG4gICAgcmVjb3JkID0ge1xuICAgICAgLi4ucmVjb3JkLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChyZWNvcmQuaGlnaFNjb3JlLCBwYXJ0aWFsLmhpZ2hTY29yZSA/PyAwKSxcbiAgICAgIGJlc3RXYXZlOiBNYXRoLm1heChyZWNvcmQuYmVzdFdhdmUsIHBhcnRpYWwuYmVzdFdhdmUgPz8gMCksXG4gICAgICB2aWN0b3JpZXM6IHJlY29yZC52aWN0b3JpZXMgKyAocGFydGlhbC52aWN0b3JpZXMgPz8gMCksXG4gICAgfTtcbiAgICB1aS5zZXRSZWNvcmQocmVjb3JkKTtcbiAgICB2b2lkIHNhdmVSZWNvcmQocmVjb3JkKTtcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMDYxMCcsXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBsYXVuY2hOZXh0V2F2ZSgpIHtcbiAgICAgIHNjZW5lLmxhdW5jaE5leHRXYXZlKCk7XG4gICAgfSxcbiAgICBzZWxlY3REZXBsb3koc2VsKSB7XG4gICAgICBzY2VuZS5zZWxlY3REZXBsb3koc2VsKTtcbiAgICB9LFxuICAgIHNlbGVjdEFiaWxpdHkoYWIpIHtcbiAgICAgIHNjZW5lLnNlbGVjdEFiaWxpdHkoYWIpO1xuICAgIH0sXG4gICAgdmFjY2luYXRlTmV4dCgpIHtcbiAgICAgIHJldHVybiBzY2VuZS52YWNjaW5hdGVOZXh0KCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwbGFjZSdcbiAgfCAnZW5ndWxmJ1xuICB8ICdhbnRpYm9keSdcbiAgfCAndGNlbGwnXG4gIHwgJ21lbW9yeV9zd2FybSdcbiAgfCAnZmV2ZXInXG4gIHwgJ2NoZW1pY2FsJ1xuICB8ICdseW1waCdcbiAgfCAnYmFycmllcidcbiAgfCAnd2F2ZSdcbiAgfCAnaGl0X3Rpc3N1ZSdcbiAgfCAndWknO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhLZXksIHsgc3JjOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0+ID0ge1xuICBwbGFjZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3BsYWNlLndhdicsIHZvbDogMC41NSB9LFxuICBlbmd1bGY6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9lbmd1bGYud2F2Jywgdm9sOiAwLjQ1IH0sXG4gIGFudGlib2R5OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfYW50aWJvZHkud2F2Jywgdm9sOiAwLjM1IH0sXG4gIHRjZWxsOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfdGNlbGwud2F2Jywgdm9sOiAwLjM1IH0sXG4gIG1lbW9yeV9zd2FybTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X21lbW9yeV9zd2FybS53YXYnLCB2b2w6IDAuNiB9LFxuICBmZXZlcjogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2ZldmVyLndhdicsIHZvbDogMC42IH0sXG4gIGNoZW1pY2FsOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlbWljYWwud2F2Jywgdm9sOiAwLjU4IH0sXG4gIGx5bXBoOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfbHltcGgud2F2Jywgdm9sOiAwLjU1IH0sXG4gIGJhcnJpZXI6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9iYXJyaWVyLndhdicsIHZvbDogMC41MiB9LFxuICB3YXZlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfd2F2ZS53YXYnLCB2b2w6IDAuNTIgfSxcbiAgaGl0X3Rpc3N1ZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2hpdF90aXNzdWUud2F2Jywgdm9sOiAwLjY1IH0sXG4gIHVpOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2Jywgdm9sOiAwLjM4IH0sXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWRBdDogUGFydGlhbDxSZWNvcmQ8U2Z4S2V5LCBudW1iZXI+PiA9IHt9O1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21faW1tdW5lX2ZvcmNlLm1wMyddLFxuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMzIsXG4gICAgICB9KTtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICAoT2JqZWN0LmtleXMoU0ZYX0ZJTEVTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICAgIGNvbnN0IGNmZyA9IFNGWF9GSUxFU1trZXldO1xuICAgICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogW2NmZy5zcmNdLFxuICAgICAgICAgIHZvbHVtZTogY2ZnLnZvbCxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBpbml0aWFsaXphdGlvbiBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIG1pbkludGVydmFsTXMgPSA1NSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgcHJldiA9IHRoaXMubGFzdFBsYXllZEF0W2tleV0gPz8gMDtcbiAgICBpZiAobm93IC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWRBdFtrZXldID0gbm93O1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNmeFtrZXldPy5wbGF5KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgSG93bGVyLm11dGUobXV0ZWQpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVSZWNvcmQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnaW1tdW5lX2ZvcmNlX3JlY29yZHNfdjEnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRDogU2F2ZVJlY29yZCA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0V2F2ZTogMCxcbiAgdmljdG9yaWVzOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVJlY29yZChyYXc6IHVua25vd24pOiBTYXZlUmVjb3JkIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRCB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5oaWdoU2NvcmUpKSA6IDAsXG4gICAgYmVzdFdhdmU6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFdhdmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5iZXN0V2F2ZSkpIDogMCxcbiAgICB2aWN0b3JpZXM6IE51bWJlci5pc0Zpbml0ZShvYmoudmljdG9yaWVzKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmoudmljdG9yaWVzKSkgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkKCk6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldChTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVSZWNvcmQocmF3KTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRleHQgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgICAgaWYgKHRleHQpIHJldHVybiBzYW5pdGl6ZVJlY29yZChKU09OLnBhcnNlKHRleHQpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgbG9jYWxTdG9yYWdlIGZhbGxiYWNrXG4gICAgfVxuICAgIHJldHVybiBzYW5pdGl6ZVJlY29yZChtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZChyZWNvcmQ6IFNhdmVSZWNvcmQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVJlY29yZChyZWNvcmQpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHBmU3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIHJlc3RyaWN0aW9uc1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGVycm9yc1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQUJJTElUWV9DT05GSUdTLFxuICBBTlRJR0VOX01FVEEsXG4gIEFOVElHRU5fT1JERVIsXG4gIEJBUlJJRVJfQ09TVCxcbiAgQkFSUklFUl9NQVhfSFAsXG4gIEJBUlJJRVJfUkVQQUlSX0NPU1QsXG4gIEJBUlJJRVJfU0xPVFMsXG4gIEJMT09EX0xBTkVTLFxuICBERUZFTlNFX1BBRFMsXG4gIEZBVFRZX1BPQ0tFVFMsXG4gIElERU5USUZZX1NFQ09ORFMsXG4gIFNUQVJUSU5HX0FUUCxcbiAgU1RBUlRJTkdfSEVBTFRILFxuICBUSVNTVUVfQ09SRV9QT1MsXG4gIFVOSVRfQ09ORklHUyxcbiAgVkFDQ0lOQVRFX0NPU1QsXG4gIFdBVkVTLFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVVSSB9IGZyb20gJy4uL3VpJztcbmltcG9ydCB0eXBlIHtcbiAgQWJpbGl0eVR5cGUsXG4gIEFudGlnZW5NZW1vcnlTdGF0ZSxcbiAgQW50aWdlblNoYXBlLFxuICBEZXBsb3lTZWxlY3Rpb24sXG4gIEdhbWVTbmFwc2hvdCxcbiAgUGF0aG9nZW5LaW5kLFxuICBQbGFjZWRCYXJyaWVyU3RhdGUsXG4gIFBsYWNlZFVuaXRTdGF0ZSxcbiAgU2F2ZVJlY29yZCxcbiAgVW5pdFR5cGUsXG4gIFZlYzIsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBhdGhvZ2VuRW50aXR5IHtcbiAgaWQ6IHN0cmluZztcbiAga2luZDogUGF0aG9nZW5LaW5kO1xuICBhbnRpZ2VuOiBBbnRpZ2VuU2hhcGU7XG4gIGxhbmU6IDAgfCAxO1xuICBwYXRoRGlzdDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgbWF4SHA6IG51bWJlcjtcbiAgYmFzZVNwZWVkOiBudW1iZXI7XG4gIHJld2FyZEF0cDogbnVtYmVyO1xuICBzY29yZVZhbHVlOiBudW1iZXI7XG4gIHRpc3N1ZURhbWFnZTogbnVtYmVyO1xuICBzbG93VGltZXI6IG51bWJlcjtcbiAgd2Vha2VuVGltZXI6IG51bWJlcjtcbiAgbXV0YXRlUGhhc2U6IG51bWJlcjtcbiAgbXV0YXRpb25Cb29zdFRpbWVyOiBudW1iZXI7XG4gIG11dGF0aW9uRGlzcnVwdGVkVGltZXI6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGRlYWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBVbml0VmlzdWFsIHtcbiAgc3RhdGU6IFBsYWNlZFVuaXRTdGF0ZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIHB1bHNlVGltZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmFycmllclZpc3VhbCB7XG4gIHN0YXRlOiBQbGFjZWRCYXJyaWVyU3RhdGU7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXJHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIFByb2plY3RpbGVFbnRpdHkge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZGFtYWdlOiBudW1iZXI7XG4gIHRhcmdldElkOiBzdHJpbmcgfCBudWxsO1xuICBraW5kOiAnYW50aWJvZHknIHwgJ2dlbmVyaWMnIHwgJ2x5bXBoJztcbiAgYW50aWdlbjogQW50aWdlblNoYXBlIHwgbnVsbDtcbiAgaXNNZW1vcnlTd2FybTogYm9vbGVhbjtcbiAgbGlmZTogbnVtYmVyO1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIEJlYW1FZmZlY3Qge1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICB4MjogbnVtYmVyO1xuICB5MjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpbmdCdXJzdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTHltcGhEcm9uZSB7XG4gIGNlbnRlclg6IG51bWJlcjtcbiAgY2VudGVyWTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBvcmJpdFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIGZpcmVDZDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBTY2hlZHVsZWRTcGF3biB7XG4gIGRlbGF5OiBudW1iZXI7XG4gIGtpbmQ6IFBhdGhvZ2VuS2luZDtcbiAgYW50aWdlbjogQW50aWdlblNoYXBlO1xuICBsYW5lOiAwIHwgMTtcbiAgaHBTY2FsZTogbnVtYmVyO1xuICBzcGVlZFNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCbG9vZE1vdGUge1xuICBsYW5lOiAwIHwgMTtcbiAgZGlzdDogbnVtYmVyO1xuICBvZmZzZXQ6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIG9uU2F2ZVByb2dyZXNzITogKHJlY29yZDogUGFydGlhbDxTYXZlUmVjb3JkPikgPT4gdm9pZDtcblxuICAvLyBHYW1lIFN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyB8ICd2aWN0b3J5JyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3BlZWRNdWx0aXBsaWVyOiAxIHwgMiA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gU1RBUlRJTkdfSEVBTFRIO1xuICBwcml2YXRlIGF0cCA9IFNUQVJUSU5HX0FUUDtcbiAgcHJpdmF0ZSB3YXZlID0gMDtcbiAgcHJpdmF0ZSB3YXZlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgaWRDb3VudGVyID0gMTtcblxuICAvLyBTZWxlY3Rpb24gJiBJbnNwZWN0b3JcbiAgcHJpdmF0ZSBzZWxlY3RlZERlcGxveTogRGVwbG95U2VsZWN0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRBYmlsaXR5OiBBYmlsaXR5VHlwZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGluc3BlY3RlZFVuaXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaW5zcGVjdGVkQmFycmllcklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBNZW1vcnkgQi1DZWxsIEJhbmtcbiAgcHJpdmF0ZSBtZW1vcnkhOiBSZWNvcmQ8QW50aWdlblNoYXBlLCBBbnRpZ2VuTWVtb3J5U3RhdGU+O1xuXG4gIC8vIEFiaWxpdGllc1xuICBwcml2YXRlIGFiaWxpdHlDb29sZG93bnM6IFJlY29yZDxBYmlsaXR5VHlwZSwgbnVtYmVyPiA9IHsgZmV2ZXI6IDAsIGNoZW1pY2FsOiAwLCBseW1waDogMCB9O1xuICBwcml2YXRlIGZldmVyUmVtYWluaW5nID0gMDtcblxuICAvLyBXb3JsZCBHZW9tZXRyeSAocHJlY29tcHV0ZWQgbGFuZSBzZWdtZW50IGxlbmd0aHMpXG4gIHByaXZhdGUgbGFuZUxlbmd0aHM6IFtudW1iZXJbXSwgbnVtYmVyW11dID0gW1tdLCBbXV07XG4gIHByaXZhdGUgbGFuZVRvdGFsTGVuZ3RoOiBbbnVtYmVyLCBudW1iZXJdID0gWzAsIDBdO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgcGF0aG9nZW5zOiBQYXRob2dlbkVudGl0eVtdID0gW107XG4gIHByaXZhdGUgdW5pdHM6IE1hcDxzdHJpbmcsIFVuaXRWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGJhcnJpZXJzOiBNYXA8c3RyaW5nLCBCYXJyaWVyVmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBwcm9qZWN0aWxlczogUHJvamVjdGlsZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYmVhbXM6IEJlYW1FZmZlY3RbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdCdXJzdHM6IFJpbmdCdXJzdFtdID0gW107XG4gIHByaXZhdGUgbHltcGhEcm9uZXM6IEx5bXBoRHJvbmVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduUXVldWU6IFNjaGVkdWxlZFNwYXduW10gPSBbXTtcbiAgcHJpdmF0ZSBibG9vZE1vdGVzOiBCbG9vZE1vdGVbXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCBMYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpc3N1ZUNvcmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmVzc2VsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGFkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZldmVyT3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGJvdW5kUmVzaXplPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBodWRTeW5jQWNjdW0gPSAwO1xuICBwcml2YXRlIHNlZW5XYXZlU3dhcm1CYW5uZXI6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hTZXJ2aWNlcyhcbiAgICBhdWRpbzogQXVkaW9NYW5hZ2VyLFxuICAgIHVpOiBHYW1lVUksXG4gICAgb25TYXZlUHJvZ3Jlc3M6IChyZWNvcmQ6IFBhcnRpYWw8U2F2ZVJlY29yZD4pID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudWkgPSB1aTtcbiAgICB0aGlzLm9uU2F2ZVByb2dyZXNzID0gb25TYXZlUHJvZ3Jlc3M7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuU3RhdGUoJ3RpdGxlJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NlbGx1bGFyX2FyZW5hJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jZWxsdWxhcl9hcmVuYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rpc3N1ZV9jb3JlJywgJ2Fzc2V0cy9zcHJpdGVzL3Rpc3N1ZV9jb3JlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbXVjdXNfYmFycmllcicsICdhc3NldHMvc3ByaXRlcy9tdWN1c19iYXJyaWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFjcm9waGFnZScsICdhc3NldHMvc3ByaXRlcy9tYWNyb3BoYWdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmNlbGwnLCAnYXNzZXRzL3Nwcml0ZXMvYmNlbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0Y2VsbCcsICdhc3NldHMvc3ByaXRlcy90Y2VsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhY3RlcmlhJywgJ2Fzc2V0cy9zcHJpdGVzL2JhY3RlcmlhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlydXMnLCAnYXNzZXRzL3Nwcml0ZXMvdmlydXMucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucHJlY29tcHV0ZUxhbmVzKCk7XG4gICAgdGhpcy5pbml0Qmxvb2RNb3RlcygpO1xuXG4gICAgLy8gQmFja2Ryb3AgZmlsbGluZyBlbnRpcmUgd29ybGQgKG92ZXJzaXplZCBzbGlnaHRseSB0byBjb3ZlciB3aWRlL3RhbGwgY2FtZXJhIG1hcmdpbnMpXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsICdjZWxsdWxhcl9hcmVuYScpXG4gICAgICAuc2V0RGlzcGxheVNpemUoV09STERfV0lEVEggKiAxLjM1LCBXT1JMRF9IRUlHSFQgKiAxLjM1KVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy52ZXNzZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZmxvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5wYWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gU3VidGxlIG9yZ2FuaWMgcmVnaW9uIGxhYmVsc1xuICAgIHRoaXMuY3JlYXRlVGVycmFpbkxhYmVscygpO1xuXG4gICAgLy8gSGVhbHRoeSBUaXNzdWUgQ29yZSBvbiB0aGUgcmlnaHQgZW5kXG4gICAgdGhpcy50aXNzdWVDb3JlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShUSVNTVUVfQ09SRV9QT1MueCwgVElTU1VFX0NPUkVfUE9TLnksICd0aXNzdWVfY29yZScpXG4gICAgICAuc2V0U2NhbGUoMC41NClcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmZldmVyT3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5kcmF3U3RhdGljVmVzc2VscygpO1xuICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMubGF5b3V0Q2FtZXJhKCk7XG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9ICgpID0+IHRoaXMubGF5b3V0Q2FtZXJhKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG5cbiAgICAvLyBQb2ludGVyIGlucHV0IGZvciBwbGFjZW1lbnQsIGFiaWxpdHkgdGFyZ2V0aW5nLCBhbmQgdW5pdCBpbnNwZWN0aW9uXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRQb2ludGVyRG93bihwb2ludGVyLndvcmxkWCwgcG9pbnRlci53b3JsZFkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpPy5zZXRTY3JlZW4odGhpcy5zY3JlZW4pO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFJ1blN0YXRlKHRhcmdldFNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gdGFyZ2V0U2NyZWVuO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zcGVlZE11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBTVEFSVElOR19IRUFMVEg7XG4gICAgdGhpcy5hdHAgPSBTVEFSVElOR19BVFA7XG4gICAgdGhpcy53YXZlID0gMDtcbiAgICB0aGlzLndhdmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWREZXBsb3kgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRBYmlsaXR5ID0gbnVsbDtcbiAgICB0aGlzLmluc3BlY3RlZFVuaXRJZCA9IG51bGw7XG4gICAgdGhpcy5pbnNwZWN0ZWRCYXJyaWVySWQgPSBudWxsO1xuICAgIHRoaXMuYWJpbGl0eUNvb2xkb3ducyA9IHsgZmV2ZXI6IDAsIGNoZW1pY2FsOiAwLCBseW1waDogMCB9O1xuICAgIHRoaXMuZmV2ZXJSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc3Bhd25RdWV1ZSA9IFtdO1xuICAgIHRoaXMuYmVhbXMgPSBbXTtcbiAgICB0aGlzLnJpbmdCdXJzdHMgPSBbXTtcbiAgICB0aGlzLnNlZW5XYXZlU3dhcm1CYW5uZXIuY2xlYXIoKTtcblxuICAgIHRoaXMubWVtb3J5ID0ge1xuICAgICAgdHJpYW5nbGU6IHsgc2hhcGU6ICd0cmlhbmdsZScsIHByb2dyZXNzOiAwLCB0cmFpbmVkOiBmYWxzZSwgdmFjY2luYXRlZDogZmFsc2UsIHN3YXJtQ29vbGRvd246IDAgfSxcbiAgICAgIGNpcmNsZTogeyBzaGFwZTogJ2NpcmNsZScsIHByb2dyZXNzOiAwLCB0cmFpbmVkOiBmYWxzZSwgdmFjY2luYXRlZDogZmFsc2UsIHN3YXJtQ29vbGRvd246IDAgfSxcbiAgICAgIGhleGFnb246IHsgc2hhcGU6ICdoZXhhZ29uJywgcHJvZ3Jlc3M6IDAsIHRyYWluZWQ6IGZhbHNlLCB2YWNjaW5hdGVkOiBmYWxzZSwgc3dhcm1Db29sZG93bjogMCB9LFxuICAgICAgc3RhcjogeyBzaGFwZTogJ3N0YXInLCBwcm9ncmVzczogMCwgdHJhaW5lZDogZmFsc2UsIHZhY2NpbmF0ZWQ6IGZhbHNlLCBzd2FybUNvb2xkb3duOiAwIH0sXG4gICAgfTtcblxuICAgIC8vIERlc3Ryb3kgZXhpc3RpbmcgZGlzcGxheSBvYmplY3RzIGlmIHJlc3RhcnRpbmcgaW4tcGxhY2VcbiAgICB0aGlzLnBhdGhvZ2Vucy5mb3JFYWNoKChwKSA9PiB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBwLmJhZGdlR2Z4LmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgICB0aGlzLnBhdGhvZ2VucyA9IFtdO1xuXG4gICAgdGhpcy51bml0cy5mb3JFYWNoKCh1KSA9PiB7XG4gICAgICB1LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB1LnJpbmdHZnguZGVzdHJveSgpO1xuICAgIH0pO1xuICAgIHRoaXMudW5pdHMuY2xlYXIoKTtcblxuICAgIHRoaXMuYmFycmllcnMuZm9yRWFjaCgoYikgPT4ge1xuICAgICAgYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYi5iYXJHZnguZGVzdHJveSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYmFycmllcnMuY2xlYXIoKTtcblxuICAgIHRoaXMucHJvamVjdGlsZXMuZm9yRWFjaCgocHIpID0+IHByLmdmeC5kZXN0cm95KCkpO1xuICAgIHRoaXMucHJvamVjdGlsZXMgPSBbXTtcblxuICAgIHRoaXMubHltcGhEcm9uZXMuZm9yRWFjaCgoZCkgPT4gZC5zcHJpdGUuZGVzdHJveSgpKTtcbiAgICB0aGlzLmx5bXBoRHJvbmVzID0gW107XG4gIH1cblxuICBwcml2YXRlIGxheW91dENhbWVyYSgpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXM/Lm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgLy8gTGVhdmUgc3VidGxlIHZlcnRpY2FsIG1hcmdpbiBmb3IgdG9wL2JvdHRvbSBIVUQgYmFycyB3aGlsZSBmaWxsaW5nIHZpZXdwb3J0IGNsZWFubHlcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odyAvIFdPUkxEX1dJRFRILCBoIC8gV09STERfSEVJR0hUKTtcbiAgICBjYW0uc2V0Wm9vbShNYXRoLm1heCgwLjM1LCB6b29tKSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMik7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCB3b3JsZFZpc1cgPSB3IC8gY2FtLnpvb207XG4gICAgICBjb25zdCB3b3JsZFZpc0ggPSBoIC8gY2FtLnpvb207XG4gICAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod29ybGRWaXNXIC8gMjA0OCwgd29ybGRWaXNIIC8gMTAyNCwgV09STERfV0lEVEggLyAyMDQ4KTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShiZ1NjYWxlICogMS4wNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVjb21wdXRlTGFuZXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgbCA9IDA7IGwgPCAyOyBsKyspIHtcbiAgICAgIGNvbnN0IHB0cyA9IEJMT09EX0xBTkVTW2xdO1xuICAgICAgY29uc3Qgc2VnczogbnVtYmVyW10gPSBbXTtcbiAgICAgIGxldCB0b3RhbCA9IDA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocHRzW2ldLngsIHB0c1tpXS55LCBwdHNbaSArIDFdLngsIHB0c1tpICsgMV0ueSk7XG4gICAgICAgIHNlZ3MucHVzaChkKTtcbiAgICAgICAgdG90YWwgKz0gZDtcbiAgICAgIH1cbiAgICAgIHRoaXMubGFuZUxlbmd0aHNbbF0gPSBzZWdzO1xuICAgICAgdGhpcy5sYW5lVG90YWxMZW5ndGhbbF0gPSB0b3RhbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNhbXBsZUxhbmUobGFuZTogMCB8IDEsIGRpc3Q6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGFuZ2xlOiBudW1iZXI7IGRvbmU6IGJvb2xlYW4gfSB7XG4gICAgY29uc3QgcHRzID0gQkxPT0RfTEFORVNbbGFuZV07XG4gICAgY29uc3Qgc2VncyA9IHRoaXMubGFuZUxlbmd0aHNbbGFuZV07XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIGRpc3QpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2Vncy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbGVuID0gc2Vnc1tpXTtcbiAgICAgIGlmIChyZW1haW5pbmcgPD0gbGVuIHx8IGkgPT09IHNlZ3MubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCB0ID0gbGVuID4gMCA/IE1hdGgubWluKDEsIHJlbWFpbmluZyAvIGxlbikgOiAxO1xuICAgICAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgICAgICBjb25zdCBiID0gcHRzW2kgKyAxXTtcbiAgICAgICAgY29uc3QgeCA9IGEueCArIChiLnggLSBhLngpICogdDtcbiAgICAgICAgY29uc3QgeSA9IGEueSArIChiLnkgLSBhLnkpICogdDtcbiAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGIueSAtIGEueSwgYi54IC0gYS54KTtcbiAgICAgICAgcmV0dXJuIHsgeCwgeSwgYW5nbGUsIGRvbmU6IGkgPT09IHNlZ3MubGVuZ3RoIC0gMSAmJiByZW1haW5pbmcgPj0gbGVuIH07XG4gICAgICB9XG4gICAgICByZW1haW5pbmcgLT0gbGVuO1xuICAgIH1cbiAgICBjb25zdCBsYXN0ID0gcHRzW3B0cy5sZW5ndGggLSAxXTtcbiAgICByZXR1cm4geyB4OiBsYXN0LngsIHk6IGxhc3QueSwgYW5nbGU6IDAsIGRvbmU6IHRydWUgfTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdEJsb29kTW90ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5ibG9vZE1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBsYW5lOiAwIHwgMSA9IGkgJSAyID09PSAwID8gMCA6IDE7XG4gICAgICB0aGlzLmJsb29kTW90ZXMucHVzaCh7XG4gICAgICAgIGxhbmUsXG4gICAgICAgIGRpc3Q6IChpIC8gNDIpICogdGhpcy5sYW5lVG90YWxMZW5ndGhbbGFuZV0sXG4gICAgICAgIG9mZnNldDogKChpICogMzcpICUgMzQpIC0gMTcsXG4gICAgICAgIHNwZWVkOiA0OCArIChpICUgNSkgKiAxMCxcbiAgICAgICAgcmFkaXVzOiA0ICsgKGkgJSAzKSAqIDEuNSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyAoaSAlIDQpICogMC4wOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGVycmFpbkxhYmVscygpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICBzdHJva2U6ICcjMWUwODE0JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9O1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KDExMiwgMTk4LCAnQkxPT0QgVkVTU0VMIENVUlJFTlQnLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnI2ZkYTRhZicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEFscGhhKDAuNzUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQyNSwgMTM0LCAnTkFSUk9XIENBUElMTEFSWScsIHsgLi4ubGFiZWxTdHlsZSwgY29sb3I6ICcjNmVlN2I3JyB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0QWxwaGEoMC43NSlcbiAgICAgIC5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoMTAzNSwgMzE1LCAnQ0FQSUxMQVJZIENIT0tFJywgeyAuLi5sYWJlbFN0eWxlLCBjb2xvcjogJyM2ZWU3YjcnIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjc4KVxuICAgICAgLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChUSVNTVUVfQ09SRV9QT1MueCwgVElTU1VFX0NPUkVfUE9TLnkgKyA4MiwgJ0hFQUxUSFkgVElTU1VFJywge1xuICAgICAgICAuLi5sYWJlbFN0eWxlLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmYmNmZTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgRkFUVFlfUE9DS0VUUy5mb3JFYWNoKChwKSA9PiB7XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChwLngsIHAueSwgcC5sYWJlbC50b1VwcGVyQ2FzZSgpLCB7IC4uLmxhYmVsU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2ZkZTY4YScgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjYyKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0aWNWZXNzZWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnZlc3NlbEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBGYXR0eSB0aXNzdWUgcG9ja2V0IHNvZnQgZ29sZGVuIGdsb3cgem9uZXNcbiAgICBGQVRUWV9QT0NLRVRTLmZvckVhY2goKHApID0+IHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAwLjE0KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UocC54LCBwLnksIHAucnggKiAyLCBwLnJ5ICogMik7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZiYmYyNCwgMC4zMik7XG4gICAgICBnLnN0cm9rZUVsbGlwc2UocC54LCBwLnksIHAucnggKiAyLCBwLnJ5ICogMik7XG4gICAgfSk7XG5cbiAgICAvLyBCbG9vZCBWZXNzZWwgQ3VycmVudHMgKG91dGVyIG1lbWJyYW5lICsgZGVlcCBjcmltc29uIHBsYXNtYSBjaGFubmVsICsgYnJpZ2h0IGNvcmUgY3VycmVudClcbiAgICBjb25zdCBzdHJva2VMYW5lID0gKHB0czogVmVjMltdLCB3aWR0aDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBhbHBoYTogbnVtYmVyKSA9PiB7XG4gICAgICBnLmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIGFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH07XG5cbiAgICBCTE9PRF9MQU5FUy5mb3JFYWNoKChwdHMpID0+IHtcbiAgICAgIHN0cm9rZUxhbmUocHRzLCA2NCwgMHgzYjA3MTgsIDAuODUpO1xuICAgICAgc3Ryb2tlTGFuZShwdHMsIDUyLCAweDdmMTEzMCwgMC43OCk7XG4gICAgICBzdHJva2VMYW5lKHB0cywgMzYsIDB4YjkxYzQ4LCAwLjQyKTtcbiAgICAgIHN0cm9rZUxhbmUocHRzLCA0LCAweGZkYTRhZiwgMC4yNSk7XG4gICAgfSk7XG5cbiAgICAvLyBTdWJ0bGUgdGlzc3VlIHZpdGFsaXR5IGhhbG8gdW5kZXIgVGlzc3VlIENvcmVcbiAgICBnLmZpbGxTdHlsZSgweGZiNzE4NSwgMC4xOCk7XG4gICAgZy5maWxsQ2lyY2xlKFRJU1NVRV9DT1JFX1BPUy54LCBUSVNTVUVfQ09SRV9QT1MueSwgODIpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZGE0YWYsIDAuNDgpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKFRJU1NVRV9DT1JFX1BPUy54LCBUSVNTVUVfQ09SRV9QT1MueSwgNzYpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGFkc0FuZFNsb3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnBhZEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBwbGFjaW5nVW5pdCA9IHRoaXMuc2VsZWN0ZWREZXBsb3kgIT09IG51bGwgJiYgdGhpcy5zZWxlY3RlZERlcGxveSAhPT0gJ2JhcnJpZXInO1xuICAgIGNvbnN0IHBsYWNpbmdCYXJyaWVyID0gdGhpcy5zZWxlY3RlZERlcGxveSA9PT0gJ2JhcnJpZXInO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNS4yKTtcblxuICAgIC8vIERyYXcgVGlzc3VlIERlZmVuc2UgUGFkc1xuICAgIGZvciAoY29uc3QgcGFkIG9mIERFRkVOU0VfUEFEUykge1xuICAgICAgY29uc3Qgb2NjdXBpZWQgPSBBcnJheS5mcm9tKHRoaXMudW5pdHMudmFsdWVzKCkpLnNvbWUoKHUpID0+IHUuc3RhdGUucGFkSWQgPT09IHBhZC5pZCk7XG4gICAgICBjb25zdCBoaWdobGlnaHQgPSBwbGFjaW5nVW5pdCAmJiAhb2NjdXBpZWQ7XG4gICAgICBjb25zdCBiYXNlQ29sb3IgPSBwYWQuem9uZSA9PT0gJ2ZhdHR5JyA/IDB4ZmJiZjI0IDogMHgzOGJkZjg7XG5cbiAgICAgIGcuZmlsbFN0eWxlKGhpZ2hsaWdodCA/IDB4MmRkNGJmIDogYmFzZUNvbG9yLCBoaWdobGlnaHQgPyAwLjI0ICsgcHVsc2UgKiAwLjE2IDogMC4xMik7XG4gICAgICBnLmZpbGxDaXJjbGUocGFkLngsIHBhZC55LCBoaWdobGlnaHQgPyAyOCArIHB1bHNlICogMyA6IDI0KTtcblxuICAgICAgZy5saW5lU3R5bGUoXG4gICAgICAgIGhpZ2hsaWdodCA/IDIuNiA6IDEuNixcbiAgICAgICAgaGlnaGxpZ2h0ID8gMHg1ZWVhZDQgOiBiYXNlQ29sb3IsXG4gICAgICAgIGhpZ2hsaWdodCA/IDAuODggOiBvY2N1cGllZCA/IDAuMjIgOiAwLjQ4XG4gICAgICApO1xuICAgICAgZy5zdHJva2VDaXJjbGUocGFkLngsIHBhZC55LCBoaWdobGlnaHQgPyAyOCA6IDI0KTtcblxuICAgICAgaWYgKCFvY2N1cGllZCkge1xuICAgICAgICBnLmZpbGxTdHlsZShoaWdobGlnaHQgPyAweDk5ZjZlNCA6IGJhc2VDb2xvciwgaGlnaGxpZ2h0ID8gMC43NSA6IDAuMzUpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocGFkLngsIHBhZC55LCA0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IE5hcnJvdyBDYXBpbGxhcnkgQmFycmllciBTbG90c1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBCQVJSSUVSX1NMT1RTKSB7XG4gICAgICBjb25zdCBvY2N1cGllZCA9IEFycmF5LmZyb20odGhpcy5iYXJyaWVycy52YWx1ZXMoKSkuc29tZSgoYikgPT4gYi5zdGF0ZS5zbG90SWQgPT09IHNsb3QuaWQpO1xuICAgICAgY29uc3QgaGlnaGxpZ2h0ID0gcGxhY2luZ0JhcnJpZXIgJiYgIW9jY3VwaWVkO1xuXG4gICAgICBnLmZpbGxTdHlsZSgweDEwYjk4MSwgaGlnaGxpZ2h0ID8gMC4zMiArIHB1bHNlICogMC4xOCA6IDAuMTQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoc2xvdC54IC0gMjIsIHNsb3QueSAtIDI2LCA0NCwgNTIsIDEwKTtcblxuICAgICAgZy5saW5lU3R5bGUoXG4gICAgICAgIGhpZ2hsaWdodCA/IDMgOiAxLjgsXG4gICAgICAgIGhpZ2hsaWdodCA/IDB4NmVlN2I3IDogMHgzNGQzOTksXG4gICAgICAgIGhpZ2hsaWdodCA/IDAuOTUgOiBvY2N1cGllZCA/IDAuMiA6IDAuNTJcbiAgICAgICk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHNsb3QueCAtIDIyLCBzbG90LnkgLSAyNiwgNDQsIDUyLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gUmFuZ2UgY2lyY2xlIGZvciBpbnNwZWN0ZWQgdW5pdFxuICAgIGlmICh0aGlzLmluc3BlY3RlZFVuaXRJZCkge1xuICAgICAgY29uc3QgdXYgPSB0aGlzLnVuaXRzLmdldCh0aGlzLmluc3BlY3RlZFVuaXRJZCk7XG4gICAgICBpZiAodXYpIHtcbiAgICAgICAgY29uc3QgcmFuZ2UgPSB0aGlzLmdldFVuaXRSYW5nZSh1di5zdGF0ZSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKFVOSVRfQ09ORklHU1t1di5zdGF0ZS50eXBlXS5jb2xvciwgMC4xKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHV2LnN0YXRlLngsIHV2LnN0YXRlLnksIHJhbmdlKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgVU5JVF9DT05GSUdTW3V2LnN0YXRlLnR5cGVdLmNvbG9yLCAwLjcpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZSh1di5zdGF0ZS54LCB1di5zdGF0ZS55LCByYW5nZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rmxvd2luZ0Jsb29kKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZsb3dHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gQW5pbWF0ZWQgUmVkIEJsb29kIENlbGwgbW90ZXMgZHJpZnRpbmcgYWxvbmcgY3VycmVudHNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5ibG9vZE1vdGVzKSB7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZUxhbmUobS5sYW5lLCBtLmRpc3QpO1xuICAgICAgY29uc3QgbnggPSAtTWF0aC5zaW4oc2FtcGxlLmFuZ2xlKSAqIG0ub2Zmc2V0O1xuICAgICAgY29uc3QgbnkgPSBNYXRoLmNvcyhzYW1wbGUuYW5nbGUpICogbS5vZmZzZXQ7XG4gICAgICBnLmZpbGxTdHlsZSgweGZiNzE4NSwgbS5hbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUoc2FtcGxlLnggKyBueCwgc2FtcGxlLnkgKyBueSwgbS5yYWRpdXMpO1xuICAgICAgZy5maWxsU3R5bGUoMHg4ODEzMzcsIG0uYWxwaGEgKiAwLjgpO1xuICAgICAgZy5maWxsQ2lyY2xlKHNhbXBsZS54ICsgbngsIHNhbXBsZS55ICsgbnksIG0ucmFkaXVzICogMC40NSk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZWQgZGlyZWN0aW9uYWwgY3VycmVudCBjaGV2cm9uc1xuICAgIGZvciAobGV0IGwgPSAwOyBsIDwgMjsgbCsrKSB7XG4gICAgICBjb25zdCB0b3RhbCA9IHRoaXMubGFuZVRvdGFsTGVuZ3RoW2xdO1xuICAgICAgY29uc3Qgc3BhY2luZyA9IDE0MDtcbiAgICAgIGNvbnN0IHNoaWZ0ID0gKHRoaXMuc2ltVGltZSAqIDU1KSAlIHNwYWNpbmc7XG4gICAgICBmb3IgKGxldCBkID0gc2hpZnQ7IGQgPCB0b3RhbCAtIDYwOyBkICs9IHNwYWNpbmcpIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc2FtcGxlTGFuZShsIGFzIDAgfCAxLCBkKTtcbiAgICAgICAgY29uc3QgY29zID0gTWF0aC5jb3Mocy5hbmdsZSk7XG4gICAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKHMuYW5nbGUpO1xuICAgICAgICBjb25zdCBzeiA9IDc7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmRhNGFmLCAwLjM0KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8ocy54IC0gY29zICogc3ogLSBzaW4gKiBzeiwgcy55IC0gc2luICogc3ogKyBjb3MgKiBzeik7XG4gICAgICAgIGcubGluZVRvKHMueCArIGNvcyAqIHN6LCBzLnkgKyBzaW4gKiBzeik7XG4gICAgICAgIGcubGluZVRvKHMueCAtIGNvcyAqIHN6ICsgc2luICogc3osIHMueSAtIHNpbiAqIHN6IC0gY29zICogc3opO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUFVCTElDIENPTU1BTkRTIChjYWxsZWQgYnkgVUkgJiB3aW5kb3cuZ2FtZSkgLS0tXG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCd1aScpO1xuICAgIHRoaXMucmVzZXRSdW5TdGF0ZSgncGxheWluZycpO1xuICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgIHRoaXMudWk/LnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdChcbiAgICAgICdEZXBsb3kgV2hpdGUgQmxvb2QgQ2VsbHMgb24gZ2xvd2luZyBwYWRzLCB0aGVuIGxhdW5jaCBXYXZlIDEhJyxcbiAgICAgICdpbmZvJyxcbiAgICAgIDQwMDBcbiAgICApO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU3BlZWQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWknKTtcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IHRoaXMuc3BlZWRNdWx0aXBsaWVyID09PSAxID8gMiA6IDE7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0RGVwbG95KHNlbDogRGVwbG95U2VsZWN0aW9uIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpJyk7XG4gICAgdGhpcy5zZWxlY3RlZEFiaWxpdHkgPSBudWxsO1xuICAgIHRoaXMuY2xvc2VJbnNwZWN0b3IoKTtcbiAgICB0aGlzLnNlbGVjdGVkRGVwbG95ID0gdGhpcy5zZWxlY3RlZERlcGxveSA9PT0gc2VsID8gbnVsbCA6IHNlbDtcbiAgICB0aGlzLmRyYXdQYWRzQW5kU2xvdHMoKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RBYmlsaXR5KGFiaWxpdHk6IEFiaWxpdHlUeXBlIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICghYWJpbGl0eSkge1xuICAgICAgdGhpcy5zZWxlY3RlZEFiaWxpdHkgPSBudWxsO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmFiaWxpdHlDb29sZG93bnNbYWJpbGl0eV0gPiAwLjA1KSByZXR1cm47XG5cbiAgICB0aGlzLnNlbGVjdGVkRGVwbG95ID0gbnVsbDtcbiAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG5cbiAgICBpZiAoQUJJTElUWV9DT05GSUdTW2FiaWxpdHldLmluc3RhbnQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckZldmVyU3VyZ2UoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWknKTtcbiAgICB0aGlzLnNlbGVjdGVkQWJpbGl0eSA9IHRoaXMuc2VsZWN0ZWRBYmlsaXR5ID09PSBhYmlsaXR5ID8gbnVsbCA6IGFiaWxpdHk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwdWJsaWMgY2FuY2VsQWN0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWREZXBsb3kgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRBYmlsaXR5ID0gbnVsbDtcbiAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG4gICAgdGhpcy5kcmF3UGFkc0FuZFNsb3RzKCk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgdGhpcy5pbnNwZWN0ZWRVbml0SWQgPSBudWxsO1xuICAgIHRoaXMuaW5zcGVjdGVkQmFycmllcklkID0gbnVsbDtcbiAgICB0aGlzLnVpPy5oaWRlSW5zcGVjdG9yKCk7XG4gICAgdGhpcy5kcmF3UGFkc0FuZFNsb3RzKCk7XG4gIH1cblxuICBwdWJsaWMgdmFjY2luYXRlTmV4dCgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLmF0cCA8IFZBQ0NJTkFURV9DT1NUKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbmV4dFNoYXBlID0gQU5USUdFTl9PUkRFUi5maW5kKChzKSA9PiAhdGhpcy5tZW1vcnlbc10udHJhaW5lZCk7XG4gICAgaWYgKCFuZXh0U2hhcGUpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYXRwIC09IFZBQ0NJTkFURV9DT1NUO1xuICAgIHRoaXMubWVtb3J5W25leHRTaGFwZV0ucHJvZ3Jlc3MgPSAxO1xuICAgIHRoaXMubWVtb3J5W25leHRTaGFwZV0udHJhaW5lZCA9IHRydWU7XG4gICAgdGhpcy5tZW1vcnlbbmV4dFNoYXBlXS52YWNjaW5hdGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNjb3JlICs9IDEyMDtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ21lbW9yeV9zd2FybScpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdChcbiAgICAgIGBWQUNDSU5FIFRSQUlORUQ6ICR7QU5USUdFTl9NRVRBW25leHRTaGFwZV0ubGFiZWx9IE1lbW9yeSBCLUNlbGxzIHJlYWR5IGZvciBpbnN0YW50IHN3YXJtcyFgLFxuICAgICAgJ3N3YXJtJyxcbiAgICAgIDM4MDBcbiAgICApO1xuXG4gICAgLy8gSWYgYW55IG1hdGNoaW5nIHBhdGhvZ2VucyBhcmUgY3VycmVudGx5IGFsaXZlLCBmaXJlIGFuIGltbWVkaWF0ZSBNZW1vcnkgU3dhcm0hXG4gICAgY29uc3QgbWF0Y2hpbmcgPSB0aGlzLnBhdGhvZ2Vucy5maWx0ZXIoKHApID0+ICFwLmRlYWQgJiYgcC5hbnRpZ2VuID09PSBuZXh0U2hhcGUpO1xuICAgIGlmIChtYXRjaGluZy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmxhdW5jaE1lbW9yeVN3YXJtKG5leHRTaGFwZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoTmV4dFdhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy53YXZlQWN0aXZlKSByZXR1cm47XG4gICAgaWYgKHRoaXMud2F2ZSA+PSBXQVZFUy5sZW5ndGgpIHJldHVybjtcblxuICAgIHRoaXMud2F2ZSArPSAxO1xuICAgIGNvbnN0IGRlZiA9IFdBVkVTW3RoaXMud2F2ZSAtIDFdO1xuICAgIHRoaXMud2F2ZUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5zZWVuV2F2ZVN3YXJtQmFubmVyLmNsZWFyKCk7XG4gICAgdGhpcy5zcGF3blF1ZXVlID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGdycCBvZiBkZWYuZ3JvdXBzKSB7XG4gICAgICBjb25zdCBiYXNlRGVsYXkgPSBncnAuZGVsYXkgPz8gMDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZ3JwLmNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgbGFuZTogMCB8IDEgPSBncnAubGFuZSA9PT0gJ2FsdGVybmF0ZScgPyAoKGkgJSAyKSBhcyAwIHwgMSkgOiBncnAubGFuZTtcbiAgICAgICAgdGhpcy5zcGF3blF1ZXVlLnB1c2goe1xuICAgICAgICAgIGRlbGF5OiBiYXNlRGVsYXkgKyBpICogZ3JwLmludGVydmFsLFxuICAgICAgICAgIGtpbmQ6IGdycC5raW5kLFxuICAgICAgICAgIGFudGlnZW46IGdycC5hbnRpZ2VuLFxuICAgICAgICAgIGxhbmUsXG4gICAgICAgICAgaHBTY2FsZTogZ3JwLmhwU2NhbGUgPz8gMSxcbiAgICAgICAgICBzcGVlZFNjYWxlOiBncnAuc3BlZWRTY2FsZSA/PyAxLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zcGF3blF1ZXVlLnNvcnQoKGEsIGIpID0+IGEuZGVsYXkgLSBiLmRlbGF5KTtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3dhdmUnKTtcbiAgICB0aGlzLnVpPy5zaG93VG9hc3QoYFdhdmUgJHtkZWYubnVtYmVyfTogJHtkZWYudGl0bGV9IFx1MjAxNCAke2RlZi5zdWJ0aXRsZX1gLCAnaW5mbycsIDQ0MDApO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHVibGljIHVwZ3JhZGVTZWxlY3RlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRVbml0SWQpIHtcbiAgICAgIGNvbnN0IHV2ID0gdGhpcy51bml0cy5nZXQodGhpcy5pbnNwZWN0ZWRVbml0SWQpO1xuICAgICAgaWYgKCF1diB8fCB1di5zdGF0ZS5sZXZlbCA+PSAzKSByZXR1cm47XG4gICAgICBjb25zdCBjZmcgPSBVTklUX0NPTkZJR1NbdXYuc3RhdGUudHlwZV07XG4gICAgICBjb25zdCBjb3N0ID0gY2ZnLnVwZ3JhZGVDb3N0c1t1di5zdGF0ZS5sZXZlbCAtIDFdO1xuICAgICAgaWYgKHRoaXMuYXRwIDwgY29zdCkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmF0cCAtPSBjb3N0O1xuICAgICAgdXYuc3RhdGUubGV2ZWwgPSAodXYuc3RhdGUubGV2ZWwgKyAxKSBhcyAxIHwgMiB8IDM7XG4gICAgICB1di5zdGF0ZS50b3RhbFNwZW50ICs9IGNvc3Q7XG4gICAgICB1di5iYXNlU2NhbGUgPSAwLjI0ICsgKHV2LnN0YXRlLmxldmVsIC0gMSkgKiAwLjAyNTtcbiAgICAgIHV2LnNwcml0ZS5zZXRTY2FsZSh1di5iYXNlU2NhbGUpO1xuXG4gICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgIHg6IHV2LnN0YXRlLngsXG4gICAgICAgIHk6IHV2LnN0YXRlLnksXG4gICAgICAgIHJhZGl1czogMTAsXG4gICAgICAgIG1heFJhZGl1czogNTYsXG4gICAgICAgIGNvbG9yOiBjZmcuY29sb3IsXG4gICAgICAgIGxpZmU6IDAuNCxcbiAgICAgICAgbWF4TGlmZTogMC40LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3BsYWNlJyk7XG4gICAgICB0aGlzLnVpPy5zaG93VW5pdEluc3BlY3Rvcih1di5zdGF0ZSwgdGhpcy5hdHApO1xuICAgICAgdGhpcy5kcmF3UGFkc0FuZFNsb3RzKCk7XG4gICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRCYXJyaWVySWQpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXJyaWVycy5nZXQodGhpcy5pbnNwZWN0ZWRCYXJyaWVySWQpO1xuICAgICAgaWYgKCFidiB8fCBidi5zdGF0ZS5ocCA+PSBidi5zdGF0ZS5tYXhIcCAtIDEpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmF0cCA8IEJBUlJJRVJfUkVQQUlSX0NPU1QpIHJldHVybjtcblxuICAgICAgdGhpcy5hdHAgLT0gQkFSUklFUl9SRVBBSVJfQ09TVDtcbiAgICAgIGJ2LnN0YXRlLmhwID0gYnYuc3RhdGUubWF4SHA7XG4gICAgICBidi5zdGF0ZS50b3RhbFNwZW50ICs9IEJBUlJJRVJfUkVQQUlSX0NPU1Q7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdiYXJyaWVyJyk7XG4gICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgIHg6IGJ2LnN0YXRlLngsXG4gICAgICAgIHk6IGJ2LnN0YXRlLnksXG4gICAgICAgIHJhZGl1czogOCxcbiAgICAgICAgbWF4UmFkaXVzOiA0NixcbiAgICAgICAgY29sb3I6IDB4MzRkMzk5LFxuICAgICAgICBsaWZlOiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjM1LFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVpPy5zaG93QmFycmllckluc3BlY3Rvcihidi5zdGF0ZSwgdGhpcy5hdHApO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGxTZWxlY3RlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRVbml0SWQpIHtcbiAgICAgIGNvbnN0IHV2ID0gdGhpcy51bml0cy5nZXQodGhpcy5pbnNwZWN0ZWRVbml0SWQpO1xuICAgICAgaWYgKCF1dikgcmV0dXJuO1xuICAgICAgdGhpcy5hdHAgKz0gTWF0aC5yb3VuZCh1di5zdGF0ZS50b3RhbFNwZW50ICogMC43KTtcbiAgICAgIHV2LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICB1di5yaW5nR2Z4LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMudW5pdHMuZGVsZXRlKHRoaXMuaW5zcGVjdGVkVW5pdElkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpJyk7XG4gICAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG4gICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRCYXJyaWVySWQpIHtcbiAgICAgIGNvbnN0IGJ2ID0gdGhpcy5iYXJyaWVycy5nZXQodGhpcy5pbnNwZWN0ZWRCYXJyaWVySWQpO1xuICAgICAgaWYgKCFidikgcmV0dXJuO1xuICAgICAgdGhpcy5hdHAgKz0gTWF0aC5yb3VuZChidi5zdGF0ZS50b3RhbFNwZW50ICogMC42NSk7XG4gICAgICBidi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgYnYuYmFyR2Z4LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmFycmllcnMuZGVsZXRlKHRoaXMuaW5zcGVjdGVkQmFycmllcklkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpJyk7XG4gICAgICB0aGlzLmNsb3NlSW5zcGVjdG9yKCk7XG4gICAgICB0aGlzLnN5bmNIVUQoKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gUE9JTlRFUiBJTlRFUkFDVElPTiAtLS1cblxuICBwcml2YXRlIGhhbmRsZVdvcmxkUG9pbnRlckRvd24od3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIFRhcmdldGVkIGFiaWxpdHkgY2FzdFxuICAgIGlmICh0aGlzLnNlbGVjdGVkQWJpbGl0eSA9PT0gJ2NoZW1pY2FsJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ2hlbWljYWxGbG9vZCh3eCwgd3kpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zZWxlY3RlZEFiaWxpdHkgPT09ICdseW1waCcpIHtcbiAgICAgIHRoaXMudHJpZ2dlckx5bXBoRHJvcCh3eCwgd3kpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIERlcGxveWluZyBhIFNraW4gJiBNdWN1cyBCYXJyaWVyIG9uIGEgTmFycm93IENhcGlsbGFyeSBzbG90XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWREZXBsb3kgPT09ICdiYXJyaWVyJykge1xuICAgICAgY29uc3Qgc2xvdCA9IEJBUlJJRVJfU0xPVFMuZmluZChcbiAgICAgICAgKHMpID0+IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBzLngsIHMueSkgPD0gNDRcbiAgICAgICk7XG4gICAgICBpZiAoc2xvdCkge1xuICAgICAgICBjb25zdCBleGlzdHMgPSBBcnJheS5mcm9tKHRoaXMuYmFycmllcnMudmFsdWVzKCkpLnNvbWUoKGIpID0+IGIuc3RhdGUuc2xvdElkID09PSBzbG90LmlkKTtcbiAgICAgICAgaWYgKCFleGlzdHMgJiYgdGhpcy5hdHAgPj0gQkFSUklFUl9DT1NUKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZUJhcnJpZXIoc2xvdC5pZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnNlbGVjdGVkRGVwbG95ID0gbnVsbDtcbiAgICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgICAgdGhpcy5zeW5jSFVEKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMy4gRGVwbG95aW5nIGEgV2hpdGUgQmxvb2QgQ2VsbCBvbiBhIFRpc3N1ZSBEZWZlbnNlIFBhZFxuICAgIGlmICh0aGlzLnNlbGVjdGVkRGVwbG95KSB7XG4gICAgICBjb25zdCBwYWQgPSBERUZFTlNFX1BBRFMuZmluZCgocCkgPT4gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3eCwgd3ksIHAueCwgcC55KSA8PSA0MCk7XG4gICAgICBpZiAocGFkKSB7XG4gICAgICAgIGNvbnN0IG9jY3VwaWVkID0gQXJyYXkuZnJvbSh0aGlzLnVuaXRzLnZhbHVlcygpKS5zb21lKCh1KSA9PiB1LnN0YXRlLnBhZElkID09PSBwYWQuaWQpO1xuICAgICAgICBjb25zdCBjZmcgPSBVTklUX0NPTkZJR1NbdGhpcy5zZWxlY3RlZERlcGxveV07XG4gICAgICAgIGlmICghb2NjdXBpZWQgJiYgdGhpcy5hdHAgPj0gY2ZnLmNvc3QpIHtcbiAgICAgICAgICB0aGlzLnBsYWNlVW5pdCh0aGlzLnNlbGVjdGVkRGVwbG95LCBwYWQuaWQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zZWxlY3RlZERlcGxveSA9IG51bGw7XG4gICAgICB0aGlzLmRyYXdQYWRzQW5kU2xvdHMoKTtcbiAgICAgIHRoaXMuc3luY0hVRCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDQuIEluc3BlY3QgYW4gZXhpc3RpbmcgdW5pdCBvciBiYXJyaWVyXG4gICAgZm9yIChjb25zdCBbaWQsIHV2XSBvZiB0aGlzLnVuaXRzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCB1di5zdGF0ZS54LCB1di5zdGF0ZS55KSA8PSAzNikge1xuICAgICAgICB0aGlzLmluc3BlY3RlZFVuaXRJZCA9IGlkO1xuICAgICAgICB0aGlzLmluc3BlY3RlZEJhcnJpZXJJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpJyk7XG4gICAgICAgIHRoaXMudWk/LnNob3dVbml0SW5zcGVjdG9yKHV2LnN0YXRlLCB0aGlzLmF0cCk7XG4gICAgICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIGJ2XSBvZiB0aGlzLmJhcnJpZXJzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od3gsIHd5LCBidi5zdGF0ZS54LCBidi5zdGF0ZS55KSA8PSAzNikge1xuICAgICAgICB0aGlzLmluc3BlY3RlZEJhcnJpZXJJZCA9IGlkO1xuICAgICAgICB0aGlzLmluc3BlY3RlZFVuaXRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpJyk7XG4gICAgICAgIHRoaXMudWk/LnNob3dCYXJyaWVySW5zcGVjdG9yKGJ2LnN0YXRlLCB0aGlzLmF0cCk7XG4gICAgICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jbG9zZUluc3BlY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVVuaXQodHlwZTogVW5pdFR5cGUsIHBhZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBwYWQgPSBERUZFTlNFX1BBRFMuZmluZCgocCkgPT4gcC5pZCA9PT0gcGFkSWQpO1xuICAgIGlmICghcGFkKSByZXR1cm47XG4gICAgY29uc3QgY2ZnID0gVU5JVF9DT05GSUdTW3R5cGVdO1xuICAgIHRoaXMuYXRwIC09IGNmZy5jb3N0O1xuXG4gICAgY29uc3QgaWQgPSBgdW5pdF8ke3RoaXMuaWRDb3VudGVyKyt9YDtcbiAgICBjb25zdCBzdGF0ZTogUGxhY2VkVW5pdFN0YXRlID0ge1xuICAgICAgaWQsXG4gICAgICB0eXBlLFxuICAgICAgcGFkSWQsXG4gICAgICB4OiBwYWQueCxcbiAgICAgIHk6IHBhZC55LFxuICAgICAgbGV2ZWw6IDEsXG4gICAgICBjb29sZG93bjogMC4xLFxuICAgICAga2lsbHM6IDAsXG4gICAgICB0b3RhbFNwZW50OiBjZmcuY29zdCxcbiAgICAgIHNjYW5uaW5nQW50aWdlbjogbnVsbCxcbiAgICB9O1xuXG4gICAgY29uc3QgYmFzZVNjYWxlID0gMC4yNDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBhZC54LCBwYWQueSwgY2ZnLnNwcml0ZUtleSlcbiAgICAgIC5zZXRTY2FsZShiYXNlU2NhbGUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuICAgIGNvbnN0IHJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMudW5pdHMuc2V0KGlkLCB7IHN0YXRlLCBzcHJpdGUsIHJpbmdHZngsIGJhc2VTY2FsZSwgcHVsc2VUaW1lOiBNYXRoLnJhbmRvbSgpICogNiB9KTtcbiAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICB4OiBwYWQueCxcbiAgICAgIHk6IHBhZC55LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogNDgsXG4gICAgICBjb2xvcjogY2ZnLmNvbG9yLFxuICAgICAgbGlmZTogMC4zNSxcbiAgICAgIG1heExpZmU6IDAuMzUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwbGFjZScpO1xuICAgIHRoaXMuc2VsZWN0ZWREZXBsb3kgPSBudWxsO1xuICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUJhcnJpZXIoc2xvdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gQkFSUklFUl9TTE9UUy5maW5kKChzKSA9PiBzLmlkID09PSBzbG90SWQpO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIHRoaXMuYXRwIC09IEJBUlJJRVJfQ09TVDtcblxuICAgIGNvbnN0IGlkID0gYGJhcnJpZXJfJHt0aGlzLmlkQ291bnRlcisrfWA7XG4gICAgY29uc3Qgc3RhdGU6IFBsYWNlZEJhcnJpZXJTdGF0ZSA9IHtcbiAgICAgIGlkLFxuICAgICAgc2xvdElkLFxuICAgICAgbGFuZTogc2xvdC5sYW5lLFxuICAgICAgeDogc2xvdC54LFxuICAgICAgeTogc2xvdC55LFxuICAgICAgaHA6IEJBUlJJRVJfTUFYX0hQLFxuICAgICAgbWF4SHA6IEJBUlJJRVJfTUFYX0hQLFxuICAgICAgdG90YWxTcGVudDogQkFSUklFUl9DT1NULFxuICAgIH07XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHNsb3QueCwgc2xvdC55LCAnbXVjdXNfYmFycmllcicpXG4gICAgICAuc2V0U2NhbGUoMC4yMilcbiAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgY29uc3QgYmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLmJhcnJpZXJzLnNldChpZCwgeyBzdGF0ZSwgc3ByaXRlLCBiYXJHZnggfSk7XG4gICAgdGhpcy5yaW5nQnVyc3RzLnB1c2goe1xuICAgICAgeDogc2xvdC54LFxuICAgICAgeTogc2xvdC55LFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgbWF4UmFkaXVzOiA0NCxcbiAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgIGxpZmU6IDAuMzUsXG4gICAgICBtYXhMaWZlOiAwLjM1LFxuICAgIH0pO1xuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYmFycmllcicpO1xuICAgIHRoaXMuc2VsZWN0ZWREZXBsb3kgPSBudWxsO1xuICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgLy8gLS0tIEVNRVJHRU5DWSBBQklMSVRJRVMgLS0tXG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRmV2ZXJTdXJnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBBQklMSVRZX0NPTkZJR1MuZmV2ZXI7XG4gICAgdGhpcy5hYmlsaXR5Q29vbGRvd25zLmZldmVyID0gY2ZnLmNvb2xkb3duO1xuICAgIHRoaXMuZmV2ZXJSZW1haW5pbmcgPSBjZmcuZHVyYXRpb247XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnZmV2ZXInKTtcbiAgICB0aGlzLnVpPy5zaG93VG9hc3QoXG4gICAgICAnRkVWRVIgU1VSR0UgQUNUSVZFISBXaGl0ZSBCbG9vZCBDZWxscyBib29zdGVkICs1NSUsIFBhdGhvZ2VucyBzbG93ZWQgLTM1JSEnLFxuICAgICAgJ2ZldmVyJyxcbiAgICAgIDM1MDBcbiAgICApO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ2hlbWljYWxGbG9vZCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gQUJJTElUWV9DT05GSUdTLmNoZW1pY2FsO1xuICAgIHRoaXMuYWJpbGl0eUNvb2xkb3ducy5jaGVtaWNhbCA9IGNmZy5jb29sZG93bjtcbiAgICB0aGlzLnNlbGVjdGVkQWJpbGl0eSA9IG51bGw7XG5cbiAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICB4OiB3eCxcbiAgICAgIHk6IHd5LFxuICAgICAgcmFkaXVzOiAxNCxcbiAgICAgIG1heFJhZGl1czogY2ZnLnJhZGl1cyxcbiAgICAgIGNvbG9yOiAweDJkZDRiZixcbiAgICAgIGxpZmU6IDAuNixcbiAgICAgIG1heExpZmU6IDAuNixcbiAgICB9KTtcbiAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICB4OiB3eCxcbiAgICAgIHk6IHd5LFxuICAgICAgcmFkaXVzOiA4LFxuICAgICAgbWF4UmFkaXVzOiBjZmcucmFkaXVzICogMC43MixcbiAgICAgIGNvbG9yOiAweGEzZTYzNSxcbiAgICAgIGxpZmU6IDAuNDUsXG4gICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgIH0pO1xuXG4gICAgbGV0IGhpdHMgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhdGhvZ2Vucykge1xuICAgICAgaWYgKHAuZGVhZCkgY29udGludWU7XG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3eCwgd3ksIHAueCwgcC55KSA8PSBjZmcucmFkaXVzKSB7XG4gICAgICAgIHAud2Vha2VuVGltZXIgPSBNYXRoLm1heChwLndlYWtlblRpbWVyLCBjZmcuZHVyYXRpb24pO1xuICAgICAgICBwLnNsb3dUaW1lciA9IE1hdGgubWF4KHAuc2xvd1RpbWVyLCAyLjUpO1xuICAgICAgICB0aGlzLmRhbWFnZVBhdGhvZ2VuKHAsIDg1LCBudWxsKTtcbiAgICAgICAgaGl0cysrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NoZW1pY2FsJyk7XG4gICAgdGhpcy51aT8uc2hvd1RvYXN0KFxuICAgICAgYENIRU1JQ0FMIEZMT09EISBDeXRva2luZSBidXJzdCBoaXQgJHtoaXRzfSBwYXRob2dlbiR7aGl0cyA9PT0gMSA/ICcnIDogJ3MnfSAmIHdlYWtlbmVkIGFybW9yIWAsXG4gICAgICAnc3dhcm0nLFxuICAgICAgMjgwMFxuICAgICk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJMeW1waERyb3Aod3g6IG51bWJlciwgd3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IEFCSUxJVFlfQ09ORklHUy5seW1waDtcbiAgICB0aGlzLmFiaWxpdHlDb29sZG93bnMubHltcGggPSBjZmcuY29vbGRvd247XG4gICAgdGhpcy5zZWxlY3RlZEFiaWxpdHkgPSBudWxsO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKGkgKiBNYXRoLlBJICogMikgLyAzO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHd4LCB3eSwgJ2JjZWxsJylcbiAgICAgICAgLnNldFNjYWxlKDAuMTYpXG4gICAgICAgIC5zZXRUaW50KDB4ZTg3OWY5KVxuICAgICAgICAuc2V0RGVwdGgoMTcpO1xuICAgICAgdGhpcy5seW1waERyb25lcy5wdXNoKHtcbiAgICAgICAgY2VudGVyWDogd3gsXG4gICAgICAgIGNlbnRlclk6IHd5LFxuICAgICAgICBhbmdsZSxcbiAgICAgICAgb3JiaXRSYWRpdXM6IDQyLFxuICAgICAgICBsaWZlOiBjZmcuZHVyYXRpb24sXG4gICAgICAgIGZpcmVDZDogMC4xNSAqIGksXG4gICAgICAgIHg6IHd4LFxuICAgICAgICB5OiB3eSxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5yaW5nQnVyc3RzLnB1c2goe1xuICAgICAgeDogd3gsXG4gICAgICB5OiB3eSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXM6IDk1LFxuICAgICAgY29sb3I6IDB4YzA4NGZjLFxuICAgICAgbGlmZTogMC40NSxcbiAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdseW1waCcpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdCgnTFlNUEggTk9ERSBEUk9QISBSYXBpZC1yZXNwb25zZSBwYXRyb2wgc3F1YWQgZGVwbG95ZWQhJywgJ2luZm8nLCAyODAwKTtcbiAgICB0aGlzLnN5bmNIVUQoKTtcbiAgfVxuXG4gIC8vIC0tLSBTSU1VTEFUSU9OIExPT1AgKGRldGVybWluaXN0aWMgc3RlcFNpbXVsYXRpb24gdXNlZCBieSBib3RoIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0pIC0tLVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zaW1UaW1lICs9IGNsYW1wZWQ7XG4gICAgICB0aGlzLnN0ZXBBbWJpZW50VmlzdWFscyhjbGFtcGVkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oY2xhbXBlZCAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbih0b3RhbFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZpeGVkRHQgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRvdGFsU2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDFlLTYpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZml4ZWREdCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc2ltVGltZSArPSBkdDtcbiAgICAgIHRoaXMuc3RlcEFtYmllbnRWaXN1YWxzKGR0KTtcblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zdGVwQ29vbGRvd25zKGR0KTtcbiAgICAgICAgdGhpcy5zdGVwU3Bhd25zKGR0KTtcbiAgICAgICAgdGhpcy5zdGVwUGF0aG9nZW5zKGR0KTtcbiAgICAgICAgdGhpcy5zdGVwVW5pdHMoZHQpO1xuICAgICAgICB0aGlzLnN0ZXBMeW1waERyb25lcyhkdCk7XG4gICAgICAgIHRoaXMuc3RlcFByb2plY3RpbGVzKGR0KTtcbiAgICAgICAgdGhpcy5zdGVwRWZmZWN0cyhkdCk7XG4gICAgICAgIHRoaXMuY2hlY2tXYXZlQ29tcGxldGUoKTtcbiAgICAgIH1cbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckVmZmVjdHMoKTtcbiAgICB0aGlzLmh1ZFN5bmNBY2N1bSArPSB0b3RhbFNlY29uZHM7XG4gICAgaWYgKHRoaXMuaHVkU3luY0FjY3VtID49IDAuMTIpIHtcbiAgICAgIHRoaXMuaHVkU3luY0FjY3VtID0gMDtcbiAgICAgIHRoaXMuc3luY0hVRCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEFtYmllbnRWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBUaXNzdWUgY29yZSBicmVhdGhpbmdcbiAgICBpZiAodGhpcy50aXNzdWVDb3JlU3ByaXRlKSB7XG4gICAgICBjb25zdCBzID0gMC41MyArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNikgKiAwLjAyMjtcbiAgICAgIHRoaXMudGlzc3VlQ29yZVNwcml0ZS5zZXRTY2FsZShzKTtcbiAgICB9XG5cbiAgICAvLyBGbG93aW5nIHJlZCBibG9vZCBjZWxsc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmJsb29kTW90ZXMpIHtcbiAgICAgIG0uZGlzdCArPSBtLnNwZWVkICogZHQ7XG4gICAgICBpZiAobS5kaXN0ID4gdGhpcy5sYW5lVG90YWxMZW5ndGhbbS5sYW5lXSkge1xuICAgICAgICBtLmRpc3QgLT0gdGhpcy5sYW5lVG90YWxMZW5ndGhbbS5sYW5lXTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5kcmF3Rmxvd2luZ0Jsb29kKCk7XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZERlcGxveSkge1xuICAgICAgdGhpcy5kcmF3UGFkc0FuZFNsb3RzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwQ29vbGRvd25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mZXZlclJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMuZmV2ZXJSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmZldmVyUmVtYWluaW5nIC0gZHQpO1xuICAgIH1cbiAgICAoT2JqZWN0LmtleXModGhpcy5hYmlsaXR5Q29vbGRvd25zKSBhcyBBYmlsaXR5VHlwZVtdKS5mb3JFYWNoKChrKSA9PiB7XG4gICAgICBpZiAodGhpcy5hYmlsaXR5Q29vbGRvd25zW2tdID4gMCkge1xuICAgICAgICB0aGlzLmFiaWxpdHlDb29sZG93bnNba10gPSBNYXRoLm1heCgwLCB0aGlzLmFiaWxpdHlDb29sZG93bnNba10gLSBkdCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZm9yIChjb25zdCBzaGFwZSBvZiBBTlRJR0VOX09SREVSKSB7XG4gICAgICBpZiAodGhpcy5tZW1vcnlbc2hhcGVdLnN3YXJtQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIHRoaXMubWVtb3J5W3NoYXBlXS5zd2FybUNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5tZW1vcnlbc2hhcGVdLnN3YXJtQ29vbGRvd24gLSBkdCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU3Bhd25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zcGF3blF1ZXVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXduUXVldWUpIHtcbiAgICAgIHMuZGVsYXkgLT0gZHQ7XG4gICAgfVxuICAgIHdoaWxlICh0aGlzLnNwYXduUXVldWUubGVuZ3RoID4gMCAmJiB0aGlzLnNwYXduUXVldWVbMF0uZGVsYXkgPD0gMCkge1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuc3Bhd25RdWV1ZS5zaGlmdCgpITtcbiAgICAgIHRoaXMuc3Bhd25QYXRob2dlbihuZXh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGF0aG9nZW4oc3BlYzogU2NoZWR1bGVkU3Bhd24pOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuc2FtcGxlTGFuZShzcGVjLmxhbmUsIDApO1xuICAgIGNvbnN0IGlzQm9zcyA9IHNwZWMua2luZCA9PT0gJ2Jvc3NfdmlydXMnO1xuICAgIGNvbnN0IGlzVmlydXMgPSBzcGVjLmtpbmQgPT09ICd2aXJ1cycgfHwgaXNCb3NzO1xuXG4gICAgY29uc3QgYmFzZUhwID0gaXNCb3NzID8gODYwIDogaXNWaXJ1cyA/IDk1IDogMTEyO1xuICAgIGNvbnN0IGJhc2VTcGVlZCA9IGlzQm9zcyA/IDQwIDogaXNWaXJ1cyA/IDY2IDogNTQ7XG4gICAgY29uc3QgbWF4SHAgPSBNYXRoLnJvdW5kKGJhc2VIcCAqIHNwZWMuaHBTY2FsZSAqICgxICsgKHRoaXMud2F2ZSAtIDEpICogMC4xNCkpO1xuXG4gICAgY29uc3Qgc3ByaXRlS2V5ID0gaXNWaXJ1cyA/ICd2aXJ1cycgOiAnYmFjdGVyaWEnO1xuICAgIGNvbnN0IHNjYWxlID0gaXNCb3NzID8gMC4zNiA6IGlzVmlydXMgPyAwLjIxIDogMC4yMjtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3RhcnQueCwgc3RhcnQueSwgc3ByaXRlS2V5KVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldERlcHRoKGlzQm9zcyA/IDE0IDogMTIpO1xuICAgIGNvbnN0IGJhZGdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG5cbiAgICBjb25zdCBlbnRpdHk6IFBhdGhvZ2VuRW50aXR5ID0ge1xuICAgICAgaWQ6IGBwYXRoXyR7dGhpcy5pZENvdW50ZXIrK31gLFxuICAgICAga2luZDogc3BlYy5raW5kLFxuICAgICAgYW50aWdlbjogc3BlYy5hbnRpZ2VuLFxuICAgICAgbGFuZTogc3BlYy5sYW5lLFxuICAgICAgcGF0aERpc3Q6IDAsXG4gICAgICB4OiBzdGFydC54LFxuICAgICAgeTogc3RhcnQueSxcbiAgICAgIGhwOiBtYXhIcCxcbiAgICAgIG1heEhwLFxuICAgICAgYmFzZVNwZWVkOiBiYXNlU3BlZWQgKiBzcGVjLnNwZWVkU2NhbGUsXG4gICAgICByZXdhcmRBdHA6IGlzQm9zcyA/IDkwIDogaXNWaXJ1cyA/IDE4IDogMTUsXG4gICAgICBzY29yZVZhbHVlOiBpc0Jvc3MgPyA0MDAgOiBpc1ZpcnVzID8gNjUgOiA0NSxcbiAgICAgIHRpc3N1ZURhbWFnZTogaXNCb3NzID8gNSA6IDEsXG4gICAgICBzbG93VGltZXI6IDAsXG4gICAgICB3ZWFrZW5UaW1lcjogMCxcbiAgICAgIG11dGF0ZVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBtdXRhdGlvbkJvb3N0VGltZXI6IDAsXG4gICAgICBtdXRhdGlvbkRpc3J1cHRlZFRpbWVyOiAwLFxuICAgICAgc3ByaXRlLFxuICAgICAgYmFkZ2VHZngsXG4gICAgICBkZWFkOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgdGhpcy5wYXRob2dlbnMucHVzaChlbnRpdHkpO1xuXG4gICAgLy8gU2Vjb25kYXJ5IEV4cG9zdXJlIENoZWNrOiBpZiBNZW1vcnkgQi1DZWxscyBhbHJlYWR5IGtub3cgdGhpcyBhbnRpZ2VuLCB0cmlnZ2VyIGluc3RhbnQgQW50aWJvZHkgU3dhcm0hXG4gICAgY29uc3QgbWVtID0gdGhpcy5tZW1vcnlbc3BlYy5hbnRpZ2VuXTtcbiAgICBpZiAobWVtLnRyYWluZWQgJiYgbWVtLnN3YXJtQ29vbGRvd24gPD0gMCkge1xuICAgICAgbWVtLnN3YXJtQ29vbGRvd24gPSA0LjI7XG4gICAgICB0aGlzLmxhdW5jaE1lbW9yeVN3YXJtKHNwZWMuYW50aWdlbik7XG4gICAgICBjb25zdCBiYW5uZXJLZXkgPSBgJHt0aGlzLndhdmV9XyR7c3BlYy5hbnRpZ2VufWA7XG4gICAgICBpZiAoIXRoaXMuc2VlbldhdmVTd2FybUJhbm5lci5oYXMoYmFubmVyS2V5KSkge1xuICAgICAgICB0aGlzLnNlZW5XYXZlU3dhcm1CYW5uZXIuYWRkKGJhbm5lcktleSk7XG4gICAgICAgIHRoaXMudWk/LnNob3dUb2FzdChcbiAgICAgICAgICBgU0VDT05EQVJZIEVYUE9TVVJFISAke0FOVElHRU5fTUVUQVtzcGVjLmFudGlnZW5dLmxhYmVsfSBNZW1vcnkgQi1DZWxscyBsYXVuY2ggaW5zdGFudCBhbnRpYm9keSBzd2FybSFgLFxuICAgICAgICAgICdzd2FybScsXG4gICAgICAgICAgMzQwMFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF1bmNoTWVtb3J5U3dhcm0oc2hhcGU6IEFudGlnZW5TaGFwZSk6IHZvaWQge1xuICAgIGNvbnN0IHRhcmdldHMgPSB0aGlzLnBhdGhvZ2Vucy5maWx0ZXIoKHApID0+ICFwLmRlYWQgJiYgcC5hbnRpZ2VuID09PSBzaGFwZSk7XG4gICAgaWYgKHRhcmdldHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdtZW1vcnlfc3dhcm0nLCAzMDApO1xuXG4gICAgLy8gTGF1bmNoIGhvbWluZyBsb2NrLWFuZC1rZXkgYW50aWJvZGllcyBmcm9tIGV4aXN0aW5nIEItQ2VsbHMgKG9yIGZyb20gdGhlIFRpc3N1ZSBDb3JlIE1lbW9yeSBSZXNlcnZlKVxuICAgIGNvbnN0IGJjZWxscyA9IEFycmF5LmZyb20odGhpcy51bml0cy52YWx1ZXMoKSkuZmlsdGVyKCh1KSA9PiB1LnN0YXRlLnR5cGUgPT09ICdiY2VsbCcpO1xuICAgIGNvbnN0IG9yaWdpbnM6IFZlYzJbXSA9XG4gICAgICBiY2VsbHMubGVuZ3RoID4gMFxuICAgICAgICA/IGJjZWxscy5tYXAoKGIpID0+ICh7IHg6IGIuc3RhdGUueCwgeTogYi5zdGF0ZS55IH0pKVxuICAgICAgICA6IFt7IHg6IFRJU1NVRV9DT1JFX1BPUy54IC0gNDUsIHk6IFRJU1NVRV9DT1JFX1BPUy55IH1dO1xuXG4gICAgY29uc3Qgc3dhcm1Db3VudCA9IE1hdGgubWluKDgsIE1hdGgubWF4KDQsIHRhcmdldHMubGVuZ3RoICogMikpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3dhcm1Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBvcmlnaW4gPSBvcmlnaW5zW2kgJSBvcmlnaW5zLmxlbmd0aF07XG4gICAgICBjb25zdCB0Z3QgPSB0YXJnZXRzW2kgJSB0YXJnZXRzLmxlbmd0aF07XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHRndC55IC0gb3JpZ2luLnksIHRndC54IC0gb3JpZ2luLngpICsgKGkgLSBzd2FybUNvdW50IC8gMikgKiAwLjE4O1xuICAgICAgdGhpcy5zcGF3blByb2plY3RpbGUoe1xuICAgICAgICB4OiBvcmlnaW4ueCxcbiAgICAgICAgeTogb3JpZ2luLnksXG4gICAgICAgIGFuZ2xlOiBhbmcsXG4gICAgICAgIHNwZWVkOiA0NDAsXG4gICAgICAgIGRhbWFnZTogNDQsXG4gICAgICAgIHRhcmdldElkOiB0Z3QuaWQsXG4gICAgICAgIGtpbmQ6ICdhbnRpYm9keScsXG4gICAgICAgIGFudGlnZW46IHNoYXBlLFxuICAgICAgICBpc01lbW9yeVN3YXJtOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgb3JpZ2lucy5mb3JFYWNoKChvKSA9PiB7XG4gICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgIHg6IG8ueCxcbiAgICAgICAgeTogby55LFxuICAgICAgICByYWRpdXM6IDEwLFxuICAgICAgICBtYXhSYWRpdXM6IDcyLFxuICAgICAgICBjb2xvcjogQU5USUdFTl9NRVRBW3NoYXBlXS5jb2xvck51bSxcbiAgICAgICAgbGlmZTogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGF0aG9nZW5zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXRob2dlbnMpIHtcbiAgICAgIGlmIChwLmRlYWQpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAocC5zbG93VGltZXIgPiAwKSBwLnNsb3dUaW1lciA9IE1hdGgubWF4KDAsIHAuc2xvd1RpbWVyIC0gZHQpO1xuICAgICAgaWYgKHAud2Vha2VuVGltZXIgPiAwKSBwLndlYWtlblRpbWVyID0gTWF0aC5tYXgoMCwgcC53ZWFrZW5UaW1lciAtIGR0KTtcbiAgICAgIGlmIChwLm11dGF0aW9uRGlzcnVwdGVkVGltZXIgPiAwKSB7XG4gICAgICAgIHAubXV0YXRpb25EaXNydXB0ZWRUaW1lciA9IE1hdGgubWF4KDAsIHAubXV0YXRpb25EaXNydXB0ZWRUaW1lciAtIGR0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTXV0YXRpbmcgdmlydXNlcyBwZXJpb2RpY2FsbHkgc3VyZ2UgdW5sZXNzIGRpc3J1cHRlZCBieSBhIEtpbGxlciBULUNlbGxcbiAgICAgIGNvbnN0IGlzVmlydXMgPSBwLmtpbmQgPT09ICd2aXJ1cycgfHwgcC5raW5kID09PSAnYm9zc192aXJ1cyc7XG4gICAgICBpZiAoaXNWaXJ1cykge1xuICAgICAgICBwLm11dGF0ZVBoYXNlICs9IGR0ICogMy44O1xuICAgICAgICBpZiAocC5tdXRhdGlvbkRpc3J1cHRlZFRpbWVyIDw9IDAgJiYgTWF0aC5zaW4ocC5tdXRhdGVQaGFzZSAqIDAuNDUpID4gMC44OCkge1xuICAgICAgICAgIHAubXV0YXRpb25Cb29zdFRpbWVyID0gMC42O1xuICAgICAgICB9XG4gICAgICAgIGlmIChwLm11dGF0aW9uQm9vc3RUaW1lciA+IDApIHAubXV0YXRpb25Cb29zdFRpbWVyID0gTWF0aC5tYXgoMCwgcC5tdXRhdGlvbkJvb3N0VGltZXIgLSBkdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENhbGN1bGF0ZSBlZmZlY3RpdmUgbW92ZW1lbnQgc3BlZWRcbiAgICAgIGxldCBzcGVlZE11bHQgPSAxLjA7XG4gICAgICBpZiAodGhpcy5mZXZlclJlbWFpbmluZyA+IDApIHNwZWVkTXVsdCAqPSAwLjY1O1xuICAgICAgaWYgKHAuc2xvd1RpbWVyID4gMCkgc3BlZWRNdWx0ICo9IDAuNTU7XG4gICAgICBpZiAocC5tdXRhdGlvbkJvb3N0VGltZXIgPiAwICYmIHAubXV0YXRpb25EaXNydXB0ZWRUaW1lciA8PSAwKSBzcGVlZE11bHQgKj0gMS4zMjtcblxuICAgICAgLy8gRmF0dHkgVGlzc3VlIFBvY2tldCBzdWJ0bGUgc2xvd2luZ1xuICAgICAgZm9yIChjb25zdCBwb2NrZXQgb2YgRkFUVFlfUE9DS0VUUykge1xuICAgICAgICBjb25zdCBkeCA9IChwLnggLSBwb2NrZXQueCkgLyAocG9ja2V0LnJ4ICsgNDIpO1xuICAgICAgICBjb25zdCBkeSA9IChwLnkgLSBwb2NrZXQueSkgLyAocG9ja2V0LnJ5ICsgNDIpO1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gMSkge1xuICAgICAgICAgIHNwZWVkTXVsdCAqPSAwLjg4O1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNraW4gJiBNdWN1cyBCYXJyaWVyIGNvbGxpc2lvbiAmIHNsb3dpbmdcbiAgICAgIGZvciAoY29uc3QgW2JJZCwgYnZdIG9mIHRoaXMuYmFycmllcnMuZW50cmllcygpKSB7XG4gICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHAueCwgcC55LCBidi5zdGF0ZS54LCBidi5zdGF0ZS55KSA8PSAzNikge1xuICAgICAgICAgIHNwZWVkTXVsdCAqPSAwLjQyO1xuICAgICAgICAgIGJ2LnN0YXRlLmhwIC09IChwLmtpbmQgPT09ICdib3NzX3ZpcnVzJyA/IDI0IDogOSkgKiBkdDtcbiAgICAgICAgICBpZiAoYnYuc3RhdGUuaHAgPD0gMCkge1xuICAgICAgICAgICAgYnYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICAgIGJ2LmJhckdmeC5kZXN0cm95KCk7XG4gICAgICAgICAgICB0aGlzLmJhcnJpZXJzLmRlbGV0ZShiSWQpO1xuICAgICAgICAgICAgaWYgKHRoaXMuaW5zcGVjdGVkQmFycmllcklkID09PSBiSWQpIHRoaXMuY2xvc2VJbnNwZWN0b3IoKTtcbiAgICAgICAgICAgIHRoaXMuZHJhd1BhZHNBbmRTbG90cygpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBwLnBhdGhEaXN0ICs9IHAuYmFzZVNwZWVkICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICBjb25zdCBzYW1wbGUgPSB0aGlzLnNhbXBsZUxhbmUocC5sYW5lLCBwLnBhdGhEaXN0KTtcbiAgICAgIHAueCA9IHNhbXBsZS54O1xuICAgICAgcC55ID0gc2FtcGxlLnk7XG5cbiAgICAgIHAuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIGlmIChpc1ZpcnVzKSB7XG4gICAgICAgIHAuc3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuc2ltVGltZSAqIDEuNCArIHAubXV0YXRlUGhhc2UgKiAwLjI1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuc3ByaXRlLnNldFJvdGF0aW9uKHNhbXBsZS5hbmdsZSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEwICsgcC5tdXRhdGVQaGFzZSkgKiAwLjEyKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmF3UGF0aG9nZW5PdmVybGF5cyhwKTtcblxuICAgICAgLy8gUmVhY2hlZCBIZWFsdGh5IFRpc3N1ZSBDb3JlXG4gICAgICBpZiAoc2FtcGxlLmRvbmUpIHtcbiAgICAgICAgcC5kZWFkID0gdHJ1ZTtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICBwLmJhZGdlR2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSBwLnRpc3N1ZURhbWFnZSk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2hpdF90aXNzdWUnLCAxMjApO1xuICAgICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgICAgeDogVElTU1VFX0NPUkVfUE9TLngsXG4gICAgICAgICAgeTogVElTU1VFX0NPUkVfUE9TLnksXG4gICAgICAgICAgcmFkaXVzOiAxOCxcbiAgICAgICAgICBtYXhSYWRpdXM6IDk2LFxuICAgICAgICAgIGNvbG9yOiAweGY0M2Y1ZSxcbiAgICAgICAgICBsaWZlOiAwLjQ1LFxuICAgICAgICAgIG1heExpZmU6IDAuNDUsXG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJFbmRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEJhcnJpZXIgSFAgYmFyc1xuICAgIGZvciAoY29uc3QgYnYgb2YgdGhpcy5iYXJyaWVycy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgZyA9IGJ2LmJhckdmeDtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIGJ2LnN0YXRlLmhwIC8gYnYuc3RhdGUubWF4SHApO1xuICAgICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOCk7XG4gICAgICBnLmZpbGxSZWN0KGJ2LnN0YXRlLnggLSAyMCwgYnYuc3RhdGUueSAtIDMwLCA0MCwgNSk7XG4gICAgICBnLmZpbGxTdHlsZShwY3QgPiAwLjQgPyAweDM0ZDM5OSA6IDB4ZmI3MTg1LCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoYnYuc3RhdGUueCAtIDE5LCBidi5zdGF0ZS55IC0gMjksIDM4ICogcGN0LCAzKTtcbiAgICB9XG5cbiAgICB0aGlzLnBhdGhvZ2VucyA9IHRoaXMucGF0aG9nZW5zLmZpbHRlcigocCkgPT4gIXAuZGVhZCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXRob2dlbk92ZXJsYXlzKHA6IFBhdGhvZ2VuRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHAuYmFkZ2VHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgaXNWaXJ1cyA9IHAua2luZCA9PT0gJ3ZpcnVzJyB8fCBwLmtpbmQgPT09ICdib3NzX3ZpcnVzJztcbiAgICBjb25zdCBtZXRhID0gQU5USUdFTl9NRVRBW3AuYW50aWdlbl07XG5cbiAgICAvLyBNdXRhdGluZyBWaXJ1cyBJbmRpY2F0b3JzOiBQdWxzaW5nIEF1cmEgKyBEaXN0b3J0aW9uIFJpcHBsZXNcbiAgICBpZiAoaXNWaXJ1cykge1xuICAgICAgY29uc3QgYXVyYVIgPSAocC5raW5kID09PSAnYm9zc192aXJ1cycgPyA0NiA6IDI3KSArIE1hdGguc2luKHAubXV0YXRlUGhhc2UgKiAyKSAqIDQ7XG4gICAgICBjb25zdCBhdXJhQ29sb3IgPSBwLm11dGF0aW9uRGlzcnVwdGVkVGltZXIgPiAwID8gMHgzOGJkZjggOiAweGQ5NDZlZjtcbiAgICAgIGcubGluZVN0eWxlKDIsIGF1cmFDb2xvciwgMC40Mik7XG4gICAgICBnLnN0cm9rZUNpcmNsZShwLngsIHAueSwgYXVyYVIpO1xuXG4gICAgICAvLyBFeHBhbmRpbmcgZGlzdG9ydGlvbiByaXBwbGVcbiAgICAgIGNvbnN0IHJpcHBsZUZyYWMgPSAodGhpcy5zaW1UaW1lICogMS4xICsgcC5tdXRhdGVQaGFzZSkgJSAxO1xuICAgICAgZy5saW5lU3R5bGUoMS42LCAweGZiNzE4NSwgKDEgLSByaXBwbGVGcmFjKSAqIDAuNTUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocC54LCBwLnksIGF1cmFSICogKDAuNzUgKyByaXBwbGVGcmFjICogMC43NSkpO1xuICAgIH1cblxuICAgIC8vIFdlYWtlbmVkIGNoZW1pY2FsIGZsb29kIGF1cmFcbiAgICBpZiAocC53ZWFrZW5UaW1lciA+IDApIHtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MmRkNGJmLCAwLjY1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCAyNCk7XG4gICAgfVxuXG4gICAgLy8gR2VvbWV0cmljIExvY2stYW5kLUtleSBBbnRpZ2VuIFNoYXBlIEJhZGdlIChhYm92ZS1yaWdodCBvZiBwYXRob2dlbilcbiAgICBjb25zdCBieCA9IHAueCArIChwLmtpbmQgPT09ICdib3NzX3ZpcnVzJyA/IDI0IDogMTUpO1xuICAgIGNvbnN0IGJ5ID0gcC55IC0gKHAua2luZCA9PT0gJ2Jvc3NfdmlydXMnID8gMjYgOiAxNik7XG4gICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuODgpO1xuICAgIGcuZmlsbENpcmNsZShieCwgYnksIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjYsIG1ldGEuY29sb3JOdW0sIDAuOTUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGJ4LCBieSwgMTApO1xuICAgIHRoaXMuZHJhd0FudGlnZW5TaGFwZShnLCBwLmFudGlnZW4sIGJ4LCBieSwgNiwgbWV0YS5jb2xvck51bSk7XG5cbiAgICAvLyBDb21wYWN0IEhlYWx0aCBCYXJcbiAgICBjb25zdCBiYXJXID0gcC5raW5kID09PSAnYm9zc192aXJ1cycgPyA1NCA6IDMyO1xuICAgIGNvbnN0IGJhclkgPSBwLnkgKyAocC5raW5kID09PSAnYm9zc192aXJ1cycgPyAzOCA6IDIyKTtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBwLmhwIC8gcC5tYXhIcCk7XG4gICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuODIpO1xuICAgIGcuZmlsbFJlY3QocC54IC0gYmFyVyAvIDIsIGJhclksIGJhclcsIDUpO1xuICAgIGcuZmlsbFN0eWxlKHBjdCA+IDAuNSA/IDB4NGFkZTgwIDogcGN0ID4gMC4yNSA/IDB4ZmJiZjI0IDogMHhmYjcxODUsIDEpO1xuICAgIGcuZmlsbFJlY3QocC54IC0gYmFyVyAvIDIgKyAxLCBiYXJZICsgMSwgKGJhclcgLSAyKSAqIHBjdCwgMyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbnRpZ2VuU2hhcGUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHNoYXBlOiBBbnRpZ2VuU2hhcGUsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICByOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgaWYgKHNoYXBlID09PSAnY2lyY2xlJykge1xuICAgICAgZy5maWxsQ2lyY2xlKHgsIHksIHIgKiAwLjg1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNoYXBlID09PSAndHJpYW5nbGUnKSB7XG4gICAgICBnLmZpbGxUcmlhbmdsZSh4LCB5IC0gciwgeCArIHIgKiAwLjkyLCB5ICsgciAqIDAuNzgsIHggLSByICogMC45MiwgeSArIHIgKiAwLjc4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNoYXBlID09PSAnaGV4YWdvbicpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKE1hdGguUEkgLyAzKSAqIGkgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgY29uc3QgcHggPSB4ICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgICBjb25zdCBweSA9IHkgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBTdGFyXG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9IGkgJSAyID09PSAwID8gciAqIDEuMDUgOiByICogMC40ODtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDUpICogaSAtIE1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgcHggPSB4ICsgTWF0aC5jb3MoYSkgKiByYWQ7XG4gICAgICBjb25zdCBweSA9IHkgKyBNYXRoLnNpbihhKSAqIHJhZDtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VW5pdFJhbmdlKHU6IFBsYWNlZFVuaXRTdGF0ZSk6IG51bWJlciB7XG4gICAgY29uc3QgY2ZnID0gVU5JVF9DT05GSUdTW3UudHlwZV07XG4gICAgcmV0dXJuIGNmZy5yYW5nZSAqICgxICsgKHUubGV2ZWwgLSAxKSAqIDAuMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRVbml0RGFtYWdlKHU6IFBsYWNlZFVuaXRTdGF0ZSk6IG51bWJlciB7XG4gICAgY29uc3QgY2ZnID0gVU5JVF9DT05GSUdTW3UudHlwZV07XG4gICAgcmV0dXJuIGNmZy5kYW1hZ2UgKiAoMSArICh1LmxldmVsIC0gMSkgKiAwLjQyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFVuaXRzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmZXZlckJvb3N0ID0gdGhpcy5mZXZlclJlbWFpbmluZyA+IDAgPyAxLjU1IDogMS4wO1xuXG4gICAgZm9yIChjb25zdCB1diBvZiB0aGlzLnVuaXRzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCB1ID0gdXYuc3RhdGU7XG4gICAgICB1di5wdWxzZVRpbWUgKz0gZHQgKiAzLjQ7XG4gICAgICBjb25zdCBicmVhdGggPSAxICsgTWF0aC5zaW4odXYucHVsc2VUaW1lKSAqIDAuMDQ7XG4gICAgICB1di5zcHJpdGUuc2V0U2NhbGUodXYuYmFzZVNjYWxlICogYnJlYXRoKTtcblxuICAgICAgY29uc3QgZyA9IHV2LnJpbmdHZng7XG4gICAgICBnLmNsZWFyKCk7XG5cbiAgICAgIC8vIExldmVsIHBpcHMgYmVsb3cgdW5pdFxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB1LmxldmVsOyBpKyspIHtcbiAgICAgICAgY29uc3QgcHggPSB1LnggKyAoaSAtICh1LmxldmVsIC0gMSkgLyAyKSAqIDk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmRlNjhhLCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCB1LnkgKyAyNywgMi44KTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgcmFuZ2UgPSB0aGlzLmdldFVuaXRSYW5nZSh1KTtcbiAgICAgIGNvbnN0IGluUmFuZ2UgPSB0aGlzLnBhdGhvZ2Vucy5maWx0ZXIoXG4gICAgICAgIChwKSA9PiAhcC5kZWFkICYmIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odS54LCB1LnksIHAueCwgcC55KSA8PSByYW5nZVxuICAgICAgKTtcblxuICAgICAgdS5zY2FubmluZ0FudGlnZW4gPSBudWxsO1xuICAgICAgaWYgKGluUmFuZ2UubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHUuY29vbGRvd24gPSBNYXRoLm1heCgwLCB1LmNvb2xkb3duIC0gZHQgKiBmZXZlckJvb3N0KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFByaW9yaXR5IHRhcmdldGluZyBieSB1bml0IHNwZWNpYWx0eVxuICAgICAgbGV0IHRhcmdldDogUGF0aG9nZW5FbnRpdHk7XG4gICAgICBpZiAodS50eXBlID09PSAndGNlbGwnKSB7XG4gICAgICAgIGNvbnN0IHZpcnVzZXMgPSBpblJhbmdlLmZpbHRlcigocCkgPT4gcC5raW5kID09PSAndmlydXMnIHx8IHAua2luZCA9PT0gJ2Jvc3NfdmlydXMnKTtcbiAgICAgICAgY29uc3QgcG9vbCA9IHZpcnVzZXMubGVuZ3RoID4gMCA/IHZpcnVzZXMgOiBpblJhbmdlO1xuICAgICAgICB0YXJnZXQgPSBwb29sLnJlZHVjZSgoYmVzdCwgY3VyKSA9PiAoY3VyLnBhdGhEaXN0ID4gYmVzdC5wYXRoRGlzdCA/IGN1ciA6IGJlc3QpLCBwb29sWzBdKTtcbiAgICAgIH0gZWxzZSBpZiAodS50eXBlID09PSAnbWFjcm9waGFnZScpIHtcbiAgICAgICAgY29uc3QgYmFjdGVyaWEgPSBpblJhbmdlLmZpbHRlcigocCkgPT4gcC5raW5kID09PSAnYmFjdGVyaWEnKTtcbiAgICAgICAgY29uc3QgcG9vbCA9IGJhY3RlcmlhLmxlbmd0aCA+IDAgPyBiYWN0ZXJpYSA6IGluUmFuZ2U7XG4gICAgICAgIHRhcmdldCA9IHBvb2wucmVkdWNlKChiZXN0LCBjdXIpID0+IChjdXIucGF0aERpc3QgPiBiZXN0LnBhdGhEaXN0ID8gY3VyIDogYmVzdCksIHBvb2xbMF0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQi1DZWxsIHByZWZlcnMgdHJhaW5lZCBhbnRpZ2VucyB0byBzaHJlZCwgb3RoZXJ3aXNlIHNjYW5zIHVudHJhaW5lZCBwcmltYXJ5IGFudGlnZW5cbiAgICAgICAgY29uc3QgdHJhaW5lZFRhcmdldHMgPSBpblJhbmdlLmZpbHRlcigocCkgPT4gdGhpcy5tZW1vcnlbcC5hbnRpZ2VuXS50cmFpbmVkKTtcbiAgICAgICAgY29uc3QgcG9vbCA9IHRyYWluZWRUYXJnZXRzLmxlbmd0aCA+IDAgPyB0cmFpbmVkVGFyZ2V0cyA6IGluUmFuZ2U7XG4gICAgICAgIHRhcmdldCA9IHBvb2wucmVkdWNlKChiZXN0LCBjdXIpID0+IChjdXIucGF0aERpc3QgPiBiZXN0LnBhdGhEaXN0ID8gY3VyIDogYmVzdCksIHBvb2xbMF0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBhbmdsZVRvVGFyZ2V0ID0gTWF0aC5hdGFuMih0YXJnZXQueSAtIHUueSwgdGFyZ2V0LnggLSB1LngpO1xuICAgICAgdXYuc3ByaXRlLnNldFJvdGF0aW9uKGFuZ2xlVG9UYXJnZXQpO1xuXG4gICAgICAvLyBCLUNlbGwgUHJpbWFyeSBJbmZlY3Rpb24gSWRlbnRpZmljYXRpb24gTWVjaGFuaWNcbiAgICAgIGlmICh1LnR5cGUgPT09ICdiY2VsbCcpIHtcbiAgICAgICAgY29uc3QgdW50cmFpbmVkVGFyZ2V0ID0gaW5SYW5nZS5maW5kKChwKSA9PiAhdGhpcy5tZW1vcnlbcC5hbnRpZ2VuXS50cmFpbmVkKTtcbiAgICAgICAgaWYgKHVudHJhaW5lZFRhcmdldCkge1xuICAgICAgICAgIGNvbnN0IHNoYXBlID0gdW50cmFpbmVkVGFyZ2V0LmFudGlnZW47XG4gICAgICAgICAgdS5zY2FubmluZ0FudGlnZW4gPSBzaGFwZTtcbiAgICAgICAgICBjb25zdCBtZW0gPSB0aGlzLm1lbW9yeVtzaGFwZV07XG4gICAgICAgICAgY29uc3Qgc2NhblJhdGUgPSAoMSAvIElERU5USUZZX1NFQ09ORFMpICogKDEgKyAodS5sZXZlbCAtIDEpICogMC4yNSkgKiBmZXZlckJvb3N0O1xuICAgICAgICAgIG1lbS5wcm9ncmVzcyA9IE1hdGgubWluKDEsIG1lbS5wcm9ncmVzcyArIHNjYW5SYXRlICogZHQpO1xuXG4gICAgICAgICAgLy8gRHJhdyBpZGVudGlmaWNhdGlvbiByYWRpYWwgcHJvZ3Jlc3MgYXJjICsgc2Nhbm5pbmcgYmVhbVxuICAgICAgICAgIGNvbnN0IG1ldGEgPSBBTlRJR0VOX01FVEFbc2hhcGVdO1xuICAgICAgICAgIGcubGluZVN0eWxlKDMuNSwgbWV0YS5jb2xvck51bSwgMC45Mik7XG4gICAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgICBnLmFyYyh1LngsIHUueSwgMzEsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBtZW0ucHJvZ3Jlc3MsIGZhbHNlKTtcbiAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAgIHRoaXMuYmVhbXMucHVzaCh7XG4gICAgICAgICAgICB4MTogdS54LFxuICAgICAgICAgICAgeTE6IHUueSxcbiAgICAgICAgICAgIHgyOiB1bnRyYWluZWRUYXJnZXQueCxcbiAgICAgICAgICAgIHkyOiB1bnRyYWluZWRUYXJnZXQueSxcbiAgICAgICAgICAgIGNvbG9yOiBtZXRhLmNvbG9yTnVtLFxuICAgICAgICAgICAgd2lkdGg6IDIsXG4gICAgICAgICAgICBsaWZlOiAwLjA1LFxuICAgICAgICAgICAgbWF4TGlmZTogMC4wNSxcbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIGlmIChtZW0ucHJvZ3Jlc3MgPj0gMSAmJiAhbWVtLnRyYWluZWQpIHtcbiAgICAgICAgICAgIG1lbS50cmFpbmVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgICAgICAgdGhpcy51aT8uc2hvd1RvYXN0KFxuICAgICAgICAgICAgICBgQU5USUdFTiBJREVOVElGSUVEISAke21ldGEubGFiZWx9IE1lbW9yeSBCLUNlbGxzIHVubG9ja2VkIFx1MjAxNCBmaXJpbmcgY3VzdG9tIGFudGlib2RpZXMhYCxcbiAgICAgICAgICAgICAgJ3N3YXJtJyxcbiAgICAgICAgICAgICAgMzYwMFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHRoaXMubGF1bmNoTWVtb3J5U3dhcm0oc2hhcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB1LmNvb2xkb3duIC09IGR0ICogZmV2ZXJCb29zdDtcbiAgICAgIGlmICh1LmNvb2xkb3duID4gMCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNmZyA9IFVOSVRfQ09ORklHU1t1LnR5cGVdO1xuICAgICAgY29uc3QgYmFzZURtZyA9IHRoaXMuZ2V0VW5pdERhbWFnZSh1KTtcbiAgICAgIHUuY29vbGRvd24gPSAxIC8gKGNmZy5maXJlUmF0ZSAqICgxICsgKHUubGV2ZWwgLSAxKSAqIDAuMTQpKTtcblxuICAgICAgaWYgKHUudHlwZSA9PT0gJ21hY3JvcGhhZ2UnKSB7XG4gICAgICAgIC8vIEdvYmJsaW5nIGVuZ3VsZiBzdHJpa2Ugd2l0aCBzaG9ydCBjbGVhdmUhXG4gICAgICAgIGNvbnN0IG11bHQgPSB0YXJnZXQua2luZCA9PT0gJ2JhY3RlcmlhJyA/IDIuMiA6IDEuMDtcbiAgICAgICAgdGhpcy5kYW1hZ2VQYXRob2dlbih0YXJnZXQsIGJhc2VEbWcgKiBtdWx0LCB1KTtcbiAgICAgICAgLy8gU2Vjb25kYXJ5IGNsZWF2ZSBvbiBhZGphY2VudCBiYWN0ZXJpYVxuICAgICAgICBmb3IgKGNvbnN0IG90aGVyIG9mIGluUmFuZ2UpIHtcbiAgICAgICAgICBpZiAob3RoZXIuaWQgIT09IHRhcmdldC5pZCAmJiAhb3RoZXIuZGVhZCAmJiBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRhcmdldC54LCB0YXJnZXQueSwgb3RoZXIueCwgb3RoZXIueSkgPD0gNDQpIHtcbiAgICAgICAgICAgIHRoaXMuZGFtYWdlUGF0aG9nZW4ob3RoZXIsIGJhc2VEbWcgKiAwLjUsIHUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJlYW1zLnB1c2goe1xuICAgICAgICAgIHgxOiB1LngsXG4gICAgICAgICAgeTE6IHUueSxcbiAgICAgICAgICB4MjogdGFyZ2V0LngsXG4gICAgICAgICAgeTI6IHRhcmdldC55LFxuICAgICAgICAgIGNvbG9yOiAweDM4YmRmOCxcbiAgICAgICAgICB3aWR0aDogNyxcbiAgICAgICAgICBsaWZlOiAwLjE0LFxuICAgICAgICAgIG1heExpZmU6IDAuMTQsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgICAgeDogdGFyZ2V0LngsXG4gICAgICAgICAgeTogdGFyZ2V0LnksXG4gICAgICAgICAgcmFkaXVzOiA2LFxuICAgICAgICAgIG1heFJhZGl1czogMzAsXG4gICAgICAgICAgY29sb3I6IDB4N2RkM2ZjLFxuICAgICAgICAgIGxpZmU6IDAuMjIsXG4gICAgICAgICAgbWF4TGlmZTogMC4yMixcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2VuZ3VsZicsIDEyMCk7XG4gICAgICB9IGVsc2UgaWYgKHUudHlwZSA9PT0gJ2JjZWxsJykge1xuICAgICAgICBjb25zdCBpc1RyYWluZWQgPSB0aGlzLm1lbW9yeVt0YXJnZXQuYW50aWdlbl0udHJhaW5lZDtcbiAgICAgICAgdGhpcy5zcGF3blByb2plY3RpbGUoe1xuICAgICAgICAgIHg6IHUueCxcbiAgICAgICAgICB5OiB1LnksXG4gICAgICAgICAgYW5nbGU6IGFuZ2xlVG9UYXJnZXQsXG4gICAgICAgICAgc3BlZWQ6IGlzVHJhaW5lZCA/IDQxMCA6IDI4MCxcbiAgICAgICAgICBkYW1hZ2U6IGlzVHJhaW5lZCA/IGJhc2VEbWcgKiAyLjUgOiBiYXNlRG1nICogMC42NSxcbiAgICAgICAgICB0YXJnZXRJZDogdGFyZ2V0LmlkLFxuICAgICAgICAgIGtpbmQ6IGlzVHJhaW5lZCA/ICdhbnRpYm9keScgOiAnZ2VuZXJpYycsXG4gICAgICAgICAgYW50aWdlbjogaXNUcmFpbmVkID8gdGFyZ2V0LmFudGlnZW4gOiBudWxsLFxuICAgICAgICAgIGlzTWVtb3J5U3dhcm06IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnYW50aWJvZHknLCAxMTApO1xuICAgICAgfSBlbHNlIGlmICh1LnR5cGUgPT09ICd0Y2VsbCcpIHtcbiAgICAgICAgLy8gQ3l0b2x5dGljIGJlYW0gXHUyMDE0IHNocmVkcyBtdXRhdGluZyB2aXJ1c2VzICYgZGlzcnVwdHMgdGhlaXIgbXV0YXRpb24gc3VyZ2UhXG4gICAgICAgIGNvbnN0IGlzVmlydXMgPSB0YXJnZXQua2luZCA9PT0gJ3ZpcnVzJyB8fCB0YXJnZXQua2luZCA9PT0gJ2Jvc3NfdmlydXMnO1xuICAgICAgICBjb25zdCBtdWx0ID0gaXNWaXJ1cyA/IDIuNSA6IDAuOTtcbiAgICAgICAgaWYgKGlzVmlydXMpIHtcbiAgICAgICAgICB0YXJnZXQubXV0YXRpb25EaXNydXB0ZWRUaW1lciA9IDMuMDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRhbWFnZVBhdGhvZ2VuKHRhcmdldCwgYmFzZURtZyAqIG11bHQsIHUpO1xuICAgICAgICB0aGlzLmJlYW1zLnB1c2goe1xuICAgICAgICAgIHgxOiB1LngsXG4gICAgICAgICAgeTE6IHUueSxcbiAgICAgICAgICB4MjogdGFyZ2V0LngsXG4gICAgICAgICAgeTI6IHRhcmdldC55LFxuICAgICAgICAgIGNvbG9yOiAweGU4NzlmOSxcbiAgICAgICAgICB3aWR0aDogNC41LFxuICAgICAgICAgIGxpZmU6IDAuMTMsXG4gICAgICAgICAgbWF4TGlmZTogMC4xMyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMucmluZ0J1cnN0cy5wdXNoKHtcbiAgICAgICAgICB4OiB0YXJnZXQueCxcbiAgICAgICAgICB5OiB0YXJnZXQueSxcbiAgICAgICAgICByYWRpdXM6IDUsXG4gICAgICAgICAgbWF4UmFkaXVzOiAyNCxcbiAgICAgICAgICBjb2xvcjogMHhmMGFiZmMsXG4gICAgICAgICAgbGlmZTogMC4xOCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjE4LFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgndGNlbGwnLCAxMDApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEx5bXBoRHJvbmVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5seW1waERyb25lcykge1xuICAgICAgZC5saWZlIC09IGR0O1xuICAgICAgZC5hbmdsZSArPSBkdCAqIDMuMjtcbiAgICAgIGQueCA9IGQuY2VudGVyWCArIE1hdGguY29zKGQuYW5nbGUpICogZC5vcmJpdFJhZGl1cztcbiAgICAgIGQueSA9IGQuY2VudGVyWSArIE1hdGguc2luKGQuYW5nbGUpICogZC5vcmJpdFJhZGl1cztcbiAgICAgIGQuc3ByaXRlLnNldFBvc2l0aW9uKGQueCwgZC55KTtcbiAgICAgIGQuc3ByaXRlLnNldFJvdGF0aW9uKGQuYW5nbGUpO1xuXG4gICAgICBkLmZpcmVDZCAtPSBkdDtcbiAgICAgIGlmIChkLmZpcmVDZCA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHRndCA9IHRoaXMucGF0aG9nZW5zLmZpbmQoXG4gICAgICAgICAgKHApID0+ICFwLmRlYWQgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihkLngsIGQueSwgcC54LCBwLnkpIDw9IDE3NVxuICAgICAgICApO1xuICAgICAgICBpZiAodGd0KSB7XG4gICAgICAgICAgZC5maXJlQ2QgPSAwLjQyO1xuICAgICAgICAgIHRoaXMuc3Bhd25Qcm9qZWN0aWxlKHtcbiAgICAgICAgICAgIHg6IGQueCxcbiAgICAgICAgICAgIHk6IGQueSxcbiAgICAgICAgICAgIGFuZ2xlOiBNYXRoLmF0YW4yKHRndC55IC0gZC55LCB0Z3QueCAtIGQueCksXG4gICAgICAgICAgICBzcGVlZDogNDIwLFxuICAgICAgICAgICAgZGFtYWdlOiAyNixcbiAgICAgICAgICAgIHRhcmdldElkOiB0Z3QuaWQsXG4gICAgICAgICAgICBraW5kOiAnbHltcGgnLFxuICAgICAgICAgICAgYW50aWdlbjogbnVsbCxcbiAgICAgICAgICAgIGlzTWVtb3J5U3dhcm06IGZhbHNlLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMubHltcGhEcm9uZXMpIHtcbiAgICAgIGlmIChkLmxpZmUgPD0gMCkgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmx5bXBoRHJvbmVzID0gdGhpcy5seW1waERyb25lcy5maWx0ZXIoKGQpID0+IGQubGlmZSA+IDApO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blByb2plY3RpbGUob3B0czoge1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgYW5nbGU6IG51bWJlcjtcbiAgICBzcGVlZDogbnVtYmVyO1xuICAgIGRhbWFnZTogbnVtYmVyO1xuICAgIHRhcmdldElkOiBzdHJpbmcgfCBudWxsO1xuICAgIGtpbmQ6ICdhbnRpYm9keScgfCAnZ2VuZXJpYycgfCAnbHltcGgnO1xuICAgIGFudGlnZW46IEFudGlnZW5TaGFwZSB8IG51bGw7XG4gICAgaXNNZW1vcnlTd2FybTogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucHJvamVjdGlsZXMucHVzaCh7XG4gICAgICB4OiBvcHRzLngsXG4gICAgICB5OiBvcHRzLnksXG4gICAgICB2eDogTWF0aC5jb3Mob3B0cy5hbmdsZSkgKiBvcHRzLnNwZWVkLFxuICAgICAgdnk6IE1hdGguc2luKG9wdHMuYW5nbGUpICogb3B0cy5zcGVlZCxcbiAgICAgIHNwZWVkOiBvcHRzLnNwZWVkLFxuICAgICAgZGFtYWdlOiBvcHRzLmRhbWFnZSxcbiAgICAgIHRhcmdldElkOiBvcHRzLnRhcmdldElkLFxuICAgICAga2luZDogb3B0cy5raW5kLFxuICAgICAgYW50aWdlbjogb3B0cy5hbnRpZ2VuLFxuICAgICAgaXNNZW1vcnlTd2FybTogb3B0cy5pc01lbW9yeVN3YXJtLFxuICAgICAgbGlmZTogMi40LFxuICAgICAgZ2Z4LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUHJvamVjdGlsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcHIgb2YgdGhpcy5wcm9qZWN0aWxlcykge1xuICAgICAgcHIubGlmZSAtPSBkdDtcbiAgICAgIGxldCB0YXJnZXQgPSBwci50YXJnZXRJZCA/IHRoaXMucGF0aG9nZW5zLmZpbmQoKHApID0+IHAuaWQgPT09IHByLnRhcmdldElkICYmICFwLmRlYWQpIDogbnVsbDtcblxuICAgICAgLy8gUmV0YXJnZXQgbWF0Y2hpbmcgYW50aWdlbiBmb3IgaG9taW5nIGFudGlib2RpZXNcbiAgICAgIGlmICghdGFyZ2V0ICYmIHByLmtpbmQgPT09ICdhbnRpYm9keScgJiYgcHIuYW50aWdlbikge1xuICAgICAgICB0YXJnZXQgPSB0aGlzLnBhdGhvZ2Vucy5maW5kKChwKSA9PiAhcC5kZWFkICYmIHAuYW50aWdlbiA9PT0gcHIuYW50aWdlbikgPz8gbnVsbDtcbiAgICAgICAgcHIudGFyZ2V0SWQgPSB0YXJnZXQ/LmlkID8/IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgY29uc3QgZHggPSB0YXJnZXQueCAtIHByLng7XG4gICAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0LnkgLSBwci55O1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICBpZiAoZGlzdCA8PSAyMCkge1xuICAgICAgICAgIHRoaXMuZGFtYWdlUGF0aG9nZW4odGFyZ2V0LCBwci5kYW1hZ2UsIG51bGwpO1xuICAgICAgICAgIHRoaXMucmluZ0J1cnN0cy5wdXNoKHtcbiAgICAgICAgICAgIHg6IHRhcmdldC54LFxuICAgICAgICAgICAgeTogdGFyZ2V0LnksXG4gICAgICAgICAgICByYWRpdXM6IDQsXG4gICAgICAgICAgICBtYXhSYWRpdXM6IHByLmlzTWVtb3J5U3dhcm0gPyAyNiA6IDE4LFxuICAgICAgICAgICAgY29sb3I6IHByLmFudGlnZW4gPyBBTlRJR0VOX01FVEFbcHIuYW50aWdlbl0uY29sb3JOdW0gOiAweDVlZWFkNCxcbiAgICAgICAgICAgIGxpZmU6IDAuMixcbiAgICAgICAgICAgIG1heExpZmU6IDAuMixcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwci5saWZlID0gMDtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkZXNpcmVkVnggPSAoZHggLyBkaXN0KSAqIHByLnNwZWVkO1xuICAgICAgICBjb25zdCBkZXNpcmVkVnkgPSAoZHkgLyBkaXN0KSAqIHByLnNwZWVkO1xuICAgICAgICBjb25zdCB0dXJuID0gTWF0aC5taW4oMSwgZHQgKiAxMSk7XG4gICAgICAgIHByLnZ4ICs9IChkZXNpcmVkVnggLSBwci52eCkgKiB0dXJuO1xuICAgICAgICBwci52eSArPSAoZGVzaXJlZFZ5IC0gcHIudnkpICogdHVybjtcbiAgICAgIH1cblxuICAgICAgcHIueCArPSBwci52eCAqIGR0O1xuICAgICAgcHIueSArPSBwci52eSAqIGR0O1xuXG4gICAgICAvLyBSZW5kZXIgWS1zaGFwZWQgY3VzdG9tIGxvY2stYW5kLWtleSBhbnRpYm9keSBvciBib2x0XG4gICAgICBjb25zdCBnID0gcHIuZ2Z4O1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihwci52eSwgcHIudngpO1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZyk7XG5cbiAgICAgIGlmIChwci5raW5kID09PSAnYW50aWJvZHknICYmIHByLmFudGlnZW4pIHtcbiAgICAgICAgY29uc3QgY29sID0gQU5USUdFTl9NRVRBW3ByLmFudGlnZW5dLmNvbG9yTnVtO1xuICAgICAgICAvLyBZLXNoYXBlZCBhbnRpYm9keSBzdGVtICsgZm9ya3NcbiAgICAgICAgZy5saW5lU3R5bGUoMi44LCBwci5pc01lbW9yeVN3YXJtID8gMHhmZGU2OGEgOiAweGZmZmZmZiwgMC45NSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHByLnggLSBjb3MgKiA5LCBwci55IC0gc2luICogOSk7XG4gICAgICAgIGcubGluZVRvKHByLngsIHByLnkpO1xuICAgICAgICBnLm1vdmVUbyhwci54LCBwci55KTtcbiAgICAgICAgZy5saW5lVG8ocHIueCArIGNvcyAqIDcgLSBzaW4gKiA2LCBwci55ICsgc2luICogNyArIGNvcyAqIDYpO1xuICAgICAgICBnLm1vdmVUbyhwci54LCBwci55KTtcbiAgICAgICAgZy5saW5lVG8ocHIueCArIGNvcyAqIDcgKyBzaW4gKiA2LCBwci55ICsgc2luICogNyAtIGNvcyAqIDYpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgLy8gTWF0Y2hpbmcgZ2VvbWV0cmljIGFudGlnZW4gbG9jayB0aXBcbiAgICAgICAgdGhpcy5kcmF3QW50aWdlblNoYXBlKGcsIHByLmFudGlnZW4sIHByLnggKyBjb3MgKiA5LCBwci55ICsgc2luICogOSwgNC41LCBjb2wpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY29sID0gcHIua2luZCA9PT0gJ2x5bXBoJyA/IDB4ZTg3OWY5IDogMHg5OWY2ZTQ7XG4gICAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMC45Mik7XG4gICAgICAgIGcuZmlsbENpcmNsZShwci54LCBwci55LCA0LjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAoY29uc3QgcHIgb2YgdGhpcy5wcm9qZWN0aWxlcykge1xuICAgICAgaWYgKHByLmxpZmUgPD0gMCkgcHIuZ2Z4LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wcm9qZWN0aWxlcyA9IHRoaXMucHJvamVjdGlsZXMuZmlsdGVyKChwcikgPT4gcHIubGlmZSA+IDApO1xuICB9XG5cbiAgcHJpdmF0ZSBkYW1hZ2VQYXRob2dlbihwOiBQYXRob2dlbkVudGl0eSwgcmF3RG1nOiBudW1iZXIsIGF0dGFja2VyOiBQbGFjZWRVbml0U3RhdGUgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHAuZGVhZCkgcmV0dXJuO1xuICAgIGNvbnN0IG11bHQgPSBwLndlYWtlblRpbWVyID4gMCA/IDEuMzUgOiAxLjA7XG4gICAgcC5ocCAtPSByYXdEbWcgKiBtdWx0O1xuXG4gICAgLy8gQnJpZWYgUGhhc2VyIDQgZmlsbCBmbGFzaFxuICAgIHAuc3ByaXRlLnNldFRpbnQoMHhmZmZmZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1LCAoKSA9PiB7XG4gICAgICBpZiAoIXAuZGVhZCAmJiBwLnNwcml0ZT8uc2NlbmUpIHtcbiAgICAgICAgcC5zcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAocC5ocCA8PSAwKSB7XG4gICAgICBwLmRlYWQgPSB0cnVlO1xuICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgcC5iYWRnZUdmeC5kZXN0cm95KCk7XG4gICAgICB0aGlzLmF0cCArPSBwLnJld2FyZEF0cDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcC5zY29yZVZhbHVlO1xuICAgICAgaWYgKGF0dGFja2VyKSBhdHRhY2tlci5raWxscyArPSAxO1xuXG4gICAgICB0aGlzLnJpbmdCdXJzdHMucHVzaCh7XG4gICAgICAgIHg6IHAueCxcbiAgICAgICAgeTogcC55LFxuICAgICAgICByYWRpdXM6IDgsXG4gICAgICAgIG1heFJhZGl1czogcC5raW5kID09PSAnYm9zc192aXJ1cycgPyA3MCA6IDM0LFxuICAgICAgICBjb2xvcjogQU5USUdFTl9NRVRBW3AuYW50aWdlbl0uY29sb3JOdW0sXG4gICAgICAgIGxpZmU6IDAuMzIsXG4gICAgICAgIG1heExpZmU6IDAuMzIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBFZmZlY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFtcykgYi5saWZlIC09IGR0O1xuICAgIHRoaXMuYmVhbXMgPSB0aGlzLmJlYW1zLmZpbHRlcigoYikgPT4gYi5saWZlID4gMCk7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaW5nQnVyc3RzKSB7XG4gICAgICByLmxpZmUgLT0gZHQ7XG4gICAgICBjb25zdCB0ID0gMSAtIE1hdGgubWF4KDAsIHIubGlmZSAvIHIubWF4TGlmZSk7XG4gICAgICByLnJhZGl1cyA9IHIubWF4UmFkaXVzICogdDtcbiAgICB9XG4gICAgdGhpcy5yaW5nQnVyc3RzID0gdGhpcy5yaW5nQnVyc3RzLmZpbHRlcigocikgPT4gci5saWZlID4gMCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVmZmVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBiLmxpZmUgLyBiLm1heExpZmUpO1xuICAgICAgZy5saW5lU3R5bGUoYi53aWR0aCwgYi5jb2xvciwgYSAqIDAuOSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oYi54MSwgYi55MSk7XG4gICAgICBnLmxpbmVUbyhiLngyLCBiLnkyKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpbmdCdXJzdHMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgZy5saW5lU3R5bGUoMywgci5jb2xvciwgYSAqIDAuODUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICAgIGcuZmlsbFN0eWxlKHIuY29sb3IsIGEgKiAwLjE0KTtcbiAgICAgIGcuZmlsbENpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIEZldmVyIFN1cmdlIHdhcm0gdGhlcm1hbCB2aWduZXR0ZVxuICAgIGNvbnN0IGZnID0gdGhpcy5mZXZlck92ZXJsYXlHZng7XG4gICAgZmcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5mZXZlclJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4wOSArIDAuMDUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA3KTtcbiAgICAgIGZnLmZpbGxTdHlsZSgweGY5NzMxNiwgcHVsc2UpO1xuICAgICAgZmcuZmlsbFJlY3QoLTIwMCwgLTIwMCwgV09STERfV0lEVEggKyA0MDAsIFdPUkxEX0hFSUdIVCArIDQwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1dhdmVDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMud2F2ZUFjdGl2ZSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNwYXduUXVldWUubGVuZ3RoID4gMCB8fCB0aGlzLnBhdGhvZ2Vucy5sZW5ndGggPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLndhdmVBY3RpdmUgPSBmYWxzZTtcbiAgICBjb25zdCBkZWYgPSBXQVZFU1t0aGlzLndhdmUgLSAxXTtcbiAgICB0aGlzLmF0cCArPSBkZWYucmV3YXJkQXRwO1xuICAgIHRoaXMuc2NvcmUgKz0gMTAwICogdGhpcy53YXZlO1xuXG4gICAgdGhpcy5vblNhdmVQcm9ncmVzcz8uKHtcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RXYXZlOiB0aGlzLndhdmUsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy53YXZlID49IFdBVkVTLmxlbmd0aCkge1xuICAgICAgdGhpcy50cmlnZ2VyRW5kU2NyZWVuKCd2aWN0b3J5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpbz8ucGxheSgnd2F2ZScpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdChcbiAgICAgIGBXYXZlICR7dGhpcy53YXZlfSBDbGVhcmVkISArJHtkZWYucmV3YXJkQXRwfSBBVFAgXHUyMDE0IFVwZ3JhZGUgY2VsbHMsIFZhY2NpbmF0ZSwgb3IgTGF1bmNoIFdhdmUgJHt0aGlzLndhdmUgKyAxfSFgLFxuICAgICAgJ2luZm8nLFxuICAgICAgNDAwMFxuICAgICk7XG4gICAgdGhpcy5zeW5jSFVEKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJFbmRTY3JlZW4ob3V0Y29tZTogJ2dhbWVvdmVyJyB8ICd2aWN0b3J5Jyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gb3V0Y29tZTtcbiAgICB0aGlzLndhdmVBY3RpdmUgPSBmYWxzZTtcbiAgICBjb25zdCB0cmFpbmVkQ291bnQgPSBBTlRJR0VOX09SREVSLmZpbHRlcigocykgPT4gdGhpcy5tZW1vcnlbc10udHJhaW5lZCkubGVuZ3RoO1xuXG4gICAgdGhpcy5vblNhdmVQcm9ncmVzcz8uKHtcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RXYXZlOiB0aGlzLndhdmUsXG4gICAgICB2aWN0b3JpZXM6IG91dGNvbWUgPT09ICd2aWN0b3J5JyA/IDEgOiAwLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9XG4gICAgICBvdXRjb21lID09PSAndmljdG9yeSdcbiAgICAgICAgPyBgWW91IG5ldXRyYWxpemVkIGFsbCAke1dBVkVTLmxlbmd0aH0gcGF0aG9nZW4gd2F2ZXMgd2l0aCAke3RoaXMubGl2ZXN9LyR7U1RBUlRJTkdfSEVBTFRIfSB0aXNzdWUgaW50ZWdyaXR5LCAke3RyYWluZWRDb3VudH0vNCBNZW1vcnkgQi1DZWxsIHN0cmFpbnMgdHJhaW5lZCwgYW5kIGEgZmluYWwgc2NvcmUgb2YgJHt0aGlzLnNjb3JlfSFgXG4gICAgICAgIDogYFJlYWNoZWQgV2F2ZSAke3RoaXMud2F2ZX0vJHtXQVZFUy5sZW5ndGh9IHdpdGggJHt0cmFpbmVkQ291bnR9LzQgTWVtb3J5IEItQ2VsbCBzdHJhaW5zIHRyYWluZWQgYW5kIGEgc2NvcmUgb2YgJHt0aGlzLnNjb3JlfS4gVGlwOiBQbGFjZSBNdWN1cyBXYWxscyBpbiBjYXBpbGxhcmllcyAmIFZhY2NpbmF0ZSBlYXJseSFgO1xuXG4gICAgdGhpcy51aT8uc2V0U2NyZWVuKG91dGNvbWUsIHN1bW1hcnkpO1xuICAgIHRoaXMuc3luY0hVRCgpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IFNUQVJUSU5HX0hFQUxUSCxcbiAgICAgIGF0cDogdGhpcy5hdHAsXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICB0b3RhbFdhdmVzOiBXQVZFUy5sZW5ndGgsXG4gICAgICB3YXZlQWN0aXZlOiB0aGlzLndhdmVBY3RpdmUsXG4gICAgICBzcGVlZE11bHRpcGxpZXI6IHRoaXMuc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgZmV2ZXJSZW1haW5pbmc6IHRoaXMuZmV2ZXJSZW1haW5pbmcsXG4gICAgICB0cmFpbmVkQW50aWdlbnM6IEFOVElHRU5fT1JERVIuZmlsdGVyKChzKSA9PiB0aGlzLm1lbW9yeT8uW3NdPy50cmFpbmVkKSxcbiAgICAgIHVuaXRDb3VudDogdGhpcy51bml0cy5zaXplLFxuICAgICAgYmFycmllckNvdW50OiB0aGlzLmJhcnJpZXJzLnNpemUsXG4gICAgICBwYXRob2dlbkNvdW50OiB0aGlzLnBhdGhvZ2Vucy5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHsgeDogVElTU1VFX0NPUkVfUE9TLngsIHk6IFRJU1NVRV9DT1JFX1BPUy55IH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hVRCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudWkpIHJldHVybjtcbiAgICB0aGlzLnVpLnVwZGF0ZUhVRChcbiAgICAgIHRoaXMuZ2V0U25hcHNob3QoKSxcbiAgICAgIHRoaXMubWVtb3J5LFxuICAgICAgdGhpcy5hYmlsaXR5Q29vbGRvd25zLFxuICAgICAgdGhpcy5zZWxlY3RlZERlcGxveSxcbiAgICAgIHRoaXMuc2VsZWN0ZWRBYmlsaXR5XG4gICAgKTtcbiAgICBpZiAodGhpcy5pbnNwZWN0ZWRVbml0SWQpIHtcbiAgICAgIGNvbnN0IHV2ID0gdGhpcy51bml0cy5nZXQodGhpcy5pbnNwZWN0ZWRVbml0SWQpO1xuICAgICAgaWYgKHV2KSB0aGlzLnVpLnNob3dVbml0SW5zcGVjdG9yKHV2LnN0YXRlLCB0aGlzLmF0cCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmluc3BlY3RlZEJhcnJpZXJJZCkge1xuICAgICAgY29uc3QgYnYgPSB0aGlzLmJhcnJpZXJzLmdldCh0aGlzLmluc3BlY3RlZEJhcnJpZXJJZCk7XG4gICAgICBpZiAoYnYpIHRoaXMudWkuc2hvd0JhcnJpZXJJbnNwZWN0b3IoYnYuc3RhdGUsIHRoaXMuYXRwKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFiaWxpdHlUeXBlLFxuICBBbnRpZ2VuU2hhcGUsXG4gIEJhcnJpZXJTbG90LFxuICBEZWZlbnNlUGFkLFxuICBVbml0Q29uZmlnLFxuICBVbml0VHlwZSxcbiAgVmVjMixcbiAgV2F2ZURlZixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDEyODA7XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gNzIwO1xuXG5leHBvcnQgY29uc3QgU1RBUlRJTkdfQVRQID0gMjIwO1xuZXhwb3J0IGNvbnN0IFNUQVJUSU5HX0hFQUxUSCA9IDIwO1xuZXhwb3J0IGNvbnN0IFZBQ0NJTkFURV9DT1NUID0gODA7XG5leHBvcnQgY29uc3QgQkFSUklFUl9DT1NUID0gNDU7XG5leHBvcnQgY29uc3QgQkFSUklFUl9SRVBBSVJfQ09TVCA9IDI1O1xuZXhwb3J0IGNvbnN0IEJBUlJJRVJfTUFYX0hQID0gMTgwO1xuZXhwb3J0IGNvbnN0IElERU5USUZZX1NFQ09ORFMgPSAzLjI7XG5cbmV4cG9ydCBjb25zdCBBTlRJR0VOX09SREVSOiBBbnRpZ2VuU2hhcGVbXSA9IFsndHJpYW5nbGUnLCAnY2lyY2xlJywgJ2hleGFnb24nLCAnc3RhciddO1xuXG5leHBvcnQgY29uc3QgQU5USUdFTl9NRVRBOiBSZWNvcmQ8XG4gIEFudGlnZW5TaGFwZSxcbiAgeyBsYWJlbDogc3RyaW5nOyBjb2xvckhleDogc3RyaW5nOyBjb2xvck51bTogbnVtYmVyOyBkYXJrTnVtOiBudW1iZXIgfVxuPiA9IHtcbiAgdHJpYW5nbGU6IHsgbGFiZWw6ICdUcmlhbmdsZScsIGNvbG9ySGV4OiAnIzM4YmRmOCcsIGNvbG9yTnVtOiAweDM4YmRmOCwgZGFya051bTogMHgwYzRhNmUgfSxcbiAgY2lyY2xlOiB7IGxhYmVsOiAnQ2lyY2xlJywgY29sb3JIZXg6ICcjZmJiZjI0JywgY29sb3JOdW06IDB4ZmJiZjI0LCBkYXJrTnVtOiAweDc4MzUwZiB9LFxuICBoZXhhZ29uOiB7IGxhYmVsOiAnSGV4YWdvbicsIGNvbG9ySGV4OiAnI2Y0NzJiNicsIGNvbG9yTnVtOiAweGY0NzJiNiwgZGFya051bTogMHg4MzE4NDMgfSxcbiAgc3RhcjogeyBsYWJlbDogJ1N0YXInLCBjb2xvckhleDogJyNhM2U2MzUnLCBjb2xvck51bTogMHhhM2U2MzUsIGRhcmtOdW06IDB4MzY1MzE0IH0sXG59O1xuXG5leHBvcnQgY29uc3QgVU5JVF9DT05GSUdTOiBSZWNvcmQ8VW5pdFR5cGUsIFVuaXRDb25maWc+ID0ge1xuICBtYWNyb3BoYWdlOiB7XG4gICAgdHlwZTogJ21hY3JvcGhhZ2UnLFxuICAgIG5hbWU6ICdNYWNyb3BoYWdlJyxcbiAgICBjb3N0OiA2NSxcbiAgICByYW5nZTogMTM4LFxuICAgIGRhbWFnZTogMzQsXG4gICAgZmlyZVJhdGU6IDAuOTUsXG4gICAgdXBncmFkZUNvc3RzOiBbNjUsIDExMF0sXG4gICAgcm9sZTogJ0VuZ3VsZnMgQmFjdGVyaWEgKDIuMngpJyxcbiAgICBzcHJpdGVLZXk6ICdtYWNyb3BoYWdlJyxcbiAgICBjb2xvcjogMHgzOGJkZjgsXG4gIH0sXG4gIGJjZWxsOiB7XG4gICAgdHlwZTogJ2JjZWxsJyxcbiAgICBuYW1lOiAnQi1DZWxsJyxcbiAgICBjb3N0OiA4NSxcbiAgICByYW5nZTogMTk1LFxuICAgIGRhbWFnZTogMjQsXG4gICAgZmlyZVJhdGU6IDEuNTUsXG4gICAgdXBncmFkZUNvc3RzOiBbODAsIDEzMF0sXG4gICAgcm9sZTogJ0lkZW50aWZpZXMgQW50aWdlbnMgJiBGaXJlcyBBbnRpYm9kaWVzJyxcbiAgICBzcHJpdGVLZXk6ICdiY2VsbCcsXG4gICAgY29sb3I6IDB4MmRkNGJmLFxuICB9LFxuICB0Y2VsbDoge1xuICAgIHR5cGU6ICd0Y2VsbCcsXG4gICAgbmFtZTogJ0tpbGxlciBULUNlbGwnLFxuICAgIGNvc3Q6IDEwNSxcbiAgICByYW5nZTogMTg1LFxuICAgIGRhbWFnZTogMzIsXG4gICAgZmlyZVJhdGU6IDEuNzUsXG4gICAgdXBncmFkZUNvc3RzOiBbOTUsIDE1MF0sXG4gICAgcm9sZTogJ0Rlc3Ryb3lzIE11dGF0aW5nIFZpcnVzZXMgKDIuNXgpJyxcbiAgICBzcHJpdGVLZXk6ICd0Y2VsbCcsXG4gICAgY29sb3I6IDB4ZDk0NmVmLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEFCSUxJVFlfQ09ORklHUzogUmVjb3JkPFxuICBBYmlsaXR5VHlwZSxcbiAgeyBuYW1lOiBzdHJpbmc7IGNvb2xkb3duOiBudW1iZXI7IGluc3RhbnQ6IGJvb2xlYW47IHJhZGl1czogbnVtYmVyOyBkdXJhdGlvbjogbnVtYmVyIH1cbj4gPSB7XG4gIGZldmVyOiB7IG5hbWU6ICdGZXZlciBTdXJnZScsIGNvb2xkb3duOiAyMiwgaW5zdGFudDogdHJ1ZSwgcmFkaXVzOiAwLCBkdXJhdGlvbjogNy4wIH0sXG4gIGNoZW1pY2FsOiB7IG5hbWU6ICdDaGVtaWNhbCBGbG9vZCcsIGNvb2xkb3duOiAyNSwgaW5zdGFudDogZmFsc2UsIHJhZGl1czogMTQ1LCBkdXJhdGlvbjogNi4wIH0sXG4gIGx5bXBoOiB7IG5hbWU6ICdMeW1waCBOb2RlIERyb3AnLCBjb29sZG93bjogMzAsIGluc3RhbnQ6IGZhbHNlLCByYWRpdXM6IDEzNSwgZHVyYXRpb246IDEyLjAgfSxcbn07XG5cbi8vIFR3aW4gQmxvb2QgVmVzc2VsIEN1cnJlbnQgcGF0aHMgZmxvd2luZyBmcm9tIExlZnQgRW50cnkgVmVzc2VscyBpbnRvIE5hcnJvdyBDYXBpbGxhcmllcyB0byBIZWFsdGh5IFRpc3N1ZSBDb3JlIChSaWdodClcbmV4cG9ydCBjb25zdCBCTE9PRF9MQU5FUzogW1ZlYzJbXSwgVmVjMltdXSA9IFtcbiAgLy8gVXBwZXIgQXJ0ZXJpYWwgQ3VycmVudFxuICBbXG4gICAgeyB4OiAtMjQsIHk6IDIzNSB9LFxuICAgIHsgeDogMTY1LCB5OiAyMzUgfSxcbiAgICB7IHg6IDMxNSwgeTogMTc1IH0sXG4gICAgeyB4OiA1MjUsIHk6IDE3NSB9LFxuICAgIHsgeDogNjc1LCB5OiAyNzUgfSxcbiAgICB7IHg6IDg1NSwgeTogMjc1IH0sXG4gICAgeyB4OiA5ODUsIHk6IDM1NSB9LFxuICAgIHsgeDogMTEzNSwgeTogMzU1IH0sXG4gIF0sXG4gIC8vIExvd2VyIFZlbm91cyBDdXJyZW50XG4gIFtcbiAgICB7IHg6IC0yNCwgeTogNDg1IH0sXG4gICAgeyB4OiAxNjUsIHk6IDQ4NSB9LFxuICAgIHsgeDogMzE1LCB5OiA1NDAgfSxcbiAgICB7IHg6IDUyNSwgeTogNTQwIH0sXG4gICAgeyB4OiA2NzUsIHk6IDQ0MCB9LFxuICAgIHsgeDogODU1LCB5OiA0NDAgfSxcbiAgICB7IHg6IDk4NSwgeTogMzY1IH0sXG4gICAgeyB4OiAxMTM1LCB5OiAzNjUgfSxcbiAgXSxcbl07XG5cbmV4cG9ydCBjb25zdCBUSVNTVUVfQ09SRV9QT1M6IFZlYzIgPSB7IHg6IDExNTIsIHk6IDM2MCB9O1xuXG4vLyBGYXR0eSBUaXNzdWUgUG9ja2V0cyAoc2xvdyBuZWFyYnkgcGF0aG9nZW5zIHNsaWdodGx5LCBnb2xkZW4gYW1iZXIgcmVnaW9ucylcbmV4cG9ydCBjb25zdCBGQVRUWV9QT0NLRVRTOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyByeDogbnVtYmVyOyByeTogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH0+ID0gW1xuICB7IHg6IDQyMCwgeTogODYsIHJ4OiAxNDUsIHJ5OiA0MiwgbGFiZWw6ICdGYXR0eSBUaXNzdWUgUG9ja2V0JyB9LFxuICB7IHg6IDgyNSwgeTogODYsIHJ4OiAxMzUsIHJ5OiA0MiwgbGFiZWw6ICdGYXR0eSBUaXNzdWUgUG9ja2V0JyB9LFxuICB7IHg6IDYyNSwgeTogNjA2LCByeDogMTg1LCByeTogMzgsIGxhYmVsOiAnRmF0dHkgVGlzc3VlIFBvY2tldCcgfSxcbl07XG5cbi8vIE5hcnJvdyBDYXBpbGxhcnkgQ2hva2Vwb2ludHMgd2hlcmUgU2tpbiAmIE11Y3VzIEJhcnJpZXJzIGNhbiBiZSBwbGFjZWRcbmV4cG9ydCBjb25zdCBCQVJSSUVSX1NMT1RTOiBCYXJyaWVyU2xvdFtdID0gW1xuICB7IGlkOiAnY2FwX3VwcGVyJywgbGFuZTogMCwgeDogNDI1LCB5OiAxNzUsIGFuZ2xlOiAwLCBwYXRoUHJvZ3Jlc3M6IDAuMzYgfSxcbiAgeyBpZDogJ2NhcF9sb3dlcicsIGxhbmU6IDEsIHg6IDQyNSwgeTogNTQwLCBhbmdsZTogMCwgcGF0aFByb2dyZXNzOiAwLjM2IH0sXG4gIHsgaWQ6ICdjYXBfbWVyZ2UnLCBsYW5lOiAwLCB4OiAxMDM1LCB5OiAzNjAsIGFuZ2xlOiAwLCBwYXRoUHJvZ3Jlc3M6IDAuODYgfSxcbl07XG5cbi8vIDE1IFRpc3N1ZSBEZWZlbnNlIFBhZHMgZmxhbmtpbmcgdGhlIEJsb29kIFZlc3NlbCBDdXJyZW50c1xuZXhwb3J0IGNvbnN0IERFRkVOU0VfUEFEUzogRGVmZW5zZVBhZFtdID0gW1xuICAvLyBMZWZ0IGVudHJ5IGZsYW5rXG4gIHsgaWQ6ICdwYWRfMScsIHg6IDE3NSwgeTogMzI1LCB6b25lOiAnbm9ybWFsJyB9LFxuICB7IGlkOiAncGFkXzInLCB4OiAxNzUsIHk6IDM5OCwgem9uZTogJ25vcm1hbCcgfSxcbiAgLy8gVXBwZXIgY3VydmUgJiBGYXR0eSBQb2NrZXQgZmxhbmtcbiAgeyBpZDogJ3BhZF8zJywgeDogMjk1LCB5OiAyNjgsIHpvbmU6ICdub3JtYWwnIH0sXG4gIHsgaWQ6ICdwYWRfNCcsIHg6IDQyNSwgeTogMjY4LCB6b25lOiAnbm9ybWFsJyB9LFxuICB7IGlkOiAncGFkXzUnLCB4OiA1NjUsIHk6IDI2OCwgem9uZTogJ25vcm1hbCcgfSxcbiAgeyBpZDogJ3BhZF82JywgeDogNTY1LCB5OiAxMTIsIHpvbmU6ICdmYXR0eScgfSxcbiAgLy8gTG93ZXIgY3VydmUgJiBGYXR0eSBQb2NrZXQgZmxhbmtcbiAgeyBpZDogJ3BhZF83JywgeDogMjk1LCB5OiA0NTIsIHpvbmU6ICdub3JtYWwnIH0sXG4gIHsgaWQ6ICdwYWRfOCcsIHg6IDQyNSwgeTogNDUyLCB6b25lOiAnbm9ybWFsJyB9LFxuICB7IGlkOiAncGFkXzknLCB4OiA1NjUsIHk6IDQ1Miwgem9uZTogJ25vcm1hbCcgfSxcbiAgeyBpZDogJ3BhZF8xMCcsIHg6IDYyNSwgeTogNTcyLCB6b25lOiAnZmF0dHknIH0sXG4gIC8vIENlbnRyYWwgY29udmVyZ2VuY2UgJiBDYXBpbGxhcnkgYXBwcm9hY2hcbiAgeyBpZDogJ3BhZF8xMScsIHg6IDc1NSwgeTogMTk1LCB6b25lOiAnZmF0dHknIH0sXG4gIHsgaWQ6ICdwYWRfMTInLCB4OiA3NTUsIHk6IDM2MCwgem9uZTogJ25vcm1hbCcgfSxcbiAgeyBpZDogJ3BhZF8xMycsIHg6IDc1NSwgeTogNTI1LCB6b25lOiAnbm9ybWFsJyB9LFxuICB7IGlkOiAncGFkXzE0JywgeDogOTM1LCB5OiAyNTUsIHpvbmU6ICdub3JtYWwnIH0sXG4gIHsgaWQ6ICdwYWRfMTUnLCB4OiA5MzUsIHk6IDQ2NSwgem9uZTogJ25vcm1hbCcgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXQVZFUzogV2F2ZURlZltdID0gW1xuICB7XG4gICAgbnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnUHJpbWFyeSBCYWN0ZXJpYWwgRW50cnknLFxuICAgIHN1YnRpdGxlOiAnVHJpYW5nbGUgQmFjdGVyaWEgZW50ZXIhIEItQ2VsbHMgaWRlbnRpZnkgbmV3IGFudGlnZW5zOyBNYWNyb3BoYWdlcyBlbmd1bGYgYmFjdGVyaWEuJyxcbiAgICByZXdhcmRBdHA6IDY1LFxuICAgIGdyb3VwczogW1xuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAndHJpYW5nbGUnLCBjb3VudDogNywgaW50ZXJ2YWw6IDEuNSwgbGFuZTogJ2FsdGVybmF0ZScsIGhwU2NhbGU6IDAuOSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDIsXG4gICAgdGl0bGU6ICdTZWNvbmRhcnkgRXhwb3N1cmUhJyxcbiAgICBzdWJ0aXRsZTogJ1RyaWFuZ2xlIHN0cmFpbiByZXR1cm5zIFx1MjAxNCB3YXRjaCBNZW1vcnkgQi1DZWxscyBsYXVuY2ggaW5zdGFudCBzd2FybXMhIENpcmNsZSBzdHJhaW4gYXJyaXZlcy4nLFxuICAgIHJld2FyZEF0cDogNzUsXG4gICAgZ3JvdXBzOiBbXG4gICAgICB7IGtpbmQ6ICdiYWN0ZXJpYScsIGFudGlnZW46ICd0cmlhbmdsZScsIGNvdW50OiA2LCBpbnRlcnZhbDogMS4xNSwgbGFuZTogMCwgaHBTY2FsZTogMS4wNSB9LFxuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAnY2lyY2xlJywgY291bnQ6IDYsIGludGVydmFsOiAxLjM1LCBsYW5lOiAxLCBkZWxheTogMi4yLCBocFNjYWxlOiAxLjA1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG51bWJlcjogMyxcbiAgICB0aXRsZTogJ011dGF0aW5nIFZpcnVzIEFsZXJ0JyxcbiAgICBzdWJ0aXRsZTogJ1NwaWt5IE11dGF0aW5nIFZpcnVzZXMgZGV0ZWN0ZWQhIERlcGxveSBLaWxsZXIgVC1DZWxscyB0byBzaGF0dGVyIHRoZWlyIGRpc3RvcnRpb24gc2hpZWxkcy4nLFxuICAgIHJld2FyZEF0cDogODUsXG4gICAgZ3JvdXBzOiBbXG4gICAgICB7IGtpbmQ6ICd2aXJ1cycsIGFudGlnZW46ICdjaXJjbGUnLCBjb3VudDogNSwgaW50ZXJ2YWw6IDEuNDUsIGxhbmU6IDAsIGhwU2NhbGU6IDEuMCB9LFxuICAgICAgeyBraW5kOiAndmlydXMnLCBhbnRpZ2VuOiAnaGV4YWdvbicsIGNvdW50OiA1LCBpbnRlcnZhbDogMS41LCBsYW5lOiAxLCBkZWxheTogMi41LCBocFNjYWxlOiAxLjA1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0NhcGlsbGFyeSBTdXJnZScsXG4gICAgc3VidGl0bGU6ICdNaXhlZCBiYWN0ZXJpYSAmIHZpcnVzZXMgZmxvb2QgYm90aCBjdXJyZW50cy4gVXNlIE11Y3VzIFdhbGxzICYgRmV2ZXIgU3VyZ2UhJyxcbiAgICByZXdhcmRBdHA6IDk1LFxuICAgIGdyb3VwczogW1xuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAndHJpYW5nbGUnLCBjb3VudDogOCwgaW50ZXJ2YWw6IDAuOTUsIGxhbmU6ICdhbHRlcm5hdGUnLCBocFNjYWxlOiAxLjI1IH0sXG4gICAgICB7IGtpbmQ6ICd2aXJ1cycsIGFudGlnZW46ICdoZXhhZ29uJywgY291bnQ6IDcsIGludGVydmFsOiAxLjIsIGxhbmU6ICdhbHRlcm5hdGUnLCBkZWxheTogMi4wLCBocFNjYWxlOiAxLjE1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG51bWJlcjogNSxcbiAgICB0aXRsZTogJ05vdmVsIFN0YXIgU3RyYWluJyxcbiAgICBzdWJ0aXRsZTogJ1Vua25vd24gU3RhciBhbnRpZ2VuISBWYWNjaW5hdGUgaW4gdGhlIE1lbW9yeSBCYW5rIG9yIGxldCBCLUNlbGxzIHNjYW4gZmFzdC4nLFxuICAgIHJld2FyZEF0cDogMTA1LFxuICAgIGdyb3VwczogW1xuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAnc3RhcicsIGNvdW50OiA4LCBpbnRlcnZhbDogMS4wNSwgbGFuZTogMCwgaHBTY2FsZTogMS4zNSB9LFxuICAgICAgeyBraW5kOiAndmlydXMnLCBhbnRpZ2VuOiAnc3RhcicsIGNvdW50OiA2LCBpbnRlcnZhbDogMS4yNSwgbGFuZTogMSwgZGVsYXk6IDIuMiwgaHBTY2FsZTogMS4yNSB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBudW1iZXI6IDYsXG4gICAgdGl0bGU6ICdIeXBlci1NdXRhZ2VuIFdhdmUnLFxuICAgIHN1YnRpdGxlOiAnUmFwaWRseSBtdXRhdGluZyB2aXJ1c2VzIHN1cmdlISBDaGVtaWNhbCBGbG9vZCAmIEx5bXBoIE5vZGUgRHJvcCBjYW4gaG9sZCB0aGUgbGluZS4nLFxuICAgIHJld2FyZEF0cDogMTE1LFxuICAgIGdyb3VwczogW1xuICAgICAgeyBraW5kOiAndmlydXMnLCBhbnRpZ2VuOiAnY2lyY2xlJywgY291bnQ6IDcsIGludGVydmFsOiAwLjk1LCBsYW5lOiAwLCBocFNjYWxlOiAxLjM1LCBzcGVlZFNjYWxlOiAxLjEyIH0sXG4gICAgICB7IGtpbmQ6ICd2aXJ1cycsIGFudGlnZW46ICdoZXhhZ29uJywgY291bnQ6IDcsIGludGVydmFsOiAwLjk1LCBsYW5lOiAxLCBkZWxheTogMS4yLCBocFNjYWxlOiAxLjM1LCBzcGVlZFNjYWxlOiAxLjEyIH0sXG4gICAgICB7IGtpbmQ6ICdiYWN0ZXJpYScsIGFudGlnZW46ICdzdGFyJywgY291bnQ6IDgsIGludGVydmFsOiAwLjksIGxhbmU6ICdhbHRlcm5hdGUnLCBkZWxheTogMy41LCBocFNjYWxlOiAxLjQ1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG51bWJlcjogNyxcbiAgICB0aXRsZTogJ1N5c3RlbWljIEFzc2F1bHQnLFxuICAgIHN1YnRpdGxlOiAnQWxsIDQgYW50aWdlbiBzdHJhaW5zIHN0cmlrZSB0b2dldGhlciBcdTIwMTQgdHJhaW5lZCBNZW1vcnkgQi1DZWxscyB3aWxsIGxpZ2h0IHVwIHRoZSBibG9vZHN0cmVhbSEnLFxuICAgIHJld2FyZEF0cDogMTMwLFxuICAgIGdyb3VwczogW1xuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAndHJpYW5nbGUnLCBjb3VudDogNywgaW50ZXJ2YWw6IDAuNzUsIGxhbmU6IDAsIGhwU2NhbGU6IDEuNSB9LFxuICAgICAgeyBraW5kOiAndmlydXMnLCBhbnRpZ2VuOiAnY2lyY2xlJywgY291bnQ6IDcsIGludGVydmFsOiAwLjgsIGxhbmU6IDEsIGRlbGF5OiAwLjgsIGhwU2NhbGU6IDEuNDUgfSxcbiAgICAgIHsga2luZDogJ3ZpcnVzJywgYW50aWdlbjogJ2hleGFnb24nLCBjb3VudDogNywgaW50ZXJ2YWw6IDAuODUsIGxhbmU6IDAsIGRlbGF5OiAzLjIsIGhwU2NhbGU6IDEuNSB9LFxuICAgICAgeyBraW5kOiAnYmFjdGVyaWEnLCBhbnRpZ2VuOiAnc3RhcicsIGNvdW50OiA3LCBpbnRlcnZhbDogMC44LCBsYW5lOiAxLCBkZWxheTogNC4wLCBocFNjYWxlOiAxLjU1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIG51bWJlcjogOCxcbiAgICB0aXRsZTogJ0FwZXggU3VwZXItVmlydXMgQm9zcycsXG4gICAgc3VidGl0bGU6ICdGaW5hbCB3YXZlISBGb2N1cyBLaWxsZXIgVC1DZWxscywgQW50aWJvZGllcywgYW5kIEVtZXJnZW5jeSBBYmlsaXRpZXMgb24gdGhlIEFwZXggVmlydXMhJyxcbiAgICByZXdhcmRBdHA6IDIwMCxcbiAgICBncm91cHM6IFtcbiAgICAgIHsga2luZDogJ2JhY3RlcmlhJywgYW50aWdlbjogJ3RyaWFuZ2xlJywgY291bnQ6IDYsIGludGVydmFsOiAwLjg1LCBsYW5lOiAnYWx0ZXJuYXRlJywgaHBTY2FsZTogMS42IH0sXG4gICAgICB7IGtpbmQ6ICdib3NzX3ZpcnVzJywgYW50aWdlbjogJ3N0YXInLCBjb3VudDogMSwgaW50ZXJ2YWw6IDEuMCwgbGFuZTogMCwgZGVsYXk6IDIuNSwgaHBTY2FsZTogMS4wIH0sXG4gICAgICB7IGtpbmQ6ICd2aXJ1cycsIGFudGlnZW46ICdoZXhhZ29uJywgY291bnQ6IDgsIGludGVydmFsOiAwLjksIGxhbmU6IDEsIGRlbGF5OiAzLjAsIGhwU2NhbGU6IDEuNiB9LFxuICAgICAgeyBraW5kOiAnYm9zc192aXJ1cycsIGFudGlnZW46ICdoZXhhZ29uJywgY291bnQ6IDEsIGludGVydmFsOiAxLjAsIGxhbmU6IDEsIGRlbGF5OiA4LjUsIGhwU2NhbGU6IDAuOSB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIEFCSUxJVFlfQ09ORklHUyxcbiAgQU5USUdFTl9PUkRFUixcbiAgQkFSUklFUl9DT1NULFxuICBCQVJSSUVSX1JFUEFJUl9DT1NULFxuICBVTklUX0NPTkZJR1MsXG4gIFZBQ0NJTkFURV9DT1NULFxuICBXQVZFUyxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHR5cGUge1xuICBBYmlsaXR5VHlwZSxcbiAgQW50aWdlbk1lbW9yeVN0YXRlLFxuICBBbnRpZ2VuU2hhcGUsXG4gIERlcGxveVNlbGVjdGlvbixcbiAgR2FtZVNuYXBzaG90LFxuICBQbGFjZWRCYXJyaWVyU3RhdGUsXG4gIFBsYWNlZFVuaXRTdGF0ZSxcbiAgU2F2ZVJlY29yZCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25MYXVuY2hXYXZlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdERlcGxveTogKHNlbDogRGVwbG95U2VsZWN0aW9uIHwgbnVsbCkgPT4gdm9pZDtcbiAgb25TZWxlY3RBYmlsaXR5OiAoYWJpbGl0eTogQWJpbGl0eVR5cGUgfCBudWxsKSA9PiB2b2lkO1xuICBvblZhY2NpbmF0ZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVTcGVlZDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkNhbmNlbEFjdGlvbjogKCkgPT4gdm9pZDtcbiAgb25VcGdyYWRlU2VsZWN0ZWQ6ICgpID0+IHZvaWQ7XG4gIG9uU2VsbFNlbGVjdGVkOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlSW5zcGVjdG9yOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlUmVjb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXJlY29yZCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1iYWRnZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGhlYWx0aEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oZWFsdGgnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhdHBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYXRwJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2F2ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXZlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bldhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXdhdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5WYWNjaW5hdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZhY2NpbmF0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZhY2NpbmF0ZUNvc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWNjaW5hdGUtY29zdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVlZCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWNvbnRhaW5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGFjdGlvbkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWN0aW9uLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhY3Rpb25IaW50VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhY3Rpb24taGludC10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0b3JDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1jYXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtdGl0bGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcC1zdGF0cycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluc3BVcGdyYWRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3AtdXBncmFkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGluc3BTZWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3Atc2VsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdW5pdEJ1dHRvbnM6IE1hcDxEZXBsb3lTZWxlY3Rpb24sIEhUTUxCdXR0b25FbGVtZW50PiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBhYmlsaXR5QnV0dG9uczogTWFwPEFiaWxpdHlUeXBlLCBIVE1MQnV0dG9uRWxlbWVudD4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgbWVtb3J5U2xvdHM6IE1hcDxBbnRpZ2VuU2hhcGUsIEhUTUxFbGVtZW50PiA9IG5ldyBNYXAoKTtcblxuICBwcml2YXRlIGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEVsZW1lbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFbGVtZW50cygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydC1nYW1lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuV2F2ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTGF1bmNoV2F2ZSgpKTtcbiAgICB0aGlzLmJ0blZhY2NpbmF0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVmFjY2luYXRlKCkpO1xuICAgIHRoaXMuYnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVNwZWVkKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhbmNlbC1hY3Rpb24nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNhbmNlbEFjdGlvbigpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbG9zZUluc3BlY3RvcigpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5zcFVwZ3JhZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGVTZWxlY3RlZCgpKTtcbiAgICB0aGlzLmluc3BTZWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TZWxsU2VsZWN0ZWQoKSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnVuaXQtY2FyZCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdW5pdCA9IGJ0bi5kYXRhc2V0LnVuaXQgYXMgRGVwbG95U2VsZWN0aW9uO1xuICAgICAgdGhpcy51bml0QnV0dG9ucy5zZXQodW5pdCwgYnRuKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0RGVwbG95KHVuaXQpKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuYWJpbGl0eS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IGFiaWxpdHkgPSBidG4uZGF0YXNldC5hYmlsaXR5IGFzIEFiaWxpdHlUeXBlO1xuICAgICAgdGhpcy5hYmlsaXR5QnV0dG9ucy5zZXQoYWJpbGl0eSwgYnRuKTtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0QWJpbGl0eShhYmlsaXR5KSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLm1lbW9yeS1zbG90JykuZm9yRWFjaCgoc2xvdCkgPT4ge1xuICAgICAgY29uc3QgYW50aWdlbiA9IHNsb3QuZGF0YXNldC5hbnRpZ2VuIGFzIEFudGlnZW5TaGFwZTtcbiAgICAgIHRoaXMubWVtb3J5U2xvdHMuc2V0KGFudGlnZW4sIHNsb3QpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICAgIGlmIChldi5yZXBlYXQpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5rZXkgPT09ICcxJykgdGhpcy5jYWxsYmFja3Mub25TZWxlY3REZXBsb3koJ2JhcnJpZXInKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzInKSB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdERlcGxveSgnbWFjcm9waGFnZScpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0RGVwbG95KCdiY2VsbCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnNCcpIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0RGVwbG95KCd0Y2VsbCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdxJykgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RBYmlsaXR5KCdmZXZlcicpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd3JykgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RBYmlsaXR5KCdjaGVtaWNhbCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdlJykgdGhpcy5jYWxsYmFja3Mub25TZWxlY3RBYmlsaXR5KCdseW1waCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5LnRvTG93ZXJDYXNlKCkgPT09ICd2JykgdGhpcy5jYWxsYmFja3Mub25WYWNjaW5hdGUoKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTGF1bmNoV2F2ZSgpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2FuY2VsQWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVjb3JkKHJlY29yZDogU2F2ZVJlY29yZCk6IHZvaWQge1xuICAgIGlmIChyZWNvcmQuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZVJlY29yZC50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke3JlY29yZC5oaWdoU2NvcmV9ICBcdTIwMjIgIEJlc3QgV2F2ZTogJHtyZWNvcmQuYmVzdFdhdmV9LyR7V0FWRVMubGVuZ3RofWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVSZWNvcmQudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gICAgdGhpcy51cGRhdGVNdXRlKHJlY29yZC5tdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZShtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgdGhpcy5idG5NdXRlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsICFtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgfCAndmljdG9yeScsIHN1bW1hcnlUZXh0ID0gJycpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgY29uc3QgaXNFbmQgPSBzY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgc2NyZWVuID09PSAndmljdG9yeSc7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc0VuZCk7XG5cbiAgICBpZiAoaXNFbmQpIHtcbiAgICAgIHRoaXMuaGlkZUluc3BlY3RvcigpO1xuICAgICAgdGhpcy5zZXRBY3Rpb25IaW50KG51bGwpO1xuICAgICAgaWYgKHNjcmVlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICAgIHRoaXMuZW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnQm9keSBUaXNzdWVzIFByb3RlY3RlZCc7XG4gICAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnSU1NVU5JVFkgQUNISUVWRUQhJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZW5kQmFkZ2UudGV4dENvbnRlbnQgPSAnSW5mZWN0aW9uIE92ZXJ3aGVsbWVkIFRpc3N1ZSc7XG4gICAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSAnVElTU1VFIENPTVBST01JU0VEJztcbiAgICAgIH1cbiAgICAgIHRoaXMuZW5kU3VtbWFyeS50ZXh0Q29udGVudCA9IHN1bW1hcnlUZXh0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIVUQoXG4gICAgc25hcDogR2FtZVNuYXBzaG90LFxuICAgIG1lbW9yeTogUmVjb3JkPEFudGlnZW5TaGFwZSwgQW50aWdlbk1lbW9yeVN0YXRlPixcbiAgICBhYmlsaXR5Q29vbGRvd25zOiBSZWNvcmQ8QWJpbGl0eVR5cGUsIG51bWJlcj4sXG4gICAgc2VsZWN0ZWREZXBsb3k6IERlcGxveVNlbGVjdGlvbiB8IG51bGwsXG4gICAgc2VsZWN0ZWRBYmlsaXR5OiBBYmlsaXR5VHlwZSB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5oZWFsdGhFbC50ZXh0Q29udGVudCA9IGAke01hdGgubWF4KDAsIE1hdGguY2VpbChzbmFwLmxpdmVzKSl9LyR7c25hcC5tYXhMaXZlc31gO1xuICAgIHRoaXMuYXRwRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmZsb29yKHNuYXAuYXRwKX1gO1xuICAgIHRoaXMud2F2ZUVsLnRleHRDb250ZW50ID0gYCR7c25hcC53YXZlfS8ke3NuYXAudG90YWxXYXZlc31gO1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IGAke3NuYXAuc2NvcmV9YDtcbiAgICB0aGlzLmJ0blNwZWVkLnRleHRDb250ZW50ID0gYCR7c25hcC5zcGVlZE11bHRpcGxpZXJ9eGA7XG4gICAgdGhpcy5idG5TcGVlZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzbmFwLnNwZWVkTXVsdGlwbGllciA9PT0gMik7XG5cbiAgICAvLyBXYXZlIGJ1dHRvbiBzdGF0ZVxuICAgIGlmIChzbmFwLndhdmUgPj0gc25hcC50b3RhbFdhdmVzICYmICFzbmFwLndhdmVBY3RpdmUpIHtcbiAgICAgIHRoaXMuYnRuV2F2ZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bldhdmUudGV4dENvbnRlbnQgPSAnQWxsIFdhdmVzIENsZWFyJztcbiAgICB9IGVsc2UgaWYgKHNuYXAud2F2ZUFjdGl2ZSkge1xuICAgICAgdGhpcy5idG5XYXZlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuV2F2ZS50ZXh0Q29udGVudCA9IGBXYXZlICR7c25hcC53YXZlfSBBY3RpdmVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0bldhdmUuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuV2F2ZS50ZXh0Q29udGVudCA9IGBMYXVuY2ggV2F2ZSAke3NuYXAud2F2ZSArIDF9YDtcbiAgICB9XG5cbiAgICAvLyBNZW1vcnkgQmFuayBzbG90c1xuICAgIGxldCBoYXNVbnRyYWluZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHNoYXBlIG9mIEFOVElHRU5fT1JERVIpIHtcbiAgICAgIGNvbnN0IG0gPSBtZW1vcnlbc2hhcGVdO1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMubWVtb3J5U2xvdHMuZ2V0KHNoYXBlKTtcbiAgICAgIGlmICghc2xvdCkgY29udGludWU7XG4gICAgICBpZiAoIW0udHJhaW5lZCkgaGFzVW50cmFpbmVkID0gdHJ1ZTtcbiAgICAgIHNsb3QuY2xhc3NMaXN0LnRvZ2dsZSgndHJhaW5lZCcsIG0udHJhaW5lZCk7XG4gICAgICBzbG90LmNsYXNzTGlzdC50b2dnbGUoJ3NjYW5uaW5nJywgIW0udHJhaW5lZCAmJiBtLnByb2dyZXNzID4gMC4wMSk7XG4gICAgICBjb25zdCBwY3RFbCA9IHNsb3QucXVlcnlTZWxlY3RvcignLnNjYW4tcGN0JykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHBjdEVsKSB7XG4gICAgICAgIHBjdEVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5taW4oOTksIE1hdGguZmxvb3IobS5wcm9ncmVzcyAqIDEwMCkpfSVgO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYnRuVmFjY2luYXRlLmRpc2FibGVkID0gIWhhc1VudHJhaW5lZCB8fCBzbmFwLmF0cCA8IFZBQ0NJTkFURV9DT1NUO1xuICAgIHRoaXMudmFjY2luYXRlQ29zdEVsLnRleHRDb250ZW50ID0gaGFzVW50cmFpbmVkID8gYCR7VkFDQ0lOQVRFX0NPU1R9IEFUUGAgOiAnQUxMIFJFQURZJztcblxuICAgIC8vIFVuaXQgZGVwbG95bWVudCBidXR0b25zXG4gICAgY29uc3QgY29zdHM6IFJlY29yZDxEZXBsb3lTZWxlY3Rpb24sIG51bWJlcj4gPSB7XG4gICAgICBiYXJyaWVyOiBCQVJSSUVSX0NPU1QsXG4gICAgICBtYWNyb3BoYWdlOiBVTklUX0NPTkZJR1MubWFjcm9waGFnZS5jb3N0LFxuICAgICAgYmNlbGw6IFVOSVRfQ09ORklHUy5iY2VsbC5jb3N0LFxuICAgICAgdGNlbGw6IFVOSVRfQ09ORklHUy50Y2VsbC5jb3N0LFxuICAgIH07XG4gICAgdGhpcy51bml0QnV0dG9ucy5mb3JFYWNoKChidG4sIGtleSkgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgc2VsZWN0ZWREZXBsb3kgPT09IGtleSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgndW5hZmZvcmRhYmxlJywgc25hcC5hdHAgPCBjb3N0c1trZXldKTtcbiAgICB9KTtcblxuICAgIC8vIEFiaWxpdHkgYnV0dG9uc1xuICAgIChPYmplY3Qua2V5cyhBQklMSVRZX0NPTkZJR1MpIGFzIEFiaWxpdHlUeXBlW10pLmZvckVhY2goKGFiKSA9PiB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmFiaWxpdHlCdXR0b25zLmdldChhYik7XG4gICAgICBpZiAoIWJ0bikgcmV0dXJuO1xuICAgICAgY29uc3QgY2QgPSBhYmlsaXR5Q29vbGRvd25zW2FiXTtcbiAgICAgIGNvbnN0IG9uQ2QgPSBjZCA+IDAuMDU7XG4gICAgICBidG4uZGlzYWJsZWQgPSBvbkNkO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ29uLWNkJywgb25DZCk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBzZWxlY3RlZEFiaWxpdHkgPT09IGFiKTtcbiAgICAgIGNvbnN0IGNkRWwgPSBidG4ucXVlcnlTZWxlY3RvcignLmFiaWxpdHktY2QnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAoY2RFbCAmJiBvbkNkKSB7XG4gICAgICAgIGNkRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoY2QpfXNgO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQWN0aW9uIGhpbnRcbiAgICBjb25zdCB2ZXJiID0gdGhpcy5pc1RvdWNoID8gJ1RhcCcgOiAnQ2xpY2snO1xuICAgIGlmIChzZWxlY3RlZERlcGxveSA9PT0gJ2JhcnJpZXInKSB7XG4gICAgICB0aGlzLnNldEFjdGlvbkhpbnQoYCR7dmVyYn0gYSBOYXJyb3cgQ2FwaWxsYXJ5IHNsb3Qgb24gdGhlIHZlc3NlbCB0byBwbGFjZSBhIE11Y3VzIFdhbGxgKTtcbiAgICB9IGVsc2UgaWYgKHNlbGVjdGVkRGVwbG95KSB7XG4gICAgICBjb25zdCBjZmcgPSBVTklUX0NPTkZJR1Nbc2VsZWN0ZWREZXBsb3ldO1xuICAgICAgdGhpcy5zZXRBY3Rpb25IaW50KGAke3ZlcmJ9IGFueSBnbG93aW5nIHRpc3N1ZSBwYWQgdG8gZGVwbG95ICR7Y2ZnLm5hbWV9ICgke2NmZy5jb3N0fSBBVFApYCk7XG4gICAgfSBlbHNlIGlmIChzZWxlY3RlZEFiaWxpdHkgPT09ICdjaGVtaWNhbCcpIHtcbiAgICAgIHRoaXMuc2V0QWN0aW9uSGludChgJHt2ZXJifSBhbnl3aGVyZSBvbiB0aGUgYmxvb2RzdHJlYW0gdG8gdW5sZWFzaCBDaGVtaWNhbCBGbG9vZGApO1xuICAgIH0gZWxzZSBpZiAoc2VsZWN0ZWRBYmlsaXR5ID09PSAnbHltcGgnKSB7XG4gICAgICB0aGlzLnNldEFjdGlvbkhpbnQoYCR7dmVyYn0gYSB2ZXNzZWwgem9uZSB0byBkcm9wIHRoZSBMeW1waCBOb2RlIFBhdHJvbCBTcXVhZGApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldEFjdGlvbkhpbnQobnVsbCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldEFjdGlvbkhpbnQodGV4dDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIGlmICghdGV4dCkge1xuICAgICAgdGhpcy5hY3Rpb25IaW50LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hY3Rpb25IaW50VGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5hY3Rpb25IaW50LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VW5pdEluc3BlY3Rvcih1bml0OiBQbGFjZWRVbml0U3RhdGUsIGN1cnJlbnRBdHA6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IFVOSVRfQ09ORklHU1t1bml0LnR5cGVdO1xuICAgIGNvbnN0IGRtZyA9IE1hdGgucm91bmQoY2ZnLmRhbWFnZSAqICgxICsgKHVuaXQubGV2ZWwgLSAxKSAqIDAuNDIpKTtcbiAgICBjb25zdCByYW5nZSA9IE1hdGgucm91bmQoY2ZnLnJhbmdlICogKDEgKyAodW5pdC5sZXZlbCAtIDEpICogMC4xMikpO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgucm91bmQodW5pdC50b3RhbFNwZW50ICogMC43KTtcblxuICAgIHRoaXMuaW5zcFRpdGxlLnRleHRDb250ZW50ID0gYCR7Y2ZnLm5hbWV9IEx2LiR7dW5pdC5sZXZlbH1gO1xuICAgIHRoaXMuaW5zcFN0YXRzLmlubmVySFRNTCA9IGAke2NmZy5yb2xlfTxicj5Qb3dlcjogPHN0cm9uZz4ke2RtZ308L3N0cm9uZz4gXHUyMDIyIFJhbmdlOiA8c3Ryb25nPiR7cmFuZ2V9PC9zdHJvbmc+IFx1MjAyMiBOZXV0cmFsaXplZDogPHN0cm9uZz4ke3VuaXQua2lsbHN9PC9zdHJvbmc+YDtcblxuICAgIGlmICh1bml0LmxldmVsIDwgMykge1xuICAgICAgY29uc3QgdXBDb3N0ID0gY2ZnLnVwZ3JhZGVDb3N0c1t1bml0LmxldmVsIC0gMV07XG4gICAgICB0aGlzLmluc3BVcGdyYWRlLnRleHRDb250ZW50ID0gYFVwZ3JhZGUgKCR7dXBDb3N0fSlgO1xuICAgICAgdGhpcy5pbnNwVXBncmFkZS5kaXNhYmxlZCA9IGN1cnJlbnRBdHAgPCB1cENvc3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW5zcFVwZ3JhZGUudGV4dENvbnRlbnQgPSAnTUFYIExFVkVMJztcbiAgICAgIHRoaXMuaW5zcFVwZ3JhZGUuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmluc3BTZWxsLnRleHRDb250ZW50ID0gYFJlY3ljbGUgKCske3JlZnVuZH0pYDtcbiAgICB0aGlzLmluc3BlY3RvckNhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9XG5cbiAgcHVibGljIHNob3dCYXJyaWVySW5zcGVjdG9yKGJhcnJpZXI6IFBsYWNlZEJhcnJpZXJTdGF0ZSwgY3VycmVudEF0cDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaHBQY3QgPSBNYXRoLnJvdW5kKChiYXJyaWVyLmhwIC8gYmFycmllci5tYXhIcCkgKiAxMDApO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgucm91bmQoYmFycmllci50b3RhbFNwZW50ICogMC42NSk7XG5cbiAgICB0aGlzLmluc3BUaXRsZS50ZXh0Q29udGVudCA9ICdTa2luICYgTXVjdXMgV2FsbCc7XG4gICAgdGhpcy5pbnNwU3RhdHMuaW5uZXJIVE1MID0gYElubmF0ZSBCYXJyaWVyIFx1MjAxNCBTbG93cyBwYXRob2dlbnMgYnkgNTUlIGFuZCBhYnNvcmJzIGhpdHMuPGJyPkludGVncml0eTogPHN0cm9uZz4ke01hdGguY2VpbChiYXJyaWVyLmhwKX0vJHtiYXJyaWVyLm1heEhwfSAoJHtocFBjdH0lKTwvc3Ryb25nPmA7XG5cbiAgICBpZiAoYmFycmllci5ocCA8IGJhcnJpZXIubWF4SHAgLSAxKSB7XG4gICAgICB0aGlzLmluc3BVcGdyYWRlLnRleHRDb250ZW50ID0gYFJlcGFpciAoJHtCQVJSSUVSX1JFUEFJUl9DT1NUfSlgO1xuICAgICAgdGhpcy5pbnNwVXBncmFkZS5kaXNhYmxlZCA9IGN1cnJlbnRBdHAgPCBCQVJSSUVSX1JFUEFJUl9DT1NUO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmluc3BVcGdyYWRlLnRleHRDb250ZW50ID0gJ0ZVTEwgSU5URUdSSVRZJztcbiAgICAgIHRoaXMuaW5zcFVwZ3JhZGUuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmluc3BTZWxsLnRleHRDb250ZW50ID0gYFJlbW92ZSAoKyR7cmVmdW5kfSlgO1xuICAgIHRoaXMuaW5zcGVjdG9yQ2FyZC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZUluc3BlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmluc3BlY3RvckNhcmQuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChcbiAgICBtZXNzYWdlOiBzdHJpbmcsXG4gICAgdmFyaWFudDogJ2luZm8nIHwgJ3N3YXJtJyB8ICd3YXJuaW5nJyB8ICdmZXZlcicgPSAnaW5mbycsXG4gICAgZHVyYXRpb25NcyA9IDM0MDBcbiAgKTogdm9pZCB7XG4gICAgLy8gS2VlcCBtYXggMSB0b2FzdCBzbyBiYW5uZXJzIG5ldmVyIHN0YWNrIG92ZXIgdGhlIHVwcGVyIGJsb29kc3RyZWFtXG4gICAgd2hpbGUgKHRoaXMudG9hc3RDb250YWluZXIuY2hpbGRyZW4ubGVuZ3RoID49IDEpIHtcbiAgICAgIHRoaXMudG9hc3RDb250YWluZXIuZmlyc3RFbGVtZW50Q2hpbGQ/LnJlbW92ZSgpO1xuICAgIH1cbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9IGBlZHUtdG9hc3QgJHt2YXJpYW50fWA7XG4gICAgZWwudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGVsLnJlbW92ZSgpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFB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O0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sZUFBZSxPQUFPO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFVBQVUsSUFBSTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxVQUFVLEtBQUs7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxpQkFBaUI7QUFDZixjQUFNLGVBQWU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsYUFBYSxLQUFLO0FBQ2hCLGNBQU0sYUFBYSxHQUFHO0FBQUEsTUFDeEI7QUFBQSxNQUNBLGNBQWMsSUFBSTtBQUNoQixjQUFNLGNBQWMsRUFBRTtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxnQkFBZ0I7QUFDZCxlQUFPLE1BQU0sY0FBYztBQUFBLE1BQzdCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
