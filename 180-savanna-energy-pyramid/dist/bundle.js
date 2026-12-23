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

  // ../tmp/pf-build-phaser-shim-CckqJx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-CckqJx/phaser-global-shim.cjs"(exports, module) {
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
    unlocked = false;
    muted = false;
    init(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/savanna_bgm.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const sfxList = [
        ["click", "assets/audio/click.wav", 0.48],
        ["feed_drop", "assets/audio/feed_drop.wav", 0.58],
        ["transfer_chime", "assets/audio/transfer_chime.wav", 0.52],
        ["drought_warn", "assets/audio/drought_warn.wav", 0.62],
        ["collapse_alert", "assets/audio/collapse_alert.wav", 0.65],
        ["season_success", "assets/audio/season_success.wav", 0.65]
      ];
      for (const [key, src, volume] of sfxList) {
        this.sfx[key] = new import_howler.Howl({
          src: [src],
          volume,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
        if (this.bgm && !this.bgm.playing()) {
          this.bgm.play();
        }
      } catch {
      }
    }
    playSfx(key) {
      if (this.muted) return;
      if (!this.unlocked) this.unlockAndStartBgm();
      try {
        this.sfx[key]?.play();
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var SAVE_KEY = "savanna_energy_pyramid_v1";
  var DEFAULT_SAVE = {
    bestScore: 0,
    highestSeason: 0,
    muted: false
  };
  function sanitizeSave(parsed) {
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_SAVE };
    return {
      bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
      highestSeason: typeof parsed.highestSeason === "number" ? parsed.highestSeason : 0,
      muted: typeof parsed.muted === "boolean" ? parsed.muted : false
    };
  }
  async function loadSaveData() {
    try {
      if (window.pillowfort?.storage?.get) {
        const res = await Promise.race([
          window.pillowfort.storage.get(SAVE_KEY, { ...DEFAULT_SAVE }),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (res) return sanitizeSave(res);
      }
    } catch {
    }
    if (!window.pillowfort?.storage) {
      try {
        const raw = window.localStorage.getItem(SAVE_KEY);
        if (raw) return sanitizeSave(JSON.parse(raw));
      } catch {
      }
    }
    return sanitizeSave(memoryStore.get(SAVE_KEY));
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    memoryStore.set(SAVE_KEY, clean);
    if (window.pillowfort?.storage?.set) {
      void window.pillowfort.storage.set(SAVE_KEY, clean).catch(() => {
      });
      return;
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }

  // src/scenes/DioramaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/seasons.ts
  var BASE_KCAL_PER_ACRE = 1e3;
  var KCAL_PER_ZEBRA = 1e3;
  var KCAL_PER_LION = 1e3;
  var KCAL_PER_FEED_BALE = 1e4;
  var TRANSFER_RATE = 0.1;
  var HEAT_LOSS_RATE = 0.9;
  var SEASONS = [
    {
      id: 1,
      name: "Season 1 \xB7 Dawn Plains",
      subtitle: "Learn the 10% Rule",
      targetLions: 2,
      droughtPenalty: 0,
      droughtLabel: "\u2600 100% Sun",
      maxAcres: 300,
      maxFeedBales: 1,
      startAcres: 120,
      startZebras: 12,
      startLions: 2,
      tip: "1 Lion needs 10 Zebras (10\xD7) and 100 Acres of grass (100\xD7). Scale up for 2 Lions!"
    },
    {
      id: 2,
      name: "Season 2 \xB7 Pride Growth",
      subtitle: "+2 Extra Apex Lions",
      targetLions: 4,
      droughtPenalty: 0,
      droughtLabel: "\u2600 100% Sun",
      maxAcres: 520,
      maxFeedBales: 1,
      startAcres: 200,
      startZebras: 20,
      startLions: 4,
      tip: "Adding just 2 extra lions requires +20 zebras (+20,000 kcal) and +200 acres (+200,000 kcal)!"
    },
    {
      id: 3,
      name: "Season 3 \xB7 Dry Harmattan",
      subtitle: "Mild Drought (-25% Yield)",
      targetLions: 3,
      droughtPenalty: 0.25,
      droughtLabel: "\u{1F525} Drought -25%",
      maxAcres: 440,
      maxFeedBales: 3,
      startAcres: 300,
      startZebras: 30,
      startLions: 3,
      tip: "Drought drops grass to 750 kcal/acre! Buffer with extra acres or Emergency Feed (+10k kcal/bale)."
    },
    {
      id: 4,
      name: "Season 4 \xB7 Golden Migration",
      subtitle: "Large Pride Allocation",
      targetLions: 6,
      droughtPenalty: 0,
      droughtLabel: "\u2600 100% Sun",
      maxAcres: 720,
      maxFeedBales: 2,
      startAcres: 350,
      startZebras: 35,
      startLions: 6,
      tip: "6 Apex Lions demand 6,000 kcal \u2192 60,000 kcal in zebras \u2192 600,000 kcal in sunlit grass."
    },
    {
      id: 5,
      name: "Season 5 \xB7 Scorching Heat",
      subtitle: "Severe Drought (-40% Yield)",
      targetLions: 4,
      droughtPenalty: 0.4,
      droughtLabel: "\u{1F525} Severe -40%",
      maxAcres: 640,
      maxFeedBales: 4,
      startAcres: 450,
      startZebras: 40,
      startLions: 4,
      tip: "At 600 kcal/acre, even 640 acres only make 384k kcal! Deploy Emergency Feed to stop collapse."
    },
    {
      id: 6,
      name: "Season 6 \xB7 Apex Sanctuary",
      subtitle: "Master Reserve Challenge",
      targetLions: 7,
      droughtPenalty: 0.3,
      droughtLabel: "\u{1F525} Drought -30%",
      maxAcres: 960,
      maxFeedBales: 5,
      startAcres: 600,
      startZebras: 55,
      startLions: 7,
      tip: "7 Lions need 700,000 producer kcal at 700 kcal/acre. Combine land + Emergency Feed wisely!"
    }
  ];

  // src/simulation.ts
  function evaluateAllocation(season, alloc) {
    const yieldPerAcre = Math.round(BASE_KCAL_PER_ACRE * (1 - season.droughtPenalty));
    const grassBaseKcal = alloc.acres * yieldPerAcre;
    const feedBonusKcal = alloc.feedBales * KCAL_PER_FEED_BALE;
    const producerTotalKcal = grassBaseKcal + feedBonusKcal;
    const producerHeatLoss = Math.round(producerTotalKcal * HEAT_LOSS_RATE);
    const zebraAvailableKcal = Math.round(producerTotalKcal * TRANSFER_RATE);
    const zebraRequiredKcal = alloc.zebras * KCAL_PER_ZEBRA;
    const zebraFedKcal = Math.min(zebraAvailableKcal, zebraRequiredKcal);
    const zebraHeatLoss = Math.round(zebraFedKcal * HEAT_LOSS_RATE);
    const zebraRatio = zebraRequiredKcal > 0 ? zebraAvailableKcal / zebraRequiredKcal : 1;
    const lionAvailableKcal = Math.round(zebraFedKcal * TRANSFER_RATE);
    const lionRequiredKcal = alloc.lions * KCAL_PER_LION;
    const lionRatio = lionRequiredKcal > 0 ? lionAvailableKcal / lionRequiredKcal : 1;
    const zebraStarving = alloc.zebras > 0 && zebraAvailableKcal < zebraRequiredKcal;
    const lionStarving = alloc.lions > 0 && lionAvailableKcal < lionRequiredKcal;
    const quotaMet = alloc.lions >= season.targetLions;
    const overBudget = alloc.acres > season.maxAcres || alloc.feedBales > season.maxFeedBales;
    const zebraStatus = zebraStarving ? "starve" : zebraRatio < 1.05 ? "ok" : "ok";
    const lionStatus = !quotaMet || lionStarving ? "starve" : "ok";
    const neededProducerForTarget = season.targetLions * 100 * KCAL_PER_LION;
    const producerStatus = overBudget || producerTotalKcal < neededProducerForTarget ? "starve" : season.droughtPenalty > 0 && producerTotalKcal < neededProducerForTarget * 1.05 ? "warn" : "ok";
    const cascadingCollapse = zebraStarving || lionStarving;
    const sustained = quotaMet && !cascadingCollapse && !overBudget;
    let collapseReason = "";
    if (overBudget) {
      collapseReason = `Reserve budget exceeded! Stay within ${season.maxAcres} acres and ${season.maxFeedBales} feed bales.`;
    } else if (!quotaMet) {
      collapseReason = `Pride quota unmet: allocate at least ${season.targetLions} Apex Lions for this season.`;
    } else if (zebraStarving && lionStarving) {
      collapseReason = `Cascading collapse! Grass only transfers ${formatKcal(zebraAvailableKcal)} (10%) to ${alloc.zebras} zebras needing ${formatKcal(zebraRequiredKcal)}, starving the lions too.`;
    } else if (zebraStarving) {
      collapseReason = `Zebra herd starved! Producers transfer ${formatKcal(zebraAvailableKcal)}, but ${alloc.zebras} zebras need ${formatKcal(zebraRequiredKcal)}. Add more sunlit grass or emergency feed.`;
    } else if (lionStarving) {
      collapseReason = `Lion pride starved! ${alloc.zebras} zebras only transfer ${formatKcal(lionAvailableKcal)} (10%) to ${alloc.lions} lions needing ${formatKcal(lionRequiredKcal)}. Each lion needs 10 zebras!`;
    }
    let stars = 0;
    let scoreEarned = 0;
    if (sustained) {
      const optimalProducer = season.targetLions * 1e5;
      const wasteRatio = producerTotalKcal / Math.max(1, optimalProducer);
      if (wasteRatio <= 1.15 && alloc.zebras <= season.targetLions * 11) {
        stars = 3;
        scoreEarned = 300 + season.id * 50;
      } else if (wasteRatio <= 1.35) {
        stars = 2;
        scoreEarned = 200 + season.id * 35;
      } else {
        stars = 1;
        scoreEarned = 120 + season.id * 20;
      }
    }
    return {
      yieldPerAcre,
      grassBaseKcal,
      feedBonusKcal,
      producerTotalKcal,
      producerHeatLoss,
      zebraAvailableKcal,
      zebraRequiredKcal,
      zebraFedKcal,
      zebraHeatLoss,
      zebraRatio,
      zebraStatus,
      lionAvailableKcal,
      lionRequiredKcal,
      lionRatio,
      lionStatus,
      producerStatus,
      quotaMet,
      overBudget,
      sustained,
      cascadingCollapse,
      collapseReason,
      stars,
      scoreEarned
    };
  }
  function formatKcal(val) {
    if (val >= 1e6) {
      return `${(val / 1e6).toFixed(2)}M kcal`;
    }
    if (val >= 1e4) {
      const k = val / 1e3;
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k kcal`;
    }
    return `${val.toLocaleString("en-US")} kcal`;
  }
  function formatKcalShort(val) {
    if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
    if (val >= 1e3) {
      const k = val / 1e3;
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return `${val}`;
  }

  // src/scenes/DioramaScene.ts
  var DioramaScene = class extends import_phaser.default.Scene {
    bgImage;
    gfxBack;
    gfxTiers;
    gfxVfx;
    grassSprites = [];
    feedSprites = [];
    zebraSprites = [];
    lionSprites = [];
    tierLabels = null;
    tier1Rect = { cx: 400, topY: 420, bottomY: 560, topW: 480, bottomW: 580 };
    tier2Rect = { cx: 400, topY: 260, bottomY: 390, topW: 320, bottomW: 420 };
    tier3Rect = { cx: 400, topY: 115, bottomY: 230, topW: 165, bottomW: 255 };
    heatWisps = [];
    energyOrbs = [];
    dustMotes = [];
    currentSeason = null;
    currentAlloc = { acres: 120, zebras: 12, lions: 2, feedBales: 0 };
    currentReport = null;
    dockVisible = false;
    elapsed = 0;
    simActive = false;
    simElapsed = 0;
    simDuration = 2.4;
    simSoundFlags = { drought: false, transfer1: false, transfer2: false };
    callbacks = {};
    resizeHandler;
    constructor() {
      super({ key: "DioramaScene" });
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("savanna_bg", "assets/backgrounds/savanna_bg.png");
      this.load.image("lion", "assets/sprites/lion.png");
      this.load.image("zebra", "assets/sprites/zebra.png");
      this.load.image("grass_tuft", "assets/sprites/grass_tuft.png");
      this.load.image("hay_bale", "assets/sprites/hay_bale.png");
    }
    create() {
      this.elapsed = 0;
      this.simActive = false;
      this.simElapsed = 0;
      this.grassSprites = [];
      this.feedSprites = [];
      this.zebraSprites = [];
      this.lionSprites = [];
      this.heatWisps = [];
      this.energyOrbs = [];
      this.dustMotes = [];
      this.bgImage = this.add.image(0, 0, "savanna_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gfxBack = this.add.graphics().setDepth(2);
      this.gfxTiers = this.add.graphics().setDepth(5);
      this.gfxVfx = this.add.graphics().setDepth(20);
      for (let i = 0; i < 12; i++) {
        const s = this.add.image(0, 0, "grass_tuft").setOrigin(0.5, 0.92).setDepth(10).setVisible(false);
        this.grassSprites.push(s);
      }
      for (let i = 0; i < 5; i++) {
        const s = this.add.image(0, 0, "hay_bale").setOrigin(0.5, 0.92).setDepth(12).setVisible(false);
        this.feedSprites.push(s);
      }
      for (let i = 0; i < 8; i++) {
        const s = this.add.image(0, 0, "zebra").setOrigin(0.5, 0.92).setDepth(11).setVisible(false);
        this.zebraSprites.push(s);
      }
      for (let i = 0; i < 6; i++) {
        const s = this.add.image(0, 0, "lion").setOrigin(0.5, 0.92).setDepth(11).setVisible(false);
        this.lionSprites.push(s);
      }
      const titleStyle = {
        fontFamily: "Spectral, serif",
        fontSize: "15px",
        color: "#fff4d4",
        stroke: "#2b1608",
        strokeThickness: 4
      };
      const kcalStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#ffffff",
        stroke: "#1e0e04",
        strokeThickness: 3
      };
      const heatStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#ffd0a6",
        backgroundColor: "rgba(110, 32, 12, 0.72)",
        padding: { x: 5, y: 2 }
      };
      const arrowStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#2b1506",
        backgroundColor: "#ffd970",
        padding: { x: 6, y: 2 }
      };
      this.tierLabels = {
        t1Title: this.add.text(0, 0, "PRODUCERS \xB7 SUNLIT GRASS", titleStyle).setOrigin(0.5, 0.5).setDepth(16),
        t1Kcal: this.add.text(0, 0, "120k kcal", kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
        t2Title: this.add.text(0, 0, "PRIMARY CONSUMERS \xB7 ZEBRAS", titleStyle).setOrigin(0.5, 0.5).setDepth(16),
        t2Kcal: this.add.text(0, 0, "12k / 12k kcal", kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
        t3Title: this.add.text(0, 0, "APEX PREDATORS \xB7 LIONS", titleStyle).setOrigin(0.5, 0.5).setDepth(16),
        t3Kcal: this.add.text(0, 0, "1.2k / 2k kcal", kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
        heat1L: this.add.text(0, 0, "-90% HEAT", heatStyle).setOrigin(1, 0.5).setDepth(22),
        heat1R: this.add.text(0, 0, "-90% HEAT", heatStyle).setOrigin(0, 0.5).setDepth(22),
        heat2L: this.add.text(0, 0, "-90% HEAT", heatStyle).setOrigin(1, 0.5).setDepth(22),
        heat2R: this.add.text(0, 0, "-90% HEAT", heatStyle).setOrigin(0, 0.5).setDepth(22),
        arrow1: this.add.text(0, 0, "\u25B2 10% ENERGY", arrowStyle).setOrigin(0.5, 0.5).setDepth(22),
        arrow2: this.add.text(0, 0, "\u25B2 10% ENERGY", arrowStyle).setOrigin(0.5, 0.5).setDepth(22),
        sunTag: this.add.text(0, 0, "\u2600 SOLAR INPUT", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#ffe89e",
          stroke: "#3a1d06",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(16)
      };
      for (let i = 0; i < 14; i++) {
        this.energyOrbs.push({
          t: i % 7 / 7,
          speed: 0.42 + i % 3 * 0.08,
          tier: i < 7 ? 1 : 2,
          offsetX: (i % 5 - 2) * 14,
          size: 3.2 + i % 2 * 1.4
        });
      }
      for (let i = 0; i < 24; i++) {
        this.dustMotes.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height,
          vx: 14 + Math.random() * 22,
          vy: -4 + Math.random() * 8,
          alpha: 0.18 + Math.random() * 0.35,
          size: 1.5 + Math.random() * 2.5
        });
      }
      this.layoutDiorama(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutDiorama(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    setDockVisible(visible) {
      this.dockVisible = visible;
      if (this.scene?.isActive() && this.bgImage) {
        this.layoutDiorama(this.scale.width, this.scale.height);
      }
    }
    syncState(season, alloc, report) {
      this.currentSeason = season;
      this.currentAlloc = { ...alloc };
      this.currentReport = report;
      if (this.scene?.isActive() && this.tierLabels) {
        this.updateEntitiesAndLabels();
      }
    }
    startSeasonSimulation() {
      this.simActive = true;
      this.simElapsed = 0;
      this.simSoundFlags = { drought: false, transfer1: false, transfer2: false };
    }
    isSimulating() {
      return this.simActive;
    }
    stepDeterministic(dtSeconds) {
      this.advanceScene(dtSeconds);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.advanceScene(dt);
    }
    advanceScene(dt) {
      if (!this.bgImage || !this.gfxTiers) return;
      this.elapsed += dt;
      if (this.simActive) {
        this.simElapsed += dt;
        if (!this.simSoundFlags.drought && this.simElapsed >= 0.08) {
          this.simSoundFlags.drought = true;
          if (this.currentSeason && this.currentSeason.droughtPenalty > 0) {
            this.callbacks.onSimPhaseSound?.("drought");
          }
        }
        if (!this.simSoundFlags.transfer1 && this.simElapsed >= 0.8) {
          this.simSoundFlags.transfer1 = true;
          this.callbacks.onSimPhaseSound?.("transfer1");
        }
        if (!this.simSoundFlags.transfer2 && this.simElapsed >= 1.6) {
          this.simSoundFlags.transfer2 = true;
          this.callbacks.onSimPhaseSound?.("transfer2");
        }
        if (this.simElapsed >= this.simDuration) {
          this.simActive = false;
          this.callbacks.onSimComplete?.();
        }
      }
      this.updateHeatWisps(dt);
      this.updateEnergyOrbs(dt);
      this.updateDustMotes(dt);
      this.animateSprites();
      this.renderDiorama();
    }
    layoutDiorama(w, h) {
      if (!this.bgImage) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isShortLandscape = h <= 460;
      const isCompact = w <= 900 || h <= 500;
      const dockReserve = this.dockVisible ? Math.min(isShortLandscape ? 356 : isCompact ? 292 : 338, w * 0.45) : 0;
      const availW = Math.max(280, w - dockReserve - 20);
      const cx = 12 + availW * 0.5;
      const topSafe = isShortLandscape ? 42 : isCompact ? 50 : 68;
      const bottomSafe = isShortLandscape ? 12 : isCompact ? 38 : 54;
      const availH = Math.max(220, h - topSafe - bottomSafe);
      const maxBaseW = Math.min(availW * 0.8, availH * 1.18, 640);
      const gap = Math.max(18, availH * 0.068);
      const tierH = (availH - gap * 2 - 18) / 3;
      const t3Top = topSafe + 18;
      const t3Bot = t3Top + tierH;
      const t2Top = t3Bot + gap;
      const t2Bot = t2Top + tierH;
      const t1Top = t2Bot + gap;
      const t1Bot = t1Top + tierH;
      this.tier3Rect = { cx, topY: t3Top, bottomY: t3Bot, topW: maxBaseW * 0.36, bottomW: maxBaseW * 0.48 };
      this.tier2Rect = { cx, topY: t2Top, bottomY: t2Bot, topW: maxBaseW * 0.55, bottomW: maxBaseW * 0.71 };
      this.tier1Rect = { cx, topY: t1Top, bottomY: t1Bot, topW: maxBaseW * 0.79, bottomW: maxBaseW * 0.98 };
      if (this.tierLabels) {
        const compactFont = isCompact ? "12px" : "15px";
        const compactKcal = isCompact ? "10.5px" : "12px";
        const compactTag = isCompact ? "9.5px" : "11px";
        this.tierLabels.t1Title.setFontSize(compactFont);
        this.tierLabels.t2Title.setFontSize(compactFont);
        this.tierLabels.t3Title.setFontSize(compactFont);
        this.tierLabels.t1Kcal.setFontSize(compactKcal);
        this.tierLabels.t2Kcal.setFontSize(compactKcal);
        this.tierLabels.t3Kcal.setFontSize(compactKcal);
        this.tierLabels.heat1L.setFontSize(compactTag);
        this.tierLabels.heat1R.setFontSize(compactTag);
        this.tierLabels.heat2L.setFontSize(compactTag);
        this.tierLabels.heat2R.setFontSize(compactTag);
        this.tierLabels.arrow1.setFontSize(compactTag);
        this.tierLabels.arrow2.setFontSize(compactTag);
        this.tierLabels.sunTag.setPosition(cx, topSafe - 2);
        this.tierLabels.t3Title.setPosition(cx, t3Top + 12);
        this.tierLabels.t2Title.setPosition(cx, t2Top + 12);
        this.tierLabels.t1Title.setPosition(cx, t1Top + 12);
        this.tierLabels.t3Kcal.setPosition(cx, t3Bot - 13);
        this.tierLabels.t2Kcal.setPosition(cx, t2Bot - 13);
        this.tierLabels.t1Kcal.setPosition(cx, t1Bot - 13);
        this.tierLabels.arrow2.setPosition(cx, (t2Top + t3Bot) * 0.5);
        this.tierLabels.arrow1.setPosition(cx, (t1Top + t2Bot) * 0.5);
        const showSideTags = availW > 390;
        this.tierLabels.heat1L.setVisible(showSideTags).setPosition(cx - this.tier1Rect.topW * 0.52, t1Top + 16);
        this.tierLabels.heat1R.setVisible(showSideTags).setPosition(cx + this.tier1Rect.topW * 0.52, t1Top + 16);
        this.tierLabels.heat2L.setVisible(showSideTags).setPosition(cx - this.tier2Rect.topW * 0.53, t2Top + 16);
        this.tierLabels.heat2R.setVisible(showSideTags).setPosition(cx + this.tier2Rect.topW * 0.53, t2Top + 16);
      }
      this.updateEntitiesAndLabels();
    }
    updateEntitiesAndLabels() {
      if (!this.tierLabels || !this.currentReport || !this.currentSeason) return;
      const alloc = this.currentAlloc;
      const report = this.currentReport;
      const isDrought = this.currentSeason.droughtPenalty > 0;
      const visibleGrass = Math.min(this.grassSprites.length, Math.max(1, Math.ceil(alloc.acres / 45)));
      const t1H = this.tier1Rect.bottomY - this.tier1Rect.topY;
      const grassScale = import_phaser.default.Math.Clamp(t1H * 0.62 / 256, 0.16, 0.36);
      const grassSpan = this.tier1Rect.topW * 0.76;
      const grassBaseY = this.tier1Rect.bottomY - 24;
      for (let i = 0; i < this.grassSprites.length; i++) {
        const spr = this.grassSprites[i];
        if (i < visibleGrass) {
          const frac = visibleGrass === 1 ? 0.5 : i / (visibleGrass - 1);
          const x = this.tier1Rect.cx - grassSpan * 0.5 + frac * grassSpan;
          spr.setVisible(true).setPosition(x, grassBaseY + (i % 2 === 0 ? 0 : -4)).setScale(grassScale);
          if (isDrought) {
            spr.setTint(15251819).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          } else {
            spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        } else {
          spr.setVisible(false);
        }
      }
      const visibleFeed = Math.min(this.feedSprites.length, alloc.feedBales);
      const feedScale = import_phaser.default.Math.Clamp(t1H * 0.44 / 256, 0.14, 0.26);
      for (let i = 0; i < this.feedSprites.length; i++) {
        const spr = this.feedSprites[i];
        if (i < visibleFeed) {
          const x = this.tier1Rect.cx + this.tier1Rect.topW * 0.36 - i * (feedScale * 130);
          spr.setVisible(true).setPosition(x, grassBaseY + 2).setScale(feedScale);
        } else {
          spr.setVisible(false);
        }
      }
      const visibleZebras = alloc.zebras <= 0 ? 0 : Math.min(this.zebraSprites.length, Math.max(1, Math.ceil(alloc.zebras / 6)));
      const t2H = this.tier2Rect.bottomY - this.tier2Rect.topY;
      const zebraScale = import_phaser.default.Math.Clamp(t2H * 0.62 / 256, 0.17, 0.35);
      const zebraSpan = this.tier2Rect.topW * 0.72;
      const zebraBaseY = this.tier2Rect.bottomY - 24;
      for (let i = 0; i < this.zebraSprites.length; i++) {
        const spr = this.zebraSprites[i];
        if (i < visibleZebras) {
          const frac = visibleZebras === 1 ? 0.5 : i / (visibleZebras - 1);
          const x = this.tier2Rect.cx - zebraSpan * 0.5 + frac * zebraSpan;
          spr.setVisible(true).setPosition(x, zebraBaseY + (i % 2 === 0 ? 0 : -3)).setScale(zebraScale);
          spr.setFlipX(i % 2 === 1);
          if (report.zebraStatus === "starve") {
            spr.setTint(16752256).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          } else {
            spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        } else {
          spr.setVisible(false);
        }
      }
      const visibleLions = Math.min(this.lionSprites.length, alloc.lions);
      const t3H = this.tier3Rect.bottomY - this.tier3Rect.topY;
      const lionScale = import_phaser.default.Math.Clamp(t3H * 0.64 / 256, 0.17, 0.34);
      const lionSpan = this.tier3Rect.topW * 0.74;
      const lionBaseY = this.tier3Rect.bottomY - 24;
      for (let i = 0; i < this.lionSprites.length; i++) {
        const spr = this.lionSprites[i];
        if (i < visibleLions) {
          const frac = visibleLions === 1 ? 0.5 : i / (visibleLions - 1);
          const x = this.tier3Rect.cx - lionSpan * 0.5 + frac * lionSpan;
          spr.setVisible(true).setPosition(x, lionBaseY).setScale(lionScale);
          spr.setFlipX(i >= Math.ceil(visibleLions / 2) && visibleLions > 1);
          if (report.lionStatus === "starve") {
            spr.setTint(16747136).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          } else {
            spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        } else {
          spr.setVisible(false);
        }
      }
      this.tierLabels.t1Kcal.setText(
        `${formatKcalShort(report.producerTotalKcal)} kcal${report.feedBonusKcal > 0 ? ` (+${formatKcalShort(report.feedBonusKcal)} feed)` : ""}`
      );
      this.tierLabels.t2Kcal.setText(
        `${formatKcalShort(report.zebraAvailableKcal)} / ${formatKcalShort(report.zebraRequiredKcal)} kcal`
      );
      this.tierLabels.t3Kcal.setText(
        `${formatKcalShort(report.lionAvailableKcal)} / ${formatKcalShort(report.lionRequiredKcal)} kcal`
      );
      this.tierLabels.sunTag.setText(
        isDrought ? `\u{1F525} DROUGHT \xB7 ${report.yieldPerAcre} kcal/acre` : `\u2600 FULL SUN \xB7 ${report.yieldPerAcre} kcal/acre`
      );
    }
    animateSprites() {
      const t = this.elapsed;
      for (let i = 0; i < this.grassSprites.length; i++) {
        const s = this.grassSprites[i];
        if (s.visible) {
          s.setRotation(Math.sin(t * 2.1 + i * 0.85) * 0.045);
        }
      }
      for (let i = 0; i < this.zebraSprites.length; i++) {
        const s = this.zebraSprites[i];
        if (s.visible) {
          const baseY = this.tier2Rect.bottomY - 24 + (i % 2 === 0 ? 0 : -3);
          const shakeX = this.simActive && this.simElapsed > 0.85 && this.simElapsed < 1.55 && this.currentReport?.zebraStatus === "starve" ? Math.sin(t * 45) * 4 : 0;
          s.setY(baseY + Math.sin(t * 2.6 + i * 1.2) * 1.8);
          if (shakeX !== 0) s.setRotation(shakeX * 0.015);
          else s.setRotation(0);
        }
      }
      for (let i = 0; i < this.lionSprites.length; i++) {
        const s = this.lionSprites[i];
        if (s.visible) {
          const baseY = this.tier3Rect.bottomY - 24;
          const hop = this.simActive && this.simElapsed > 1.7 && this.currentReport?.sustained ? Math.abs(Math.sin(t * 9 + i)) * -6 : Math.sin(t * 2 + i * 1.4) * 1.5;
          s.setY(baseY + hop);
        }
      }
    }
    updateHeatWisps(dt) {
      const spawnChance = this.simActive ? 0.55 : 0.25;
      if (this.heatWisps.length < 36 && Math.random() < spawnChance) {
        const tier = Math.random() < 0.58 ? 1 : 2;
        const side = Math.random() < 0.5 ? -1 : 1;
        const rect = tier === 1 ? this.tier1Rect : this.tier2Rect;
        const edgeX = rect.cx + side * (rect.topW * 0.5 + 4);
        const startY = rect.topY + 12 + Math.random() * ((rect.bottomY - rect.topY) * 0.5);
        this.heatWisps.push({
          x: edgeX,
          y: startY,
          vx: side * (16 + Math.random() * 18),
          vy: -(24 + Math.random() * 26),
          life: 0,
          maxLife: 1.2 + Math.random() * 0.9,
          size: 7 + Math.random() * 8,
          tier,
          side
        });
      }
      for (let i = this.heatWisps.length - 1; i >= 0; i--) {
        const w = this.heatWisps[i];
        w.life += dt;
        w.x += w.vx * dt + Math.sin(this.elapsed * 5 + i) * 10 * dt;
        w.y += w.vy * dt;
        if (w.life >= w.maxLife) {
          this.heatWisps.splice(i, 1);
        }
      }
    }
    updateEnergyOrbs(dt) {
      const mult = this.simActive ? 2.4 : 1;
      for (const orb of this.energyOrbs) {
        orb.t += orb.speed * mult * dt;
        if (orb.t > 1) orb.t -= 1;
      }
    }
    updateDustMotes(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      const speedMult = this.currentSeason && this.currentSeason.droughtPenalty > 0 ? 2.2 : 1;
      for (const m of this.dustMotes) {
        m.x += m.vx * speedMult * dt;
        m.y += m.vy * dt;
        if (m.x > w + 10) m.x = -10;
        if (m.y < -10) m.y = h + 10;
        if (m.y > h + 10) m.y = -10;
      }
    }
    renderDiorama() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.gfxBack.clear();
      this.gfxTiers.clear();
      this.gfxVfx.clear();
      const isDrought = (this.currentSeason?.droughtPenalty ?? 0) > 0;
      const sunX = this.tier3Rect.cx;
      const sunY = Math.max(40, this.tier3Rect.topY - 26);
      const pulse = 1 + Math.sin(this.elapsed * 2.2) * 0.06;
      this.gfxBack.fillStyle(isDrought ? 16740419 : 16769154, isDrought ? 0.24 : 0.22);
      this.gfxBack.fillCircle(sunX, sunY, 82 * pulse);
      this.gfxBack.fillStyle(isDrought ? 16755520 : 16774084, 0.28);
      this.gfxBack.fillCircle(sunX, sunY, 44 * pulse);
      if (isDrought) {
        this.gfxBack.fillStyle(14183208, 0.14);
        this.gfxBack.fillRect(0, 0, w, h);
      }
      for (const m of this.dustMotes) {
        this.gfxBack.fillStyle(isDrought ? 16764032 : 16774064, m.alpha);
        this.gfxBack.fillCircle(m.x, m.y, m.size);
      }
      const report = this.currentReport;
      const simBoost1 = this.simActive && this.simElapsed < 0.9 ? 1 : 0;
      const simBoost2 = this.simActive && this.simElapsed >= 0.75 && this.simElapsed < 1.7 ? 1 : 0;
      const simBoost3 = this.simActive && this.simElapsed >= 1.55 ? 1 : 0;
      const pFill = report ? import_phaser.default.Math.Clamp(report.producerTotalKcal / Math.max(1, (this.currentSeason?.targetLions ?? 2) * 1e5), 0, 1) : 0.6;
      const zFill = report ? import_phaser.default.Math.Clamp(report.zebraRatio, 0, 1) : 1;
      const lFill = report ? import_phaser.default.Math.Clamp(report.lionRatio, 0, 1) : 0.6;
      this.drawPyramidTier(this.tier1Rect, 3886370, 2759438, report?.producerStatus ?? "ok", pFill, simBoost1);
      this.drawPyramidTier(this.tier2Rect, 7030046, 3546894, report?.zebraStatus ?? "ok", zFill, simBoost2);
      this.drawPyramidTier(this.tier3Rect, 8142365, 3873292, report?.lionStatus ?? "ok", lFill, simBoost3);
      this.drawTransferConduit(this.tier1Rect, this.tier2Rect, simBoost2 > 0);
      this.drawTransferConduit(this.tier2Rect, this.tier3Rect, simBoost3 > 0);
      for (const orb of this.energyOrbs) {
        const from = orb.tier === 1 ? this.tier1Rect : this.tier2Rect;
        const to = orb.tier === 1 ? this.tier2Rect : this.tier3Rect;
        const y = import_phaser.default.Math.Linear(from.topY + 4, to.bottomY - 4, orb.t);
        const x = from.cx + orb.offsetX * (1 - orb.t * 0.45);
        const alpha = Math.sin(orb.t * Math.PI) * (this.simActive ? 0.95 : 0.72);
        this.gfxVfx.fillStyle(16769126, alpha);
        this.gfxVfx.fillCircle(x, y, orb.size * (this.simActive ? 1.35 : 1));
      }
      for (const hw of this.heatWisps) {
        const progress = hw.life / hw.maxLife;
        const alpha = Math.sin(progress * Math.PI) * (this.simActive ? 0.55 : 0.38);
        const radius = hw.size * (0.7 + progress * 0.9);
        this.gfxVfx.fillStyle(16743225, alpha);
        this.gfxVfx.fillCircle(hw.x, hw.y, radius);
        this.gfxVfx.fillStyle(16765312, alpha * 0.7);
        this.gfxVfx.fillCircle(hw.x, hw.y - radius * 0.25, radius * 0.55);
      }
    }
    drawPyramidTier(rect, fillColor, baseColor, status, barFill, highlight) {
      const tlX = rect.cx - rect.topW * 0.5;
      const trX = rect.cx + rect.topW * 0.5;
      const blX = rect.cx - rect.bottomW * 0.5;
      const brX = rect.cx + rect.bottomW * 0.5;
      this.gfxTiers.fillStyle(1707012, 0.42);
      this.gfxTiers.beginPath();
      this.gfxTiers.moveTo(tlX + 6, rect.topY + 8);
      this.gfxTiers.lineTo(trX + 6, rect.topY + 8);
      this.gfxTiers.lineTo(brX + 6, rect.bottomY + 8);
      this.gfxTiers.lineTo(blX + 6, rect.bottomY + 8);
      this.gfxTiers.closePath();
      this.gfxTiers.fillPath();
      this.gfxTiers.fillStyle(baseColor, 0.86);
      this.gfxTiers.beginPath();
      this.gfxTiers.moveTo(tlX, rect.topY);
      this.gfxTiers.lineTo(trX, rect.topY);
      this.gfxTiers.lineTo(brX, rect.bottomY);
      this.gfxTiers.lineTo(blX, rect.bottomY);
      this.gfxTiers.closePath();
      this.gfxTiers.fillPath();
      const inset = 6;
      this.gfxTiers.fillStyle(fillColor, 0.62);
      this.gfxTiers.beginPath();
      this.gfxTiers.moveTo(tlX + inset, rect.topY + 4);
      this.gfxTiers.lineTo(trX - inset, rect.topY + 4);
      this.gfxTiers.lineTo(brX - inset * 1.4, rect.bottomY - 24);
      this.gfxTiers.lineTo(blX + inset * 1.4, rect.bottomY - 24);
      this.gfxTiers.closePath();
      this.gfxTiers.fillPath();
      const borderColor = highlight > 0 ? 16773494 : status === "starve" ? 15684432 : status === "warn" ? 16754470 : 15249477;
      this.gfxTiers.lineStyle(highlight > 0 ? 3.5 : 2.2, borderColor, 0.95);
      this.gfxTiers.beginPath();
      this.gfxTiers.moveTo(tlX, rect.topY);
      this.gfxTiers.lineTo(trX, rect.topY);
      this.gfxTiers.lineTo(brX, rect.bottomY);
      this.gfxTiers.lineTo(blX, rect.bottomY);
      this.gfxTiers.closePath();
      this.gfxTiers.strokePath();
      const barW = rect.bottomW * 0.84;
      const barH = 16;
      const barX = rect.cx - barW * 0.5;
      const barY = rect.bottomY - 21;
      this.gfxTiers.fillStyle(1444355, 0.88);
      this.gfxTiers.fillRoundedRect(barX, barY, barW, barH, 6);
      const glowColor = status === "starve" ? 15022389 : status === "warn" ? 16485376 : 6732650;
      const fillW = Math.max(8, (barW - 4) * import_phaser.default.Math.Clamp(barFill, 0, 1));
      this.gfxTiers.fillStyle(glowColor, 0.92);
      this.gfxTiers.fillRoundedRect(barX + 2, barY + 2, fillW, barH - 4, 4);
      this.gfxTiers.fillStyle(16777215, 0.22);
      this.gfxTiers.fillRoundedRect(barX + 2, barY + 2, fillW, (barH - 4) * 0.45, 3);
    }
    drawTransferConduit(from, to, bright) {
      const cx = from.cx;
      const y1 = from.topY + 2;
      const y2 = to.bottomY - 2;
      this.gfxVfx.lineStyle(bright ? 5 : 3, bright ? 16774557 : 16766287, bright ? 0.9 : 0.55);
      this.gfxVfx.lineBetween(cx, y1, cx, y2);
    }
  };

  // src/ui.ts
  var UIController = class {
    topHud = document.getElementById("top-hud");
    playWorkspace = document.getElementById("play-workspace");
    bottomStrip = document.getElementById("bottom-strip");
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    guideOverlay = document.getElementById("guide-overlay");
    hudSeason = document.getElementById("hud-season");
    hudWeather = document.getElementById("hud-weather");
    hudScore = document.getElementById("hud-score");
    btnMute = document.getElementById("btn-mute");
    btnGuide = document.getElementById("btn-guide");
    btnCloseGuide = document.getElementById("btn-close-guide");
    budgetLabel = document.getElementById("budget-label");
    cardLions = document.getElementById("card-lions");
    cardZebras = document.getElementById("card-zebras");
    cardGrass = document.getElementById("card-grass");
    cardFeed = document.getElementById("card-feed");
    valLions = document.getElementById("val-lions");
    needLions = document.getElementById("need-lions");
    availLions = document.getElementById("avail-lions");
    valZebras = document.getElementById("val-zebras");
    needZebras = document.getElementById("need-zebras");
    availZebras = document.getElementById("avail-zebras");
    valGrass = document.getElementById("val-grass");
    yieldGrass = document.getElementById("yield-grass");
    totalGrass = document.getElementById("total-grass");
    valFeed = document.getElementById("val-feed");
    bonusFeed = document.getElementById("bonus-feed");
    mathStrip = document.getElementById("math-strip");
    objectiveText = document.getElementById("objective-text");
    btnRun = document.getElementById("btn-run");
    btnStart = document.getElementById("btn-start");
    resTitle = document.getElementById("res-title");
    resStars = document.getElementById("res-stars");
    resBody = document.getElementById("res-body");
    resGrass = document.getElementById("res-grass");
    resZebras = document.getElementById("res-zebras");
    resLions = document.getElementById("res-lions");
    btnRetry = document.getElementById("btn-retry");
    btnNext = document.getElementById("btn-next");
    constructor(handlers) {
      this.btnStart.addEventListener("click", () => handlers.onStart());
      this.btnRun.addEventListener("click", () => handlers.onRunSeason());
      this.btnRetry.addEventListener("click", () => handlers.onRetry());
      this.btnNext.addEventListener("click", () => handlers.onNextSeason());
      this.btnMute.addEventListener("click", () => handlers.onToggleMute());
      this.btnGuide.addEventListener("click", () => {
        this.guideOverlay.classList.remove("hidden");
      });
      this.btnCloseGuide.addEventListener("click", () => {
        this.guideOverlay.classList.add("hidden");
      });
      this.guideOverlay.addEventListener("click", (e) => {
        if (e.target === this.guideOverlay) {
          this.guideOverlay.classList.add("hidden");
        }
      });
      const stepButtons = document.querySelectorAll(".step-btn");
      stepButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const tierRaw = btn.dataset.tier;
          const delta = Number(btn.dataset.delta || "0");
          if (tierRaw === "grass") handlers.onAdjust("acres", delta);
          else if (tierRaw === "zebras") handlers.onAdjust("zebras", delta);
          else if (tierRaw === "lions") handlers.onAdjust("lions", delta);
          else if (tierRaw === "feed") handlers.onAdjust("feedBales", delta);
        });
      });
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
    }
    toggleGuide() {
      this.guideOverlay.classList.toggle("hidden");
    }
    render(screen, season, alloc, report, score, isLastSeason) {
      const isTitle = screen === "title";
      const isSim = screen === "simulating";
      const isResult = screen === "result" || screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.playWorkspace.classList.toggle("hidden", isTitle);
      this.bottomStrip.classList.toggle("hidden", isTitle);
      this.resultOverlay.classList.toggle("hidden", !isResult);
      this.hudSeason.textContent = season.name;
      this.hudWeather.textContent = season.droughtLabel;
      this.hudWeather.classList.toggle("drought", season.droughtPenalty > 0);
      this.hudScore.textContent = score.toLocaleString("en-US");
      this.budgetLabel.textContent = `${alloc.acres} / ${season.maxAcres} ac`;
      this.budgetLabel.classList.toggle("over", alloc.acres > season.maxAcres);
      this.valLions.textContent = `${alloc.lions} / ${season.targetLions} goal`;
      this.needLions.textContent = formatKcalShort(report.lionRequiredKcal);
      this.availLions.textContent = formatKcal(report.lionAvailableKcal);
      this.setCardStatus(this.cardLions, report.lionStatus);
      this.valZebras.textContent = `${alloc.zebras}`;
      this.needZebras.textContent = formatKcalShort(report.zebraRequiredKcal);
      this.availZebras.textContent = formatKcal(report.zebraAvailableKcal);
      this.setCardStatus(this.cardZebras, report.zebraStatus);
      this.valGrass.textContent = `${alloc.acres} ac`;
      this.yieldGrass.textContent = `${report.yieldPerAcre}/ac`;
      this.totalGrass.textContent = formatKcal(report.producerTotalKcal);
      this.setCardStatus(this.cardGrass, report.producerStatus);
      this.valFeed.textContent = `${alloc.feedBales} / ${season.maxFeedBales}`;
      this.bonusFeed.textContent = `+${formatKcal(report.feedBonusKcal)}`;
      this.cardFeed.classList.toggle("status-ok", alloc.feedBales > 0);
      this.mathStrip.textContent = `${formatKcalShort(report.producerTotalKcal)} \xD7 10% \u2192 ${formatKcalShort(report.zebraAvailableKcal)} \xD7 10% \u2192 ${formatKcalShort(report.lionAvailableKcal)} kcal`;
      this.objectiveText.innerHTML = `<strong>${season.subtitle}:</strong> ${season.tip}`;
      this.btnRun.disabled = isSim;
      this.btnRun.textContent = isSim ? "\u23F3 SIMULATING..." : "\u25B6 RUN SEASON";
      if (isResult) {
        this.resGrass.textContent = formatKcal(report.producerTotalKcal);
        this.resZebras.textContent = formatKcal(report.zebraAvailableKcal);
        this.resLions.textContent = formatKcal(report.lionAvailableKcal);
        if (report.sustained) {
          this.resTitle.textContent = isLastSeason ? "Sanctuary Mastered!" : `${season.name} Sustained!`;
          this.resStars.textContent = "\u2605".repeat(report.stars) + "\u2606".repeat(3 - report.stars);
          this.resStars.style.color = "#ffd54f";
          this.resBody.textContent = isLastSeason ? `Outstanding Reserve Director! You sustained all ${alloc.lions} apex lions through drought and 90% heat loss (+${report.scoreEarned} pts).` : `Pride thrived! ${formatKcal(report.producerTotalKcal)} of grass transferred 10% to ${alloc.zebras} zebras and 1% to ${alloc.lions} lions (+${report.scoreEarned} pts).`;
          this.btnNext.classList.remove("hidden");
          this.btnNext.textContent = isLastSeason ? "Play Again \u21BB" : "Next Season \u2192";
          this.btnRetry.textContent = "Replay Season";
        } else {
          this.resTitle.textContent = "Cascading Collapse!";
          this.resStars.textContent = "\u26A0 TROPHIC DEFICIT";
          this.resStars.style.color = "#ff8a80";
          this.resBody.textContent = report.collapseReason;
          this.btnNext.classList.add("hidden");
          this.btnRetry.textContent = "Adjust Allocation";
        }
      }
    }
    setCardStatus(el, status) {
      el.classList.remove("status-ok", "status-warn", "status-starve");
      el.classList.add(`status-${status}`);
    }
  };

  // src/main.ts
  var SavannaGameController = class {
    screen = "title";
    seasonIndex = 0;
    score = 0;
    lives = 3;
    saveData = { bestScore: 0, highestSeason: 0, muted: false };
    allocation = {
      acres: SEASONS[0].startAcres,
      zebras: SEASONS[0].startZebras,
      lions: SEASONS[0].startLions,
      feedBales: 0
    };
    phaserGame;
    scene;
    ui;
    audio = new AudioManager();
    async boot() {
      try {
        await document.fonts.ready;
      } catch {
      }
      this.audio.init(false);
      this.scene = new DioramaScene();
      this.scene.setCallbacks({
        onSimPhaseSound: (phase) => {
          if (phase === "drought") this.audio.playSfx("drought_warn");
          else this.audio.playSfx("transfer_chime");
        },
        onSimComplete: () => this.finishSeasonSimulation()
      });
      this.ui = new UIController({
        onStart: () => this.startGame(),
        onAdjust: (tier, delta) => this.adjustTier(tier, delta),
        onRunSeason: () => this.runSeason(),
        onRetry: () => this.retrySeason(),
        onNextSeason: () => this.advanceSeason(),
        onToggleMute: () => this.toggleMute()
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#2b180a",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.events.once("ready", () => {
        const canvas = this.phaserGame.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
        this.syncAll();
      });
      void loadSaveData().then((saved) => {
        this.saveData = saved;
        if (saved.muted && !this.audio.isMuted()) {
          this.audio.toggleMute();
          this.ui.setMuted(true);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.toggleMute();
        } else if (e.key === "g" || e.key === "G") {
          if (this.screen === "playing") this.ui.toggleGuide();
        } else if (e.key === "Enter" || e.key === " ") {
          if (this.screen === "title") {
            e.preventDefault();
            this.startGame();
          } else if (this.screen === "playing") {
            e.preventDefault();
            this.runSeason();
          }
        }
      });
      this.exposeHandle();
      this.syncAll();
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.screen = "playing";
      this.seasonIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.loadSeasonDefaults(0);
      this.scene.setDockVisible(true);
      this.syncAll();
    }
    loadSeasonDefaults(index) {
      const season = SEASONS[index];
      this.allocation = {
        acres: season.startAcres,
        zebras: season.startZebras,
        lions: season.startLions,
        feedBales: 0
      };
    }
    adjustTier(tier, delta) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const season = SEASONS[this.seasonIndex];
      if (tier === "acres") {
        this.allocation.acres = import_phaser2.default.Math.Clamp(this.allocation.acres + delta, 0, season.maxAcres);
        this.audio.playSfx("click");
      } else if (tier === "zebras") {
        this.allocation.zebras = import_phaser2.default.Math.Clamp(this.allocation.zebras + delta, 0, 120);
        this.audio.playSfx("click");
      } else if (tier === "lions") {
        this.allocation.lions = import_phaser2.default.Math.Clamp(this.allocation.lions + delta, 1, 12);
        this.audio.playSfx("click");
      } else if (tier === "feedBales") {
        const next = import_phaser2.default.Math.Clamp(this.allocation.feedBales + delta, 0, season.maxFeedBales);
        if (next !== this.allocation.feedBales) {
          this.allocation.feedBales = next;
          this.audio.playSfx(delta > 0 ? "feed_drop" : "click");
        }
      }
      this.syncAll();
    }
    setAllocation(partial) {
      const season = SEASONS[this.seasonIndex];
      if (typeof partial.acres === "number") {
        this.allocation.acres = import_phaser2.default.Math.Clamp(partial.acres, 0, season.maxAcres);
      }
      if (typeof partial.zebras === "number") {
        this.allocation.zebras = import_phaser2.default.Math.Clamp(partial.zebras, 0, 120);
      }
      if (typeof partial.lions === "number") {
        this.allocation.lions = import_phaser2.default.Math.Clamp(partial.lions, 1, 12);
      }
      if (typeof partial.feedBales === "number") {
        this.allocation.feedBales = import_phaser2.default.Math.Clamp(partial.feedBales, 0, season.maxFeedBales);
      }
      this.syncAll();
    }
    runSeason() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.screen = "simulating";
      this.scene.startSeasonSimulation();
      this.syncAll();
    }
    finishSeasonSimulation() {
      const season = SEASONS[this.seasonIndex];
      const report = evaluateAllocation(season, this.allocation);
      if (report.sustained) {
        this.score += report.scoreEarned;
        this.audio.playSfx("season_success");
        if (this.score > this.saveData.bestScore) {
          this.saveData.bestScore = this.score;
        }
        if (this.seasonIndex + 1 > this.saveData.highestSeason) {
          this.saveData.highestSeason = this.seasonIndex + 1;
        }
        persistSaveData(this.saveData);
        this.screen = "result";
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.audio.playSfx("collapse_alert");
        this.screen = "result";
      }
      this.syncAll();
    }
    retrySeason() {
      this.audio.playSfx("click");
      this.screen = "playing";
      this.syncAll();
    }
    advanceSeason() {
      this.audio.playSfx("click");
      if (this.seasonIndex >= SEASONS.length - 1) {
        this.seasonIndex = 0;
        this.score = 0;
        this.lives = 3;
      } else {
        this.seasonIndex += 1;
      }
      this.loadSeasonDefaults(this.seasonIndex);
      this.screen = "playing";
      this.syncAll();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.ui.setMuted(muted);
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
    }
    getSnapshot() {
      const season = SEASONS[this.seasonIndex];
      const report = evaluateAllocation(season, this.allocation);
      return {
        screen: this.screen === "simulating" ? "playing" : this.screen,
        phase: this.screen,
        seasonIndex: this.seasonIndex,
        seasonName: season.name,
        score: this.score,
        lives: this.lives,
        bestScore: this.saveData.bestScore,
        allocation: { ...this.allocation },
        report,
        player: {
          targetLions: season.targetLions,
          droughtPenalty: season.droughtPenalty,
          maxAcres: season.maxAcres,
          maxFeedBales: season.maxFeedBales
        }
      };
    }
    syncAll() {
      const season = SEASONS[this.seasonIndex];
      const report = evaluateAllocation(season, this.allocation);
      this.scene.syncState(season, this.allocation, report);
      this.ui.render(
        this.screen,
        season,
        this.allocation,
        report,
        this.score,
        this.seasonIndex === SEASONS.length - 1
      );
      if (window.game) {
        window.game.state = this.getSnapshot();
      }
    }
    exposeHandle() {
      const handle = {
        state: this.getSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepDeterministic(dt);
          }
          handle.state = this.getSnapshot();
        },
        pause: () => {
          this.phaserGame.scene.pause("DioramaScene");
        },
        resume: () => {
          this.phaserGame.scene.resume("DioramaScene");
        },
        setAllocation: (partial) => this.setAllocation(partial),
        runSeason: () => this.runSeason(),
        startGame: () => this.startGame()
      };
      window.game = handle;
    }
  };
  var controller = new SavannaGameController();
  void controller.boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUNja3FKeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9EaW9yYW1hU2NlbmUudHMiLCAiLi4vc3JjL3NlYXNvbnMudHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCBTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgRGlvcmFtYVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRGlvcmFtYVNjZW5lJztcbmltcG9ydCB7IFNFQVNPTlMgfSBmcm9tICcuL3NlYXNvbnMnO1xuaW1wb3J0IHsgZXZhbHVhdGVBbGxvY2F0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBUcm9waGljQWxsb2NhdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5cbmNsYXNzIFNhdmFubmFHYW1lQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzZWFzb25JbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IGJlc3RTY29yZTogMCwgaGlnaGVzdFNlYXNvbjogMCwgbXV0ZWQ6IGZhbHNlIH07XG4gIHByaXZhdGUgYWxsb2NhdGlvbjogVHJvcGhpY0FsbG9jYXRpb24gPSB7XG4gICAgYWNyZXM6IFNFQVNPTlNbMF0uc3RhcnRBY3JlcyxcbiAgICB6ZWJyYXM6IFNFQVNPTlNbMF0uc3RhcnRaZWJyYXMsXG4gICAgbGlvbnM6IFNFQVNPTlNbMF0uc3RhcnRMaW9ucyxcbiAgICBmZWVkQmFsZXM6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSBwaGFzZXJHYW1lITogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgc2NlbmUhOiBEaW9yYW1hU2NlbmU7XG4gIHByaXZhdGUgdWkhOiBVSUNvbnRyb2xsZXI7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG5cbiAgcHVibGljIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8uaW5pdChmYWxzZSk7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IERpb3JhbWFTY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuc2V0Q2FsbGJhY2tzKHtcbiAgICAgIG9uU2ltUGhhc2VTb3VuZDogKHBoYXNlKSA9PiB7XG4gICAgICAgIGlmIChwaGFzZSA9PT0gJ2Ryb3VnaHQnKSB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Ryb3VnaHRfd2FybicpO1xuICAgICAgICBlbHNlIHRoaXMuYXVkaW8ucGxheVNmeCgndHJhbnNmZXJfY2hpbWUnKTtcbiAgICAgIH0sXG4gICAgICBvblNpbUNvbXBsZXRlOiAoKSA9PiB0aGlzLmZpbmlzaFNlYXNvblNpbXVsYXRpb24oKSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgVUlDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvbkFkanVzdDogKHRpZXIsIGRlbHRhKSA9PiB0aGlzLmFkanVzdFRpZXIodGllciwgZGVsdGEpLFxuICAgICAgb25SdW5TZWFzb246ICgpID0+IHRoaXMucnVuU2Vhc29uKCksXG4gICAgICBvblJldHJ5OiAoKSA9PiB0aGlzLnJldHJ5U2Vhc29uKCksXG4gICAgICBvbk5leHRTZWFzb246ICgpID0+IHRoaXMuYWR2YW5jZVNlYXNvbigpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzJiMTgwYScsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgICBjb25zdCBjYW52YXMgPSB0aGlzLnBoYXNlckdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuXG4gICAgLy8gSHlkcmF0ZSBwZXJzaXN0ZWQgc2F2ZSBkYXRhIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlZDtcbiAgICAgIGlmIChzYXZlZC5tdXRlZCAmJiAhdGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudWkuc2V0TXV0ZWQodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ2cnIHx8IGUua2V5ID09PSAnRycpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudWkudG9nZ2xlR3VpZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucnVuU2Vhc29uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZXhwb3NlSGFuZGxlKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5sb2FkU2Vhc29uRGVmYXVsdHMoMCk7XG4gICAgdGhpcy5zY2VuZS5zZXREb2NrVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFNlYXNvbkRlZmF1bHRzKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzZWFzb24gPSBTRUFTT05TW2luZGV4XTtcbiAgICB0aGlzLmFsbG9jYXRpb24gPSB7XG4gICAgICBhY3Jlczogc2Vhc29uLnN0YXJ0QWNyZXMsXG4gICAgICB6ZWJyYXM6IHNlYXNvbi5zdGFydFplYnJhcyxcbiAgICAgIGxpb25zOiBzZWFzb24uc3RhcnRMaW9ucyxcbiAgICAgIGZlZWRCYWxlczogMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGFkanVzdFRpZXIodGllcjoga2V5b2YgVHJvcGhpY0FsbG9jYXRpb24sIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBzZWFzb24gPSBTRUFTT05TW3RoaXMuc2Vhc29uSW5kZXhdO1xuXG4gICAgaWYgKHRpZXIgPT09ICdhY3JlcycpIHtcbiAgICAgIHRoaXMuYWxsb2NhdGlvbi5hY3JlcyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYWxsb2NhdGlvbi5hY3JlcyArIGRlbHRhLCAwLCBzZWFzb24ubWF4QWNyZXMpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIH0gZWxzZSBpZiAodGllciA9PT0gJ3plYnJhcycpIHtcbiAgICAgIHRoaXMuYWxsb2NhdGlvbi56ZWJyYXMgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmFsbG9jYXRpb24uemVicmFzICsgZGVsdGEsIDAsIDEyMCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgfSBlbHNlIGlmICh0aWVyID09PSAnbGlvbnMnKSB7XG4gICAgICB0aGlzLmFsbG9jYXRpb24ubGlvbnMgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmFsbG9jYXRpb24ubGlvbnMgKyBkZWx0YSwgMSwgMTIpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIH0gZWxzZSBpZiAodGllciA9PT0gJ2ZlZWRCYWxlcycpIHtcbiAgICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmFsbG9jYXRpb24uZmVlZEJhbGVzICsgZGVsdGEsIDAsIHNlYXNvbi5tYXhGZWVkQmFsZXMpO1xuICAgICAgaWYgKG5leHQgIT09IHRoaXMuYWxsb2NhdGlvbi5mZWVkQmFsZXMpIHtcbiAgICAgICAgdGhpcy5hbGxvY2F0aW9uLmZlZWRCYWxlcyA9IG5leHQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChkZWx0YSA+IDAgPyAnZmVlZF9kcm9wJyA6ICdjbGljaycpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBbGxvY2F0aW9uKHBhcnRpYWw6IFBhcnRpYWw8VHJvcGhpY0FsbG9jYXRpb24+KTogdm9pZCB7XG4gICAgY29uc3Qgc2Vhc29uID0gU0VBU09OU1t0aGlzLnNlYXNvbkluZGV4XTtcbiAgICBpZiAodHlwZW9mIHBhcnRpYWwuYWNyZXMgPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLmFsbG9jYXRpb24uYWNyZXMgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLmFjcmVzLCAwLCBzZWFzb24ubWF4QWNyZXMpO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIHBhcnRpYWwuemVicmFzID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5hbGxvY2F0aW9uLnplYnJhcyA9IFBoYXNlci5NYXRoLkNsYW1wKHBhcnRpYWwuemVicmFzLCAwLCAxMjApO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIHBhcnRpYWwubGlvbnMgPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLmFsbG9jYXRpb24ubGlvbnMgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLmxpb25zLCAxLCAxMik7XG4gICAgfVxuICAgIGlmICh0eXBlb2YgcGFydGlhbC5mZWVkQmFsZXMgPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLmFsbG9jYXRpb24uZmVlZEJhbGVzID0gUGhhc2VyLk1hdGguQ2xhbXAocGFydGlhbC5mZWVkQmFsZXMsIDAsIHNlYXNvbi5tYXhGZWVkQmFsZXMpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyBydW5TZWFzb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3NpbXVsYXRpbmcnO1xuICAgIHRoaXMuc2NlbmUuc3RhcnRTZWFzb25TaW11bGF0aW9uKCk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNlYXNvblNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgY29uc3Qgc2Vhc29uID0gU0VBU09OU1t0aGlzLnNlYXNvbkluZGV4XTtcbiAgICBjb25zdCByZXBvcnQgPSBldmFsdWF0ZUFsbG9jYXRpb24oc2Vhc29uLCB0aGlzLmFsbG9jYXRpb24pO1xuICAgIGlmIChyZXBvcnQuc3VzdGFpbmVkKSB7XG4gICAgICB0aGlzLnNjb3JlICs9IHJlcG9ydC5zY29yZUVhcm5lZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Vhc29uX3N1Y2Nlc3MnKTtcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2Vhc29uSW5kZXggKyAxID4gdGhpcy5zYXZlRGF0YS5oaWdoZXN0U2Vhc29uKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFNlYXNvbiA9IHRoaXMuc2Vhc29uSW5kZXggKyAxO1xuICAgICAgfVxuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncmVzdWx0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29sbGFwc2VfYWxlcnQnKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3Jlc3VsdCc7XG4gICAgfVxuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXRyeVNlYXNvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VTZWFzb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIGlmICh0aGlzLnNlYXNvbkluZGV4ID49IFNFQVNPTlMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zZWFzb25JbmRleCA9IDA7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlYXNvbkluZGV4ICs9IDE7XG4gICAgfVxuICAgIHRoaXMubG9hZFNlYXNvbkRlZmF1bHRzKHRoaXMuc2Vhc29uSW5kZXgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy51aS5zZXRNdXRlZChtdXRlZCk7XG4gICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHNlYXNvbiA9IFNFQVNPTlNbdGhpcy5zZWFzb25JbmRleF07XG4gICAgY29uc3QgcmVwb3J0ID0gZXZhbHVhdGVBbGxvY2F0aW9uKHNlYXNvbiwgdGhpcy5hbGxvY2F0aW9uKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbiA9PT0gJ3NpbXVsYXRpbmcnID8gJ3BsYXlpbmcnIDogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5zY3JlZW4sXG4gICAgICBzZWFzb25JbmRleDogdGhpcy5zZWFzb25JbmRleCxcbiAgICAgIHNlYXNvbk5hbWU6IHNlYXNvbi5uYW1lLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsXG4gICAgICBhbGxvY2F0aW9uOiB7IC4uLnRoaXMuYWxsb2NhdGlvbiB9LFxuICAgICAgcmVwb3J0LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHRhcmdldExpb25zOiBzZWFzb24udGFyZ2V0TGlvbnMsXG4gICAgICAgIGRyb3VnaHRQZW5hbHR5OiBzZWFzb24uZHJvdWdodFBlbmFsdHksXG4gICAgICAgIG1heEFjcmVzOiBzZWFzb24ubWF4QWNyZXMsXG4gICAgICAgIG1heEZlZWRCYWxlczogc2Vhc29uLm1heEZlZWRCYWxlcyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWFzb24gPSBTRUFTT05TW3RoaXMuc2Vhc29uSW5kZXhdO1xuICAgIGNvbnN0IHJlcG9ydCA9IGV2YWx1YXRlQWxsb2NhdGlvbihzZWFzb24sIHRoaXMuYWxsb2NhdGlvbik7XG4gICAgdGhpcy5zY2VuZS5zeW5jU3RhdGUoc2Vhc29uLCB0aGlzLmFsbG9jYXRpb24sIHJlcG9ydCk7XG4gICAgdGhpcy51aS5yZW5kZXIoXG4gICAgICB0aGlzLnNjcmVlbixcbiAgICAgIHNlYXNvbixcbiAgICAgIHRoaXMuYWxsb2NhdGlvbixcbiAgICAgIHJlcG9ydCxcbiAgICAgIHRoaXMuc2NvcmUsXG4gICAgICB0aGlzLnNlYXNvbkluZGV4ID09PSBTRUFTT05TLmxlbmd0aCAtIDFcbiAgICApO1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHRoaXMuZ2V0U25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGVwRGV0ZXJtaW5pc3RpYyhkdCk7XG4gICAgICAgIH1cbiAgICAgICAgaGFuZGxlLnN0YXRlID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnRGlvcmFtYVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ0Rpb3JhbWFTY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHNldEFsbG9jYXRpb246IChwYXJ0aWFsKSA9PiB0aGlzLnNldEFsbG9jYXRpb24ocGFydGlhbCksXG4gICAgICBydW5TZWFzb246ICgpID0+IHRoaXMucnVuU2Vhc29uKCksXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5jb25zdCBjb250cm9sbGVyID0gbmV3IFNhdmFubmFHYW1lQ29udHJvbGxlcigpO1xudm9pZCBjb250cm9sbGVyLmJvb3QoKTtcbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdjbGljaydcbiAgfCAnZmVlZF9kcm9wJ1xuICB8ICd0cmFuc2Zlcl9jaGltZSdcbiAgfCAnZHJvdWdodF93YXJuJ1xuICB8ICdjb2xsYXBzZV9hbGVydCdcbiAgfCAnc2Vhc29uX3N1Y2Nlc3MnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0KGluaXRpYWxNdXRlZCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9zYXZhbm5hX2JnbS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc2Z4TGlzdDogQXJyYXk8W1NmeEtleSwgc3RyaW5nLCBudW1iZXJdPiA9IFtcbiAgICAgIFsnY2xpY2snLCAnYXNzZXRzL2F1ZGlvL2NsaWNrLndhdicsIDAuNDhdLFxuICAgICAgWydmZWVkX2Ryb3AnLCAnYXNzZXRzL2F1ZGlvL2ZlZWRfZHJvcC53YXYnLCAwLjU4XSxcbiAgICAgIFsndHJhbnNmZXJfY2hpbWUnLCAnYXNzZXRzL2F1ZGlvL3RyYW5zZmVyX2NoaW1lLndhdicsIDAuNTJdLFxuICAgICAgWydkcm91Z2h0X3dhcm4nLCAnYXNzZXRzL2F1ZGlvL2Ryb3VnaHRfd2Fybi53YXYnLCAwLjYyXSxcbiAgICAgIFsnY29sbGFwc2VfYWxlcnQnLCAnYXNzZXRzL2F1ZGlvL2NvbGxhcHNlX2FsZXJ0LndhdicsIDAuNjVdLFxuICAgICAgWydzZWFzb25fc3VjY2VzcycsICdhc3NldHMvYXVkaW8vc2Vhc29uX3N1Y2Nlc3Mud2F2JywgMC42NV0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgW2tleSwgc3JjLCB2b2x1bWVdIG9mIHNmeExpc3QpIHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW3NyY10sXG4gICAgICAgIHZvbHVtZSxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIEhvd2xlci5jdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgYmxvY2tzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zZnhba2V5XT8ucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIHBsYXliYWNrIGVycm9yXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBTYXZlRGF0YT4oKTtcbmNvbnN0IFNBVkVfS0VZID0gJ3NhdmFubmFfZW5lcmd5X3B5cmFtaWRfdjEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGhpZ2hlc3RTZWFzb246IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgaGlnaGVzdFNlYXNvbjogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHBhcnNlZDogUGFydGlhbDxTYXZlRGF0YT4gfCBudWxsIHwgdW5kZWZpbmVkKTogU2F2ZURhdGEge1xuICBpZiAoIXBhcnNlZCB8fCB0eXBlb2YgcGFyc2VkICE9PSAnb2JqZWN0JykgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHJldHVybiB7XG4gICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICBoaWdoZXN0U2Vhc29uOiB0eXBlb2YgcGFyc2VkLmhpZ2hlc3RTZWFzb24gPT09ICdudW1iZXInID8gcGFyc2VkLmhpZ2hlc3RTZWFzb24gOiAwLFxuICAgIG11dGVkOiB0eXBlb2YgcGFyc2VkLm11dGVkID09PSAnYm9vbGVhbicgPyBwYXJzZWQubXV0ZWQgOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTQVZFX0tFWSwgeyAuLi5ERUZBVUxUX1NBVkUgfSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDUwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAocmVzKSByZXR1cm4gc2FuaXRpemVTYXZlKHJlcyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmUgcGxhdGZvcm0gZXJyb3JzXG4gIH1cblxuICBpZiAoIXdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgICBpZiAocmF3KSByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPik7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBmYWxsIHRocm91Z2ggdG8gbWVtb3J5IHN0b3JlXG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtb3J5U3RvcmUuZ2V0KFNBVkVfS0VZKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVNhdmUoZGF0YSk7XG4gIG1lbW9yeVN0b3JlLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuXG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgdm9pZCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHtcbiAgICAgIC8vIGlnbm9yZSBwbGF0Zm9ybSB3cml0ZSBlcnJvcnNcbiAgICB9KTtcbiAgICByZXR1cm47XG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gaW4tbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgdXBkYXRlZFxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZm9ybWF0S2NhbFNob3J0IH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBFbmVyZ3lSZXBvcnQsIFNlYXNvbkNvbmZpZywgVGllclN0YXR1cywgVHJvcGhpY0FsbG9jYXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBUaWVyUmVjdCB7XG4gIGN4OiBudW1iZXI7XG4gIHRvcFk6IG51bWJlcjtcbiAgYm90dG9tWTogbnVtYmVyO1xuICB0b3BXOiBudW1iZXI7XG4gIGJvdHRvbVc6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEhlYXRXaXNwIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIHRpZXI6IDEgfCAyO1xuICBzaWRlOiAtMSB8IDE7XG59XG5cbmludGVyZmFjZSBFbmVyZ3lPcmIge1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHRpZXI6IDEgfCAyOyAvLyAxID0gZ3Jhc3MtPnplYnJhLCAyID0gemVicmEtPmxpb25cbiAgb2Zmc2V0WDogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGlvcmFtYUNhbGxiYWNrcyB7XG4gIG9uU2ltUGhhc2VTb3VuZD86IChwaGFzZTogJ2Ryb3VnaHQnIHwgJ3RyYW5zZmVyMScgfCAndHJhbnNmZXIyJykgPT4gdm9pZDtcbiAgb25TaW1Db21wbGV0ZT86ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBEaW9yYW1hU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2Z4QmFjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhUaWVycyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnZnhWZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBncmFzc1Nwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZmVlZFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgemVicmFTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGxpb25TcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuXG4gIHByaXZhdGUgdGllckxhYmVsczoge1xuICAgIHQxVGl0bGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHQxS2NhbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdDJUaXRsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdDJLY2FsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB0M1RpdGxlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB0M0tjYWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGhlYXQxTDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgaGVhdDFSOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBoZWF0Mkw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGhlYXQyUjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgYXJyb3cxOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBhcnJvdzI6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHN1blRhZzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRpZXIxUmVjdDogVGllclJlY3QgPSB7IGN4OiA0MDAsIHRvcFk6IDQyMCwgYm90dG9tWTogNTYwLCB0b3BXOiA0ODAsIGJvdHRvbVc6IDU4MCB9O1xuICBwcml2YXRlIHRpZXIyUmVjdDogVGllclJlY3QgPSB7IGN4OiA0MDAsIHRvcFk6IDI2MCwgYm90dG9tWTogMzkwLCB0b3BXOiAzMjAsIGJvdHRvbVc6IDQyMCB9O1xuICBwcml2YXRlIHRpZXIzUmVjdDogVGllclJlY3QgPSB7IGN4OiA0MDAsIHRvcFk6IDExNSwgYm90dG9tWTogMjMwLCB0b3BXOiAxNjUsIGJvdHRvbVc6IDI1NSB9O1xuXG4gIHByaXZhdGUgaGVhdFdpc3BzOiBIZWF0V2lzcFtdID0gW107XG4gIHByaXZhdGUgZW5lcmd5T3JiczogRW5lcmd5T3JiW10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IER1c3RNb3RlW10gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRTZWFzb246IFNlYXNvbkNvbmZpZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRBbGxvYzogVHJvcGhpY0FsbG9jYXRpb24gPSB7IGFjcmVzOiAxMjAsIHplYnJhczogMTIsIGxpb25zOiAyLCBmZWVkQmFsZXM6IDAgfTtcbiAgcHJpdmF0ZSBjdXJyZW50UmVwb3J0OiBFbmVyZ3lSZXBvcnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkb2NrVmlzaWJsZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc2ltQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2ltRHVyYXRpb24gPSAyLjQ7XG4gIHByaXZhdGUgc2ltU291bmRGbGFncyA9IHsgZHJvdWdodDogZmFsc2UsIHRyYW5zZmVyMTogZmFsc2UsIHRyYW5zZmVyMjogZmFsc2UgfTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IERpb3JhbWFDYWxsYmFja3MgPSB7fTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEaW9yYW1hU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldENhbGxiYWNrcyhjYjogRGlvcmFtYUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2I7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhdmFubmFfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NhdmFubmFfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsaW9uJywgJ2Fzc2V0cy9zcHJpdGVzL2xpb24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd6ZWJyYScsICdhc3NldHMvc3ByaXRlcy96ZWJyYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyYXNzX3R1ZnQnLCAnYXNzZXRzL3Nwcml0ZXMvZ3Jhc3NfdHVmdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hheV9iYWxlJywgJ2Fzc2V0cy9zcHJpdGVzL2hheV9iYWxlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc2ltQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zaW1FbGFwc2VkID0gMDtcbiAgICB0aGlzLmdyYXNzU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmVlZFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnplYnJhU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubGlvblNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmhlYXRXaXNwcyA9IFtdO1xuICAgIHRoaXMuZW5lcmd5T3JicyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2F2YW5uYV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5nZnhCYWNrID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmdmeFRpZXJzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmdmeFZmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gUHJlLWFsbG9jYXRlIHNwcml0ZSBwb29scyBzbyBhbGxvY2F0aW9uIGNoYW5nZXMgYXJlIGluc3RhbnQgYW5kIEdDLWZyZWVcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ3Jhc3NfdHVmdCcpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZ3Jhc3NTcHJpdGVzLnB1c2gocyk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2hheV9iYWxlJykuc2V0T3JpZ2luKDAuNSwgMC45Mikuc2V0RGVwdGgoMTIpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5mZWVkU3ByaXRlcy5wdXNoKHMpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd6ZWJyYScpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDExKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuemVicmFTcHJpdGVzLnB1c2gocyk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xpb24nKS5zZXRPcmlnaW4oMC41LCAwLjkyKS5zZXREZXB0aCgxMSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxpb25TcHJpdGVzLnB1c2gocyk7XG4gICAgfVxuXG4gICAgY29uc3QgdGl0bGVTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNGQ0JyxcbiAgICAgIHN0cm9rZTogJyMyYjE2MDgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG4gICAgY29uc3Qga2NhbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBzdHJva2U6ICcjMWUwZTA0JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuICAgIGNvbnN0IGhlYXRTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyNmZmQwYTYnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMTAsIDMyLCAxMiwgMC43MiknLFxuICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgfTtcbiAgICBjb25zdCBhcnJvd1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnIzJiMTUwNicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmZkOTcwJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgIH07XG5cbiAgICB0aGlzLnRpZXJMYWJlbHMgPSB7XG4gICAgICB0MVRpdGxlOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdQUk9EVUNFUlMgXHUwMEI3IFNVTkxJVCBHUkFTUycsIHRpdGxlU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTYpLFxuICAgICAgdDFLY2FsOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcxMjBrIGtjYWwnLCBrY2FsU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTcpLFxuICAgICAgdDJUaXRsZTogdGhpcy5hZGQudGV4dCgwLCAwLCAnUFJJTUFSWSBDT05TVU1FUlMgXHUwMEI3IFpFQlJBUycsIHRpdGxlU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTYpLFxuICAgICAgdDJLY2FsOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcxMmsgLyAxMmsga2NhbCcsIGtjYWxTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNyksXG4gICAgICB0M1RpdGxlOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdBUEVYIFBSRURBVE9SUyBcdTAwQjcgTElPTlMnLCB0aXRsZVN0eWxlKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDE2KSxcbiAgICAgIHQzS2NhbDogdGhpcy5hZGQudGV4dCgwLCAwLCAnMS4yayAvIDJrIGtjYWwnLCBrY2FsU3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTcpLFxuICAgICAgaGVhdDFMOiB0aGlzLmFkZC50ZXh0KDAsIDAsICctOTAlIEhFQVQnLCBoZWF0U3R5bGUpLnNldE9yaWdpbigxLCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIGhlYXQxUjogdGhpcy5hZGQudGV4dCgwLCAwLCAnLTkwJSBIRUFUJywgaGVhdFN0eWxlKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBoZWF0Mkw6IHRoaXMuYWRkLnRleHQoMCwgMCwgJy05MCUgSEVBVCcsIGhlYXRTdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMjIpLFxuICAgICAgaGVhdDJSOiB0aGlzLmFkZC50ZXh0KDAsIDAsICctOTAlIEhFQVQnLCBoZWF0U3R5bGUpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIGFycm93MTogdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNUIyIDEwJSBFTkVSR1knLCBhcnJvd1N0eWxlKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIGFycm93MjogdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNUIyIDEwJSBFTkVSR1knLCBhcnJvd1N0eWxlKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIHN1blRhZzogdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNjAwIFNPTEFSIElOUFVUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU4OWUnLFxuICAgICAgICBzdHJva2U6ICcjM2ExZDA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNiksXG4gICAgfTtcblxuICAgIC8vIFNlZWQgY29udGludW91cyBlbmVyZ3kgb3JicyAmIGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIHRoaXMuZW5lcmd5T3Jicy5wdXNoKHtcbiAgICAgICAgdDogKGkgJSA3KSAvIDcsXG4gICAgICAgIHNwZWVkOiAwLjQyICsgKGkgJSAzKSAqIDAuMDgsXG4gICAgICAgIHRpZXI6IGkgPCA3ID8gMSA6IDIsXG4gICAgICAgIG9mZnNldFg6ICgoaSAlIDUpIC0gMikgKiAxNCxcbiAgICAgICAgc2l6ZTogMy4yICsgKGkgJSAyKSAqIDEuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUuaGVpZ2h0LFxuICAgICAgICB2eDogMTQgKyBNYXRoLnJhbmRvbSgpICogMjIsXG4gICAgICAgIHZ5OiAtNCArIE1hdGgucmFuZG9tKCkgKiA4LFxuICAgICAgICBhbHBoYTogMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXREaW9yYW1hKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXREaW9yYW1hKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREb2NrVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrVmlzaWJsZSA9IHZpc2libGU7XG4gICAgaWYgKHRoaXMuc2NlbmU/LmlzQWN0aXZlKCkgJiYgdGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmxheW91dERpb3JhbWEodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jU3RhdGUoc2Vhc29uOiBTZWFzb25Db25maWcsIGFsbG9jOiBUcm9waGljQWxsb2NhdGlvbiwgcmVwb3J0OiBFbmVyZ3lSZXBvcnQpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTZWFzb24gPSBzZWFzb247XG4gICAgdGhpcy5jdXJyZW50QWxsb2MgPSB7IC4uLmFsbG9jIH07XG4gICAgdGhpcy5jdXJyZW50UmVwb3J0ID0gcmVwb3J0O1xuICAgIGlmICh0aGlzLnNjZW5lPy5pc0FjdGl2ZSgpICYmIHRoaXMudGllckxhYmVscykge1xuICAgICAgdGhpcy51cGRhdGVFbnRpdGllc0FuZExhYmVscygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNlYXNvblNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zaW1BY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc2ltRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zaW1Tb3VuZEZsYWdzID0geyBkcm91Z2h0OiBmYWxzZSwgdHJhbnNmZXIxOiBmYWxzZSwgdHJhbnNmZXIyOiBmYWxzZSB9O1xuICB9XG5cbiAgcHVibGljIGlzU2ltdWxhdGluZygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zaW1BY3RpdmU7XG4gIH1cblxuICBwdWJsaWMgc3RlcERldGVybWluaXN0aWMoZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFkdmFuY2VTY2VuZShkdFNlY29uZHMpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuYWR2YW5jZVNjZW5lKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVNjZW5lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSB8fCAhdGhpcy5nZnhUaWVycykgcmV0dXJuO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnNpbUFjdGl2ZSkge1xuICAgICAgdGhpcy5zaW1FbGFwc2VkICs9IGR0O1xuXG4gICAgICBpZiAoIXRoaXMuc2ltU291bmRGbGFncy5kcm91Z2h0ICYmIHRoaXMuc2ltRWxhcHNlZCA+PSAwLjA4KSB7XG4gICAgICAgIHRoaXMuc2ltU291bmRGbGFncy5kcm91Z2h0ID0gdHJ1ZTtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudFNlYXNvbiAmJiB0aGlzLmN1cnJlbnRTZWFzb24uZHJvdWdodFBlbmFsdHkgPiAwKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TaW1QaGFzZVNvdW5kPy4oJ2Ryb3VnaHQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLnNpbVNvdW5kRmxhZ3MudHJhbnNmZXIxICYmIHRoaXMuc2ltRWxhcHNlZCA+PSAwLjgpIHtcbiAgICAgICAgdGhpcy5zaW1Tb3VuZEZsYWdzLnRyYW5zZmVyMSA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2ltUGhhc2VTb3VuZD8uKCd0cmFuc2ZlcjEnKTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5zaW1Tb3VuZEZsYWdzLnRyYW5zZmVyMiAmJiB0aGlzLnNpbUVsYXBzZWQgPj0gMS42KSB7XG4gICAgICAgIHRoaXMuc2ltU291bmRGbGFncy50cmFuc2ZlcjIgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNpbVBoYXNlU291bmQ/LigndHJhbnNmZXIyJyk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zaW1FbGFwc2VkID49IHRoaXMuc2ltRHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5zaW1BY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25TaW1Db21wbGV0ZT8uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIZWF0V2lzcHMoZHQpO1xuICAgIHRoaXMudXBkYXRlRW5lcmd5T3JicyhkdCk7XG4gICAgdGhpcy51cGRhdGVEdXN0TW90ZXMoZHQpO1xuICAgIHRoaXMuYW5pbWF0ZVNwcml0ZXMoKTtcbiAgICB0aGlzLnJlbmRlckRpb3JhbWEoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0RGlvcmFtYSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHNlYW1sZXNzbHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIHJpZ2h0IGRvY2sgd2lkdGggd2hlbiBwbGF5aW5nIHNvIHB5cmFtaWQgc3RheXMgY29tcGxldGVseSBjbGVhclxuICAgIGNvbnN0IGlzU2hvcnRMYW5kc2NhcGUgPSBoIDw9IDQ2MDtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDw9IDkwMCB8fCBoIDw9IDUwMDtcbiAgICBjb25zdCBkb2NrUmVzZXJ2ZSA9IHRoaXMuZG9ja1Zpc2libGVcbiAgICAgID8gTWF0aC5taW4oaXNTaG9ydExhbmRzY2FwZSA/IDM1NiA6IGlzQ29tcGFjdCA/IDI5MiA6IDMzOCwgdyAqIDAuNDUpXG4gICAgICA6IDA7XG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjgwLCB3IC0gZG9ja1Jlc2VydmUgLSAyMCk7XG4gICAgY29uc3QgY3ggPSAxMiArIGF2YWlsVyAqIDAuNTtcblxuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1Nob3J0TGFuZHNjYXBlID8gNDIgOiBpc0NvbXBhY3QgPyA1MCA6IDY4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc1Nob3J0TGFuZHNjYXBlID8gMTIgOiBpc0NvbXBhY3QgPyAzOCA6IDU0O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDIyMCwgaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcblxuICAgIGNvbnN0IG1heEJhc2VXID0gTWF0aC5taW4oYXZhaWxXICogMC44MCwgYXZhaWxIICogMS4xOCwgNjQwKTtcbiAgICBjb25zdCBnYXAgPSBNYXRoLm1heCgxOCwgYXZhaWxIICogMC4wNjgpO1xuICAgIGNvbnN0IHRpZXJIID0gKGF2YWlsSCAtIGdhcCAqIDIgLSAxOCkgLyAzO1xuXG4gICAgY29uc3QgdDNUb3AgPSB0b3BTYWZlICsgMTg7XG4gICAgY29uc3QgdDNCb3QgPSB0M1RvcCArIHRpZXJIO1xuICAgIGNvbnN0IHQyVG9wID0gdDNCb3QgKyBnYXA7XG4gICAgY29uc3QgdDJCb3QgPSB0MlRvcCArIHRpZXJIO1xuICAgIGNvbnN0IHQxVG9wID0gdDJCb3QgKyBnYXA7XG4gICAgY29uc3QgdDFCb3QgPSB0MVRvcCArIHRpZXJIO1xuXG4gICAgdGhpcy50aWVyM1JlY3QgPSB7IGN4LCB0b3BZOiB0M1RvcCwgYm90dG9tWTogdDNCb3QsIHRvcFc6IG1heEJhc2VXICogMC4zNiwgYm90dG9tVzogbWF4QmFzZVcgKiAwLjQ4IH07XG4gICAgdGhpcy50aWVyMlJlY3QgPSB7IGN4LCB0b3BZOiB0MlRvcCwgYm90dG9tWTogdDJCb3QsIHRvcFc6IG1heEJhc2VXICogMC41NSwgYm90dG9tVzogbWF4QmFzZVcgKiAwLjcxIH07XG4gICAgdGhpcy50aWVyMVJlY3QgPSB7IGN4LCB0b3BZOiB0MVRvcCwgYm90dG9tWTogdDFCb3QsIHRvcFc6IG1heEJhc2VXICogMC43OSwgYm90dG9tVzogbWF4QmFzZVcgKiAwLjk4IH07XG5cbiAgICBpZiAodGhpcy50aWVyTGFiZWxzKSB7XG4gICAgICBjb25zdCBjb21wYWN0Rm9udCA9IGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JztcbiAgICAgIGNvbnN0IGNvbXBhY3RLY2FsID0gaXNDb21wYWN0ID8gJzEwLjVweCcgOiAnMTJweCc7XG4gICAgICBjb25zdCBjb21wYWN0VGFnID0gaXNDb21wYWN0ID8gJzkuNXB4JyA6ICcxMXB4JztcblxuICAgICAgdGhpcy50aWVyTGFiZWxzLnQxVGl0bGUuc2V0Rm9udFNpemUoY29tcGFjdEZvbnQpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLnQyVGl0bGUuc2V0Rm9udFNpemUoY29tcGFjdEZvbnQpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLnQzVGl0bGUuc2V0Rm9udFNpemUoY29tcGFjdEZvbnQpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLnQxS2NhbC5zZXRGb250U2l6ZShjb21wYWN0S2NhbCk7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMudDJLY2FsLnNldEZvbnRTaXplKGNvbXBhY3RLY2FsKTtcbiAgICAgIHRoaXMudGllckxhYmVscy50M0tjYWwuc2V0Rm9udFNpemUoY29tcGFjdEtjYWwpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLmhlYXQxTC5zZXRGb250U2l6ZShjb21wYWN0VGFnKTtcbiAgICAgIHRoaXMudGllckxhYmVscy5oZWF0MVIuc2V0Rm9udFNpemUoY29tcGFjdFRhZyk7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMuaGVhdDJMLnNldEZvbnRTaXplKGNvbXBhY3RUYWcpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLmhlYXQyUi5zZXRGb250U2l6ZShjb21wYWN0VGFnKTtcbiAgICAgIHRoaXMudGllckxhYmVscy5hcnJvdzEuc2V0Rm9udFNpemUoY29tcGFjdFRhZyk7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMuYXJyb3cyLnNldEZvbnRTaXplKGNvbXBhY3RUYWcpO1xuXG4gICAgICB0aGlzLnRpZXJMYWJlbHMuc3VuVGFnLnNldFBvc2l0aW9uKGN4LCB0b3BTYWZlIC0gMik7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMudDNUaXRsZS5zZXRQb3NpdGlvbihjeCwgdDNUb3AgKyAxMik7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMudDJUaXRsZS5zZXRQb3NpdGlvbihjeCwgdDJUb3AgKyAxMik7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMudDFUaXRsZS5zZXRQb3NpdGlvbihjeCwgdDFUb3AgKyAxMik7XG5cbiAgICAgIHRoaXMudGllckxhYmVscy50M0tjYWwuc2V0UG9zaXRpb24oY3gsIHQzQm90IC0gMTMpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLnQyS2NhbC5zZXRQb3NpdGlvbihjeCwgdDJCb3QgLSAxMyk7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMudDFLY2FsLnNldFBvc2l0aW9uKGN4LCB0MUJvdCAtIDEzKTtcblxuICAgICAgdGhpcy50aWVyTGFiZWxzLmFycm93Mi5zZXRQb3NpdGlvbihjeCwgKHQyVG9wICsgdDNCb3QpICogMC41KTtcbiAgICAgIHRoaXMudGllckxhYmVscy5hcnJvdzEuc2V0UG9zaXRpb24oY3gsICh0MVRvcCArIHQyQm90KSAqIDAuNSk7XG5cbiAgICAgIGNvbnN0IHNob3dTaWRlVGFncyA9IGF2YWlsVyA+IDM5MDtcbiAgICAgIHRoaXMudGllckxhYmVscy5oZWF0MUwuc2V0VmlzaWJsZShzaG93U2lkZVRhZ3MpLnNldFBvc2l0aW9uKGN4IC0gdGhpcy50aWVyMVJlY3QudG9wVyAqIDAuNTIsIHQxVG9wICsgMTYpO1xuICAgICAgdGhpcy50aWVyTGFiZWxzLmhlYXQxUi5zZXRWaXNpYmxlKHNob3dTaWRlVGFncykuc2V0UG9zaXRpb24oY3ggKyB0aGlzLnRpZXIxUmVjdC50b3BXICogMC41MiwgdDFUb3AgKyAxNik7XG4gICAgICB0aGlzLnRpZXJMYWJlbHMuaGVhdDJMLnNldFZpc2libGUoc2hvd1NpZGVUYWdzKS5zZXRQb3NpdGlvbihjeCAtIHRoaXMudGllcjJSZWN0LnRvcFcgKiAwLjUzLCB0MlRvcCArIDE2KTtcbiAgICAgIHRoaXMudGllckxhYmVscy5oZWF0MlIuc2V0VmlzaWJsZShzaG93U2lkZVRhZ3MpLnNldFBvc2l0aW9uKGN4ICsgdGhpcy50aWVyMlJlY3QudG9wVyAqIDAuNTMsIHQyVG9wICsgMTYpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlRW50aXRpZXNBbmRMYWJlbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW50aXRpZXNBbmRMYWJlbHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRpZXJMYWJlbHMgfHwgIXRoaXMuY3VycmVudFJlcG9ydCB8fCAhdGhpcy5jdXJyZW50U2Vhc29uKSByZXR1cm47XG4gICAgY29uc3QgYWxsb2MgPSB0aGlzLmN1cnJlbnRBbGxvYztcbiAgICBjb25zdCByZXBvcnQgPSB0aGlzLmN1cnJlbnRSZXBvcnQ7XG4gICAgY29uc3QgaXNEcm91Z2h0ID0gdGhpcy5jdXJyZW50U2Vhc29uLmRyb3VnaHRQZW5hbHR5ID4gMDtcblxuICAgIC8vIEdyYXNzIHR1ZnRzICgxLi4xMiB2aXNpYmxlIGJhc2VkIG9uIGFjcmVzKVxuICAgIGNvbnN0IHZpc2libGVHcmFzcyA9IE1hdGgubWluKHRoaXMuZ3Jhc3NTcHJpdGVzLmxlbmd0aCwgTWF0aC5tYXgoMSwgTWF0aC5jZWlsKGFsbG9jLmFjcmVzIC8gNDUpKSk7XG4gICAgY29uc3QgdDFIID0gdGhpcy50aWVyMVJlY3QuYm90dG9tWSAtIHRoaXMudGllcjFSZWN0LnRvcFk7XG4gICAgY29uc3QgZ3Jhc3NTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0MUggKiAwLjYyKSAvIDI1NiwgMC4xNiwgMC4zNik7XG4gICAgY29uc3QgZ3Jhc3NTcGFuID0gdGhpcy50aWVyMVJlY3QudG9wVyAqIDAuNzY7XG4gICAgY29uc3QgZ3Jhc3NCYXNlWSA9IHRoaXMudGllcjFSZWN0LmJvdHRvbVkgLSAyNDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5ncmFzc1Nwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuZ3Jhc3NTcHJpdGVzW2ldO1xuICAgICAgaWYgKGkgPCB2aXNpYmxlR3Jhc3MpIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IHZpc2libGVHcmFzcyA9PT0gMSA/IDAuNSA6IGkgLyAodmlzaWJsZUdyYXNzIC0gMSk7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLnRpZXIxUmVjdC5jeCAtIGdyYXNzU3BhbiAqIDAuNSArIGZyYWMgKiBncmFzc1NwYW47XG4gICAgICAgIHNwci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHgsIGdyYXNzQmFzZVkgKyAoaSAlIDIgPT09IDAgPyAwIDogLTQpKS5zZXRTY2FsZShncmFzc1NjYWxlKTtcbiAgICAgICAgaWYgKGlzRHJvdWdodCkge1xuICAgICAgICAgIHNwci5zZXRUaW50KDB4ZThiOTZiKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzcHIuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBFbWVyZ2VuY3kgZmVlZCBoYXkgYmFsZXMgb24gcmlnaHQgZmxhbmsgb2YgVGllciAxXG4gICAgY29uc3QgdmlzaWJsZUZlZWQgPSBNYXRoLm1pbih0aGlzLmZlZWRTcHJpdGVzLmxlbmd0aCwgYWxsb2MuZmVlZEJhbGVzKTtcbiAgICBjb25zdCBmZWVkU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgodDFIICogMC40NCkgLyAyNTYsIDAuMTQsIDAuMjYpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5mZWVkU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5mZWVkU3ByaXRlc1tpXTtcbiAgICAgIGlmIChpIDwgdmlzaWJsZUZlZWQpIHtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMudGllcjFSZWN0LmN4ICsgdGhpcy50aWVyMVJlY3QudG9wVyAqIDAuMzYgLSBpICogKGZlZWRTY2FsZSAqIDEzMCk7XG4gICAgICAgIHNwci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHgsIGdyYXNzQmFzZVkgKyAyKS5zZXRTY2FsZShmZWVkU2NhbGUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ByLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFplYnJhcyAoMC4uOCB2aXNpYmxlIGJhc2VkIG9uIHplYnJhIGhlcmQpXG4gICAgY29uc3QgdmlzaWJsZVplYnJhcyA9IGFsbG9jLnplYnJhcyA8PSAwID8gMCA6IE1hdGgubWluKHRoaXMuemVicmFTcHJpdGVzLmxlbmd0aCwgTWF0aC5tYXgoMSwgTWF0aC5jZWlsKGFsbG9jLnplYnJhcyAvIDYpKSk7XG4gICAgY29uc3QgdDJIID0gdGhpcy50aWVyMlJlY3QuYm90dG9tWSAtIHRoaXMudGllcjJSZWN0LnRvcFk7XG4gICAgY29uc3QgemVicmFTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0MkggKiAwLjYyKSAvIDI1NiwgMC4xNywgMC4zNSk7XG4gICAgY29uc3QgemVicmFTcGFuID0gdGhpcy50aWVyMlJlY3QudG9wVyAqIDAuNzI7XG4gICAgY29uc3QgemVicmFCYXNlWSA9IHRoaXMudGllcjJSZWN0LmJvdHRvbVkgLSAyNDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy56ZWJyYVNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuemVicmFTcHJpdGVzW2ldO1xuICAgICAgaWYgKGkgPCB2aXNpYmxlWmVicmFzKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSB2aXNpYmxlWmVicmFzID09PSAxID8gMC41IDogaSAvICh2aXNpYmxlWmVicmFzIC0gMSk7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLnRpZXIyUmVjdC5jeCAtIHplYnJhU3BhbiAqIDAuNSArIGZyYWMgKiB6ZWJyYVNwYW47XG4gICAgICAgIHNwci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHgsIHplYnJhQmFzZVkgKyAoaSAlIDIgPT09IDAgPyAwIDogLTMpKS5zZXRTY2FsZSh6ZWJyYVNjYWxlKTtcbiAgICAgICAgc3ByLnNldEZsaXBYKGkgJSAyID09PSAxKTtcbiAgICAgICAgaWYgKHJlcG9ydC56ZWJyYVN0YXR1cyA9PT0gJ3N0YXJ2ZScpIHtcbiAgICAgICAgICBzcHIuc2V0VGludCgweGZmOWU4MCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzcHIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGlvbnMgKDAuLjYgdmlzaWJsZSlcbiAgICBjb25zdCB2aXNpYmxlTGlvbnMgPSBNYXRoLm1pbih0aGlzLmxpb25TcHJpdGVzLmxlbmd0aCwgYWxsb2MubGlvbnMpO1xuICAgIGNvbnN0IHQzSCA9IHRoaXMudGllcjNSZWN0LmJvdHRvbVkgLSB0aGlzLnRpZXIzUmVjdC50b3BZO1xuICAgIGNvbnN0IGxpb25TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKCh0M0ggKiAwLjY0KSAvIDI1NiwgMC4xNywgMC4zNCk7XG4gICAgY29uc3QgbGlvblNwYW4gPSB0aGlzLnRpZXIzUmVjdC50b3BXICogMC43NDtcbiAgICBjb25zdCBsaW9uQmFzZVkgPSB0aGlzLnRpZXIzUmVjdC5ib3R0b21ZIC0gMjQ7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGlvblNwcml0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMubGlvblNwcml0ZXNbaV07XG4gICAgICBpZiAoaSA8IHZpc2libGVMaW9ucykge1xuICAgICAgICBjb25zdCBmcmFjID0gdmlzaWJsZUxpb25zID09PSAxID8gMC41IDogaSAvICh2aXNpYmxlTGlvbnMgLSAxKTtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMudGllcjNSZWN0LmN4IC0gbGlvblNwYW4gKiAwLjUgKyBmcmFjICogbGlvblNwYW47XG4gICAgICAgIHNwci5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHgsIGxpb25CYXNlWSkuc2V0U2NhbGUobGlvblNjYWxlKTtcbiAgICAgICAgc3ByLnNldEZsaXBYKGkgPj0gTWF0aC5jZWlsKHZpc2libGVMaW9ucyAvIDIpICYmIHZpc2libGVMaW9ucyA+IDEpO1xuICAgICAgICBpZiAocmVwb3J0Lmxpb25TdGF0dXMgPT09ICdzdGFydmUnKSB7XG4gICAgICAgICAgc3ByLnNldFRpbnQoMHhmZjhhODApLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwci5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ByLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBrY2FsIGJhciB0ZXh0XG4gICAgdGhpcy50aWVyTGFiZWxzLnQxS2NhbC5zZXRUZXh0KFxuICAgICAgYCR7Zm9ybWF0S2NhbFNob3J0KHJlcG9ydC5wcm9kdWNlclRvdGFsS2NhbCl9IGtjYWwke3JlcG9ydC5mZWVkQm9udXNLY2FsID4gMCA/IGAgKCske2Zvcm1hdEtjYWxTaG9ydChyZXBvcnQuZmVlZEJvbnVzS2NhbCl9IGZlZWQpYCA6ICcnfWBcbiAgICApO1xuICAgIHRoaXMudGllckxhYmVscy50MktjYWwuc2V0VGV4dChcbiAgICAgIGAke2Zvcm1hdEtjYWxTaG9ydChyZXBvcnQuemVicmFBdmFpbGFibGVLY2FsKX0gLyAke2Zvcm1hdEtjYWxTaG9ydChyZXBvcnQuemVicmFSZXF1aXJlZEtjYWwpfSBrY2FsYFxuICAgICk7XG4gICAgdGhpcy50aWVyTGFiZWxzLnQzS2NhbC5zZXRUZXh0KFxuICAgICAgYCR7Zm9ybWF0S2NhbFNob3J0KHJlcG9ydC5saW9uQXZhaWxhYmxlS2NhbCl9IC8gJHtmb3JtYXRLY2FsU2hvcnQocmVwb3J0Lmxpb25SZXF1aXJlZEtjYWwpfSBrY2FsYFxuICAgICk7XG4gICAgdGhpcy50aWVyTGFiZWxzLnN1blRhZy5zZXRUZXh0KFxuICAgICAgaXNEcm91Z2h0XG4gICAgICAgID8gYFx1RDgzRFx1REQyNSBEUk9VR0hUIFx1MDBCNyAke3JlcG9ydC55aWVsZFBlckFjcmV9IGtjYWwvYWNyZWBcbiAgICAgICAgOiBgXHUyNjAwIEZVTEwgU1VOIFx1MDBCNyAke3JlcG9ydC55aWVsZFBlckFjcmV9IGtjYWwvYWNyZWBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlU3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5lbGFwc2VkO1xuICAgIC8vIEdlbnRsZSBzd2F5aW5nIGdyYXNzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmdyYXNzU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuZ3Jhc3NTcHJpdGVzW2ldO1xuICAgICAgaWYgKHMudmlzaWJsZSkge1xuICAgICAgICBzLnNldFJvdGF0aW9uKE1hdGguc2luKHQgKiAyLjEgKyBpICogMC44NSkgKiAwLjA0NSk7XG4gICAgICB9XG4gICAgfVxuICAgIC8vIEdlbnRsZSB6ZWJyYSBicmVhdGhpbmcvZ3JhemluZyBib2JcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuemVicmFTcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy56ZWJyYVNwcml0ZXNbaV07XG4gICAgICBpZiAocy52aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IGJhc2VZID0gdGhpcy50aWVyMlJlY3QuYm90dG9tWSAtIDI0ICsgKGkgJSAyID09PSAwID8gMCA6IC0zKTtcbiAgICAgICAgY29uc3Qgc2hha2VYID1cbiAgICAgICAgICB0aGlzLnNpbUFjdGl2ZSAmJiB0aGlzLnNpbUVsYXBzZWQgPiAwLjg1ICYmIHRoaXMuc2ltRWxhcHNlZCA8IDEuNTUgJiYgdGhpcy5jdXJyZW50UmVwb3J0Py56ZWJyYVN0YXR1cyA9PT0gJ3N0YXJ2ZSdcbiAgICAgICAgICAgID8gTWF0aC5zaW4odCAqIDQ1KSAqIDRcbiAgICAgICAgICAgIDogMDtcbiAgICAgICAgcy5zZXRZKGJhc2VZICsgTWF0aC5zaW4odCAqIDIuNiArIGkgKiAxLjIpICogMS44KTtcbiAgICAgICAgaWYgKHNoYWtlWCAhPT0gMCkgcy5zZXRSb3RhdGlvbihzaGFrZVggKiAwLjAxNSk7XG4gICAgICAgIGVsc2Ugcy5zZXRSb3RhdGlvbigwKTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gUHJvdWQgbGlvbiBicmVhdGhpbmcgYm9iXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxpb25TcHJpdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5saW9uU3ByaXRlc1tpXTtcbiAgICAgIGlmIChzLnZpc2libGUpIHtcbiAgICAgICAgY29uc3QgYmFzZVkgPSB0aGlzLnRpZXIzUmVjdC5ib3R0b21ZIC0gMjQ7XG4gICAgICAgIGNvbnN0IGhvcCA9XG4gICAgICAgICAgdGhpcy5zaW1BY3RpdmUgJiYgdGhpcy5zaW1FbGFwc2VkID4gMS43ICYmIHRoaXMuY3VycmVudFJlcG9ydD8uc3VzdGFpbmVkXG4gICAgICAgICAgICA/IE1hdGguYWJzKE1hdGguc2luKHQgKiA5ICsgaSkpICogLTZcbiAgICAgICAgICAgIDogTWF0aC5zaW4odCAqIDIuMCArIGkgKiAxLjQpICogMS41O1xuICAgICAgICBzLnNldFkoYmFzZVkgKyBob3ApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSGVhdFdpc3BzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGF3bkNoYW5jZSA9IHRoaXMuc2ltQWN0aXZlID8gMC41NSA6IDAuMjU7XG4gICAgaWYgKHRoaXMuaGVhdFdpc3BzLmxlbmd0aCA8IDM2ICYmIE1hdGgucmFuZG9tKCkgPCBzcGF3bkNoYW5jZSkge1xuICAgICAgY29uc3QgdGllcjogMSB8IDIgPSBNYXRoLnJhbmRvbSgpIDwgMC41OCA/IDEgOiAyO1xuICAgICAgY29uc3Qgc2lkZTogLTEgfCAxID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aWVyID09PSAxID8gdGhpcy50aWVyMVJlY3QgOiB0aGlzLnRpZXIyUmVjdDtcbiAgICAgIGNvbnN0IGVkZ2VYID0gcmVjdC5jeCArIHNpZGUgKiAocmVjdC50b3BXICogMC41ICsgNCk7XG4gICAgICBjb25zdCBzdGFydFkgPSByZWN0LnRvcFkgKyAxMiArIE1hdGgucmFuZG9tKCkgKiAoKHJlY3QuYm90dG9tWSAtIHJlY3QudG9wWSkgKiAwLjUpO1xuICAgICAgdGhpcy5oZWF0V2lzcHMucHVzaCh7XG4gICAgICAgIHg6IGVkZ2VYLFxuICAgICAgICB5OiBzdGFydFksXG4gICAgICAgIHZ4OiBzaWRlICogKDE2ICsgTWF0aC5yYW5kb20oKSAqIDE4KSxcbiAgICAgICAgdnk6IC0oMjQgKyBNYXRoLnJhbmRvbSgpICogMjYpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgICBzaXplOiA3ICsgTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICAgIHRpZXIsXG4gICAgICAgIHNpZGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5oZWF0V2lzcHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLmhlYXRXaXNwc1tpXTtcbiAgICAgIHcubGlmZSArPSBkdDtcbiAgICAgIHcueCArPSB3LnZ4ICogZHQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1ICsgaSkgKiAxMCAqIGR0O1xuICAgICAgdy55ICs9IHcudnkgKiBkdDtcbiAgICAgIGlmICh3LmxpZmUgPj0gdy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuaGVhdFdpc3BzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVuZXJneU9yYnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG11bHQgPSB0aGlzLnNpbUFjdGl2ZSA/IDIuNCA6IDEuMDtcbiAgICBmb3IgKGNvbnN0IG9yYiBvZiB0aGlzLmVuZXJneU9yYnMpIHtcbiAgICAgIG9yYi50ICs9IG9yYi5zcGVlZCAqIG11bHQgKiBkdDtcbiAgICAgIGlmIChvcmIudCA+IDEpIG9yYi50IC09IDE7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEdXN0TW90ZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBzcGVlZE11bHQgPSB0aGlzLmN1cnJlbnRTZWFzb24gJiYgdGhpcy5jdXJyZW50U2Vhc29uLmRyb3VnaHRQZW5hbHR5ID4gMCA/IDIuMiA6IDEuMDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueCA+IHcgKyAxMCkgbS54ID0gLTEwO1xuICAgICAgaWYgKG0ueSA8IC0xMCkgbS55ID0gaCArIDEwO1xuICAgICAgaWYgKG0ueSA+IGggKyAxMCkgbS55ID0gLTEwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGlvcmFtYSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmdmeEJhY2suY2xlYXIoKTtcbiAgICB0aGlzLmdmeFRpZXJzLmNsZWFyKCk7XG4gICAgdGhpcy5nZnhWZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IGlzRHJvdWdodCA9ICh0aGlzLmN1cnJlbnRTZWFzb24/LmRyb3VnaHRQZW5hbHR5ID8/IDApID4gMDtcblxuICAgIC8vIDEuIEF0bW9zcGhlcmljIHN1biBoYWxvICYgZHJvdWdodCBoYXplXG4gICAgY29uc3Qgc3VuWCA9IHRoaXMudGllcjNSZWN0LmN4O1xuICAgIGNvbnN0IHN1blkgPSBNYXRoLm1heCg0MCwgdGhpcy50aWVyM1JlY3QudG9wWSAtIDI2KTtcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4wNjtcbiAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKGlzRHJvdWdodCA/IDB4ZmY3MDQzIDogMHhmZmUwODIsIGlzRHJvdWdodCA/IDAuMjQgOiAwLjIyKTtcbiAgICB0aGlzLmdmeEJhY2suZmlsbENpcmNsZShzdW5YLCBzdW5ZLCA4MiAqIHB1bHNlKTtcbiAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKGlzRHJvdWdodCA/IDB4ZmZhYjQwIDogMHhmZmYzYzQsIDAuMjgpO1xuICAgIHRoaXMuZ2Z4QmFjay5maWxsQ2lyY2xlKHN1blgsIHN1blksIDQ0ICogcHVsc2UpO1xuXG4gICAgaWYgKGlzRHJvdWdodCkge1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxTdHlsZSgweGQ4NmIyOCwgMC4xNCk7XG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICB0aGlzLmdmeEJhY2suZmlsbFN0eWxlKGlzRHJvdWdodCA/IDB4ZmZjYzgwIDogMHhmZmYzYjAsIG0uYWxwaGEpO1xuICAgICAgdGhpcy5nZnhCYWNrLmZpbGxDaXJjbGUobS54LCBtLnksIG0uc2l6ZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gU2N1bHB0ZWQgMy10aWVyIHB5cmFtaWQgdGVycmFjZXMgKyBnbG93aW5nIGtjYWwgYmFyc1xuICAgIGNvbnN0IHJlcG9ydCA9IHRoaXMuY3VycmVudFJlcG9ydDtcbiAgICBjb25zdCBzaW1Cb29zdDEgPSB0aGlzLnNpbUFjdGl2ZSAmJiB0aGlzLnNpbUVsYXBzZWQgPCAwLjkgPyAxIDogMDtcbiAgICBjb25zdCBzaW1Cb29zdDIgPSB0aGlzLnNpbUFjdGl2ZSAmJiB0aGlzLnNpbUVsYXBzZWQgPj0gMC43NSAmJiB0aGlzLnNpbUVsYXBzZWQgPCAxLjcgPyAxIDogMDtcbiAgICBjb25zdCBzaW1Cb29zdDMgPSB0aGlzLnNpbUFjdGl2ZSAmJiB0aGlzLnNpbUVsYXBzZWQgPj0gMS41NSA/IDEgOiAwO1xuXG4gICAgY29uc3QgcEZpbGwgPSByZXBvcnRcbiAgICAgID8gUGhhc2VyLk1hdGguQ2xhbXAocmVwb3J0LnByb2R1Y2VyVG90YWxLY2FsIC8gTWF0aC5tYXgoMSwgKHRoaXMuY3VycmVudFNlYXNvbj8udGFyZ2V0TGlvbnMgPz8gMikgKiAxMDAwMDApLCAwLCAxKVxuICAgICAgOiAwLjY7XG4gICAgY29uc3QgekZpbGwgPSByZXBvcnQgPyBQaGFzZXIuTWF0aC5DbGFtcChyZXBvcnQuemVicmFSYXRpbywgMCwgMSkgOiAxO1xuICAgIGNvbnN0IGxGaWxsID0gcmVwb3J0ID8gUGhhc2VyLk1hdGguQ2xhbXAocmVwb3J0Lmxpb25SYXRpbywgMCwgMSkgOiAwLjY7XG5cbiAgICB0aGlzLmRyYXdQeXJhbWlkVGllcih0aGlzLnRpZXIxUmVjdCwgMHgzYjRkMjIsIDB4MmExYjBlLCByZXBvcnQ/LnByb2R1Y2VyU3RhdHVzID8/ICdvaycsIHBGaWxsLCBzaW1Cb29zdDEpO1xuICAgIHRoaXMuZHJhd1B5cmFtaWRUaWVyKHRoaXMudGllcjJSZWN0LCAweDZiNDUxZSwgMHgzNjFmMGUsIHJlcG9ydD8uemVicmFTdGF0dXMgPz8gJ29rJywgekZpbGwsIHNpbUJvb3N0Mik7XG4gICAgdGhpcy5kcmF3UHlyYW1pZFRpZXIodGhpcy50aWVyM1JlY3QsIDB4N2MzZTFkLCAweDNiMWEwYywgcmVwb3J0Py5saW9uU3RhdHVzID8/ICdvaycsIGxGaWxsLCBzaW1Cb29zdDMpO1xuXG4gICAgLy8gMy4gVXB3YXJkIDEwJSBlbmVyZ3kgdHJhbnNmZXIgY29uZHVpdHMgJiBmbG93aW5nIGdvbGRlbiBvcmJzXG4gICAgdGhpcy5kcmF3VHJhbnNmZXJDb25kdWl0KHRoaXMudGllcjFSZWN0LCB0aGlzLnRpZXIyUmVjdCwgc2ltQm9vc3QyID4gMCk7XG4gICAgdGhpcy5kcmF3VHJhbnNmZXJDb25kdWl0KHRoaXMudGllcjJSZWN0LCB0aGlzLnRpZXIzUmVjdCwgc2ltQm9vc3QzID4gMCk7XG5cbiAgICBmb3IgKGNvbnN0IG9yYiBvZiB0aGlzLmVuZXJneU9yYnMpIHtcbiAgICAgIGNvbnN0IGZyb20gPSBvcmIudGllciA9PT0gMSA/IHRoaXMudGllcjFSZWN0IDogdGhpcy50aWVyMlJlY3Q7XG4gICAgICBjb25zdCB0byA9IG9yYi50aWVyID09PSAxID8gdGhpcy50aWVyMlJlY3QgOiB0aGlzLnRpZXIzUmVjdDtcbiAgICAgIGNvbnN0IHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoZnJvbS50b3BZICsgNCwgdG8uYm90dG9tWSAtIDQsIG9yYi50KTtcbiAgICAgIGNvbnN0IHggPSBmcm9tLmN4ICsgb3JiLm9mZnNldFggKiAoMSAtIG9yYi50ICogMC40NSk7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGguc2luKG9yYi50ICogTWF0aC5QSSkgKiAodGhpcy5zaW1BY3RpdmUgPyAwLjk1IDogMC43Mik7XG4gICAgICB0aGlzLmdmeFZmeC5maWxsU3R5bGUoMHhmZmUwNjYsIGFscGhhKTtcbiAgICAgIHRoaXMuZ2Z4VmZ4LmZpbGxDaXJjbGUoeCwgeSwgb3JiLnNpemUgKiAodGhpcy5zaW1BY3RpdmUgPyAxLjM1IDogMSkpO1xuICAgIH1cblxuICAgIC8vIDQuIFJpc2luZyA5MCUgbWV0YWJvbGljIGhlYXQtc2hpbW1lciBwbHVtZXNcbiAgICBmb3IgKGNvbnN0IGh3IG9mIHRoaXMuaGVhdFdpc3BzKSB7XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IGh3LmxpZmUgLyBody5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihwcm9ncmVzcyAqIE1hdGguUEkpICogKHRoaXMuc2ltQWN0aXZlID8gMC41NSA6IDAuMzgpO1xuICAgICAgY29uc3QgcmFkaXVzID0gaHcuc2l6ZSAqICgwLjcgKyBwcm9ncmVzcyAqIDAuOSk7XG4gICAgICB0aGlzLmdmeFZmeC5maWxsU3R5bGUoMHhmZjdiMzksIGFscGhhKTtcbiAgICAgIHRoaXMuZ2Z4VmZ4LmZpbGxDaXJjbGUoaHcueCwgaHcueSwgcmFkaXVzKTtcbiAgICAgIHRoaXMuZ2Z4VmZ4LmZpbGxTdHlsZSgweGZmZDE4MCwgYWxwaGEgKiAwLjcpO1xuICAgICAgdGhpcy5nZnhWZnguZmlsbENpcmNsZShody54LCBody55IC0gcmFkaXVzICogMC4yNSwgcmFkaXVzICogMC41NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHlyYW1pZFRpZXIoXG4gICAgcmVjdDogVGllclJlY3QsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgYmFzZUNvbG9yOiBudW1iZXIsXG4gICAgc3RhdHVzOiBUaWVyU3RhdHVzLFxuICAgIGJhckZpbGw6IG51bWJlcixcbiAgICBoaWdobGlnaHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0bFggPSByZWN0LmN4IC0gcmVjdC50b3BXICogMC41O1xuICAgIGNvbnN0IHRyWCA9IHJlY3QuY3ggKyByZWN0LnRvcFcgKiAwLjU7XG4gICAgY29uc3QgYmxYID0gcmVjdC5jeCAtIHJlY3QuYm90dG9tVyAqIDAuNTtcbiAgICBjb25zdCBiclggPSByZWN0LmN4ICsgcmVjdC5ib3R0b21XICogMC41O1xuXG4gICAgLy8gRHJvcCBzaGFkb3cgdW5kZXIgdGVycmFjZVxuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFN0eWxlKDB4MWEwYzA0LCAwLjQyKTtcbiAgICB0aGlzLmdmeFRpZXJzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZ2Z4VGllcnMubW92ZVRvKHRsWCArIDYsIHJlY3QudG9wWSArIDgpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKHRyWCArIDYsIHJlY3QudG9wWSArIDgpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKGJyWCArIDYsIHJlY3QuYm90dG9tWSArIDgpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKGJsWCArIDYsIHJlY3QuYm90dG9tWSArIDgpO1xuICAgIHRoaXMuZ2Z4VGllcnMuY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5nZnhUaWVycy5maWxsUGF0aCgpO1xuXG4gICAgLy8gTWFpbiB3YXJtIHRyYXBlem9pZCBib2R5XG4gICAgdGhpcy5nZnhUaWVycy5maWxsU3R5bGUoYmFzZUNvbG9yLCAwLjg2KTtcbiAgICB0aGlzLmdmeFRpZXJzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZ2Z4VGllcnMubW92ZVRvKHRsWCwgcmVjdC50b3BZKTtcbiAgICB0aGlzLmdmeFRpZXJzLmxpbmVUbyh0clgsIHJlY3QudG9wWSk7XG4gICAgdGhpcy5nZnhUaWVycy5saW5lVG8oYnJYLCByZWN0LmJvdHRvbVkpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKGJsWCwgcmVjdC5ib3R0b21ZKTtcbiAgICB0aGlzLmdmeFRpZXJzLmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFBhdGgoKTtcblxuICAgIC8vIElubmVyIHN1bmxpdCBoYWJpdGF0IHN0cmlwXG4gICAgY29uc3QgaW5zZXQgPSA2O1xuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC42Mik7XG4gICAgdGhpcy5nZnhUaWVycy5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdmeFRpZXJzLm1vdmVUbyh0bFggKyBpbnNldCwgcmVjdC50b3BZICsgNCk7XG4gICAgdGhpcy5nZnhUaWVycy5saW5lVG8odHJYIC0gaW5zZXQsIHJlY3QudG9wWSArIDQpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKGJyWCAtIGluc2V0ICogMS40LCByZWN0LmJvdHRvbVkgLSAyNCk7XG4gICAgdGhpcy5nZnhUaWVycy5saW5lVG8oYmxYICsgaW5zZXQgKiAxLjQsIHJlY3QuYm90dG9tWSAtIDI0KTtcbiAgICB0aGlzLmdmeFRpZXJzLmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFBhdGgoKTtcblxuICAgIC8vIEdvbGRlbi9zdGF0dXMgYm9yZGVyIG91dGxpbmVcbiAgICBjb25zdCBib3JkZXJDb2xvciA9XG4gICAgICBoaWdobGlnaHQgPiAwXG4gICAgICAgID8gMHhmZmYxNzZcbiAgICAgICAgOiBzdGF0dXMgPT09ICdzdGFydmUnXG4gICAgICAgICAgPyAweGVmNTM1MFxuICAgICAgICAgIDogc3RhdHVzID09PSAnd2FybidcbiAgICAgICAgICAgID8gMHhmZmE3MjZcbiAgICAgICAgICAgIDogMHhlOGIwNDU7XG4gICAgdGhpcy5nZnhUaWVycy5saW5lU3R5bGUoaGlnaGxpZ2h0ID4gMCA/IDMuNSA6IDIuMiwgYm9yZGVyQ29sb3IsIDAuOTUpO1xuICAgIHRoaXMuZ2Z4VGllcnMuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5nZnhUaWVycy5tb3ZlVG8odGxYLCByZWN0LnRvcFkpO1xuICAgIHRoaXMuZ2Z4VGllcnMubGluZVRvKHRyWCwgcmVjdC50b3BZKTtcbiAgICB0aGlzLmdmeFRpZXJzLmxpbmVUbyhiclgsIHJlY3QuYm90dG9tWSk7XG4gICAgdGhpcy5nZnhUaWVycy5saW5lVG8oYmxYLCByZWN0LmJvdHRvbVkpO1xuICAgIHRoaXMuZ2Z4VGllcnMuY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5nZnhUaWVycy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHbG93aW5nIGtpbG9jYWxvcmllIGJhciBhbG9uZyBib3R0b20gYmV2ZWwgb2YgdGhlIHRpZXJcbiAgICBjb25zdCBiYXJXID0gcmVjdC5ib3R0b21XICogMC44NDtcbiAgICBjb25zdCBiYXJIID0gMTY7XG4gICAgY29uc3QgYmFyWCA9IHJlY3QuY3ggLSBiYXJXICogMC41O1xuICAgIGNvbnN0IGJhclkgPSByZWN0LmJvdHRvbVkgLSAyMTtcblxuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFN0eWxlKDB4MTYwYTAzLCAwLjg4KTtcbiAgICB0aGlzLmdmeFRpZXJzLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCA2KTtcblxuICAgIGNvbnN0IGdsb3dDb2xvciA9XG4gICAgICBzdGF0dXMgPT09ICdzdGFydmUnID8gMHhlNTM5MzUgOiBzdGF0dXMgPT09ICd3YXJuJyA/IDB4ZmI4YzAwIDogMHg2NmJiNmE7XG4gICAgY29uc3QgZmlsbFcgPSBNYXRoLm1heCg4LCAoYmFyVyAtIDQpICogUGhhc2VyLk1hdGguQ2xhbXAoYmFyRmlsbCwgMCwgMSkpO1xuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFN0eWxlKGdsb3dDb2xvciwgMC45Mik7XG4gICAgdGhpcy5nZnhUaWVycy5maWxsUm91bmRlZFJlY3QoYmFyWCArIDIsIGJhclkgKyAyLCBmaWxsVywgYmFySCAtIDQsIDQpO1xuXG4gICAgLy8gR2xvc3MgaGlnaGxpZ2h0IG9uIHRvcCBoYWxmIG9mIGtjYWwgYmFyXG4gICAgdGhpcy5nZnhUaWVycy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMjIpO1xuICAgIHRoaXMuZ2Z4VGllcnMuZmlsbFJvdW5kZWRSZWN0KGJhclggKyAyLCBiYXJZICsgMiwgZmlsbFcsIChiYXJIIC0gNCkgKiAwLjQ1LCAzKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYW5zZmVyQ29uZHVpdChmcm9tOiBUaWVyUmVjdCwgdG86IFRpZXJSZWN0LCBicmlnaHQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IGZyb20uY3g7XG4gICAgY29uc3QgeTEgPSBmcm9tLnRvcFkgKyAyO1xuICAgIGNvbnN0IHkyID0gdG8uYm90dG9tWSAtIDI7XG4gICAgdGhpcy5nZnhWZngubGluZVN0eWxlKGJyaWdodCA/IDUgOiAzLCBicmlnaHQgPyAweGZmZjU5ZCA6IDB4ZmZkNTRmLCBicmlnaHQgPyAwLjkgOiAwLjU1KTtcbiAgICB0aGlzLmdmeFZmeC5saW5lQmV0d2VlbihjeCwgeTEsIGN4LCB5Mik7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTZWFzb25Db25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJBU0VfS0NBTF9QRVJfQUNSRSA9IDEwMDA7XG5leHBvcnQgY29uc3QgS0NBTF9QRVJfWkVCUkEgPSAxMDAwO1xuZXhwb3J0IGNvbnN0IEtDQUxfUEVSX0xJT04gPSAxMDAwO1xuZXhwb3J0IGNvbnN0IEtDQUxfUEVSX0ZFRURfQkFMRSA9IDEwMDAwO1xuZXhwb3J0IGNvbnN0IFRSQU5TRkVSX1JBVEUgPSAwLjEwO1xuZXhwb3J0IGNvbnN0IEhFQVRfTE9TU19SQVRFID0gMC45MDtcblxuZXhwb3J0IGNvbnN0IFNFQVNPTlM6IFNlYXNvbkNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1NlYXNvbiAxIFx1MDBCNyBEYXduIFBsYWlucycsXG4gICAgc3VidGl0bGU6ICdMZWFybiB0aGUgMTAlIFJ1bGUnLFxuICAgIHRhcmdldExpb25zOiAyLFxuICAgIGRyb3VnaHRQZW5hbHR5OiAwLFxuICAgIGRyb3VnaHRMYWJlbDogJ1x1MjYwMCAxMDAlIFN1bicsXG4gICAgbWF4QWNyZXM6IDMwMCxcbiAgICBtYXhGZWVkQmFsZXM6IDEsXG4gICAgc3RhcnRBY3JlczogMTIwLFxuICAgIHN0YXJ0WmVicmFzOiAxMixcbiAgICBzdGFydExpb25zOiAyLFxuICAgIHRpcDogJzEgTGlvbiBuZWVkcyAxMCBaZWJyYXMgKDEwXHUwMEQ3KSBhbmQgMTAwIEFjcmVzIG9mIGdyYXNzICgxMDBcdTAwRDcpLiBTY2FsZSB1cCBmb3IgMiBMaW9ucyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1NlYXNvbiAyIFx1MDBCNyBQcmlkZSBHcm93dGgnLFxuICAgIHN1YnRpdGxlOiAnKzIgRXh0cmEgQXBleCBMaW9ucycsXG4gICAgdGFyZ2V0TGlvbnM6IDQsXG4gICAgZHJvdWdodFBlbmFsdHk6IDAsXG4gICAgZHJvdWdodExhYmVsOiAnXHUyNjAwIDEwMCUgU3VuJyxcbiAgICBtYXhBY3JlczogNTIwLFxuICAgIG1heEZlZWRCYWxlczogMSxcbiAgICBzdGFydEFjcmVzOiAyMDAsXG4gICAgc3RhcnRaZWJyYXM6IDIwLFxuICAgIHN0YXJ0TGlvbnM6IDQsXG4gICAgdGlwOiAnQWRkaW5nIGp1c3QgMiBleHRyYSBsaW9ucyByZXF1aXJlcyArMjAgemVicmFzICgrMjAsMDAwIGtjYWwpIGFuZCArMjAwIGFjcmVzICgrMjAwLDAwMCBrY2FsKSEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1NlYXNvbiAzIFx1MDBCNyBEcnkgSGFybWF0dGFuJyxcbiAgICBzdWJ0aXRsZTogJ01pbGQgRHJvdWdodCAoLTI1JSBZaWVsZCknLFxuICAgIHRhcmdldExpb25zOiAzLFxuICAgIGRyb3VnaHRQZW5hbHR5OiAwLjI1LFxuICAgIGRyb3VnaHRMYWJlbDogJ1x1RDgzRFx1REQyNSBEcm91Z2h0IC0yNSUnLFxuICAgIG1heEFjcmVzOiA0NDAsXG4gICAgbWF4RmVlZEJhbGVzOiAzLFxuICAgIHN0YXJ0QWNyZXM6IDMwMCxcbiAgICBzdGFydFplYnJhczogMzAsXG4gICAgc3RhcnRMaW9uczogMyxcbiAgICB0aXA6ICdEcm91Z2h0IGRyb3BzIGdyYXNzIHRvIDc1MCBrY2FsL2FjcmUhIEJ1ZmZlciB3aXRoIGV4dHJhIGFjcmVzIG9yIEVtZXJnZW5jeSBGZWVkICgrMTBrIGtjYWwvYmFsZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdTZWFzb24gNCBcdTAwQjcgR29sZGVuIE1pZ3JhdGlvbicsXG4gICAgc3VidGl0bGU6ICdMYXJnZSBQcmlkZSBBbGxvY2F0aW9uJyxcbiAgICB0YXJnZXRMaW9uczogNixcbiAgICBkcm91Z2h0UGVuYWx0eTogMCxcbiAgICBkcm91Z2h0TGFiZWw6ICdcdTI2MDAgMTAwJSBTdW4nLFxuICAgIG1heEFjcmVzOiA3MjAsXG4gICAgbWF4RmVlZEJhbGVzOiAyLFxuICAgIHN0YXJ0QWNyZXM6IDM1MCxcbiAgICBzdGFydFplYnJhczogMzUsXG4gICAgc3RhcnRMaW9uczogNixcbiAgICB0aXA6ICc2IEFwZXggTGlvbnMgZGVtYW5kIDYsMDAwIGtjYWwgXHUyMTkyIDYwLDAwMCBrY2FsIGluIHplYnJhcyBcdTIxOTIgNjAwLDAwMCBrY2FsIGluIHN1bmxpdCBncmFzcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ1NlYXNvbiA1IFx1MDBCNyBTY29yY2hpbmcgSGVhdCcsXG4gICAgc3VidGl0bGU6ICdTZXZlcmUgRHJvdWdodCAoLTQwJSBZaWVsZCknLFxuICAgIHRhcmdldExpb25zOiA0LFxuICAgIGRyb3VnaHRQZW5hbHR5OiAwLjQwLFxuICAgIGRyb3VnaHRMYWJlbDogJ1x1RDgzRFx1REQyNSBTZXZlcmUgLTQwJScsXG4gICAgbWF4QWNyZXM6IDY0MCxcbiAgICBtYXhGZWVkQmFsZXM6IDQsXG4gICAgc3RhcnRBY3JlczogNDUwLFxuICAgIHN0YXJ0WmVicmFzOiA0MCxcbiAgICBzdGFydExpb25zOiA0LFxuICAgIHRpcDogJ0F0IDYwMCBrY2FsL2FjcmUsIGV2ZW4gNjQwIGFjcmVzIG9ubHkgbWFrZSAzODRrIGtjYWwhIERlcGxveSBFbWVyZ2VuY3kgRmVlZCB0byBzdG9wIGNvbGxhcHNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU2Vhc29uIDYgXHUwMEI3IEFwZXggU2FuY3R1YXJ5JyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBSZXNlcnZlIENoYWxsZW5nZScsXG4gICAgdGFyZ2V0TGlvbnM6IDcsXG4gICAgZHJvdWdodFBlbmFsdHk6IDAuMzAsXG4gICAgZHJvdWdodExhYmVsOiAnXHVEODNEXHVERDI1IERyb3VnaHQgLTMwJScsXG4gICAgbWF4QWNyZXM6IDk2MCxcbiAgICBtYXhGZWVkQmFsZXM6IDUsXG4gICAgc3RhcnRBY3JlczogNjAwLFxuICAgIHN0YXJ0WmVicmFzOiA1NSxcbiAgICBzdGFydExpb25zOiA3LFxuICAgIHRpcDogJzcgTGlvbnMgbmVlZCA3MDAsMDAwIHByb2R1Y2VyIGtjYWwgYXQgNzAwIGtjYWwvYWNyZS4gQ29tYmluZSBsYW5kICsgRW1lcmdlbmN5IEZlZWQgd2lzZWx5IScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7XG4gIEJBU0VfS0NBTF9QRVJfQUNSRSxcbiAgSEVBVF9MT1NTX1JBVEUsXG4gIEtDQUxfUEVSX0ZFRURfQkFMRSxcbiAgS0NBTF9QRVJfTElPTixcbiAgS0NBTF9QRVJfWkVCUkEsXG4gIFRSQU5TRkVSX1JBVEUsXG59IGZyb20gJy4vc2Vhc29ucyc7XG5pbXBvcnQgeyBFbmVyZ3lSZXBvcnQsIFNlYXNvbkNvbmZpZywgVGllclN0YXR1cywgVHJvcGhpY0FsbG9jYXRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQWxsb2NhdGlvbihcbiAgc2Vhc29uOiBTZWFzb25Db25maWcsXG4gIGFsbG9jOiBUcm9waGljQWxsb2NhdGlvblxuKTogRW5lcmd5UmVwb3J0IHtcbiAgY29uc3QgeWllbGRQZXJBY3JlID0gTWF0aC5yb3VuZChCQVNFX0tDQUxfUEVSX0FDUkUgKiAoMSAtIHNlYXNvbi5kcm91Z2h0UGVuYWx0eSkpO1xuICBjb25zdCBncmFzc0Jhc2VLY2FsID0gYWxsb2MuYWNyZXMgKiB5aWVsZFBlckFjcmU7XG4gIGNvbnN0IGZlZWRCb251c0tjYWwgPSBhbGxvYy5mZWVkQmFsZXMgKiBLQ0FMX1BFUl9GRUVEX0JBTEU7XG4gIGNvbnN0IHByb2R1Y2VyVG90YWxLY2FsID0gZ3Jhc3NCYXNlS2NhbCArIGZlZWRCb251c0tjYWw7XG4gIGNvbnN0IHByb2R1Y2VySGVhdExvc3MgPSBNYXRoLnJvdW5kKHByb2R1Y2VyVG90YWxLY2FsICogSEVBVF9MT1NTX1JBVEUpO1xuXG4gIGNvbnN0IHplYnJhQXZhaWxhYmxlS2NhbCA9IE1hdGgucm91bmQocHJvZHVjZXJUb3RhbEtjYWwgKiBUUkFOU0ZFUl9SQVRFKTtcbiAgY29uc3QgemVicmFSZXF1aXJlZEtjYWwgPSBhbGxvYy56ZWJyYXMgKiBLQ0FMX1BFUl9aRUJSQTtcbiAgY29uc3QgemVicmFGZWRLY2FsID0gTWF0aC5taW4oemVicmFBdmFpbGFibGVLY2FsLCB6ZWJyYVJlcXVpcmVkS2NhbCk7XG4gIGNvbnN0IHplYnJhSGVhdExvc3MgPSBNYXRoLnJvdW5kKHplYnJhRmVkS2NhbCAqIEhFQVRfTE9TU19SQVRFKTtcbiAgY29uc3QgemVicmFSYXRpbyA9IHplYnJhUmVxdWlyZWRLY2FsID4gMCA/IHplYnJhQXZhaWxhYmxlS2NhbCAvIHplYnJhUmVxdWlyZWRLY2FsIDogMTtcblxuICBjb25zdCBsaW9uQXZhaWxhYmxlS2NhbCA9IE1hdGgucm91bmQoemVicmFGZWRLY2FsICogVFJBTlNGRVJfUkFURSk7XG4gIGNvbnN0IGxpb25SZXF1aXJlZEtjYWwgPSBhbGxvYy5saW9ucyAqIEtDQUxfUEVSX0xJT047XG4gIGNvbnN0IGxpb25SYXRpbyA9IGxpb25SZXF1aXJlZEtjYWwgPiAwID8gbGlvbkF2YWlsYWJsZUtjYWwgLyBsaW9uUmVxdWlyZWRLY2FsIDogMTtcblxuICBjb25zdCB6ZWJyYVN0YXJ2aW5nID0gYWxsb2MuemVicmFzID4gMCAmJiB6ZWJyYUF2YWlsYWJsZUtjYWwgPCB6ZWJyYVJlcXVpcmVkS2NhbDtcbiAgY29uc3QgbGlvblN0YXJ2aW5nID0gYWxsb2MubGlvbnMgPiAwICYmIGxpb25BdmFpbGFibGVLY2FsIDwgbGlvblJlcXVpcmVkS2NhbDtcbiAgY29uc3QgcXVvdGFNZXQgPSBhbGxvYy5saW9ucyA+PSBzZWFzb24udGFyZ2V0TGlvbnM7XG4gIGNvbnN0IG92ZXJCdWRnZXQgPSBhbGxvYy5hY3JlcyA+IHNlYXNvbi5tYXhBY3JlcyB8fCBhbGxvYy5mZWVkQmFsZXMgPiBzZWFzb24ubWF4RmVlZEJhbGVzO1xuXG4gIGNvbnN0IHplYnJhU3RhdHVzOiBUaWVyU3RhdHVzID0gemVicmFTdGFydmluZ1xuICAgID8gJ3N0YXJ2ZSdcbiAgICA6IHplYnJhUmF0aW8gPCAxLjA1XG4gICAgICA/ICdvaydcbiAgICAgIDogJ29rJztcblxuICBjb25zdCBsaW9uU3RhdHVzOiBUaWVyU3RhdHVzID1cbiAgICAhcXVvdGFNZXQgfHwgbGlvblN0YXJ2aW5nID8gJ3N0YXJ2ZScgOiAnb2snO1xuXG4gIGNvbnN0IG5lZWRlZFByb2R1Y2VyRm9yVGFyZ2V0ID0gc2Vhc29uLnRhcmdldExpb25zICogMTAwICogS0NBTF9QRVJfTElPTjtcbiAgY29uc3QgcHJvZHVjZXJTdGF0dXM6IFRpZXJTdGF0dXMgPVxuICAgIG92ZXJCdWRnZXQgfHwgcHJvZHVjZXJUb3RhbEtjYWwgPCBuZWVkZWRQcm9kdWNlckZvclRhcmdldFxuICAgICAgPyAnc3RhcnZlJ1xuICAgICAgOiBzZWFzb24uZHJvdWdodFBlbmFsdHkgPiAwICYmIHByb2R1Y2VyVG90YWxLY2FsIDwgbmVlZGVkUHJvZHVjZXJGb3JUYXJnZXQgKiAxLjA1XG4gICAgICAgID8gJ3dhcm4nXG4gICAgICAgIDogJ29rJztcblxuICBjb25zdCBjYXNjYWRpbmdDb2xsYXBzZSA9IHplYnJhU3RhcnZpbmcgfHwgbGlvblN0YXJ2aW5nO1xuICBjb25zdCBzdXN0YWluZWQgPSBxdW90YU1ldCAmJiAhY2FzY2FkaW5nQ29sbGFwc2UgJiYgIW92ZXJCdWRnZXQ7XG5cbiAgbGV0IGNvbGxhcHNlUmVhc29uID0gJyc7XG4gIGlmIChvdmVyQnVkZ2V0KSB7XG4gICAgY29sbGFwc2VSZWFzb24gPSBgUmVzZXJ2ZSBidWRnZXQgZXhjZWVkZWQhIFN0YXkgd2l0aGluICR7c2Vhc29uLm1heEFjcmVzfSBhY3JlcyBhbmQgJHtzZWFzb24ubWF4RmVlZEJhbGVzfSBmZWVkIGJhbGVzLmA7XG4gIH0gZWxzZSBpZiAoIXF1b3RhTWV0KSB7XG4gICAgY29sbGFwc2VSZWFzb24gPSBgUHJpZGUgcXVvdGEgdW5tZXQ6IGFsbG9jYXRlIGF0IGxlYXN0ICR7c2Vhc29uLnRhcmdldExpb25zfSBBcGV4IExpb25zIGZvciB0aGlzIHNlYXNvbi5gO1xuICB9IGVsc2UgaWYgKHplYnJhU3RhcnZpbmcgJiYgbGlvblN0YXJ2aW5nKSB7XG4gICAgY29sbGFwc2VSZWFzb24gPSBgQ2FzY2FkaW5nIGNvbGxhcHNlISBHcmFzcyBvbmx5IHRyYW5zZmVycyAke2Zvcm1hdEtjYWwoemVicmFBdmFpbGFibGVLY2FsKX0gKDEwJSkgdG8gJHthbGxvYy56ZWJyYXN9IHplYnJhcyBuZWVkaW5nICR7Zm9ybWF0S2NhbCh6ZWJyYVJlcXVpcmVkS2NhbCl9LCBzdGFydmluZyB0aGUgbGlvbnMgdG9vLmA7XG4gIH0gZWxzZSBpZiAoemVicmFTdGFydmluZykge1xuICAgIGNvbGxhcHNlUmVhc29uID0gYFplYnJhIGhlcmQgc3RhcnZlZCEgUHJvZHVjZXJzIHRyYW5zZmVyICR7Zm9ybWF0S2NhbCh6ZWJyYUF2YWlsYWJsZUtjYWwpfSwgYnV0ICR7YWxsb2MuemVicmFzfSB6ZWJyYXMgbmVlZCAke2Zvcm1hdEtjYWwoemVicmFSZXF1aXJlZEtjYWwpfS4gQWRkIG1vcmUgc3VubGl0IGdyYXNzIG9yIGVtZXJnZW5jeSBmZWVkLmA7XG4gIH0gZWxzZSBpZiAobGlvblN0YXJ2aW5nKSB7XG4gICAgY29sbGFwc2VSZWFzb24gPSBgTGlvbiBwcmlkZSBzdGFydmVkISAke2FsbG9jLnplYnJhc30gemVicmFzIG9ubHkgdHJhbnNmZXIgJHtmb3JtYXRLY2FsKGxpb25BdmFpbGFibGVLY2FsKX0gKDEwJSkgdG8gJHthbGxvYy5saW9uc30gbGlvbnMgbmVlZGluZyAke2Zvcm1hdEtjYWwobGlvblJlcXVpcmVkS2NhbCl9LiBFYWNoIGxpb24gbmVlZHMgMTAgemVicmFzIWA7XG4gIH1cblxuICBsZXQgc3RhcnMgPSAwO1xuICBsZXQgc2NvcmVFYXJuZWQgPSAwO1xuICBpZiAoc3VzdGFpbmVkKSB7XG4gICAgLy8gRWZmaWNpZW5jeSBzY29yaW5nOiByZXdhcmQgc3RheWluZyBjbG9zZSB0byBvcHRpbWFsIGJpb21hc3Mgd2l0aG91dCBodWdlIHdhc3RlXG4gICAgY29uc3Qgb3B0aW1hbFByb2R1Y2VyID0gc2Vhc29uLnRhcmdldExpb25zICogMTAwMDAwO1xuICAgIGNvbnN0IHdhc3RlUmF0aW8gPSBwcm9kdWNlclRvdGFsS2NhbCAvIE1hdGgubWF4KDEsIG9wdGltYWxQcm9kdWNlcik7XG4gICAgaWYgKHdhc3RlUmF0aW8gPD0gMS4xNSAmJiBhbGxvYy56ZWJyYXMgPD0gc2Vhc29uLnRhcmdldExpb25zICogMTEpIHtcbiAgICAgIHN0YXJzID0gMztcbiAgICAgIHNjb3JlRWFybmVkID0gMzAwICsgc2Vhc29uLmlkICogNTA7XG4gICAgfSBlbHNlIGlmICh3YXN0ZVJhdGlvIDw9IDEuMzUpIHtcbiAgICAgIHN0YXJzID0gMjtcbiAgICAgIHNjb3JlRWFybmVkID0gMjAwICsgc2Vhc29uLmlkICogMzU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJzID0gMTtcbiAgICAgIHNjb3JlRWFybmVkID0gMTIwICsgc2Vhc29uLmlkICogMjA7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICB5aWVsZFBlckFjcmUsXG4gICAgZ3Jhc3NCYXNlS2NhbCxcbiAgICBmZWVkQm9udXNLY2FsLFxuICAgIHByb2R1Y2VyVG90YWxLY2FsLFxuICAgIHByb2R1Y2VySGVhdExvc3MsXG4gICAgemVicmFBdmFpbGFibGVLY2FsLFxuICAgIHplYnJhUmVxdWlyZWRLY2FsLFxuICAgIHplYnJhRmVkS2NhbCxcbiAgICB6ZWJyYUhlYXRMb3NzLFxuICAgIHplYnJhUmF0aW8sXG4gICAgemVicmFTdGF0dXMsXG4gICAgbGlvbkF2YWlsYWJsZUtjYWwsXG4gICAgbGlvblJlcXVpcmVkS2NhbCxcbiAgICBsaW9uUmF0aW8sXG4gICAgbGlvblN0YXR1cyxcbiAgICBwcm9kdWNlclN0YXR1cyxcbiAgICBxdW90YU1ldCxcbiAgICBvdmVyQnVkZ2V0LFxuICAgIHN1c3RhaW5lZCxcbiAgICBjYXNjYWRpbmdDb2xsYXBzZSxcbiAgICBjb2xsYXBzZVJlYXNvbixcbiAgICBzdGFycyxcbiAgICBzY29yZUVhcm5lZCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEtjYWwodmFsOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAodmFsID49IDFfMDAwXzAwMCkge1xuICAgIHJldHVybiBgJHsodmFsIC8gMV8wMDBfMDAwKS50b0ZpeGVkKDIpfU0ga2NhbGA7XG4gIH1cbiAgaWYgKHZhbCA+PSAxMF8wMDApIHtcbiAgICBjb25zdCBrID0gdmFsIC8gMTAwMDtcbiAgICByZXR1cm4gYCR7TnVtYmVyLmlzSW50ZWdlcihrKSA/IGsgOiBrLnRvRml4ZWQoMSl9ayBrY2FsYDtcbiAgfVxuICByZXR1cm4gYCR7dmFsLnRvTG9jYWxlU3RyaW5nKCdlbi1VUycpfSBrY2FsYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdEtjYWxTaG9ydCh2YWw6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICh2YWwgPj0gMV8wMDBfMDAwKSByZXR1cm4gYCR7KHZhbCAvIDFfMDAwXzAwMCkudG9GaXhlZCgxKX1NYDtcbiAgaWYgKHZhbCA+PSAxMDAwKSB7XG4gICAgY29uc3QgayA9IHZhbCAvIDEwMDA7XG4gICAgcmV0dXJuIGAke051bWJlci5pc0ludGVnZXIoaykgPyBrIDogay50b0ZpeGVkKDEpfWtgO1xuICB9XG4gIHJldHVybiBgJHt2YWx9YDtcbn1cbiIsICJpbXBvcnQgeyBmb3JtYXRLY2FsLCBmb3JtYXRLY2FsU2hvcnQgfSBmcm9tICcuL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgRW5lcmd5UmVwb3J0LCBHYW1lU2NyZWVuLCBTZWFzb25Db25maWcsIFRyb3BoaWNBbGxvY2F0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlIYW5kbGVycyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uQWRqdXN0OiAodGllcjogJ2FjcmVzJyB8ICd6ZWJyYXMnIHwgJ2xpb25zJyB8ICdmZWVkQmFsZXMnLCBkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblJ1blNlYXNvbjogKCkgPT4gdm9pZDtcbiAgb25SZXRyeTogKCkgPT4gdm9pZDtcbiAgb25OZXh0U2Vhc29uOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICBwcml2YXRlIHBsYXlXb3Jrc3BhY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheS13b3Jrc3BhY2UnKSE7XG4gIHByaXZhdGUgYm90dG9tU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLXN0cmlwJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHJlc3VsdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ3VpZGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBodWRTZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlYXNvbicpITtcbiAgcHJpdmF0ZSBodWRXZWF0aGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13ZWF0aGVyJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuR3VpZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ1ZGdldExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1ZGdldC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBjYXJkTGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FyZC1saW9ucycpITtcbiAgcHJpdmF0ZSBjYXJkWmVicmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtemVicmFzJykhO1xuICBwcml2YXRlIGNhcmRHcmFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXJkLWdyYXNzJykhO1xuICBwcml2YXRlIGNhcmRGZWVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmQtZmVlZCcpITtcblxuICBwcml2YXRlIHZhbExpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1saW9ucycpITtcbiAgcHJpdmF0ZSBuZWVkTGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmVlZC1saW9ucycpITtcbiAgcHJpdmF0ZSBhdmFpbExpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2F2YWlsLWxpb25zJykhO1xuXG4gIHByaXZhdGUgdmFsWmVicmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC16ZWJyYXMnKSE7XG4gIHByaXZhdGUgbmVlZFplYnJhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduZWVkLXplYnJhcycpITtcbiAgcHJpdmF0ZSBhdmFpbFplYnJhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhdmFpbC16ZWJyYXMnKSE7XG5cbiAgcHJpdmF0ZSB2YWxHcmFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZ3Jhc3MnKSE7XG4gIHByaXZhdGUgeWllbGRHcmFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd5aWVsZC1ncmFzcycpITtcbiAgcHJpdmF0ZSB0b3RhbEdyYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvdGFsLWdyYXNzJykhO1xuXG4gIHByaXZhdGUgdmFsRmVlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZmVlZCcpITtcbiAgcHJpdmF0ZSBib251c0ZlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm9udXMtZmVlZCcpITtcblxuICBwcml2YXRlIG1hdGhTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYXRoLXN0cmlwJykhO1xuICBwcml2YXRlIG9iamVjdGl2ZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb2JqZWN0aXZlLXRleHQnKSE7XG4gIHByaXZhdGUgYnRuUnVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy10aXRsZScpITtcbiAgcHJpdmF0ZSByZXNTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc3RhcnMnKSE7XG4gIHByaXZhdGUgcmVzQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtYm9keScpITtcbiAgcHJpdmF0ZSByZXNHcmFzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtZ3Jhc3MnKSE7XG4gIHByaXZhdGUgcmVzWmVicmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy16ZWJyYXMnKSE7XG4gIHByaXZhdGUgcmVzTGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWxpb25zJykhO1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVUlIYW5kbGVycykge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBoYW5kbGVycy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUnVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlcnMub25SdW5TZWFzb24oKSk7XG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZXJzLm9uUmV0cnkoKSk7XG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gaGFuZGxlcnMub25OZXh0U2Vhc29uKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNsb3NlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZ3VpZGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuZ3VpZGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29uc3Qgc3RlcEJ1dHRvbnMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnN0ZXAtYnRuJyk7XG4gICAgc3RlcEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHRpZXJSYXcgPSBidG4uZGF0YXNldC50aWVyO1xuICAgICAgICBjb25zdCBkZWx0YSA9IE51bWJlcihidG4uZGF0YXNldC5kZWx0YSB8fCAnMCcpO1xuICAgICAgICBpZiAodGllclJhdyA9PT0gJ2dyYXNzJykgaGFuZGxlcnMub25BZGp1c3QoJ2FjcmVzJywgZGVsdGEpO1xuICAgICAgICBlbHNlIGlmICh0aWVyUmF3ID09PSAnemVicmFzJykgaGFuZGxlcnMub25BZGp1c3QoJ3plYnJhcycsIGRlbHRhKTtcbiAgICAgICAgZWxzZSBpZiAodGllclJhdyA9PT0gJ2xpb25zJykgaGFuZGxlcnMub25BZGp1c3QoJ2xpb25zJywgZGVsdGEpO1xuICAgICAgICBlbHNlIGlmICh0aWVyUmF3ID09PSAnZmVlZCcpIGhhbmRsZXJzLm9uQWRqdXN0KCdmZWVkQmFsZXMnLCBkZWx0YSk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIEF1ZGlvJztcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgc2NyZWVuOiBHYW1lU2NyZWVuLFxuICAgIHNlYXNvbjogU2Vhc29uQ29uZmlnLFxuICAgIGFsbG9jOiBUcm9waGljQWxsb2NhdGlvbixcbiAgICByZXBvcnQ6IEVuZXJneVJlcG9ydCxcbiAgICBzY29yZTogbnVtYmVyLFxuICAgIGlzTGFzdFNlYXNvbjogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gc2NyZWVuID09PSAndGl0bGUnO1xuICAgIGNvbnN0IGlzU2ltID0gc2NyZWVuID09PSAnc2ltdWxhdGluZyc7XG4gICAgY29uc3QgaXNSZXN1bHQgPSBzY3JlZW4gPT09ICdyZXN1bHQnIHx8IHNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLnBsYXlXb3Jrc3BhY2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5ib3R0b21TdHJpcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUmVzdWx0KTtcblxuICAgIHRoaXMuaHVkU2Vhc29uLnRleHRDb250ZW50ID0gc2Vhc29uLm5hbWU7XG4gICAgdGhpcy5odWRXZWF0aGVyLnRleHRDb250ZW50ID0gc2Vhc29uLmRyb3VnaHRMYWJlbDtcbiAgICB0aGlzLmh1ZFdlYXRoZXIuY2xhc3NMaXN0LnRvZ2dsZSgnZHJvdWdodCcsIHNlYXNvbi5kcm91Z2h0UGVuYWx0eSA+IDApO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBzY29yZS50b0xvY2FsZVN0cmluZygnZW4tVVMnKTtcblxuICAgIHRoaXMuYnVkZ2V0TGFiZWwudGV4dENvbnRlbnQgPSBgJHthbGxvYy5hY3Jlc30gLyAke3NlYXNvbi5tYXhBY3Jlc30gYWNgO1xuICAgIHRoaXMuYnVkZ2V0TGFiZWwuY2xhc3NMaXN0LnRvZ2dsZSgnb3ZlcicsIGFsbG9jLmFjcmVzID4gc2Vhc29uLm1heEFjcmVzKTtcblxuICAgIC8vIExpb25zIGNhcmRcbiAgICB0aGlzLnZhbExpb25zLnRleHRDb250ZW50ID0gYCR7YWxsb2MubGlvbnN9IC8gJHtzZWFzb24udGFyZ2V0TGlvbnN9IGdvYWxgO1xuICAgIHRoaXMubmVlZExpb25zLnRleHRDb250ZW50ID0gZm9ybWF0S2NhbFNob3J0KHJlcG9ydC5saW9uUmVxdWlyZWRLY2FsKTtcbiAgICB0aGlzLmF2YWlsTGlvbnMudGV4dENvbnRlbnQgPSBmb3JtYXRLY2FsKHJlcG9ydC5saW9uQXZhaWxhYmxlS2NhbCk7XG4gICAgdGhpcy5zZXRDYXJkU3RhdHVzKHRoaXMuY2FyZExpb25zLCByZXBvcnQubGlvblN0YXR1cyk7XG5cbiAgICAvLyBaZWJyYXMgY2FyZFxuICAgIHRoaXMudmFsWmVicmFzLnRleHRDb250ZW50ID0gYCR7YWxsb2MuemVicmFzfWA7XG4gICAgdGhpcy5uZWVkWmVicmFzLnRleHRDb250ZW50ID0gZm9ybWF0S2NhbFNob3J0KHJlcG9ydC56ZWJyYVJlcXVpcmVkS2NhbCk7XG4gICAgdGhpcy5hdmFpbFplYnJhcy50ZXh0Q29udGVudCA9IGZvcm1hdEtjYWwocmVwb3J0LnplYnJhQXZhaWxhYmxlS2NhbCk7XG4gICAgdGhpcy5zZXRDYXJkU3RhdHVzKHRoaXMuY2FyZFplYnJhcywgcmVwb3J0LnplYnJhU3RhdHVzKTtcblxuICAgIC8vIEdyYXNzIGNhcmRcbiAgICB0aGlzLnZhbEdyYXNzLnRleHRDb250ZW50ID0gYCR7YWxsb2MuYWNyZXN9IGFjYDtcbiAgICB0aGlzLnlpZWxkR3Jhc3MudGV4dENvbnRlbnQgPSBgJHtyZXBvcnQueWllbGRQZXJBY3JlfS9hY2A7XG4gICAgdGhpcy50b3RhbEdyYXNzLnRleHRDb250ZW50ID0gZm9ybWF0S2NhbChyZXBvcnQucHJvZHVjZXJUb3RhbEtjYWwpO1xuICAgIHRoaXMuc2V0Q2FyZFN0YXR1cyh0aGlzLmNhcmRHcmFzcywgcmVwb3J0LnByb2R1Y2VyU3RhdHVzKTtcblxuICAgIC8vIEZlZWQgY2FyZFxuICAgIHRoaXMudmFsRmVlZC50ZXh0Q29udGVudCA9IGAke2FsbG9jLmZlZWRCYWxlc30gLyAke3NlYXNvbi5tYXhGZWVkQmFsZXN9YDtcbiAgICB0aGlzLmJvbnVzRmVlZC50ZXh0Q29udGVudCA9IGArJHtmb3JtYXRLY2FsKHJlcG9ydC5mZWVkQm9udXNLY2FsKX1gO1xuICAgIHRoaXMuY2FyZEZlZWQuY2xhc3NMaXN0LnRvZ2dsZSgnc3RhdHVzLW9rJywgYWxsb2MuZmVlZEJhbGVzID4gMCk7XG5cbiAgICAvLyBMaXZlIDEwJSBtYXRoIGNoYWluXG4gICAgdGhpcy5tYXRoU3RyaXAudGV4dENvbnRlbnQgPSBgJHtmb3JtYXRLY2FsU2hvcnQocmVwb3J0LnByb2R1Y2VyVG90YWxLY2FsKX0gXHUwMEQ3IDEwJSBcdTIxOTIgJHtmb3JtYXRLY2FsU2hvcnQocmVwb3J0LnplYnJhQXZhaWxhYmxlS2NhbCl9IFx1MDBENyAxMCUgXHUyMTkyICR7Zm9ybWF0S2NhbFNob3J0KHJlcG9ydC5saW9uQXZhaWxhYmxlS2NhbCl9IGtjYWxgO1xuXG4gICAgdGhpcy5vYmplY3RpdmVUZXh0LmlubmVySFRNTCA9IGA8c3Ryb25nPiR7c2Vhc29uLnN1YnRpdGxlfTo8L3N0cm9uZz4gJHtzZWFzb24udGlwfWA7XG5cbiAgICB0aGlzLmJ0blJ1bi5kaXNhYmxlZCA9IGlzU2ltO1xuICAgIHRoaXMuYnRuUnVuLnRleHRDb250ZW50ID0gaXNTaW0gPyAnXHUyM0YzIFNJTVVMQVRJTkcuLi4nIDogJ1x1MjVCNiBSVU4gU0VBU09OJztcblxuICAgIGlmIChpc1Jlc3VsdCkge1xuICAgICAgdGhpcy5yZXNHcmFzcy50ZXh0Q29udGVudCA9IGZvcm1hdEtjYWwocmVwb3J0LnByb2R1Y2VyVG90YWxLY2FsKTtcbiAgICAgIHRoaXMucmVzWmVicmFzLnRleHRDb250ZW50ID0gZm9ybWF0S2NhbChyZXBvcnQuemVicmFBdmFpbGFibGVLY2FsKTtcbiAgICAgIHRoaXMucmVzTGlvbnMudGV4dENvbnRlbnQgPSBmb3JtYXRLY2FsKHJlcG9ydC5saW9uQXZhaWxhYmxlS2NhbCk7XG5cbiAgICAgIGlmIChyZXBvcnQuc3VzdGFpbmVkKSB7XG4gICAgICAgIHRoaXMucmVzVGl0bGUudGV4dENvbnRlbnQgPSBpc0xhc3RTZWFzb24gPyAnU2FuY3R1YXJ5IE1hc3RlcmVkIScgOiBgJHtzZWFzb24ubmFtZX0gU3VzdGFpbmVkIWA7XG4gICAgICAgIHRoaXMucmVzU3RhcnMudGV4dENvbnRlbnQgPSAnXHUyNjA1Jy5yZXBlYXQocmVwb3J0LnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gcmVwb3J0LnN0YXJzKTtcbiAgICAgICAgdGhpcy5yZXNTdGFycy5zdHlsZS5jb2xvciA9ICcjZmZkNTRmJztcbiAgICAgICAgdGhpcy5yZXNCb2R5LnRleHRDb250ZW50ID0gaXNMYXN0U2Vhc29uXG4gICAgICAgICAgPyBgT3V0c3RhbmRpbmcgUmVzZXJ2ZSBEaXJlY3RvciEgWW91IHN1c3RhaW5lZCBhbGwgJHthbGxvYy5saW9uc30gYXBleCBsaW9ucyB0aHJvdWdoIGRyb3VnaHQgYW5kIDkwJSBoZWF0IGxvc3MgKCske3JlcG9ydC5zY29yZUVhcm5lZH0gcHRzKS5gXG4gICAgICAgICAgOiBgUHJpZGUgdGhyaXZlZCEgJHtmb3JtYXRLY2FsKHJlcG9ydC5wcm9kdWNlclRvdGFsS2NhbCl9IG9mIGdyYXNzIHRyYW5zZmVycmVkIDEwJSB0byAke2FsbG9jLnplYnJhc30gemVicmFzIGFuZCAxJSB0byAke2FsbG9jLmxpb25zfSBsaW9ucyAoKyR7cmVwb3J0LnNjb3JlRWFybmVkfSBwdHMpLmA7XG4gICAgICAgIHRoaXMuYnRuTmV4dC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5idG5OZXh0LnRleHRDb250ZW50ID0gaXNMYXN0U2Vhc29uID8gJ1BsYXkgQWdhaW4gXHUyMUJCJyA6ICdOZXh0IFNlYXNvbiBcdTIxOTInO1xuICAgICAgICB0aGlzLmJ0blJldHJ5LnRleHRDb250ZW50ID0gJ1JlcGxheSBTZWFzb24nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXNUaXRsZS50ZXh0Q29udGVudCA9ICdDYXNjYWRpbmcgQ29sbGFwc2UhJztcbiAgICAgICAgdGhpcy5yZXNTdGFycy50ZXh0Q29udGVudCA9ICdcdTI2QTAgVFJPUEhJQyBERUZJQ0lUJztcbiAgICAgICAgdGhpcy5yZXNTdGFycy5zdHlsZS5jb2xvciA9ICcjZmY4YTgwJztcbiAgICAgICAgdGhpcy5yZXNCb2R5LnRleHRDb250ZW50ID0gcmVwb3J0LmNvbGxhcHNlUmVhc29uO1xuICAgICAgICB0aGlzLmJ0bk5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuYnRuUmV0cnkudGV4dENvbnRlbnQgPSAnQWRqdXN0IEFsbG9jYXRpb24nO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0Q2FyZFN0YXR1cyhlbDogSFRNTEVsZW1lbnQsIHN0YXR1czogJ29rJyB8ICd3YXJuJyB8ICdzdGFydmUnKTogdm9pZCB7XG4gICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnc3RhdHVzLW9rJywgJ3N0YXR1cy13YXJuJywgJ3N0YXR1cy1zdGFydmUnKTtcbiAgICBlbC5jbGFzc0xpc3QuYWRkKGBzdGF0dXMtJHtzdGF0dXN9YCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE1BQU07QUFHWCxpQkFBSyxhQUFhO0FBR2xCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGtCQUFNLFdBQVcsR0FBRztBQUdwQixnQkFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FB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LEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssTUFBTSxrQkFBa0IsRUFBRTtBQUFBLFVBQ2pDO0FBQ0EsaUJBQU8sUUFBUSxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxXQUFXLE1BQU0sTUFBTSxjQUFjO0FBQUEsUUFDNUM7QUFBQSxRQUNBLFFBQVEsTUFBTTtBQUNaLGVBQUssV0FBVyxNQUFNLE9BQU8sY0FBYztBQUFBLFFBQzdDO0FBQUEsUUFDQSxlQUFlLENBQUMsWUFBWSxLQUFLLGNBQWMsT0FBTztBQUFBLFFBQ3RELFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUNoQyxXQUFXLE1BQU0sS0FBSyxVQUFVO0FBQUEsTUFDbEM7QUFDQSxhQUFPLE9BQU87QUFBQSxJQUNoQjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLGFBQWEsSUFBSSxzQkFBc0I7QUFDN0MsT0FBSyxXQUFXLEtBQUs7IiwKICAibmFtZXMiOiBbIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
