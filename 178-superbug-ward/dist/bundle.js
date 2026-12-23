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

  // ../tmp/pf-build-phaser-shim-ffN3c9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ffN3c9/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_FILES = {
    pipette_dose: { src: "assets/audio/pipette_dose.wav", volume: 0.55 },
    plate_cured: { src: "assets/audio/plate_cured.wav", volume: 0.65 },
    incomplete_warn: { src: "assets/audio/incomplete_warn.wav", volume: 0.6 },
    mutation_warn: { src: "assets/audio/mutation_warn.wav", volume: 0.5 },
    uv_sterilize: { src: "assets/audio/uv_sterilize.wav", volume: 0.6 },
    outbreak_alarm: { src: "assets/audio/outbreak_alarm.wav", volume: 0.65 },
    ui_click: { src: "assets/audio/ui_click.wav", volume: 0.45 }
  };
  var SoundManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_clinic.mp3"],
        loop: true,
        volume: 0.28,
        preload: true
      });
      Object.keys(SFX_FILES).forEach((key) => {
        const cfg = SFX_FILES[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.volume,
          preload: true
        });
      });
    }
    unlockAndStartBgm() {
      if (!this.bgm) this.init();
      this.unlocked = true;
      if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
        import_howler.Howler.ctx.resume().catch(() => {
        });
      }
      if (!this.bgmStarted && this.bgm) {
        this.bgmStarted = true;
        if (!this.bgm.playing()) {
          this.bgm.play();
        }
      }
    }
    play(key) {
      if (this.muted || !this.unlocked) return;
      const sound = this.sfx[key];
      if (sound) {
        sound.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/config.ts
  var STRAINS = {
    alpha: {
      id: "alpha",
      name: "Cocci-\u03B1",
      code: "\u03B1",
      targetDrug: "penicillin",
      accentHex: "#38e8ff",
      growthRate: 1
    },
    beta: {
      id: "beta",
      name: "Bacilli-\u03B2",
      code: "\u03B2",
      targetDrug: "macrolide",
      accentHex: "#4ade80",
      growthRate: 1.05
    },
    gamma: {
      id: "gamma",
      name: "Spirilla-\u03B3",
      code: "\u03B3",
      targetDrug: "fluoroquin",
      accentHex: "#c084fc",
      growthRate: 1.1
    }
  };
  var ANTIBIOTICS = {
    penicillin: {
      id: "penicillin",
      name: "Penicillin-G",
      shortName: "PEN-G",
      targetStrain: "alpha",
      targetLabel: "Targets \u03B1",
      accentHex: "#38e8ff",
      accentInt: 3729663,
      courseDuration: 7.2,
      mutationMultiplier: 1,
      broadSpectrum: false,
      description: "Narrow-spectrum \u03B2-lactam. Cleanly clears Cocci-\u03B1 when completed."
    },
    macrolide: {
      id: "macrolide",
      name: "Macrolide-X",
      shortName: "MAC-X",
      targetStrain: "beta",
      targetLabel: "Targets \u03B2",
      accentHex: "#2dd4bf",
      accentInt: 3003583,
      courseDuration: 7.2,
      mutationMultiplier: 1,
      broadSpectrum: false,
      description: "Narrow-spectrum protein blocker. Ideal for Bacilli-\u03B2 infections."
    },
    fluoroquin: {
      id: "fluoroquin",
      name: "Fluoroquin-Z",
      shortName: "FLQ-Z",
      targetStrain: "gamma",
      targetLabel: "Targets \u03B3",
      accentHex: "#c084fc",
      accentInt: 12616956,
      courseDuration: 7.2,
      mutationMultiplier: 1,
      broadSpectrum: false,
      description: "Narrow-spectrum DNA gyrase inhibitor. Targets Spirilla-\u03B3."
    },
    broad: {
      id: "broad",
      name: "Broad-Spec",
      shortName: "BROAD",
      targetStrain: "all",
      targetLabel: "All (High Risk)",
      accentHex: "#fbbf24",
      accentInt: 16498468,
      courseDuration: 5.8,
      mutationMultiplier: 3.1,
      broadSpectrum: true,
      description: "Hits \u03B1/\u03B2/\u03B3 rapidly, but drives heavy mutation & resistance pressure!"
    }
  };
  var ANTIBIOTIC_ORDER = [
    "penicillin",
    "macrolide",
    "fluoroquin",
    "broad"
  ];
  var WARD_SIZE = 3;
  var MAX_COLONIES_PER_PLATE = 42;
  var DISH_INNER_RADIUS = 0.76;
  var UV_COOLDOWN_SECONDS = 15;
  var PATIENTS_PER_SHIFT = 4;

  // src/hud.ts
  var HudController = class {
    sim;
    cb;
    titleOverlay;
    gameoverOverlay;
    gameplayHud;
    elShift;
    elCured;
    elScore;
    elOutbreakFill;
    elOutbreakPct;
    elMuteBtn;
    elEventBanner;
    elEventTitle;
    elEventDetail;
    elDishHeader;
    elAlertBar;
    elTitleBest;
    plateCards = [];
    drugButtons = /* @__PURE__ */ new Map();
    elStopBtn;
    elUvBtn;
    elCourseInfo;
    elGoReason;
    elGoScore;
    elGoBest;
    elGoCured;
    elGoShift;
    elGoCompleted;
    elGoAborted;
    elGoRotations;
    lastScreen = "";
    constructor(sim, cb) {
      this.sim = sim;
      this.cb = cb;
      this.titleOverlay = document.getElementById("title-overlay");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.gameplayHud = document.getElementById("gameplay-hud");
      this.elShift = document.getElementById("hud-shift");
      this.elCured = document.getElementById("hud-cured");
      this.elScore = document.getElementById("hud-score");
      this.elOutbreakFill = document.getElementById("outbreak-fill");
      this.elOutbreakPct = document.getElementById("outbreak-pct");
      this.elMuteBtn = document.getElementById("btn-mute");
      this.elEventBanner = document.getElementById("event-banner");
      this.elEventTitle = document.getElementById("event-title");
      this.elEventDetail = document.getElementById("event-detail");
      this.elDishHeader = document.getElementById("dish-header");
      this.elAlertBar = document.getElementById("alert-bar");
      this.elTitleBest = document.getElementById("title-best");
      this.elStopBtn = document.getElementById("btn-stop");
      this.elUvBtn = document.getElementById("btn-uv");
      this.elCourseInfo = document.getElementById("course-info");
      this.elGoReason = document.getElementById("go-reason");
      this.elGoScore = document.getElementById("go-score");
      this.elGoBest = document.getElementById("go-best");
      this.elGoCured = document.getElementById("go-cured");
      this.elGoShift = document.getElementById("go-shift");
      this.elGoCompleted = document.getElementById("go-completed");
      this.elGoAborted = document.getElementById("go-aborted");
      this.elGoRotations = document.getElementById("go-rotations");
      this.bindStaticControls();
      this.buildWardCards();
      this.buildDrugButtons();
    }
    bindStaticControls() {
      const startBtn = document.getElementById("btn-start");
      startBtn.addEventListener("click", () => this.cb.onStart());
      const restartBtn = document.getElementById("btn-restart");
      restartBtn.addEventListener("click", () => this.cb.onRestart());
      this.elMuteBtn.addEventListener("click", () => this.cb.onToggleMute());
      this.elStopBtn.addEventListener("click", () => this.cb.onStopDrug());
      this.elUvBtn.addEventListener("click", () => this.cb.onUvPurge());
    }
    buildWardCards() {
      const rail = document.getElementById("ward-rail");
      rail.innerHTML = "";
      this.plateCards = [];
      for (let i = 0; i < 3; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ward-card";
        btn.dataset.slot = String(i);
        btn.innerHTML = `
        <div class="wc-top">
          <span class="wc-label">BED ${String.fromCharCode(65 + i)}</span>
          <span class="wc-strain">\u03B1</span>
        </div>
        <div class="wc-bars">
          <div class="wc-bar-sens" style="width:70%"></div>
          <div class="wc-bar-res" style="width:15%"></div>
        </div>
        <div class="wc-meta">
          <span class="wc-counts">0G / 0R</span>
          <span class="wc-tag">IDLE</span>
        </div>
        <div class="wc-course-track"><div class="wc-course-fill"></div></div>
      `;
        btn.addEventListener("click", () => this.cb.onSelectPlate(i));
        rail.appendChild(btn);
        this.plateCards.push(btn);
      }
    }
    buildDrugButtons() {
      const container = document.getElementById("drug-list");
      container.innerHTML = "";
      this.drugButtons.clear();
      const hotkeys = {
        penicillin: "Q",
        macrolide: "W",
        fluoroquin: "E",
        broad: "R"
      };
      for (const id of ANTIBIOTIC_ORDER) {
        const info = ANTIBIOTICS[id];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `drug-btn ${info.broadSpectrum ? "drug-broad" : ""}`;
        btn.style.setProperty("--accent", info.accentHex);
        btn.innerHTML = `
        <div class="db-top">
          <span class="db-name">${info.name}</span>
          <span class="db-badge">${info.targetLabel}</span>
        </div>
        <div class="db-sub">
          <span class="db-res">Resist: 0%</span>
          <span class="db-key">[${hotkeys[id]}]</span>
        </div>
      `;
        btn.title = info.description;
        btn.addEventListener("click", () => this.cb.onApplyDrug(id));
        container.appendChild(btn);
        this.drugButtons.set(id, btn);
      }
    }
    setMutedVisual(muted) {
      this.elMuteBtn.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
      this.elMuteBtn.classList.toggle("muted", muted);
    }
    render(snap) {
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
        this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
        this.gameplayHud.classList.toggle("hidden", snap.screen !== "playing");
      }
      if (snap.screen === "title") {
        if (snap.highScore > 0) {
          this.elTitleBest.textContent = `BEST SCORE: ${snap.highScore}`;
          this.elTitleBest.classList.remove("hidden");
        } else {
          this.elTitleBest.classList.add("hidden");
        }
        return;
      }
      if (snap.screen === "gameover") {
        this.elGoReason.textContent = snap.lockdownReason;
        this.elGoScore.textContent = String(snap.score);
        this.elGoBest.textContent = String(snap.highScore);
        this.elGoCured.textContent = String(snap.curedCount);
        this.elGoShift.textContent = String(snap.shift);
        this.elGoCompleted.textContent = String(snap.stats.coursesCompleted);
        this.elGoAborted.textContent = String(snap.stats.coursesAborted);
        this.elGoRotations.textContent = String(snap.stats.rotationsUsed);
        return;
      }
      this.elShift.textContent = `SHIFT ${snap.shift}`;
      this.elCured.textContent = String(snap.curedCount);
      this.elScore.textContent = String(snap.score);
      const outbreak = Math.min(100, Math.max(0, Math.round(snap.outbreakMeter)));
      this.elOutbreakFill.style.width = `${outbreak}%`;
      this.elOutbreakPct.textContent = `${outbreak}%`;
      this.elOutbreakFill.classList.toggle("danger", outbreak >= 70);
      this.elOutbreakFill.classList.toggle("warn", outbreak >= 40 && outbreak < 70);
      if (snap.activeEvent.type !== "none") {
        this.elEventBanner.classList.remove("hidden");
        this.elEventTitle.textContent = `${snap.activeEvent.title} (${Math.ceil(snap.activeEvent.timer)}s)`;
        this.elEventDetail.textContent = snap.activeEvent.detail;
      } else {
        this.elEventBanner.classList.add("hidden");
      }
      snap.plates.forEach((plate, idx) => {
        const card = this.plateCards[idx];
        if (!card) return;
        this.updatePlateCard(card, plate, idx === snap.activeSlot);
      });
      const activePlate = snap.plates[snap.activeSlot];
      if (activePlate) {
        const counts = this.sim.getPlateCounts(activePlate);
        const strain = STRAINS[activePlate.strain];
        this.elDishHeader.innerHTML = `
        <span class="dh-bed">${activePlate.label}</span>
        <span class="dh-sep">\xB7</span>
        <span class="dh-strain" style="color:${strain.accentHex}">${strain.name}</span>
        <span class="dh-sep">\xB7</span>
        <span class="dh-sens">${counts.sensitive} Sensitive</span>
        <span class="dh-res">${counts.resistant + counts.mutating} Resistant</span>
      `;
        if (activePlate.course) {
          const pct = Math.round(activePlate.course.progress * 100);
          const drug = ANTIBIOTICS[activePlate.course.drugId];
          this.elCourseInfo.textContent = `Active: ${drug.shortName} (${pct}%) \u2014 Finish 100%!`;
          this.elCourseInfo.className = "course-info active";
          this.elStopBtn.disabled = false;
          this.elStopBtn.textContent = pct >= 10 && pct < 94 ? "ABORT COURSE (RISK!)" : "STOP COURSE";
        } else {
          this.elCourseInfo.textContent = activePlate.statusBanner;
          this.elCourseInfo.className = `course-info tone-${activePlate.statusTone}`;
          this.elStopBtn.disabled = true;
          this.elStopBtn.textContent = "NO ACTIVE COURSE";
        }
        for (const id of ANTIBIOTIC_ORDER) {
          const btn = this.drugButtons.get(id);
          const info = ANTIBIOTICS[id];
          const isShortage = snap.activeEvent.type === "supply_shortage" && snap.activeEvent.affectedDrug === id;
          const isMatched = !info.broadSpectrum && info.targetStrain === activePlate.strain;
          const isRunning = activePlate.course?.drugId === id;
          const resPct = Math.round(activePlate.resistanceByDrug[id] * 100);
          btn.disabled = isShortage || activePlate.curedTimer > 0;
          btn.classList.toggle("matched", isMatched && !isShortage);
          btn.classList.toggle("running", isRunning);
          btn.classList.toggle("shortage", isShortage);
          const badge = btn.querySelector(".db-badge");
          if (isShortage) {
            badge.textContent = "OUT OF STOCK";
          } else if (isRunning) {
            badge.textContent = "DOSING";
          } else if (isMatched) {
            badge.textContent = `MATCH ${STRAINS[activePlate.strain].code}`;
          } else {
            badge.textContent = info.targetLabel;
          }
          const resEl = btn.querySelector(".db-res");
          resEl.textContent = resPct > 0 ? `Resist: ${resPct}%` : "Resist: 0%";
          resEl.classList.toggle("high-res", resPct >= 40);
        }
      }
      if (snap.uvCooldown > 0) {
        this.elUvBtn.disabled = true;
        this.elUvBtn.textContent = `UV PURGE (${Math.ceil(snap.uvCooldown)}s)`;
      } else {
        this.elUvBtn.disabled = false;
        this.elUvBtn.textContent = "UV PURGE [SPACE]";
      }
      this.elAlertBar.textContent = snap.alertText;
      this.elAlertBar.className = `alert-bar tone-${snap.alertTone}`;
    }
    updatePlateCard(card, plate, isActive) {
      const counts = this.sim.getPlateCounts(plate);
      const total = Math.max(1, counts.sensitive + counts.mutating + counts.resistant);
      const sensPct = Math.round(counts.sensitive / total * 100);
      const resPct = Math.round((counts.resistant + counts.mutating) / total * 100);
      const strain = STRAINS[plate.strain];
      card.classList.toggle("active", isActive);
      card.classList.toggle("vip", plate.isVip);
      card.classList.toggle(
        "danger",
        plate.releaseSurgeTimer > 0 || plate.mutationSurgeTimer > 0 || counts.resistant >= 8
      );
      card.classList.toggle("cured", plate.curedTimer > 0);
      card.querySelector(".wc-label").textContent = plate.label;
      const strainEl = card.querySelector(".wc-strain");
      strainEl.textContent = strain.name;
      strainEl.style.color = strain.accentHex;
      card.querySelector(".wc-bar-sens").style.width = `${counts.sensitive === 0 ? 0 : sensPct}%`;
      card.querySelector(".wc-bar-res").style.width = `${counts.resistant + counts.mutating === 0 ? 0 : resPct}%`;
      card.querySelector(".wc-counts").textContent = `${counts.sensitive}G \xB7 ${counts.resistant + counts.mutating}R`;
      const tagEl = card.querySelector(".wc-tag");
      if (plate.curedTimer > 0) {
        tagEl.textContent = "CURED";
      } else if (plate.mutationSurgeTimer > 0) {
        tagEl.textContent = "SURGE!";
      } else if (plate.releaseSurgeTimer > 0) {
        tagEl.textContent = "REBOUND!";
      } else if (plate.course) {
        tagEl.textContent = `${Math.round(plate.course.progress * 100)}%`;
      } else {
        tagEl.textContent = "IDLE";
      }
      const courseFill = card.querySelector(".wc-course-fill");
      if (plate.course) {
        courseFill.style.width = `${Math.round(plate.course.progress * 100)}%`;
        courseFill.style.background = ANTIBIOTICS[plate.course.drugId].accentHex;
      } else {
        courseFill.style.width = "0%";
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "superbug_ward_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestShift: 1,
    totalCured: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestShift: Number.isFinite(obj.bestShift) ? Math.max(1, Number(obj.bestShift)) : 1,
      totalCured: Number.isFinite(obj.totalCured) ? Math.max(0, Number(obj.totalCured)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadRecords() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      }
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) return sanitizeSave(JSON.parse(raw));
      } catch {
      }
      return sanitizeSave(memoryFallback.get(STORAGE_KEY));
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function saveRecords(record) {
    const clean = sanitizeSave(record);
    memoryFallback.set(STORAGE_KEY, clean);
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        await storage.set(STORAGE_KEY, clean);
        return;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
      }
    } catch {
    }
  }
  function registerAutoSave(getRecord) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: sanitizeSave(getRecord())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/ClinicScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ClinicScene = class extends import_phaser.default.Scene {
    sim;
    bgImage;
    dishImage;
    dishGlowGfx;
    overlayGfx;
    colonyVisuals = /* @__PURE__ */ new Map();
    dissolveRings = [];
    seenDissolvingIds = /* @__PURE__ */ new Set();
    dishCenterX = 640;
    dishCenterY = 360;
    dishDisplayRadius = 210;
    pulseTime = 0;
    onResizeBound;
    onPlateCuredBound;
    onCourseAbortedBound;
    onUvFlashBound;
    constructor() {
      super({ key: "ClinicScene" });
    }
    bindSimulation(sim) {
      this.sim = sim;
    }
    preload() {
      this.load.image("lab_bench", "assets/backgrounds/lab_bench.png");
      this.load.image("petri_dish", "assets/sprites/petri_dish.png");
      this.load.image("colony_sensitive", "assets/sprites/colony_sensitive.png");
      this.load.image("colony_resistant", "assets/sprites/colony_resistant.png");
      this.load.image("colony_mutating", "assets/sprites/colony_mutating.png");
    }
    create() {
      this.colonyVisuals.clear();
      this.dissolveRings = [];
      this.seenDissolvingIds.clear();
      this.pulseTime = 0;
      this.bgImage = this.add.image(0, 0, "lab_bench").setOrigin(0.5, 0.5).setDepth(0);
      this.dishGlowGfx = this.add.graphics().setDepth(2);
      this.dishImage = this.add.image(0, 0, "petri_dish").setOrigin(0.5, 0.5).setDepth(3);
      this.overlayGfx = this.add.graphics().setDepth(20);
      this.applyLayout();
      this.onResizeBound = () => this.applyLayout();
      this.scale.on("resize", this.onResizeBound);
      if (this.sim) {
        this.onPlateCuredBound = (slotIndex) => {
          if (slotIndex === this.sim.getSnapshot().activeSlot) {
            this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.15, 3462041);
            this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 0.9, 3729663);
          }
        };
        this.onCourseAbortedBound = (slotIndex) => {
          if (slotIndex === this.sim.getSnapshot().activeSlot) {
            this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.1, 16007006);
            this.cameras.main.shake(180, 45e-4);
          }
        };
        this.onUvFlashBound = (slotIndex) => {
          if (slotIndex === this.sim.getSnapshot().activeSlot) {
            this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.12, 11032055);
            this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 0.78, 3729663);
          }
        };
        this.sim.events.on("plateCured", this.onPlateCuredBound);
        this.sim.events.on("courseAborted", this.onCourseAbortedBound);
        this.sim.events.on("uvFlash", this.onUvFlashBound);
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.sim) {
          if (this.onPlateCuredBound) this.sim.events.off("plateCured", this.onPlateCuredBound);
          if (this.onCourseAbortedBound)
            this.sim.events.off("courseAborted", this.onCourseAbortedBound);
          if (this.onUvFlashBound) this.sim.events.off("uvFlash", this.onUvFlashBound);
        }
        this.colonyVisuals.clear();
        this.dissolveRings = [];
      });
    }
    applyLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isCompact = w < 900 || h < 480;
      const topReserve = isCompact ? 54 : 74;
      const bottomReserve = isCompact ? 34 : 52;
      const leftReserve = isCompact ? 168 : 244;
      const rightReserve = isCompact ? 236 : 284;
      const availW = Math.max(180, w - leftReserve - rightReserve);
      const availH = Math.max(180, h - topReserve - bottomReserve);
      this.dishCenterX = leftReserve + availW * 0.5;
      this.dishCenterY = topReserve + availH * 0.5;
      const dishDiameter = Math.min(availW, availH) * 0.88;
      this.dishDisplayRadius = dishDiameter * 0.5;
      this.dishImage.setPosition(this.dishCenterX, this.dishCenterY).setScale(dishDiameter / 512);
    }
    spawnRing(x, y, maxRadius, color) {
      this.dissolveRings.push({
        x,
        y,
        radius: maxRadius * 0.12,
        maxRadius,
        color,
        alpha: 0.92
      });
    }
    update(_time, delta) {
      if (!this.sim) return;
      const dt = Math.min(delta / 1e3, 0.1);
      this.pulseTime += dt;
      this.sim.step(dt);
      const snap = this.sim.getSnapshot();
      const plate = snap.plates[snap.activeSlot];
      if (!plate) return;
      this.syncColonies(plate.colonies);
      this.drawDishEffects(plate, dt);
    }
    syncColonies(colonies) {
      const activeIds = /* @__PURE__ */ new Set();
      const agarRadius = this.dishDisplayRadius * 0.82;
      for (const c of colonies) {
        activeIds.add(c.id);
        let vis = this.colonyVisuals.get(c.id);
        const texKey = c.kind === "resistant" ? "colony_resistant" : c.kind === "mutating" ? "colony_mutating" : "colony_sensitive";
        if (!vis) {
          const sprite = this.add.image(0, 0, texKey).setDepth(10);
          vis = { sprite, kind: c.kind };
          this.colonyVisuals.set(c.id, vis);
        } else if (vis.kind !== c.kind) {
          vis.sprite.setTexture(texKey);
          vis.kind = c.kind;
        }
        const px = this.dishCenterX + c.x * agarRadius;
        const py = this.dishCenterY + c.y * agarRadius;
        if (c.dissolving > 0 && !this.seenDissolvingIds.has(c.id)) {
          this.seenDissolvingIds.add(c.id);
          this.spawnRing(
            px,
            py,
            this.dishDisplayRadius * 0.16 * c.size,
            c.kind === "resistant" ? 16498468 : 3729663
          );
        }
        const breathe = 1 + Math.sin(c.phase) * (c.kind === "resistant" ? 0.075 : 0.045);
        const baseScale = this.dishDisplayRadius * 0.25 / 256;
        const dissolveScale = c.dissolving > 0 ? Math.max(0.05, 1 - c.dissolving * 0.85) : 1;
        const finalScale = baseScale * c.size * breathe * dissolveScale;
        vis.sprite.setPosition(px, py).setScale(finalScale).setRotation(c.angle + Math.sin(c.phase * 0.5) * 0.08).setAlpha(c.dissolving > 0 ? Math.max(0, 1 - c.dissolving) : 0.94).setDepth(c.kind === "resistant" ? 12 : c.kind === "mutating" ? 11 : 10);
      }
      for (const [id, vis] of this.colonyVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.sprite.destroy();
          this.colonyVisuals.delete(id);
          this.seenDissolvingIds.delete(id);
        }
      }
    }
    drawDishEffects(plate, dt) {
      this.dishGlowGfx.clear();
      this.overlayGfx.clear();
      const cx = this.dishCenterX;
      const cy = this.dishCenterY;
      const r = this.dishDisplayRadius;
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 3.2);
      let ringColor = 3729663;
      let ringAlpha = 0.16 + pulse * 0.08;
      if (plate.curedTimer > 0) {
        ringColor = 3462041;
        ringAlpha = 0.42 + pulse * 0.18;
      } else if (plate.releaseSurgeTimer > 0 || plate.mutationSurgeTimer > 0) {
        ringColor = 16007006;
        ringAlpha = 0.34 + pulse * 0.24;
      } else if (plate.course) {
        ringColor = ANTIBIOTICS[plate.course.drugId].accentInt;
        ringAlpha = 0.26 + pulse * 0.16;
      }
      this.dishGlowGfx.lineStyle(12, ringColor, ringAlpha * 0.45);
      this.dishGlowGfx.strokeCircle(cx, cy, r + 9);
      this.dishGlowGfx.lineStyle(3, ringColor, ringAlpha);
      this.dishGlowGfx.strokeCircle(cx, cy, r + 4);
      if (plate.course) {
        const arcR = r + 13;
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + Math.PI * 2 * plate.course.progress;
        const color = ANTIBIOTICS[plate.course.drugId].accentInt;
        this.overlayGfx.lineStyle(6, 988970, 0.72);
        this.overlayGfx.strokeCircle(cx, cy, arcR);
        this.overlayGfx.lineStyle(6, color, 0.95);
        this.overlayGfx.beginPath();
        this.overlayGfx.arc(cx, cy, arcR, startAngle, endAngle, false);
        this.overlayGfx.strokePath();
        const tipX = cx + Math.cos(endAngle) * arcR;
        const tipY = cy + Math.sin(endAngle) * arcR;
        this.overlayGfx.fillStyle(16777215, 0.95);
        this.overlayGfx.fillCircle(tipX, tipY, 4.5);
        this.overlayGfx.fillStyle(color, 0.45);
        this.overlayGfx.fillCircle(tipX, tipY, 9 + pulse * 3);
        this.overlayGfx.fillStyle(color, 0.05 + pulse * 0.03);
        this.overlayGfx.fillCircle(cx, cy, r * 0.86);
      }
      if (plate.uvFlashTimer > 0) {
        const a = Math.min(0.55, plate.uvFlashTimer * 0.65);
        this.overlayGfx.fillStyle(11032055, a);
        this.overlayGfx.fillCircle(cx, cy, r * 0.88);
        this.overlayGfx.lineStyle(5, 15235577, a * 1.4);
        this.overlayGfx.strokeCircle(cx, cy, r * (0.92 - plate.uvFlashTimer * 0.25));
      }
      for (let i = this.dissolveRings.length - 1; i >= 0; i--) {
        const ring = this.dissolveRings[i];
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 6.5) + dt * 28;
        ring.alpha -= dt * 1.5;
        if (ring.alpha <= 0) {
          this.dissolveRings.splice(i, 1);
          continue;
        }
        this.overlayGfx.lineStyle(3, ring.color, ring.alpha);
        this.overlayGfx.strokeCircle(ring.x, ring.y, ring.radius);
      }
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/simulation.ts
  var STRAIN_LIST = ["alpha", "beta", "gamma"];
  var NARROW_DRUGS = ["penicillin", "macrolide", "fluoroquin"];
  var BED_LABELS = ["BED A", "BED B", "BED C"];
  var ClinicSimulation = class {
    events = new eventemitter3_default();
    screen = "title";
    score = 0;
    highScore = 0;
    shift = 1;
    curedCount = 0;
    outbreakMeter = 0;
    activeSlot = 0;
    uvCooldown = 0;
    paused = false;
    nextPlateId = 1;
    nextColonyId = 1;
    plates = [];
    activeEvent = {
      type: "none",
      title: "",
      detail: "",
      timer: 0,
      affectedDrug: null,
      affectedSlot: null
    };
    nextEventTimer = 16;
    alertText = "Select a patient plate and apply its matched narrow-spectrum antibiotic.";
    alertTone = "info";
    alertDecay = 0;
    lockdownReason = "";
    stats = {
      coursesCompleted: 0,
      coursesAborted: 0,
      broadSpecUses: 0,
      rotationsUsed: 0,
      uvPurgesUsed: 0,
      vipsCured: 0,
      mutantsEmerged: 0
    };
    /** Deterministic PRNG for reproducible simulation steps */
    rngState = 133742;
    constructor() {
      this.initDemoPlates();
    }
    rand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    randRange(min, max) {
      return min + this.rand() * (max - min);
    }
    setHighScore(hs) {
      this.highScore = Math.max(this.highScore, hs);
    }
    getHighScore() {
      return this.highScore;
    }
    initDemoPlates() {
      this.plates = [];
      for (let i = 0; i < WARD_SIZE; i++) {
        this.plates.push(this.createPlate(i, STRAIN_LIST[i % STRAIN_LIST.length], false, 9, 2));
      }
      this.activeSlot = 0;
    }
    startNewGame() {
      this.screen = "playing";
      this.score = 0;
      this.shift = 1;
      this.curedCount = 0;
      this.outbreakMeter = 0;
      this.activeSlot = 0;
      this.uvCooldown = 0;
      this.paused = false;
      this.lockdownReason = "";
      this.nextEventTimer = 17;
      this.activeEvent = {
        type: "none",
        title: "",
        detail: "",
        timer: 0,
        affectedDrug: null,
        affectedSlot: null
      };
      this.stats = {
        coursesCompleted: 0,
        coursesAborted: 0,
        broadSpecUses: 0,
        rotationsUsed: 0,
        uvPurgesUsed: 0,
        vipsCured: 0,
        mutantsEmerged: 0
      };
      this.plates = [
        this.createPlate(0, "alpha", false, 8, 1),
        this.createPlate(1, "beta", false, 7, 1),
        this.createPlate(2, "gamma", false, 6, 1)
      ];
      this.setAlert(
        "Match narrow-spectrum antibiotics to each strain & finish full courses!",
        "info",
        8
      );
    }
    createPlate(slotIndex, strain, isVip, sensitiveCount, resistantCount) {
      const colonies = [];
      for (let i = 0; i < sensitiveCount; i++) {
        colonies.push(this.spawnColony("sensitive"));
      }
      for (let i = 0; i < resistantCount; i++) {
        colonies.push(this.spawnColony("resistant"));
      }
      return {
        id: this.nextPlateId++,
        slotIndex,
        label: isVip ? `VIP ${BED_LABELS[slotIndex]}` : BED_LABELS[slotIndex],
        strain,
        isVip,
        colonies,
        course: null,
        resistanceByDrug: {
          penicillin: 0,
          macrolide: 0,
          fluoroquin: 0,
          broad: 0
        },
        lastCompletedDrug: null,
        mutationSurgeTimer: 0,
        releaseSurgeTimer: 0,
        uvFlashTimer: 0,
        curedTimer: 0,
        age: 0,
        statusBanner: isVip ? "VIP PRIORITY" : "AWAITING DOSE",
        statusTone: isVip ? "warn" : "neutral"
      };
    }
    spawnColony(kind, nearX, nearY) {
      let x = 0;
      let y = 0;
      if (nearX !== void 0 && nearY !== void 0) {
        const a = this.randRange(0, Math.PI * 2);
        const d = this.randRange(0.08, 0.16);
        x = nearX + Math.cos(a) * d;
        y = nearY + Math.sin(a) * d;
      } else {
        const a = this.randRange(0, Math.PI * 2);
        const r = Math.sqrt(this.rand()) * (DISH_INNER_RADIUS * 0.88);
        x = Math.cos(a) * r;
        y = Math.sin(a) * r;
      }
      const dist = Math.hypot(x, y);
      if (dist > DISH_INNER_RADIUS) {
        x = x / dist * DISH_INNER_RADIUS;
        y = y / dist * DISH_INNER_RADIUS;
      }
      return {
        id: this.nextColonyId++,
        kind,
        x,
        y,
        vx: 0,
        vy: 0,
        size: this.randRange(0.42, 0.65),
        hp: 1,
        phase: this.randRange(0, Math.PI * 2),
        mutateTimer: kind === "mutating" ? 1.8 : 0,
        dissolving: 0,
        angle: this.randRange(0, Math.PI * 2)
      };
    }
    setAlert(text, tone, duration = 6) {
      this.alertText = text;
      this.alertTone = tone;
      this.alertDecay = duration;
    }
    setPaused(p) {
      this.paused = p;
    }
    isPaused() {
      return this.paused;
    }
    selectPlate(slotIndex) {
      if (slotIndex < 0 || slotIndex >= this.plates.length) return;
      if (this.activeSlot !== slotIndex) {
        this.activeSlot = slotIndex;
        this.events.emit("sfx", "ui_click");
      }
    }
    applyAntibiotic(drugId) {
      if (this.screen !== "playing" || this.paused) return;
      const plate = this.plates[this.activeSlot];
      if (!plate || plate.curedTimer > 0) return;
      if (this.activeEvent.type === "supply_shortage" && this.activeEvent.affectedDrug === drugId) {
        this.setAlert(
          `${ANTIBIOTICS[drugId].name} is in Supply Shortage! Rotate drugs or use Broad-Spec.`,
          "warn",
          5
        );
        this.events.emit("sfx", "mutation_warn");
        return;
      }
      if (plate.course && plate.course.drugId === drugId) {
        return;
      }
      if (plate.course && plate.course.progress >= 0.08 && plate.course.progress < 0.94) {
        this.triggerIncompleteCoursePenalty(plate, "Switched mid-course");
      }
      const drug = ANTIBIOTICS[drugId];
      const matched = drug.broadSpectrum || drug.targetStrain === plate.strain;
      const isRotation = plate.lastCompletedDrug !== null && plate.lastCompletedDrug !== drugId && !drug.broadSpectrum;
      if (drug.broadSpectrum) {
        this.stats.broadSpecUses++;
        this.outbreakMeter = Math.min(100, this.outbreakMeter + 3.5);
      } else if (isRotation) {
        this.stats.rotationsUsed++;
        plate.resistanceByDrug[plate.lastCompletedDrug] = Math.max(
          0,
          plate.resistanceByDrug[plate.lastCompletedDrug] - 0.18
        );
      }
      plate.course = {
        drugId,
        progress: 0,
        duration: drug.courseDuration,
        matched
      };
      if (drug.broadSpectrum) {
        plate.statusBanner = "BROAD-SPEC ACTIVE (HIGH MUTATION RISK)";
        plate.statusTone = "warn";
        this.setAlert(
          `${plate.label}: Broad-Spec started \u2014 finishes fast, but accelerates mutant evolution!`,
          "warn",
          5
        );
      } else if (matched) {
        plate.statusBanner = `${drug.shortName} COURSE IN PROGRESS`;
        plate.statusTone = "good";
        this.setAlert(
          `${plate.label}: Targeted ${drug.name} applied. Let the full course reach 100%!`,
          "info",
          4.5
        );
      } else {
        plate.statusBanner = `MISMATCHED DRUG (${drug.shortName})`;
        plate.statusTone = "warn";
        this.setAlert(
          `${plate.label} has ${STRAINS[plate.strain].name} \u2014 ${ANTIBIOTICS[STRAINS[plate.strain].targetDrug].name} is optimal!`,
          "warn",
          5
        );
      }
      this.events.emit("sfx", "pipette_dose");
    }
    stopAntibiotic() {
      if (this.screen !== "playing" || this.paused) return;
      const plate = this.plates[this.activeSlot];
      if (!plate || !plate.course) return;
      const progress = plate.course.progress;
      plate.course = null;
      if (progress >= 0.08 && progress < 0.94) {
        this.triggerIncompleteCoursePenalty(plate, "Stopped halfway");
      } else {
        plate.statusBanner = "TREATMENT PAUSED";
        plate.statusTone = "neutral";
        this.events.emit("sfx", "ui_click");
      }
    }
    triggerIncompleteCoursePenalty(plate, reason) {
      this.stats.coursesAborted++;
      const abortedDrug = plate.course?.drugId;
      if (abortedDrug) {
        plate.resistanceByDrug[abortedDrug] = Math.min(
          0.95,
          plate.resistanceByDrug[abortedDrug] + 0.24
        );
      }
      plate.releaseSurgeTimer = 7.5;
      plate.statusBanner = "COURSE ABORTED \u2014 RESISTANT SURGE!";
      plate.statusTone = "danger";
      const aliveResistant = plate.colonies.filter(
        (c) => c.dissolving === 0 && c.kind === "resistant"
      );
      const needed = Math.max(0, 3 - aliveResistant.length);
      for (let i = 0; i < needed; i++) {
        if (plate.colonies.length < MAX_COLONIES_PER_PLATE) {
          plate.colonies.push(this.spawnColony("resistant"));
          this.stats.mutantsEmerged++;
        }
      }
      for (const c of plate.colonies) {
        if (c.kind === "resistant" && c.dissolving === 0) {
          c.hp = 1;
          c.size = Math.min(1.12, c.size + 0.22);
        }
      }
      this.outbreakMeter = Math.min(100, this.outbreakMeter + 6.5);
      this.setAlert(
        `${reason} on ${plate.label}! Green sensitive cells died, freeing crimson mutants to multiply!`,
        "danger",
        7
      );
      this.events.emit("sfx", "incomplete_warn");
      this.events.emit("courseAborted", plate.slotIndex);
    }
    triggerUvPurge() {
      if (this.screen !== "playing" || this.paused) return;
      if (this.uvCooldown > 0) return;
      const plate = this.plates[this.activeSlot];
      if (!plate || plate.curedTimer > 0) return;
      this.uvCooldown = UV_COOLDOWN_SECONDS;
      this.stats.uvPurgesUsed++;
      plate.uvFlashTimer = 0.85;
      plate.mutationSurgeTimer = 0;
      plate.releaseSurgeTimer = Math.max(0, plate.releaseSurgeTimer - 5);
      const targets = plate.colonies.filter(
        (c) => c.dissolving === 0 && (c.kind === "resistant" || c.kind === "mutating")
      );
      const killCount = Math.ceil(targets.length * 0.65);
      for (let i = 0; i < killCount; i++) {
        targets[i].hp = 0;
        targets[i].dissolving = 0.01;
      }
      for (const key of Object.keys(plate.resistanceByDrug)) {
        plate.resistanceByDrug[key] = Math.max(0, plate.resistanceByDrug[key] - 0.12);
      }
      plate.statusBanner = "UV PURGE APPLIED";
      plate.statusTone = "good";
      this.outbreakMeter = Math.max(0, this.outbreakMeter - 5);
      this.setAlert(
        `UV Sterilize blasted resistant mutants on ${plate.label}! Complete a targeted course now.`,
        "good",
        5
      );
      this.events.emit("sfx", "uv_sterilize");
      this.events.emit("uvFlash", plate.slotIndex);
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(dt, 0.1);
      if (this.screen === "title") {
        for (const plate of this.plates) {
          this.stepColonyPhysics(plate, clampedDt, false);
        }
        return;
      }
      if (this.screen !== "playing") return;
      if (this.uvCooldown > 0) {
        this.uvCooldown = Math.max(0, this.uvCooldown - clampedDt);
      }
      if (this.alertDecay > 0) {
        this.alertDecay = Math.max(0, this.alertDecay - clampedDt);
      }
      this.stepClinicEvents(clampedDt);
      let totalDangerPressure = 0;
      for (const plate of this.plates) {
        plate.age += clampedDt;
        if (plate.uvFlashTimer > 0) {
          plate.uvFlashTimer = Math.max(0, plate.uvFlashTimer - clampedDt);
        }
        if (plate.mutationSurgeTimer > 0) {
          plate.mutationSurgeTimer = Math.max(0, plate.mutationSurgeTimer - clampedDt);
        }
        if (plate.releaseSurgeTimer > 0) {
          plate.releaseSurgeTimer = Math.max(0, plate.releaseSurgeTimer - clampedDt);
        }
        if (plate.curedTimer > 0) {
          plate.curedTimer -= clampedDt;
          this.stepColonyPhysics(plate, clampedDt, true);
          if (plate.curedTimer <= 0) {
            this.replaceCuredPlate(plate.slotIndex);
          }
          continue;
        }
        if (plate.course && this.activeEvent.type === "supply_shortage" && this.activeEvent.affectedDrug === plate.course.drugId) {
          this.triggerIncompleteCoursePenalty(plate, "Supply shortage interrupted course");
          plate.course = null;
        }
        this.stepPlateBiology(plate, clampedDt);
        this.stepColonyPhysics(plate, clampedDt, true);
        const counts = this.getPlateCounts(plate);
        const totalAlive = counts.sensitive + counts.mutating + counts.resistant;
        const resistantFrac = totalAlive > 0 ? counts.resistant / totalAlive : 0;
        if (counts.resistant >= 10 || totalAlive >= 8 && resistantFrac >= 0.55) {
          totalDangerPressure += 2.2 + counts.resistant * 0.28 + (plate.isVip ? 1.5 : 0);
          if (!plate.course && plate.statusTone !== "danger") {
            plate.statusBanner = "SUPERBUG DOMINANCE!";
            plate.statusTone = "danger";
          }
        } else if (counts.resistant >= 6) {
          totalDangerPressure += 0.75 + (plate.isVip ? 0.6 : 0);
        }
        if (totalAlive === 0 && plate.curedTimer === 0) {
          this.markPlateCured(plate);
        }
      }
      if (totalDangerPressure > 0) {
        const shiftScale = 1 + (this.shift - 1) * 0.12;
        this.outbreakMeter = Math.min(
          100,
          this.outbreakMeter + totalDangerPressure * shiftScale * clampedDt
        );
      } else {
        this.outbreakMeter = Math.max(0, this.outbreakMeter - 0.65 * clampedDt);
      }
      if (this.outbreakMeter >= 100) {
        this.triggerOutbreakLockdown();
      }
    }
    stepPlateBiology(plate, dt) {
      const strain = STRAINS[plate.strain];
      const counts = this.getPlateCounts(plate);
      const totalAlive = counts.sensitive + counts.mutating + counts.resistant;
      const crowding = Math.min(1, totalAlive / (MAX_COLONIES_PER_PLATE * 0.85));
      const sensitiveSuppression = Math.min(0.78, counts.sensitive * 0.065);
      const course = plate.course;
      let drugResist = 0;
      if (course) {
        drugResist = plate.resistanceByDrug[course.drugId];
        course.progress = Math.min(1, course.progress + dt / course.duration);
      }
      const newColonies = [];
      for (const c of plate.colonies) {
        if (c.dissolving > 0) {
          c.dissolving += dt * 2.4;
          continue;
        }
        if (c.kind === "mutating") {
          c.mutateTimer -= dt;
          if (c.mutateTimer <= 0) {
            c.kind = "resistant";
            this.stats.mutantsEmerged++;
          }
        }
        if (course) {
          const drug = ANTIBIOTICS[course.drugId];
          const matchFactor = course.matched ? 1 : 0.42;
          const resistPenalty = 1 - drugResist * 0.68;
          if (c.kind === "sensitive") {
            const killRate = 0.55 * matchFactor * (drug.broadSpectrum ? 1.25 : 1);
            c.hp -= killRate * dt;
            c.size = Math.max(0.28, c.size - 0.14 * dt);
            const surgeMult = plate.mutationSurgeTimer > 0 ? 3.2 : 1;
            const shiftMult = 1 + (this.shift - 1) * 0.15;
            const mutChance = 0.018 * drug.mutationMultiplier * surgeMult * shiftMult * (course.matched ? 0.8 : 1.6) * dt;
            if (c.hp > 0.2 && this.rand() < mutChance) {
              c.kind = "mutating";
              c.mutateTimer = 1.6;
              c.hp = 0.85;
            }
          } else {
            if (course.progress >= 0.52) {
              const fullCoursePower = 0.52 * matchFactor * resistPenalty * (drug.broadSpectrum ? 0.72 : 1.15);
              c.hp -= fullCoursePower * dt;
              c.size = Math.max(0.32, c.size - 0.1 * dt);
            } else {
              c.hp -= 0.04 * dt;
            }
          }
          if (c.hp <= 0) {
            c.hp = 0;
            c.dissolving = 0.01;
            continue;
          }
        } else {
          c.hp = Math.min(1, c.hp + 0.15 * dt);
          const shiftRate = 1 + (this.shift - 1) * 0.08 + (plate.isVip ? 0.18 : 0);
          if (c.kind === "sensitive") {
            const growRate = 0.13 * strain.growthRate * shiftRate * (1 - crowding * 0.82);
            c.size = Math.min(1.05, c.size + growRate * dt);
            const surgeMult = plate.mutationSurgeTimer > 0 ? 4.5 : 1;
            if (this.rand() < 8e-3 * surgeMult * dt) {
              c.kind = "mutating";
              c.mutateTimer = 2;
            }
            if (c.size >= 0.92 && plate.colonies.length + newColonies.length < MAX_COLONIES_PER_PLATE) {
              c.size = 0.55;
              newColonies.push(this.spawnColony("sensitive", c.x, c.y));
            }
          } else if (c.kind === "resistant") {
            const releaseBoost = plate.releaseSurgeTimer > 0 ? 2.55 : 1;
            const freeSpaceBoost = counts.sensitive <= 2 ? 1.55 : 1;
            const growRate = 0.145 * shiftRate * (1 - sensitiveSuppression) * releaseBoost * freeSpaceBoost * (1 - crowding * 0.65);
            c.size = Math.min(1.12, c.size + growRate * dt);
            if (c.size >= 0.88 && plate.colonies.length + newColonies.length < MAX_COLONIES_PER_PLATE) {
              c.size = 0.56;
              newColonies.push(this.spawnColony("resistant", c.x, c.y));
            }
          }
        }
      }
      plate.colonies = plate.colonies.filter((c) => c.dissolving < 1);
      for (const nc of newColonies) {
        plate.colonies.push(nc);
      }
      if (course && course.progress >= 1) {
        this.completeCourse(plate);
      }
    }
    completeCourse(plate) {
      const course = plate.course;
      if (!course) return;
      this.stats.coursesCompleted++;
      plate.lastCompletedDrug = course.drugId;
      plate.course = null;
      const resist = plate.resistanceByDrug[course.drugId];
      const drug = ANTIBIOTICS[course.drugId];
      let survivors = 0;
      for (const c of plate.colonies) {
        if (c.dissolving > 0) continue;
        if (c.kind === "sensitive") {
          c.hp = 0;
          c.dissolving = 0.01;
        } else {
          const clearChance = course.matched ? Math.max(0.35, 0.96 - resist * 0.65) : Math.max(0.2, 0.55 - resist * 0.5);
          if (this.rand() < clearChance) {
            c.hp = 0;
            c.dissolving = 0.01;
          } else {
            survivors++;
          }
        }
      }
      plate.resistanceByDrug[course.drugId] = Math.min(
        0.9,
        plate.resistanceByDrug[course.drugId] + (drug.broadSpectrum ? 0.34 : 0.16)
      );
      if (survivors === 0) {
        this.markPlateCured(plate);
      } else {
        plate.statusBanner = `${survivors} RESISTANT SURVIVORS \u2014 ROTATE DRUG!`;
        plate.statusTone = "warn";
        this.setAlert(
          `${plate.label}: Full course finished, but ${survivors} resistant mutant(s) survived. Rotate antibiotic or UV Purge!`,
          "warn",
          6
        );
        this.events.emit("sfx", "mutation_warn");
      }
    }
    markPlateCured(plate) {
      plate.curedTimer = 1.45;
      plate.course = null;
      plate.mutationSurgeTimer = 0;
      plate.releaseSurgeTimer = 0;
      plate.statusBanner = "INFECTION CLEARED!";
      plate.statusTone = "good";
      this.curedCount++;
      const baseReward = plate.isVip ? 250 : 120;
      const shiftBonus = (this.shift - 1) * 20;
      const totalReward = baseReward + shiftBonus;
      this.score += totalReward;
      if (plate.isVip) this.stats.vipsCured++;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.outbreakMeter = Math.max(0, this.outbreakMeter - (plate.isVip ? 16 : 11));
      const newShift = 1 + Math.floor(this.curedCount / PATIENTS_PER_SHIFT);
      if (newShift > this.shift) {
        this.shift = newShift;
        this.setAlert(
          `SHIFT ${this.shift} STARTED! +${totalReward} pts \u2014 Watch for surges & shortages.`,
          "good",
          6
        );
      } else {
        this.setAlert(
          `${plate.label} CURED! +${totalReward} pts \u2014 Full-course stewardship suppressed resistance.`,
          "good",
          4.5
        );
      }
      this.events.emit("sfx", "plate_cured");
      this.events.emit("plateCured", plate.slotIndex, plate.isVip, totalReward);
      this.events.emit("milestone");
    }
    replaceCuredPlate(slotIndex) {
      const strain = STRAIN_LIST[Math.floor(this.rand() * STRAIN_LIST.length)];
      const sensitiveCount = Math.min(11, 7 + Math.floor(this.shift * 0.7));
      const resistantCount = Math.min(4, 1 + Math.floor(this.shift * 0.5));
      this.plates[slotIndex] = this.createPlate(
        slotIndex,
        strain,
        false,
        sensitiveCount,
        resistantCount
      );
    }
    stepColonyPhysics(plate, dt, allowDrift) {
      const cols = plate.colonies;
      for (let i = 0; i < cols.length; i++) {
        const a = cols[i];
        a.phase += dt * (a.kind === "resistant" ? 3.2 : 2.1);
        if (!allowDrift) continue;
        for (let j = i + 1; j < cols.length; j++) {
          const b = cols[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1e-3;
          const minDist = (a.size + b.size) * 0.145;
          if (dist < minDist) {
            const push = (minDist - dist) * 1.8 * dt;
            const nx = dx / dist;
            const ny = dy / dist;
            a.vx -= nx * push;
            a.vy -= ny * push;
            b.vx += nx * push;
            b.vy += ny * push;
          }
        }
        a.x += a.vx;
        a.y += a.vy;
        a.vx *= 0.85;
        a.vy *= 0.85;
        const r = Math.hypot(a.x, a.y);
        if (r > DISH_INNER_RADIUS) {
          a.x = a.x / r * DISH_INNER_RADIUS;
          a.y = a.y / r * DISH_INNER_RADIUS;
        }
      }
    }
    stepClinicEvents(dt) {
      if (this.activeEvent.type !== "none") {
        this.activeEvent.timer -= dt;
        if (this.activeEvent.timer <= 0) {
          this.activeEvent = {
            type: "none",
            title: "",
            detail: "",
            timer: 0,
            affectedDrug: null,
            affectedSlot: null
          };
        }
        return;
      }
      this.nextEventTimer -= dt;
      if (this.nextEventTimer > 0) return;
      this.nextEventTimer = Math.max(12, 21 - this.shift * 1.4);
      const roll = this.rand();
      if (roll < 0.38) {
        const candidates = this.plates.filter((p) => p.curedTimer === 0);
        if (candidates.length === 0) return;
        const target = candidates[Math.floor(this.rand() * candidates.length)];
        target.mutationSurgeTimer = 10;
        target.statusBanner = "MUTATION SURGE!";
        target.statusTone = "danger";
        for (const c of target.colonies) {
          if (c.kind === "sensitive" && c.dissolving === 0) {
            c.kind = "mutating";
            c.mutateTimer = 1.8;
            break;
          }
        }
        this.activeEvent = {
          type: "mutation_surge",
          title: "MUTATION SURGE",
          detail: `${target.label} experiencing rapid mutations! Treat or UV Purge.`,
          timer: 10,
          affectedDrug: null,
          affectedSlot: target.slotIndex
        };
        this.setAlert(this.activeEvent.detail, "warn", 6);
        this.events.emit("sfx", "mutation_warn");
      } else if (roll < 0.72) {
        const drugId = NARROW_DRUGS[Math.floor(this.rand() * NARROW_DRUGS.length)];
        this.activeEvent = {
          type: "supply_shortage",
          title: "SUPPLY SHORTAGE",
          detail: `${ANTIBIOTICS[drugId].name} out of stock for 11s \u2014 rotate or triage!`,
          timer: 11,
          affectedDrug: drugId,
          affectedSlot: null
        };
        this.setAlert(this.activeEvent.detail, "warn", 6);
        this.events.emit("sfx", "mutation_warn");
      } else {
        const idle = this.plates.filter((p) => p.curedTimer === 0 && !p.isVip && !p.course);
        const target = idle.length > 0 ? idle[Math.floor(this.rand() * idle.length)] : this.plates[Math.floor(this.rand() * this.plates.length)];
        const strain = STRAIN_LIST[Math.floor(this.rand() * STRAIN_LIST.length)];
        this.plates[target.slotIndex] = this.createPlate(
          target.slotIndex,
          strain,
          true,
          8,
          3
        );
        this.activeEvent = {
          type: "vip_arrival",
          title: "VIP PATIENT ARRIVAL",
          detail: `VIP on ${BED_LABELS[target.slotIndex]} (${STRAINS[strain].name}) \u2014 +250 pts bonus!`,
          timer: 8,
          affectedDrug: null,
          affectedSlot: target.slotIndex
        };
        this.setAlert(this.activeEvent.detail, "warn", 6);
        this.events.emit("sfx", "mutation_warn");
      }
    }
    triggerOutbreakLockdown() {
      this.screen = "gameover";
      this.outbreakMeter = 100;
      if (this.stats.coursesAborted >= 2) {
        this.lockdownReason = `Incomplete antibiotic courses (${this.stats.coursesAborted} aborted) killed green sensitive bacteria while leaving crimson mutants free from competition.`;
      } else if (this.stats.broadSpecUses >= 3) {
        this.lockdownReason = `Heavy Broad-Spectrum usage (${this.stats.broadSpecUses}\xD7) accelerated mutation rates across the ward, selecting for multidrug-resistant superbugs.`;
      } else {
        this.lockdownReason = "Resistant crimson colonies outgrew containment across the ward. Match narrow-spectrum drugs, complete full courses, and rotate or UV Purge mutants early.";
      }
      this.events.emit("sfx", "outbreak_alarm");
      this.events.emit("lockdown", this.lockdownReason);
      this.events.emit("milestone");
    }
    getPlateCounts(plate) {
      let sensitive = 0;
      let mutating = 0;
      let resistant = 0;
      for (const c of plate.colonies) {
        if (c.dissolving > 0) continue;
        if (c.kind === "sensitive") sensitive++;
        else if (c.kind === "mutating") mutating++;
        else resistant++;
      }
      return { sensitive, mutating, resistant };
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        shift: this.shift,
        curedCount: this.curedCount,
        outbreakMeter: Math.round(this.outbreakMeter * 10) / 10,
        activeSlot: this.activeSlot,
        uvCooldown: Math.round(this.uvCooldown * 10) / 10,
        uvMaxCooldown: UV_COOLDOWN_SECONDS,
        paused: this.paused,
        plates: this.plates,
        activeEvent: this.activeEvent,
        stats: this.stats,
        alertText: this.alertText,
        alertTone: this.alertTone,
        lockdownReason: this.lockdownReason,
        lives: Math.max(0, Math.round(100 - this.outbreakMeter)),
        player: {
          activeSlot: this.activeSlot,
          score: this.score,
          shift: this.shift
        }
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const sim = new ClinicSimulation();
    const sound = new SoundManager(false);
    sound.init();
    let records = {
      schemaVersion: 1,
      highScore: 0,
      bestShift: 1,
      totalCured: 0,
      muted: false
    };
    loadRecords().then((loaded) => {
      records = loaded;
      sim.setHighScore(loaded.highScore);
      sound.setMuted(loaded.muted);
      hud.setMutedVisual(loaded.muted);
    });
    const persistRecords = () => {
      const snap = sim.getSnapshot();
      records = {
        schemaVersion: 1,
        highScore: Math.max(records.highScore, snap.highScore),
        bestShift: Math.max(records.bestShift, snap.shift),
        totalCured: records.totalCured,
        muted: sound.isMuted()
      };
      void saveRecords(records);
    };
    registerAutoSave(() => {
      const snap = sim.getSnapshot();
      return {
        schemaVersion: 1,
        highScore: Math.max(records.highScore, snap.highScore),
        bestShift: Math.max(records.bestShift, snap.shift),
        totalCured: records.totalCured,
        muted: sound.isMuted()
      };
    });
    sim.events.on("sfx", (key) => {
      sound.play(key);
    });
    sim.events.on("milestone", () => {
      records.totalCured++;
      persistRecords();
    });
    const startSession = () => {
      sound.unlockAndStartBgm();
      sound.play("ui_click");
      sim.startNewGame();
      hud.render(sim.getSnapshot());
    };
    const hud = new HudController(sim, {
      onStart: startSession,
      onRestart: startSession,
      onSelectPlate: (slotIndex) => {
        sound.unlockAndStartBgm();
        sim.selectPlate(slotIndex);
        hud.render(sim.getSnapshot());
      },
      onApplyDrug: (drugId) => {
        sound.unlockAndStartBgm();
        sim.applyAntibiotic(drugId);
        hud.render(sim.getSnapshot());
      },
      onStopDrug: () => {
        sound.unlockAndStartBgm();
        sim.stopAntibiotic();
        hud.render(sim.getSnapshot());
      },
      onUvPurge: () => {
        sound.unlockAndStartBgm();
        sim.triggerUvPurge();
        hud.render(sim.getSnapshot());
      },
      onToggleMute: () => {
        sound.unlockAndStartBgm();
        const muted = sound.toggleMute();
        hud.setMutedVisual(muted);
        persistRecords();
      }
    });
    const unlockOnce = () => {
      sound.unlockAndStartBgm();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.addEventListener("keydown", (e) => {
      const snap = sim.getSnapshot();
      if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startSession();
        return;
      }
      if (snap.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startSession();
        return;
      }
      if (snap.screen !== "playing") return;
      const k = e.key.toLowerCase();
      if (k === "1") sim.selectPlate(0);
      else if (k === "2") sim.selectPlate(1);
      else if (k === "3") sim.selectPlate(2);
      else if (k === "q") sim.applyAntibiotic("penicillin");
      else if (k === "w") sim.applyAntibiotic("macrolide");
      else if (k === "e") sim.applyAntibiotic("fluoroquin");
      else if (k === "r") sim.applyAntibiotic("broad");
      else if (k === "x") sim.stopAntibiotic();
      else if (e.code === "Space") {
        e.preventDefault();
        sim.triggerUvPurge();
      }
    });
    const clinicScene = new ClinicScene();
    clinicScene.bindSimulation(sim);
    const container = document.getElementById("game-container");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#07111e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [clinicScene]
    });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          sim.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          sim.setPaused(false);
        });
      }
    });
    let hudAccum = 0;
    const origUpdate = clinicScene.update.bind(clinicScene);
    clinicScene.update = (time, delta) => {
      origUpdate(time, delta);
      hudAccum += delta;
      if (hudAccum >= 50) {
        hudAccum = 0;
        hud.render(sim.getSnapshot());
      }
    };
    hud.render(sim.getSnapshot());
    const gameHandle = {
      get state() {
        return sim.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sim.step(dt);
        }
        hud.render(sim.getSnapshot());
      },
      pause() {
        sim.setPaused(true);
      },
      resume() {
        sim.setPaused(false);
      },
      start() {
        startSession();
      },
      restart() {
        startSession();
      },
      selectPlate(slotIndex) {
        sim.selectPlate(slotIndex);
        hud.render(sim.getSnapshot());
      },
      applyAntibiotic(drugId) {
        sim.applyAntibiotic(drugId);
        hud.render(sim.getSnapshot());
      },
      stopAntibiotic() {
        sim.stopAntibiotic();
        hud.render(sim.getSnapshot());
      },
      triggerUvPurge() {
        sim.triggerUvPurge();
        hud.render(sim.getSnapshot());
      }
    };
    window.game = gameHandle;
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWZmTjNjOS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2NvbmZpZy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0NsaW5pY1NjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBsb2FkUmVjb3JkcywgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVJlY29yZHMgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IENsaW5pY1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2xpbmljU2NlbmUnO1xuaW1wb3J0IHsgQ2xpbmljU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEFudGliaW90aWNJZCwgR2FtZUhhbmRsZSwgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBPRkwgZm9udHMgYmVmb3JlIGZpcnN0IHBhaW50XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3Qgc2ltID0gbmV3IENsaW5pY1NpbXVsYXRpb24oKTtcbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRNYW5hZ2VyKGZhbHNlKTtcbiAgc291bmQuaW5pdCgpO1xuXG4gIGxldCByZWNvcmRzOiBTYXZlUmVjb3JkID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiAwLFxuICAgIGJlc3RTaGlmdDogMSxcbiAgICB0b3RhbEN1cmVkOiAwLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgfTtcblxuICAvLyBIeWRyYXRlIHNhdmVkIHJlY29yZHMgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gIGxvYWRSZWNvcmRzKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgcmVjb3JkcyA9IGxvYWRlZDtcbiAgICBzaW0uc2V0SGlnaFNjb3JlKGxvYWRlZC5oaWdoU2NvcmUpO1xuICAgIHNvdW5kLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgaHVkLnNldE11dGVkVmlzdWFsKGxvYWRlZC5tdXRlZCk7XG4gIH0pO1xuXG4gIGNvbnN0IHBlcnNpc3RSZWNvcmRzID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IHNuYXAgPSBzaW0uZ2V0U25hcHNob3QoKTtcbiAgICByZWNvcmRzID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgocmVjb3Jkcy5oaWdoU2NvcmUsIHNuYXAuaGlnaFNjb3JlKSxcbiAgICAgIGJlc3RTaGlmdDogTWF0aC5tYXgocmVjb3Jkcy5iZXN0U2hpZnQsIHNuYXAuc2hpZnQpLFxuICAgICAgdG90YWxDdXJlZDogcmVjb3Jkcy50b3RhbEN1cmVkLFxuICAgICAgbXV0ZWQ6IHNvdW5kLmlzTXV0ZWQoKSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVJlY29yZHMocmVjb3Jkcyk7XG4gIH07XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNpbS5nZXRTbmFwc2hvdCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChyZWNvcmRzLmhpZ2hTY29yZSwgc25hcC5oaWdoU2NvcmUpLFxuICAgICAgYmVzdFNoaWZ0OiBNYXRoLm1heChyZWNvcmRzLmJlc3RTaGlmdCwgc25hcC5zaGlmdCksXG4gICAgICB0b3RhbEN1cmVkOiByZWNvcmRzLnRvdGFsQ3VyZWQsXG4gICAgICBtdXRlZDogc291bmQuaXNNdXRlZCgpLFxuICAgIH07XG4gIH0pO1xuXG4gIHNpbS5ldmVudHMub24oJ3NmeCcsIChrZXkpID0+IHtcbiAgICBzb3VuZC5wbGF5KGtleSk7XG4gIH0pO1xuXG4gIHNpbS5ldmVudHMub24oJ21pbGVzdG9uZScsICgpID0+IHtcbiAgICByZWNvcmRzLnRvdGFsQ3VyZWQrKztcbiAgICBwZXJzaXN0UmVjb3JkcygpO1xuICB9KTtcblxuICBjb25zdCBzdGFydFNlc3Npb24gPSAoKTogdm9pZCA9PiB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5KCd1aV9jbGljaycpO1xuICAgIHNpbS5zdGFydE5ld0dhbWUoKTtcbiAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgfTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihzaW0sIHtcbiAgICBvblN0YXJ0OiBzdGFydFNlc3Npb24sXG4gICAgb25SZXN0YXJ0OiBzdGFydFNlc3Npb24sXG4gICAgb25TZWxlY3RQbGF0ZTogKHNsb3RJbmRleCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS5zZWxlY3RQbGF0ZShzbG90SW5kZXgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBvbkFwcGx5RHJ1ZzogKGRydWdJZDogQW50aWJpb3RpY0lkKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLmFwcGx5QW50aWJpb3RpYyhkcnVnSWQpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBvblN0b3BEcnVnOiAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc2ltLnN0b3BBbnRpYmlvdGljKCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIG9uVXZQdXJnZTogKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNpbS50cmlnZ2VyVXZQdXJnZSgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIGh1ZC5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgICBwZXJzaXN0UmVjb3JkcygpO1xuICAgIH0sXG4gIH0pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvblxuICBjb25zdCB1bmxvY2tPbmNlID0gKCk6IHZvaWQgPT4ge1xuICAgIHNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGZhc3QgY2xpbmljYWwgdHJpYWdlXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBjb25zdCBzbmFwID0gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRTZXNzaW9uKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0U2Vzc2lvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgayA9IGUua2V5LnRvTG93ZXJDYXNlKCk7XG4gICAgaWYgKGsgPT09ICcxJykgc2ltLnNlbGVjdFBsYXRlKDApO1xuICAgIGVsc2UgaWYgKGsgPT09ICcyJykgc2ltLnNlbGVjdFBsYXRlKDEpO1xuICAgIGVsc2UgaWYgKGsgPT09ICczJykgc2ltLnNlbGVjdFBsYXRlKDIpO1xuICAgIGVsc2UgaWYgKGsgPT09ICdxJykgc2ltLmFwcGx5QW50aWJpb3RpYygncGVuaWNpbGxpbicpO1xuICAgIGVsc2UgaWYgKGsgPT09ICd3Jykgc2ltLmFwcGx5QW50aWJpb3RpYygnbWFjcm9saWRlJyk7XG4gICAgZWxzZSBpZiAoayA9PT0gJ2UnKSBzaW0uYXBwbHlBbnRpYmlvdGljKCdmbHVvcm9xdWluJyk7XG4gICAgZWxzZSBpZiAoayA9PT0gJ3InKSBzaW0uYXBwbHlBbnRpYmlvdGljKCdicm9hZCcpO1xuICAgIGVsc2UgaWYgKGsgPT09ICd4Jykgc2ltLnN0b3BBbnRpYmlvdGljKCk7XG4gICAgZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzaW0udHJpZ2dlclV2UHVyZ2UoKTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGNsaW5pY1NjZW5lID0gbmV3IENsaW5pY1NjZW5lKCk7XG4gIGNsaW5pY1NjZW5lLmJpbmRTaW11bGF0aW9uKHNpbSk7XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykhO1xuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxMTFlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2NsaW5pY1NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5zdHlsZS50b3VjaEFjdGlvbiA9ICdub25lJztcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2ltLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFN5bmMgSFVEIGF0IHNtb290aCB+MjAgSHogKHBsdXMgaW5zdGFudCBzeW5jIG9uIHVzZXIgYWN0aW9ucylcbiAgbGV0IGh1ZEFjY3VtID0gMDtcbiAgY29uc3Qgb3JpZ1VwZGF0ZSA9IGNsaW5pY1NjZW5lLnVwZGF0ZS5iaW5kKGNsaW5pY1NjZW5lKTtcbiAgY2xpbmljU2NlbmUudXBkYXRlID0gKHRpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcikgPT4ge1xuICAgIG9yaWdVcGRhdGUodGltZSwgZGVsdGEpO1xuICAgIGh1ZEFjY3VtICs9IGRlbHRhO1xuICAgIGlmIChodWRBY2N1bSA+PSA1MCkge1xuICAgICAgaHVkQWNjdW0gPSAwO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9O1xuXG4gIC8vIEluaXRpYWwgSFVEIHJlbmRlclxuICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGUgb24gd2luZG93LmdhbWVcbiAgY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2ltLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2ltLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNpbS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0uc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0KCkge1xuICAgICAgc3RhcnRTZXNzaW9uKCk7XG4gICAgfSxcbiAgICByZXN0YXJ0KCkge1xuICAgICAgc3RhcnRTZXNzaW9uKCk7XG4gICAgfSxcbiAgICBzZWxlY3RQbGF0ZShzbG90SW5kZXg6IG51bWJlcikge1xuICAgICAgc2ltLnNlbGVjdFBsYXRlKHNsb3RJbmRleCk7XG4gICAgICBodWQucmVuZGVyKHNpbS5nZXRTbmFwc2hvdCgpKTtcbiAgICB9LFxuICAgIGFwcGx5QW50aWJpb3RpYyhkcnVnSWQ6IEFudGliaW90aWNJZCkge1xuICAgICAgc2ltLmFwcGx5QW50aWJpb3RpYyhkcnVnSWQpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICBzdG9wQW50aWJpb3RpYygpIHtcbiAgICAgIHNpbS5zdG9wQW50aWJpb3RpYygpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgICB0cmlnZ2VyVXZQdXJnZSgpIHtcbiAgICAgIHNpbS50cmlnZ2VyVXZQdXJnZSgpO1xuICAgICAgaHVkLnJlbmRlcihzaW0uZ2V0U25hcHNob3QoKSk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncGlwZXR0ZV9kb3NlJ1xuICB8ICdwbGF0ZV9jdXJlZCdcbiAgfCAnaW5jb21wbGV0ZV93YXJuJ1xuICB8ICdtdXRhdGlvbl93YXJuJ1xuICB8ICd1dl9zdGVyaWxpemUnXG4gIHwgJ291dGJyZWFrX2FsYXJtJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFNGWF9GSUxFUzogUmVjb3JkPFNmeEtleSwgeyBzcmM6IHN0cmluZzsgdm9sdW1lOiBudW1iZXIgfT4gPSB7XG4gIHBpcGV0dGVfZG9zZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vcGlwZXR0ZV9kb3NlLndhdicsIHZvbHVtZTogMC41NSB9LFxuICBwbGF0ZV9jdXJlZDogeyBzcmM6ICdhc3NldHMvYXVkaW8vcGxhdGVfY3VyZWQud2F2Jywgdm9sdW1lOiAwLjY1IH0sXG4gIGluY29tcGxldGVfd2FybjogeyBzcmM6ICdhc3NldHMvYXVkaW8vaW5jb21wbGV0ZV93YXJuLndhdicsIHZvbHVtZTogMC42IH0sXG4gIG11dGF0aW9uX3dhcm46IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL211dGF0aW9uX3dhcm4ud2F2Jywgdm9sdW1lOiAwLjUgfSxcbiAgdXZfc3RlcmlsaXplOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby91dl9zdGVyaWxpemUud2F2Jywgdm9sdW1lOiAwLjYgfSxcbiAgb3V0YnJlYWtfYWxhcm06IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL291dGJyZWFrX2FsYXJtLndhdicsIHZvbHVtZTogMC42NSB9LFxuICB1aV9jbGljazogeyBzcmM6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jywgdm9sdW1lOiAwLjQ1IH0sXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vYmdtX2NsaW5pYy5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMjgsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgKE9iamVjdC5rZXlzKFNGWF9GSUxFUykgYXMgU2Z4S2V5W10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gU0ZYX0ZJTEVTW2tleV07XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtjZmcuc3JjXSxcbiAgICAgICAgdm9sdW1lOiBjZmcudm9sdW1lLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnbSkgdGhpcy5pbml0KCk7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBbnRpYmlvdGljSWQsIFN0cmFpblR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTdHJhaW5JbmZvIHtcbiAgaWQ6IFN0cmFpblR5cGU7XG4gIG5hbWU6IHN0cmluZztcbiAgY29kZTogc3RyaW5nO1xuICB0YXJnZXREcnVnOiBBbnRpYmlvdGljSWQ7XG4gIGFjY2VudEhleDogc3RyaW5nO1xuICBncm93dGhSYXRlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQW50aWJpb3RpY0luZm8ge1xuICBpZDogQW50aWJpb3RpY0lkO1xuICBuYW1lOiBzdHJpbmc7XG4gIHNob3J0TmFtZTogc3RyaW5nO1xuICB0YXJnZXRTdHJhaW46IFN0cmFpblR5cGUgfCAnYWxsJztcbiAgdGFyZ2V0TGFiZWw6IHN0cmluZztcbiAgYWNjZW50SGV4OiBzdHJpbmc7XG4gIGFjY2VudEludDogbnVtYmVyO1xuICBjb3Vyc2VEdXJhdGlvbjogbnVtYmVyO1xuICBtdXRhdGlvbk11bHRpcGxpZXI6IG51bWJlcjtcbiAgYnJvYWRTcGVjdHJ1bTogYm9vbGVhbjtcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFNUUkFJTlM6IFJlY29yZDxTdHJhaW5UeXBlLCBTdHJhaW5JbmZvPiA9IHtcbiAgYWxwaGE6IHtcbiAgICBpZDogJ2FscGhhJyxcbiAgICBuYW1lOiAnQ29jY2ktXHUwM0IxJyxcbiAgICBjb2RlOiAnXHUwM0IxJyxcbiAgICB0YXJnZXREcnVnOiAncGVuaWNpbGxpbicsXG4gICAgYWNjZW50SGV4OiAnIzM4ZThmZicsXG4gICAgZ3Jvd3RoUmF0ZTogMS4wLFxuICB9LFxuICBiZXRhOiB7XG4gICAgaWQ6ICdiZXRhJyxcbiAgICBuYW1lOiAnQmFjaWxsaS1cdTAzQjInLFxuICAgIGNvZGU6ICdcdTAzQjInLFxuICAgIHRhcmdldERydWc6ICdtYWNyb2xpZGUnLFxuICAgIGFjY2VudEhleDogJyM0YWRlODAnLFxuICAgIGdyb3d0aFJhdGU6IDEuMDUsXG4gIH0sXG4gIGdhbW1hOiB7XG4gICAgaWQ6ICdnYW1tYScsXG4gICAgbmFtZTogJ1NwaXJpbGxhLVx1MDNCMycsXG4gICAgY29kZTogJ1x1MDNCMycsXG4gICAgdGFyZ2V0RHJ1ZzogJ2ZsdW9yb3F1aW4nLFxuICAgIGFjY2VudEhleDogJyNjMDg0ZmMnLFxuICAgIGdyb3d0aFJhdGU6IDEuMSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBBTlRJQklPVElDUzogUmVjb3JkPEFudGliaW90aWNJZCwgQW50aWJpb3RpY0luZm8+ID0ge1xuICBwZW5pY2lsbGluOiB7XG4gICAgaWQ6ICdwZW5pY2lsbGluJyxcbiAgICBuYW1lOiAnUGVuaWNpbGxpbi1HJyxcbiAgICBzaG9ydE5hbWU6ICdQRU4tRycsXG4gICAgdGFyZ2V0U3RyYWluOiAnYWxwaGEnLFxuICAgIHRhcmdldExhYmVsOiAnVGFyZ2V0cyBcdTAzQjEnLFxuICAgIGFjY2VudEhleDogJyMzOGU4ZmYnLFxuICAgIGFjY2VudEludDogMHgzOGU4ZmYsXG4gICAgY291cnNlRHVyYXRpb246IDcuMixcbiAgICBtdXRhdGlvbk11bHRpcGxpZXI6IDEuMCxcbiAgICBicm9hZFNwZWN0cnVtOiBmYWxzZSxcbiAgICBkZXNjcmlwdGlvbjogJ05hcnJvdy1zcGVjdHJ1bSBcdTAzQjItbGFjdGFtLiBDbGVhbmx5IGNsZWFycyBDb2NjaS1cdTAzQjEgd2hlbiBjb21wbGV0ZWQuJyxcbiAgfSxcbiAgbWFjcm9saWRlOiB7XG4gICAgaWQ6ICdtYWNyb2xpZGUnLFxuICAgIG5hbWU6ICdNYWNyb2xpZGUtWCcsXG4gICAgc2hvcnROYW1lOiAnTUFDLVgnLFxuICAgIHRhcmdldFN0cmFpbjogJ2JldGEnLFxuICAgIHRhcmdldExhYmVsOiAnVGFyZ2V0cyBcdTAzQjInLFxuICAgIGFjY2VudEhleDogJyMyZGQ0YmYnLFxuICAgIGFjY2VudEludDogMHgyZGQ0YmYsXG4gICAgY291cnNlRHVyYXRpb246IDcuMixcbiAgICBtdXRhdGlvbk11bHRpcGxpZXI6IDEuMCxcbiAgICBicm9hZFNwZWN0cnVtOiBmYWxzZSxcbiAgICBkZXNjcmlwdGlvbjogJ05hcnJvdy1zcGVjdHJ1bSBwcm90ZWluIGJsb2NrZXIuIElkZWFsIGZvciBCYWNpbGxpLVx1MDNCMiBpbmZlY3Rpb25zLicsXG4gIH0sXG4gIGZsdW9yb3F1aW46IHtcbiAgICBpZDogJ2ZsdW9yb3F1aW4nLFxuICAgIG5hbWU6ICdGbHVvcm9xdWluLVonLFxuICAgIHNob3J0TmFtZTogJ0ZMUS1aJyxcbiAgICB0YXJnZXRTdHJhaW46ICdnYW1tYScsXG4gICAgdGFyZ2V0TGFiZWw6ICdUYXJnZXRzIFx1MDNCMycsXG4gICAgYWNjZW50SGV4OiAnI2MwODRmYycsXG4gICAgYWNjZW50SW50OiAweGMwODRmYyxcbiAgICBjb3Vyc2VEdXJhdGlvbjogNy4yLFxuICAgIG11dGF0aW9uTXVsdGlwbGllcjogMS4wLFxuICAgIGJyb2FkU3BlY3RydW06IGZhbHNlLFxuICAgIGRlc2NyaXB0aW9uOiAnTmFycm93LXNwZWN0cnVtIEROQSBneXJhc2UgaW5oaWJpdG9yLiBUYXJnZXRzIFNwaXJpbGxhLVx1MDNCMy4nLFxuICB9LFxuICBicm9hZDoge1xuICAgIGlkOiAnYnJvYWQnLFxuICAgIG5hbWU6ICdCcm9hZC1TcGVjJyxcbiAgICBzaG9ydE5hbWU6ICdCUk9BRCcsXG4gICAgdGFyZ2V0U3RyYWluOiAnYWxsJyxcbiAgICB0YXJnZXRMYWJlbDogJ0FsbCAoSGlnaCBSaXNrKScsXG4gICAgYWNjZW50SGV4OiAnI2ZiYmYyNCcsXG4gICAgYWNjZW50SW50OiAweGZiYmYyNCxcbiAgICBjb3Vyc2VEdXJhdGlvbjogNS44LFxuICAgIG11dGF0aW9uTXVsdGlwbGllcjogMy4xLFxuICAgIGJyb2FkU3BlY3RydW06IHRydWUsXG4gICAgZGVzY3JpcHRpb246ICdIaXRzIFx1MDNCMS9cdTAzQjIvXHUwM0IzIHJhcGlkbHksIGJ1dCBkcml2ZXMgaGVhdnkgbXV0YXRpb24gJiByZXNpc3RhbmNlIHByZXNzdXJlIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgQU5USUJJT1RJQ19PUkRFUjogQW50aWJpb3RpY0lkW10gPSBbXG4gICdwZW5pY2lsbGluJyxcbiAgJ21hY3JvbGlkZScsXG4gICdmbHVvcm9xdWluJyxcbiAgJ2Jyb2FkJyxcbl07XG5cbmV4cG9ydCBjb25zdCBXQVJEX1NJWkUgPSAzO1xuZXhwb3J0IGNvbnN0IE1BWF9DT0xPTklFU19QRVJfUExBVEUgPSA0MjtcbmV4cG9ydCBjb25zdCBESVNIX0lOTkVSX1JBRElVUyA9IDAuNzY7XG5leHBvcnQgY29uc3QgVVZfQ09PTERPV05fU0VDT05EUyA9IDE1LjA7XG5leHBvcnQgY29uc3QgUEFUSUVOVFNfUEVSX1NISUZUID0gNDtcblxuZXhwb3J0IGNvbnN0IEJJT0xPR1lfVElQUzogc3RyaW5nW10gPSBbXG4gICdGaW5pc2ggZnVsbCBjb3Vyc2VzISBTdG9wcGluZyBlYXJseSBraWxscyBncmVlbiBzZW5zaXRpdmUgY2VsbHMsIGZyZWVpbmcgY3JpbXNvbiBtdXRhbnRzIGZyb20gY29tcGV0aXRpb24uJyxcbiAgJ01hdGNoIG5hcnJvdy1zcGVjdHJ1bSBkcnVncyAoXHUwM0IxXHUyMTkyUEVOLUcsIFx1MDNCMlx1MjE5Mk1BQy1YLCBcdTAzQjNcdTIxOTJGTFEtWikgdG8gbWluaW1pemUgcmVzaXN0YW5jZSBzZWxlY3Rpb24uJyxcbiAgJ1JvdGF0ZSBkcnVncyBpZiBhIGRpc2ggYnVpbGRzIHNpbmdsZS1kcnVnIHJlc2lzdGFuY2UsIG9yIGJsYXN0IG11dGFudHMgd2l0aCBVViBQdXJnZS4nLFxuICAnQnJvYWQtU3BlYyB3b3JrcyBvbiBhbnkgc3RyYWluIGR1cmluZyBzaG9ydGFnZXMsIGJ1dCBzcGlrZXMgbXV0YXRpb24gcmF0ZSAzXHUwMEQ3LicsXG4gICdOYXR1cmFsIHNlbGVjdGlvbiBmYXZvcnMgcmVzaXN0YW50IG11dGFudHMgd2hlbmV2ZXIgc2Vuc2l0aXZlIGNvbXBldGl0b3JzIGFyZSB3aXBlZCBvdXQgaGFsZndheS4nLFxuXTtcbiIsICJpbXBvcnQgeyBBTlRJQklPVElDX09SREVSLCBBTlRJQklPVElDUywgU1RSQUlOUyB9IGZyb20gJy4vY29uZmlnJztcbmltcG9ydCB0eXBlIHsgQ2xpbmljU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IEFudGliaW90aWNJZCwgR2FtZVN0YXRlU25hcHNob3QsIFBhdGllbnRQbGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RQbGF0ZTogKHNsb3RJbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkFwcGx5RHJ1ZzogKGRydWdJZDogQW50aWJpb3RpY0lkKSA9PiB2b2lkO1xuICBvblN0b3BEcnVnOiAoKSA9PiB2b2lkO1xuICBvblV2UHVyZ2U6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNpbTogQ2xpbmljU2ltdWxhdGlvbjtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVwbGF5SHVkOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsU2hpZnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQ3VyZWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsT3V0YnJlYWtGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE91dGJyZWFrUGN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsRXZlbnRCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRXZlbnRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxFdmVudERldGFpbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbERpc2hIZWFkZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQWxlcnRCYXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVCZXN0OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHBsYXRlQ2FyZHM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBkcnVnQnV0dG9ucyA9IG5ldyBNYXA8QW50aWJpb3RpY0lkLCBIVE1MQnV0dG9uRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSBlbFN0b3BCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsVXZCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQ291cnNlSW5mbzogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbEdvUmVhc29uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29CZXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvQ3VyZWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29TaGlmdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHb0NvbXBsZXRlZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHb0Fib3J0ZWQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29Sb3RhdGlvbnM6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbGFzdFNjcmVlbjogc3RyaW5nID0gJyc7XG5cbiAgY29uc3RydWN0b3Ioc2ltOiBDbGluaWNTaW11bGF0aW9uLCBjYjogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gICAgdGhpcy5jYiA9IGNiO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICAgIHRoaXMuZ2FtZXBsYXlIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZXBsYXktaHVkJykhO1xuXG4gICAgdGhpcy5lbFNoaWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdCcpITtcbiAgICB0aGlzLmVsQ3VyZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWN1cmVkJykhO1xuICAgIHRoaXMuZWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5lbE91dGJyZWFrRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdXRicmVhay1maWxsJykhO1xuICAgIHRoaXMuZWxPdXRicmVha1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdXRicmVhay1wY3QnKSE7XG4gICAgdGhpcy5lbE11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsRXZlbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtYmFubmVyJykhO1xuICAgIHRoaXMuZWxFdmVudFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LXRpdGxlJykhO1xuICAgIHRoaXMuZWxFdmVudERldGFpbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdldmVudC1kZXRhaWwnKSE7XG5cbiAgICB0aGlzLmVsRGlzaEhlYWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNoLWhlYWRlcicpITtcbiAgICB0aGlzLmVsQWxlcnRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFyJykhO1xuICAgIHRoaXMuZWxUaXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcblxuICAgIHRoaXMuZWxTdG9wQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFV2QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11dicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxDb3Vyc2VJbmZvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvdXJzZS1pbmZvJykhO1xuXG4gICAgdGhpcy5lbEdvUmVhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXJlYXNvbicpITtcbiAgICB0aGlzLmVsR29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbiAgICB0aGlzLmVsR29CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSE7XG4gICAgdGhpcy5lbEdvQ3VyZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tY3VyZWQnKSE7XG4gICAgdGhpcy5lbEdvU2hpZnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2hpZnQnKSE7XG4gICAgdGhpcy5lbEdvQ29tcGxldGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWNvbXBsZXRlZCcpITtcbiAgICB0aGlzLmVsR29BYm9ydGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWFib3J0ZWQnKSE7XG4gICAgdGhpcy5lbEdvUm90YXRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXJvdGF0aW9ucycpITtcblxuICAgIHRoaXMuYmluZFN0YXRpY0NvbnRyb2xzKCk7XG4gICAgdGhpcy5idWlsZFdhcmRDYXJkcygpO1xuICAgIHRoaXMuYnVpbGREcnVnQnV0dG9ucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICAgIHN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0KCkpO1xuXG4gICAgY29uc3QgcmVzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpITtcbiAgICByZXN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlc3RhcnQoKSk7XG5cbiAgICB0aGlzLmVsTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuZWxTdG9wQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0b3BEcnVnKCkpO1xuICAgIHRoaXMuZWxVdkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25VdlB1cmdlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdhcmRDYXJkcygpOiB2b2lkIHtcbiAgICBjb25zdCByYWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dhcmQtcmFpbCcpITtcbiAgICByYWlsLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMucGxhdGVDYXJkcyA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnd2FyZC1jYXJkJztcbiAgICAgIGJ0bi5kYXRhc2V0LnNsb3QgPSBTdHJpbmcoaSk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwid2MtdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3Yy1sYWJlbFwiPkJFRCAke1N0cmluZy5mcm9tQ2hhckNvZGUoNjUgKyBpKX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3Yy1zdHJhaW5cIj5cdTAzQjE8L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwid2MtYmFyc1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ3Yy1iYXItc2Vuc1wiIHN0eWxlPVwid2lkdGg6NzAlXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIndjLWJhci1yZXNcIiBzdHlsZT1cIndpZHRoOjE1JVwiPjwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIndjLW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIndjLWNvdW50c1wiPjBHIC8gMFI8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJ3Yy10YWdcIj5JRExFPC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIndjLWNvdXJzZS10cmFja1wiPjxkaXYgY2xhc3M9XCJ3Yy1jb3Vyc2UtZmlsbFwiPjwvZGl2PjwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TZWxlY3RQbGF0ZShpKSk7XG4gICAgICByYWlsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnBsYXRlQ2FyZHMucHVzaChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREcnVnQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJ1Zy1saXN0JykhO1xuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmRydWdCdXR0b25zLmNsZWFyKCk7XG5cbiAgICBjb25zdCBob3RrZXlzOiBSZWNvcmQ8QW50aWJpb3RpY0lkLCBzdHJpbmc+ID0ge1xuICAgICAgcGVuaWNpbGxpbjogJ1EnLFxuICAgICAgbWFjcm9saWRlOiAnVycsXG4gICAgICBmbHVvcm9xdWluOiAnRScsXG4gICAgICBicm9hZDogJ1InLFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IGlkIG9mIEFOVElCSU9USUNfT1JERVIpIHtcbiAgICAgIGNvbnN0IGluZm8gPSBBTlRJQklPVElDU1tpZF07XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGRydWctYnRuICR7aW5mby5icm9hZFNwZWN0cnVtID8gJ2RydWctYnJvYWQnIDogJyd9YDtcbiAgICAgIGJ0bi5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1hY2NlbnQnLCBpbmZvLmFjY2VudEhleCk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiZGItdG9wXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJkYi1uYW1lXCI+JHtpbmZvLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGItYmFkZ2VcIj4ke2luZm8udGFyZ2V0TGFiZWx9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImRiLXN1YlwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGItcmVzXCI+UmVzaXN0OiAwJTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImRiLWtleVwiPlske2hvdGtleXNbaWRdfV08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi50aXRsZSA9IGluZm8uZGVzY3JpcHRpb247XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uQXBwbHlEcnVnKGlkKSk7XG4gICAgICBjb250YWluZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMuZHJ1Z0J1dHRvbnMuc2V0KGlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZWxNdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQVVESU86IE9GRicgOiAnQVVESU86IE9OJztcbiAgICB0aGlzLmVsTXV0ZUJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtdXRlZCcsIG11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09IHRoaXMubGFzdFNjcmVlbikge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLmdhbWVwbGF5SHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKHNuYXAuaGlnaFNjb3JlID4gMCkge1xuICAgICAgICB0aGlzLmVsVGl0bGVCZXN0LnRleHRDb250ZW50ID0gYEJFU1QgU0NPUkU6ICR7c25hcC5oaWdoU2NvcmV9YDtcbiAgICAgICAgdGhpcy5lbFRpdGxlQmVzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxUaXRsZUJlc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmVsR29SZWFzb24udGV4dENvbnRlbnQgPSBzbmFwLmxvY2tkb3duUmVhc29uO1xuICAgICAgdGhpcy5lbEdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgICB0aGlzLmVsR29CZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuZWxHb0N1cmVkLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuY3VyZWRDb3VudCk7XG4gICAgICB0aGlzLmVsR29TaGlmdC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNoaWZ0KTtcbiAgICAgIHRoaXMuZWxHb0NvbXBsZXRlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnN0YXRzLmNvdXJzZXNDb21wbGV0ZWQpO1xuICAgICAgdGhpcy5lbEdvQWJvcnRlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnN0YXRzLmNvdXJzZXNBYm9ydGVkKTtcbiAgICAgIHRoaXMuZWxHb1JvdGF0aW9ucy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnN0YXRzLnJvdGF0aW9uc1VzZWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRvcCB0ZWxlbWV0cnlcbiAgICB0aGlzLmVsU2hpZnQudGV4dENvbnRlbnQgPSBgU0hJRlQgJHtzbmFwLnNoaWZ0fWA7XG4gICAgdGhpcy5lbEN1cmVkLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuY3VyZWRDb3VudCk7XG4gICAgdGhpcy5lbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuXG4gICAgY29uc3Qgb3V0YnJlYWsgPSBNYXRoLm1pbigxMDAsIE1hdGgubWF4KDAsIE1hdGgucm91bmQoc25hcC5vdXRicmVha01ldGVyKSkpO1xuICAgIHRoaXMuZWxPdXRicmVha0ZpbGwuc3R5bGUud2lkdGggPSBgJHtvdXRicmVha30lYDtcbiAgICB0aGlzLmVsT3V0YnJlYWtQY3QudGV4dENvbnRlbnQgPSBgJHtvdXRicmVha30lYDtcbiAgICB0aGlzLmVsT3V0YnJlYWtGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIG91dGJyZWFrID49IDcwKTtcbiAgICB0aGlzLmVsT3V0YnJlYWtGaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3dhcm4nLCBvdXRicmVhayA+PSA0MCAmJiBvdXRicmVhayA8IDcwKTtcblxuICAgIC8vIENsaW5pYyBldmVudCBiYW5uZXJcbiAgICBpZiAoc25hcC5hY3RpdmVFdmVudC50eXBlICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuZWxFdmVudEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxFdmVudFRpdGxlLnRleHRDb250ZW50ID0gYCR7c25hcC5hY3RpdmVFdmVudC50aXRsZX0gKCR7TWF0aC5jZWlsKHNuYXAuYWN0aXZlRXZlbnQudGltZXIpfXMpYDtcbiAgICAgIHRoaXMuZWxFdmVudERldGFpbC50ZXh0Q29udGVudCA9IHNuYXAuYWN0aXZlRXZlbnQuZGV0YWlsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsRXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gV2FyZCBjYXJkc1xuICAgIHNuYXAucGxhdGVzLmZvckVhY2goKHBsYXRlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLnBsYXRlQ2FyZHNbaWR4XTtcbiAgICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVQbGF0ZUNhcmQoY2FyZCwgcGxhdGUsIGlkeCA9PT0gc25hcC5hY3RpdmVTbG90KTtcbiAgICB9KTtcblxuICAgIC8vIEFjdGl2ZSBwbGF0ZSBoZWFkZXIgJiBjb25zb2xlXG4gICAgY29uc3QgYWN0aXZlUGxhdGUgPSBzbmFwLnBsYXRlc1tzbmFwLmFjdGl2ZVNsb3RdO1xuICAgIGlmIChhY3RpdmVQbGF0ZSkge1xuICAgICAgY29uc3QgY291bnRzID0gdGhpcy5zaW0uZ2V0UGxhdGVDb3VudHMoYWN0aXZlUGxhdGUpO1xuICAgICAgY29uc3Qgc3RyYWluID0gU1RSQUlOU1thY3RpdmVQbGF0ZS5zdHJhaW5dO1xuICAgICAgdGhpcy5lbERpc2hIZWFkZXIuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImRoLWJlZFwiPiR7YWN0aXZlUGxhdGUubGFiZWx9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImRoLXNlcFwiPlx1MDBCNzwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJkaC1zdHJhaW5cIiBzdHlsZT1cImNvbG9yOiR7c3RyYWluLmFjY2VudEhleH1cIj4ke3N0cmFpbi5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJkaC1zZXBcIj5cdTAwQjc8L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiZGgtc2Vuc1wiPiR7Y291bnRzLnNlbnNpdGl2ZX0gU2Vuc2l0aXZlPC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImRoLXJlc1wiPiR7Y291bnRzLnJlc2lzdGFudCArIGNvdW50cy5tdXRhdGluZ30gUmVzaXN0YW50PC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgLy8gVXBkYXRlIGNvdXJzZSBpbmZvICYgU3RvcCBidXR0b25cbiAgICAgIGlmIChhY3RpdmVQbGF0ZS5jb3Vyc2UpIHtcbiAgICAgICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZChhY3RpdmVQbGF0ZS5jb3Vyc2UucHJvZ3Jlc3MgKiAxMDApO1xuICAgICAgICBjb25zdCBkcnVnID0gQU5USUJJT1RJQ1NbYWN0aXZlUGxhdGUuY291cnNlLmRydWdJZF07XG4gICAgICAgIHRoaXMuZWxDb3Vyc2VJbmZvLnRleHRDb250ZW50ID0gYEFjdGl2ZTogJHtkcnVnLnNob3J0TmFtZX0gKCR7cGN0fSUpIFx1MjAxNCBGaW5pc2ggMTAwJSFgO1xuICAgICAgICB0aGlzLmVsQ291cnNlSW5mby5jbGFzc05hbWUgPSAnY291cnNlLWluZm8gYWN0aXZlJztcbiAgICAgICAgdGhpcy5lbFN0b3BCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5lbFN0b3BCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICAgIHBjdCA+PSAxMCAmJiBwY3QgPCA5NCA/ICdBQk9SVCBDT1VSU0UgKFJJU0shKScgOiAnU1RPUCBDT1VSU0UnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5lbENvdXJzZUluZm8udGV4dENvbnRlbnQgPSBhY3RpdmVQbGF0ZS5zdGF0dXNCYW5uZXI7XG4gICAgICAgIHRoaXMuZWxDb3Vyc2VJbmZvLmNsYXNzTmFtZSA9IGBjb3Vyc2UtaW5mbyB0b25lLSR7YWN0aXZlUGxhdGUuc3RhdHVzVG9uZX1gO1xuICAgICAgICB0aGlzLmVsU3RvcEJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuZWxTdG9wQnRuLnRleHRDb250ZW50ID0gJ05PIEFDVElWRSBDT1VSU0UnO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgZHJ1ZyBidXR0b25zXG4gICAgICBmb3IgKGNvbnN0IGlkIG9mIEFOVElCSU9USUNfT1JERVIpIHtcbiAgICAgICAgY29uc3QgYnRuID0gdGhpcy5kcnVnQnV0dG9ucy5nZXQoaWQpITtcbiAgICAgICAgY29uc3QgaW5mbyA9IEFOVElCSU9USUNTW2lkXTtcbiAgICAgICAgY29uc3QgaXNTaG9ydGFnZSA9XG4gICAgICAgICAgc25hcC5hY3RpdmVFdmVudC50eXBlID09PSAnc3VwcGx5X3Nob3J0YWdlJyAmJlxuICAgICAgICAgIHNuYXAuYWN0aXZlRXZlbnQuYWZmZWN0ZWREcnVnID09PSBpZDtcbiAgICAgICAgY29uc3QgaXNNYXRjaGVkID0gIWluZm8uYnJvYWRTcGVjdHJ1bSAmJiBpbmZvLnRhcmdldFN0cmFpbiA9PT0gYWN0aXZlUGxhdGUuc3RyYWluO1xuICAgICAgICBjb25zdCBpc1J1bm5pbmcgPSBhY3RpdmVQbGF0ZS5jb3Vyc2U/LmRydWdJZCA9PT0gaWQ7XG4gICAgICAgIGNvbnN0IHJlc1BjdCA9IE1hdGgucm91bmQoYWN0aXZlUGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1tpZF0gKiAxMDApO1xuXG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IGlzU2hvcnRhZ2UgfHwgYWN0aXZlUGxhdGUuY3VyZWRUaW1lciA+IDA7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdtYXRjaGVkJywgaXNNYXRjaGVkICYmICFpc1Nob3J0YWdlKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3J1bm5pbmcnLCBpc1J1bm5pbmcpO1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2hvcnRhZ2UnLCBpc1Nob3J0YWdlKTtcblxuICAgICAgICBjb25zdCBiYWRnZSA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuZGItYmFkZ2UnKSE7XG4gICAgICAgIGlmIChpc1Nob3J0YWdlKSB7XG4gICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSAnT1VUIE9GIFNUT0NLJztcbiAgICAgICAgfSBlbHNlIGlmIChpc1J1bm5pbmcpIHtcbiAgICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9ICdET1NJTkcnO1xuICAgICAgICB9IGVsc2UgaWYgKGlzTWF0Y2hlZCkge1xuICAgICAgICAgIGJhZGdlLnRleHRDb250ZW50ID0gYE1BVENIICR7U1RSQUlOU1thY3RpdmVQbGF0ZS5zdHJhaW5dLmNvZGV9YDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGluZm8udGFyZ2V0TGFiZWw7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCByZXNFbCA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuZGItcmVzJykhO1xuICAgICAgICByZXNFbC50ZXh0Q29udGVudCA9IHJlc1BjdCA+IDAgPyBgUmVzaXN0OiAke3Jlc1BjdH0lYCA6ICdSZXNpc3Q6IDAlJztcbiAgICAgICAgcmVzRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlnaC1yZXMnLCByZXNQY3QgPj0gNDApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVWIFB1cmdlIGJ1dHRvblxuICAgIGlmIChzbmFwLnV2Q29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmVsVXZCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbFV2QnRuLnRleHRDb250ZW50ID0gYFVWIFBVUkdFICgke01hdGguY2VpbChzbmFwLnV2Q29vbGRvd24pfXMpYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbFV2QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmVsVXZCdG4udGV4dENvbnRlbnQgPSAnVVYgUFVSR0UgW1NQQUNFXSc7XG4gICAgfVxuXG4gICAgLy8gQm90dG9tIGNsaW5pY2FsIGFsZXJ0IGJhclxuICAgIHRoaXMuZWxBbGVydEJhci50ZXh0Q29udGVudCA9IHNuYXAuYWxlcnRUZXh0O1xuICAgIHRoaXMuZWxBbGVydEJhci5jbGFzc05hbWUgPSBgYWxlcnQtYmFyIHRvbmUtJHtzbmFwLmFsZXJ0VG9uZX1gO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF0ZUNhcmQoXG4gICAgY2FyZDogSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgcGxhdGU6IFBhdGllbnRQbGF0ZSxcbiAgICBpc0FjdGl2ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudHMgPSB0aGlzLnNpbS5nZXRQbGF0ZUNvdW50cyhwbGF0ZSk7XG4gICAgY29uc3QgdG90YWwgPSBNYXRoLm1heCgxLCBjb3VudHMuc2Vuc2l0aXZlICsgY291bnRzLm11dGF0aW5nICsgY291bnRzLnJlc2lzdGFudCk7XG4gICAgY29uc3Qgc2Vuc1BjdCA9IE1hdGgucm91bmQoKGNvdW50cy5zZW5zaXRpdmUgLyB0b3RhbCkgKiAxMDApO1xuICAgIGNvbnN0IHJlc1BjdCA9IE1hdGgucm91bmQoKChjb3VudHMucmVzaXN0YW50ICsgY291bnRzLm11dGF0aW5nKSAvIHRvdGFsKSAqIDEwMCk7XG4gICAgY29uc3Qgc3RyYWluID0gU1RSQUlOU1twbGF0ZS5zdHJhaW5dO1xuXG4gICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc0FjdGl2ZSk7XG4gICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCd2aXAnLCBwbGF0ZS5pc1ZpcCk7XG4gICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2RhbmdlcicsXG4gICAgICBwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA+IDAgfHxcbiAgICAgICAgcGxhdGUubXV0YXRpb25TdXJnZVRpbWVyID4gMCB8fFxuICAgICAgICBjb3VudHMucmVzaXN0YW50ID49IDhcbiAgICApO1xuICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnY3VyZWQnLCBwbGF0ZS5jdXJlZFRpbWVyID4gMCk7XG5cbiAgICBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy53Yy1sYWJlbCcpIS50ZXh0Q29udGVudCA9IHBsYXRlLmxhYmVsO1xuICAgIGNvbnN0IHN0cmFpbkVsID0gY2FyZC5xdWVyeVNlbGVjdG9yKCcud2Mtc3RyYWluJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgc3RyYWluRWwudGV4dENvbnRlbnQgPSBzdHJhaW4ubmFtZTtcbiAgICBzdHJhaW5FbC5zdHlsZS5jb2xvciA9IHN0cmFpbi5hY2NlbnRIZXg7XG5cbiAgICAoY2FyZC5xdWVyeVNlbGVjdG9yKCcud2MtYmFyLXNlbnMnKSBhcyBIVE1MRWxlbWVudCkuc3R5bGUud2lkdGggPSBgJHtcbiAgICAgIGNvdW50cy5zZW5zaXRpdmUgPT09IDAgPyAwIDogc2Vuc1BjdFxuICAgIH0lYDtcbiAgICAoY2FyZC5xdWVyeVNlbGVjdG9yKCcud2MtYmFyLXJlcycpIGFzIEhUTUxFbGVtZW50KS5zdHlsZS53aWR0aCA9IGAke1xuICAgICAgY291bnRzLnJlc2lzdGFudCArIGNvdW50cy5tdXRhdGluZyA9PT0gMCA/IDAgOiByZXNQY3RcbiAgICB9JWA7XG5cbiAgICBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy53Yy1jb3VudHMnKSEudGV4dENvbnRlbnQgPVxuICAgICAgYCR7Y291bnRzLnNlbnNpdGl2ZX1HIFx1MDBCNyAke2NvdW50cy5yZXNpc3RhbnQgKyBjb3VudHMubXV0YXRpbmd9UmA7XG5cbiAgICBjb25zdCB0YWdFbCA9IGNhcmQucXVlcnlTZWxlY3RvcignLndjLXRhZycpITtcbiAgICBpZiAocGxhdGUuY3VyZWRUaW1lciA+IDApIHtcbiAgICAgIHRhZ0VsLnRleHRDb250ZW50ID0gJ0NVUkVEJztcbiAgICB9IGVsc2UgaWYgKHBsYXRlLm11dGF0aW9uU3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIHRhZ0VsLnRleHRDb250ZW50ID0gJ1NVUkdFISc7XG4gICAgfSBlbHNlIGlmIChwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIHRhZ0VsLnRleHRDb250ZW50ID0gJ1JFQk9VTkQhJztcbiAgICB9IGVsc2UgaWYgKHBsYXRlLmNvdXJzZSkge1xuICAgICAgdGFnRWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHBsYXRlLmNvdXJzZS5wcm9ncmVzcyAqIDEwMCl9JWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRhZ0VsLnRleHRDb250ZW50ID0gJ0lETEUnO1xuICAgIH1cblxuICAgIGNvbnN0IGNvdXJzZUZpbGwgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJy53Yy1jb3Vyc2UtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICAgIGlmIChwbGF0ZS5jb3Vyc2UpIHtcbiAgICAgIGNvdXJzZUZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHBsYXRlLmNvdXJzZS5wcm9ncmVzcyAqIDEwMCl9JWA7XG4gICAgICBjb3Vyc2VGaWxsLnN0eWxlLmJhY2tncm91bmQgPSBBTlRJQklPVElDU1twbGF0ZS5jb3Vyc2UuZHJ1Z0lkXS5hY2NlbnRIZXg7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvdXJzZUZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2F2ZVJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdzdXBlcmJ1Z193YXJkX3JlY29yZHNfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVSZWNvcmQgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFNoaWZ0OiAxLFxuICB0b3RhbEN1cmVkOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZVJlY29yZCB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0U2hpZnQ6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFNoaWZ0KSA/IE1hdGgubWF4KDEsIE51bWJlcihvYmouYmVzdFNoaWZ0KSkgOiAxLFxuICAgIHRvdGFsQ3VyZWQ6IE51bWJlci5pc0Zpbml0ZShvYmoudG90YWxDdXJlZCkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLnRvdGFsQ3VyZWQpKSA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRSZWNvcmRzKCk6IFByb21pc2U8U2F2ZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8dW5rbm93bj4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICAgIGlmIChyYXcpIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShyYXcpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzXG4gICAgfVxuICAgIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUmVjb3JkcyhyZWNvcmQ6IFNhdmVSZWNvcmQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVNhdmUocmVjb3JkKTtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShjbGVhbikpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGluIHNhbmRib3hlZCBpZnJhbWVcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbCBzdG9yYWdlIGVycm9yXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0UmVjb3JkOiAoKSA9PiBTYXZlUmVjb3JkKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NUT1JBR0VfS0VZXTogc2FuaXRpemVTYXZlKGdldFJlY29yZCgpKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQU5USUJJT1RJQ1MgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHR5cGUgeyBDbGluaWNTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgdHlwZSB7IENvbG9ueUVudGl0eSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENvbG9ueVZpc3VhbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBraW5kOiBDb2xvbnlFbnRpdHlbJ2tpbmQnXTtcbn1cblxuaW50ZXJmYWNlIERpc3NvbHZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDbGluaWNTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogQ2xpbmljU2ltdWxhdGlvbjtcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGlzaEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRpc2hHbG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBjb2xvbnlWaXN1YWxzID0gbmV3IE1hcDxudW1iZXIsIENvbG9ueVZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBkaXNzb2x2ZVJpbmdzOiBEaXNzb2x2ZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIHNlZW5EaXNzb2x2aW5nSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgcHJpdmF0ZSBkaXNoQ2VudGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBkaXNoQ2VudGVyWSA9IDM2MDtcbiAgcHJpdmF0ZSBkaXNoRGlzcGxheVJhZGl1cyA9IDIxMDtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25QbGF0ZUN1cmVkQm91bmQ/OiAoc2xvdEluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25Db3Vyc2VBYm9ydGVkQm91bmQ/OiAoc2xvdEluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25VdkZsYXNoQm91bmQ/OiAoc2xvdEluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDbGluaWNTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFNpbXVsYXRpb24oc2ltOiBDbGluaWNTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5zaW0gPSBzaW07XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iZW5jaCcsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JlbmNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGV0cmlfZGlzaCcsICdhc3NldHMvc3ByaXRlcy9wZXRyaV9kaXNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29sb255X3NlbnNpdGl2ZScsICdhc3NldHMvc3ByaXRlcy9jb2xvbnlfc2Vuc2l0aXZlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29sb255X3Jlc2lzdGFudCcsICdhc3NldHMvc3ByaXRlcy9jb2xvbnlfcmVzaXN0YW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29sb255X211dGF0aW5nJywgJ2Fzc2V0cy9zcHJpdGVzL2NvbG9ueV9tdXRhdGluZy5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBjb2xsZWN0aW9ucyBvbiBzY2VuZSByZXN0YXJ0XG4gICAgdGhpcy5jb2xvbnlWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5kaXNzb2x2ZVJpbmdzID0gW107XG4gICAgdGhpcy5zZWVuRGlzc29sdmluZ0lkcy5jbGVhcigpO1xuICAgIHRoaXMucHVsc2VUaW1lID0gMDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYWJfYmVuY2gnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMuZGlzaEdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZGlzaEltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BldHJpX2Rpc2gnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDMpO1xuICAgIHRoaXMub3ZlcmxheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICBpZiAodGhpcy5zaW0pIHtcbiAgICAgIHRoaXMub25QbGF0ZUN1cmVkQm91bmQgPSAoc2xvdEluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHNsb3RJbmRleCA9PT0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKS5hY3RpdmVTbG90KSB7XG4gICAgICAgICAgdGhpcy5zcGF3blJpbmcodGhpcy5kaXNoQ2VudGVyWCwgdGhpcy5kaXNoQ2VudGVyWSwgdGhpcy5kaXNoRGlzcGxheVJhZGl1cyAqIDEuMTUsIDB4MzRkMzk5KTtcbiAgICAgICAgICB0aGlzLnNwYXduUmluZyh0aGlzLmRpc2hDZW50ZXJYLCB0aGlzLmRpc2hDZW50ZXJZLCB0aGlzLmRpc2hEaXNwbGF5UmFkaXVzICogMC45LCAweDM4ZThmZik7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICB0aGlzLm9uQ291cnNlQWJvcnRlZEJvdW5kID0gKHNsb3RJbmRleDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmIChzbG90SW5kZXggPT09IHRoaXMuc2ltLmdldFNuYXBzaG90KCkuYWN0aXZlU2xvdCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25SaW5nKHRoaXMuZGlzaENlbnRlclgsIHRoaXMuZGlzaENlbnRlclksIHRoaXMuZGlzaERpc3BsYXlSYWRpdXMgKiAxLjEsIDB4ZjQzZjVlKTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0NSk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICB0aGlzLm9uVXZGbGFzaEJvdW5kID0gKHNsb3RJbmRleDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmIChzbG90SW5kZXggPT09IHRoaXMuc2ltLmdldFNuYXBzaG90KCkuYWN0aXZlU2xvdCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25SaW5nKHRoaXMuZGlzaENlbnRlclgsIHRoaXMuZGlzaENlbnRlclksIHRoaXMuZGlzaERpc3BsYXlSYWRpdXMgKiAxLjEyLCAweGE4NTVmNyk7XG4gICAgICAgICAgdGhpcy5zcGF3blJpbmcodGhpcy5kaXNoQ2VudGVyWCwgdGhpcy5kaXNoQ2VudGVyWSwgdGhpcy5kaXNoRGlzcGxheVJhZGl1cyAqIDAuNzgsIDB4MzhlOGZmKTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgdGhpcy5zaW0uZXZlbnRzLm9uKCdwbGF0ZUN1cmVkJywgdGhpcy5vblBsYXRlQ3VyZWRCb3VuZCk7XG4gICAgICB0aGlzLnNpbS5ldmVudHMub24oJ2NvdXJzZUFib3J0ZWQnLCB0aGlzLm9uQ291cnNlQWJvcnRlZEJvdW5kKTtcbiAgICAgIHRoaXMuc2ltLmV2ZW50cy5vbigndXZGbGFzaCcsIHRoaXMub25VdkZsYXNoQm91bmQpO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNpbSkge1xuICAgICAgICBpZiAodGhpcy5vblBsYXRlQ3VyZWRCb3VuZCkgdGhpcy5zaW0uZXZlbnRzLm9mZigncGxhdGVDdXJlZCcsIHRoaXMub25QbGF0ZUN1cmVkQm91bmQpO1xuICAgICAgICBpZiAodGhpcy5vbkNvdXJzZUFib3J0ZWRCb3VuZClcbiAgICAgICAgICB0aGlzLnNpbS5ldmVudHMub2ZmKCdjb3Vyc2VBYm9ydGVkJywgdGhpcy5vbkNvdXJzZUFib3J0ZWRCb3VuZCk7XG4gICAgICAgIGlmICh0aGlzLm9uVXZGbGFzaEJvdW5kKSB0aGlzLnNpbS5ldmVudHMub2ZmKCd1dkZsYXNoJywgdGhpcy5vblV2Rmxhc2hCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmNvbG9ueVZpc3VhbHMuY2xlYXIoKTtcbiAgICAgIHRoaXMuZGlzc29sdmVSaW5ncyA9IFtdO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiBjZW50cmFsIHBldHJpIGRpc2ggY2xlYW5seSBiZXR3ZWVuIGxlZnQgd2FyZCByYWlsIGFuZCByaWdodCBhbnRpYmlvdGljIGNvbnNvbGVcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgdG9wUmVzZXJ2ZSA9IGlzQ29tcGFjdCA/IDU0IDogNzQ7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGlzQ29tcGFjdCA/IDM0IDogNTI7XG4gICAgY29uc3QgbGVmdFJlc2VydmUgPSBpc0NvbXBhY3QgPyAxNjggOiAyNDQ7XG4gICAgY29uc3QgcmlnaHRSZXNlcnZlID0gaXNDb21wYWN0ID8gMjM2IDogMjg0O1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMTgwLCB3IC0gbGVmdFJlc2VydmUgLSByaWdodFJlc2VydmUpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE4MCwgaCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcblxuICAgIHRoaXMuZGlzaENlbnRlclggPSBsZWZ0UmVzZXJ2ZSArIGF2YWlsVyAqIDAuNTtcbiAgICB0aGlzLmRpc2hDZW50ZXJZID0gdG9wUmVzZXJ2ZSArIGF2YWlsSCAqIDAuNTtcblxuICAgIGNvbnN0IGRpc2hEaWFtZXRlciA9IE1hdGgubWluKGF2YWlsVywgYXZhaWxIKSAqIDAuODg7XG4gICAgdGhpcy5kaXNoRGlzcGxheVJhZGl1cyA9IGRpc2hEaWFtZXRlciAqIDAuNTtcbiAgICB0aGlzLmRpc2hJbWFnZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuZGlzaENlbnRlclgsIHRoaXMuZGlzaENlbnRlclkpXG4gICAgICAuc2V0U2NhbGUoZGlzaERpYW1ldGVyIC8gNTEyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaW5nKHg6IG51bWJlciwgeTogbnVtYmVyLCBtYXhSYWRpdXM6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGlzc29sdmVSaW5ncy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiBtYXhSYWRpdXMgKiAwLjEyLFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgY29sb3IsXG4gICAgICBhbHBoYTogMC45MixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5zaW0pIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcblxuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgcGxhdGUgPSBzbmFwLnBsYXRlc1tzbmFwLmFjdGl2ZVNsb3RdO1xuICAgIGlmICghcGxhdGUpIHJldHVybjtcblxuICAgIHRoaXMuc3luY0NvbG9uaWVzKHBsYXRlLmNvbG9uaWVzKTtcbiAgICB0aGlzLmRyYXdEaXNoRWZmZWN0cyhwbGF0ZSwgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ29sb25pZXMoY29sb25pZXM6IENvbG9ueUVudGl0eVtdKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgY29uc3QgYWdhclJhZGl1cyA9IHRoaXMuZGlzaERpc3BsYXlSYWRpdXMgKiAwLjgyO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIGNvbG9uaWVzKSB7XG4gICAgICBhY3RpdmVJZHMuYWRkKGMuaWQpO1xuICAgICAgbGV0IHZpcyA9IHRoaXMuY29sb255VmlzdWFscy5nZXQoYy5pZCk7XG4gICAgICBjb25zdCB0ZXhLZXkgPVxuICAgICAgICBjLmtpbmQgPT09ICdyZXNpc3RhbnQnXG4gICAgICAgICAgPyAnY29sb255X3Jlc2lzdGFudCdcbiAgICAgICAgICA6IGMua2luZCA9PT0gJ211dGF0aW5nJ1xuICAgICAgICAgICAgPyAnY29sb255X211dGF0aW5nJ1xuICAgICAgICAgICAgOiAnY29sb255X3NlbnNpdGl2ZSc7XG5cbiAgICAgIGlmICghdmlzKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleEtleSkuc2V0RGVwdGgoMTApO1xuICAgICAgICB2aXMgPSB7IHNwcml0ZSwga2luZDogYy5raW5kIH07XG4gICAgICAgIHRoaXMuY29sb255VmlzdWFscy5zZXQoYy5pZCwgdmlzKTtcbiAgICAgIH0gZWxzZSBpZiAodmlzLmtpbmQgIT09IGMua2luZCkge1xuICAgICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUodGV4S2V5KTtcbiAgICAgICAgdmlzLmtpbmQgPSBjLmtpbmQ7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHB4ID0gdGhpcy5kaXNoQ2VudGVyWCArIGMueCAqIGFnYXJSYWRpdXM7XG4gICAgICBjb25zdCBweSA9IHRoaXMuZGlzaENlbnRlclkgKyBjLnkgKiBhZ2FyUmFkaXVzO1xuXG4gICAgICAvLyBTcGF3biBhIGNsZWFuIGRpc3NvbHZpbmcgcmluZyB3aGVuIGEgY29sb255IGJlZ2lucyBkaXNzb2x2aW5nXG4gICAgICBpZiAoYy5kaXNzb2x2aW5nID4gMCAmJiAhdGhpcy5zZWVuRGlzc29sdmluZ0lkcy5oYXMoYy5pZCkpIHtcbiAgICAgICAgdGhpcy5zZWVuRGlzc29sdmluZ0lkcy5hZGQoYy5pZCk7XG4gICAgICAgIHRoaXMuc3Bhd25SaW5nKFxuICAgICAgICAgIHB4LFxuICAgICAgICAgIHB5LFxuICAgICAgICAgIHRoaXMuZGlzaERpc3BsYXlSYWRpdXMgKiAwLjE2ICogYy5zaXplLFxuICAgICAgICAgIGMua2luZCA9PT0gJ3Jlc2lzdGFudCcgPyAweGZiYmYyNCA6IDB4MzhlOGZmXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJyZWF0aGUgPSAxICsgTWF0aC5zaW4oYy5waGFzZSkgKiAoYy5raW5kID09PSAncmVzaXN0YW50JyA/IDAuMDc1IDogMC4wNDUpO1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gKHRoaXMuZGlzaERpc3BsYXlSYWRpdXMgKiAwLjI1KSAvIDI1NjtcbiAgICAgIGNvbnN0IGRpc3NvbHZlU2NhbGUgPSBjLmRpc3NvbHZpbmcgPiAwID8gTWF0aC5tYXgoMC4wNSwgMSAtIGMuZGlzc29sdmluZyAqIDAuODUpIDogMTtcbiAgICAgIGNvbnN0IGZpbmFsU2NhbGUgPSBiYXNlU2NhbGUgKiBjLnNpemUgKiBicmVhdGhlICogZGlzc29sdmVTY2FsZTtcblxuICAgICAgdmlzLnNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24ocHgsIHB5KVxuICAgICAgICAuc2V0U2NhbGUoZmluYWxTY2FsZSlcbiAgICAgICAgLnNldFJvdGF0aW9uKGMuYW5nbGUgKyBNYXRoLnNpbihjLnBoYXNlICogMC41KSAqIDAuMDgpXG4gICAgICAgIC5zZXRBbHBoYShjLmRpc3NvbHZpbmcgPiAwID8gTWF0aC5tYXgoMCwgMSAtIGMuZGlzc29sdmluZykgOiAwLjk0KVxuICAgICAgICAuc2V0RGVwdGgoYy5raW5kID09PSAncmVzaXN0YW50JyA/IDEyIDogYy5raW5kID09PSAnbXV0YXRpbmcnID8gMTEgOiAxMCk7XG4gICAgfVxuXG4gICAgLy8gQ2xlYW51cCByZW1vdmVkIGNvbG9uaWVzXG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy5jb2xvbnlWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jb2xvbnlWaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICAgIHRoaXMuc2VlbkRpc3NvbHZpbmdJZHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXNoRWZmZWN0cyhcbiAgICBwbGF0ZTogUmV0dXJuVHlwZTxDbGluaWNTaW11bGF0aW9uWydnZXRTbmFwc2hvdCddPlsncGxhdGVzJ11bbnVtYmVyXSxcbiAgICBkdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZGlzaEdsb3dHZnguY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy5kaXNoQ2VudGVyWDtcbiAgICBjb25zdCBjeSA9IHRoaXMuZGlzaENlbnRlclk7XG4gICAgY29uc3QgciA9IHRoaXMuZGlzaERpc3BsYXlSYWRpdXM7XG5cbiAgICAvLyBTdWJ0bGUgYW1iaWVudCBvdXRlciBnbG93IGJlaGluZCBkaXNoXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDMuMik7XG4gICAgbGV0IHJpbmdDb2xvciA9IDB4MzhlOGZmO1xuICAgIGxldCByaW5nQWxwaGEgPSAwLjE2ICsgcHVsc2UgKiAwLjA4O1xuXG4gICAgaWYgKHBsYXRlLmN1cmVkVGltZXIgPiAwKSB7XG4gICAgICByaW5nQ29sb3IgPSAweDM0ZDM5OTtcbiAgICAgIHJpbmdBbHBoYSA9IDAuNDIgKyBwdWxzZSAqIDAuMTg7XG4gICAgfSBlbHNlIGlmIChwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA+IDAgfHwgcGxhdGUubXV0YXRpb25TdXJnZVRpbWVyID4gMCkge1xuICAgICAgcmluZ0NvbG9yID0gMHhmNDNmNWU7XG4gICAgICByaW5nQWxwaGEgPSAwLjM0ICsgcHVsc2UgKiAwLjI0O1xuICAgIH0gZWxzZSBpZiAocGxhdGUuY291cnNlKSB7XG4gICAgICByaW5nQ29sb3IgPSBBTlRJQklPVElDU1twbGF0ZS5jb3Vyc2UuZHJ1Z0lkXS5hY2NlbnRJbnQ7XG4gICAgICByaW5nQWxwaGEgPSAwLjI2ICsgcHVsc2UgKiAwLjE2O1xuICAgIH1cblxuICAgIHRoaXMuZGlzaEdsb3dHZngubGluZVN0eWxlKDEyLCByaW5nQ29sb3IsIHJpbmdBbHBoYSAqIDAuNDUpO1xuICAgIHRoaXMuZGlzaEdsb3dHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciArIDkpO1xuICAgIHRoaXMuZGlzaEdsb3dHZngubGluZVN0eWxlKDMsIHJpbmdDb2xvciwgcmluZ0FscGhhKTtcbiAgICB0aGlzLmRpc2hHbG93R2Z4LnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKyA0KTtcblxuICAgIC8vIENvdXJzZSBQcm9ncmVzcyBQdWxzZSBBcmMgYXJvdW5kIHRoZSBwZXRyaSBkaXNoIHJpbVxuICAgIGlmIChwbGF0ZS5jb3Vyc2UpIHtcbiAgICAgIGNvbnN0IGFyY1IgPSByICsgMTM7XG4gICAgICBjb25zdCBzdGFydEFuZ2xlID0gLU1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgZW5kQW5nbGUgPSBzdGFydEFuZ2xlICsgTWF0aC5QSSAqIDIgKiBwbGF0ZS5jb3Vyc2UucHJvZ3Jlc3M7XG4gICAgICBjb25zdCBjb2xvciA9IEFOVElCSU9USUNTW3BsYXRlLmNvdXJzZS5kcnVnSWRdLmFjY2VudEludDtcblxuICAgICAgLy8gVHJhY2sgcmluZ1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSg2LCAweDBmMTcyYSwgMC43Mik7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgYXJjUik7XG5cbiAgICAgIC8vIEFjdGl2ZSBwcm9ncmVzcyBhcmNcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoNiwgY29sb3IsIDAuOTUpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmFyYyhjeCwgY3ksIGFyY1IsIHN0YXJ0QW5nbGUsIGVuZEFuZ2xlLCBmYWxzZSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBHbG93aW5nIHRpcCBkb3RcbiAgICAgIGNvbnN0IHRpcFggPSBjeCArIE1hdGguY29zKGVuZEFuZ2xlKSAqIGFyY1I7XG4gICAgICBjb25zdCB0aXBZID0gY3kgKyBNYXRoLnNpbihlbmRBbmdsZSkgKiBhcmNSO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguZmlsbENpcmNsZSh0aXBYLCB0aXBZLCA0LjUpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZShjb2xvciwgMC40NSk7XG4gICAgICB0aGlzLm92ZXJsYXlHZnguZmlsbENpcmNsZSh0aXBYLCB0aXBZLCA5ICsgcHVsc2UgKiAzKTtcblxuICAgICAgLy8gU29mdCBhbnRpYmlvdGljIGRpZmZ1c2lvbiB0aW50IGluc2lkZSBkaXNoXG4gICAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKGNvbG9yLCAwLjA1ICsgcHVsc2UgKiAwLjAzKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuODYpO1xuICAgIH1cblxuICAgIC8vIFVWIFN0ZXJpbGl6ZSBGbGFzaCBvdmVybGF5XG4gICAgaWYgKHBsYXRlLnV2Rmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbigwLjU1LCBwbGF0ZS51dkZsYXNoVGltZXIgKiAwLjY1KTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5maWxsU3R5bGUoMHhhODU1ZjcsIGEpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCByICogMC44OCk7XG4gICAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKDUsIDB4ZTg3OWY5LCBhICogMS40KTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCByICogKDAuOTIgLSBwbGF0ZS51dkZsYXNoVGltZXIgKiAwLjI1KSk7XG4gICAgfVxuXG4gICAgLy8gRXhwYW5kaW5nIGRpc3NvbHZlICYgZmVlZGJhY2sgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5kaXNzb2x2ZVJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5kaXNzb2x2ZVJpbmdzW2ldO1xuICAgICAgcmluZy5yYWRpdXMgKz0gKHJpbmcubWF4UmFkaXVzIC0gcmluZy5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiA2LjUpICsgZHQgKiAyODtcbiAgICAgIHJpbmcuYWxwaGEgLT0gZHQgKiAxLjU7XG4gICAgICBpZiAocmluZy5hbHBoYSA8PSAwKSB7XG4gICAgICAgIHRoaXMuZGlzc29sdmVSaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgzLCByaW5nLmNvbG9yLCByaW5nLmFscGhhKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5zdHJva2VDaXJjbGUocmluZy54LCByaW5nLnksIHJpbmcucmFkaXVzKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQU5USUJJT1RJQ1MsXG4gIERJU0hfSU5ORVJfUkFESVVTLFxuICBNQVhfQ09MT05JRVNfUEVSX1BMQVRFLFxuICBQQVRJRU5UU19QRVJfU0hJRlQsXG4gIFNUUkFJTlMsXG4gIFVWX0NPT0xET1dOX1NFQ09ORFMsXG4gIFdBUkRfU0laRSxcbn0gZnJvbSAnLi9jb25maWcnO1xuaW1wb3J0IHR5cGUge1xuICBBbnRpYmlvdGljSWQsXG4gIENsaW5pY0V2ZW50U3RhdGUsXG4gIENvbG9ueUVudGl0eSxcbiAgQ29sb255S2luZCxcbiAgRGlhZ25vc3RpY1N0YXRzLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGF0aWVudFBsYXRlLFxuICBTdHJhaW5UeXBlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudHMge1xuICBzZng6IFtcbiAgICB8ICdwaXBldHRlX2Rvc2UnXG4gICAgfCAncGxhdGVfY3VyZWQnXG4gICAgfCAnaW5jb21wbGV0ZV93YXJuJ1xuICAgIHwgJ211dGF0aW9uX3dhcm4nXG4gICAgfCAndXZfc3RlcmlsaXplJ1xuICAgIHwgJ291dGJyZWFrX2FsYXJtJ1xuICAgIHwgJ3VpX2NsaWNrJ1xuICBdO1xuICBwbGF0ZUN1cmVkOiBbc2xvdEluZGV4OiBudW1iZXIsIGlzVmlwOiBib29sZWFuLCBib251c1Njb3JlOiBudW1iZXJdO1xuICBjb3Vyc2VBYm9ydGVkOiBbc2xvdEluZGV4OiBudW1iZXJdO1xuICB1dkZsYXNoOiBbc2xvdEluZGV4OiBudW1iZXJdO1xuICBsb2NrZG93bjogW3JlYXNvbjogc3RyaW5nXTtcbiAgbWlsZXN0b25lOiBbXTtcbn1cblxuY29uc3QgU1RSQUlOX0xJU1Q6IFN0cmFpblR5cGVbXSA9IFsnYWxwaGEnLCAnYmV0YScsICdnYW1tYSddO1xuY29uc3QgTkFSUk9XX0RSVUdTOiBBbnRpYmlvdGljSWRbXSA9IFsncGVuaWNpbGxpbicsICdtYWNyb2xpZGUnLCAnZmx1b3JvcXVpbiddO1xuY29uc3QgQkVEX0xBQkVMUyA9IFsnQkVEIEEnLCAnQkVEIEInLCAnQkVEIEMnXTtcblxuZXhwb3J0IGNsYXNzIENsaW5pY1NpbXVsYXRpb24ge1xuICBwdWJsaWMgcmVhZG9ubHkgZXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxTaW1FdmVudHM+KCk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHNoaWZ0ID0gMTtcbiAgcHJpdmF0ZSBjdXJlZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBvdXRicmVha01ldGVyID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVTbG90ID0gMDtcbiAgcHJpdmF0ZSB1dkNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIG5leHRQbGF0ZUlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0Q29sb255SWQgPSAxO1xuICBwcml2YXRlIHBsYXRlczogUGF0aWVudFBsYXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVFdmVudDogQ2xpbmljRXZlbnRTdGF0ZSA9IHtcbiAgICB0eXBlOiAnbm9uZScsXG4gICAgdGl0bGU6ICcnLFxuICAgIGRldGFpbDogJycsXG4gICAgdGltZXI6IDAsXG4gICAgYWZmZWN0ZWREcnVnOiBudWxsLFxuICAgIGFmZmVjdGVkU2xvdDogbnVsbCxcbiAgfTtcbiAgcHJpdmF0ZSBuZXh0RXZlbnRUaW1lciA9IDE2O1xuICBwcml2YXRlIGFsZXJ0VGV4dCA9ICdTZWxlY3QgYSBwYXRpZW50IHBsYXRlIGFuZCBhcHBseSBpdHMgbWF0Y2hlZCBuYXJyb3ctc3BlY3RydW0gYW50aWJpb3RpYy4nO1xuICBwcml2YXRlIGFsZXJ0VG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2RhbmdlcicgPSAnaW5mbyc7XG4gIHByaXZhdGUgYWxlcnREZWNheSA9IDA7XG4gIHByaXZhdGUgbG9ja2Rvd25SZWFzb24gPSAnJztcblxuICBwcml2YXRlIHN0YXRzOiBEaWFnbm9zdGljU3RhdHMgPSB7XG4gICAgY291cnNlc0NvbXBsZXRlZDogMCxcbiAgICBjb3Vyc2VzQWJvcnRlZDogMCxcbiAgICBicm9hZFNwZWNVc2VzOiAwLFxuICAgIHJvdGF0aW9uc1VzZWQ6IDAsXG4gICAgdXZQdXJnZXNVc2VkOiAwLFxuICAgIHZpcHNDdXJlZDogMCxcbiAgICBtdXRhbnRzRW1lcmdlZDogMCxcbiAgfTtcblxuICAvKiogRGV0ZXJtaW5pc3RpYyBQUk5HIGZvciByZXByb2R1Y2libGUgc2ltdWxhdGlvbiBzdGVwcyAqL1xuICBwcml2YXRlIHJuZ1N0YXRlID0gMTMzNzQyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuaW5pdERlbW9QbGF0ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZCgpOiBudW1iZXIge1xuICAgIHRoaXMucm5nU3RhdGUgPSAodGhpcy5ybmdTdGF0ZSAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTdGF0ZSAvIDB4MTAwMDAwMDAwO1xuICB9XG5cbiAgcHJpdmF0ZSByYW5kUmFuZ2UobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gbWluICsgdGhpcy5yYW5kKCkgKiAobWF4IC0gbWluKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRIaWdoU2NvcmUoaHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIGhzKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRIaWdoU2NvcmUoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5oaWdoU2NvcmU7XG4gIH1cblxuICBwcml2YXRlIGluaXREZW1vUGxhdGVzKCk6IHZvaWQge1xuICAgIHRoaXMucGxhdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBXQVJEX1NJWkU7IGkrKykge1xuICAgICAgdGhpcy5wbGF0ZXMucHVzaCh0aGlzLmNyZWF0ZVBsYXRlKGksIFNUUkFJTl9MSVNUW2kgJSBTVFJBSU5fTElTVC5sZW5ndGhdLCBmYWxzZSwgOSwgMikpO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVNsb3QgPSAwO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnNoaWZ0ID0gMTtcbiAgICB0aGlzLmN1cmVkQ291bnQgPSAwO1xuICAgIHRoaXMub3V0YnJlYWtNZXRlciA9IDA7XG4gICAgdGhpcy5hY3RpdmVTbG90ID0gMDtcbiAgICB0aGlzLnV2Q29vbGRvd24gPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sb2NrZG93blJlYXNvbiA9ICcnO1xuICAgIHRoaXMubmV4dEV2ZW50VGltZXIgPSAxNztcbiAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgdHlwZTogJ25vbmUnLFxuICAgICAgdGl0bGU6ICcnLFxuICAgICAgZGV0YWlsOiAnJyxcbiAgICAgIHRpbWVyOiAwLFxuICAgICAgYWZmZWN0ZWREcnVnOiBudWxsLFxuICAgICAgYWZmZWN0ZWRTbG90OiBudWxsLFxuICAgIH07XG4gICAgdGhpcy5zdGF0cyA9IHtcbiAgICAgIGNvdXJzZXNDb21wbGV0ZWQ6IDAsXG4gICAgICBjb3Vyc2VzQWJvcnRlZDogMCxcbiAgICAgIGJyb2FkU3BlY1VzZXM6IDAsXG4gICAgICByb3RhdGlvbnNVc2VkOiAwLFxuICAgICAgdXZQdXJnZXNVc2VkOiAwLFxuICAgICAgdmlwc0N1cmVkOiAwLFxuICAgICAgbXV0YW50c0VtZXJnZWQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLnBsYXRlcyA9IFtcbiAgICAgIHRoaXMuY3JlYXRlUGxhdGUoMCwgJ2FscGhhJywgZmFsc2UsIDgsIDEpLFxuICAgICAgdGhpcy5jcmVhdGVQbGF0ZSgxLCAnYmV0YScsIGZhbHNlLCA3LCAxKSxcbiAgICAgIHRoaXMuY3JlYXRlUGxhdGUoMiwgJ2dhbW1hJywgZmFsc2UsIDYsIDEpLFxuICAgIF07XG4gICAgdGhpcy5zZXRBbGVydChcbiAgICAgICdNYXRjaCBuYXJyb3ctc3BlY3RydW0gYW50aWJpb3RpY3MgdG8gZWFjaCBzdHJhaW4gJiBmaW5pc2ggZnVsbCBjb3Vyc2VzIScsXG4gICAgICAnaW5mbycsXG4gICAgICA4XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGxhdGUoXG4gICAgc2xvdEluZGV4OiBudW1iZXIsXG4gICAgc3RyYWluOiBTdHJhaW5UeXBlLFxuICAgIGlzVmlwOiBib29sZWFuLFxuICAgIHNlbnNpdGl2ZUNvdW50OiBudW1iZXIsXG4gICAgcmVzaXN0YW50Q291bnQ6IG51bWJlclxuICApOiBQYXRpZW50UGxhdGUge1xuICAgIGNvbnN0IGNvbG9uaWVzOiBDb2xvbnlFbnRpdHlbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2Vuc2l0aXZlQ291bnQ7IGkrKykge1xuICAgICAgY29sb25pZXMucHVzaCh0aGlzLnNwYXduQ29sb255KCdzZW5zaXRpdmUnKSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmVzaXN0YW50Q291bnQ7IGkrKykge1xuICAgICAgY29sb25pZXMucHVzaCh0aGlzLnNwYXduQ29sb255KCdyZXNpc3RhbnQnKSk7XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBpZDogdGhpcy5uZXh0UGxhdGVJZCsrLFxuICAgICAgc2xvdEluZGV4LFxuICAgICAgbGFiZWw6IGlzVmlwID8gYFZJUCAke0JFRF9MQUJFTFNbc2xvdEluZGV4XX1gIDogQkVEX0xBQkVMU1tzbG90SW5kZXhdLFxuICAgICAgc3RyYWluLFxuICAgICAgaXNWaXAsXG4gICAgICBjb2xvbmllcyxcbiAgICAgIGNvdXJzZTogbnVsbCxcbiAgICAgIHJlc2lzdGFuY2VCeURydWc6IHtcbiAgICAgICAgcGVuaWNpbGxpbjogMCxcbiAgICAgICAgbWFjcm9saWRlOiAwLFxuICAgICAgICBmbHVvcm9xdWluOiAwLFxuICAgICAgICBicm9hZDogMCxcbiAgICAgIH0sXG4gICAgICBsYXN0Q29tcGxldGVkRHJ1ZzogbnVsbCxcbiAgICAgIG11dGF0aW9uU3VyZ2VUaW1lcjogMCxcbiAgICAgIHJlbGVhc2VTdXJnZVRpbWVyOiAwLFxuICAgICAgdXZGbGFzaFRpbWVyOiAwLFxuICAgICAgY3VyZWRUaW1lcjogMCxcbiAgICAgIGFnZTogMCxcbiAgICAgIHN0YXR1c0Jhbm5lcjogaXNWaXAgPyAnVklQIFBSSU9SSVRZJyA6ICdBV0FJVElORyBET1NFJyxcbiAgICAgIHN0YXR1c1RvbmU6IGlzVmlwID8gJ3dhcm4nIDogJ25ldXRyYWwnLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ29sb255KFxuICAgIGtpbmQ6IENvbG9ueUtpbmQsXG4gICAgbmVhclg/OiBudW1iZXIsXG4gICAgbmVhclk/OiBudW1iZXJcbiAgKTogQ29sb255RW50aXR5IHtcbiAgICBsZXQgeCA9IDA7XG4gICAgbGV0IHkgPSAwO1xuICAgIGlmIChuZWFyWCAhPT0gdW5kZWZpbmVkICYmIG5lYXJZICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnJhbmRSYW5nZSgwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkID0gdGhpcy5yYW5kUmFuZ2UoMC4wOCwgMC4xNik7XG4gICAgICB4ID0gbmVhclggKyBNYXRoLmNvcyhhKSAqIGQ7XG4gICAgICB5ID0gbmVhclkgKyBNYXRoLnNpbihhKSAqIGQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnJhbmRSYW5nZSgwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCByID0gTWF0aC5zcXJ0KHRoaXMucmFuZCgpKSAqIChESVNIX0lOTkVSX1JBRElVUyAqIDAuODgpO1xuICAgICAgeCA9IE1hdGguY29zKGEpICogcjtcbiAgICAgIHkgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgfVxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHgsIHkpO1xuICAgIGlmIChkaXN0ID4gRElTSF9JTk5FUl9SQURJVVMpIHtcbiAgICAgIHggPSAoeCAvIGRpc3QpICogRElTSF9JTk5FUl9SQURJVVM7XG4gICAgICB5ID0gKHkgLyBkaXN0KSAqIERJU0hfSU5ORVJfUkFESVVTO1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHRoaXMubmV4dENvbG9ueUlkKyssXG4gICAgICBraW5kLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgc2l6ZTogdGhpcy5yYW5kUmFuZ2UoMC40MiwgMC42NSksXG4gICAgICBocDogMS4wLFxuICAgICAgcGhhc2U6IHRoaXMucmFuZFJhbmdlKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIG11dGF0ZVRpbWVyOiBraW5kID09PSAnbXV0YXRpbmcnID8gMS44IDogMCxcbiAgICAgIGRpc3NvbHZpbmc6IDAsXG4gICAgICBhbmdsZTogdGhpcy5yYW5kUmFuZ2UoMCwgTWF0aC5QSSAqIDIpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc2V0QWxlcnQoXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIHRvbmU6ICdpbmZvJyB8ICdnb29kJyB8ICd3YXJuJyB8ICdkYW5nZXInLFxuICAgIGR1cmF0aW9uID0gNlxuICApOiB2b2lkIHtcbiAgICB0aGlzLmFsZXJ0VGV4dCA9IHRleHQ7XG4gICAgdGhpcy5hbGVydFRvbmUgPSB0b25lO1xuICAgIHRoaXMuYWxlcnREZWNheSA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGlzUGF1c2VkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RQbGF0ZShzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChzbG90SW5kZXggPCAwIHx8IHNsb3RJbmRleCA+PSB0aGlzLnBsYXRlcy5sZW5ndGgpIHJldHVybjtcbiAgICBpZiAodGhpcy5hY3RpdmVTbG90ICE9PSBzbG90SW5kZXgpIHtcbiAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IHNsb3RJbmRleDtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3NmeCcsICd1aV9jbGljaycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhcHBseUFudGliaW90aWMoZHJ1Z0lkOiBBbnRpYmlvdGljSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5wbGF0ZXNbdGhpcy5hY3RpdmVTbG90XTtcbiAgICBpZiAoIXBsYXRlIHx8IHBsYXRlLmN1cmVkVGltZXIgPiAwKSByZXR1cm47XG5cbiAgICAvLyBDaGVjayBzdXBwbHkgc2hvcnRhZ2VcbiAgICBpZiAoXG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICdzdXBwbHlfc2hvcnRhZ2UnICYmXG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LmFmZmVjdGVkRHJ1ZyA9PT0gZHJ1Z0lkXG4gICAgKSB7XG4gICAgICB0aGlzLnNldEFsZXJ0KFxuICAgICAgICBgJHtBTlRJQklPVElDU1tkcnVnSWRdLm5hbWV9IGlzIGluIFN1cHBseSBTaG9ydGFnZSEgUm90YXRlIGRydWdzIG9yIHVzZSBCcm9hZC1TcGVjLmAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgNVxuICAgICAgKTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3NmeCcsICdtdXRhdGlvbl93YXJuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSWYgc2FtZSBjb3Vyc2UgaXMgYWxyZWFkeSBydW5uaW5nLCBpZ25vcmUgZHVwbGljYXRlIGNsaWNrXG4gICAgaWYgKHBsYXRlLmNvdXJzZSAmJiBwbGF0ZS5jb3Vyc2UuZHJ1Z0lkID09PSBkcnVnSWQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTd2l0Y2hpbmcgb2ZmIGFuIGluY29tcGxldGUgY291cnNlIHRyaWdnZXJzIENvbXBldGl0aXZlIFJlbGVhc2UhXG4gICAgaWYgKHBsYXRlLmNvdXJzZSAmJiBwbGF0ZS5jb3Vyc2UucHJvZ3Jlc3MgPj0gMC4wOCAmJiBwbGF0ZS5jb3Vyc2UucHJvZ3Jlc3MgPCAwLjk0KSB7XG4gICAgICB0aGlzLnRyaWdnZXJJbmNvbXBsZXRlQ291cnNlUGVuYWx0eShwbGF0ZSwgJ1N3aXRjaGVkIG1pZC1jb3Vyc2UnKTtcbiAgICB9XG5cbiAgICBjb25zdCBkcnVnID0gQU5USUJJT1RJQ1NbZHJ1Z0lkXTtcbiAgICBjb25zdCBtYXRjaGVkID0gZHJ1Zy5icm9hZFNwZWN0cnVtIHx8IGRydWcudGFyZ2V0U3RyYWluID09PSBwbGF0ZS5zdHJhaW47XG4gICAgY29uc3QgaXNSb3RhdGlvbiA9XG4gICAgICBwbGF0ZS5sYXN0Q29tcGxldGVkRHJ1ZyAhPT0gbnVsbCAmJlxuICAgICAgcGxhdGUubGFzdENvbXBsZXRlZERydWcgIT09IGRydWdJZCAmJlxuICAgICAgIWRydWcuYnJvYWRTcGVjdHJ1bTtcblxuICAgIGlmIChkcnVnLmJyb2FkU3BlY3RydW0pIHtcbiAgICAgIHRoaXMuc3RhdHMuYnJvYWRTcGVjVXNlcysrO1xuICAgICAgdGhpcy5vdXRicmVha01ldGVyID0gTWF0aC5taW4oMTAwLCB0aGlzLm91dGJyZWFrTWV0ZXIgKyAzLjUpO1xuICAgIH0gZWxzZSBpZiAoaXNSb3RhdGlvbikge1xuICAgICAgdGhpcy5zdGF0cy5yb3RhdGlvbnNVc2VkKys7XG4gICAgICAvLyBSb3RhdGluZyB0byBhIGZyZXNoIG5hcnJvdy1zcGVjdHJ1bSBkcnVnIHNsaWdodGx5IHJlZHVjZXMgc2luZ2xlLWRydWcgcmVzaXN0YW5jZVxuICAgICAgcGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1twbGF0ZS5sYXN0Q29tcGxldGVkRHJ1ZyFdID0gTWF0aC5tYXgoXG4gICAgICAgIDAsXG4gICAgICAgIHBsYXRlLnJlc2lzdGFuY2VCeURydWdbcGxhdGUubGFzdENvbXBsZXRlZERydWchXSAtIDAuMThcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcGxhdGUuY291cnNlID0ge1xuICAgICAgZHJ1Z0lkLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvbjogZHJ1Zy5jb3Vyc2VEdXJhdGlvbixcbiAgICAgIG1hdGNoZWQsXG4gICAgfTtcblxuICAgIGlmIChkcnVnLmJyb2FkU3BlY3RydW0pIHtcbiAgICAgIHBsYXRlLnN0YXR1c0Jhbm5lciA9ICdCUk9BRC1TUEVDIEFDVElWRSAoSElHSCBNVVRBVElPTiBSSVNLKSc7XG4gICAgICBwbGF0ZS5zdGF0dXNUb25lID0gJ3dhcm4nO1xuICAgICAgdGhpcy5zZXRBbGVydChcbiAgICAgICAgYCR7cGxhdGUubGFiZWx9OiBCcm9hZC1TcGVjIHN0YXJ0ZWQgXHUyMDE0IGZpbmlzaGVzIGZhc3QsIGJ1dCBhY2NlbGVyYXRlcyBtdXRhbnQgZXZvbHV0aW9uIWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgNVxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKG1hdGNoZWQpIHtcbiAgICAgIHBsYXRlLnN0YXR1c0Jhbm5lciA9IGAke2RydWcuc2hvcnROYW1lfSBDT1VSU0UgSU4gUFJPR1JFU1NgO1xuICAgICAgcGxhdGUuc3RhdHVzVG9uZSA9ICdnb29kJztcbiAgICAgIHRoaXMuc2V0QWxlcnQoXG4gICAgICAgIGAke3BsYXRlLmxhYmVsfTogVGFyZ2V0ZWQgJHtkcnVnLm5hbWV9IGFwcGxpZWQuIExldCB0aGUgZnVsbCBjb3Vyc2UgcmVhY2ggMTAwJSFgLFxuICAgICAgICAnaW5mbycsXG4gICAgICAgIDQuNVxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGxhdGUuc3RhdHVzQmFubmVyID0gYE1JU01BVENIRUQgRFJVRyAoJHtkcnVnLnNob3J0TmFtZX0pYDtcbiAgICAgIHBsYXRlLnN0YXR1c1RvbmUgPSAnd2Fybic7XG4gICAgICB0aGlzLnNldEFsZXJ0KFxuICAgICAgICBgJHtwbGF0ZS5sYWJlbH0gaGFzICR7U1RSQUlOU1twbGF0ZS5zdHJhaW5dLm5hbWV9IFx1MjAxNCAke0FOVElCSU9USUNTW1NUUkFJTlNbcGxhdGUuc3RyYWluXS50YXJnZXREcnVnXS5uYW1lfSBpcyBvcHRpbWFsIWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgNVxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZngnLCAncGlwZXR0ZV9kb3NlJyk7XG4gIH1cblxuICBwdWJsaWMgc3RvcEFudGliaW90aWMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMucGxhdGVzW3RoaXMuYWN0aXZlU2xvdF07XG4gICAgaWYgKCFwbGF0ZSB8fCAhcGxhdGUuY291cnNlKSByZXR1cm47XG5cbiAgICBjb25zdCBwcm9ncmVzcyA9IHBsYXRlLmNvdXJzZS5wcm9ncmVzcztcbiAgICBwbGF0ZS5jb3Vyc2UgPSBudWxsO1xuXG4gICAgaWYgKHByb2dyZXNzID49IDAuMDggJiYgcHJvZ3Jlc3MgPCAwLjk0KSB7XG4gICAgICB0aGlzLnRyaWdnZXJJbmNvbXBsZXRlQ291cnNlUGVuYWx0eShwbGF0ZSwgJ1N0b3BwZWQgaGFsZndheScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBwbGF0ZS5zdGF0dXNCYW5uZXIgPSAnVFJFQVRNRU5UIFBBVVNFRCc7XG4gICAgICBwbGF0ZS5zdGF0dXNUb25lID0gJ25ldXRyYWwnO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc2Z4JywgJ3VpX2NsaWNrJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySW5jb21wbGV0ZUNvdXJzZVBlbmFsdHkocGxhdGU6IFBhdGllbnRQbGF0ZSwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRzLmNvdXJzZXNBYm9ydGVkKys7XG4gICAgY29uc3QgYWJvcnRlZERydWcgPSBwbGF0ZS5jb3Vyc2U/LmRydWdJZDtcbiAgICBpZiAoYWJvcnRlZERydWcpIHtcbiAgICAgIHBsYXRlLnJlc2lzdGFuY2VCeURydWdbYWJvcnRlZERydWddID0gTWF0aC5taW4oXG4gICAgICAgIDAuOTUsXG4gICAgICAgIHBsYXRlLnJlc2lzdGFuY2VCeURydWdbYWJvcnRlZERydWddICsgMC4yNFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBDb21wZXRpdGl2ZSByZWxlYXNlISBTdXJ2aXZpbmcgcmVzaXN0YW50IG11dGFudHMgbXVsdGlwbHkgd2l0aG91dCBncmVlbiBjb21wZXRpdGlvbi5cbiAgICBwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA9IDcuNTtcbiAgICBwbGF0ZS5zdGF0dXNCYW5uZXIgPSAnQ09VUlNFIEFCT1JURUQgXHUyMDE0IFJFU0lTVEFOVCBTVVJHRSEnO1xuICAgIHBsYXRlLnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcblxuICAgIC8vIEVuc3VyZSBuYXR1cmFsIHNlbGVjdGlvbiB2aXNpYmx5IG1hbmlmZXN0cyByZXNpc3RhbnQgc3Vydml2b3JzXG4gICAgY29uc3QgYWxpdmVSZXNpc3RhbnQgPSBwbGF0ZS5jb2xvbmllcy5maWx0ZXIoXG4gICAgICAoYykgPT4gYy5kaXNzb2x2aW5nID09PSAwICYmIGMua2luZCA9PT0gJ3Jlc2lzdGFudCdcbiAgICApO1xuICAgIGNvbnN0IG5lZWRlZCA9IE1hdGgubWF4KDAsIDMgLSBhbGl2ZVJlc2lzdGFudC5sZW5ndGgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbmVlZGVkOyBpKyspIHtcbiAgICAgIGlmIChwbGF0ZS5jb2xvbmllcy5sZW5ndGggPCBNQVhfQ09MT05JRVNfUEVSX1BMQVRFKSB7XG4gICAgICAgIHBsYXRlLmNvbG9uaWVzLnB1c2godGhpcy5zcGF3bkNvbG9ueSgncmVzaXN0YW50JykpO1xuICAgICAgICB0aGlzLnN0YXRzLm11dGFudHNFbWVyZ2VkKys7XG4gICAgICB9XG4gICAgfVxuICAgIC8vIEV4aXN0aW5nIHJlc2lzdGFudCBjb2xvbmllcyBzd2VsbCBpbW1lZGlhdGVseSBmcm9tIGNvbXBldGl0aXZlIHJlbGVhc2VcbiAgICBmb3IgKGNvbnN0IGMgb2YgcGxhdGUuY29sb25pZXMpIHtcbiAgICAgIGlmIChjLmtpbmQgPT09ICdyZXNpc3RhbnQnICYmIGMuZGlzc29sdmluZyA9PT0gMCkge1xuICAgICAgICBjLmhwID0gMS4wO1xuICAgICAgICBjLnNpemUgPSBNYXRoLm1pbigxLjEyLCBjLnNpemUgKyAwLjIyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLm91dGJyZWFrTWV0ZXIgPSBNYXRoLm1pbigxMDAsIHRoaXMub3V0YnJlYWtNZXRlciArIDYuNSk7XG4gICAgdGhpcy5zZXRBbGVydChcbiAgICAgIGAke3JlYXNvbn0gb24gJHtwbGF0ZS5sYWJlbH0hIEdyZWVuIHNlbnNpdGl2ZSBjZWxscyBkaWVkLCBmcmVlaW5nIGNyaW1zb24gbXV0YW50cyB0byBtdWx0aXBseSFgLFxuICAgICAgJ2RhbmdlcicsXG4gICAgICA3XG4gICAgKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZngnLCAnaW5jb21wbGV0ZV93YXJuJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnY291cnNlQWJvcnRlZCcsIHBsYXRlLnNsb3RJbmRleCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclV2UHVyZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy51dkNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLnBsYXRlc1t0aGlzLmFjdGl2ZVNsb3RdO1xuICAgIGlmICghcGxhdGUgfHwgcGxhdGUuY3VyZWRUaW1lciA+IDApIHJldHVybjtcblxuICAgIHRoaXMudXZDb29sZG93biA9IFVWX0NPT0xET1dOX1NFQ09ORFM7XG4gICAgdGhpcy5zdGF0cy51dlB1cmdlc1VzZWQrKztcbiAgICBwbGF0ZS51dkZsYXNoVGltZXIgPSAwLjg1O1xuICAgIHBsYXRlLm11dGF0aW9uU3VyZ2VUaW1lciA9IDA7XG4gICAgcGxhdGUucmVsZWFzZVN1cmdlVGltZXIgPSBNYXRoLm1heCgwLCBwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciAtIDUuMCk7XG5cbiAgICAvLyBEaXNzb2x2ZSA2NSUgb2YgY3JpbXNvbiByZXNpc3RhbnQgJiBtdXRhdGluZyBjb2xvbmllc1xuICAgIGNvbnN0IHRhcmdldHMgPSBwbGF0ZS5jb2xvbmllcy5maWx0ZXIoXG4gICAgICAoYykgPT4gYy5kaXNzb2x2aW5nID09PSAwICYmIChjLmtpbmQgPT09ICdyZXNpc3RhbnQnIHx8IGMua2luZCA9PT0gJ211dGF0aW5nJylcbiAgICApO1xuICAgIGNvbnN0IGtpbGxDb3VudCA9IE1hdGguY2VpbCh0YXJnZXRzLmxlbmd0aCAqIDAuNjUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwga2lsbENvdW50OyBpKyspIHtcbiAgICAgIHRhcmdldHNbaV0uaHAgPSAwO1xuICAgICAgdGFyZ2V0c1tpXS5kaXNzb2x2aW5nID0gMC4wMTtcbiAgICB9XG5cbiAgICAvLyBTbGlnaHRseSBjb29sIGRvd24gZHJ1ZyByZXNpc3RhbmNlIG9uIHRoaXMgcGxhdGVcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhwbGF0ZS5yZXNpc3RhbmNlQnlEcnVnKSBhcyBBbnRpYmlvdGljSWRbXSkge1xuICAgICAgcGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1trZXldID0gTWF0aC5tYXgoMCwgcGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1trZXldIC0gMC4xMik7XG4gICAgfVxuXG4gICAgcGxhdGUuc3RhdHVzQmFubmVyID0gJ1VWIFBVUkdFIEFQUExJRUQnO1xuICAgIHBsYXRlLnN0YXR1c1RvbmUgPSAnZ29vZCc7XG4gICAgdGhpcy5vdXRicmVha01ldGVyID0gTWF0aC5tYXgoMCwgdGhpcy5vdXRicmVha01ldGVyIC0gNSk7XG4gICAgdGhpcy5zZXRBbGVydChcbiAgICAgIGBVViBTdGVyaWxpemUgYmxhc3RlZCByZXNpc3RhbnQgbXV0YW50cyBvbiAke3BsYXRlLmxhYmVsfSEgQ29tcGxldGUgYSB0YXJnZXRlZCBjb3Vyc2Ugbm93LmAsXG4gICAgICAnZ29vZCcsXG4gICAgICA1XG4gICAgKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZngnLCAndXZfc3RlcmlsaXplJyk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgndXZGbGFzaCcsIHBsYXRlLnNsb3RJbmRleCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgcGV0cmkgZGlzaCBhbmltYXRpb24gYmVoaW5kIHRoZSB0aXRsZSBvdmVybGF5XG4gICAgICBmb3IgKGNvbnN0IHBsYXRlIG9mIHRoaXMucGxhdGVzKSB7XG4gICAgICAgIHRoaXMuc3RlcENvbG9ueVBoeXNpY3MocGxhdGUsIGNsYW1wZWREdCwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy51dkNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy51dkNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy51dkNvb2xkb3duIC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5hbGVydERlY2F5ID4gMCkge1xuICAgICAgdGhpcy5hbGVydERlY2F5ID0gTWF0aC5tYXgoMCwgdGhpcy5hbGVydERlY2F5IC0gY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICB0aGlzLnN0ZXBDbGluaWNFdmVudHMoY2xhbXBlZER0KTtcblxuICAgIGxldCB0b3RhbERhbmdlclByZXNzdXJlID0gMDtcblxuICAgIGZvciAoY29uc3QgcGxhdGUgb2YgdGhpcy5wbGF0ZXMpIHtcbiAgICAgIHBsYXRlLmFnZSArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocGxhdGUudXZGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBwbGF0ZS51dkZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCBwbGF0ZS51dkZsYXNoVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgfVxuICAgICAgaWYgKHBsYXRlLm11dGF0aW9uU3VyZ2VUaW1lciA+IDApIHtcbiAgICAgICAgcGxhdGUubXV0YXRpb25TdXJnZVRpbWVyID0gTWF0aC5tYXgoMCwgcGxhdGUubXV0YXRpb25TdXJnZVRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIH1cbiAgICAgIGlmIChwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA+IDApIHtcbiAgICAgICAgcGxhdGUucmVsZWFzZVN1cmdlVGltZXIgPSBNYXRoLm1heCgwLCBwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHBsYXRlIGlzIGluIGN1cmVkIGNlbGVicmF0aW9uIHN0YXRlLCB3YWl0IHRoZW4gc3Bhd24gbmV4dCBwYXRpZW50XG4gICAgICBpZiAocGxhdGUuY3VyZWRUaW1lciA+IDApIHtcbiAgICAgICAgcGxhdGUuY3VyZWRUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICAgIHRoaXMuc3RlcENvbG9ueVBoeXNpY3MocGxhdGUsIGNsYW1wZWREdCwgdHJ1ZSk7XG4gICAgICAgIGlmIChwbGF0ZS5jdXJlZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnJlcGxhY2VDdXJlZFBsYXRlKHBsYXRlLnNsb3RJbmRleCk7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHN1cHBseSBzaG9ydGFnZSBhZmZlY3RzIHRoaXMgcGxhdGUncyBhY3RpdmUgY291cnNlLCBpbnRlcnJ1cHQgaXQhXG4gICAgICBpZiAoXG4gICAgICAgIHBsYXRlLmNvdXJzZSAmJlxuICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50LnR5cGUgPT09ICdzdXBwbHlfc2hvcnRhZ2UnICYmXG4gICAgICAgIHRoaXMuYWN0aXZlRXZlbnQuYWZmZWN0ZWREcnVnID09PSBwbGF0ZS5jb3Vyc2UuZHJ1Z0lkXG4gICAgICApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VySW5jb21wbGV0ZUNvdXJzZVBlbmFsdHkocGxhdGUsICdTdXBwbHkgc2hvcnRhZ2UgaW50ZXJydXB0ZWQgY291cnNlJyk7XG4gICAgICAgIHBsYXRlLmNvdXJzZSA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc3RlcFBsYXRlQmlvbG9neShwbGF0ZSwgY2xhbXBlZER0KTtcbiAgICAgIHRoaXMuc3RlcENvbG9ueVBoeXNpY3MocGxhdGUsIGNsYW1wZWREdCwgdHJ1ZSk7XG5cbiAgICAgIC8vIENvbXB1dGUgcmVzaXN0YW50IHByZXNzdXJlIGZyb20gdGhpcyBwbGF0ZVxuICAgICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRQbGF0ZUNvdW50cyhwbGF0ZSk7XG4gICAgICBjb25zdCB0b3RhbEFsaXZlID0gY291bnRzLnNlbnNpdGl2ZSArIGNvdW50cy5tdXRhdGluZyArIGNvdW50cy5yZXNpc3RhbnQ7XG4gICAgICBjb25zdCByZXNpc3RhbnRGcmFjID0gdG90YWxBbGl2ZSA+IDAgPyBjb3VudHMucmVzaXN0YW50IC8gdG90YWxBbGl2ZSA6IDA7XG5cbiAgICAgIGlmIChjb3VudHMucmVzaXN0YW50ID49IDEwIHx8ICh0b3RhbEFsaXZlID49IDggJiYgcmVzaXN0YW50RnJhYyA+PSAwLjU1KSkge1xuICAgICAgICB0b3RhbERhbmdlclByZXNzdXJlICs9IDIuMiArIGNvdW50cy5yZXNpc3RhbnQgKiAwLjI4ICsgKHBsYXRlLmlzVmlwID8gMS41IDogMCk7XG4gICAgICAgIGlmICghcGxhdGUuY291cnNlICYmIHBsYXRlLnN0YXR1c1RvbmUgIT09ICdkYW5nZXInKSB7XG4gICAgICAgICAgcGxhdGUuc3RhdHVzQmFubmVyID0gJ1NVUEVSQlVHIERPTUlOQU5DRSEnO1xuICAgICAgICAgIHBsYXRlLnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjb3VudHMucmVzaXN0YW50ID49IDYpIHtcbiAgICAgICAgdG90YWxEYW5nZXJQcmVzc3VyZSArPSAwLjc1ICsgKHBsYXRlLmlzVmlwID8gMC42IDogMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIHBsYXRlIGlzIGNsZWFyZWQgbmF0dXJhbGx5IGFmdGVyIGEgY29tcGxldGVkIGNvdXJzZVxuICAgICAgaWYgKHRvdGFsQWxpdmUgPT09IDAgJiYgcGxhdGUuY3VyZWRUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLm1hcmtQbGF0ZUN1cmVkKHBsYXRlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgT3V0YnJlYWsgTG9ja2Rvd24gbWV0ZXJcbiAgICBpZiAodG90YWxEYW5nZXJQcmVzc3VyZSA+IDApIHtcbiAgICAgIGNvbnN0IHNoaWZ0U2NhbGUgPSAxICsgKHRoaXMuc2hpZnQgLSAxKSAqIDAuMTI7XG4gICAgICB0aGlzLm91dGJyZWFrTWV0ZXIgPSBNYXRoLm1pbihcbiAgICAgICAgMTAwLFxuICAgICAgICB0aGlzLm91dGJyZWFrTWV0ZXIgKyB0b3RhbERhbmdlclByZXNzdXJlICogc2hpZnRTY2FsZSAqIGNsYW1wZWREdFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIG5hdHVyYWwgcmVjb3Zlcnkgd2hlbiBhbGwgd2FyZHMgYXJlIHVuZGVyIGNvbnRyb2xcbiAgICAgIHRoaXMub3V0YnJlYWtNZXRlciA9IE1hdGgubWF4KDAsIHRoaXMub3V0YnJlYWtNZXRlciAtIDAuNjUgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLm91dGJyZWFrTWV0ZXIgPj0gMTAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJPdXRicmVha0xvY2tkb3duKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGxhdGVCaW9sb2d5KHBsYXRlOiBQYXRpZW50UGxhdGUsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdHJhaW4gPSBTVFJBSU5TW3BsYXRlLnN0cmFpbl07XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRQbGF0ZUNvdW50cyhwbGF0ZSk7XG4gICAgY29uc3QgdG90YWxBbGl2ZSA9IGNvdW50cy5zZW5zaXRpdmUgKyBjb3VudHMubXV0YXRpbmcgKyBjb3VudHMucmVzaXN0YW50O1xuICAgIGNvbnN0IGNyb3dkaW5nID0gTWF0aC5taW4oMSwgdG90YWxBbGl2ZSAvIChNQVhfQ09MT05JRVNfUEVSX1BMQVRFICogMC44NSkpO1xuXG4gICAgLy8gQ29tcGV0aXRpdmUgc3VwcHJlc3Npb246IGFidW5kYW50IGdyZWVuIHNlbnNpdGl2ZSBiYWN0ZXJpYSBjcm93ZCBvdXQgY3JpbXNvbiBtdXRhbnRzIVxuICAgIGNvbnN0IHNlbnNpdGl2ZVN1cHByZXNzaW9uID0gTWF0aC5taW4oMC43OCwgY291bnRzLnNlbnNpdGl2ZSAqIDAuMDY1KTtcblxuICAgIGNvbnN0IGNvdXJzZSA9IHBsYXRlLmNvdXJzZTtcbiAgICBsZXQgZHJ1Z1Jlc2lzdCA9IDA7XG4gICAgaWYgKGNvdXJzZSkge1xuICAgICAgZHJ1Z1Jlc2lzdCA9IHBsYXRlLnJlc2lzdGFuY2VCeURydWdbY291cnNlLmRydWdJZF07XG4gICAgICBjb3Vyc2UucHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBjb3Vyc2UucHJvZ3Jlc3MgKyBkdCAvIGNvdXJzZS5kdXJhdGlvbik7XG4gICAgfVxuXG4gICAgY29uc3QgbmV3Q29sb25pZXM6IENvbG9ueUVudGl0eVtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgcGxhdGUuY29sb25pZXMpIHtcbiAgICAgIGlmIChjLmRpc3NvbHZpbmcgPiAwKSB7XG4gICAgICAgIGMuZGlzc29sdmluZyArPSBkdCAqIDIuNDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIE11dGF0aW5nIHRyYW5zaXRpb24gdG8gcmVzaXN0YW50XG4gICAgICBpZiAoYy5raW5kID09PSAnbXV0YXRpbmcnKSB7XG4gICAgICAgIGMubXV0YXRlVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChjLm11dGF0ZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjLmtpbmQgPSAncmVzaXN0YW50JztcbiAgICAgICAgICB0aGlzLnN0YXRzLm11dGFudHNFbWVyZ2VkKys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQW50aWJpb3RpYyBhY3Rpb25cbiAgICAgIGlmIChjb3Vyc2UpIHtcbiAgICAgICAgY29uc3QgZHJ1ZyA9IEFOVElCSU9USUNTW2NvdXJzZS5kcnVnSWRdO1xuICAgICAgICBjb25zdCBtYXRjaEZhY3RvciA9IGNvdXJzZS5tYXRjaGVkID8gMS4wIDogMC40MjtcbiAgICAgICAgY29uc3QgcmVzaXN0UGVuYWx0eSA9IDEgLSBkcnVnUmVzaXN0ICogMC42ODtcblxuICAgICAgICBpZiAoYy5raW5kID09PSAnc2Vuc2l0aXZlJykge1xuICAgICAgICAgIC8vIFBoYXNlIDEgJiAyOiBTZW5zaXRpdmUgYmFjdGVyaWEgZGlzc29sdmUgcXVpY2tseSB1bmRlciBhbnRpYmlvdGljc1xuICAgICAgICAgIGNvbnN0IGtpbGxSYXRlID0gMC41NSAqIG1hdGNoRmFjdG9yICogKGRydWcuYnJvYWRTcGVjdHJ1bSA/IDEuMjUgOiAxLjApO1xuICAgICAgICAgIGMuaHAgLT0ga2lsbFJhdGUgKiBkdDtcbiAgICAgICAgICBjLnNpemUgPSBNYXRoLm1heCgwLjI4LCBjLnNpemUgLSAwLjE0ICogZHQpO1xuXG4gICAgICAgICAgLy8gQ2hhbmNlIHRvIG11dGF0ZSBpbnRvIHJlc2lzdGFudCBkdXJpbmcgYW50aWJpb3RpYyBzdHJlc3MgKG11Y2ggaGlnaGVyIHdpdGggQnJvYWQtU3BlYyBvciBTdXJnZSlcbiAgICAgICAgICBjb25zdCBzdXJnZU11bHQgPSBwbGF0ZS5tdXRhdGlvblN1cmdlVGltZXIgPiAwID8gMy4yIDogMS4wO1xuICAgICAgICAgIGNvbnN0IHNoaWZ0TXVsdCA9IDEgKyAodGhpcy5zaGlmdCAtIDEpICogMC4xNTtcbiAgICAgICAgICBjb25zdCBtdXRDaGFuY2UgPVxuICAgICAgICAgICAgMC4wMTggKlxuICAgICAgICAgICAgZHJ1Zy5tdXRhdGlvbk11bHRpcGxpZXIgKlxuICAgICAgICAgICAgc3VyZ2VNdWx0ICpcbiAgICAgICAgICAgIHNoaWZ0TXVsdCAqXG4gICAgICAgICAgICAoY291cnNlLm1hdGNoZWQgPyAwLjggOiAxLjYpICpcbiAgICAgICAgICAgIGR0O1xuICAgICAgICAgIGlmIChjLmhwID4gMC4yICYmIHRoaXMucmFuZCgpIDwgbXV0Q2hhbmNlKSB7XG4gICAgICAgICAgICBjLmtpbmQgPSAnbXV0YXRpbmcnO1xuICAgICAgICAgICAgYy5tdXRhdGVUaW1lciA9IDEuNjtcbiAgICAgICAgICAgIGMuaHAgPSAwLjg1O1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXNpc3RhbnQgLyBtdXRhdGluZyBjb2xvbmllcyBzdXJ2aXZlIHRoZSBmaXJzdCBoYWxmIG9mIHRoZSBjb3Vyc2UsXG4gICAgICAgICAgLy8gYW5kIG9ubHkgc3VjY3VtYiBkdXJpbmcgc3VzdGFpbmVkIEZ1bGwtQ291cnNlIFBlbmV0cmF0aW9uIChwcm9ncmVzcyA+PSAwLjUyKVxuICAgICAgICAgIGlmIChjb3Vyc2UucHJvZ3Jlc3MgPj0gMC41Mikge1xuICAgICAgICAgICAgY29uc3QgZnVsbENvdXJzZVBvd2VyID1cbiAgICAgICAgICAgICAgMC41MiAqIG1hdGNoRmFjdG9yICogcmVzaXN0UGVuYWx0eSAqIChkcnVnLmJyb2FkU3BlY3RydW0gPyAwLjcyIDogMS4xNSk7XG4gICAgICAgICAgICBjLmhwIC09IGZ1bGxDb3Vyc2VQb3dlciAqIGR0O1xuICAgICAgICAgICAgYy5zaXplID0gTWF0aC5tYXgoMC4zMiwgYy5zaXplIC0gMC4xICogZHQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBFYXJseSBwaGFzZSBvZiB0cmVhdG1lbnQ6IHJlc2lzdGFudCBjb2xvbmllcyBhcmUgYmFyZWx5IHNjcmF0Y2hlZFxuICAgICAgICAgICAgYy5ocCAtPSAwLjA0ICogZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGMuaHAgPD0gMCkge1xuICAgICAgICAgIGMuaHAgPSAwO1xuICAgICAgICAgIGMuZGlzc29sdmluZyA9IDAuMDE7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFVudHJlYXRlZCBncm93dGggJiBuYXR1cmFsIHNlbGVjdGlvblxuICAgICAgICBjLmhwID0gTWF0aC5taW4oMSwgYy5ocCArIDAuMTUgKiBkdCk7XG4gICAgICAgIGNvbnN0IHNoaWZ0UmF0ZSA9IDEgKyAodGhpcy5zaGlmdCAtIDEpICogMC4wOCArIChwbGF0ZS5pc1ZpcCA/IDAuMTggOiAwKTtcblxuICAgICAgICBpZiAoYy5raW5kID09PSAnc2Vuc2l0aXZlJykge1xuICAgICAgICAgIGNvbnN0IGdyb3dSYXRlID0gMC4xMyAqIHN0cmFpbi5ncm93dGhSYXRlICogc2hpZnRSYXRlICogKDEgLSBjcm93ZGluZyAqIDAuODIpO1xuICAgICAgICAgIGMuc2l6ZSA9IE1hdGgubWluKDEuMDUsIGMuc2l6ZSArIGdyb3dSYXRlICogZHQpO1xuXG4gICAgICAgICAgLy8gQmFja2dyb3VuZCBtdXRhdGlvbiBkdXJpbmcgZGl2aXNpb25cbiAgICAgICAgICBjb25zdCBzdXJnZU11bHQgPSBwbGF0ZS5tdXRhdGlvblN1cmdlVGltZXIgPiAwID8gNC41IDogMS4wO1xuICAgICAgICAgIGlmICh0aGlzLnJhbmQoKSA8IDAuMDA4ICogc3VyZ2VNdWx0ICogZHQpIHtcbiAgICAgICAgICAgIGMua2luZCA9ICdtdXRhdGluZyc7XG4gICAgICAgICAgICBjLm11dGF0ZVRpbWVyID0gMi4wO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChcbiAgICAgICAgICAgIGMuc2l6ZSA+PSAwLjkyICYmXG4gICAgICAgICAgICBwbGF0ZS5jb2xvbmllcy5sZW5ndGggKyBuZXdDb2xvbmllcy5sZW5ndGggPCBNQVhfQ09MT05JRVNfUEVSX1BMQVRFXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBjLnNpemUgPSAwLjU1O1xuICAgICAgICAgICAgbmV3Q29sb25pZXMucHVzaCh0aGlzLnNwYXduQ29sb255KCdzZW5zaXRpdmUnLCBjLngsIGMueSkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChjLmtpbmQgPT09ICdyZXNpc3RhbnQnKSB7XG4gICAgICAgICAgLy8gUmVzaXN0YW50IG11dGFudHMgaGF2ZSBhIGZpdG5lc3MgY29zdCB3aGVuIHNlbnNpdGl2ZSBjb21wZXRpdG9ycyBhcmUgcHJlc2VudCxcbiAgICAgICAgICAvLyBidXQgZXhwbG9kZSBpbiBncm93dGggd2hlbiBmcmVlZCBmcm9tIGNvbXBldGl0aW9uIChyZWxlYXNlU3VyZ2VUaW1lciBvciBsb3cgc2Vuc2l0aXZlIGNvdW50KSFcbiAgICAgICAgICBjb25zdCByZWxlYXNlQm9vc3QgPSBwbGF0ZS5yZWxlYXNlU3VyZ2VUaW1lciA+IDAgPyAyLjU1IDogMS4wO1xuICAgICAgICAgIGNvbnN0IGZyZWVTcGFjZUJvb3N0ID0gY291bnRzLnNlbnNpdGl2ZSA8PSAyID8gMS41NSA6IDEuMDtcbiAgICAgICAgICBjb25zdCBncm93UmF0ZSA9XG4gICAgICAgICAgICAwLjE0NSAqXG4gICAgICAgICAgICBzaGlmdFJhdGUgKlxuICAgICAgICAgICAgKDEgLSBzZW5zaXRpdmVTdXBwcmVzc2lvbikgKlxuICAgICAgICAgICAgcmVsZWFzZUJvb3N0ICpcbiAgICAgICAgICAgIGZyZWVTcGFjZUJvb3N0ICpcbiAgICAgICAgICAgICgxIC0gY3Jvd2RpbmcgKiAwLjY1KTtcbiAgICAgICAgICBjLnNpemUgPSBNYXRoLm1pbigxLjEyLCBjLnNpemUgKyBncm93UmF0ZSAqIGR0KTtcblxuICAgICAgICAgIGlmIChcbiAgICAgICAgICAgIGMuc2l6ZSA+PSAwLjg4ICYmXG4gICAgICAgICAgICBwbGF0ZS5jb2xvbmllcy5sZW5ndGggKyBuZXdDb2xvbmllcy5sZW5ndGggPCBNQVhfQ09MT05JRVNfUEVSX1BMQVRFXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBjLnNpemUgPSAwLjU2O1xuICAgICAgICAgICAgbmV3Q29sb25pZXMucHVzaCh0aGlzLnNwYXduQ29sb255KCdyZXNpc3RhbnQnLCBjLngsIGMueSkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbW92ZSBmaW5pc2hlZCBkaXNzb2x2aW5nIGNvbG9uaWVzIGFuZCBhcHBlbmQgbmV3bHkgZGl2aWRlZCBkYXVnaHRlcnNcbiAgICBwbGF0ZS5jb2xvbmllcyA9IHBsYXRlLmNvbG9uaWVzLmZpbHRlcigoYykgPT4gYy5kaXNzb2x2aW5nIDwgMSk7XG4gICAgZm9yIChjb25zdCBuYyBvZiBuZXdDb2xvbmllcykge1xuICAgICAgcGxhdGUuY29sb25pZXMucHVzaChuYyk7XG4gICAgfVxuXG4gICAgLy8gSGFuZGxlIGZ1bGwgY291cnNlIGNvbXBsZXRpb24gKDEwMCUpXG4gICAgaWYgKGNvdXJzZSAmJiBjb3Vyc2UucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgdGhpcy5jb21wbGV0ZUNvdXJzZShwbGF0ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUNvdXJzZShwbGF0ZTogUGF0aWVudFBsYXRlKTogdm9pZCB7XG4gICAgY29uc3QgY291cnNlID0gcGxhdGUuY291cnNlO1xuICAgIGlmICghY291cnNlKSByZXR1cm47XG5cbiAgICB0aGlzLnN0YXRzLmNvdXJzZXNDb21wbGV0ZWQrKztcbiAgICBwbGF0ZS5sYXN0Q29tcGxldGVkRHJ1ZyA9IGNvdXJzZS5kcnVnSWQ7XG4gICAgcGxhdGUuY291cnNlID0gbnVsbDtcblxuICAgIGNvbnN0IHJlc2lzdCA9IHBsYXRlLnJlc2lzdGFuY2VCeURydWdbY291cnNlLmRydWdJZF07XG4gICAgY29uc3QgZHJ1ZyA9IEFOVElCSU9USUNTW2NvdXJzZS5kcnVnSWRdO1xuXG4gICAgLy8gQ29tcGxldGluZyBhIGZ1bGwgY291cnNlIGRlbGl2ZXJzIGEgdGVybWluYWwgYmFjdGVyaWNpZGFsIGNsZWFyYW5jZSB3YXZlIVxuICAgIC8vIElmIHNpbmdsZS1kcnVnIHJlc2lzdGFuY2Ugd2FzIHZlcnkgaGlnaCAoPiAwLjYpIG9yIGRydWcgd2FzIG1pc21hdGNoZWQsIHNvbWUgaGFyZHkgbXV0YW50cyBzdXJ2aXZlLFxuICAgIC8vIHRlYWNoaW5nIHRoZSBwbGF5ZXIgdG8gcm90YXRlIHRvIGFub3RoZXIgYW50aWJpb3RpYyBvciBVViBQdXJnZS5cbiAgICBsZXQgc3Vydml2b3JzID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgcGxhdGUuY29sb25pZXMpIHtcbiAgICAgIGlmIChjLmRpc3NvbHZpbmcgPiAwKSBjb250aW51ZTtcbiAgICAgIGlmIChjLmtpbmQgPT09ICdzZW5zaXRpdmUnKSB7XG4gICAgICAgIGMuaHAgPSAwO1xuICAgICAgICBjLmRpc3NvbHZpbmcgPSAwLjAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY2xlYXJDaGFuY2UgPSBjb3Vyc2UubWF0Y2hlZFxuICAgICAgICAgID8gTWF0aC5tYXgoMC4zNSwgMC45NiAtIHJlc2lzdCAqIDAuNjUpXG4gICAgICAgICAgOiBNYXRoLm1heCgwLjIsIDAuNTUgLSByZXNpc3QgKiAwLjUpO1xuICAgICAgICBpZiAodGhpcy5yYW5kKCkgPCBjbGVhckNoYW5jZSkge1xuICAgICAgICAgIGMuaHAgPSAwO1xuICAgICAgICAgIGMuZGlzc29sdmluZyA9IDAuMDE7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3Vydml2b3JzKys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZWNvcmQgbW9kZXN0IGRydWcgZXhwb3N1cmUgc28gcmVwZWF0ZWQgaWRlbnRpY2FsIGNvdXJzZXMgZXZlbnR1YWxseSBuZWVkIHJvdGF0aW9uXG4gICAgcGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1tjb3Vyc2UuZHJ1Z0lkXSA9IE1hdGgubWluKFxuICAgICAgMC45LFxuICAgICAgcGxhdGUucmVzaXN0YW5jZUJ5RHJ1Z1tjb3Vyc2UuZHJ1Z0lkXSArIChkcnVnLmJyb2FkU3BlY3RydW0gPyAwLjM0IDogMC4xNilcbiAgICApO1xuXG4gICAgaWYgKHN1cnZpdm9ycyA9PT0gMCkge1xuICAgICAgdGhpcy5tYXJrUGxhdGVDdXJlZChwbGF0ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBsYXRlLnN0YXR1c0Jhbm5lciA9IGAke3N1cnZpdm9yc30gUkVTSVNUQU5UIFNVUlZJVk9SUyBcdTIwMTQgUk9UQVRFIERSVUchYDtcbiAgICAgIHBsYXRlLnN0YXR1c1RvbmUgPSAnd2Fybic7XG4gICAgICB0aGlzLnNldEFsZXJ0KFxuICAgICAgICBgJHtwbGF0ZS5sYWJlbH06IEZ1bGwgY291cnNlIGZpbmlzaGVkLCBidXQgJHtzdXJ2aXZvcnN9IHJlc2lzdGFudCBtdXRhbnQocykgc3Vydml2ZWQuIFJvdGF0ZSBhbnRpYmlvdGljIG9yIFVWIFB1cmdlIWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3NmeCcsICdtdXRhdGlvbl93YXJuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtYXJrUGxhdGVDdXJlZChwbGF0ZTogUGF0aWVudFBsYXRlKTogdm9pZCB7XG4gICAgcGxhdGUuY3VyZWRUaW1lciA9IDEuNDU7XG4gICAgcGxhdGUuY291cnNlID0gbnVsbDtcbiAgICBwbGF0ZS5tdXRhdGlvblN1cmdlVGltZXIgPSAwO1xuICAgIHBsYXRlLnJlbGVhc2VTdXJnZVRpbWVyID0gMDtcbiAgICBwbGF0ZS5zdGF0dXNCYW5uZXIgPSAnSU5GRUNUSU9OIENMRUFSRUQhJztcbiAgICBwbGF0ZS5zdGF0dXNUb25lID0gJ2dvb2QnO1xuXG4gICAgdGhpcy5jdXJlZENvdW50Kys7XG4gICAgY29uc3QgYmFzZVJld2FyZCA9IHBsYXRlLmlzVmlwID8gMjUwIDogMTIwO1xuICAgIGNvbnN0IHNoaWZ0Qm9udXMgPSAodGhpcy5zaGlmdCAtIDEpICogMjA7XG4gICAgY29uc3QgdG90YWxSZXdhcmQgPSBiYXNlUmV3YXJkICsgc2hpZnRCb251cztcbiAgICB0aGlzLnNjb3JlICs9IHRvdGFsUmV3YXJkO1xuICAgIGlmIChwbGF0ZS5pc1ZpcCkgdGhpcy5zdGF0cy52aXBzQ3VyZWQrKztcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG5cbiAgICB0aGlzLm91dGJyZWFrTWV0ZXIgPSBNYXRoLm1heCgwLCB0aGlzLm91dGJyZWFrTWV0ZXIgLSAocGxhdGUuaXNWaXAgPyAxNiA6IDExKSk7XG5cbiAgICBjb25zdCBuZXdTaGlmdCA9IDEgKyBNYXRoLmZsb29yKHRoaXMuY3VyZWRDb3VudCAvIFBBVElFTlRTX1BFUl9TSElGVCk7XG4gICAgaWYgKG5ld1NoaWZ0ID4gdGhpcy5zaGlmdCkge1xuICAgICAgdGhpcy5zaGlmdCA9IG5ld1NoaWZ0O1xuICAgICAgdGhpcy5zZXRBbGVydChcbiAgICAgICAgYFNISUZUICR7dGhpcy5zaGlmdH0gU1RBUlRFRCEgKyR7dG90YWxSZXdhcmR9IHB0cyBcdTIwMTQgV2F0Y2ggZm9yIHN1cmdlcyAmIHNob3J0YWdlcy5gLFxuICAgICAgICAnZ29vZCcsXG4gICAgICAgIDZcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0QWxlcnQoXG4gICAgICAgIGAke3BsYXRlLmxhYmVsfSBDVVJFRCEgKyR7dG90YWxSZXdhcmR9IHB0cyBcdTIwMTQgRnVsbC1jb3Vyc2Ugc3Rld2FyZHNoaXAgc3VwcHJlc3NlZCByZXNpc3RhbmNlLmAsXG4gICAgICAgICdnb29kJyxcbiAgICAgICAgNC41XG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3NmeCcsICdwbGF0ZV9jdXJlZCcpO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3BsYXRlQ3VyZWQnLCBwbGF0ZS5zbG90SW5kZXgsIHBsYXRlLmlzVmlwLCB0b3RhbFJld2FyZCk7XG4gICAgdGhpcy5ldmVudHMuZW1pdCgnbWlsZXN0b25lJyk7XG4gIH1cblxuICBwcml2YXRlIHJlcGxhY2VDdXJlZFBsYXRlKHNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RyYWluID0gU1RSQUlOX0xJU1RbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIFNUUkFJTl9MSVNULmxlbmd0aCldO1xuICAgIGNvbnN0IHNlbnNpdGl2ZUNvdW50ID0gTWF0aC5taW4oMTEsIDcgKyBNYXRoLmZsb29yKHRoaXMuc2hpZnQgKiAwLjcpKTtcbiAgICBjb25zdCByZXNpc3RhbnRDb3VudCA9IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKHRoaXMuc2hpZnQgKiAwLjUpKTtcbiAgICB0aGlzLnBsYXRlc1tzbG90SW5kZXhdID0gdGhpcy5jcmVhdGVQbGF0ZShcbiAgICAgIHNsb3RJbmRleCxcbiAgICAgIHN0cmFpbixcbiAgICAgIGZhbHNlLFxuICAgICAgc2Vuc2l0aXZlQ291bnQsXG4gICAgICByZXNpc3RhbnRDb3VudFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBDb2xvbnlQaHlzaWNzKHBsYXRlOiBQYXRpZW50UGxhdGUsIGR0OiBudW1iZXIsIGFsbG93RHJpZnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjb2xzID0gcGxhdGUuY29sb25pZXM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gY29sc1tpXTtcbiAgICAgIGEucGhhc2UgKz0gZHQgKiAoYS5raW5kID09PSAncmVzaXN0YW50JyA/IDMuMiA6IDIuMSk7XG5cbiAgICAgIGlmICghYWxsb3dEcmlmdCkgY29udGludWU7XG5cbiAgICAgIC8vIEdlbnRsZSBzb2Z0IHJlcHVsc2lvbiBiZXR3ZWVuIG92ZXJsYXBwaW5nIGNvbG9uaWVzXG4gICAgICBmb3IgKGxldCBqID0gaSArIDE7IGogPCBjb2xzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGNvbnN0IGIgPSBjb2xzW2pdO1xuICAgICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMC4wMDE7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSAoYS5zaXplICsgYi5zaXplKSAqIDAuMTQ1O1xuICAgICAgICBpZiAoZGlzdCA8IG1pbkRpc3QpIHtcbiAgICAgICAgICBjb25zdCBwdXNoID0gKG1pbkRpc3QgLSBkaXN0KSAqIDEuOCAqIGR0O1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIGEudnggLT0gbnggKiBwdXNoO1xuICAgICAgICAgIGEudnkgLT0gbnkgKiBwdXNoO1xuICAgICAgICAgIGIudnggKz0gbnggKiBwdXNoO1xuICAgICAgICAgIGIudnkgKz0gbnkgKiBwdXNoO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGEueCArPSBhLnZ4O1xuICAgICAgYS55ICs9IGEudnk7XG4gICAgICBhLnZ4ICo9IDAuODU7XG4gICAgICBhLnZ5ICo9IDAuODU7XG5cbiAgICAgIC8vIEtlZXAgaW5zaWRlIGFnYXIgZGlzaCBjaXJjbGVcbiAgICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KGEueCwgYS55KTtcbiAgICAgIGlmIChyID4gRElTSF9JTk5FUl9SQURJVVMpIHtcbiAgICAgICAgYS54ID0gKGEueCAvIHIpICogRElTSF9JTk5FUl9SQURJVVM7XG4gICAgICAgIGEueSA9IChhLnkgLyByKSAqIERJU0hfSU5ORVJfUkFESVVTO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcENsaW5pY0V2ZW50cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQudHlwZSAhPT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLmFjdGl2ZUV2ZW50LnRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQudGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZUV2ZW50ID0ge1xuICAgICAgICAgIHR5cGU6ICdub25lJyxcbiAgICAgICAgICB0aXRsZTogJycsXG4gICAgICAgICAgZGV0YWlsOiAnJyxcbiAgICAgICAgICB0aW1lcjogMCxcbiAgICAgICAgICBhZmZlY3RlZERydWc6IG51bGwsXG4gICAgICAgICAgYWZmZWN0ZWRTbG90OiBudWxsLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubmV4dEV2ZW50VGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMubmV4dEV2ZW50VGltZXIgPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLm5leHRFdmVudFRpbWVyID0gTWF0aC5tYXgoMTIsIDIxIC0gdGhpcy5zaGlmdCAqIDEuNCk7XG4gICAgY29uc3Qgcm9sbCA9IHRoaXMucmFuZCgpO1xuXG4gICAgaWYgKHJvbGwgPCAwLjM4KSB7XG4gICAgICAvLyBNdXRhdGlvbiBTdXJnZSBvbiBhbiBhY3RpdmUgbm9uLWN1cmVkIHBsYXRlXG4gICAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5wbGF0ZXMuZmlsdGVyKChwKSA9PiBwLmN1cmVkVGltZXIgPT09IDApO1xuICAgICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgICBjb25zdCB0YXJnZXQgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgdGFyZ2V0Lm11dGF0aW9uU3VyZ2VUaW1lciA9IDEwO1xuICAgICAgdGFyZ2V0LnN0YXR1c0Jhbm5lciA9ICdNVVRBVElPTiBTVVJHRSEnO1xuICAgICAgdGFyZ2V0LnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcbiAgICAgIC8vIEltbWVkaWF0ZWx5IHNwYXJrIDEtMiBtdXRhdGluZyBjb2xvbmllc1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRhcmdldC5jb2xvbmllcykge1xuICAgICAgICBpZiAoYy5raW5kID09PSAnc2Vuc2l0aXZlJyAmJiBjLmRpc3NvbHZpbmcgPT09IDApIHtcbiAgICAgICAgICBjLmtpbmQgPSAnbXV0YXRpbmcnO1xuICAgICAgICAgIGMubXV0YXRlVGltZXIgPSAxLjg7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSB7XG4gICAgICAgIHR5cGU6ICdtdXRhdGlvbl9zdXJnZScsXG4gICAgICAgIHRpdGxlOiAnTVVUQVRJT04gU1VSR0UnLFxuICAgICAgICBkZXRhaWw6IGAke3RhcmdldC5sYWJlbH0gZXhwZXJpZW5jaW5nIHJhcGlkIG11dGF0aW9ucyEgVHJlYXQgb3IgVVYgUHVyZ2UuYCxcbiAgICAgICAgdGltZXI6IDEwLFxuICAgICAgICBhZmZlY3RlZERydWc6IG51bGwsXG4gICAgICAgIGFmZmVjdGVkU2xvdDogdGFyZ2V0LnNsb3RJbmRleCxcbiAgICAgIH07XG4gICAgICB0aGlzLnNldEFsZXJ0KHRoaXMuYWN0aXZlRXZlbnQuZGV0YWlsLCAnd2FybicsIDYpO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc2Z4JywgJ211dGF0aW9uX3dhcm4nKTtcbiAgICB9IGVsc2UgaWYgKHJvbGwgPCAwLjcyKSB7XG4gICAgICAvLyBTdXBwbHkgU2hvcnRhZ2UgbG9ja2luZyBvbmUgbmFycm93LXNwZWN0cnVtIGFudGliaW90aWNcbiAgICAgIGNvbnN0IGRydWdJZCA9IE5BUlJPV19EUlVHU1tNYXRoLmZsb29yKHRoaXMucmFuZCgpICogTkFSUk9XX0RSVUdTLmxlbmd0aCldO1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgdHlwZTogJ3N1cHBseV9zaG9ydGFnZScsXG4gICAgICAgIHRpdGxlOiAnU1VQUExZIFNIT1JUQUdFJyxcbiAgICAgICAgZGV0YWlsOiBgJHtBTlRJQklPVElDU1tkcnVnSWRdLm5hbWV9IG91dCBvZiBzdG9jayBmb3IgMTFzIFx1MjAxNCByb3RhdGUgb3IgdHJpYWdlIWAsXG4gICAgICAgIHRpbWVyOiAxMSxcbiAgICAgICAgYWZmZWN0ZWREcnVnOiBkcnVnSWQsXG4gICAgICAgIGFmZmVjdGVkU2xvdDogbnVsbCxcbiAgICAgIH07XG4gICAgICB0aGlzLnNldEFsZXJ0KHRoaXMuYWN0aXZlRXZlbnQuZGV0YWlsLCAnd2FybicsIDYpO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc2Z4JywgJ211dGF0aW9uX3dhcm4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVklQIFBhdGllbnQgQXJyaXZhbCBvbiBhbiB1bmN1cmVkL2lkbGUgc2xvdCAob3IgbGVhc3QtdHJlYXRlZCBzbG90KVxuICAgICAgY29uc3QgaWRsZSA9IHRoaXMucGxhdGVzLmZpbHRlcigocCkgPT4gcC5jdXJlZFRpbWVyID09PSAwICYmICFwLmlzVmlwICYmICFwLmNvdXJzZSk7XG4gICAgICBjb25zdCB0YXJnZXQgPVxuICAgICAgICBpZGxlLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IGlkbGVbTWF0aC5mbG9vcih0aGlzLnJhbmQoKSAqIGlkbGUubGVuZ3RoKV1cbiAgICAgICAgICA6IHRoaXMucGxhdGVzW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiB0aGlzLnBsYXRlcy5sZW5ndGgpXTtcbiAgICAgIGNvbnN0IHN0cmFpbiA9IFNUUkFJTl9MSVNUW01hdGguZmxvb3IodGhpcy5yYW5kKCkgKiBTVFJBSU5fTElTVC5sZW5ndGgpXTtcbiAgICAgIHRoaXMucGxhdGVzW3RhcmdldC5zbG90SW5kZXhdID0gdGhpcy5jcmVhdGVQbGF0ZShcbiAgICAgICAgdGFyZ2V0LnNsb3RJbmRleCxcbiAgICAgICAgc3RyYWluLFxuICAgICAgICB0cnVlLFxuICAgICAgICA4LFxuICAgICAgICAzXG4gICAgICApO1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9IHtcbiAgICAgICAgdHlwZTogJ3ZpcF9hcnJpdmFsJyxcbiAgICAgICAgdGl0bGU6ICdWSVAgUEFUSUVOVCBBUlJJVkFMJyxcbiAgICAgICAgZGV0YWlsOiBgVklQIG9uICR7QkVEX0xBQkVMU1t0YXJnZXQuc2xvdEluZGV4XX0gKCR7U1RSQUlOU1tzdHJhaW5dLm5hbWV9KSBcdTIwMTQgKzI1MCBwdHMgYm9udXMhYCxcbiAgICAgICAgdGltZXI6IDgsXG4gICAgICAgIGFmZmVjdGVkRHJ1ZzogbnVsbCxcbiAgICAgICAgYWZmZWN0ZWRTbG90OiB0YXJnZXQuc2xvdEluZGV4LFxuICAgICAgfTtcbiAgICAgIHRoaXMuc2V0QWxlcnQodGhpcy5hY3RpdmVFdmVudC5kZXRhaWwsICd3YXJuJywgNik7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZngnLCAnbXV0YXRpb25fd2FybicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck91dGJyZWFrTG9ja2Rvd24oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMub3V0YnJlYWtNZXRlciA9IDEwMDtcblxuICAgIC8vIEdlbmVyYXRlIHRhaWxvcmVkIGJpb2xvZ2ljYWwgZGlhZ25vc2lzXG4gICAgaWYgKHRoaXMuc3RhdHMuY291cnNlc0Fib3J0ZWQgPj0gMikge1xuICAgICAgdGhpcy5sb2NrZG93blJlYXNvbiA9IGBJbmNvbXBsZXRlIGFudGliaW90aWMgY291cnNlcyAoJHt0aGlzLnN0YXRzLmNvdXJzZXNBYm9ydGVkfSBhYm9ydGVkKSBraWxsZWQgZ3JlZW4gc2Vuc2l0aXZlIGJhY3RlcmlhIHdoaWxlIGxlYXZpbmcgY3JpbXNvbiBtdXRhbnRzIGZyZWUgZnJvbSBjb21wZXRpdGlvbi5gO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0cy5icm9hZFNwZWNVc2VzID49IDMpIHtcbiAgICAgIHRoaXMubG9ja2Rvd25SZWFzb24gPSBgSGVhdnkgQnJvYWQtU3BlY3RydW0gdXNhZ2UgKCR7dGhpcy5zdGF0cy5icm9hZFNwZWNVc2VzfVx1MDBENykgYWNjZWxlcmF0ZWQgbXV0YXRpb24gcmF0ZXMgYWNyb3NzIHRoZSB3YXJkLCBzZWxlY3RpbmcgZm9yIG11bHRpZHJ1Zy1yZXNpc3RhbnQgc3VwZXJidWdzLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubG9ja2Rvd25SZWFzb24gPVxuICAgICAgICAnUmVzaXN0YW50IGNyaW1zb24gY29sb25pZXMgb3V0Z3JldyBjb250YWlubWVudCBhY3Jvc3MgdGhlIHdhcmQuIE1hdGNoIG5hcnJvdy1zcGVjdHJ1bSBkcnVncywgY29tcGxldGUgZnVsbCBjb3Vyc2VzLCBhbmQgcm90YXRlIG9yIFVWIFB1cmdlIG11dGFudHMgZWFybHkuJztcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdzZngnLCAnb3V0YnJlYWtfYWxhcm0nKTtcbiAgICB0aGlzLmV2ZW50cy5lbWl0KCdsb2NrZG93bicsIHRoaXMubG9ja2Rvd25SZWFzb24pO1xuICAgIHRoaXMuZXZlbnRzLmVtaXQoJ21pbGVzdG9uZScpO1xuICB9XG5cbiAgcHVibGljIGdldFBsYXRlQ291bnRzKHBsYXRlOiBQYXRpZW50UGxhdGUpOiB7XG4gICAgc2Vuc2l0aXZlOiBudW1iZXI7XG4gICAgbXV0YXRpbmc6IG51bWJlcjtcbiAgICByZXNpc3RhbnQ6IG51bWJlcjtcbiAgfSB7XG4gICAgbGV0IHNlbnNpdGl2ZSA9IDA7XG4gICAgbGV0IG11dGF0aW5nID0gMDtcbiAgICBsZXQgcmVzaXN0YW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgcGxhdGUuY29sb25pZXMpIHtcbiAgICAgIGlmIChjLmRpc3NvbHZpbmcgPiAwKSBjb250aW51ZTtcbiAgICAgIGlmIChjLmtpbmQgPT09ICdzZW5zaXRpdmUnKSBzZW5zaXRpdmUrKztcbiAgICAgIGVsc2UgaWYgKGMua2luZCA9PT0gJ211dGF0aW5nJykgbXV0YXRpbmcrKztcbiAgICAgIGVsc2UgcmVzaXN0YW50Kys7XG4gICAgfVxuICAgIHJldHVybiB7IHNlbnNpdGl2ZSwgbXV0YXRpbmcsIHJlc2lzdGFudCB9O1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgY3VyZWRDb3VudDogdGhpcy5jdXJlZENvdW50LFxuICAgICAgb3V0YnJlYWtNZXRlcjogTWF0aC5yb3VuZCh0aGlzLm91dGJyZWFrTWV0ZXIgKiAxMCkgLyAxMCxcbiAgICAgIGFjdGl2ZVNsb3Q6IHRoaXMuYWN0aXZlU2xvdCxcbiAgICAgIHV2Q29vbGRvd246IE1hdGgucm91bmQodGhpcy51dkNvb2xkb3duICogMTApIC8gMTAsXG4gICAgICB1dk1heENvb2xkb3duOiBVVl9DT09MRE9XTl9TRUNPTkRTLFxuICAgICAgcGF1c2VkOiB0aGlzLnBhdXNlZCxcbiAgICAgIHBsYXRlczogdGhpcy5wbGF0ZXMsXG4gICAgICBhY3RpdmVFdmVudDogdGhpcy5hY3RpdmVFdmVudCxcbiAgICAgIHN0YXRzOiB0aGlzLnN0YXRzLFxuICAgICAgYWxlcnRUZXh0OiB0aGlzLmFsZXJ0VGV4dCxcbiAgICAgIGFsZXJ0VG9uZTogdGhpcy5hbGVydFRvbmUsXG4gICAgICBsb2NrZG93blJlYXNvbjogdGhpcy5sb2NrZG93blJlYXNvbixcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKDEwMCAtIHRoaXMub3V0YnJlYWtNZXRlcikpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZVNsb3Q6IHRoaXMuYWN0aXZlU2xvdCxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdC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QUFJLFlBQVk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFJLEtBQUssRUFBRTtBQUFBLFFBQ2I7QUFDQSxZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLFlBQUksVUFBVSxJQUFJO0FBQUEsTUFDcEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxZQUFJLFVBQVUsS0FBSztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxRQUFRO0FBQ04scUJBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxVQUFVO0FBQ1IscUJBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxZQUFZLFdBQW1CO0FBQzdCLFlBQUksWUFBWSxTQUFTO0FBQ3pCLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsTUFDQSxnQkFBZ0IsUUFBc0I7QUFDcEMsWUFBSSxnQkFBZ0IsTUFBTTtBQUMxQixZQUFJLE9BQU8sSUFBSSxZQUFZLENBQUM7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsaUJBQWlCO0FBQ2YsWUFBSSxlQUFlO0FBQ25CLFlBQUksT0FBTyxJQUFJLFlBQVksQ0FBQztBQUFBLE1BQzlCO0FBQUEsTUFDQSxpQkFBaUI7QUFDZixZQUFJLGVBQWU7QUFDbkIsWUFBSSxPQUFPLElBQUksWUFBWSxDQUFDO0FBQUEsTUFDOUI7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiXQp9Cg==
