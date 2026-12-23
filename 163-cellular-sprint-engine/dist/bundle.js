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

  // ../tmp/pf-build-phaser-shim-Rwmklk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Rwmklk/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "cellular_sprint_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    best5kTime: null,
    upgrades: {
      mitochondria: 0,
      vascular: 0,
      enzyme: 0
    },
    atpCredits: 0,
    round: 1
  };
  function clampInt(val, min, max, fallback) {
    if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(val)));
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const rawUpg = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    return {
      schemaVersion: 1,
      highScore: clampInt(obj.highScore, 0, 9999999, 0),
      best5kTime: typeof obj.best5kTime === "number" && Number.isFinite(obj.best5kTime) && obj.best5kTime > 0 ? obj.best5kTime : null,
      upgrades: {
        mitochondria: clampInt(rawUpg.mitochondria, 0, 4, 0),
        vascular: clampInt(rawUpg.vascular, 0, 4, 0),
        enzyme: clampInt(rawUpg.enzyme, 0, 4, 0)
      },
      atpCredits: clampInt(obj.atpCredits, 0, 999999, 0),
      round: clampInt(obj.round, 1, 3, 1)
    };
  }
  function localFallbackGet(key) {
    try {
      const str = window.localStorage.getItem(key);
      return str ? JSON.parse(str) : null;
    } catch {
      const str = memoryStore.get(key);
      return str ? JSON.parse(str) : null;
    }
  }
  function localFallbackSet(key, value) {
    const str = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, str);
    } catch {
      memoryStore.set(key, str);
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        const high = await Promise.race([storage.get(HIGH_SCORE_KEY, 0), timeout]);
        const hydrated = sanitizeSave(raw);
        if (typeof high === "number" && Number.isFinite(high)) {
          hydrated.highScore = Math.max(hydrated.highScore, Math.floor(high));
        }
        return hydrated;
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    return sanitizeSave(localFallbackGet(SAVE_KEY));
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, clean).catch(() => {
      });
      storage.set(HIGH_SCORE_KEY, clean.highScore).catch(() => {
      });
    } else {
      localFallbackSet(SAVE_KEY, clean);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => {
          const snap = sanitizeSave(getSnapshot());
          return {
            [SAVE_KEY]: snap,
            [HIGH_SCORE_KEY]: snap.highScore
          };
        },
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)").matches ?? false;
    } catch {
      return false;
    }
  }
  function vibrateShort(ms = 15) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    lastRoarAt = 0;
    lastChimeAt = 0;
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_synthwave.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const sfxFiles = {
        valve_click: { src: "assets/audio/sfx_valve_click.wav", vol: 0.45 },
        atp_chime: { src: "assets/audio/sfx_atp_chime.wav", vol: 0.35 },
        stadium_roar: { src: "assets/audio/sfx_stadium_roar.wav", vol: 0.5 },
        stumble_alarm: { src: "assets/audio/sfx_stumble_alarm.wav", vol: 0.55 },
        upgrade: { src: "assets/audio/sfx_upgrade.wav", vol: 0.5 },
        round_clear: { src: "assets/audio/sfx_round_clear.wav", vol: 0.55 }
      };
      for (const [key, cfg] of Object.entries(sfxFiles)) {
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.vol,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      this.init();
      if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
        import_howler.Howler.ctx.resume().catch(() => {
        });
      }
      this.unlocked = true;
      if (!this.muted && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(mute);
      if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playSfx(key, rate = 1) {
      if (!this.unlocked || this.muted) return;
      const now = performance.now();
      if (key === "stadium_roar") {
        if (now - this.lastRoarAt < 2800) return;
        this.lastRoarAt = now;
      } else if (key === "atp_chime") {
        if (now - this.lastChimeAt < 450) return;
        this.lastChimeAt = now;
      }
      const sound = this.sfx[key];
      if (sound) {
        const id = sound.play();
        sound.rate(rate, id);
      }
    }
    setBgmIntensity(surge) {
      if (!this.bgm || this.muted) return;
      this.bgm.rate(surge ? 1.06 : 1);
      this.bgm.volume(surge ? 0.42 : 0.34);
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    hasSprinterAnim = false;
    sprinterAnimMeta = void 0;
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1442827);
      bg.setOrigin(0.5);
      const barW = Math.min(360, width * 0.65);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 14, 3542300).setStrokeStyle(2, 16106818);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2 + 24, 4, 10, 16106818).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 12, "INITIALIZING CELLULAR ENGINE...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f9d76e"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barW - 4) * val);
      });
      this.load.on("complete", () => {
        label.setText("READY");
      });
      this.load.image("cell_engine_bg", "assets/backgrounds/cell_engine_bg.png");
      this.load.image("track_stadium_bg", "assets/backgrounds/track_stadium_bg.png");
      this.load.image("atp_turbine", "assets/sprites/atp_turbine.png");
      this.load.image("krebs_rotor", "assets/sprites/krebs_rotor.png");
      this.load.image("fermentation_chamber", "assets/sprites/fermentation_chamber.png");
      this.load.image("valve_control", "assets/sprites/valve_control.png");
      this.load.image("sprinter_runner", "assets/sprites/sprinter_runner.png");
      this.load.pack("sprinter_run_pack", "assets/sprinter_run/pack.json");
      this.load.json("sprinter_anim_json", "assets/sprinter_run/animation.json");
    }
    async create() {
      soundManager.init();
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
      const animJson = this.cache.json.get("sprinter_anim_json");
      if (animJson && typeof animJson === "object" && this.textures.exists("sprinter_run__f000")) {
        if (!this.anims.exists("sprinter_run")) {
          this.anims.fromJSON(animJson);
        }
        const originArr = Array.isArray(animJson.origin) ? animJson.origin : [0.5, 0.9922];
        const box = Array.isArray(animJson.contentBox) ? animJson.contentBox : [0, 0, 512, 270];
        const contentH = Math.max(120, (box[3] ?? 270) - (box[1] ?? 0));
        this.hasSprinterAnim = this.anims.exists("sprinter_run");
        this.sprinterAnimMeta = {
          fps: animJson.anims?.[0]?.frameRate ?? 10,
          frameCount: animJson.anims?.[0]?.frames?.length ?? 10,
          originX: originArr[0] ?? 0.5,
          originY: originArr[1] ?? 0.9922,
          contentHeight: contentH
        };
      }
      const save = await loadSaveData();
      const bootData = {
        save,
        hasSprinterAnim: this.hasSprinterAnim,
        sprinterAnimMeta: this.sprinterAnimMeta
      };
      this.registry.set("bootData", bootData);
      this.scene.start("EngineScene");
    }
  };

  // src/scenes/EngineScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  var ROUND_CONFIGS = [
    {
      round: 1,
      name: "STAGE 1: STARTING BLOCKS (1.5K)",
      distanceMeters: 1500,
      parSeconds: 38,
      baseDemand: 28,
      zones: [
        { startPct: 0, endPct: 0.25, type: "cruise", label: "AEROBIC CRUISE", demandMult: 0.9, o2SupplyMult: 1 },
        { startPct: 0.25, endPct: 0.48, type: "sprint", label: "SPRINT ZONE (HIGH DEMAND)", demandMult: 1.45, o2SupplyMult: 0.72 },
        { startPct: 0.48, endPct: 0.75, type: "cruise", label: "RECOVERY FLAT", demandMult: 0.85, o2SupplyMult: 1.05 },
        { startPct: 0.75, endPct: 1, type: "kick", label: "FINAL KICK!", demandMult: 1.6, o2SupplyMult: 0.65 }
      ]
    },
    {
      round: 2,
      name: "STAGE 2: TEMPO HILLS (3.0K)",
      distanceMeters: 3e3,
      parSeconds: 58,
      baseDemand: 34,
      zones: [
        { startPct: 0, endPct: 0.22, type: "cruise", label: "STEADY PACE", demandMult: 0.95, o2SupplyMult: 1 },
        { startPct: 0.22, endPct: 0.46, type: "hill", label: "O2 DEBT HILL CLIMB", demandMult: 1.55, o2SupplyMult: 0.56 },
        { startPct: 0.46, endPct: 0.68, type: "cruise", label: "DOWNHILL RECOVERY", demandMult: 0.85, o2SupplyMult: 1.05 },
        { startPct: 0.68, endPct: 0.85, type: "sprint", label: "BREAKAWAY SPRINT", demandMult: 1.62, o2SupplyMult: 0.64 },
        { startPct: 0.85, endPct: 1, type: "kick", label: "STADIUM FINISH KICK!", demandMult: 1.75, o2SupplyMult: 0.58 }
      ]
    },
    {
      round: 3,
      name: "STAGE 3: 5K CHAMPIONSHIP (5.0K)",
      distanceMeters: 5e3,
      parSeconds: 82,
      baseDemand: 40,
      zones: [
        { startPct: 0, endPct: 0.18, type: "cruise", label: "OPENING LAP", demandMult: 1, o2SupplyMult: 1 },
        { startPct: 0.18, endPct: 0.36, type: "sprint", label: "PACK SURGE", demandMult: 1.55, o2SupplyMult: 0.68 },
        { startPct: 0.36, endPct: 0.52, type: "cruise", label: "AEROBIC RHYTHM", demandMult: 0.9, o2SupplyMult: 1.05 },
        { startPct: 0.52, endPct: 0.72, type: "hill", label: "HEARTBREAK RIDGE (O2 DEBT)", demandMult: 1.7, o2SupplyMult: 0.5 },
        { startPct: 0.72, endPct: 0.84, type: "cruise", label: "BREATHER STRAIGHT", demandMult: 0.88, o2SupplyMult: 1.02 },
        { startPct: 0.84, endPct: 1, type: "kick", label: "5K FINAL KICK!", demandMult: 1.9, o2SupplyMult: 0.52 }
      ]
    }
  ];
  var UPGRADE_COSTS = [110, 210, 340, 500];
  var MAX_UPGRADE_LEVEL = 4;
  function getUpgradeCost(level) {
    if (level >= MAX_UPGRADE_LEVEL) return null;
    return UPGRADE_COSTS[level] ?? 500;
  }
  function createInitialState(upgrades, highScore = 0, best5kTime = null) {
    const cfg = ROUND_CONFIGS[0];
    return {
      screen: "title",
      round: 1,
      roundName: cfg.name,
      distance: 0,
      targetDistance: cfg.distanceMeters,
      raceTime: 0,
      parTime: cfg.parSeconds,
      score: 0,
      atpCredits: 0,
      totalAtpGenerated: 0,
      pathway: "aerobic",
      glucoseFlow: 0.72,
      oxygenFlow: 0.82,
      oxygenSupply: 95,
      pyruvateBuffer: 40,
      atpOutputRate: 36,
      atpDemandRate: cfg.baseDemand,
      stamina: 90,
      lacticAcid: 0,
      runnerSpeed: 42,
      stumbleTimer: 0,
      acidBoostTimer: 0,
      fatigueTimer: 0,
      overloadCount: 0,
      surgeActive: false,
      crowdExcitement: 0.2,
      currentZone: "cruise",
      currentZoneLabel: cfg.zones[0].label,
      upgrades: { ...upgrades },
      highScore,
      best5kTime,
      statusBanner: "",
      statusBannerTimer: 0,
      lastResultWon: false
    };
  }
  function startRoundState(state, roundNum) {
    const clamped = Math.max(1, Math.min(ROUND_CONFIGS.length, roundNum));
    const cfg = ROUND_CONFIGS[clamped - 1];
    state.screen = "playing";
    state.round = clamped;
    state.roundName = cfg.name;
    state.distance = 0;
    state.targetDistance = cfg.distanceMeters;
    state.raceTime = 0;
    state.parTime = cfg.parSeconds;
    state.pathway = "aerobic";
    state.glucoseFlow = 0.72;
    state.oxygenFlow = 0.82;
    state.oxygenSupply = 95;
    state.pyruvateBuffer = 45;
    state.stamina = 92;
    state.lacticAcid = 0;
    state.stumbleTimer = 0;
    state.acidBoostTimer = 0;
    state.fatigueTimer = 0;
    state.overloadCount = 0;
    state.surgeActive = false;
    state.crowdExcitement = 0.25;
    state.currentZone = cfg.zones[0].type;
    state.currentZoneLabel = cfg.zones[0].label;
    state.statusBanner = `ROUND ${clamped}: ${cfg.zones[0].label}`;
    state.statusBannerTimer = 2.4;
    state.lastResultWon = false;
  }
  function triggerLacticOverload(state) {
    const enzymeLvl = state.upgrades.enzyme;
    const recoveryFactor = Math.max(0.4, 1 - enzymeLvl * 0.16);
    state.overloadCount += 1;
    state.lacticAcid = 82;
    state.stumbleTimer = 1.45 * recoveryFactor;
    state.acidBoostTimer = 2.8;
    state.fatigueTimer = 4.6 * recoveryFactor;
    state.surgeActive = true;
    state.crowdExcitement = 1;
    state.statusBanner = "LACTIC OVERLOAD! STUMBLE + ACID-BOOST SURGE + FATIGUE!";
    state.statusBannerTimer = 3.2;
  }
  function stepSimulation(state, rawDt) {
    const events = {
      overloadTriggered: false,
      surgeStarted: false,
      atpBurst: false,
      roundFinished: false,
      roundFailed: false,
      zoneChanged: null
    };
    if (state.screen !== "playing") return events;
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    if (dt <= 0) return events;
    const cfg = ROUND_CONFIGS[Math.max(0, Math.min(ROUND_CONFIGS.length - 1, state.round - 1))];
    const progress = Math.min(1, state.distance / Math.max(1, state.targetDistance));
    let zone = cfg.zones[cfg.zones.length - 1];
    for (const z of cfg.zones) {
      if (progress >= z.startPct && progress < z.endPct) {
        zone = z;
        break;
      }
    }
    if (zone.label !== state.currentZoneLabel) {
      state.currentZone = zone.type;
      state.currentZoneLabel = zone.label;
      events.zoneChanged = zone.label;
      state.statusBanner = `${zone.label}`;
      state.statusBannerTimer = 2.2;
    }
    const mitoMult = 1 + state.upgrades.mitochondria * 0.25;
    const vascularMult = 1 + state.upgrades.vascular * 0.25;
    const enzymeClearMult = 1 + state.upgrades.enzyme * 0.35;
    if (state.statusBannerTimer > 0) {
      state.statusBannerTimer = Math.max(0, state.statusBannerTimer - dt);
    }
    if (state.stumbleTimer > 0) {
      state.stumbleTimer = Math.max(0, state.stumbleTimer - dt);
    }
    if (state.acidBoostTimer > 0) {
      state.acidBoostTimer = Math.max(0, state.acidBoostTimer - dt);
    }
    if (state.fatigueTimer > 0) {
      state.fatigueTimer = Math.max(0, state.fatigueTimer - dt);
    }
    const targetO2 = Math.min(
      100,
      state.oxygenFlow * 100 * zone.o2SupplyMult * (0.88 + vascularMult * 0.18)
    );
    const o2Rate = state.pathway === "aerobic" ? 2.6 * vascularMult : 4.2 * vascularMult;
    state.oxygenSupply += (targetO2 - state.oxygenSupply) * Math.min(1, dt * o2Rate);
    const glycolysisRate = state.glucoseFlow * 30 * (state.pathway === "anaerobic" ? 1.55 : 1);
    state.pyruvateBuffer = Math.max(
      0,
      Math.min(100, state.pyruvateBuffer + (glycolysisRate - 22) * dt)
    );
    const fatiguePenalty = state.fatigueTimer > 0 ? 0.68 + state.upgrades.enzyme * 0.05 : 1;
    let atpRate = 0;
    if (state.pathway === "aerobic") {
      const o2Factor = Math.min(1, state.oxygenSupply / 62);
      const substrateFactor = Math.min(1, state.glucoseFlow * 1.25);
      atpRate = (6 + 52 * o2Factor * substrateFactor) * mitoMult * fatiguePenalty;
      const clearRate = (11 + 12 * o2Factor) * enzymeClearMult;
      state.lacticAcid = Math.max(0, state.lacticAcid - clearRate * dt);
    } else {
      const burstFactor = 0.55 + state.glucoseFlow * 0.85;
      atpRate = (38 + 34 * burstFactor) * (0.85 + mitoMult * 0.15) * (state.fatigueTimer > 0 ? 0.84 : 1);
      const buildupRate = (15 + state.glucoseFlow * 16) / (1 + state.upgrades.enzyme * 0.1);
      state.lacticAcid = Math.min(100, state.lacticAcid + buildupRate * dt);
    }
    if (state.lacticAcid >= 100 && state.stumbleTimer <= 0) {
      triggerLacticOverload(state);
      events.overloadTriggered = true;
    }
    state.atpOutputRate = atpRate;
    state.atpDemandRate = cfg.baseDemand * zone.demandMult;
    const energyDelta = (state.atpOutputRate - state.atpDemandRate) * 0.55;
    state.stamina = Math.max(8, Math.min(100, state.stamina + energyDelta * dt));
    const basePace = state.targetDistance / state.parTime;
    const energyRatio = Math.min(1.42, Math.max(0.38, state.atpOutputRate / Math.max(12, state.atpDemandRate)));
    const staminaFactor = 0.58 + state.stamina / 100 * 0.56;
    let speedMult = energyRatio * staminaFactor;
    if (state.stumbleTimer > 0) {
      speedMult *= 0.28;
    } else if (state.acidBoostTimer > 0) {
      speedMult *= 1.48;
    } else if (state.fatigueTimer > 0) {
      speedMult *= 0.72 + state.upgrades.enzyme * 0.04;
    }
    if (state.pathway === "anaerobic" && (zone.type === "sprint" || zone.type === "kick") && state.stumbleTimer <= 0) {
      speedMult *= 1.14;
    }
    state.runnerSpeed = Math.max(10, basePace * speedMult);
    state.distance = Math.min(state.targetDistance, state.distance + state.runnerSpeed * dt);
    state.raceTime += dt;
    const atpGain = state.atpOutputRate * dt * 0.32;
    state.totalAtpGenerated += atpGain;
    state.score += Math.round(state.runnerSpeed * dt * (state.surgeActive ? 1.8 : 1));
    const wasSurging = state.surgeActive;
    const isHighOutputSurge = state.stumbleTimer <= 0 && (state.acidBoostTimer > 0 || energyRatio > 1.12 && state.stamina > 55 || state.pathway === "anaerobic" && (zone.type === "sprint" || zone.type === "kick"));
    state.surgeActive = isHighOutputSurge;
    if (state.surgeActive && !wasSurging) {
      events.surgeStarted = true;
    }
    if (energyRatio > 1.18 && Math.random() < dt * 1.4) {
      events.atpBurst = true;
    }
    const targetCrowd = state.surgeActive ? 1 : zone.type === "kick" ? 0.75 : 0.22;
    state.crowdExcitement += (targetCrowd - state.crowdExcitement) * Math.min(1, dt * 3.5);
    if (state.distance >= state.targetDistance) {
      const timeBonus = Math.max(0, Math.round((state.parTime - state.raceTime) * 18));
      const earnedCredits = Math.round(95 + state.round * 45 + timeBonus * 0.65);
      state.atpCredits += earnedCredits;
      state.score += 350 * state.round + timeBonus * 5;
      state.highScore = Math.max(state.highScore, state.score);
      state.lastResultWon = true;
      if (state.round >= ROUND_CONFIGS.length) {
        if (state.best5kTime === null || state.raceTime < state.best5kTime) {
          state.best5kTime = Math.round(state.raceTime * 10) / 10;
        }
        state.screen = "victory";
      } else {
        state.screen = "upgrade";
      }
      events.roundFinished = true;
    } else if (state.raceTime >= state.parTime + 18) {
      const consolation = Math.round(60 + progress * 70);
      state.atpCredits += consolation;
      state.highScore = Math.max(state.highScore, state.score);
      state.lastResultWon = false;
      state.screen = "gameover";
      events.roundFailed = true;
    }
    return events;
  }
  function purchaseUpgrade(state, key) {
    const current = state.upgrades[key];
    const cost = getUpgradeCost(current);
    if (cost === null || state.atpCredits < cost) return false;
    state.atpCredits -= cost;
    state.upgrades[key] = current + 1;
    return true;
  }
  function setPathwayMode(state, mode) {
    if (state.pathway === mode) return false;
    state.pathway = mode;
    return true;
  }

  // src/scenes/EngineScene.ts
  var EngineScene = class extends import_phaser2.default.Scene {
    simState;
    layout;
    paused = false;
    beatPhase = 0;
    particles = [];
    particleSpawnAccum = 0;
    hasSprinterAnim = false;
    sprinterOrigin = { x: 0.5, y: 0.9922 };
    sprinterContentHeight = 256;
    unsubscribeAutoSave = null;
    lastGamepadToggle = false;
    // Visual layers
    trackTile;
    trackCrowdOverlay;
    engineBg;
    pipelineGfx;
    particleGfx;
    trackHudGfx;
    telemetryGfx;
    // Sprites
    sprinter;
    sprinterAfterimage;
    glucoseValve;
    oxygenValve;
    krebsRotor;
    atpTurbine;
    fermentChamber;
    // Interactive Engine Controls
    pathwaySwitchBg;
    pathwaySwitchZone;
    pathwayTitleText;
    pathwaySubText;
    glucoseMinusBtn;
    glucosePlusBtn;
    glucoseSliderZone;
    glucoseLabel;
    glucoseValText;
    oxygenMinusBtn;
    oxygenPlusBtn;
    oxygenSliderZone;
    oxygenLabel;
    oxygenValText;
    // Node labels
    krebsLabel;
    turbineLabel;
    fermentLabel;
    glycolysisLabel;
    // Top HUD texts & buttons
    hudRoundText;
    hudDistText;
    hudTimeText;
    hudScoreText;
    hudAtpBankText;
    hudZoneBadge;
    bannerText;
    bannerBg;
    muteBtn;
    muteBtnLabel;
    // Right-side Telemetry texts
    staminaLabel;
    staminaValText;
    o2Label;
    o2ValText;
    lacticLabel;
    lacticValText;
    atpRateText;
    coachTipText;
    overloadBadgeText;
    // Modal Overlays (Title / Upgrade / Victory / GameOver)
    overlayContainer;
    activeOverlayScreen = "";
    constructor() {
      super({ key: "EngineScene" });
    }
    init() {
      this.paused = false;
      this.beatPhase = 0;
      this.particles = [];
      this.particleSpawnAccum = 0;
      this.activeOverlayScreen = "";
      this.lastGamepadToggle = false;
    }
    create() {
      const bootData = this.registry.get("bootData");
      const save = bootData?.save ?? {
        schemaVersion: 1,
        highScore: 0,
        best5kTime: null,
        upgrades: { mitochondria: 0, vascular: 0, enzyme: 0 },
        atpCredits: 0,
        round: 1
      };
      this.hasSprinterAnim = Boolean(bootData?.hasSprinterAnim && this.anims.exists("sprinter_run"));
      if (bootData?.sprinterAnimMeta) {
        this.sprinterOrigin = {
          x: bootData.sprinterAnimMeta.originX,
          y: bootData.sprinterAnimMeta.originY
        };
        this.sprinterContentHeight = bootData.sprinterAnimMeta.contentHeight;
      }
      this.simState = createInitialState(save.upgrades, save.highScore, save.best5kTime);
      this.simState.atpCredits = save.atpCredits;
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.buildWorldLayers();
      this.buildEngineNodes();
      this.buildTopHud();
      this.buildTelemetryHud();
      this.buildOverlayContainer();
      this.applyLayout();
      this.bindInputs();
      this.registerWindowHandle();
      this.unsubscribeAutoSave = registerAutoSave(() => this.getSaveSnapshot());
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", this.handleShutdown, this);
      this.events.once("destroy", this.handleShutdown, this);
      this.syncOverlay();
    }
    getSaveSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.simState.highScore, this.simState.score),
        best5kTime: this.simState.best5kTime,
        upgrades: { ...this.simState.upgrades },
        atpCredits: Math.floor(this.simState.atpCredits),
        round: this.simState.round
      };
    }
    saveProgress() {
      persistSaveData(this.getSaveSnapshot());
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 780;
      const topH = Math.round(Math.max(compact ? 104 : 156, Math.min(h * 0.27, 210)));
      const engineY = topH;
      const engineH = Math.max(220, h - topH);
      const telemetryW = Math.round(Math.max(compact ? 175 : 225, Math.min(w * 0.24, 275)));
      const telemetryX = w - telemetryW - (compact ? 10 : 18);
      const playW = telemetryX - (compact ? 10 : 16);
      const colLeft = Math.round(playW * 0.14);
      const colSwitch = Math.round(playW * 0.41);
      const colMidRight = Math.round(playW * 0.67);
      const colFarRight = Math.round(playW * 0.89);
      const rowTop = engineY + Math.round(engineH * 0.26);
      const rowMid = engineY + Math.round(engineH * 0.5);
      const rowBot = engineY + Math.round(engineH * 0.72);
      const nodeScale = Math.max(0.48, Math.min(1, Math.min(playW / 860, engineH / 490)));
      return {
        w,
        h,
        compact,
        topH,
        engineY,
        engineH,
        glucosePos: { x: colLeft, y: rowTop },
        oxygenPos: { x: colLeft, y: rowBot },
        glycolysisPos: { x: colSwitch, y: rowMid },
        krebsPos: { x: colMidRight, y: rowTop },
        turbinePos: { x: colFarRight, y: rowTop },
        fermentPos: { x: colMidRight + Math.round((colFarRight - colMidRight) * 0.45), y: rowBot },
        telemetryX,
        telemetryW,
        nodeScale
      };
    }
    buildWorldLayers() {
      this.trackTile = this.add.tileSprite(0, 0, this.layout.w, this.layout.topH, "track_stadium_bg").setOrigin(0, 0);
      this.trackCrowdOverlay = this.add.graphics().setDepth(2);
      const runnerTex = this.hasSprinterAnim ? "sprinter_run__f000" : "sprinter_runner";
      this.sprinterAfterimage = this.add.sprite(0, 0, runnerTex).setOrigin(this.sprinterOrigin.x, this.sprinterOrigin.y).setDepth(4).setAlpha(0).setTint(16724940);
      this.sprinter = this.add.sprite(0, 0, runnerTex).setOrigin(this.sprinterOrigin.x, this.sprinterOrigin.y).setDepth(5);
      if (this.hasSprinterAnim) {
        this.sprinter.play("sprinter_run");
        this.sprinterAfterimage.play("sprinter_run");
      }
      this.trackHudGfx = this.add.graphics().setDepth(6);
      this.engineBg = this.add.image(0, 0, "cell_engine_bg").setOrigin(0, 0).setDepth(1);
      this.pipelineGfx = this.add.graphics().setDepth(3);
      this.particleGfx = this.add.graphics().setDepth(7);
      this.telemetryGfx = this.add.graphics().setDepth(8);
    }
    buildEngineNodes() {
      this.glucoseValve = this.add.image(0, 0, "valve_control").setDepth(6).setTint(16765546);
      this.oxygenValve = this.add.image(0, 0, "valve_control").setDepth(6).setTint(6746367);
      this.krebsRotor = this.add.image(0, 0, "krebs_rotor").setDepth(6);
      this.atpTurbine = this.add.image(0, 0, "atp_turbine").setDepth(6);
      this.fermentChamber = this.add.image(0, 0, "fermentation_chamber").setDepth(6);
      this.glucoseLabel = this.add.text(0, 0, "GLUCOSE (C6H12O6)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe28a",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.glucoseValText = this.add.text(0, 0, "72%", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.glucoseMinusBtn = this.createSmallStepBtn("-", 16103485, () => this.adjustGlucose(-0.15));
      this.glucosePlusBtn = this.createSmallStepBtn("+", 16103485, () => this.adjustGlucose(0.15));
      this.glucoseSliderZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true }).setDepth(11);
      this.glucoseSliderZone.on("pointerdown", (ptr) => this.setGlucoseFromPointer(ptr));
      this.glucoseSliderZone.on("pointermove", (ptr) => {
        if (ptr.isDown) this.setGlucoseFromPointer(ptr);
      });
      this.oxygenLabel = this.add.text(0, 0, "OXYGEN (O2) VALVE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8cf4ff",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.oxygenValText = this.add.text(0, 0, "82%", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.oxygenMinusBtn = this.createSmallStepBtn("-", 5105407, () => this.adjustOxygen(-0.15));
      this.oxygenPlusBtn = this.createSmallStepBtn("+", 5105407, () => this.adjustOxygen(0.15));
      this.oxygenSliderZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true }).setDepth(11);
      this.oxygenSliderZone.on("pointerdown", (ptr) => this.setOxygenFromPointer(ptr));
      this.oxygenSliderZone.on("pointermove", (ptr) => {
        if (ptr.isDown) this.setOxygenFromPointer(ptr);
      });
      this.pathwaySwitchBg = this.add.graphics().setDepth(9);
      this.glycolysisLabel = this.add.text(0, 0, "GLYCOLYSIS DIVERTER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd978",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.pathwayTitleText = this.add.text(0, 0, "AEROBIC", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fff4c2",
        stroke: "#1b040c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      this.pathwaySubText = this.add.text(0, 0, "~36 ATP \xB7 TAP TO SWITCH", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#9bf7ff",
        stroke: "#1b040c",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(10);
      this.pathwaySwitchZone = this.add.zone(0, 0, 150, 86).setInteractive({ useHandCursor: true }).setDepth(12);
      this.pathwaySwitchZone.on("pointerdown", () => {
        if (this.simState.screen !== "playing") return;
        this.togglePathway();
      });
      const labelStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffe6a3",
        stroke: "#1b040c",
        strokeThickness: 4,
        align: "center"
      };
      this.krebsLabel = this.add.text(0, 0, "KREBS CYCLE", labelStyle).setOrigin(0.5).setDepth(10);
      this.turbineLabel = this.add.text(0, 0, "ETC TURBINE\n(~36 ATP)", labelStyle).setOrigin(0.5).setDepth(10);
      this.fermentLabel = this.add.text(0, 0, "FERMENTATION\n(2 ATP \xB7 +LACTIC)", {
        ...labelStyle,
        color: "#ff96e4"
      }).setOrigin(0.5).setDepth(10);
    }
    createSmallStepBtn(symbol, accentColor, onClick) {
      const bg = this.add.rectangle(0, 0, 44, 44, 2754580, 0.92).setStrokeStyle(2, accentColor);
      const txt = this.add.text(0, 0, symbol, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      const container = this.add.container(0, 0, [bg, txt]).setDepth(12);
      bg.setInteractive({ useHandCursor: true });
      bg.on("pointerdown", () => {
        if (this.simState.screen !== "playing") return;
        onClick();
        bg.setScale(0.9);
        this.time.delayedCall(90, () => bg.setScale(1));
      });
      return container;
    }
    buildTopHud() {
      const hudStyle = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff3d1",
        stroke: "#1a040c",
        strokeThickness: 4
      };
      this.hudRoundText = this.add.text(0, 0, "STAGE 1", hudStyle).setDepth(12);
      this.hudDistText = this.add.text(0, 0, "0 / 1500m", hudStyle).setDepth(12);
      this.hudTimeText = this.add.text(0, 0, "0.0s / 38s", hudStyle).setDepth(12);
      this.hudScoreText = this.add.text(0, 0, "SCORE: 0", hudStyle).setDepth(12);
      this.hudAtpBankText = this.add.text(0, 0, "ATP BANK: 0", { ...hudStyle, color: "#ffd859" }).setDepth(12);
      this.hudZoneBadge = this.add.text(0, 0, "AEROBIC CRUISE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7ef9ff",
        stroke: "#16030a",
        strokeThickness: 4
      }).setOrigin(0.5, 0).setDepth(12);
      this.bannerBg = this.add.rectangle(0, 0, 420, 32, 2491666, 0.88).setStrokeStyle(2, 16106818).setDepth(15).setVisible(false);
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffe388"
      }).setOrigin(0.5).setDepth(16).setVisible(false);
      const mBg = this.add.rectangle(0, 0, 46, 36, 2492178, 0.9).setStrokeStyle(2, 16106818).setInteractive({ useHandCursor: true });
      this.muteBtnLabel = this.add.text(0, 0, "SFX", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe594"
      }).setOrigin(0.5);
      this.muteBtn = this.add.container(0, 0, [mBg, this.muteBtnLabel]).setDepth(18);
      mBg.on("pointerdown", () => {
        soundManager.unlockAndStartBgm();
        const muted = soundManager.toggleMute();
        this.muteBtnLabel.setText(muted ? "MUTE" : "SFX");
        this.muteBtnLabel.setColor(muted ? "#ff6b8a" : "#ffe594");
      });
    }
    buildTelemetryHud() {
      const lbl = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffdf8c",
        stroke: "#16030a",
        strokeThickness: 3
      };
      const val = {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#16030a",
        strokeThickness: 3
      };
      this.staminaLabel = this.add.text(0, 0, "RUNNER STAMINA", lbl).setDepth(12);
      this.staminaValText = this.add.text(0, 0, "90%", val).setOrigin(1, 0).setDepth(12);
      this.o2Label = this.add.text(0, 0, "OXYGEN (O2) SUPPLY", { ...lbl, color: "#7ef6ff" }).setDepth(12);
      this.o2ValText = this.add.text(0, 0, "95%", val).setOrigin(1, 0).setDepth(12);
      this.lacticLabel = this.add.text(0, 0, "LACTIC ACID", { ...lbl, color: "#ff7be2" }).setDepth(12);
      this.lacticValText = this.add.text(0, 0, "0%", val).setOrigin(1, 0).setDepth(12);
      this.atpRateText = this.add.text(0, 0, "ATP OUTPUT: 36/s\nDEMAND: 28/s", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe89c",
        lineSpacing: 4
      }).setDepth(12);
      this.overloadBadgeText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ff52b8",
        stroke: "#16030a",
        strokeThickness: 3,
        wordWrap: { width: 200 }
      }).setDepth(12);
      this.coachTipText = this.add.text(0, 0, "Aerobic: ~36 ATP steady.\nSwitch to Anaerobic in sprints!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#f2d9d0",
        wordWrap: { width: 210 },
        lineSpacing: 3
      }).setDepth(12);
    }
    buildOverlayContainer() {
      this.overlayContainer = this.add.container(0, 0).setDepth(50);
    }
    applyLayout() {
      const L = this.layout;
      this.trackTile.setPosition(0, 0).setSize(L.w, L.topH);
      const trackTex = this.textures.get("track_stadium_bg").getSourceImage();
      const trackScaleY = L.topH / (trackTex.height || 1024);
      this.trackTile.setTileScale(trackScaleY, trackScaleY);
      const targetBodyH = Math.max(46, L.topH * 0.44);
      const runnerScale = targetBodyH / Math.max(120, this.sprinterContentHeight);
      const runnerX = Math.round(L.w * 0.22);
      const runnerY = Math.round(L.topH * 0.91);
      this.sprinter.setPosition(runnerX, runnerY).setScale(runnerScale);
      this.sprinterAfterimage.setPosition(runnerX - 18, runnerY).setScale(runnerScale);
      this.engineBg.setPosition(0, L.engineY).setDisplaySize(L.w, L.engineH);
      const valveScale = 0.34 * L.nodeScale;
      this.glucoseValve.setPosition(L.glucosePos.x, L.glucosePos.y).setScale(valveScale);
      this.oxygenValve.setPosition(L.oxygenPos.x, L.oxygenPos.y).setScale(valveScale);
      const reactorScale = 0.29 * L.nodeScale;
      const turbineScale = 0.34 * L.nodeScale;
      this.krebsRotor.setPosition(L.krebsPos.x, L.krebsPos.y).setScale(reactorScale);
      this.atpTurbine.setPosition(L.turbinePos.x, L.turbinePos.y).setScale(turbineScale);
      this.fermentChamber.setPosition(L.fermentPos.x, L.fermentPos.y).setScale(reactorScale * 1.05);
      const labelFs = L.compact ? "11px" : "13px";
      const valveOffset = Math.round(46 * L.nodeScale + 10);
      this.glucoseLabel.setFontSize(labelFs).setPosition(L.glucosePos.x, L.glucosePos.y - valveOffset);
      this.glucoseValText.setPosition(L.glucosePos.x, L.glucosePos.y + valveOffset * 0.82);
      const btnOffX = Math.round(52 * L.nodeScale + 18);
      this.glucoseMinusBtn.setPosition(L.glucosePos.x - btnOffX, L.glucosePos.y);
      this.glucosePlusBtn.setPosition(L.glucosePos.x + btnOffX, L.glucosePos.y);
      this.glucoseSliderZone.setPosition(L.glucosePos.x, L.glucosePos.y + valveOffset * 0.82).setSize(128, 44);
      this.oxygenLabel.setFontSize(labelFs).setPosition(L.oxygenPos.x, L.oxygenPos.y - valveOffset);
      this.oxygenValText.setPosition(L.oxygenPos.x, L.oxygenPos.y + valveOffset * 0.82);
      this.oxygenMinusBtn.setPosition(L.oxygenPos.x - btnOffX, L.oxygenPos.y);
      this.oxygenPlusBtn.setPosition(L.oxygenPos.x + btnOffX, L.oxygenPos.y);
      this.oxygenSliderZone.setPosition(L.oxygenPos.x, L.oxygenPos.y + valveOffset * 0.82).setSize(128, 44);
      const swW = Math.round(L.compact ? 136 : 164);
      const swH = Math.round(L.compact ? 74 : 88);
      this.glycolysisLabel.setPosition(L.glycolysisPos.x, L.glycolysisPos.y - swH / 2 - 12);
      this.pathwayTitleText.setFontSize(L.compact ? "15px" : "18px").setPosition(L.glycolysisPos.x, L.glycolysisPos.y - 10);
      this.pathwaySubText.setFontSize(L.compact ? "10px" : "11px").setPosition(L.glycolysisPos.x, L.glycolysisPos.y + 16);
      this.pathwaySwitchZone.setPosition(L.glycolysisPos.x, L.glycolysisPos.y).setSize(swW, swH);
      const rOff = Math.round(68 * L.nodeScale + 10);
      this.krebsLabel.setFontSize(labelFs).setPosition(L.krebsPos.x, L.krebsPos.y + rOff);
      this.turbineLabel.setFontSize(labelFs).setPosition(L.turbinePos.x, L.turbinePos.y + rOff + 6);
      this.fermentLabel.setFontSize(labelFs).setPosition(L.fermentPos.x, L.fermentPos.y + rOff + 4);
      const leftSafe = L.compact ? 58 : 18;
      const hudY = 10;
      const hudFs = L.compact ? "13px" : "15px";
      this.hudRoundText.setFontSize(hudFs).setPosition(leftSafe, hudY);
      this.hudDistText.setFontSize(hudFs).setPosition(leftSafe, hudY + (L.compact ? 18 : 22));
      this.hudZoneBadge.setFontSize(L.compact ? "12px" : "14px").setPosition(L.w * 0.5, hudY);
      const rightHudX = L.w - 74;
      this.hudTimeText.setFontSize(hudFs).setOrigin(1, 0).setPosition(rightHudX, hudY);
      this.hudScoreText.setFontSize(hudFs).setOrigin(1, 0).setPosition(rightHudX, hudY + (L.compact ? 18 : 22));
      this.hudAtpBankText.setFontSize(hudFs).setOrigin(0.5, 0).setPosition(L.w * 0.5, hudY + (L.compact ? 17 : 21));
      this.muteBtn.setPosition(L.w - 34, hudY + 20);
      const bannerCenterX = Math.round(L.telemetryX * 0.5);
      const bannerW = Math.max(240, Math.min(L.telemetryX - 20, 500));
      this.bannerBg.setPosition(bannerCenterX, L.topH + 20).setSize(bannerW, 28);
      this.bannerText.setFontSize(L.compact ? "11px" : "13px").setPosition(bannerCenterX, L.topH + 20);
      const tx = L.telemetryX + 12;
      const txRight = L.telemetryX + L.telemetryW - 12;
      const ty = L.engineY + (L.compact ? 16 : 24);
      const step = L.compact ? 44 : 60;
      this.staminaLabel.setFontSize(labelFs).setPosition(tx, ty);
      this.staminaValText.setFontSize(labelFs).setPosition(txRight, ty);
      this.o2Label.setFontSize(labelFs).setPosition(tx, ty + step);
      this.o2ValText.setFontSize(labelFs).setPosition(txRight, ty + step);
      this.lacticLabel.setFontSize(labelFs).setPosition(tx, ty + step * 2);
      this.lacticValText.setFontSize(labelFs).setPosition(txRight, ty + step * 2);
      const infoY = ty + step * 3 + 4;
      this.atpRateText.setFontSize(L.compact ? "12px" : "13px").setPosition(tx, infoY);
      this.overloadBadgeText.setFontSize(L.compact ? "11px" : "12px").setWordWrapWidth(L.telemetryW - 24).setPosition(tx, infoY + (L.compact ? 54 : 68));
      this.coachTipText.setFontSize(L.compact ? "11px" : "12px").setWordWrapWidth(L.telemetryW - 24).setPosition(tx, L.engineY + L.engineH - (L.compact ? 40 : 56));
      if (this.activeOverlayScreen) {
        const current = this.activeOverlayScreen;
        this.activeOverlayScreen = "";
        this.syncOverlay(current);
      }
    }
    bindInputs() {
      this.input.on("pointerdown", () => {
        soundManager.unlockAndStartBgm();
      });
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-SPACE", () => {
        soundManager.unlockAndStartBgm();
        if (this.simState.screen === "title") {
          this.startNewRace(1);
        } else if (this.simState.screen === "playing") {
          this.togglePathway();
        } else if (this.simState.screen === "upgrade") {
          this.startNewRace(this.simState.round + 1);
        } else if (this.simState.screen === "victory" || this.simState.screen === "gameover") {
          this.startNewRace(this.simState.screen === "gameover" ? this.simState.round : 1);
        }
      });
      kb.on("keydown-ENTER", () => {
        soundManager.unlockAndStartBgm();
        if (this.simState.screen === "title") {
          this.startNewRace(1);
        } else if (this.simState.screen === "upgrade") {
          this.startNewRace(this.simState.round + 1);
        } else if (this.simState.screen === "victory" || this.simState.screen === "gameover") {
          this.startNewRace(this.simState.screen === "gameover" ? this.simState.round : 1);
        }
      });
      kb.on("keydown-ONE", () => {
        if (this.simState.screen === "playing") this.switchPathway("aerobic");
      });
      kb.on("keydown-TWO", () => {
        if (this.simState.screen === "playing") this.switchPathway("anaerobic");
      });
      kb.on("keydown-W", () => {
        if (this.simState.screen === "playing") this.adjustGlucose(0.15);
      });
      kb.on("keydown-S", () => {
        if (this.simState.screen === "playing") this.adjustGlucose(-0.15);
      });
      kb.on("keydown-E", () => {
        if (this.simState.screen === "playing") this.adjustOxygen(0.15);
      });
      kb.on("keydown-D", () => {
        if (this.simState.screen === "playing") this.adjustOxygen(-0.15);
      });
      kb.on("keydown-UP", () => {
        if (this.simState.screen === "playing") this.adjustOxygen(0.15);
      });
      kb.on("keydown-DOWN", () => {
        if (this.simState.screen === "playing") this.adjustOxygen(-0.15);
      });
    }
    pollHardwareGamepad(dt) {
      if (this.simState.screen !== "playing") return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const btnPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
      if (btnPressed && !this.lastGamepadToggle) {
        this.togglePathway();
      }
      this.lastGamepadToggle = btnPressed;
      const ly = pad.axes[1] ?? 0;
      const ry = pad.axes[3] ?? 0;
      if (Math.abs(ly) > 0.25) {
        this.simState.glucoseFlow = import_phaser2.default.Math.Clamp(this.simState.glucoseFlow - ly * dt * 0.7, 0.1, 1);
      }
      if (Math.abs(ry) > 0.25) {
        this.simState.oxygenFlow = import_phaser2.default.Math.Clamp(this.simState.oxygenFlow - ry * dt * 0.7, 0.1, 1);
      }
    }
    adjustGlucose(delta) {
      this.simState.glucoseFlow = import_phaser2.default.Math.Clamp(
        Math.round((this.simState.glucoseFlow + delta) * 20) / 20,
        0.1,
        1
      );
      soundManager.playSfx("valve_click", 0.95 + this.simState.glucoseFlow * 0.2);
      vibrateShort(10);
    }
    adjustOxygen(delta) {
      this.simState.oxygenFlow = import_phaser2.default.Math.Clamp(
        Math.round((this.simState.oxygenFlow + delta) * 20) / 20,
        0.1,
        1
      );
      soundManager.playSfx("valve_click", 1.05 + this.simState.oxygenFlow * 0.2);
      vibrateShort(10);
    }
    setGlucoseFromPointer(ptr) {
      if (this.simState.screen !== "playing") return;
      const left = this.layout.glucosePos.x - 56;
      const pct = import_phaser2.default.Math.Clamp((ptr.x - left) / 112, 0.1, 1);
      this.simState.glucoseFlow = pct;
    }
    setOxygenFromPointer(ptr) {
      if (this.simState.screen !== "playing") return;
      const left = this.layout.oxygenPos.x - 56;
      const pct = import_phaser2.default.Math.Clamp((ptr.x - left) / 112, 0.1, 1);
      this.simState.oxygenFlow = pct;
    }
    togglePathway() {
      const next = this.simState.pathway === "aerobic" ? "anaerobic" : "aerobic";
      this.switchPathway(next);
    }
    switchPathway(mode) {
      if (setPathwayMode(this.simState, mode)) {
        soundManager.playSfx("valve_click", mode === "anaerobic" ? 1.25 : 0.9);
        vibrateShort(15);
        this.simState.statusBanner = mode === "aerobic" ? "AEROBIC MODE: KREBS + ETC (~36 ATP \xB7 CLEARS LACTIC ACID)" : "ANAEROBIC FERMENTATION: 2 ATP RAPID BURST (+LACTIC ACID!)";
        this.simState.statusBannerTimer = 2;
      }
    }
    startNewRace(roundNum) {
      soundManager.unlockAndStartBgm();
      soundManager.playSfx("valve_click", 1.1);
      startRoundState(this.simState, roundNum);
      this.saveProgress();
      this.syncOverlay();
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return {
            screen: scene.simState.screen,
            score: scene.simState.score,
            lives: Math.max(0, 3 - scene.simState.overloadCount),
            round: scene.simState.round,
            distance: Math.round(scene.simState.distance),
            targetDistance: scene.simState.targetDistance,
            pathway: scene.simState.pathway,
            glucoseFlow: Number(scene.simState.glucoseFlow.toFixed(2)),
            oxygenFlow: Number(scene.simState.oxygenFlow.toFixed(2)),
            stamina: Math.round(scene.simState.stamina),
            lacticAcid: Math.round(scene.simState.lacticAcid),
            atpCredits: Math.floor(scene.simState.atpCredits),
            overloadCount: scene.simState.overloadCount,
            upgrades: { ...scene.simState.upgrades },
            player: {
              x: Math.round(scene.sprinter?.x ?? 0),
              y: Math.round(scene.sprinter?.y ?? 0),
              speed: Number(scene.simState.runnerSpeed.toFixed(1))
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.advanceFrame(stepDt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        setPathway(mode) {
          scene.switchPathway(mode);
        },
        setFlows(glucose, oxygen) {
          scene.simState.glucoseFlow = import_phaser2.default.Math.Clamp(glucose, 0.1, 1);
          scene.simState.oxygenFlow = import_phaser2.default.Math.Clamp(oxygen, 0.1, 1);
        },
        triggerOverloadForTest() {
          triggerLacticOverload(scene.simState);
          scene.onOverloadEffects();
        }
      };
    }
    onOverloadEffects() {
      soundManager.playSfx("stumble_alarm");
      soundManager.playSfx("stadium_roar", 1.08);
      vibrateShort(35);
      this.cameras.main.shake(260, 8e-3);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.08);
      this.pollHardwareGamepad(dt);
      this.advanceFrame(dt);
    }
    advanceFrame(dt) {
      const s = this.simState;
      const bpm = s.surgeActive ? 148 : 128;
      this.beatPhase += dt * (bpm / 60) * Math.PI * 2;
      if (s.screen === "playing") {
        const ev = stepSimulation(s, dt);
        if (ev.overloadTriggered) {
          this.onOverloadEffects();
        }
        if (ev.surgeStarted) {
          soundManager.playSfx("stadium_roar");
        }
        if (ev.atpBurst) {
          soundManager.playSfx("atp_chime", 0.95 + Math.random() * 0.2);
        }
        if (ev.roundFinished) {
          soundManager.playSfx("round_clear");
          this.saveProgress();
          this.syncOverlay();
        } else if (ev.roundFailed) {
          soundManager.playSfx("stumble_alarm", 0.85);
          this.saveProgress();
          this.syncOverlay();
        }
        soundManager.setBgmIntensity(s.surgeActive);
      } else {
        s.runnerSpeed = 28;
        s.atpOutputRate = 24;
        s.crowdExcitement = 0.25 + 0.1 * Math.sin(this.beatPhase * 0.5);
      }
      this.updateTrackAndSprinter(dt);
      this.updateEngineMachinery(dt);
      this.updateParticles(dt);
      this.renderPipelinesAndParticles();
      this.renderHudAndTelemetry();
    }
    updateTrackAndSprinter(dt) {
      const s = this.simState;
      const L = this.layout;
      this.trackTile.tilePositionX += s.runnerSpeed * dt * 9.5;
      const baseY = Math.round(L.topH * 0.88);
      const strideBob = Math.abs(Math.sin(this.beatPhase * 1.4)) * (s.stumbleTimer > 0 ? 1.5 : 5);
      const runnerTargetX = Math.round(
        L.w * (s.acidBoostTimer > 0 ? 0.34 : s.stumbleTimer > 0 ? 0.16 : s.surgeActive ? 0.28 : 0.22)
      );
      this.sprinter.x += (runnerTargetX - this.sprinter.x) * Math.min(1, dt * 6);
      this.sprinter.y = baseY - strideBob;
      if (this.hasSprinterAnim && this.sprinter.anims) {
        this.sprinter.anims.timeScale = import_phaser2.default.Math.Clamp(s.runnerSpeed / 40, 0.45, 2.1);
      }
      if (s.stumbleTimer > 0) {
        this.sprinter.setRotation(-0.28 + Math.sin(this.beatPhase * 4) * 0.16);
        this.sprinter.setTint(16732791);
        this.sprinterAfterimage.setAlpha(0);
      } else if (s.acidBoostTimer > 0) {
        this.sprinter.setRotation(0.14);
        this.sprinter.setTint(16738032);
        this.sprinterAfterimage.setPosition(this.sprinter.x - 24, this.sprinter.y).setAlpha(0.55).setTint(16724940);
      } else if (s.surgeActive) {
        this.sprinter.setRotation(0.08);
        this.sprinter.clearTint();
        this.sprinterAfterimage.setPosition(this.sprinter.x - 16, this.sprinter.y).setAlpha(0.35).setTint(16766794);
      } else {
        this.sprinter.setRotation(0.02);
        this.sprinter.clearTint();
        this.sprinterAfterimage.setAlpha(0);
      }
      this.trackCrowdOverlay.clear();
      const pulse = 0.5 + 0.5 * Math.sin(this.beatPhase);
      if (s.crowdExcitement > 0.35) {
        const intensity = (s.crowdExcitement - 0.35) / 0.65;
        const flashColor = s.acidBoostTimer > 0 ? 16729308 : 16766804;
        this.trackCrowdOverlay.fillStyle(flashColor, intensity * (0.12 + 0.1 * pulse));
        this.trackCrowdOverlay.fillRect(0, 0, L.w, L.topH * 0.58);
        const count = Math.floor(8 + intensity * 18);
        for (let i = 0; i < count; i++) {
          const seed = i * 97.3 + Math.floor(this.beatPhase * 2) * 19.1;
          const cx = (Math.sin(seed) * 0.5 + 0.5) * L.w;
          const cy = L.topH * (0.15 + (Math.cos(seed * 1.7) * 0.5 + 0.5) * 0.36);
          this.trackCrowdOverlay.fillStyle(i % 2 === 0 ? 16773288 : 16738016, 0.75 * intensity);
          this.trackCrowdOverlay.fillCircle(cx, cy, 2.2 + pulse * 1.8);
        }
      }
      this.trackCrowdOverlay.lineStyle(3, s.surgeActive ? 16767053 : 14235242, 0.95);
      this.trackCrowdOverlay.lineBetween(0, L.topH - 1, L.w, L.topH - 1);
    }
    updateEngineMachinery(dt) {
      const s = this.simState;
      const isAerobic = s.pathway === "aerobic";
      const pulse = 1 + Math.sin(this.beatPhase) * 0.035;
      const targetGluAngle = (s.glucoseFlow - 0.1) * Math.PI * 1.4;
      const targetO2Angle = (s.oxygenFlow - 0.1) * Math.PI * 1.4;
      this.glucoseValve.rotation += (targetGluAngle - this.glucoseValve.rotation) * Math.min(1, dt * 8);
      this.oxygenValve.rotation += (targetO2Angle - this.oxygenValve.rotation) * Math.min(1, dt * 8);
      const aerobicFactor = isAerobic ? Math.max(0.25, s.atpOutputRate / 35) : 0.12;
      this.krebsRotor.rotation += dt * 1.4 * aerobicFactor;
      this.atpTurbine.rotation -= dt * 3.2 * aerobicFactor;
      const baseReactorScale = 0.29 * this.layout.nodeScale;
      const baseTurbineScale = 0.34 * this.layout.nodeScale;
      this.krebsRotor.setScale(baseReactorScale * (isAerobic ? pulse : 0.94));
      this.atpTurbine.setScale(baseTurbineScale * (isAerobic ? pulse : 0.94));
      this.krebsRotor.setAlpha(isAerobic ? 1 : 0.52);
      this.atpTurbine.setAlpha(isAerobic ? 1 : 0.58);
      const fermentScale = baseReactorScale * 1.05 * (!isAerobic ? 1.03 + Math.sin(this.beatPhase * 2) * 0.05 : 0.94);
      this.fermentChamber.setScale(fermentScale);
      this.fermentChamber.setAlpha(!isAerobic ? 1 : 0.52);
      if (!isAerobic && s.lacticAcid > 70) {
        this.fermentChamber.setTint(16737996);
      } else {
        this.fermentChamber.clearTint();
      }
    }
    updateParticles(dt) {
      const s = this.simState;
      const rate = s.screen === "playing" ? 18 : 8;
      this.particleSpawnAccum += dt * rate;
      while (this.particleSpawnAccum >= 1) {
        this.particleSpawnAccum -= 1;
        if (this.particles.length < 90) {
          if (Math.random() < s.glucoseFlow) {
            this.particles.push({
              route: "glucose",
              t: 0,
              speed: 0.45 + s.glucoseFlow * 0.55,
              size: 4.5,
              color: 16765516,
              offset: (Math.random() - 0.5) * 10
            });
          }
          if (Math.random() < s.oxygenFlow * (s.oxygenSupply / 100)) {
            this.particles.push({
              route: "oxygen",
              t: 0,
              speed: 0.5 + s.oxygenFlow * 0.5,
              size: 4,
              color: 5436159,
              offset: (Math.random() - 0.5) * 10
            });
          }
          if (s.pathway === "aerobic") {
            this.particles.push({
              route: "pyruvate_aerobic",
              t: 0,
              speed: 0.55 + s.atpOutputRate / 80 * 0.4,
              size: 4.2,
              color: 16754747,
              offset: (Math.random() - 0.5) * 8
            });
            if (Math.random() < 0.85) {
              this.particles.push({
                route: "atp",
                t: 0,
                speed: 0.65 + s.atpOutputRate / 70 * 0.5,
                size: 5.5,
                color: 16773242,
                offset: (Math.random() - 0.5) * 14
              });
            }
          } else {
            this.particles.push({
              route: "pyruvate_anaerobic",
              t: 0,
              speed: 0.85,
              size: 4.5,
              color: 16743394,
              offset: (Math.random() - 0.5) * 8
            });
            this.particles.push({
              route: "lactic",
              t: 0,
              speed: 0.65,
              size: 5,
              color: 16723635,
              offset: (Math.random() - 0.5) * 14
            });
          }
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.t += p.speed * dt;
        if (p.t >= 1) {
          this.particles.splice(i, 1);
        }
      }
    }
    sampleRoutePoint(route, t, offset) {
      const L = this.layout;
      const lerp = import_phaser2.default.Math.Linear;
      if (route === "glucose") {
        return {
          x: lerp(L.glucosePos.x, L.glycolysisPos.x, t),
          y: lerp(L.glucosePos.y, L.glycolysisPos.y, t) + offset
        };
      }
      if (route === "oxygen") {
        if (t < 0.65) {
          const lt2 = t / 0.65;
          return {
            x: lerp(L.oxygenPos.x, L.krebsPos.x, lt2),
            y: lerp(L.oxygenPos.y, L.krebsPos.y, lt2) + offset
          };
        }
        const lt = (t - 0.65) / 0.35;
        return {
          x: lerp(L.krebsPos.x, L.turbinePos.x, lt),
          y: lerp(L.krebsPos.y, L.turbinePos.y, lt) + offset
        };
      }
      if (route === "pyruvate_aerobic") {
        if (t < 0.55) {
          const lt2 = t / 0.55;
          return {
            x: lerp(L.glycolysisPos.x, L.krebsPos.x, lt2),
            y: lerp(L.glycolysisPos.y, L.krebsPos.y, lt2) + offset
          };
        }
        const lt = (t - 0.55) / 0.45;
        return {
          x: lerp(L.krebsPos.x, L.turbinePos.x, lt),
          y: lerp(L.krebsPos.y, L.turbinePos.y, lt) + offset
        };
      }
      if (route === "pyruvate_anaerobic") {
        return {
          x: lerp(L.glycolysisPos.x, L.fermentPos.x, t),
          y: lerp(L.glycolysisPos.y, L.fermentPos.y, t) + offset
        };
      }
      if (route === "atp") {
        return {
          x: lerp(L.turbinePos.x, L.telemetryX, t),
          y: lerp(L.turbinePos.y, L.engineY + 50, t) + offset
        };
      }
      return {
        x: lerp(L.fermentPos.x, L.telemetryX, t),
        y: lerp(L.fermentPos.y, L.engineY + L.engineH * 0.55, t) + offset
      };
    }
    renderPipelinesAndParticles() {
      const L = this.layout;
      const s = this.simState;
      const isAerobic = s.pathway === "aerobic";
      const g = this.pipelineGfx;
      g.clear();
      const drawPipe = (x1, y1, x2, y2, color, width, alpha) => {
        g.lineStyle(width + 6, 1704972, 0.85);
        g.lineBetween(x1, y1, x2, y2);
        g.lineStyle(width, color, alpha);
        g.lineBetween(x1, y1, x2, y2);
      };
      const vascularBonus = s.upgrades.vascular * 2.2;
      const gluW = 6 + s.glucoseFlow * 8;
      const o2W = 6 + s.oxygenFlow * 8 + vascularBonus;
      drawPipe(L.glucosePos.x, L.glucosePos.y, L.glycolysisPos.x, L.glycolysisPos.y, 16104765, gluW, 0.78);
      drawPipe(
        L.oxygenPos.x,
        L.oxygenPos.y,
        L.krebsPos.x,
        L.krebsPos.y,
        5105407,
        o2W,
        isAerobic ? 0.75 : 0.26
      );
      drawPipe(
        L.glycolysisPos.x,
        L.glycolysisPos.y,
        L.krebsPos.x,
        L.krebsPos.y,
        16758331,
        isAerobic ? 12 : 6,
        isAerobic ? 0.85 : 0.25
      );
      drawPipe(
        L.krebsPos.x,
        L.krebsPos.y,
        L.turbinePos.x,
        L.turbinePos.y,
        16768857,
        isAerobic ? 14 : 6,
        isAerobic ? 0.9 : 0.25
      );
      drawPipe(
        L.turbinePos.x,
        L.turbinePos.y,
        L.telemetryX,
        L.engineY + 50,
        16771453,
        isAerobic ? 12 : 5,
        isAerobic ? 0.85 : 0.22
      );
      drawPipe(
        L.glycolysisPos.x,
        L.glycolysisPos.y,
        L.fermentPos.x,
        L.fermentPos.y,
        16729288,
        !isAerobic ? 13 : 6,
        !isAerobic ? 0.9 : 0.25
      );
      drawPipe(
        L.fermentPos.x,
        L.fermentPos.y,
        L.telemetryX,
        L.engineY + L.engineH * 0.55,
        16722598,
        !isAerobic ? 11 : 5,
        !isAerobic ? 0.85 : 0.22
      );
      const drawValveBar = (cx, cy, val, color) => {
        const bw = 104;
        const bh = 8;
        g.fillStyle(1967375, 0.9);
        g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 4);
        g.fillStyle(color, 0.95);
        g.fillRoundedRect(cx - bw / 2 + 1, cy - bh / 2 + 1, (bw - 2) * val, bh - 2, 3);
      };
      const vBarOff = Math.round(46 * L.nodeScale + 26);
      drawValveBar(L.glucosePos.x, L.glucosePos.y + vBarOff, s.glucoseFlow, 16765516);
      drawValveBar(L.oxygenPos.x, L.oxygenPos.y + vBarOff, s.oxygenFlow, 5436159);
      const sw = this.pathwaySwitchBg;
      sw.clear();
      const swW = L.compact ? 136 : 164;
      const swH = L.compact ? 74 : 88;
      const swX = L.glycolysisPos.x - swW / 2;
      const swY = L.glycolysisPos.y - swH / 2;
      const accent = isAerobic ? 16106818 : 16727753;
      sw.fillStyle(isAerobic ? 2820887 : 3868456, 0.94);
      sw.fillRoundedRect(swX, swY, swW, swH, 12);
      sw.lineStyle(3, accent, 0.98);
      sw.strokeRoundedRect(swX, swY, swW, swH, 12);
      this.pathwayTitleText.setText(isAerobic ? "AEROBIC" : "ANAEROBIC");
      this.pathwayTitleText.setColor(isAerobic ? "#fff0a8" : "#ff9ef0");
      const hint = isCoarsePointer() ? "TAP TO SWITCH" : "CLICK / SPACE";
      this.pathwaySubText.setText(isAerobic ? `~36 ATP \xB7 ${hint}` : `2 ATP BURST \xB7 ${hint}`);
      this.pathwaySubText.setColor(isAerobic ? "#8cf4ff" : "#ffb8e6");
      const pg = this.particleGfx;
      pg.clear();
      for (const p of this.particles) {
        const pt = this.sampleRoutePoint(p.route, p.t, p.offset);
        pg.fillStyle(p.color, 0.35);
        pg.fillCircle(pt.x, pt.y, p.size * 1.7);
        pg.fillStyle(16777215, 0.95);
        pg.fillCircle(pt.x, pt.y, p.size * 0.65);
      }
    }
    renderHudAndTelemetry() {
      const L = this.layout;
      const s = this.simState;
      const cfg = ROUND_CONFIGS[Math.max(0, Math.min(ROUND_CONFIGS.length - 1, s.round - 1))];
      this.hudRoundText.setText(`ROUND ${s.round}/3`);
      this.hudDistText.setText(`${Math.floor(s.distance)} / ${s.targetDistance}m`);
      this.hudTimeText.setText(`${s.raceTime.toFixed(1)}s / ${s.parTime}s`);
      this.hudScoreText.setText(`SCORE ${s.score}`);
      this.hudAtpBankText.setText(`ATP CREDITS: ${Math.floor(s.atpCredits)}`);
      this.hudZoneBadge.setText(s.currentZoneLabel);
      this.hudZoneBadge.setColor(
        s.currentZone === "cruise" ? "#7ef9ff" : s.currentZone === "hill" ? "#ff8552" : "#ffe159"
      );
      this.glucoseValText.setText(`${Math.round(s.glucoseFlow * 100)}%`);
      this.oxygenValText.setText(`${Math.round(s.oxygenFlow * 100)}%`);
      const tg = this.trackHudGfx;
      tg.clear();
      const barX = L.compact ? 14 : 24;
      const barW = L.w - barX * 2;
      const barY = L.topH - 12;
      const barH = 8;
      tg.fillStyle(1442570, 0.88);
      tg.fillRoundedRect(barX, barY, barW, barH, 4);
      for (const z of cfg.zones) {
        const zx = barX + z.startPct * barW;
        const zw = (z.endPct - z.startPct) * barW;
        const zCol = z.type === "cruise" ? 3114905 : z.type === "hill" ? 12864301 : 14065442;
        tg.fillStyle(zCol, 0.55);
        tg.fillRect(zx, barY + 1, Math.max(2, zw - 1), barH - 2);
      }
      const pct = import_phaser2.default.Math.Clamp(s.distance / Math.max(1, s.targetDistance), 0, 1);
      tg.fillStyle(s.acidBoostTimer > 0 ? 16729308 : 16769126, 0.95);
      tg.fillRoundedRect(barX, barY + 1, Math.max(4, barW * pct), barH - 2, 3);
      tg.fillStyle(16777215, 1);
      tg.fillCircle(barX + barW * pct, barY + barH / 2, 5);
      if (s.statusBannerTimer > 0 && s.screen === "playing") {
        this.bannerBg.setVisible(true);
        this.bannerText.setVisible(true).setText(s.statusBanner);
        const isAlert = s.statusBanner.includes("OVERLOAD");
        this.bannerBg.setStrokeStyle(2, isAlert ? 16727753 : 16106818);
        this.bannerText.setColor(isAlert ? "#ff9ef0" : "#ffe388");
      } else {
        this.bannerBg.setVisible(false);
        this.bannerText.setVisible(false);
      }
      const rg = this.telemetryGfx;
      rg.clear();
      const px = L.telemetryX;
      const py = L.engineY + 10;
      const pw = L.telemetryW;
      const ph = L.engineH - 20;
      rg.fillStyle(1836303, 0.88);
      rg.fillRoundedRect(px, py, pw, ph, 12);
      rg.lineStyle(2, s.lacticAcid > 80 ? 16727753 : 14393911, 0.9);
      rg.strokeRoundedRect(px, py, pw, ph, 12);
      const bx = px + 12;
      const bw = pw - 24;
      const bh = L.compact ? 14 : 18;
      const ty = L.engineY + (L.compact ? 16 : 24);
      const step = L.compact ? 46 : 62;
      const drawMeter = (y, value, fillCol, warn = false) => {
        rg.fillStyle(3148314, 0.95);
        rg.fillRoundedRect(bx, y, bw, bh, 5);
        const col = warn && Math.sin(this.beatPhase * 2) > 0 ? 16724053 : fillCol;
        rg.fillStyle(col, 0.96);
        rg.fillRoundedRect(bx + 1, y + 1, Math.max(2, (bw - 2) * import_phaser2.default.Math.Clamp(value / 100, 0, 1)), bh - 2, 4);
      };
      drawMeter(ty + 18, s.stamina, 16106818, s.stamina < 25);
      drawMeter(ty + step + 18, s.oxygenSupply, 5105407, s.oxygenSupply < 45);
      drawMeter(ty + step * 2 + 18, s.lacticAcid, 16729288, s.lacticAcid > 78);
      this.staminaValText.setText(`${Math.round(s.stamina)}%`);
      this.o2ValText.setText(`${Math.round(s.oxygenSupply)}%`);
      this.lacticValText.setText(`${Math.round(s.lacticAcid)}%`);
      this.atpRateText.setText(
        `ATP OUTPUT: ${Math.round(s.atpOutputRate)}/s
DEMAND: ${Math.round(s.atpDemandRate)}/s
SPEED: ${(s.runnerSpeed * 0.25).toFixed(1)} m/s`
      );
      const activeFlags = [];
      if (s.stumbleTimer > 0) activeFlags.push(`STUMBLE (${s.stumbleTimer.toFixed(1)}s)`);
      if (s.acidBoostTimer > 0) activeFlags.push(`ACID SURGE! (${s.acidBoostTimer.toFixed(1)}s)`);
      if (s.fatigueTimer > 0) activeFlags.push(`FATIGUE (${s.fatigueTimer.toFixed(1)}s)`);
      this.overloadBadgeText.setText(activeFlags.join(" \xB7 "));
      if (s.currentZone === "hill" || s.currentZone === "sprint" || s.currentZone === "kick") {
        this.coachTipText.setText(
          s.lacticAcid > 75 ? "TIP: High Lactic Acid! Switch to AEROBIC to clear before overload!" : "TIP: High demand zone! Use ANAEROBIC bursts to hold speed."
        );
      } else {
        this.coachTipText.setText(
          "TIP: Use AEROBIC (~36 ATP) to cruise efficiently & flush lactic acid."
        );
      }
    }
    syncOverlay(forceScreen) {
      const screen = forceScreen ?? this.simState.screen;
      if (screen === this.activeOverlayScreen) return;
      this.activeOverlayScreen = screen;
      this.overlayContainer.removeAll(true);
      if (screen === "playing") {
        this.overlayContainer.setVisible(false);
        return;
      }
      this.overlayContainer.setVisible(true);
      const L = this.layout;
      const cx = L.w / 2;
      const cy = L.h / 2;
      const dim = this.add.rectangle(cx, cy, L.w, L.h, 1049096, 0.72).setInteractive();
      this.overlayContainer.add(dim);
      if (screen === "title") {
        this.buildTitleOverlay(cx, cy);
      } else if (screen === "upgrade") {
        this.buildUpgradeOverlay(cx, cy);
      } else {
        this.buildResultOverlay(cx, cy, screen === "victory");
      }
    }
    buildTitleOverlay(cx, cy) {
      const L = this.layout;
      const panelW = Math.min(L.w - 32, 660);
      const panelH = Math.min(L.h - 28, L.compact ? 310 : 410);
      const card = this.add.rectangle(cx, cy, panelW, panelH, 2032912, 0.94).setStrokeStyle(3, 16106818);
      const innerTrim = this.add.rectangle(cx, cy, panelW - 12, panelH - 12, 0, 0).setStrokeStyle(1, 16729272, 0.55);
      const title = this.add.text(cx, cy - panelH * 0.31, "CELLULAR SPRINT ENGINE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "28px" : "40px",
        fontStyle: "bold",
        color: "#ffe27a",
        stroke: "#2e0516",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subtitle = this.add.text(cx, cy - panelH * 0.16, "METABOLIC ENERGY ROUTING SIM \xB7 5K RACE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "13px" : "16px",
        fontStyle: "bold",
        color: "#7ef6ff"
      }).setOrigin(0.5);
      const desc = this.add.text(
        cx,
        cy + (L.compact ? 2 : 8),
        "Fuel your sprinter from starting blocks through a 5K!\n\u2022 AEROBIC (~36 ATP): High-yield Krebs + ETC turbines when O2 is plentiful.\n\u2022 ANAEROBIC (2 ATP): Instant sprint bursts in O2 debt\u2014watch Lactic Acid!\n\u2022 LACTIC OVERLOAD: Triggers Stumble + Acid-Boost Surge + Fatigue all at once.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "12px" : "15px",
          color: "#f8e6dc",
          align: "center",
          lineSpacing: L.compact ? 4 : 7,
          wordWrap: { width: panelW - 44 }
        }
      ).setOrigin(0.5);
      const controlHint = isCoarsePointer() ? "TAP valves & diverter switch to route energy" : "CLICK valves & switch \xB7 SPACE toggles mode \xB7 W/S Glucose \xB7 E/D Oxygen";
      const hintTxt = this.add.text(cx, cy + panelH * 0.24, controlHint, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "11px" : "13px",
        color: "#ffb7e5"
      }).setOrigin(0.5);
      const startBtn = this.createCtaButton(
        cx,
        cy + panelH * 0.37,
        L.compact ? 210 : 240,
        L.compact ? 46 : 54,
        "START RACE",
        16106818,
        () => this.startNewRace(1)
      );
      this.overlayContainer.add([card, innerTrim, title, subtitle, desc, hintTxt, startBtn]);
    }
    buildUpgradeOverlay(cx, cy) {
      const L = this.layout;
      const s = this.simState;
      const panelW = Math.min(L.w - 28, 760);
      const panelH = Math.min(L.h - 24, L.compact ? 335 : 445);
      const card = this.add.rectangle(cx, cy, panelW, panelH, 1836304, 0.96).setStrokeStyle(3, 16106818);
      const header = this.add.text(cx, cy - panelH * 0.4, `ROUND ${s.round} COMPLETE! \xB7 CELL COACH UPGRADE BAY`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "18px" : "24px",
        fontStyle: "bold",
        color: "#ffe073"
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - panelH * 0.29,
        `TIME: ${s.raceTime.toFixed(1)}s  |  SCORE: ${s.score}  |  ATP CREDITS: ${Math.floor(s.atpCredits)}`,
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "13px" : "16px",
          fontStyle: "bold",
          color: "#7ef6ff"
        }
      ).setOrigin(0.5);
      this.overlayContainer.add([card, header, stats]);
      const upgradeDefs = [
        {
          key: "mitochondria",
          title: "MITOCHONDRIA\nBOOST",
          desc: "+25% Base ATP\nConversion Speed",
          accent: 16106818
        },
        {
          key: "vascular",
          title: "VASCULAR\nUPGRADE",
          desc: "+25% Wider O2\nPipeline Flow",
          accent: 5105407
        },
        {
          key: "enzyme",
          title: "ENZYME\nTURBO",
          desc: "Faster Cramp &\nAcid Recovery",
          accent: 16731593
        }
      ];
      const colW = Math.floor((panelW - 48) / 3);
      const cardH = L.compact ? 148 : 196;
      const cardY = cy + (L.compact ? 4 : 6);
      upgradeDefs.forEach((u, idx) => {
        const ux = cx + (idx - 1) * (colW + 10);
        const lvl = s.upgrades[u.key];
        const cost = getUpgradeCost(lvl);
        const canBuy = cost !== null && s.atpCredits >= cost;
        const uBg = this.add.rectangle(ux, cardY, colW, cardH, 2820119, 0.95).setStrokeStyle(2, canBuy ? u.accent : 7027277);
        const uTitle = this.add.text(ux, cardY - cardH * 0.34, u.title, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "13px" : "16px",
          fontStyle: "bold",
          color: "#ffffff",
          align: "center"
        }).setOrigin(0.5);
        const uLvl = this.add.text(ux, cardY - cardH * 0.08, `LVL ${lvl} / 4`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#ffe27a"
        }).setOrigin(0.5);
        const uDesc = this.add.text(ux, cardY + cardH * 0.11, u.desc, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "11px" : "13px",
          color: "#f0d8d4",
          align: "center"
        }).setOrigin(0.5);
        const btnLabel = cost === null ? "MAXED" : `BUY \xB7 ${cost} ATP`;
        const buyBtn = this.createCtaButton(
          ux,
          cardY + cardH * 0.35,
          colW - 18,
          L.compact ? 36 : 42,
          btnLabel,
          canBuy ? u.accent : 6043205,
          () => {
            if (purchaseUpgrade(this.simState, u.key)) {
              soundManager.playSfx("upgrade");
              vibrateShort(20);
              this.saveProgress();
              this.activeOverlayScreen = "";
              this.syncOverlay("upgrade");
            }
          },
          !canBuy
        );
        this.overlayContainer.add([uBg, uTitle, uLvl, uDesc, buyBtn]);
      });
      const nextBtn = this.createCtaButton(
        cx,
        cy + panelH * 0.38,
        L.compact ? 220 : 260,
        L.compact ? 44 : 50,
        `NEXT ROUND (STAGE ${s.round + 1})`,
        16106818,
        () => this.startNewRace(s.round + 1)
      );
      this.overlayContainer.add(nextBtn);
    }
    buildResultOverlay(cx, cy, won) {
      const L = this.layout;
      const s = this.simState;
      const panelW = Math.min(L.w - 32, 620);
      const panelH = Math.min(L.h - 28, L.compact ? 300 : 380);
      const card = this.add.rectangle(cx, cy, panelW, panelH, 1901840, 0.96).setStrokeStyle(3, won ? 16106818 : 16730744);
      const heading = this.add.text(cx, cy - panelH * 0.32, won ? "5K CHAMPIONSHIP CLEARED!" : "RACE CLOCK EXPIRED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "24px" : "34px",
        fontStyle: "bold",
        color: won ? "#ffe073" : "#ff7aa0"
      }).setOrigin(0.5);
      const summary = this.add.text(
        cx,
        cy - panelH * 0.02,
        `STAGE: ${s.roundName}
DISTANCE: ${Math.floor(s.distance)} / ${s.targetDistance}m  |  TIME: ${s.raceTime.toFixed(1)}s
FINAL SCORE: ${s.score}  |  BEST SCORE: ${s.highScore}
LACTIC OVERLOADS: ${s.overloadCount}  |  ATP CREDITS: ${Math.floor(s.atpCredits)}`,
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: L.compact ? "13px" : "16px",
          color: "#f8e6dc",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const primaryLabel = won ? "PLAY AGAIN (5K)" : "RETRY STAGE";
      const primaryBtn = this.createCtaButton(
        cx - (won ? 0 : 115),
        cy + panelH * 0.32,
        L.compact ? 190 : 210,
        L.compact ? 46 : 52,
        primaryLabel,
        16106818,
        () => this.startNewRace(won ? 1 : s.round)
      );
      this.overlayContainer.add([card, heading, summary, primaryBtn]);
      if (!won) {
        const upgBtn = this.createCtaButton(
          cx + 115,
          cy + panelH * 0.32,
          L.compact ? 175 : 195,
          L.compact ? 46 : 52,
          "UPGRADE BAY",
          5105407,
          () => {
            this.simState.screen = "upgrade";
            this.activeOverlayScreen = "";
            this.syncOverlay("upgrade");
          }
        );
        this.overlayContainer.add(upgBtn);
      }
    }
    createCtaButton(x, y, w, h, label, accentColor, onClick, disabled = false) {
      const bg = this.add.rectangle(0, 0, w, h, disabled ? 2757661 : accentColor, disabled ? 0.85 : 1).setStrokeStyle(2, disabled ? 7030100 : 16777215, disabled ? 0.6 : 0.9);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: this.layout.compact ? "13px" : "16px",
        fontStyle: "bold",
        color: disabled ? "#997a87" : "#1a040c"
      }).setOrigin(0.5);
      const container = this.add.container(x, y, [bg, txt]);
      if (!disabled) {
        bg.setInteractive({ useHandCursor: true });
        bg.on("pointerover", () => container.setScale(1.03));
        bg.on("pointerout", () => container.setScale(1));
        bg.on("pointerdown", () => {
          container.setScale(0.96);
          onClick();
        });
      }
      return container;
    }
    handleResize(gameSize) {
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#14040a",
    width: window.innerWidth,
    height: window.innerHeight,
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      powerPreference: "high-performance"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        if (game.canvas) {
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, EngineScene]
  };
  new import_phaser3.default.Game(config);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJ3bWtsay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9FbmdpbmVTY2VuZS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEVuZ2luZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRW5naW5lU2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNDA0MGEnLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICBpZiAoZ2FtZS5jYW52YXMpIHtcbiAgICAgICAgZ2FtZS5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgRW5naW5lU2NlbmVdLFxufTtcblxubmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9vdFJlZ2lzdHJ5RGF0YSB7XG4gIHNhdmU6IFNhdmVEYXRhO1xuICBoYXNTcHJpbnRlckFuaW06IGJvb2xlYW47XG4gIHNwcmludGVyQW5pbU1ldGE/OiB7XG4gICAgZnBzOiBudW1iZXI7XG4gICAgZnJhbWVDb3VudDogbnVtYmVyO1xuICAgIG9yaWdpblg6IG51bWJlcjtcbiAgICBvcmlnaW5ZOiBudW1iZXI7XG4gICAgY29udGVudEhlaWdodDogbnVtYmVyO1xuICB9O1xufVxuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBoYXNTcHJpbnRlckFuaW0gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcHJpbnRlckFuaW1NZXRhOiBCb290UmVnaXN0cnlEYXRhWydzcHJpbnRlckFuaW1NZXRhJ10gPSB1bmRlZmluZWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweDE2MDQwYik7XG4gICAgYmcuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCB3aWR0aCAqIDAuNjUpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCBiYXJXLCAxNCwgMHgzNjBkMWMpLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjVjNTQyKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIGJhclcgLyAyICsgMiwgaGVpZ2h0IC8gMiArIDI0LCA0LCAxMCwgMHhmNWM1NDIpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDEyLCAnSU5JVElBTElaSU5HIENFTExVTEFSIEVOR0lORS4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y5ZDc2ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiB2YWwpO1xuICAgIH0pO1xuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBsYWJlbC5zZXRUZXh0KCdSRUFEWScpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29yZSByYXN0ZXIgYmFja2dyb3VuZHMgJiBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdjZWxsX2VuZ2luZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY2VsbF9lbmdpbmVfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmFja19zdGFkaXVtX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90cmFja19zdGFkaXVtX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXRwX3R1cmJpbmUnLCAnYXNzZXRzL3Nwcml0ZXMvYXRwX3R1cmJpbmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdrcmVic19yb3RvcicsICdhc3NldHMvc3ByaXRlcy9rcmVic19yb3Rvci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zlcm1lbnRhdGlvbl9jaGFtYmVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Zlcm1lbnRhdGlvbl9jaGFtYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsdmVfY29udHJvbCcsICdhc3NldHMvc3ByaXRlcy92YWx2ZV9jb250cm9sLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByaW50ZXJfcnVubmVyJywgJ2Fzc2V0cy9zcHJpdGVzL3NwcmludGVyX3J1bm5lci5wbmcnKTtcblxuICAgIC8vIExvYWQgYW5pbWF0ZWQgc3ByaW50ZXIgcGFjayAmIGFuaW1hdGlvbiBtZXRhZGF0YVxuICAgIHRoaXMubG9hZC5wYWNrKCdzcHJpbnRlcl9ydW5fcGFjaycsICdhc3NldHMvc3ByaW50ZXJfcnVuL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5qc29uKCdzcHJpbnRlcl9hbmltX2pzb24nLCAnYXNzZXRzL3NwcmludGVyX3J1bi9hbmltYXRpb24uanNvbicpO1xuICB9XG5cbiAgYXN5bmMgY3JlYXRlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHNvdW5kTWFuYWdlci5pbml0KCk7XG5cbiAgICAvLyBXYWl0IGZvciBjdXN0b20gQ2hha3JhUGV0Y2ggZm9udCB0byBiZSByZWFkeSBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0ZXh0XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRcbiAgICB9XG5cbiAgICBjb25zdCBhbmltSnNvbiA9IHRoaXMuY2FjaGUuanNvbi5nZXQoJ3NwcmludGVyX2FuaW1fanNvbicpO1xuICAgIGlmIChhbmltSnNvbiAmJiB0eXBlb2YgYW5pbUpzb24gPT09ICdvYmplY3QnICYmIHRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcHJpbnRlcl9ydW5fX2YwMDAnKSkge1xuICAgICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnc3ByaW50ZXJfcnVuJykpIHtcbiAgICAgICAgdGhpcy5hbmltcy5mcm9tSlNPTihhbmltSnNvbik7XG4gICAgICB9XG4gICAgICBjb25zdCBvcmlnaW5BcnIgPSBBcnJheS5pc0FycmF5KGFuaW1Kc29uLm9yaWdpbikgPyBhbmltSnNvbi5vcmlnaW4gOiBbMC41LCAwLjk5MjJdO1xuICAgICAgY29uc3QgYm94ID0gQXJyYXkuaXNBcnJheShhbmltSnNvbi5jb250ZW50Qm94KSA/IGFuaW1Kc29uLmNvbnRlbnRCb3ggOiBbMCwgMCwgNTEyLCAyNzBdO1xuICAgICAgY29uc3QgY29udGVudEggPSBNYXRoLm1heCgxMjAsIChib3hbM10gPz8gMjcwKSAtIChib3hbMV0gPz8gMCkpO1xuICAgICAgdGhpcy5oYXNTcHJpbnRlckFuaW0gPSB0aGlzLmFuaW1zLmV4aXN0cygnc3ByaW50ZXJfcnVuJyk7XG4gICAgICB0aGlzLnNwcmludGVyQW5pbU1ldGEgPSB7XG4gICAgICAgIGZwczogYW5pbUpzb24uYW5pbXM/LlswXT8uZnJhbWVSYXRlID8/IDEwLFxuICAgICAgICBmcmFtZUNvdW50OiBhbmltSnNvbi5hbmltcz8uWzBdPy5mcmFtZXM/Lmxlbmd0aCA/PyAxMCxcbiAgICAgICAgb3JpZ2luWDogb3JpZ2luQXJyWzBdID8/IDAuNSxcbiAgICAgICAgb3JpZ2luWTogb3JpZ2luQXJyWzFdID8/IDAuOTkyMixcbiAgICAgICAgY29udGVudEhlaWdodDogY29udGVudEgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IHNhdmUgPSBhd2FpdCBsb2FkU2F2ZURhdGEoKTtcbiAgICBjb25zdCBib290RGF0YTogQm9vdFJlZ2lzdHJ5RGF0YSA9IHtcbiAgICAgIHNhdmUsXG4gICAgICBoYXNTcHJpbnRlckFuaW06IHRoaXMuaGFzU3ByaW50ZXJBbmltLFxuICAgICAgc3ByaW50ZXJBbmltTWV0YTogdGhpcy5zcHJpbnRlckFuaW1NZXRhLFxuICAgIH07XG4gICAgdGhpcy5yZWdpc3RyeS5zZXQoJ2Jvb3REYXRhJywgYm9vdERhdGEpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0VuZ2luZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjZWxsdWxhcl9zcHJpbnRfc2F2ZV92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdoaWdoX3Njb3JlJztcblxuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0NWtUaW1lOiBudWxsLFxuICB1cGdyYWRlczoge1xuICAgIG1pdG9jaG9uZHJpYTogMCxcbiAgICB2YXNjdWxhcjogMCxcbiAgICBlbnp5bWU6IDAsXG4gIH0sXG4gIGF0cENyZWRpdHM6IDAsXG4gIHJvdW5kOiAxLFxufTtcblxuZnVuY3Rpb24gY2xhbXBJbnQodmFsOiB1bmtub3duLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIsIGZhbGxiYWNrOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAodHlwZW9mIHZhbCAhPT0gJ251bWJlcicgfHwgIU51bWJlci5pc0Zpbml0ZSh2YWwpKSByZXR1cm4gZmFsbGJhY2s7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgTWF0aC5mbG9vcih2YWwpKSk7XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgcmF3VXBnID0gKG9iai51cGdyYWRlcyAmJiB0eXBlb2Ygb2JqLnVwZ3JhZGVzID09PSAnb2JqZWN0J1xuICAgID8gb2JqLnVwZ3JhZGVzXG4gICAgOiB7fSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogY2xhbXBJbnQob2JqLmhpZ2hTY29yZSwgMCwgOTk5OTk5OSwgMCksXG4gICAgYmVzdDVrVGltZTpcbiAgICAgIHR5cGVvZiBvYmouYmVzdDVrVGltZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0NWtUaW1lKSAmJiBvYmouYmVzdDVrVGltZSA+IDBcbiAgICAgICAgPyBvYmouYmVzdDVrVGltZVxuICAgICAgICA6IG51bGwsXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIG1pdG9jaG9uZHJpYTogY2xhbXBJbnQocmF3VXBnLm1pdG9jaG9uZHJpYSwgMCwgNCwgMCksXG4gICAgICB2YXNjdWxhcjogY2xhbXBJbnQocmF3VXBnLnZhc2N1bGFyLCAwLCA0LCAwKSxcbiAgICAgIGVuenltZTogY2xhbXBJbnQocmF3VXBnLmVuenltZSwgMCwgNCwgMCksXG4gICAgfSxcbiAgICBhdHBDcmVkaXRzOiBjbGFtcEludChvYmouYXRwQ3JlZGl0cywgMCwgOTk5OTk5LCAwKSxcbiAgICByb3VuZDogY2xhbXBJbnQob2JqLnJvdW5kLCAxLCAzLCAxKSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gbG9jYWxGYWxsYmFja0dldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHN0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiBzdHIgPyBKU09OLnBhcnNlKHN0cikgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBzdHIgPSBtZW1vcnlTdG9yZS5nZXQoa2V5KTtcbiAgICByZXR1cm4gc3RyID8gSlNPTi5wYXJzZShzdHIpIDogbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBsb2NhbEZhbGxiYWNrU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBzdHIgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc3RyKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5U3RvcmUuc2V0KGtleSwgc3RyKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSk7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3N0b3JhZ2UuZ2V0KFNBVkVfS0VZLCBudWxsKSwgdGltZW91dF0pO1xuICAgICAgY29uc3QgaGlnaCA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQ8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksIHRpbWVvdXRdKTtcbiAgICAgIGNvbnN0IGh5ZHJhdGVkID0gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgICBpZiAodHlwZW9mIGhpZ2ggPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShoaWdoKSkge1xuICAgICAgICBoeWRyYXRlZC5oaWdoU2NvcmUgPSBNYXRoLm1heChoeWRyYXRlZC5oaWdoU2NvcmUsIE1hdGguZmxvb3IoaGlnaCkpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGh5ZHJhdGVkO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gc2FuaXRpemVTYXZlKGxvY2FsRmFsbGJhY2tHZXQoU0FWRV9LRVkpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICAgIHN0b3JhZ2Uuc2V0KEhJR0hfU0NPUkVfS0VZLCBjbGVhbi5oaWdoU2NvcmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBsb2NhbEZhbGxiYWNrU2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBzbmFwID0gc2FuaXRpemVTYXZlKGdldFNuYXBzaG90KCkpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIFtTQVZFX0tFWV06IHNuYXAsXG4gICAgICAgICAgW0hJR0hfU0NPUkVfS0VZXTogc25hcC5oaWdoU2NvcmUsXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlU2hvcnQobXMgPSAxNSk6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgZGV2aWNlc1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndmFsdmVfY2xpY2snXG4gIHwgJ2F0cF9jaGltZSdcbiAgfCAnc3RhZGl1bV9yb2FyJ1xuICB8ICdzdHVtYmxlX2FsYXJtJ1xuICB8ICd1cGdyYWRlJ1xuICB8ICdyb3VuZF9jbGVhcic7XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0Um9hckF0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0Q2hpbWVBdCA9IDA7XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSByZXR1cm47XG5cbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vYmdtX3N5bnRod2F2ZS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc2Z4RmlsZXM6IFJlY29yZDxTZnhLZXksIHsgc3JjOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0+ID0ge1xuICAgICAgdmFsdmVfY2xpY2s6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF92YWx2ZV9jbGljay53YXYnLCB2b2w6IDAuNDUgfSxcbiAgICAgIGF0cF9jaGltZTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2F0cF9jaGltZS53YXYnLCB2b2w6IDAuMzUgfSxcbiAgICAgIHN0YWRpdW1fcm9hcjogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YWRpdW1fcm9hci53YXYnLCB2b2w6IDAuNSB9LFxuICAgICAgc3R1bWJsZV9hbGFybTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3N0dW1ibGVfYWxhcm0ud2F2Jywgdm9sOiAwLjU1IH0sXG4gICAgICB1cGdyYWRlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnLCB2b2w6IDAuNSB9LFxuICAgICAgcm91bmRfY2xlYXI6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9yb3VuZF9jbGVhci53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBba2V5LCBjZmddIG9mIE9iamVjdC5lbnRyaWVzKHNmeEZpbGVzKSBhcyBBcnJheTxbU2Z4S2V5LCB7IHNyYzogc3RyaW5nOyB2b2w6IG51bWJlciB9XT4pIHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2NmZy5zcmNdLFxuICAgICAgICB2b2x1bWU6IGNmZy52b2wsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5pbml0KCk7XG4gICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgSG93bGVyLm11dGUobXV0ZSk7XG4gICAgaWYgKCFtdXRlICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKGtleSA9PT0gJ3N0YWRpdW1fcm9hcicpIHtcbiAgICAgIGlmIChub3cgLSB0aGlzLmxhc3RSb2FyQXQgPCAyODAwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RSb2FyQXQgPSBub3c7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdhdHBfY2hpbWUnKSB7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0Q2hpbWVBdCA8IDQ1MCkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0Q2hpbWVBdCA9IG5vdztcbiAgICB9XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgY29uc3QgaWQgPSBzb3VuZC5wbGF5KCk7XG4gICAgICBzb3VuZC5yYXRlKHJhdGUsIGlkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0QmdtSW50ZW5zaXR5KHN1cmdlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnbSB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgdGhpcy5iZ20ucmF0ZShzdXJnZSA/IDEuMDYgOiAxLjApO1xuICAgIHRoaXMuYmdtLnZvbHVtZShzdXJnZSA/IDAuNDIgOiAwLjM0KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmRNYW5hZ2VyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGlzQ29hcnNlUG9pbnRlciwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCB2aWJyYXRlU2hvcnQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBST1VORF9DT05GSUdTLFxuICBjcmVhdGVJbml0aWFsU3RhdGUsXG4gIGdldFVwZ3JhZGVDb3N0LFxuICBwdXJjaGFzZVVwZ3JhZGUsXG4gIHNldFBhdGh3YXlNb2RlLFxuICBzdGFydFJvdW5kU3RhdGUsXG4gIHN0ZXBTaW11bGF0aW9uLFxuICB0cmlnZ2VyTGFjdGljT3ZlcmxvYWQsXG59IGZyb20gJy4uL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgUGF0aHdheU1vZGUsIFNhdmVEYXRhLCBTaW11bGF0aW9uU3RhdGUsIFVwZ3JhZGVMZXZlbHMgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBCb290UmVnaXN0cnlEYXRhIH0gZnJvbSAnLi9Cb290U2NlbmUnO1xuXG5pbnRlcmZhY2UgRmxvd1BhcnRpY2xlIHtcbiAgcm91dGU6ICdnbHVjb3NlJyB8ICdveHlnZW4nIHwgJ3B5cnV2YXRlX2Flcm9iaWMnIHwgJ3B5cnV2YXRlX2FuYWVyb2JpYycgfCAnYXRwJyB8ICdsYWN0aWMnO1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgb2Zmc2V0OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEg6IG51bWJlcjtcbiAgZW5naW5lWTogbnVtYmVyO1xuICBlbmdpbmVIOiBudW1iZXI7XG4gIC8vIEVuZ2luZSBub2RlIHBvc2l0aW9uc1xuICBnbHVjb3NlUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIG94eWdlblBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICBnbHljb2x5c2lzUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIGtyZWJzUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIHR1cmJpbmVQb3M6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgZmVybWVudFBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xuICB0ZWxlbWV0cnlYOiBudW1iZXI7XG4gIHRlbGVtZXRyeVc6IG51bWJlcjtcbiAgbm9kZVNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbmdpbmVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltU3RhdGUhOiBTaW11bGF0aW9uU3RhdGU7XG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZWF0UGhhc2UgPSAwO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvd1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZVNwYXduQWNjdW0gPSAwO1xuICBwcml2YXRlIGhhc1NwcmludGVyQW5pbSA9IGZhbHNlO1xuICBwcml2YXRlIHNwcmludGVyT3JpZ2luID0geyB4OiAwLjUsIHk6IDAuOTkyMiB9O1xuICBwcml2YXRlIHNwcmludGVyQ29udGVudEhlaWdodCA9IDI1NjtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFRvZ2dsZSA9IGZhbHNlO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSB0cmFja1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB0cmFja0Nyb3dkT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbmdpbmVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwaXBlbGluZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFja0h1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gU3ByaXRlc1xuICBwcml2YXRlIHNwcmludGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBzcHJpbnRlckFmdGVyaW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGdsdWNvc2VWYWx2ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBveHlnZW5WYWx2ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBrcmVic1JvdG9yITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGF0cFR1cmJpbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmVybWVudENoYW1iZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gSW50ZXJhY3RpdmUgRW5naW5lIENvbnRyb2xzXG4gIHByaXZhdGUgcGF0aHdheVN3aXRjaEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhdGh3YXlTd2l0Y2hab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgcGF0aHdheVRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBhdGh3YXlTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBnbHVjb3NlTWludXNCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdsdWNvc2VQbHVzQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnbHVjb3NlU2xpZGVyWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGdsdWNvc2VMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdsdWNvc2VWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBveHlnZW5NaW51c0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3h5Z2VuUGx1c0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3h5Z2VuU2xpZGVyWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIG94eWdlbkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3h5Z2VuVmFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE5vZGUgbGFiZWxzXG4gIHByaXZhdGUga3JlYnNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR1cmJpbmVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlcm1lbnRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdseWNvbHlzaXNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRvcCBIVUQgdGV4dHMgJiBidXR0b25zXG4gIHByaXZhdGUgaHVkUm91bmRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRGlzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUaW1lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEF0cEJhbmtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkWm9uZUJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBSaWdodC1zaWRlIFRlbGVtZXRyeSB0ZXh0c1xuICBwcml2YXRlIHN0YW1pbmFMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1pbmFWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbzJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG8yVmFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhY3RpY0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGFjdGljVmFsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGF0cFJhdGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29hY2hUaXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxvYWRCYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBNb2RhbCBPdmVybGF5cyAoVGl0bGUgLyBVcGdyYWRlIC8gVmljdG9yeSAvIEdhbWVPdmVyKVxuICBwcml2YXRlIG92ZXJsYXlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGFjdGl2ZU92ZXJsYXlTY3JlZW46IHN0cmluZyA9ICcnO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRW5naW5lU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYmVhdFBoYXNlID0gMDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVTcGF3bkFjY3VtID0gMDtcbiAgICB0aGlzLmFjdGl2ZU92ZXJsYXlTY3JlZW4gPSAnJztcbiAgICB0aGlzLmxhc3RHYW1lcGFkVG9nZ2xlID0gZmFsc2U7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgYm9vdERhdGEgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYm9vdERhdGEnKSBhcyBCb290UmVnaXN0cnlEYXRhIHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHNhdmUgPSBib290RGF0YT8uc2F2ZSA/PyB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiAwLFxuICAgICAgYmVzdDVrVGltZTogbnVsbCxcbiAgICAgIHVwZ3JhZGVzOiB7IG1pdG9jaG9uZHJpYTogMCwgdmFzY3VsYXI6IDAsIGVuenltZTogMCB9LFxuICAgICAgYXRwQ3JlZGl0czogMCxcbiAgICAgIHJvdW5kOiAxLFxuICAgIH07XG4gICAgdGhpcy5oYXNTcHJpbnRlckFuaW0gPSBCb29sZWFuKGJvb3REYXRhPy5oYXNTcHJpbnRlckFuaW0gJiYgdGhpcy5hbmltcy5leGlzdHMoJ3NwcmludGVyX3J1bicpKTtcbiAgICBpZiAoYm9vdERhdGE/LnNwcmludGVyQW5pbU1ldGEpIHtcbiAgICAgIHRoaXMuc3ByaW50ZXJPcmlnaW4gPSB7XG4gICAgICAgIHg6IGJvb3REYXRhLnNwcmludGVyQW5pbU1ldGEub3JpZ2luWCxcbiAgICAgICAgeTogYm9vdERhdGEuc3ByaW50ZXJBbmltTWV0YS5vcmlnaW5ZLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc3ByaW50ZXJDb250ZW50SGVpZ2h0ID0gYm9vdERhdGEuc3ByaW50ZXJBbmltTWV0YS5jb250ZW50SGVpZ2h0O1xuICAgIH1cblxuICAgIHRoaXMuc2ltU3RhdGUgPSBjcmVhdGVJbml0aWFsU3RhdGUoc2F2ZS51cGdyYWRlcywgc2F2ZS5oaWdoU2NvcmUsIHNhdmUuYmVzdDVrVGltZSk7XG4gICAgdGhpcy5zaW1TdGF0ZS5hdHBDcmVkaXRzID0gc2F2ZS5hdHBDcmVkaXRzO1xuXG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5idWlsZFdvcmxkTGF5ZXJzKCk7XG4gICAgdGhpcy5idWlsZEVuZ2luZU5vZGVzKCk7XG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRUZWxlbWV0cnlIdWQoKTtcbiAgICB0aGlzLmJ1aWxkT3ZlcmxheUNvbnRhaW5lcigpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBBdXRvLXNhdmUgb24gdGFiIGNsb3NlIC8gcGVyaW9kaWMgaW50ZXJ2YWxcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuZ2V0U2F2ZVNuYXBzaG90KCkpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnZGVzdHJveScsIHRoaXMuaGFuZGxlU2h1dGRvd24sIHRoaXMpO1xuXG4gICAgdGhpcy5zeW5jT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnNpbVN0YXRlLmhpZ2hTY29yZSwgdGhpcy5zaW1TdGF0ZS5zY29yZSksXG4gICAgICBiZXN0NWtUaW1lOiB0aGlzLnNpbVN0YXRlLmJlc3Q1a1RpbWUsXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnNpbVN0YXRlLnVwZ3JhZGVzIH0sXG4gICAgICBhdHBDcmVkaXRzOiBNYXRoLmZsb29yKHRoaXMuc2ltU3RhdGUuYXRwQ3JlZGl0cyksXG4gICAgICByb3VuZDogdGhpcy5zaW1TdGF0ZS5yb3VuZCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzYXZlUHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuZ2V0U2F2ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDc4MDtcbiAgICBjb25zdCB0b3BIID0gTWF0aC5yb3VuZChNYXRoLm1heChjb21wYWN0ID8gMTA0IDogMTU2LCBNYXRoLm1pbihoICogMC4yNywgMjEwKSkpO1xuICAgIGNvbnN0IGVuZ2luZVkgPSB0b3BIO1xuICAgIGNvbnN0IGVuZ2luZUggPSBNYXRoLm1heCgyMjAsIGggLSB0b3BIKTtcblxuICAgIGNvbnN0IHRlbGVtZXRyeVcgPSBNYXRoLnJvdW5kKE1hdGgubWF4KGNvbXBhY3QgPyAxNzUgOiAyMjUsIE1hdGgubWluKHcgKiAwLjI0LCAyNzUpKSk7XG4gICAgY29uc3QgdGVsZW1ldHJ5WCA9IHcgLSB0ZWxlbWV0cnlXIC0gKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICBjb25zdCBwbGF5VyA9IHRlbGVtZXRyeVggLSAoY29tcGFjdCA/IDEwIDogMTYpO1xuXG4gICAgY29uc3QgY29sTGVmdCA9IE1hdGgucm91bmQocGxheVcgKiAwLjE0KTtcbiAgICBjb25zdCBjb2xTd2l0Y2ggPSBNYXRoLnJvdW5kKHBsYXlXICogMC40MSk7XG4gICAgY29uc3QgY29sTWlkUmlnaHQgPSBNYXRoLnJvdW5kKHBsYXlXICogMC42Nyk7XG4gICAgY29uc3QgY29sRmFyUmlnaHQgPSBNYXRoLnJvdW5kKHBsYXlXICogMC44OSk7XG5cbiAgICBjb25zdCByb3dUb3AgPSBlbmdpbmVZICsgTWF0aC5yb3VuZChlbmdpbmVIICogMC4yNik7XG4gICAgY29uc3Qgcm93TWlkID0gZW5naW5lWSArIE1hdGgucm91bmQoZW5naW5lSCAqIDAuNTApO1xuICAgIGNvbnN0IHJvd0JvdCA9IGVuZ2luZVkgKyBNYXRoLnJvdW5kKGVuZ2luZUggKiAwLjcyKTtcblxuICAgIGNvbnN0IG5vZGVTY2FsZSA9IE1hdGgubWF4KDAuNDgsIE1hdGgubWluKDEuMCwgTWF0aC5taW4ocGxheVcgLyA4NjAsIGVuZ2luZUggLyA0OTApKSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjb21wYWN0LFxuICAgICAgdG9wSCxcbiAgICAgIGVuZ2luZVksXG4gICAgICBlbmdpbmVILFxuICAgICAgZ2x1Y29zZVBvczogeyB4OiBjb2xMZWZ0LCB5OiByb3dUb3AgfSxcbiAgICAgIG94eWdlblBvczogeyB4OiBjb2xMZWZ0LCB5OiByb3dCb3QgfSxcbiAgICAgIGdseWNvbHlzaXNQb3M6IHsgeDogY29sU3dpdGNoLCB5OiByb3dNaWQgfSxcbiAgICAgIGtyZWJzUG9zOiB7IHg6IGNvbE1pZFJpZ2h0LCB5OiByb3dUb3AgfSxcbiAgICAgIHR1cmJpbmVQb3M6IHsgeDogY29sRmFyUmlnaHQsIHk6IHJvd1RvcCB9LFxuICAgICAgZmVybWVudFBvczogeyB4OiBjb2xNaWRSaWdodCArIE1hdGgucm91bmQoKGNvbEZhclJpZ2h0IC0gY29sTWlkUmlnaHQpICogMC40NSksIHk6IHJvd0JvdCB9LFxuICAgICAgdGVsZW1ldHJ5WCxcbiAgICAgIHRlbGVtZXRyeVcsXG4gICAgICBub2RlU2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRXb3JsZExheWVycygpOiB2b2lkIHtcbiAgICAvLyBUb3Agc2Nyb2xsaW5nIG5lb24gc3ludGh3YXZlIHN0YWRpdW0gdHJhY2tcbiAgICB0aGlzLnRyYWNrVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy5sYXlvdXQudywgdGhpcy5sYXlvdXQudG9wSCwgJ3RyYWNrX3N0YWRpdW1fYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy50cmFja0Nyb3dkT3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBTcHJpbnRlciBhZnRlcmltYWdlIChmb3Igc3VyZ2UgdHJhaWwpICsgbWFpbiBzcHJpbnRlclxuICAgIGNvbnN0IHJ1bm5lclRleCA9IHRoaXMuaGFzU3ByaW50ZXJBbmltID8gJ3NwcmludGVyX3J1bl9fZjAwMCcgOiAnc3ByaW50ZXJfcnVubmVyJztcbiAgICB0aGlzLnNwcmludGVyQWZ0ZXJpbWFnZSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIDAsIHJ1bm5lclRleClcbiAgICAgIC5zZXRPcmlnaW4odGhpcy5zcHJpbnRlck9yaWdpbi54LCB0aGlzLnNwcmludGVyT3JpZ2luLnkpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldFRpbnQoMHhmZjMzY2MpO1xuXG4gICAgdGhpcy5zcHJpbnRlciA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIDAsIHJ1bm5lclRleClcbiAgICAgIC5zZXRPcmlnaW4odGhpcy5zcHJpbnRlck9yaWdpbi54LCB0aGlzLnNwcmludGVyT3JpZ2luLnkpXG4gICAgICAuc2V0RGVwdGgoNSk7XG4gICAgaWYgKHRoaXMuaGFzU3ByaW50ZXJBbmltKSB7XG4gICAgICB0aGlzLnNwcmludGVyLnBsYXkoJ3NwcmludGVyX3J1bicpO1xuICAgICAgdGhpcy5zcHJpbnRlckFmdGVyaW1hZ2UucGxheSgnc3ByaW50ZXJfcnVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy50cmFja0h1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBMb3dlciBDZWxsdWxhciBFbmdpbmUgUm9vbSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5lbmdpbmVCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjZWxsX2VuZ2luZV9iZycpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnBpcGVsaW5lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLnRlbGVtZXRyeUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRW5naW5lTm9kZXMoKTogdm9pZCB7XG4gICAgLy8gSW50YWtlIHZhbHZlc1xuICAgIHRoaXMuZ2x1Y29zZVZhbHZlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhbHZlX2NvbnRyb2wnKS5zZXREZXB0aCg2KS5zZXRUaW50KDB4ZmZkMjZhKTtcbiAgICB0aGlzLm94eWdlblZhbHZlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhbHZlX2NvbnRyb2wnKS5zZXREZXB0aCg2KS5zZXRUaW50KDB4NjZmMGZmKTtcblxuICAgIC8vIFJlYWN0b3JzICYgVHVyYmluZXNcbiAgICB0aGlzLmtyZWJzUm90b3IgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAna3JlYnNfcm90b3InKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmF0cFR1cmJpbmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXRwX3R1cmJpbmUnKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmZlcm1lbnRDaGFtYmVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Zlcm1lbnRhdGlvbl9jaGFtYmVyJykuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBHbHVjb3NlIFZhbHZlIENvbnRyb2xzXG4gICAgdGhpcy5nbHVjb3NlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0dMVUNPU0UgKEM2SDEyTzYpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMDQwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmdsdWNvc2VWYWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc3MiUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMWIwNDBjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuZ2x1Y29zZU1pbnVzQnRuID0gdGhpcy5jcmVhdGVTbWFsbFN0ZXBCdG4oJy0nLCAweGY1YjgzZCwgKCkgPT4gdGhpcy5hZGp1c3RHbHVjb3NlKC0wLjE1KSk7XG4gICAgdGhpcy5nbHVjb3NlUGx1c0J0biA9IHRoaXMuY3JlYXRlU21hbGxTdGVwQnRuKCcrJywgMHhmNWI4M2QsICgpID0+IHRoaXMuYWRqdXN0R2x1Y29zZSgwLjE1KSk7XG4gICAgdGhpcy5nbHVjb3NlU2xpZGVyWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxMjAsIDQ0KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmdsdWNvc2VTbGlkZXJab25lLm9uKCdwb2ludGVyZG93bicsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLnNldEdsdWNvc2VGcm9tUG9pbnRlcihwdHIpKTtcbiAgICB0aGlzLmdsdWNvc2VTbGlkZXJab25lLm9uKCdwb2ludGVybW92ZScsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAocHRyLmlzRG93bikgdGhpcy5zZXRHbHVjb3NlRnJvbVBvaW50ZXIocHRyKTtcbiAgICB9KTtcblxuICAgIC8vIEludGVyYWN0aXZlIE94eWdlbiBWYWx2ZSBDb250cm9sc1xuICAgIHRoaXMub3h5Z2VuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09YWUdFTiAoTzIpIFZBTFZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGNmNGZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMDQwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLm94eWdlblZhbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzgyJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxYjA0MGMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5veHlnZW5NaW51c0J0biA9IHRoaXMuY3JlYXRlU21hbGxTdGVwQnRuKCctJywgMHg0ZGU2ZmYsICgpID0+IHRoaXMuYWRqdXN0T3h5Z2VuKC0wLjE1KSk7XG4gICAgdGhpcy5veHlnZW5QbHVzQnRuID0gdGhpcy5jcmVhdGVTbWFsbFN0ZXBCdG4oJysnLCAweDRkZTZmZiwgKCkgPT4gdGhpcy5hZGp1c3RPeHlnZW4oMC4xNSkpO1xuICAgIHRoaXMub3h5Z2VuU2xpZGVyWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxMjAsIDQ0KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLm94eWdlblNsaWRlclpvbmUub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHRoaXMuc2V0T3h5Z2VuRnJvbVBvaW50ZXIocHRyKSk7XG4gICAgdGhpcy5veHlnZW5TbGlkZXJab25lLm9uKCdwb2ludGVybW92ZScsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAocHRyLmlzRG93bikgdGhpcy5zZXRPeHlnZW5Gcm9tUG9pbnRlcihwdHIpO1xuICAgIH0pO1xuXG4gICAgLy8gR2x5Y29seXNpcyBQYXRod2F5IERpdmVydGVyIFN3aXRjaFxuICAgIHRoaXMucGF0aHdheVN3aXRjaEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICB0aGlzLmdseWNvbHlzaXNMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR0xZQ09MWVNJUyBESVZFUlRFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk3OCcsXG4gICAgICAgIHN0cm9rZTogJyMxYjA0MGMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5wYXRod2F5VGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBRVJPQklDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGMyJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMDQwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnBhdGh3YXlTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICd+MzYgQVRQIFx1MDBCNyBUQVAgVE8gU1dJVENIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOWJmN2ZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMDQwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnBhdGh3YXlTd2l0Y2hab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDE1MCwgODYpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMucGF0aHdheVN3aXRjaFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMudG9nZ2xlUGF0aHdheSgpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVhY3RvciBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZlNmEzJyxcbiAgICAgIHN0cm9rZTogJyMxYjA0MGMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH07XG4gICAgdGhpcy5rcmVic0xhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnS1JFQlMgQ1lDTEUnLCBsYWJlbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy50dXJiaW5lTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdFVEMgVFVSQklORVxcbih+MzYgQVRQKScsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZlcm1lbnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRkVSTUVOVEFUSU9OXFxuKDIgQVRQIFx1MDBCNyArTEFDVElDKScsIHtcbiAgICAgICAgLi4ubGFiZWxTdHlsZSxcbiAgICAgICAgY29sb3I6ICcjZmY5NmU0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNtYWxsU3RlcEJ0bihcbiAgICBzeW1ib2w6IHN0cmluZyxcbiAgICBhY2NlbnRDb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NCwgNDQsIDB4MmEwODE0LCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIGFjY2VudENvbG9yKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgc3ltYm9sLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW2JnLCB0eHRdKS5zZXREZXB0aCgxMik7XG4gICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBvbkNsaWNrKCk7XG4gICAgICBiZy5zZXRTY2FsZSgwLjkpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwLCAoKSA9PiBiZy5zZXRTY2FsZSgxKSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgaHVkU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmYzZDEnLFxuICAgICAgc3Ryb2tlOiAnIzFhMDQwYycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfTtcblxuICAgIHRoaXMuaHVkUm91bmRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RBR0UgMScsIGh1ZFN0eWxlKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5odWREaXN0VGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAgLyAxNTAwbScsIGh1ZFN0eWxlKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5odWRUaW1lVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAuMHMgLyAzOHMnLCBodWRTdHlsZSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkU6IDAnLCBodWRTdHlsZSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuaHVkQXRwQmFua1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FUUCBCQU5LOiAwJywgeyAuLi5odWRTdHlsZSwgY29sb3I6ICcjZmZkODU5JyB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMuaHVkWm9uZUJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBRVJPQklDIENSVUlTRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdlZjlmZicsXG4gICAgICAgIHN0cm9rZTogJyMxNjAzMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gRXZlbnQgYmFubmVyICh6b25lIHNoaWZ0cyAmIGxhY3RpYyBvdmVybG9hZCBhbGVydHMpXG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQyMCwgMzIsIDB4MjYwNTEyLCAwLjg4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjVjNTQyKVxuICAgICAgLnNldERlcHRoKDE1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMzg4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIE11dGUgYnV0dG9uICh0b3AtcmlnaHQgc2FmZSBjb3JuZXIpXG4gICAgY29uc3QgbUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDYsIDM2LCAweDI2MDcxMiwgMC45KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjVjNTQyKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNTk0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFttQmcsIHRoaXMubXV0ZUJ0bkxhYmVsXSkuc2V0RGVwdGgoMTgpO1xuICAgIG1CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmRNYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRDb2xvcihtdXRlZCA/ICcjZmY2YjhhJyA6ICcjZmZlNTk0Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGVsZW1ldHJ5SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGxibDogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZGY4YycsXG4gICAgICBzdHJva2U6ICcjMTYwMzBhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuICAgIGNvbnN0IHZhbDogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBzdHJva2U6ICcjMTYwMzBhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuXG4gICAgdGhpcy5zdGFtaW5hTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdSVU5ORVIgU1RBTUlOQScsIGxibCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuc3RhbWluYVZhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc5MCUnLCB2YWwpLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLm8yTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdPWFlHRU4gKE8yKSBTVVBQTFknLCB7IC4uLmxibCwgY29sb3I6ICcjN2VmNmZmJyB9KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5vMlZhbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc5NSUnLCB2YWwpLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLmxhY3RpY0xhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTEFDVElDIEFDSUQnLCB7IC4uLmxibCwgY29sb3I6ICcjZmY3YmUyJyB9KS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5sYWN0aWNWYWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnMCUnLCB2YWwpLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLmF0cFJhdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBVFAgT1VUUFVUOiAzNi9zXFxuREVNQU5EOiAyOC9zJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlODljJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMub3ZlcmxvYWRCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNTJiOCcsXG4gICAgICAgIHN0cm9rZTogJyMxNjAzMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMDAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5jb2FjaFRpcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0Flcm9iaWM6IH4zNiBBVFAgc3RlYWR5LlxcblN3aXRjaCB0byBBbmFlcm9iaWMgaW4gc3ByaW50cyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyZDlkMCcsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMTAgfSxcbiAgICAgICAgbGluZVNwYWNpbmc6IDMsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPdmVybGF5Q29udGFpbmVyKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIFRvcCBTdGFkaXVtIFRyYWNrIFN0cmlwXG4gICAgdGhpcy50cmFja1RpbGUuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZShMLncsIEwudG9wSCk7XG4gICAgY29uc3QgdHJhY2tUZXggPSB0aGlzLnRleHR1cmVzLmdldCgndHJhY2tfc3RhZGl1bV9iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgdHJhY2tTY2FsZVkgPSBMLnRvcEggLyAodHJhY2tUZXguaGVpZ2h0IHx8IDEwMjQpO1xuICAgIHRoaXMudHJhY2tUaWxlLnNldFRpbGVTY2FsZSh0cmFja1NjYWxlWSwgdHJhY2tTY2FsZVkpO1xuXG4gICAgLy8gUG9zaXRpb24gU3ByaW50ZXIgb24gdGhlIG5lb24gdHJhY2sgbGFuZVxuICAgIGNvbnN0IHRhcmdldEJvZHlIID0gTWF0aC5tYXgoNDYsIEwudG9wSCAqIDAuNDQpO1xuICAgIGNvbnN0IHJ1bm5lclNjYWxlID0gdGFyZ2V0Qm9keUggLyBNYXRoLm1heCgxMjAsIHRoaXMuc3ByaW50ZXJDb250ZW50SGVpZ2h0KTtcbiAgICBjb25zdCBydW5uZXJYID0gTWF0aC5yb3VuZChMLncgKiAwLjIyKTtcbiAgICBjb25zdCBydW5uZXJZID0gTWF0aC5yb3VuZChMLnRvcEggKiAwLjkxKTtcbiAgICB0aGlzLnNwcmludGVyLnNldFBvc2l0aW9uKHJ1bm5lclgsIHJ1bm5lclkpLnNldFNjYWxlKHJ1bm5lclNjYWxlKTtcbiAgICB0aGlzLnNwcmludGVyQWZ0ZXJpbWFnZS5zZXRQb3NpdGlvbihydW5uZXJYIC0gMTgsIHJ1bm5lclkpLnNldFNjYWxlKHJ1bm5lclNjYWxlKTtcblxuICAgIC8vIExvd2VyIENlbGx1bGFyIEVuZ2luZSBSb29tIEJhY2tncm91bmRcbiAgICB0aGlzLmVuZ2luZUJnLnNldFBvc2l0aW9uKDAsIEwuZW5naW5lWSkuc2V0RGlzcGxheVNpemUoTC53LCBMLmVuZ2luZUgpO1xuXG4gICAgLy8gRW5naW5lIE5vZGVzXG4gICAgY29uc3QgdmFsdmVTY2FsZSA9IDAuMzQgKiBMLm5vZGVTY2FsZTtcbiAgICB0aGlzLmdsdWNvc2VWYWx2ZS5zZXRQb3NpdGlvbihMLmdsdWNvc2VQb3MueCwgTC5nbHVjb3NlUG9zLnkpLnNldFNjYWxlKHZhbHZlU2NhbGUpO1xuICAgIHRoaXMub3h5Z2VuVmFsdmUuc2V0UG9zaXRpb24oTC5veHlnZW5Qb3MueCwgTC5veHlnZW5Qb3MueSkuc2V0U2NhbGUodmFsdmVTY2FsZSk7XG5cbiAgICBjb25zdCByZWFjdG9yU2NhbGUgPSAwLjI5ICogTC5ub2RlU2NhbGU7XG4gICAgY29uc3QgdHVyYmluZVNjYWxlID0gMC4zNCAqIEwubm9kZVNjYWxlO1xuICAgIHRoaXMua3JlYnNSb3Rvci5zZXRQb3NpdGlvbihMLmtyZWJzUG9zLngsIEwua3JlYnNQb3MueSkuc2V0U2NhbGUocmVhY3RvclNjYWxlKTtcbiAgICB0aGlzLmF0cFR1cmJpbmUuc2V0UG9zaXRpb24oTC50dXJiaW5lUG9zLngsIEwudHVyYmluZVBvcy55KS5zZXRTY2FsZSh0dXJiaW5lU2NhbGUpO1xuICAgIHRoaXMuZmVybWVudENoYW1iZXIuc2V0UG9zaXRpb24oTC5mZXJtZW50UG9zLngsIEwuZmVybWVudFBvcy55KS5zZXRTY2FsZShyZWFjdG9yU2NhbGUgKiAxLjA1KTtcblxuICAgIGNvbnN0IGxhYmVsRnMgPSBMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCc7XG4gICAgY29uc3QgdmFsdmVPZmZzZXQgPSBNYXRoLnJvdW5kKDQ2ICogTC5ub2RlU2NhbGUgKyAxMCk7XG5cbiAgICAvLyBHbHVjb3NlIGNvbnRyb2xzXG4gICAgdGhpcy5nbHVjb3NlTGFiZWwuc2V0Rm9udFNpemUobGFiZWxGcykuc2V0UG9zaXRpb24oTC5nbHVjb3NlUG9zLngsIEwuZ2x1Y29zZVBvcy55IC0gdmFsdmVPZmZzZXQpO1xuICAgIHRoaXMuZ2x1Y29zZVZhbFRleHQuc2V0UG9zaXRpb24oTC5nbHVjb3NlUG9zLngsIEwuZ2x1Y29zZVBvcy55ICsgdmFsdmVPZmZzZXQgKiAwLjgyKTtcbiAgICBjb25zdCBidG5PZmZYID0gTWF0aC5yb3VuZCg1MiAqIEwubm9kZVNjYWxlICsgMTgpO1xuICAgIHRoaXMuZ2x1Y29zZU1pbnVzQnRuLnNldFBvc2l0aW9uKEwuZ2x1Y29zZVBvcy54IC0gYnRuT2ZmWCwgTC5nbHVjb3NlUG9zLnkpO1xuICAgIHRoaXMuZ2x1Y29zZVBsdXNCdG4uc2V0UG9zaXRpb24oTC5nbHVjb3NlUG9zLnggKyBidG5PZmZYLCBMLmdsdWNvc2VQb3MueSk7XG4gICAgdGhpcy5nbHVjb3NlU2xpZGVyWm9uZS5zZXRQb3NpdGlvbihMLmdsdWNvc2VQb3MueCwgTC5nbHVjb3NlUG9zLnkgKyB2YWx2ZU9mZnNldCAqIDAuODIpLnNldFNpemUoMTI4LCA0NCk7XG5cbiAgICAvLyBPeHlnZW4gY29udHJvbHNcbiAgICB0aGlzLm94eWdlbkxhYmVsLnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKEwub3h5Z2VuUG9zLngsIEwub3h5Z2VuUG9zLnkgLSB2YWx2ZU9mZnNldCk7XG4gICAgdGhpcy5veHlnZW5WYWxUZXh0LnNldFBvc2l0aW9uKEwub3h5Z2VuUG9zLngsIEwub3h5Z2VuUG9zLnkgKyB2YWx2ZU9mZnNldCAqIDAuODIpO1xuICAgIHRoaXMub3h5Z2VuTWludXNCdG4uc2V0UG9zaXRpb24oTC5veHlnZW5Qb3MueCAtIGJ0bk9mZlgsIEwub3h5Z2VuUG9zLnkpO1xuICAgIHRoaXMub3h5Z2VuUGx1c0J0bi5zZXRQb3NpdGlvbihMLm94eWdlblBvcy54ICsgYnRuT2ZmWCwgTC5veHlnZW5Qb3MueSk7XG4gICAgdGhpcy5veHlnZW5TbGlkZXJab25lLnNldFBvc2l0aW9uKEwub3h5Z2VuUG9zLngsIEwub3h5Z2VuUG9zLnkgKyB2YWx2ZU9mZnNldCAqIDAuODIpLnNldFNpemUoMTI4LCA0NCk7XG5cbiAgICAvLyBQYXRod2F5IERpdmVydGVyIFN3aXRjaFxuICAgIGNvbnN0IHN3VyA9IE1hdGgucm91bmQoTC5jb21wYWN0ID8gMTM2IDogMTY0KTtcbiAgICBjb25zdCBzd0ggPSBNYXRoLnJvdW5kKEwuY29tcGFjdCA/IDc0IDogODgpO1xuICAgIHRoaXMuZ2x5Y29seXNpc0xhYmVsLnNldFBvc2l0aW9uKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmdseWNvbHlzaXNQb3MueSAtIHN3SCAvIDIgLSAxMik7XG4gICAgdGhpcy5wYXRod2F5VGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmdseWNvbHlzaXNQb3MueSAtIDEwKTtcbiAgICB0aGlzLnBhdGh3YXlTdWJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmdseWNvbHlzaXNQb3MueSArIDE2KTtcbiAgICB0aGlzLnBhdGh3YXlTd2l0Y2hab25lLnNldFBvc2l0aW9uKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmdseWNvbHlzaXNQb3MueSkuc2V0U2l6ZShzd1csIHN3SCk7XG5cbiAgICAvLyBSZWFjdG9yIGxhYmVsc1xuICAgIGNvbnN0IHJPZmYgPSBNYXRoLnJvdW5kKDY4ICogTC5ub2RlU2NhbGUgKyAxMCk7XG4gICAgdGhpcy5rcmVic0xhYmVsLnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKEwua3JlYnNQb3MueCwgTC5rcmVic1Bvcy55ICsgck9mZik7XG4gICAgdGhpcy50dXJiaW5lTGFiZWwuc2V0Rm9udFNpemUobGFiZWxGcykuc2V0UG9zaXRpb24oTC50dXJiaW5lUG9zLngsIEwudHVyYmluZVBvcy55ICsgck9mZiArIDYpO1xuICAgIHRoaXMuZmVybWVudExhYmVsLnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKEwuZmVybWVudFBvcy54LCBMLmZlcm1lbnRQb3MueSArIHJPZmYgKyA0KTtcblxuICAgIC8vIFRvcCBIVUQgcG9zaXRpb25pbmcgKGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgbWVudSBvbiBtb2JpbGUpXG4gICAgY29uc3QgbGVmdFNhZmUgPSBMLmNvbXBhY3QgPyA1OCA6IDE4O1xuICAgIGNvbnN0IGh1ZFkgPSAxMDtcbiAgICBjb25zdCBodWRGcyA9IEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JztcbiAgICB0aGlzLmh1ZFJvdW5kVGV4dC5zZXRGb250U2l6ZShodWRGcykuc2V0UG9zaXRpb24obGVmdFNhZmUsIGh1ZFkpO1xuICAgIHRoaXMuaHVkRGlzdFRleHQuc2V0Rm9udFNpemUoaHVkRnMpLnNldFBvc2l0aW9uKGxlZnRTYWZlLCBodWRZICsgKEwuY29tcGFjdCA/IDE4IDogMjIpKTtcbiAgICB0aGlzLmh1ZFpvbmVCYWRnZS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpLnNldFBvc2l0aW9uKEwudyAqIDAuNSwgaHVkWSk7XG5cbiAgICBjb25zdCByaWdodEh1ZFggPSBMLncgLSA3NDtcbiAgICB0aGlzLmh1ZFRpbWVUZXh0LnNldEZvbnRTaXplKGh1ZEZzKS5zZXRPcmlnaW4oMSwgMCkuc2V0UG9zaXRpb24ocmlnaHRIdWRYLCBodWRZKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShodWRGcykuc2V0T3JpZ2luKDEsIDApLnNldFBvc2l0aW9uKHJpZ2h0SHVkWCwgaHVkWSArIChMLmNvbXBhY3QgPyAxOCA6IDIyKSk7XG4gICAgdGhpcy5odWRBdHBCYW5rVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGh1ZEZzKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0UG9zaXRpb24oTC53ICogMC41LCBodWRZICsgKEwuY29tcGFjdCA/IDE3IDogMjEpKTtcblxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihMLncgLSAzNCwgaHVkWSArIDIwKTtcblxuICAgIC8vIFN0YXR1cyBCYW5uZXIgKGNlbnRlcmVkIG92ZXIgZW5naW5lIHJvb20sIGNsZWFyIG9mIHJpZ2h0IHRlbGVtZXRyeSBwYW5lbClcbiAgICBjb25zdCBiYW5uZXJDZW50ZXJYID0gTWF0aC5yb3VuZChMLnRlbGVtZXRyeVggKiAwLjUpO1xuICAgIGNvbnN0IGJhbm5lclcgPSBNYXRoLm1heCgyNDAsIE1hdGgubWluKEwudGVsZW1ldHJ5WCAtIDIwLCA1MDApKTtcbiAgICB0aGlzLmJhbm5lckJnLnNldFBvc2l0aW9uKGJhbm5lckNlbnRlclgsIEwudG9wSCArIDIwKS5zZXRTaXplKGJhbm5lclcsIDI4KTtcbiAgICB0aGlzLmJhbm5lclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oYmFubmVyQ2VudGVyWCwgTC50b3BIICsgMjApO1xuXG4gICAgLy8gUmlnaHQgVGVsZW1ldHJ5IFBhbmVsXG4gICAgY29uc3QgdHggPSBMLnRlbGVtZXRyeVggKyAxMjtcbiAgICBjb25zdCB0eFJpZ2h0ID0gTC50ZWxlbWV0cnlYICsgTC50ZWxlbWV0cnlXIC0gMTI7XG4gICAgY29uc3QgdHkgPSBMLmVuZ2luZVkgKyAoTC5jb21wYWN0ID8gMTYgOiAyNCk7XG4gICAgY29uc3Qgc3RlcCA9IEwuY29tcGFjdCA/IDQ0IDogNjA7XG5cbiAgICB0aGlzLnN0YW1pbmFMYWJlbC5zZXRGb250U2l6ZShsYWJlbEZzKS5zZXRQb3NpdGlvbih0eCwgdHkpO1xuICAgIHRoaXMuc3RhbWluYVZhbFRleHQuc2V0Rm9udFNpemUobGFiZWxGcykuc2V0UG9zaXRpb24odHhSaWdodCwgdHkpO1xuXG4gICAgdGhpcy5vMkxhYmVsLnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKHR4LCB0eSArIHN0ZXApO1xuICAgIHRoaXMubzJWYWxUZXh0LnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKHR4UmlnaHQsIHR5ICsgc3RlcCk7XG5cbiAgICB0aGlzLmxhY3RpY0xhYmVsLnNldEZvbnRTaXplKGxhYmVsRnMpLnNldFBvc2l0aW9uKHR4LCB0eSArIHN0ZXAgKiAyKTtcbiAgICB0aGlzLmxhY3RpY1ZhbFRleHQuc2V0Rm9udFNpemUobGFiZWxGcykuc2V0UG9zaXRpb24odHhSaWdodCwgdHkgKyBzdGVwICogMik7XG5cbiAgICBjb25zdCBpbmZvWSA9IHR5ICsgc3RlcCAqIDMgKyA0O1xuICAgIHRoaXMuYXRwUmF0ZVRleHQuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKS5zZXRQb3NpdGlvbih0eCwgaW5mb1kpO1xuICAgIHRoaXMub3ZlcmxvYWRCYWRnZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChMLnRlbGVtZXRyeVcgLSAyNClcbiAgICAgIC5zZXRQb3NpdGlvbih0eCwgaW5mb1kgKyAoTC5jb21wYWN0ID8gNTQgOiA2OCkpO1xuICAgIHRoaXMuY29hY2hUaXBUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzExcHgnIDogJzEycHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoTC50ZWxlbWV0cnlXIC0gMjQpXG4gICAgICAuc2V0UG9zaXRpb24odHgsIEwuZW5naW5lWSArIEwuZW5naW5lSCAtIChMLmNvbXBhY3QgPyA0MCA6IDU2KSk7XG5cbiAgICAvLyBSZS1jZW50ZXIgb3ZlcmxheSBpZiB2aXNpYmxlXG4gICAgaWYgKHRoaXMuYWN0aXZlT3ZlcmxheVNjcmVlbikge1xuICAgICAgY29uc3QgY3VycmVudCA9IHRoaXMuYWN0aXZlT3ZlcmxheVNjcmVlbjtcbiAgICAgIHRoaXMuYWN0aXZlT3ZlcmxheVNjcmVlbiA9ICcnO1xuICAgICAgdGhpcy5zeW5jT3ZlcmxheShjdXJyZW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgb3Iga2V5IGludGVyYWN0aW9uXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSYWNlKDEpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlUGF0aHdheSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ3VwZ3JhZGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSYWNlKHRoaXMuc2ltU3RhdGUucm91bmQgKyAxKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UmFjZSh0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IHRoaXMuc2ltU3RhdGUucm91bmQgOiAxKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1JhY2UoMSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAndXBncmFkZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1JhY2UodGhpcy5zaW1TdGF0ZS5yb3VuZCArIDEpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSYWNlKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInID8gdGhpcy5zaW1TdGF0ZS5yb3VuZCA6IDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAga2Iub24oJ2tleWRvd24tT05FJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3dpdGNoUGF0aHdheSgnYWVyb2JpYycpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnN3aXRjaFBhdGh3YXkoJ2FuYWVyb2JpYycpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVcnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hZGp1c3RHbHVjb3NlKDAuMTUpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVMnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hZGp1c3RHbHVjb3NlKC0wLjE1KTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuYWRqdXN0T3h5Z2VuKDAuMTUpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hZGp1c3RPeHlnZW4oLTAuMTUpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuYWRqdXN0T3h5Z2VuKDAuMTUpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5hZGp1c3RPeHlnZW4oLTAuMTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1TdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMuZmluZCgocCkgPT4gcCAmJiBwLmNvbm5lY3RlZCk7XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGJ0blByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkKTtcbiAgICBpZiAoYnRuUHJlc3NlZCAmJiAhdGhpcy5sYXN0R2FtZXBhZFRvZ2dsZSkge1xuICAgICAgdGhpcy50b2dnbGVQYXRod2F5KCk7XG4gICAgfVxuICAgIHRoaXMubGFzdEdhbWVwYWRUb2dnbGUgPSBidG5QcmVzc2VkO1xuXG4gICAgY29uc3QgbHkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgIGNvbnN0IHJ5ID0gcGFkLmF4ZXNbM10gPz8gMDtcbiAgICBpZiAoTWF0aC5hYnMobHkpID4gMC4yNSkge1xuICAgICAgdGhpcy5zaW1TdGF0ZS5nbHVjb3NlRmxvdyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltU3RhdGUuZ2x1Y29zZUZsb3cgLSBseSAqIGR0ICogMC43LCAwLjEsIDEuMCk7XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyhyeSkgPiAwLjI1KSB7XG4gICAgICB0aGlzLnNpbVN0YXRlLm94eWdlbkZsb3cgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNpbVN0YXRlLm94eWdlbkZsb3cgLSByeSAqIGR0ICogMC43LCAwLjEsIDEuMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RHbHVjb3NlKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVN0YXRlLmdsdWNvc2VGbG93ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLnJvdW5kKCh0aGlzLnNpbVN0YXRlLmdsdWNvc2VGbG93ICsgZGVsdGEpICogMjApIC8gMjAsXG4gICAgICAwLjEsXG4gICAgICAxLjBcbiAgICApO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KCd2YWx2ZV9jbGljaycsIDAuOTUgKyB0aGlzLnNpbVN0YXRlLmdsdWNvc2VGbG93ICogMC4yKTtcbiAgICB2aWJyYXRlU2hvcnQoMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RPeHlnZW4oZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltU3RhdGUub3h5Z2VuRmxvdyA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5yb3VuZCgodGhpcy5zaW1TdGF0ZS5veHlnZW5GbG93ICsgZGVsdGEpICogMjApIC8gMjAsXG4gICAgICAwLjEsXG4gICAgICAxLjBcbiAgICApO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KCd2YWx2ZV9jbGljaycsIDEuMDUgKyB0aGlzLnNpbVN0YXRlLm94eWdlbkZsb3cgKiAwLjIpO1xuICAgIHZpYnJhdGVTaG9ydCgxMCk7XG4gIH1cblxuICBwcml2YXRlIHNldEdsdWNvc2VGcm9tUG9pbnRlcihwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5sYXlvdXQuZ2x1Y29zZVBvcy54IC0gNTY7XG4gICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHB0ci54IC0gbGVmdCkgLyAxMTIsIDAuMSwgMS4wKTtcbiAgICB0aGlzLnNpbVN0YXRlLmdsdWNvc2VGbG93ID0gcGN0O1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRPeHlnZW5Gcm9tUG9pbnRlcihwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5sYXlvdXQub3h5Z2VuUG9zLnggLSA1NjtcbiAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCgocHRyLnggLSBsZWZ0KSAvIDExMiwgMC4xLCAxLjApO1xuICAgIHRoaXMuc2ltU3RhdGUub3h5Z2VuRmxvdyA9IHBjdDtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlUGF0aHdheSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0OiBQYXRod2F5TW9kZSA9IHRoaXMuc2ltU3RhdGUucGF0aHdheSA9PT0gJ2Flcm9iaWMnID8gJ2FuYWVyb2JpYycgOiAnYWVyb2JpYyc7XG4gICAgdGhpcy5zd2l0Y2hQYXRod2F5KG5leHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2l0Y2hQYXRod2F5KG1vZGU6IFBhdGh3YXlNb2RlKTogdm9pZCB7XG4gICAgaWYgKHNldFBhdGh3YXlNb2RlKHRoaXMuc2ltU3RhdGUsIG1vZGUpKSB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCgndmFsdmVfY2xpY2snLCBtb2RlID09PSAnYW5hZXJvYmljJyA/IDEuMjUgOiAwLjkpO1xuICAgICAgdmlicmF0ZVNob3J0KDE1KTtcbiAgICAgIHRoaXMuc2ltU3RhdGUuc3RhdHVzQmFubmVyID1cbiAgICAgICAgbW9kZSA9PT0gJ2Flcm9iaWMnXG4gICAgICAgICAgPyAnQUVST0JJQyBNT0RFOiBLUkVCUyArIEVUQyAofjM2IEFUUCBcdTAwQjcgQ0xFQVJTIExBQ1RJQyBBQ0lEKSdcbiAgICAgICAgICA6ICdBTkFFUk9CSUMgRkVSTUVOVEFUSU9OOiAyIEFUUCBSQVBJRCBCVVJTVCAoK0xBQ1RJQyBBQ0lEISknO1xuICAgICAgdGhpcy5zaW1TdGF0ZS5zdGF0dXNCYW5uZXJUaW1lciA9IDIuMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TmV3UmFjZShyb3VuZE51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngoJ3ZhbHZlX2NsaWNrJywgMS4xKTtcbiAgICBzdGFydFJvdW5kU3RhdGUodGhpcy5zaW1TdGF0ZSwgcm91bmROdW0pO1xuICAgIHRoaXMuc2F2ZVByb2dyZXNzKCk7XG4gICAgdGhpcy5zeW5jT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZSA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzY2VuZS5zaW1TdGF0ZS5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNjZW5lLnNpbVN0YXRlLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCAzIC0gc2NlbmUuc2ltU3RhdGUub3ZlcmxvYWRDb3VudCksXG4gICAgICAgICAgcm91bmQ6IHNjZW5lLnNpbVN0YXRlLnJvdW5kLFxuICAgICAgICAgIGRpc3RhbmNlOiBNYXRoLnJvdW5kKHNjZW5lLnNpbVN0YXRlLmRpc3RhbmNlKSxcbiAgICAgICAgICB0YXJnZXREaXN0YW5jZTogc2NlbmUuc2ltU3RhdGUudGFyZ2V0RGlzdGFuY2UsXG4gICAgICAgICAgcGF0aHdheTogc2NlbmUuc2ltU3RhdGUucGF0aHdheSxcbiAgICAgICAgICBnbHVjb3NlRmxvdzogTnVtYmVyKHNjZW5lLnNpbVN0YXRlLmdsdWNvc2VGbG93LnRvRml4ZWQoMikpLFxuICAgICAgICAgIG94eWdlbkZsb3c6IE51bWJlcihzY2VuZS5zaW1TdGF0ZS5veHlnZW5GbG93LnRvRml4ZWQoMikpLFxuICAgICAgICAgIHN0YW1pbmE6IE1hdGgucm91bmQoc2NlbmUuc2ltU3RhdGUuc3RhbWluYSksXG4gICAgICAgICAgbGFjdGljQWNpZDogTWF0aC5yb3VuZChzY2VuZS5zaW1TdGF0ZS5sYWN0aWNBY2lkKSxcbiAgICAgICAgICBhdHBDcmVkaXRzOiBNYXRoLmZsb29yKHNjZW5lLnNpbVN0YXRlLmF0cENyZWRpdHMpLFxuICAgICAgICAgIG92ZXJsb2FkQ291bnQ6IHNjZW5lLnNpbVN0YXRlLm92ZXJsb2FkQ291bnQsXG4gICAgICAgICAgdXBncmFkZXM6IHsgLi4uc2NlbmUuc2ltU3RhdGUudXBncmFkZXMgfSxcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IE1hdGgucm91bmQoc2NlbmUuc3ByaW50ZXI/LnggPz8gMCksXG4gICAgICAgICAgICB5OiBNYXRoLnJvdW5kKHNjZW5lLnNwcmludGVyPy55ID8/IDApLFxuICAgICAgICAgICAgc3BlZWQ6IE51bWJlcihzY2VuZS5zaW1TdGF0ZS5ydW5uZXJTcGVlZC50b0ZpeGVkKDEpKSxcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNjZW5lLmFkdmFuY2VGcmFtZShzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZXRQYXRod2F5KG1vZGU6IFBhdGh3YXlNb2RlKSB7XG4gICAgICAgIHNjZW5lLnN3aXRjaFBhdGh3YXkobW9kZSk7XG4gICAgICB9LFxuICAgICAgc2V0Rmxvd3MoZ2x1Y29zZTogbnVtYmVyLCBveHlnZW46IG51bWJlcikge1xuICAgICAgICBzY2VuZS5zaW1TdGF0ZS5nbHVjb3NlRmxvdyA9IFBoYXNlci5NYXRoLkNsYW1wKGdsdWNvc2UsIDAuMSwgMS4wKTtcbiAgICAgICAgc2NlbmUuc2ltU3RhdGUub3h5Z2VuRmxvdyA9IFBoYXNlci5NYXRoLkNsYW1wKG94eWdlbiwgMC4xLCAxLjApO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJPdmVybG9hZEZvclRlc3QoKSB7XG4gICAgICAgIHRyaWdnZXJMYWN0aWNPdmVybG9hZChzY2VuZS5zaW1TdGF0ZSk7XG4gICAgICAgIHNjZW5lLm9uT3ZlcmxvYWRFZmZlY3RzKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG9uT3ZlcmxvYWRFZmZlY3RzKCk6IHZvaWQge1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KCdzdHVtYmxlX2FsYXJtJyk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngoJ3N0YWRpdW1fcm9hcicsIDEuMDgpO1xuICAgIHZpYnJhdGVTaG9ydCgzNSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwOCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA4KTtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoZHQpO1xuICAgIHRoaXMuYWR2YW5jZUZyYW1lKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUZyYW1lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW1TdGF0ZTtcbiAgICBjb25zdCBicG0gPSBzLnN1cmdlQWN0aXZlID8gMTQ4IDogMTI4O1xuICAgIHRoaXMuYmVhdFBoYXNlICs9IGR0ICogKGJwbSAvIDYwKSAqIE1hdGguUEkgKiAyO1xuXG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGV2ID0gc3RlcFNpbXVsYXRpb24ocywgZHQpO1xuICAgICAgaWYgKGV2Lm92ZXJsb2FkVHJpZ2dlcmVkKSB7XG4gICAgICAgIHRoaXMub25PdmVybG9hZEVmZmVjdHMoKTtcbiAgICAgIH1cbiAgICAgIGlmIChldi5zdXJnZVN0YXJ0ZWQpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngoJ3N0YWRpdW1fcm9hcicpO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmF0cEJ1cnN0KSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KCdhdHBfY2hpbWUnLCAwLjk1ICsgTWF0aC5yYW5kb20oKSAqIDAuMik7XG4gICAgICB9XG4gICAgICBpZiAoZXYucm91bmRGaW5pc2hlZCkge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCgncm91bmRfY2xlYXInKTtcbiAgICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgICAgdGhpcy5zeW5jT3ZlcmxheSgpO1xuICAgICAgfSBlbHNlIGlmIChldi5yb3VuZEZhaWxlZCkge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCgnc3R1bWJsZV9hbGFybScsIDAuODUpO1xuICAgICAgICB0aGlzLnNhdmVQcm9ncmVzcygpO1xuICAgICAgICB0aGlzLnN5bmNPdmVybGF5KCk7XG4gICAgICB9XG4gICAgICBzb3VuZE1hbmFnZXIuc2V0QmdtSW50ZW5zaXR5KHMuc3VyZ2VBY3RpdmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgaWRsZSBhbmltYXRpb24gb24gdGl0bGUvdXBncmFkZSBzY3JlZW5zXG4gICAgICBzLnJ1bm5lclNwZWVkID0gMjg7XG4gICAgICBzLmF0cE91dHB1dFJhdGUgPSAyNDtcbiAgICAgIHMuY3Jvd2RFeGNpdGVtZW50ID0gMC4yNSArIDAuMSAqIE1hdGguc2luKHRoaXMuYmVhdFBoYXNlICogMC41KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVRyYWNrQW5kU3ByaW50ZXIoZHQpO1xuICAgIHRoaXMudXBkYXRlRW5naW5lTWFjaGluZXJ5KGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gICAgdGhpcy5yZW5kZXJQaXBlbGluZXNBbmRQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnJlbmRlckh1ZEFuZFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUcmFja0FuZFNwcmludGVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW1TdGF0ZTtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBTY3JvbGwgc3ludGh3YXZlIHRyYWNrIHByb3BvcnRpb25hbGx5IHRvIHJ1bm5lciBzcGVlZFxuICAgIHRoaXMudHJhY2tUaWxlLnRpbGVQb3NpdGlvblggKz0gcy5ydW5uZXJTcGVlZCAqIGR0ICogOS41O1xuXG4gICAgLy8gQW5pbWF0ZSBzcHJpbnRlciBtb3Rpb25cbiAgICBjb25zdCBiYXNlWSA9IE1hdGgucm91bmQoTC50b3BIICogMC44OCk7XG4gICAgY29uc3Qgc3RyaWRlQm9iID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5iZWF0UGhhc2UgKiAxLjQpKSAqIChzLnN0dW1ibGVUaW1lciA+IDAgPyAxLjUgOiA1KTtcbiAgICBjb25zdCBydW5uZXJUYXJnZXRYID0gTWF0aC5yb3VuZChcbiAgICAgIEwudyAqIChzLmFjaWRCb29zdFRpbWVyID4gMCA/IDAuMzQgOiBzLnN0dW1ibGVUaW1lciA+IDAgPyAwLjE2IDogcy5zdXJnZUFjdGl2ZSA/IDAuMjggOiAwLjIyKVxuICAgICk7XG4gICAgdGhpcy5zcHJpbnRlci54ICs9IChydW5uZXJUYXJnZXRYIC0gdGhpcy5zcHJpbnRlci54KSAqIE1hdGgubWluKDEsIGR0ICogNik7XG4gICAgdGhpcy5zcHJpbnRlci55ID0gYmFzZVkgLSBzdHJpZGVCb2I7XG5cbiAgICBpZiAodGhpcy5oYXNTcHJpbnRlckFuaW0gJiYgdGhpcy5zcHJpbnRlci5hbmltcykge1xuICAgICAgdGhpcy5zcHJpbnRlci5hbmltcy50aW1lU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChzLnJ1bm5lclNwZWVkIC8gNDAsIDAuNDUsIDIuMSk7XG4gICAgfVxuXG4gICAgaWYgKHMuc3R1bWJsZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zcHJpbnRlci5zZXRSb3RhdGlvbigtMC4yOCArIE1hdGguc2luKHRoaXMuYmVhdFBoYXNlICogNCkgKiAwLjE2KTtcbiAgICAgIHRoaXMuc3ByaW50ZXIuc2V0VGludCgweGZmNTI3Nyk7XG4gICAgICB0aGlzLnNwcmludGVyQWZ0ZXJpbWFnZS5zZXRBbHBoYSgwKTtcbiAgICB9IGVsc2UgaWYgKHMuYWNpZEJvb3N0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNwcmludGVyLnNldFJvdGF0aW9uKDAuMTQpO1xuICAgICAgdGhpcy5zcHJpbnRlci5zZXRUaW50KDB4ZmY2NmYwKTtcbiAgICAgIHRoaXMuc3ByaW50ZXJBZnRlcmltYWdlXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnNwcmludGVyLnggLSAyNCwgdGhpcy5zcHJpbnRlci55KVxuICAgICAgICAuc2V0QWxwaGEoMC41NSlcbiAgICAgICAgLnNldFRpbnQoMHhmZjMzY2MpO1xuICAgIH0gZWxzZSBpZiAocy5zdXJnZUFjdGl2ZSkge1xuICAgICAgdGhpcy5zcHJpbnRlci5zZXRSb3RhdGlvbigwLjA4KTtcbiAgICAgIHRoaXMuc3ByaW50ZXIuY2xlYXJUaW50KCk7XG4gICAgICB0aGlzLnNwcmludGVyQWZ0ZXJpbWFnZVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5zcHJpbnRlci54IC0gMTYsIHRoaXMuc3ByaW50ZXIueSlcbiAgICAgICAgLnNldEFscGhhKDAuMzUpXG4gICAgICAgIC5zZXRUaW50KDB4ZmZkNzRhKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcHJpbnRlci5zZXRSb3RhdGlvbigwLjAyKTtcbiAgICAgIHRoaXMuc3ByaW50ZXIuY2xlYXJUaW50KCk7XG4gICAgICB0aGlzLnNwcmludGVyQWZ0ZXJpbWFnZS5zZXRBbHBoYSgwKTtcbiAgICB9XG5cbiAgICAvLyBTdGFkaXVtIEdyYW5kc3RhbmRzIHJvYXIgJiBwdWxzaW5nIHN5bnRod2F2ZSBmbGFzaCBsaWdodHNcbiAgICB0aGlzLnRyYWNrQ3Jvd2RPdmVybGF5LmNsZWFyKCk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmJlYXRQaGFzZSk7XG4gICAgaWYgKHMuY3Jvd2RFeGNpdGVtZW50ID4gMC4zNSkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gKHMuY3Jvd2RFeGNpdGVtZW50IC0gMC4zNSkgLyAwLjY1O1xuICAgICAgY29uc3QgZmxhc2hDb2xvciA9IHMuYWNpZEJvb3N0VGltZXIgPiAwID8gMHhmZjQ0ZGMgOiAweGZmZDc1NDtcbiAgICAgIHRoaXMudHJhY2tDcm93ZE92ZXJsYXkuZmlsbFN0eWxlKGZsYXNoQ29sb3IsIGludGVuc2l0eSAqICgwLjEyICsgMC4xICogcHVsc2UpKTtcbiAgICAgIHRoaXMudHJhY2tDcm93ZE92ZXJsYXkuZmlsbFJlY3QoMCwgMCwgTC53LCBMLnRvcEggKiAwLjU4KTtcblxuICAgICAgLy8gQ2hlZXJpbmcgY3Jvd2QgZmxhc2ggc3BhcmtsZXMgaW4gdGhlIGdyYW5kc3RhbmRzXG4gICAgICBjb25zdCBjb3VudCA9IE1hdGguZmxvb3IoOCArIGludGVuc2l0eSAqIDE4KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBzZWVkID0gaSAqIDk3LjMgKyBNYXRoLmZsb29yKHRoaXMuYmVhdFBoYXNlICogMikgKiAxOS4xO1xuICAgICAgICBjb25zdCBjeCA9ICgoTWF0aC5zaW4oc2VlZCkgKiAwLjUgKyAwLjUpICogTC53KTtcbiAgICAgICAgY29uc3QgY3kgPSBMLnRvcEggKiAoMC4xNSArICgoTWF0aC5jb3Moc2VlZCAqIDEuNykgKiAwLjUgKyAwLjUpICogMC4zNikpO1xuICAgICAgICB0aGlzLnRyYWNrQ3Jvd2RPdmVybGF5LmZpbGxTdHlsZShpICUgMiA9PT0gMCA/IDB4ZmZmMGE4IDogMHhmZjY2ZTAsIDAuNzUgKiBpbnRlbnNpdHkpO1xuICAgICAgICB0aGlzLnRyYWNrQ3Jvd2RPdmVybGF5LmZpbGxDaXJjbGUoY3gsIGN5LCAyLjIgKyBwdWxzZSAqIDEuOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTmVvbiBzeW50aHdhdmUgZGl2aWRlciBsaW5lIGJldHdlZW4gVHJhY2sgYW5kIENlbGx1bGFyIEVuZ2luZSBSb29tXG4gICAgdGhpcy50cmFja0Nyb3dkT3ZlcmxheS5saW5lU3R5bGUoMywgcy5zdXJnZUFjdGl2ZSA/IDB4ZmZkODRkIDogMHhkOTM2NmEsIDAuOTUpO1xuICAgIHRoaXMudHJhY2tDcm93ZE92ZXJsYXkubGluZUJldHdlZW4oMCwgTC50b3BIIC0gMSwgTC53LCBMLnRvcEggLSAxKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW5naW5lTWFjaGluZXJ5KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zaW1TdGF0ZTtcbiAgICBjb25zdCBpc0Flcm9iaWMgPSBzLnBhdGh3YXkgPT09ICdhZXJvYmljJztcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmJlYXRQaGFzZSkgKiAwLjAzNTtcblxuICAgIC8vIFJvdGF0ZSB2YWx2ZXMgdG8gcmVmbGVjdCBmbG93IHNldHRpbmdcbiAgICBjb25zdCB0YXJnZXRHbHVBbmdsZSA9IChzLmdsdWNvc2VGbG93IC0gMC4xKSAqIE1hdGguUEkgKiAxLjQ7XG4gICAgY29uc3QgdGFyZ2V0TzJBbmdsZSA9IChzLm94eWdlbkZsb3cgLSAwLjEpICogTWF0aC5QSSAqIDEuNDtcbiAgICB0aGlzLmdsdWNvc2VWYWx2ZS5yb3RhdGlvbiArPSAodGFyZ2V0R2x1QW5nbGUgLSB0aGlzLmdsdWNvc2VWYWx2ZS5yb3RhdGlvbikgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgIHRoaXMub3h5Z2VuVmFsdmUucm90YXRpb24gKz0gKHRhcmdldE8yQW5nbGUgLSB0aGlzLm94eWdlblZhbHZlLnJvdGF0aW9uKSAqIE1hdGgubWluKDEsIGR0ICogOCk7XG5cbiAgICAvLyBTcGluIEtyZWJzIEN5Y2xlIFJvdG9yICYgRVRDIEFUUCBTeW50aGFzZSBUdXJiaW5lXG4gICAgY29uc3QgYWVyb2JpY0ZhY3RvciA9IGlzQWVyb2JpYyA/IE1hdGgubWF4KDAuMjUsIHMuYXRwT3V0cHV0UmF0ZSAvIDM1KSA6IDAuMTI7XG4gICAgdGhpcy5rcmVic1JvdG9yLnJvdGF0aW9uICs9IGR0ICogMS40ICogYWVyb2JpY0ZhY3RvcjtcbiAgICB0aGlzLmF0cFR1cmJpbmUucm90YXRpb24gLT0gZHQgKiAzLjIgKiBhZXJvYmljRmFjdG9yO1xuXG4gICAgY29uc3QgYmFzZVJlYWN0b3JTY2FsZSA9IDAuMjkgKiB0aGlzLmxheW91dC5ub2RlU2NhbGU7XG4gICAgY29uc3QgYmFzZVR1cmJpbmVTY2FsZSA9IDAuMzQgKiB0aGlzLmxheW91dC5ub2RlU2NhbGU7XG4gICAgdGhpcy5rcmVic1JvdG9yLnNldFNjYWxlKGJhc2VSZWFjdG9yU2NhbGUgKiAoaXNBZXJvYmljID8gcHVsc2UgOiAwLjk0KSk7XG4gICAgdGhpcy5hdHBUdXJiaW5lLnNldFNjYWxlKGJhc2VUdXJiaW5lU2NhbGUgKiAoaXNBZXJvYmljID8gcHVsc2UgOiAwLjk0KSk7XG4gICAgdGhpcy5rcmVic1JvdG9yLnNldEFscGhhKGlzQWVyb2JpYyA/IDEuMCA6IDAuNTIpO1xuICAgIHRoaXMuYXRwVHVyYmluZS5zZXRBbHBoYShpc0Flcm9iaWMgPyAxLjAgOiAwLjU4KTtcblxuICAgIC8vIFB1bHNlIEZlcm1lbnRhdGlvbiBDaGFtYmVyIHdoZW4gQW5hZXJvYmljIG1vZGUgaXMgYWN0aXZlXG4gICAgY29uc3QgZmVybWVudFNjYWxlID0gYmFzZVJlYWN0b3JTY2FsZSAqIDEuMDUgKiAoIWlzQWVyb2JpYyA/IDEuMDMgKyBNYXRoLnNpbih0aGlzLmJlYXRQaGFzZSAqIDIpICogMC4wNSA6IDAuOTQpO1xuICAgIHRoaXMuZmVybWVudENoYW1iZXIuc2V0U2NhbGUoZmVybWVudFNjYWxlKTtcbiAgICB0aGlzLmZlcm1lbnRDaGFtYmVyLnNldEFscGhhKCFpc0Flcm9iaWMgPyAxLjAgOiAwLjUyKTtcbiAgICBpZiAoIWlzQWVyb2JpYyAmJiBzLmxhY3RpY0FjaWQgPiA3MCkge1xuICAgICAgdGhpcy5mZXJtZW50Q2hhbWJlci5zZXRUaW50KDB4ZmY2NmNjKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mZXJtZW50Q2hhbWJlci5jbGVhclRpbnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltU3RhdGU7XG4gICAgY29uc3QgcmF0ZSA9IHMuc2NyZWVuID09PSAncGxheWluZycgPyAxOCA6IDg7XG4gICAgdGhpcy5wYXJ0aWNsZVNwYXduQWNjdW0gKz0gZHQgKiByYXRlO1xuXG4gICAgd2hpbGUgKHRoaXMucGFydGljbGVTcGF3bkFjY3VtID49IDEpIHtcbiAgICAgIHRoaXMucGFydGljbGVTcGF3bkFjY3VtIC09IDE7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgOTApIHtcbiAgICAgICAgLy8gR2x1Y29zZSBwYXJ0aWNsZXNcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBzLmdsdWNvc2VGbG93KSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICByb3V0ZTogJ2dsdWNvc2UnLFxuICAgICAgICAgICAgdDogMCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjQ1ICsgcy5nbHVjb3NlRmxvdyAqIDAuNTUsXG4gICAgICAgICAgICBzaXplOiA0LjUsXG4gICAgICAgICAgICBjb2xvcjogMHhmZmQyNGMsXG4gICAgICAgICAgICBvZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIC8vIE94eWdlbiBwYXJ0aWNsZXNcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBzLm94eWdlbkZsb3cgKiAocy5veHlnZW5TdXBwbHkgLyAxMDApKSB7XG4gICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICByb3V0ZTogJ294eWdlbicsXG4gICAgICAgICAgICB0OiAwLFxuICAgICAgICAgICAgc3BlZWQ6IDAuNSArIHMub3h5Z2VuRmxvdyAqIDAuNSxcbiAgICAgICAgICAgIHNpemU6IDQsXG4gICAgICAgICAgICBjb2xvcjogMHg1MmYyZmYsXG4gICAgICAgICAgICBvZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIC8vIFBhdGh3YXktc3BlY2lmaWMgcHlydXZhdGUsIEFUUCAmIGxhY3RpYyBhY2lkXG4gICAgICAgIGlmIChzLnBhdGh3YXkgPT09ICdhZXJvYmljJykge1xuICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgcm91dGU6ICdweXJ1dmF0ZV9hZXJvYmljJyxcbiAgICAgICAgICAgIHQ6IDAsXG4gICAgICAgICAgICBzcGVlZDogMC41NSArIChzLmF0cE91dHB1dFJhdGUgLyA4MCkgKiAwLjQsXG4gICAgICAgICAgICBzaXplOiA0LjIsXG4gICAgICAgICAgICBjb2xvcjogMHhmZmE4M2IsXG4gICAgICAgICAgICBvZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjg1KSB7XG4gICAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICAgICAgcm91dGU6ICdhdHAnLFxuICAgICAgICAgICAgICB0OiAwLFxuICAgICAgICAgICAgICBzcGVlZDogMC42NSArIChzLmF0cE91dHB1dFJhdGUgLyA3MCkgKiAwLjUsXG4gICAgICAgICAgICAgIHNpemU6IDUuNSxcbiAgICAgICAgICAgICAgY29sb3I6IDB4ZmZmMDdhLFxuICAgICAgICAgICAgICBvZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgcm91dGU6ICdweXJ1dmF0ZV9hbmFlcm9iaWMnLFxuICAgICAgICAgICAgdDogMCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjg1LFxuICAgICAgICAgICAgc2l6ZTogNC41LFxuICAgICAgICAgICAgY29sb3I6IDB4ZmY3YmUyLFxuICAgICAgICAgICAgb2Zmc2V0OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgcm91dGU6ICdsYWN0aWMnLFxuICAgICAgICAgICAgdDogMCxcbiAgICAgICAgICAgIHNwZWVkOiAwLjY1LFxuICAgICAgICAgICAgc2l6ZTogNSxcbiAgICAgICAgICAgIGNvbG9yOiAweGZmMmViMyxcbiAgICAgICAgICAgIG9mZnNldDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAudCArPSBwLnNwZWVkICogZHQ7XG4gICAgICBpZiAocC50ID49IDEpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlUm91dGVQb2ludChcbiAgICByb3V0ZTogRmxvd1BhcnRpY2xlWydyb3V0ZSddLFxuICAgIHQ6IG51bWJlcixcbiAgICBvZmZzZXQ6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBsZXJwID0gUGhhc2VyLk1hdGguTGluZWFyO1xuICAgIGlmIChyb3V0ZSA9PT0gJ2dsdWNvc2UnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsZXJwKEwuZ2x1Y29zZVBvcy54LCBMLmdseWNvbHlzaXNQb3MueCwgdCksXG4gICAgICAgIHk6IGxlcnAoTC5nbHVjb3NlUG9zLnksIEwuZ2x5Y29seXNpc1Bvcy55LCB0KSArIG9mZnNldCxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChyb3V0ZSA9PT0gJ294eWdlbicpIHtcbiAgICAgIC8vIE94eWdlbiBmbG93cyBmcm9tIE8yIHZhbHZlIHVwIHRvd2FyZCBLcmVicyAmIEVUQ1xuICAgICAgaWYgKHQgPCAwLjY1KSB7XG4gICAgICAgIGNvbnN0IGx0ID0gdCAvIDAuNjU7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgeDogbGVycChMLm94eWdlblBvcy54LCBMLmtyZWJzUG9zLngsIGx0KSxcbiAgICAgICAgICB5OiBsZXJwKEwub3h5Z2VuUG9zLnksIEwua3JlYnNQb3MueSwgbHQpICsgb2Zmc2V0LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgY29uc3QgbHQgPSAodCAtIDAuNjUpIC8gMC4zNTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxlcnAoTC5rcmVic1Bvcy54LCBMLnR1cmJpbmVQb3MueCwgbHQpLFxuICAgICAgICB5OiBsZXJwKEwua3JlYnNQb3MueSwgTC50dXJiaW5lUG9zLnksIGx0KSArIG9mZnNldCxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChyb3V0ZSA9PT0gJ3B5cnV2YXRlX2Flcm9iaWMnKSB7XG4gICAgICBpZiAodCA8IDAuNTUpIHtcbiAgICAgICAgY29uc3QgbHQgPSB0IC8gMC41NTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB4OiBsZXJwKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmtyZWJzUG9zLngsIGx0KSxcbiAgICAgICAgICB5OiBsZXJwKEwuZ2x5Y29seXNpc1Bvcy55LCBMLmtyZWJzUG9zLnksIGx0KSArIG9mZnNldCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGx0ID0gKHQgLSAwLjU1KSAvIDAuNDU7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsZXJwKEwua3JlYnNQb3MueCwgTC50dXJiaW5lUG9zLngsIGx0KSxcbiAgICAgICAgeTogbGVycChMLmtyZWJzUG9zLnksIEwudHVyYmluZVBvcy55LCBsdCkgKyBvZmZzZXQsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAocm91dGUgPT09ICdweXJ1dmF0ZV9hbmFlcm9iaWMnKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBsZXJwKEwuZ2x5Y29seXNpc1Bvcy54LCBMLmZlcm1lbnRQb3MueCwgdCksXG4gICAgICAgIHk6IGxlcnAoTC5nbHljb2x5c2lzUG9zLnksIEwuZmVybWVudFBvcy55LCB0KSArIG9mZnNldCxcbiAgICAgIH07XG4gICAgfVxuICAgIGlmIChyb3V0ZSA9PT0gJ2F0cCcpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxlcnAoTC50dXJiaW5lUG9zLngsIEwudGVsZW1ldHJ5WCwgdCksXG4gICAgICAgIHk6IGxlcnAoTC50dXJiaW5lUG9zLnksIEwuZW5naW5lWSArIDUwLCB0KSArIG9mZnNldCxcbiAgICAgIH07XG4gICAgfVxuICAgIC8vIGxhY3RpYyBhY2lkXG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGxlcnAoTC5mZXJtZW50UG9zLngsIEwudGVsZW1ldHJ5WCwgdCksXG4gICAgICB5OiBsZXJwKEwuZmVybWVudFBvcy55LCBMLmVuZ2luZVkgKyBMLmVuZ2luZUggKiAwLjU1LCB0KSArIG9mZnNldCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQaXBlbGluZXNBbmRQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbVN0YXRlO1xuICAgIGNvbnN0IGlzQWVyb2JpYyA9IHMucGF0aHdheSA9PT0gJ2Flcm9iaWMnO1xuICAgIGNvbnN0IGcgPSB0aGlzLnBpcGVsaW5lR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGRyYXdQaXBlID0gKFxuICAgICAgeDE6IG51bWJlcixcbiAgICAgIHkxOiBudW1iZXIsXG4gICAgICB4MjogbnVtYmVyLFxuICAgICAgeTI6IG51bWJlcixcbiAgICAgIGNvbG9yOiBudW1iZXIsXG4gICAgICB3aWR0aDogbnVtYmVyLFxuICAgICAgYWxwaGE6IG51bWJlclxuICAgICkgPT4ge1xuICAgICAgLy8gRGFyayBvdXRlciBjYXNpbmdcbiAgICAgIGcubGluZVN0eWxlKHdpZHRoICsgNiwgMHgxYTA0MGMsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICAvLyBHbG93aW5nIGlubmVyIGZsdWlkXG4gICAgICBnLmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIGFscGhhKTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgIH07XG5cbiAgICBjb25zdCB2YXNjdWxhckJvbnVzID0gcy51cGdyYWRlcy52YXNjdWxhciAqIDIuMjtcbiAgICBjb25zdCBnbHVXID0gNiArIHMuZ2x1Y29zZUZsb3cgKiA4O1xuICAgIGNvbnN0IG8yVyA9IDYgKyBzLm94eWdlbkZsb3cgKiA4ICsgdmFzY3VsYXJCb251cztcblxuICAgIC8vIEludGFrZSBwaXBlc1xuICAgIGRyYXdQaXBlKEwuZ2x1Y29zZVBvcy54LCBMLmdsdWNvc2VQb3MueSwgTC5nbHljb2x5c2lzUG9zLngsIEwuZ2x5Y29seXNpc1Bvcy55LCAweGY1YmQzZCwgZ2x1VywgMC43OCk7XG4gICAgZHJhd1BpcGUoXG4gICAgICBMLm94eWdlblBvcy54LFxuICAgICAgTC5veHlnZW5Qb3MueSxcbiAgICAgIEwua3JlYnNQb3MueCxcbiAgICAgIEwua3JlYnNQb3MueSxcbiAgICAgIDB4NGRlNmZmLFxuICAgICAgbzJXLFxuICAgICAgaXNBZXJvYmljID8gMC43NSA6IDAuMjZcbiAgICApO1xuXG4gICAgLy8gQWVyb2JpYyByb3V0ZSBwaXBlc1xuICAgIGRyYXdQaXBlKFxuICAgICAgTC5nbHljb2x5c2lzUG9zLngsXG4gICAgICBMLmdseWNvbHlzaXNQb3MueSxcbiAgICAgIEwua3JlYnNQb3MueCxcbiAgICAgIEwua3JlYnNQb3MueSxcbiAgICAgIDB4ZmZiNjNiLFxuICAgICAgaXNBZXJvYmljID8gMTIgOiA2LFxuICAgICAgaXNBZXJvYmljID8gMC44NSA6IDAuMjVcbiAgICApO1xuICAgIGRyYXdQaXBlKFxuICAgICAgTC5rcmVic1Bvcy54LFxuICAgICAgTC5rcmVic1Bvcy55LFxuICAgICAgTC50dXJiaW5lUG9zLngsXG4gICAgICBMLnR1cmJpbmVQb3MueSxcbiAgICAgIDB4ZmZkZjU5LFxuICAgICAgaXNBZXJvYmljID8gMTQgOiA2LFxuICAgICAgaXNBZXJvYmljID8gMC45IDogMC4yNVxuICAgICk7XG4gICAgZHJhd1BpcGUoXG4gICAgICBMLnR1cmJpbmVQb3MueCxcbiAgICAgIEwudHVyYmluZVBvcy55LFxuICAgICAgTC50ZWxlbWV0cnlYLFxuICAgICAgTC5lbmdpbmVZICsgNTAsXG4gICAgICAweGZmZTk3ZCxcbiAgICAgIGlzQWVyb2JpYyA/IDEyIDogNSxcbiAgICAgIGlzQWVyb2JpYyA/IDAuODUgOiAwLjIyXG4gICAgKTtcblxuICAgIC8vIEFuYWVyb2JpYyBmZXJtZW50YXRpb24gcm91dGUgcGlwZXNcbiAgICBkcmF3UGlwZShcbiAgICAgIEwuZ2x5Y29seXNpc1Bvcy54LFxuICAgICAgTC5nbHljb2x5c2lzUG9zLnksXG4gICAgICBMLmZlcm1lbnRQb3MueCxcbiAgICAgIEwuZmVybWVudFBvcy55LFxuICAgICAgMHhmZjQ0YzgsXG4gICAgICAhaXNBZXJvYmljID8gMTMgOiA2LFxuICAgICAgIWlzQWVyb2JpYyA/IDAuOSA6IDAuMjVcbiAgICApO1xuICAgIGRyYXdQaXBlKFxuICAgICAgTC5mZXJtZW50UG9zLngsXG4gICAgICBMLmZlcm1lbnRQb3MueSxcbiAgICAgIEwudGVsZW1ldHJ5WCxcbiAgICAgIEwuZW5naW5lWSArIEwuZW5naW5lSCAqIDAuNTUsXG4gICAgICAweGZmMmFhNixcbiAgICAgICFpc0Flcm9iaWMgPyAxMSA6IDUsXG4gICAgICAhaXNBZXJvYmljID8gMC44NSA6IDAuMjJcbiAgICApO1xuXG4gICAgLy8gVmFsdmUgbWluaSBzbGlkZXIgYmFycyBiZW5lYXRoIGVhY2ggdmFsdmVcbiAgICBjb25zdCBkcmF3VmFsdmVCYXIgPSAoY3g6IG51bWJlciwgY3k6IG51bWJlciwgdmFsOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGJ3ID0gMTA0O1xuICAgICAgY29uc3QgYmggPSA4O1xuICAgICAgZy5maWxsU3R5bGUoMHgxZTA1MGYsIDAuOSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJ3IC8gMiwgY3kgLSBiaCAvIDIsIGJ3LCBiaCwgNCk7XG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGJ3IC8gMiArIDEsIGN5IC0gYmggLyAyICsgMSwgKGJ3IC0gMikgKiB2YWwsIGJoIC0gMiwgMyk7XG4gICAgfTtcbiAgICBjb25zdCB2QmFyT2ZmID0gTWF0aC5yb3VuZCg0NiAqIEwubm9kZVNjYWxlICsgMjYpO1xuICAgIGRyYXdWYWx2ZUJhcihMLmdsdWNvc2VQb3MueCwgTC5nbHVjb3NlUG9zLnkgKyB2QmFyT2ZmLCBzLmdsdWNvc2VGbG93LCAweGZmZDI0Yyk7XG4gICAgZHJhd1ZhbHZlQmFyKEwub3h5Z2VuUG9zLngsIEwub3h5Z2VuUG9zLnkgKyB2QmFyT2ZmLCBzLm94eWdlbkZsb3csIDB4NTJmMmZmKTtcblxuICAgIC8vIERyYXcgR2x5Y29seXNpcyBQYXRod2F5IERpdmVydGVyIFN3aXRjaCBwYW5lbFxuICAgIGNvbnN0IHN3ID0gdGhpcy5wYXRod2F5U3dpdGNoQmc7XG4gICAgc3cuY2xlYXIoKTtcbiAgICBjb25zdCBzd1cgPSBMLmNvbXBhY3QgPyAxMzYgOiAxNjQ7XG4gICAgY29uc3Qgc3dIID0gTC5jb21wYWN0ID8gNzQgOiA4ODtcbiAgICBjb25zdCBzd1ggPSBMLmdseWNvbHlzaXNQb3MueCAtIHN3VyAvIDI7XG4gICAgY29uc3Qgc3dZID0gTC5nbHljb2x5c2lzUG9zLnkgLSBzd0ggLyAyO1xuICAgIGNvbnN0IGFjY2VudCA9IGlzQWVyb2JpYyA/IDB4ZjVjNTQyIDogMHhmZjNlYzk7XG5cbiAgICBzdy5maWxsU3R5bGUoaXNBZXJvYmljID8gMHgyYjBiMTcgOiAweDNiMDcyOCwgMC45NCk7XG4gICAgc3cuZmlsbFJvdW5kZWRSZWN0KHN3WCwgc3dZLCBzd1csIHN3SCwgMTIpO1xuICAgIHN3LmxpbmVTdHlsZSgzLCBhY2NlbnQsIDAuOTgpO1xuICAgIHN3LnN0cm9rZVJvdW5kZWRSZWN0KHN3WCwgc3dZLCBzd1csIHN3SCwgMTIpO1xuXG4gICAgLy8gVXBkYXRlIHN3aXRjaCB0ZXh0c1xuICAgIHRoaXMucGF0aHdheVRpdGxlVGV4dC5zZXRUZXh0KGlzQWVyb2JpYyA/ICdBRVJPQklDJyA6ICdBTkFFUk9CSUMnKTtcbiAgICB0aGlzLnBhdGh3YXlUaXRsZVRleHQuc2V0Q29sb3IoaXNBZXJvYmljID8gJyNmZmYwYTgnIDogJyNmZjllZjAnKTtcbiAgICBjb25zdCBoaW50ID0gaXNDb2Fyc2VQb2ludGVyKCkgPyAnVEFQIFRPIFNXSVRDSCcgOiAnQ0xJQ0sgLyBTUEFDRSc7XG4gICAgdGhpcy5wYXRod2F5U3ViVGV4dC5zZXRUZXh0KGlzQWVyb2JpYyA/IGB+MzYgQVRQIFx1MDBCNyAke2hpbnR9YCA6IGAyIEFUUCBCVVJTVCBcdTAwQjcgJHtoaW50fWApO1xuICAgIHRoaXMucGF0aHdheVN1YlRleHQuc2V0Q29sb3IoaXNBZXJvYmljID8gJyM4Y2Y0ZmYnIDogJyNmZmI4ZTYnKTtcblxuICAgIC8vIFJlbmRlciBmbG93aW5nIHBhcnRpY2xlc1xuICAgIGNvbnN0IHBnID0gdGhpcy5wYXJ0aWNsZUdmeDtcbiAgICBwZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnNhbXBsZVJvdXRlUG9pbnQocC5yb3V0ZSwgcC50LCBwLm9mZnNldCk7XG4gICAgICBwZy5maWxsU3R5bGUocC5jb2xvciwgMC4zNSk7XG4gICAgICBwZy5maWxsQ2lyY2xlKHB0LngsIHB0LnksIHAuc2l6ZSAqIDEuNyk7XG4gICAgICBwZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgcGcuZmlsbENpcmNsZShwdC54LCBwdC55LCBwLnNpemUgKiAwLjY1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZEFuZFRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltU3RhdGU7XG4gICAgY29uc3QgY2ZnID0gUk9VTkRfQ09ORklHU1tNYXRoLm1heCgwLCBNYXRoLm1pbihST1VORF9DT05GSUdTLmxlbmd0aCAtIDEsIHMucm91bmQgLSAxKSldO1xuXG4gICAgLy8gVG9wIEhVRCB2YWx1ZXNcbiAgICB0aGlzLmh1ZFJvdW5kVGV4dC5zZXRUZXh0KGBST1VORCAke3Mucm91bmR9LzNgKTtcbiAgICB0aGlzLmh1ZERpc3RUZXh0LnNldFRleHQoYCR7TWF0aC5mbG9vcihzLmRpc3RhbmNlKX0gLyAke3MudGFyZ2V0RGlzdGFuY2V9bWApO1xuICAgIHRoaXMuaHVkVGltZVRleHQuc2V0VGV4dChgJHtzLnJhY2VUaW1lLnRvRml4ZWQoMSl9cyAvICR7cy5wYXJUaW1lfXNgKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3Muc2NvcmV9YCk7XG4gICAgdGhpcy5odWRBdHBCYW5rVGV4dC5zZXRUZXh0KGBBVFAgQ1JFRElUUzogJHtNYXRoLmZsb29yKHMuYXRwQ3JlZGl0cyl9YCk7XG4gICAgdGhpcy5odWRab25lQmFkZ2Uuc2V0VGV4dChzLmN1cnJlbnRab25lTGFiZWwpO1xuICAgIHRoaXMuaHVkWm9uZUJhZGdlLnNldENvbG9yKFxuICAgICAgcy5jdXJyZW50Wm9uZSA9PT0gJ2NydWlzZSdcbiAgICAgICAgPyAnIzdlZjlmZidcbiAgICAgICAgOiBzLmN1cnJlbnRab25lID09PSAnaGlsbCdcbiAgICAgICAgICA/ICcjZmY4NTUyJ1xuICAgICAgICAgIDogJyNmZmUxNTknXG4gICAgKTtcblxuICAgIC8vIFZhbHZlIHJlYWRvdXRzXG4gICAgdGhpcy5nbHVjb3NlVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQocy5nbHVjb3NlRmxvdyAqIDEwMCl9JWApO1xuICAgIHRoaXMub3h5Z2VuVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQocy5veHlnZW5GbG93ICogMTAwKX0lYCk7XG5cbiAgICAvLyBSYWNlIHByb2dyZXNzIGJhciBhbG9uZyBib3R0b20gZWRnZSBvZiB0b3AgdHJhY2sgc3RyaXBcbiAgICBjb25zdCB0ZyA9IHRoaXMudHJhY2tIdWRHZng7XG4gICAgdGcuY2xlYXIoKTtcbiAgICBjb25zdCBiYXJYID0gTC5jb21wYWN0ID8gMTQgOiAyNDtcbiAgICBjb25zdCBiYXJXID0gTC53IC0gYmFyWCAqIDI7XG4gICAgY29uc3QgYmFyWSA9IEwudG9wSCAtIDEyO1xuICAgIGNvbnN0IGJhckggPSA4O1xuXG4gICAgdGcuZmlsbFN0eWxlKDB4MTYwMzBhLCAwLjg4KTtcbiAgICB0Zy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNCk7XG5cbiAgICAvLyBEcmF3IHpvbmUgc2VnbWVudHMgb24gdHJhY2sgcHJvZ3Jlc3MgYmFyXG4gICAgZm9yIChjb25zdCB6IG9mIGNmZy56b25lcykge1xuICAgICAgY29uc3QgenggPSBiYXJYICsgei5zdGFydFBjdCAqIGJhclc7XG4gICAgICBjb25zdCB6dyA9ICh6LmVuZFBjdCAtIHouc3RhcnRQY3QpICogYmFyVztcbiAgICAgIGNvbnN0IHpDb2wgPSB6LnR5cGUgPT09ICdjcnVpc2UnID8gMHgyZjg3OTkgOiB6LnR5cGUgPT09ICdoaWxsJyA/IDB4YzQ0YjJkIDogMHhkNjlmMjI7XG4gICAgICB0Zy5maWxsU3R5bGUoekNvbCwgMC41NSk7XG4gICAgICB0Zy5maWxsUmVjdCh6eCwgYmFyWSArIDEsIE1hdGgubWF4KDIsIHp3IC0gMSksIGJhckggLSAyKTtcbiAgICB9XG5cbiAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcChzLmRpc3RhbmNlIC8gTWF0aC5tYXgoMSwgcy50YXJnZXREaXN0YW5jZSksIDAsIDEpO1xuICAgIHRnLmZpbGxTdHlsZShzLmFjaWRCb29zdFRpbWVyID4gMCA/IDB4ZmY0NGRjIDogMHhmZmUwNjYsIDAuOTUpO1xuICAgIHRnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZICsgMSwgTWF0aC5tYXgoNCwgYmFyVyAqIHBjdCksIGJhckggLSAyLCAzKTtcbiAgICB0Zy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIHRnLmZpbGxDaXJjbGUoYmFyWCArIGJhclcgKiBwY3QsIGJhclkgKyBiYXJIIC8gMiwgNSk7XG5cbiAgICAvLyBFdmVudCBCYW5uZXJcbiAgICBpZiAocy5zdGF0dXNCYW5uZXJUaW1lciA+IDAgJiYgcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5iYW5uZXJCZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5iYW5uZXJUZXh0LnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dChzLnN0YXR1c0Jhbm5lcik7XG4gICAgICBjb25zdCBpc0FsZXJ0ID0gcy5zdGF0dXNCYW5uZXIuaW5jbHVkZXMoJ09WRVJMT0FEJyk7XG4gICAgICB0aGlzLmJhbm5lckJnLnNldFN0cm9rZVN0eWxlKDIsIGlzQWxlcnQgPyAweGZmM2VjOSA6IDB4ZjVjNTQyKTtcbiAgICAgIHRoaXMuYmFubmVyVGV4dC5zZXRDb2xvcihpc0FsZXJ0ID8gJyNmZjllZjAnIDogJyNmZmUzODgnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iYW5uZXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBSaWdodCBUZWxlbWV0cnkgUGFuZWwgYmFja2dyb3VuZCAmIGJhcnNcbiAgICBjb25zdCByZyA9IHRoaXMudGVsZW1ldHJ5R2Z4O1xuICAgIHJnLmNsZWFyKCk7XG4gICAgY29uc3QgcHggPSBMLnRlbGVtZXRyeVg7XG4gICAgY29uc3QgcHkgPSBMLmVuZ2luZVkgKyAxMDtcbiAgICBjb25zdCBwdyA9IEwudGVsZW1ldHJ5VztcbiAgICBjb25zdCBwaCA9IEwuZW5naW5lSCAtIDIwO1xuXG4gICAgcmcuZmlsbFN0eWxlKDB4MWMwNTBmLCAwLjg4KTtcbiAgICByZy5maWxsUm91bmRlZFJlY3QocHgsIHB5LCBwdywgcGgsIDEyKTtcbiAgICByZy5saW5lU3R5bGUoMiwgcy5sYWN0aWNBY2lkID4gODAgPyAweGZmM2VjOSA6IDB4ZGJhMjM3LCAwLjkpO1xuICAgIHJnLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxMik7XG5cbiAgICBjb25zdCBieCA9IHB4ICsgMTI7XG4gICAgY29uc3QgYncgPSBwdyAtIDI0O1xuICAgIGNvbnN0IGJoID0gTC5jb21wYWN0ID8gMTQgOiAxODtcbiAgICBjb25zdCB0eSA9IEwuZW5naW5lWSArIChMLmNvbXBhY3QgPyAxNiA6IDI0KTtcbiAgICBjb25zdCBzdGVwID0gTC5jb21wYWN0ID8gNDYgOiA2MjtcblxuICAgIGNvbnN0IGRyYXdNZXRlciA9ICh5OiBudW1iZXIsIHZhbHVlOiBudW1iZXIsIGZpbGxDb2w6IG51bWJlciwgd2FybiA9IGZhbHNlKSA9PiB7XG4gICAgICByZy5maWxsU3R5bGUoMHgzMDBhMWEsIDAuOTUpO1xuICAgICAgcmcuZmlsbFJvdW5kZWRSZWN0KGJ4LCB5LCBidywgYmgsIDUpO1xuICAgICAgY29uc3QgY29sID0gd2FybiAmJiBNYXRoLnNpbih0aGlzLmJlYXRQaGFzZSAqIDIpID4gMCA/IDB4ZmYzMDU1IDogZmlsbENvbDtcbiAgICAgIHJnLmZpbGxTdHlsZShjb2wsIDAuOTYpO1xuICAgICAgcmcuZmlsbFJvdW5kZWRSZWN0KGJ4ICsgMSwgeSArIDEsIE1hdGgubWF4KDIsIChidyAtIDIpICogUGhhc2VyLk1hdGguQ2xhbXAodmFsdWUgLyAxMDAsIDAsIDEpKSwgYmggLSAyLCA0KTtcbiAgICB9O1xuXG4gICAgZHJhd01ldGVyKHR5ICsgMTgsIHMuc3RhbWluYSwgMHhmNWM1NDIsIHMuc3RhbWluYSA8IDI1KTtcbiAgICBkcmF3TWV0ZXIodHkgKyBzdGVwICsgMTgsIHMub3h5Z2VuU3VwcGx5LCAweDRkZTZmZiwgcy5veHlnZW5TdXBwbHkgPCA0NSk7XG4gICAgZHJhd01ldGVyKHR5ICsgc3RlcCAqIDIgKyAxOCwgcy5sYWN0aWNBY2lkLCAweGZmNDRjOCwgcy5sYWN0aWNBY2lkID4gNzgpO1xuXG4gICAgdGhpcy5zdGFtaW5hVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQocy5zdGFtaW5hKX0lYCk7XG4gICAgdGhpcy5vMlZhbFRleHQuc2V0VGV4dChgJHtNYXRoLnJvdW5kKHMub3h5Z2VuU3VwcGx5KX0lYCk7XG4gICAgdGhpcy5sYWN0aWNWYWxUZXh0LnNldFRleHQoYCR7TWF0aC5yb3VuZChzLmxhY3RpY0FjaWQpfSVgKTtcblxuICAgIHRoaXMuYXRwUmF0ZVRleHQuc2V0VGV4dChcbiAgICAgIGBBVFAgT1VUUFVUOiAke01hdGgucm91bmQocy5hdHBPdXRwdXRSYXRlKX0vc1xcbkRFTUFORDogJHtNYXRoLnJvdW5kKHMuYXRwRGVtYW5kUmF0ZSl9L3NcXG5TUEVFRDogJHsocy5ydW5uZXJTcGVlZCAqIDAuMjUpLnRvRml4ZWQoMSl9IG0vc2BcbiAgICApO1xuXG4gICAgLy8gQWN0aXZlIE92ZXJsb2FkIFBlbmFsdHkvQm9vc3QgSW5kaWNhdG9yc1xuICAgIGNvbnN0IGFjdGl2ZUZsYWdzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChzLnN0dW1ibGVUaW1lciA+IDApIGFjdGl2ZUZsYWdzLnB1c2goYFNUVU1CTEUgKCR7cy5zdHVtYmxlVGltZXIudG9GaXhlZCgxKX1zKWApO1xuICAgIGlmIChzLmFjaWRCb29zdFRpbWVyID4gMCkgYWN0aXZlRmxhZ3MucHVzaChgQUNJRCBTVVJHRSEgKCR7cy5hY2lkQm9vc3RUaW1lci50b0ZpeGVkKDEpfXMpYCk7XG4gICAgaWYgKHMuZmF0aWd1ZVRpbWVyID4gMCkgYWN0aXZlRmxhZ3MucHVzaChgRkFUSUdVRSAoJHtzLmZhdGlndWVUaW1lci50b0ZpeGVkKDEpfXMpYCk7XG4gICAgdGhpcy5vdmVybG9hZEJhZGdlVGV4dC5zZXRUZXh0KGFjdGl2ZUZsYWdzLmpvaW4oJyBcdTAwQjcgJykpO1xuXG4gICAgaWYgKHMuY3VycmVudFpvbmUgPT09ICdoaWxsJyB8fCBzLmN1cnJlbnRab25lID09PSAnc3ByaW50JyB8fCBzLmN1cnJlbnRab25lID09PSAna2ljaycpIHtcbiAgICAgIHRoaXMuY29hY2hUaXBUZXh0LnNldFRleHQoXG4gICAgICAgIHMubGFjdGljQWNpZCA+IDc1XG4gICAgICAgICAgPyAnVElQOiBIaWdoIExhY3RpYyBBY2lkISBTd2l0Y2ggdG8gQUVST0JJQyB0byBjbGVhciBiZWZvcmUgb3ZlcmxvYWQhJ1xuICAgICAgICAgIDogJ1RJUDogSGlnaCBkZW1hbmQgem9uZSEgVXNlIEFOQUVST0JJQyBidXJzdHMgdG8gaG9sZCBzcGVlZC4nXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvYWNoVGlwVGV4dC5zZXRUZXh0KFxuICAgICAgICAnVElQOiBVc2UgQUVST0JJQyAofjM2IEFUUCkgdG8gY3J1aXNlIGVmZmljaWVudGx5ICYgZmx1c2ggbGFjdGljIGFjaWQuJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNPdmVybGF5KGZvcmNlU2NyZWVuPzogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2NyZWVuID0gZm9yY2VTY3JlZW4gPz8gdGhpcy5zaW1TdGF0ZS5zY3JlZW47XG4gICAgaWYgKHNjcmVlbiA9PT0gdGhpcy5hY3RpdmVPdmVybGF5U2NyZWVuKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVPdmVybGF5U2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBpZiAoc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3ggPSBMLncgLyAyO1xuICAgIGNvbnN0IGN5ID0gTC5oIC8gMjtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHZpZ25ldHRlIG92ZXIgbGl2ZSBhbmltYXRlZCB3b3JsZFxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIEwudywgTC5oLCAweDEwMDIwOCwgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGRpbSk7XG5cbiAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KGN4LCBjeSk7XG4gICAgfSBlbHNlIGlmIChzY3JlZW4gPT09ICd1cGdyYWRlJykge1xuICAgICAgdGhpcy5idWlsZFVwZ3JhZGVPdmVybGF5KGN4LCBjeSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnVpbGRSZXN1bHRPdmVybGF5KGN4LCBjeSwgc2NyZWVuID09PSAndmljdG9yeScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoY3g6IG51bWJlciwgY3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbihMLncgLSAzMiwgNjYwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihMLmggLSAyOCwgTC5jb21wYWN0ID8gMzEwIDogNDEwKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShjeCwgY3ksIHBhbmVsVywgcGFuZWxILCAweDFmMDUxMCwgMC45NClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGY1YzU0Mik7XG4gICAgY29uc3QgaW5uZXJUcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGN5LCBwYW5lbFcgLSAxMiwgcGFuZWxIIC0gMTIsIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4ZmY0NGI4LCAwLjU1KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIHBhbmVsSCAqIDAuMzEsICdDRUxMVUxBUiBTUFJJTlQgRU5HSU5FJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzI4cHgnIDogJzQwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjdhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJlMDUxNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggKiAwLjE2LCAnTUVUQUJPTElDIEVORVJHWSBST1VUSU5HIFNJTSBcdTAwQjcgNUsgUkFDRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzdlZjZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5ICsgKEwuY29tcGFjdCA/IDIgOiA4KSxcbiAgICAgICAgJ0Z1ZWwgeW91ciBzcHJpbnRlciBmcm9tIHN0YXJ0aW5nIGJsb2NrcyB0aHJvdWdoIGEgNUshXFxuJyArXG4gICAgICAgICAgJ1x1MjAyMiBBRVJPQklDICh+MzYgQVRQKTogSGlnaC15aWVsZCBLcmVicyArIEVUQyB0dXJiaW5lcyB3aGVuIE8yIGlzIHBsZW50aWZ1bC5cXG4nICtcbiAgICAgICAgICAnXHUyMDIyIEFOQUVST0JJQyAoMiBBVFApOiBJbnN0YW50IHNwcmludCBidXJzdHMgaW4gTzIgZGVidFx1MjAxNHdhdGNoIExhY3RpYyBBY2lkIVxcbicgK1xuICAgICAgICAgICdcdTIwMjIgTEFDVElDIE9WRVJMT0FEOiBUcmlnZ2VycyBTdHVtYmxlICsgQWNpZC1Cb29zdCBTdXJnZSArIEZhdGlndWUgYWxsIGF0IG9uY2UuJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGU2ZGMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogTC5jb21wYWN0ID8gNCA6IDcsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDQ0IH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvbnRyb2xIaW50ID0gaXNDb2Fyc2VQb2ludGVyKClcbiAgICAgID8gJ1RBUCB2YWx2ZXMgJiBkaXZlcnRlciBzd2l0Y2ggdG8gcm91dGUgZW5lcmd5J1xuICAgICAgOiAnQ0xJQ0sgdmFsdmVzICYgc3dpdGNoIFx1MDBCNyBTUEFDRSB0b2dnbGVzIG1vZGUgXHUwMEI3IFcvUyBHbHVjb3NlIFx1MDBCNyBFL0QgT3h5Z2VuJztcblxuICAgIGNvbnN0IGhpbnRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5ICsgcGFuZWxIICogMC4yNCwgY29udHJvbEhpbnQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiN2U1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlQ3RhQnV0dG9uKFxuICAgICAgY3gsXG4gICAgICBjeSArIHBhbmVsSCAqIDAuMzcsXG4gICAgICBMLmNvbXBhY3QgPyAyMTAgOiAyNDAsXG4gICAgICBMLmNvbXBhY3QgPyA0NiA6IDU0LFxuICAgICAgJ1NUQVJUIFJBQ0UnLFxuICAgICAgMHhmNWM1NDIsXG4gICAgICAoKSA9PiB0aGlzLnN0YXJ0TmV3UmFjZSgxKVxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtjYXJkLCBpbm5lclRyaW0sIHRpdGxlLCBzdWJ0aXRsZSwgZGVzYywgaGludFR4dCwgc3RhcnRCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRVcGdyYWRlT3ZlcmxheShjeDogbnVtYmVyLCBjeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHMgPSB0aGlzLnNpbVN0YXRlO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKEwudyAtIDI4LCA3NjApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKEwuaCAtIDI0LCBMLmNvbXBhY3QgPyAzMzUgOiA0NDUpO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGN4LCBjeSwgcGFuZWxXLCBwYW5lbEgsIDB4MWMwNTEwLCAwLjk2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZjVjNTQyKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggKiAwLjQsIGBST1VORCAke3Mucm91bmR9IENPTVBMRVRFISBcdTAwQjcgQ0VMTCBDT0FDSCBVUEdSQURFIEJBWWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxOHB4JyA6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTA3MycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIHBhbmVsSCAqIDAuMjksXG4gICAgICAgIGBUSU1FOiAke3MucmFjZVRpbWUudG9GaXhlZCgxKX1zICB8ICBTQ09SRTogJHtzLnNjb3JlfSAgfCAgQVRQIENSRURJVFM6ICR7TWF0aC5mbG9vcihzLmF0cENyZWRpdHMpfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjN2VmNmZmJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbY2FyZCwgaGVhZGVyLCBzdGF0c10pO1xuXG4gICAgY29uc3QgdXBncmFkZURlZnM6IEFycmF5PHtcbiAgICAgIGtleToga2V5b2YgVXBncmFkZUxldmVscztcbiAgICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICBhY2NlbnQ6IG51bWJlcjtcbiAgICB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAnbWl0b2Nob25kcmlhJyxcbiAgICAgICAgdGl0bGU6ICdNSVRPQ0hPTkRSSUFcXG5CT09TVCcsXG4gICAgICAgIGRlc2M6ICcrMjUlIEJhc2UgQVRQXFxuQ29udmVyc2lvbiBTcGVlZCcsXG4gICAgICAgIGFjY2VudDogMHhmNWM1NDIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICd2YXNjdWxhcicsXG4gICAgICAgIHRpdGxlOiAnVkFTQ1VMQVJcXG5VUEdSQURFJyxcbiAgICAgICAgZGVzYzogJysyNSUgV2lkZXIgTzJcXG5QaXBlbGluZSBGbG93JyxcbiAgICAgICAgYWNjZW50OiAweDRkZTZmZixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtleTogJ2VuenltZScsXG4gICAgICAgIHRpdGxlOiAnRU5aWU1FXFxuVFVSQk8nLFxuICAgICAgICBkZXNjOiAnRmFzdGVyIENyYW1wICZcXG5BY2lkIFJlY292ZXJ5JyxcbiAgICAgICAgYWNjZW50OiAweGZmNGRjOSxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIGNvbnN0IGNvbFcgPSBNYXRoLmZsb29yKChwYW5lbFcgLSA0OCkgLyAzKTtcbiAgICBjb25zdCBjYXJkSCA9IEwuY29tcGFjdCA/IDE0OCA6IDE5NjtcbiAgICBjb25zdCBjYXJkWSA9IGN5ICsgKEwuY29tcGFjdCA/IDQgOiA2KTtcblxuICAgIHVwZ3JhZGVEZWZzLmZvckVhY2goKHUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdXggPSBjeCArIChpZHggLSAxKSAqIChjb2xXICsgMTApO1xuICAgICAgY29uc3QgbHZsID0gcy51cGdyYWRlc1t1LmtleV07XG4gICAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QobHZsKTtcbiAgICAgIGNvbnN0IGNhbkJ1eSA9IGNvc3QgIT09IG51bGwgJiYgcy5hdHBDcmVkaXRzID49IGNvc3Q7XG5cbiAgICAgIGNvbnN0IHVCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUodXgsIGNhcmRZLCBjb2xXLCBjYXJkSCwgMHgyYjA4MTcsIDAuOTUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBjYW5CdXkgPyB1LmFjY2VudCA6IDB4NmIzYTRkKTtcblxuICAgICAgY29uc3QgdVRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodXgsIGNhcmRZIC0gY2FyZEggKiAwLjM0LCB1LnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHVMdmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh1eCwgY2FyZFkgLSBjYXJkSCAqIDAuMDgsIGBMVkwgJHtsdmx9IC8gNGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlMjdhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCB1RGVzYyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHV4LCBjYXJkWSArIGNhcmRIICogMC4xMSwgdS5kZXNjLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2YwZDhkNCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGJ0bkxhYmVsID0gY29zdCA9PT0gbnVsbCA/ICdNQVhFRCcgOiBgQlVZIFx1MDBCNyAke2Nvc3R9IEFUUGA7XG4gICAgICBjb25zdCBidXlCdG4gPSB0aGlzLmNyZWF0ZUN0YUJ1dHRvbihcbiAgICAgICAgdXgsXG4gICAgICAgIGNhcmRZICsgY2FyZEggKiAwLjM1LFxuICAgICAgICBjb2xXIC0gMTgsXG4gICAgICAgIEwuY29tcGFjdCA/IDM2IDogNDIsXG4gICAgICAgIGJ0bkxhYmVsLFxuICAgICAgICBjYW5CdXkgPyB1LmFjY2VudCA6IDB4NWMzNjQ1LFxuICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgaWYgKHB1cmNoYXNlVXBncmFkZSh0aGlzLnNpbVN0YXRlLCB1LmtleSkpIHtcbiAgICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KCd1cGdyYWRlJyk7XG4gICAgICAgICAgICB2aWJyYXRlU2hvcnQoMjApO1xuICAgICAgICAgICAgdGhpcy5zYXZlUHJvZ3Jlc3MoKTtcbiAgICAgICAgICAgIHRoaXMuYWN0aXZlT3ZlcmxheVNjcmVlbiA9ICcnO1xuICAgICAgICAgICAgdGhpcy5zeW5jT3ZlcmxheSgndXBncmFkZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgIWNhbkJ1eVxuICAgICAgKTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbdUJnLCB1VGl0bGUsIHVMdmwsIHVEZXNjLCBidXlCdG5dKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLmNyZWF0ZUN0YUJ1dHRvbihcbiAgICAgIGN4LFxuICAgICAgY3kgKyBwYW5lbEggKiAwLjM4LFxuICAgICAgTC5jb21wYWN0ID8gMjIwIDogMjYwLFxuICAgICAgTC5jb21wYWN0ID8gNDQgOiA1MCxcbiAgICAgIGBORVhUIFJPVU5EIChTVEFHRSAke3Mucm91bmQgKyAxfSlgLFxuICAgICAgMHhmNWM1NDIsXG4gICAgICAoKSA9PiB0aGlzLnN0YXJ0TmV3UmFjZShzLnJvdW5kICsgMSlcbiAgICApO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQobmV4dEJ0bik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUmVzdWx0T3ZlcmxheShjeDogbnVtYmVyLCBjeTogbnVtYmVyLCB3b246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgcyA9IHRoaXMuc2ltU3RhdGU7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4oTC53IC0gMzIsIDYyMCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oTC5oIC0gMjgsIEwuY29tcGFjdCA/IDMwMCA6IDM4MCk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGN5LCBwYW5lbFcsIHBhbmVsSCwgMHgxZDA1MTAsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgd29uID8gMHhmNWM1NDIgOiAweGZmNGE3OCk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIHBhbmVsSCAqIDAuMzIsIHdvbiA/ICc1SyBDSEFNUElPTlNISVAgQ0xFQVJFRCEnIDogJ1JBQ0UgQ0xPQ0sgRVhQSVJFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMjRweCcgOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogd29uID8gJyNmZmUwNzMnIDogJyNmZjdhYTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1bW1hcnkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIHBhbmVsSCAqIDAuMDIsXG4gICAgICAgIGBTVEFHRTogJHtzLnJvdW5kTmFtZX1cXG5gICtcbiAgICAgICAgICBgRElTVEFOQ0U6ICR7TWF0aC5mbG9vcihzLmRpc3RhbmNlKX0gLyAke3MudGFyZ2V0RGlzdGFuY2V9bSAgfCAgVElNRTogJHtzLnJhY2VUaW1lLnRvRml4ZWQoMSl9c1xcbmAgK1xuICAgICAgICAgIGBGSU5BTCBTQ09SRTogJHtzLnNjb3JlfSAgfCAgQkVTVCBTQ09SRTogJHtzLmhpZ2hTY29yZX1cXG5gICtcbiAgICAgICAgICBgTEFDVElDIE9WRVJMT0FEUzogJHtzLm92ZXJsb2FkQ291bnR9ICB8ICBBVFAgQ1JFRElUUzogJHtNYXRoLmZsb29yKHMuYXRwQ3JlZGl0cyl9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGU2ZGMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcHJpbWFyeUxhYmVsID0gd29uID8gJ1BMQVkgQUdBSU4gKDVLKScgOiAnUkVUUlkgU1RBR0UnO1xuICAgIGNvbnN0IHByaW1hcnlCdG4gPSB0aGlzLmNyZWF0ZUN0YUJ1dHRvbihcbiAgICAgIGN4IC0gKHdvbiA/IDAgOiAxMTUpLFxuICAgICAgY3kgKyBwYW5lbEggKiAwLjMyLFxuICAgICAgTC5jb21wYWN0ID8gMTkwIDogMjEwLFxuICAgICAgTC5jb21wYWN0ID8gNDYgOiA1MixcbiAgICAgIHByaW1hcnlMYWJlbCxcbiAgICAgIDB4ZjVjNTQyLFxuICAgICAgKCkgPT4gdGhpcy5zdGFydE5ld1JhY2Uod29uID8gMSA6IHMucm91bmQpXG4gICAgKTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW2NhcmQsIGhlYWRpbmcsIHN1bW1hcnksIHByaW1hcnlCdG5dKTtcblxuICAgIGlmICghd29uKSB7XG4gICAgICBjb25zdCB1cGdCdG4gPSB0aGlzLmNyZWF0ZUN0YUJ1dHRvbihcbiAgICAgICAgY3ggKyAxMTUsXG4gICAgICAgIGN5ICsgcGFuZWxIICogMC4zMixcbiAgICAgICAgTC5jb21wYWN0ID8gMTc1IDogMTk1LFxuICAgICAgICBMLmNvbXBhY3QgPyA0NiA6IDUyLFxuICAgICAgICAnVVBHUkFERSBCQVknLFxuICAgICAgICAweDRkZTZmZixcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuc2ltU3RhdGUuc2NyZWVuID0gJ3VwZ3JhZGUnO1xuICAgICAgICAgIHRoaXMuYWN0aXZlT3ZlcmxheVNjcmVlbiA9ICcnO1xuICAgICAgICAgIHRoaXMuc3luY092ZXJsYXkoJ3VwZ3JhZGUnKTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQodXBnQnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUN0YUJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBhY2NlbnRDb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICAgZGlzYWJsZWQgPSBmYWxzZVxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHcsIGgsIGRpc2FibGVkID8gMHgyYTE0MWQgOiBhY2NlbnRDb2xvciwgZGlzYWJsZWQgPyAwLjg1IDogMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBkaXNhYmxlZCA/IDB4NmI0NTU0IDogMHhmZmZmZmYsIGRpc2FibGVkID8gMC42IDogMC45KTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogZGlzYWJsZWQgPyAnIzk5N2E4NycgOiAnIzFhMDQwYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHksIFtiZywgdHh0XSk7XG4gICAgaWYgKCFkaXNhYmxlZCkge1xuICAgICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYmcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gY29udGFpbmVyLnNldFNjYWxlKDEuMDMpKTtcbiAgICAgIGJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gY29udGFpbmVyLnNldFNjYWxlKDEpKTtcbiAgICAgIGJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuOTYpO1xuICAgICAgICBvbkNsaWNrKCk7XG4gICAgICB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBQYXRod2F5TW9kZSwgUmFjZVpvbmVUeXBlLCBSb3VuZENvbmZpZywgU2ltdWxhdGlvblN0YXRlLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBST1VORF9DT05GSUdTOiBSb3VuZENvbmZpZ1tdID0gW1xuICB7XG4gICAgcm91bmQ6IDEsXG4gICAgbmFtZTogJ1NUQUdFIDE6IFNUQVJUSU5HIEJMT0NLUyAoMS41SyknLFxuICAgIGRpc3RhbmNlTWV0ZXJzOiAxNTAwLFxuICAgIHBhclNlY29uZHM6IDM4LFxuICAgIGJhc2VEZW1hbmQ6IDI4LFxuICAgIHpvbmVzOiBbXG4gICAgICB7IHN0YXJ0UGN0OiAwLjAsIGVuZFBjdDogMC4yNSwgdHlwZTogJ2NydWlzZScsIGxhYmVsOiAnQUVST0JJQyBDUlVJU0UnLCBkZW1hbmRNdWx0OiAwLjksIG8yU3VwcGx5TXVsdDogMS4wIH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjI1LCBlbmRQY3Q6IDAuNDgsIHR5cGU6ICdzcHJpbnQnLCBsYWJlbDogJ1NQUklOVCBaT05FIChISUdIIERFTUFORCknLCBkZW1hbmRNdWx0OiAxLjQ1LCBvMlN1cHBseU11bHQ6IDAuNzIgfSxcbiAgICAgIHsgc3RhcnRQY3Q6IDAuNDgsIGVuZFBjdDogMC43NSwgdHlwZTogJ2NydWlzZScsIGxhYmVsOiAnUkVDT1ZFUlkgRkxBVCcsIGRlbWFuZE11bHQ6IDAuODUsIG8yU3VwcGx5TXVsdDogMS4wNSB9LFxuICAgICAgeyBzdGFydFBjdDogMC43NSwgZW5kUGN0OiAxLjAsIHR5cGU6ICdraWNrJywgbGFiZWw6ICdGSU5BTCBLSUNLIScsIGRlbWFuZE11bHQ6IDEuNiwgbzJTdXBwbHlNdWx0OiAwLjY1IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAyLFxuICAgIG5hbWU6ICdTVEFHRSAyOiBURU1QTyBISUxMUyAoMy4wSyknLFxuICAgIGRpc3RhbmNlTWV0ZXJzOiAzMDAwLFxuICAgIHBhclNlY29uZHM6IDU4LFxuICAgIGJhc2VEZW1hbmQ6IDM0LFxuICAgIHpvbmVzOiBbXG4gICAgICB7IHN0YXJ0UGN0OiAwLjAsIGVuZFBjdDogMC4yMiwgdHlwZTogJ2NydWlzZScsIGxhYmVsOiAnU1RFQURZIFBBQ0UnLCBkZW1hbmRNdWx0OiAwLjk1LCBvMlN1cHBseU11bHQ6IDEuMCB9LFxuICAgICAgeyBzdGFydFBjdDogMC4yMiwgZW5kUGN0OiAwLjQ2LCB0eXBlOiAnaGlsbCcsIGxhYmVsOiAnTzIgREVCVCBISUxMIENMSU1CJywgZGVtYW5kTXVsdDogMS41NSwgbzJTdXBwbHlNdWx0OiAwLjU2IH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjQ2LCBlbmRQY3Q6IDAuNjgsIHR5cGU6ICdjcnVpc2UnLCBsYWJlbDogJ0RPV05ISUxMIFJFQ09WRVJZJywgZGVtYW5kTXVsdDogMC44NSwgbzJTdXBwbHlNdWx0OiAxLjA1IH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjY4LCBlbmRQY3Q6IDAuODUsIHR5cGU6ICdzcHJpbnQnLCBsYWJlbDogJ0JSRUFLQVdBWSBTUFJJTlQnLCBkZW1hbmRNdWx0OiAxLjYyLCBvMlN1cHBseU11bHQ6IDAuNjQgfSxcbiAgICAgIHsgc3RhcnRQY3Q6IDAuODUsIGVuZFBjdDogMS4wLCB0eXBlOiAna2ljaycsIGxhYmVsOiAnU1RBRElVTSBGSU5JU0ggS0lDSyEnLCBkZW1hbmRNdWx0OiAxLjc1LCBvMlN1cHBseU11bHQ6IDAuNTggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDMsXG4gICAgbmFtZTogJ1NUQUdFIDM6IDVLIENIQU1QSU9OU0hJUCAoNS4wSyknLFxuICAgIGRpc3RhbmNlTWV0ZXJzOiA1MDAwLFxuICAgIHBhclNlY29uZHM6IDgyLFxuICAgIGJhc2VEZW1hbmQ6IDQwLFxuICAgIHpvbmVzOiBbXG4gICAgICB7IHN0YXJ0UGN0OiAwLjAsIGVuZFBjdDogMC4xOCwgdHlwZTogJ2NydWlzZScsIGxhYmVsOiAnT1BFTklORyBMQVAnLCBkZW1hbmRNdWx0OiAxLjAsIG8yU3VwcGx5TXVsdDogMS4wIH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjE4LCBlbmRQY3Q6IDAuMzYsIHR5cGU6ICdzcHJpbnQnLCBsYWJlbDogJ1BBQ0sgU1VSR0UnLCBkZW1hbmRNdWx0OiAxLjU1LCBvMlN1cHBseU11bHQ6IDAuNjggfSxcbiAgICAgIHsgc3RhcnRQY3Q6IDAuMzYsIGVuZFBjdDogMC41MiwgdHlwZTogJ2NydWlzZScsIGxhYmVsOiAnQUVST0JJQyBSSFlUSE0nLCBkZW1hbmRNdWx0OiAwLjksIG8yU3VwcGx5TXVsdDogMS4wNSB9LFxuICAgICAgeyBzdGFydFBjdDogMC41MiwgZW5kUGN0OiAwLjcyLCB0eXBlOiAnaGlsbCcsIGxhYmVsOiAnSEVBUlRCUkVBSyBSSURHRSAoTzIgREVCVCknLCBkZW1hbmRNdWx0OiAxLjcsIG8yU3VwcGx5TXVsdDogMC41IH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjcyLCBlbmRQY3Q6IDAuODQsIHR5cGU6ICdjcnVpc2UnLCBsYWJlbDogJ0JSRUFUSEVSIFNUUkFJR0hUJywgZGVtYW5kTXVsdDogMC44OCwgbzJTdXBwbHlNdWx0OiAxLjAyIH0sXG4gICAgICB7IHN0YXJ0UGN0OiAwLjg0LCBlbmRQY3Q6IDEuMCwgdHlwZTogJ2tpY2snLCBsYWJlbDogJzVLIEZJTkFMIEtJQ0shJywgZGVtYW5kTXVsdDogMS45LCBvMlN1cHBseU11bHQ6IDAuNTIgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfQ09TVFMgPSBbMTEwLCAyMTAsIDM0MCwgNTAwXTtcbmV4cG9ydCBjb25zdCBNQVhfVVBHUkFERV9MRVZFTCA9IDQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltU3RlcEV2ZW50cyB7XG4gIG92ZXJsb2FkVHJpZ2dlcmVkOiBib29sZWFuO1xuICBzdXJnZVN0YXJ0ZWQ6IGJvb2xlYW47XG4gIGF0cEJ1cnN0OiBib29sZWFuO1xuICByb3VuZEZpbmlzaGVkOiBib29sZWFuO1xuICByb3VuZEZhaWxlZDogYm9vbGVhbjtcbiAgem9uZUNoYW5nZWQ6IHN0cmluZyB8IG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVcGdyYWRlQ29zdChsZXZlbDogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gIGlmIChsZXZlbCA+PSBNQVhfVVBHUkFERV9MRVZFTCkgcmV0dXJuIG51bGw7XG4gIHJldHVybiBVUEdSQURFX0NPU1RTW2xldmVsXSA/PyA1MDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsU3RhdGUoXG4gIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzLFxuICBoaWdoU2NvcmUgPSAwLFxuICBiZXN0NWtUaW1lOiBudW1iZXIgfCBudWxsID0gbnVsbFxuKTogU2ltdWxhdGlvblN0YXRlIHtcbiAgY29uc3QgY2ZnID0gUk9VTkRfQ09ORklHU1swXTtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgcm91bmQ6IDEsXG4gICAgcm91bmROYW1lOiBjZmcubmFtZSxcbiAgICBkaXN0YW5jZTogMCxcbiAgICB0YXJnZXREaXN0YW5jZTogY2ZnLmRpc3RhbmNlTWV0ZXJzLFxuICAgIHJhY2VUaW1lOiAwLFxuICAgIHBhclRpbWU6IGNmZy5wYXJTZWNvbmRzLFxuICAgIHNjb3JlOiAwLFxuICAgIGF0cENyZWRpdHM6IDAsXG4gICAgdG90YWxBdHBHZW5lcmF0ZWQ6IDAsXG4gICAgcGF0aHdheTogJ2Flcm9iaWMnLFxuICAgIGdsdWNvc2VGbG93OiAwLjcyLFxuICAgIG94eWdlbkZsb3c6IDAuODIsXG4gICAgb3h5Z2VuU3VwcGx5OiA5NSxcbiAgICBweXJ1dmF0ZUJ1ZmZlcjogNDAsXG4gICAgYXRwT3V0cHV0UmF0ZTogMzYsXG4gICAgYXRwRGVtYW5kUmF0ZTogY2ZnLmJhc2VEZW1hbmQsXG4gICAgc3RhbWluYTogOTAsXG4gICAgbGFjdGljQWNpZDogMCxcbiAgICBydW5uZXJTcGVlZDogNDIsXG4gICAgc3R1bWJsZVRpbWVyOiAwLFxuICAgIGFjaWRCb29zdFRpbWVyOiAwLFxuICAgIGZhdGlndWVUaW1lcjogMCxcbiAgICBvdmVybG9hZENvdW50OiAwLFxuICAgIHN1cmdlQWN0aXZlOiBmYWxzZSxcbiAgICBjcm93ZEV4Y2l0ZW1lbnQ6IDAuMixcbiAgICBjdXJyZW50Wm9uZTogJ2NydWlzZScsXG4gICAgY3VycmVudFpvbmVMYWJlbDogY2ZnLnpvbmVzWzBdLmxhYmVsLFxuICAgIHVwZ3JhZGVzOiB7IC4uLnVwZ3JhZGVzIH0sXG4gICAgaGlnaFNjb3JlLFxuICAgIGJlc3Q1a1RpbWUsXG4gICAgc3RhdHVzQmFubmVyOiAnJyxcbiAgICBzdGF0dXNCYW5uZXJUaW1lcjogMCxcbiAgICBsYXN0UmVzdWx0V29uOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0YXJ0Um91bmRTdGF0ZShzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCByb3VuZE51bTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgxLCBNYXRoLm1pbihST1VORF9DT05GSUdTLmxlbmd0aCwgcm91bmROdW0pKTtcbiAgY29uc3QgY2ZnID0gUk9VTkRfQ09ORklHU1tjbGFtcGVkIC0gMV07XG4gIHN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgc3RhdGUucm91bmQgPSBjbGFtcGVkO1xuICBzdGF0ZS5yb3VuZE5hbWUgPSBjZmcubmFtZTtcbiAgc3RhdGUuZGlzdGFuY2UgPSAwO1xuICBzdGF0ZS50YXJnZXREaXN0YW5jZSA9IGNmZy5kaXN0YW5jZU1ldGVycztcbiAgc3RhdGUucmFjZVRpbWUgPSAwO1xuICBzdGF0ZS5wYXJUaW1lID0gY2ZnLnBhclNlY29uZHM7XG4gIHN0YXRlLnBhdGh3YXkgPSAnYWVyb2JpYyc7XG4gIHN0YXRlLmdsdWNvc2VGbG93ID0gMC43MjtcbiAgc3RhdGUub3h5Z2VuRmxvdyA9IDAuODI7XG4gIHN0YXRlLm94eWdlblN1cHBseSA9IDk1O1xuICBzdGF0ZS5weXJ1dmF0ZUJ1ZmZlciA9IDQ1O1xuICBzdGF0ZS5zdGFtaW5hID0gOTI7XG4gIHN0YXRlLmxhY3RpY0FjaWQgPSAwO1xuICBzdGF0ZS5zdHVtYmxlVGltZXIgPSAwO1xuICBzdGF0ZS5hY2lkQm9vc3RUaW1lciA9IDA7XG4gIHN0YXRlLmZhdGlndWVUaW1lciA9IDA7XG4gIHN0YXRlLm92ZXJsb2FkQ291bnQgPSAwO1xuICBzdGF0ZS5zdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICBzdGF0ZS5jcm93ZEV4Y2l0ZW1lbnQgPSAwLjI1O1xuICBzdGF0ZS5jdXJyZW50Wm9uZSA9IGNmZy56b25lc1swXS50eXBlO1xuICBzdGF0ZS5jdXJyZW50Wm9uZUxhYmVsID0gY2ZnLnpvbmVzWzBdLmxhYmVsO1xuICBzdGF0ZS5zdGF0dXNCYW5uZXIgPSBgUk9VTkQgJHtjbGFtcGVkfTogJHtjZmcuem9uZXNbMF0ubGFiZWx9YDtcbiAgc3RhdGUuc3RhdHVzQmFubmVyVGltZXIgPSAyLjQ7XG4gIHN0YXRlLmxhc3RSZXN1bHRXb24gPSBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJMYWN0aWNPdmVybG9hZChzdGF0ZTogU2ltdWxhdGlvblN0YXRlKTogdm9pZCB7XG4gIGNvbnN0IGVuenltZUx2bCA9IHN0YXRlLnVwZ3JhZGVzLmVuenltZTtcbiAgY29uc3QgcmVjb3ZlcnlGYWN0b3IgPSBNYXRoLm1heCgwLjQsIDEgLSBlbnp5bWVMdmwgKiAwLjE2KTtcblxuICBzdGF0ZS5vdmVybG9hZENvdW50ICs9IDE7XG4gIHN0YXRlLmxhY3RpY0FjaWQgPSA4MjsgLy8gRHJvcHMgc2xpZ2h0bHkgYXMgb3ZlcmxvYWQgZGlzY2hhcmdlcywgdGhlbiBjb250aW51ZXMgY2xlYXJpbmdcblxuICAvLyBBTEwgVEhSRUUgUEVOQUxUWS9SSVNLIEVGRkVDVFMgVFJJR0dFUkVEIFNJTVVMVEFORU9VU0xZOlxuICAvLyAxLiBTdWRkZW4gc3R1bWJsZSBjb3N0aW5nIHByZWNpb3VzIHNlY29uZHNcbiAgc3RhdGUuc3R1bWJsZVRpbWVyID0gMS40NSAqIHJlY292ZXJ5RmFjdG9yO1xuICAvLyAyLiBIaWdoLXJpc2sgYWNpZC1ib29zdCBzcGVlZCBzdXJnZSAoa2lja3MgaW4gaW1tZWRpYXRlbHkgb3V0IG9mIHN0dW1ibGUgc2hvY2shKVxuICBzdGF0ZS5hY2lkQm9vc3RUaW1lciA9IDIuODtcbiAgLy8gMy4gVGVtcG9yYXJ5IGZhdGlndWUgc2xvdy1kb3duIChsaW5nZXJpbmcgbWV0YWJvbGljIGRyYWcpXG4gIHN0YXRlLmZhdGlndWVUaW1lciA9IDQuNiAqIHJlY292ZXJ5RmFjdG9yO1xuXG4gIHN0YXRlLnN1cmdlQWN0aXZlID0gdHJ1ZTtcbiAgc3RhdGUuY3Jvd2RFeGNpdGVtZW50ID0gMS4wO1xuICBzdGF0ZS5zdGF0dXNCYW5uZXIgPSAnTEFDVElDIE9WRVJMT0FEISBTVFVNQkxFICsgQUNJRC1CT09TVCBTVVJHRSArIEZBVElHVUUhJztcbiAgc3RhdGUuc3RhdHVzQmFubmVyVGltZXIgPSAzLjI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihzdGF0ZTogU2ltdWxhdGlvblN0YXRlLCByYXdEdDogbnVtYmVyKTogU2ltU3RlcEV2ZW50cyB7XG4gIGNvbnN0IGV2ZW50czogU2ltU3RlcEV2ZW50cyA9IHtcbiAgICBvdmVybG9hZFRyaWdnZXJlZDogZmFsc2UsXG4gICAgc3VyZ2VTdGFydGVkOiBmYWxzZSxcbiAgICBhdHBCdXJzdDogZmFsc2UsXG4gICAgcm91bmRGaW5pc2hlZDogZmFsc2UsXG4gICAgcm91bmRGYWlsZWQ6IGZhbHNlLFxuICAgIHpvbmVDaGFuZ2VkOiBudWxsLFxuICB9O1xuXG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGV2ZW50cztcbiAgY29uc3QgZHQgPSBNYXRoLm1pbihNYXRoLm1heChyYXdEdCwgMCksIDAuMSk7XG4gIGlmIChkdCA8PSAwKSByZXR1cm4gZXZlbnRzO1xuXG4gIGNvbnN0IGNmZyA9IFJPVU5EX0NPTkZJR1NbTWF0aC5tYXgoMCwgTWF0aC5taW4oUk9VTkRfQ09ORklHUy5sZW5ndGggLSAxLCBzdGF0ZS5yb3VuZCAtIDEpKV07XG4gIGNvbnN0IHByb2dyZXNzID0gTWF0aC5taW4oMSwgc3RhdGUuZGlzdGFuY2UgLyBNYXRoLm1heCgxLCBzdGF0ZS50YXJnZXREaXN0YW5jZSkpO1xuXG4gIC8vIERldGVybWluZSBjdXJyZW50IHJhY2Ugem9uZVxuICBsZXQgem9uZSA9IGNmZy56b25lc1tjZmcuem9uZXMubGVuZ3RoIC0gMV07XG4gIGZvciAoY29uc3QgeiBvZiBjZmcuem9uZXMpIHtcbiAgICBpZiAocHJvZ3Jlc3MgPj0gei5zdGFydFBjdCAmJiBwcm9ncmVzcyA8IHouZW5kUGN0KSB7XG4gICAgICB6b25lID0gejtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuICBpZiAoem9uZS5sYWJlbCAhPT0gc3RhdGUuY3VycmVudFpvbmVMYWJlbCkge1xuICAgIHN0YXRlLmN1cnJlbnRab25lID0gem9uZS50eXBlO1xuICAgIHN0YXRlLmN1cnJlbnRab25lTGFiZWwgPSB6b25lLmxhYmVsO1xuICAgIGV2ZW50cy56b25lQ2hhbmdlZCA9IHpvbmUubGFiZWw7XG4gICAgc3RhdGUuc3RhdHVzQmFubmVyID0gYCR7em9uZS5sYWJlbH1gO1xuICAgIHN0YXRlLnN0YXR1c0Jhbm5lclRpbWVyID0gMi4yO1xuICB9XG5cbiAgLy8gVXBncmFkZSBtdWx0aXBsaWVyc1xuICBjb25zdCBtaXRvTXVsdCA9IDEgKyBzdGF0ZS51cGdyYWRlcy5taXRvY2hvbmRyaWEgKiAwLjI1O1xuICBjb25zdCB2YXNjdWxhck11bHQgPSAxICsgc3RhdGUudXBncmFkZXMudmFzY3VsYXIgKiAwLjI1O1xuICBjb25zdCBlbnp5bWVDbGVhck11bHQgPSAxICsgc3RhdGUudXBncmFkZXMuZW56eW1lICogMC4zNTtcblxuICAvLyBEZWNyZW1lbnQgYWN0aXZlIHRpbWVyc1xuICBpZiAoc3RhdGUuc3RhdHVzQmFubmVyVGltZXIgPiAwKSB7XG4gICAgc3RhdGUuc3RhdHVzQmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCBzdGF0ZS5zdGF0dXNCYW5uZXJUaW1lciAtIGR0KTtcbiAgfVxuICBpZiAoc3RhdGUuc3R1bWJsZVRpbWVyID4gMCkge1xuICAgIHN0YXRlLnN0dW1ibGVUaW1lciA9IE1hdGgubWF4KDAsIHN0YXRlLnN0dW1ibGVUaW1lciAtIGR0KTtcbiAgfVxuICBpZiAoc3RhdGUuYWNpZEJvb3N0VGltZXIgPiAwKSB7XG4gICAgc3RhdGUuYWNpZEJvb3N0VGltZXIgPSBNYXRoLm1heCgwLCBzdGF0ZS5hY2lkQm9vc3RUaW1lciAtIGR0KTtcbiAgfVxuICBpZiAoc3RhdGUuZmF0aWd1ZVRpbWVyID4gMCkge1xuICAgIHN0YXRlLmZhdGlndWVUaW1lciA9IE1hdGgubWF4KDAsIHN0YXRlLmZhdGlndWVUaW1lciAtIGR0KTtcbiAgfVxuXG4gIC8vIE94eWdlbiBzdXBwbHkgZHluYW1pY3M6IHZhc2N1bGFyIHZhbHZlICsgem9uZSBPMiBhdmFpbGFiaWxpdHkgKyBWYXNjdWxhciBVcGdyYWRlXG4gIGNvbnN0IHRhcmdldE8yID0gTWF0aC5taW4oXG4gICAgMTAwLFxuICAgIHN0YXRlLm94eWdlbkZsb3cgKiAxMDAgKiB6b25lLm8yU3VwcGx5TXVsdCAqICgwLjg4ICsgdmFzY3VsYXJNdWx0ICogMC4xOClcbiAgKTtcbiAgY29uc3QgbzJSYXRlID0gc3RhdGUucGF0aHdheSA9PT0gJ2Flcm9iaWMnID8gMi42ICogdmFzY3VsYXJNdWx0IDogNC4yICogdmFzY3VsYXJNdWx0O1xuICBzdGF0ZS5veHlnZW5TdXBwbHkgKz0gKHRhcmdldE8yIC0gc3RhdGUub3h5Z2VuU3VwcGx5KSAqIE1hdGgubWluKDEsIGR0ICogbzJSYXRlKTtcblxuICAvLyBHbHljb2x5c2lzIHNwbGl0cyBHbHVjb3NlIC0+IFB5cnV2YXRlICgrMiBBVFAgYmFzZWxpbmUpXG4gIGNvbnN0IGdseWNvbHlzaXNSYXRlID0gc3RhdGUuZ2x1Y29zZUZsb3cgKiAzMCAqIChzdGF0ZS5wYXRod2F5ID09PSAnYW5hZXJvYmljJyA/IDEuNTUgOiAxLjApO1xuICBzdGF0ZS5weXJ1dmF0ZUJ1ZmZlciA9IE1hdGgubWF4KFxuICAgIDAsXG4gICAgTWF0aC5taW4oMTAwLCBzdGF0ZS5weXJ1dmF0ZUJ1ZmZlciArIChnbHljb2x5c2lzUmF0ZSAtIDIyKSAqIGR0KVxuICApO1xuXG4gIC8vIE1ldGFib2xpYyBBVFAgZ2VuZXJhdGlvblxuICBjb25zdCBmYXRpZ3VlUGVuYWx0eSA9IHN0YXRlLmZhdGlndWVUaW1lciA+IDAgPyAwLjY4ICsgc3RhdGUudXBncmFkZXMuZW56eW1lICogMC4wNSA6IDEuMDtcbiAgbGV0IGF0cFJhdGUgPSAwO1xuXG4gIGlmIChzdGF0ZS5wYXRod2F5ID09PSAnYWVyb2JpYycpIHtcbiAgICAvLyBIaWdoLXlpZWxkIEFlcm9iaWMgUmVzcGlyYXRpb24gKH4zNiBBVFAgcGVyIGdsdWNvc2Ugd2hlbiBPMiBpcyBwbGVudGlmdWwhKVxuICAgIGNvbnN0IG8yRmFjdG9yID0gTWF0aC5taW4oMSwgc3RhdGUub3h5Z2VuU3VwcGx5IC8gNjIpO1xuICAgIGNvbnN0IHN1YnN0cmF0ZUZhY3RvciA9IE1hdGgubWluKDEsIHN0YXRlLmdsdWNvc2VGbG93ICogMS4yNSk7XG4gICAgLy8gfjM2IEFUUCBzY2FsaW5nXG4gICAgYXRwUmF0ZSA9ICg2ICsgNTIgKiBvMkZhY3RvciAqIHN1YnN0cmF0ZUZhY3RvcikgKiBtaXRvTXVsdCAqIGZhdGlndWVQZW5hbHR5O1xuXG4gICAgLy8gTGFjdGljIGFjaWQgbmF0dXJhbGx5IGNsZWFycyBpbiBBZXJvYmljIG1vZGUgd2hlbiBPMiBpcyBwcmVzZW50XG4gICAgY29uc3QgY2xlYXJSYXRlID0gKDExICsgMTIgKiBvMkZhY3RvcikgKiBlbnp5bWVDbGVhck11bHQ7XG4gICAgc3RhdGUubGFjdGljQWNpZCA9IE1hdGgubWF4KDAsIHN0YXRlLmxhY3RpY0FjaWQgLSBjbGVhclJhdGUgKiBkdCk7XG4gIH0gZWxzZSB7XG4gICAgLy8gQW5hZXJvYmljIExhY3RpYy1BY2lkIEZlcm1lbnRhdGlvbiAoMiBBVFAgcmFwaWQgYnVyc3RzIHdpdGhvdXQgbmVlZGluZyBPMiEpXG4gICAgLy8gR2x5Y29seXNpcyBydW5zIGF0IGh5cGVyLXNwZWVkIHRvIHN1c3RhaW4gc3ByaW50IGJ1cnN0cywgcHJvZHVjaW5nIGltbWVkaWF0ZSBBVFAgKyBMYWN0aWMgQWNpZFxuICAgIGNvbnN0IGJ1cnN0RmFjdG9yID0gMC41NSArIHN0YXRlLmdsdWNvc2VGbG93ICogMC44NTtcbiAgICBhdHBSYXRlID0gKDM4ICsgMzQgKiBidXJzdEZhY3RvcikgKiAoMC44NSArIG1pdG9NdWx0ICogMC4xNSkgKiAoc3RhdGUuZmF0aWd1ZVRpbWVyID4gMCA/IDAuODQgOiAxLjApO1xuXG4gICAgLy8gTGFjdGljIGFjaWQgYnVpbGRzIHJhcGlkbHkgZHVyaW5nIGZlcm1lbnRhdGlvblxuICAgIGNvbnN0IGJ1aWxkdXBSYXRlID0gKDE1ICsgc3RhdGUuZ2x1Y29zZUZsb3cgKiAxNikgLyAoMSArIHN0YXRlLnVwZ3JhZGVzLmVuenltZSAqIDAuMSk7XG4gICAgc3RhdGUubGFjdGljQWNpZCA9IE1hdGgubWluKDEwMCwgc3RhdGUubGFjdGljQWNpZCArIGJ1aWxkdXBSYXRlICogZHQpO1xuICB9XG5cbiAgLy8gVHJpZ2dlciBMYWN0aWMgQWNpZCBPdmVybG9hZCB3aGVuIGhpdHRpbmcgMTAwJVxuICBpZiAoc3RhdGUubGFjdGljQWNpZCA+PSAxMDAgJiYgc3RhdGUuc3R1bWJsZVRpbWVyIDw9IDApIHtcbiAgICB0cmlnZ2VyTGFjdGljT3ZlcmxvYWQoc3RhdGUpO1xuICAgIGV2ZW50cy5vdmVybG9hZFRyaWdnZXJlZCA9IHRydWU7XG4gIH1cblxuICBzdGF0ZS5hdHBPdXRwdXRSYXRlID0gYXRwUmF0ZTtcbiAgc3RhdGUuYXRwRGVtYW5kUmF0ZSA9IGNmZy5iYXNlRGVtYW5kICogem9uZS5kZW1hbmRNdWx0O1xuXG4gIC8vIFN0YW1pbmEgdHJhY2tzIGJhbGFuY2UgYmV0d2VlbiBBVFAgb3V0cHV0IGFuZCBSdW5uZXIgZGVtYW5kXG4gIGNvbnN0IGVuZXJneURlbHRhID0gKHN0YXRlLmF0cE91dHB1dFJhdGUgLSBzdGF0ZS5hdHBEZW1hbmRSYXRlKSAqIDAuNTU7XG4gIHN0YXRlLnN0YW1pbmEgPSBNYXRoLm1heCg4LCBNYXRoLm1pbigxMDAsIHN0YXRlLnN0YW1pbmEgKyBlbmVyZ3lEZWx0YSAqIGR0KSk7XG5cbiAgLy8gUnVubmVyIFNwZWVkIChtZXRlcnMvc2VjKVxuICBjb25zdCBiYXNlUGFjZSA9IHN0YXRlLnRhcmdldERpc3RhbmNlIC8gc3RhdGUucGFyVGltZTsgLy8gUGFyIHNwZWVkIG5lZWRlZCB0byBiZWF0IGNsb2NrXG4gIGNvbnN0IGVuZXJneVJhdGlvID0gTWF0aC5taW4oMS40MiwgTWF0aC5tYXgoMC4zOCwgc3RhdGUuYXRwT3V0cHV0UmF0ZSAvIE1hdGgubWF4KDEyLCBzdGF0ZS5hdHBEZW1hbmRSYXRlKSkpO1xuICBjb25zdCBzdGFtaW5hRmFjdG9yID0gMC41OCArIChzdGF0ZS5zdGFtaW5hIC8gMTAwKSAqIDAuNTY7XG5cbiAgbGV0IHNwZWVkTXVsdCA9IGVuZXJneVJhdGlvICogc3RhbWluYUZhY3RvcjtcblxuICAvLyBBcHBseSB0aGUgMyBvdmVybG9hZCBlZmZlY3RzIHRvIHNwZWVkOlxuICBpZiAoc3RhdGUuc3R1bWJsZVRpbWVyID4gMCkge1xuICAgIC8vIDEuIFN1ZGRlbiBzdHVtYmxlIGRyb3BzIHNwZWVkIHNoYXJwbHkgZm9yIH4xLjRzXG4gICAgc3BlZWRNdWx0ICo9IDAuMjg7XG4gIH0gZWxzZSBpZiAoc3RhdGUuYWNpZEJvb3N0VGltZXIgPiAwKSB7XG4gICAgLy8gMi4gSGlnaC1yaXNrIGFjaWQtYm9vc3Qgc3BlZWQgc3VyZ2Ugcm9ja2V0cyB0aGUgcnVubmVyIGZvcndhcmQhXG4gICAgc3BlZWRNdWx0ICo9IDEuNDg7XG4gIH0gZWxzZSBpZiAoc3RhdGUuZmF0aWd1ZVRpbWVyID4gMCkge1xuICAgIC8vIDMuIFRlbXBvcmFyeSBmYXRpZ3VlIHNsb3ctZG93biBkcmFncyBzcGVlZCB1bnRpbCBlbnp5bWVzIHJlY292ZXJcbiAgICBzcGVlZE11bHQgKj0gMC43MiArIHN0YXRlLnVwZ3JhZGVzLmVuenltZSAqIDAuMDQ7XG4gIH1cblxuICAvLyBBbmFlcm9iaWMgc3ByaW50IGJvbnVzIGluIHNwcmludC9raWNrIHpvbmVzXG4gIGlmIChzdGF0ZS5wYXRod2F5ID09PSAnYW5hZXJvYmljJyAmJiAoem9uZS50eXBlID09PSAnc3ByaW50JyB8fCB6b25lLnR5cGUgPT09ICdraWNrJykgJiYgc3RhdGUuc3R1bWJsZVRpbWVyIDw9IDApIHtcbiAgICBzcGVlZE11bHQgKj0gMS4xNDtcbiAgfVxuXG4gIHN0YXRlLnJ1bm5lclNwZWVkID0gTWF0aC5tYXgoMTAsIGJhc2VQYWNlICogc3BlZWRNdWx0KTtcbiAgc3RhdGUuZGlzdGFuY2UgPSBNYXRoLm1pbihzdGF0ZS50YXJnZXREaXN0YW5jZSwgc3RhdGUuZGlzdGFuY2UgKyBzdGF0ZS5ydW5uZXJTcGVlZCAqIGR0KTtcbiAgc3RhdGUucmFjZVRpbWUgKz0gZHQ7XG5cbiAgLy8gQWNjdW11bGF0ZSBBVFAgQ3JlZGl0cyAmIFNjb3JlXG4gIGNvbnN0IGF0cEdhaW4gPSBzdGF0ZS5hdHBPdXRwdXRSYXRlICogZHQgKiAwLjMyO1xuICBzdGF0ZS50b3RhbEF0cEdlbmVyYXRlZCArPSBhdHBHYWluO1xuICBzdGF0ZS5zY29yZSArPSBNYXRoLnJvdW5kKHN0YXRlLnJ1bm5lclNwZWVkICogZHQgKiAoc3RhdGUuc3VyZ2VBY3RpdmUgPyAxLjggOiAxLjApKTtcblxuICAvLyBTdXJnZSAmIFN0YWRpdW0gQ3Jvd2QgRXhjaXRlbWVudFxuICBjb25zdCB3YXNTdXJnaW5nID0gc3RhdGUuc3VyZ2VBY3RpdmU7XG4gIGNvbnN0IGlzSGlnaE91dHB1dFN1cmdlID1cbiAgICBzdGF0ZS5zdHVtYmxlVGltZXIgPD0gMCAmJlxuICAgIChzdGF0ZS5hY2lkQm9vc3RUaW1lciA+IDAgfHxcbiAgICAgIChlbmVyZ3lSYXRpbyA+IDEuMTIgJiYgc3RhdGUuc3RhbWluYSA+IDU1KSB8fFxuICAgICAgKHN0YXRlLnBhdGh3YXkgPT09ICdhbmFlcm9iaWMnICYmICh6b25lLnR5cGUgPT09ICdzcHJpbnQnIHx8IHpvbmUudHlwZSA9PT0gJ2tpY2snKSkpO1xuXG4gIHN0YXRlLnN1cmdlQWN0aXZlID0gaXNIaWdoT3V0cHV0U3VyZ2U7XG4gIGlmIChzdGF0ZS5zdXJnZUFjdGl2ZSAmJiAhd2FzU3VyZ2luZykge1xuICAgIGV2ZW50cy5zdXJnZVN0YXJ0ZWQgPSB0cnVlO1xuICB9XG4gIGlmIChlbmVyZ3lSYXRpbyA+IDEuMTggJiYgTWF0aC5yYW5kb20oKSA8IGR0ICogMS40KSB7XG4gICAgZXZlbnRzLmF0cEJ1cnN0ID0gdHJ1ZTtcbiAgfVxuXG4gIGNvbnN0IHRhcmdldENyb3dkID0gc3RhdGUuc3VyZ2VBY3RpdmUgPyAxLjAgOiB6b25lLnR5cGUgPT09ICdraWNrJyA/IDAuNzUgOiAwLjIyO1xuICBzdGF0ZS5jcm93ZEV4Y2l0ZW1lbnQgKz0gKHRhcmdldENyb3dkIC0gc3RhdGUuY3Jvd2RFeGNpdGVtZW50KSAqIE1hdGgubWluKDEsIGR0ICogMy41KTtcblxuICAvLyBDaGVjayBSb3VuZCBGaW5pc2ggb3IgVGltZSBFeHBpcnlcbiAgaWYgKHN0YXRlLmRpc3RhbmNlID49IHN0YXRlLnRhcmdldERpc3RhbmNlKSB7XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoc3RhdGUucGFyVGltZSAtIHN0YXRlLnJhY2VUaW1lKSAqIDE4KSk7XG4gICAgY29uc3QgZWFybmVkQ3JlZGl0cyA9IE1hdGgucm91bmQoOTUgKyBzdGF0ZS5yb3VuZCAqIDQ1ICsgdGltZUJvbnVzICogMC42NSk7XG4gICAgc3RhdGUuYXRwQ3JlZGl0cyArPSBlYXJuZWRDcmVkaXRzO1xuICAgIHN0YXRlLnNjb3JlICs9IDM1MCAqIHN0YXRlLnJvdW5kICsgdGltZUJvbnVzICogNTtcbiAgICBzdGF0ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChzdGF0ZS5oaWdoU2NvcmUsIHN0YXRlLnNjb3JlKTtcbiAgICBzdGF0ZS5sYXN0UmVzdWx0V29uID0gdHJ1ZTtcblxuICAgIGlmIChzdGF0ZS5yb3VuZCA+PSBST1VORF9DT05GSUdTLmxlbmd0aCkge1xuICAgICAgaWYgKHN0YXRlLmJlc3Q1a1RpbWUgPT09IG51bGwgfHwgc3RhdGUucmFjZVRpbWUgPCBzdGF0ZS5iZXN0NWtUaW1lKSB7XG4gICAgICAgIHN0YXRlLmJlc3Q1a1RpbWUgPSBNYXRoLnJvdW5kKHN0YXRlLnJhY2VUaW1lICogMTApIC8gMTA7XG4gICAgICB9XG4gICAgICBzdGF0ZS5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXRlLnNjcmVlbiA9ICd1cGdyYWRlJztcbiAgICB9XG4gICAgZXZlbnRzLnJvdW5kRmluaXNoZWQgPSB0cnVlO1xuICB9IGVsc2UgaWYgKHN0YXRlLnJhY2VUaW1lID49IHN0YXRlLnBhclRpbWUgKyAxOCkge1xuICAgIC8vIE1pc3NlZCBjdXRvZmYgdGltZSBieSB0b28gbXVjaCAtPiBhbGxvdyB1cGdyYWRlcyB3aXRoIGNvbnNvbGF0aW9uIEFUUCBvciByZXRyeVxuICAgIGNvbnN0IGNvbnNvbGF0aW9uID0gTWF0aC5yb3VuZCg2MCArIHByb2dyZXNzICogNzApO1xuICAgIHN0YXRlLmF0cENyZWRpdHMgKz0gY29uc29sYXRpb247XG4gICAgc3RhdGUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc3RhdGUuaGlnaFNjb3JlLCBzdGF0ZS5zY29yZSk7XG4gICAgc3RhdGUubGFzdFJlc3VsdFdvbiA9IGZhbHNlO1xuICAgIHN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgZXZlbnRzLnJvdW5kRmFpbGVkID0gdHJ1ZTtcbiAgfVxuXG4gIHJldHVybiBldmVudHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdXJjaGFzZVVwZ3JhZGUoXG4gIHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsXG4gIGtleToga2V5b2YgVXBncmFkZUxldmVsc1xuKTogYm9vbGVhbiB7XG4gIGNvbnN0IGN1cnJlbnQgPSBzdGF0ZS51cGdyYWRlc1trZXldO1xuICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QoY3VycmVudCk7XG4gIGlmIChjb3N0ID09PSBudWxsIHx8IHN0YXRlLmF0cENyZWRpdHMgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gIHN0YXRlLmF0cENyZWRpdHMgLT0gY29zdDtcbiAgc3RhdGUudXBncmFkZXNba2V5XSA9IGN1cnJlbnQgKyAxO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFBhdGh3YXlNb2RlKHN0YXRlOiBTaW11bGF0aW9uU3RhdGUsIG1vZGU6IFBhdGh3YXlNb2RlKTogYm9vbGVhbiB7XG4gIGlmIChzdGF0ZS5wYXRod2F5ID09PSBtb2RlKSByZXR1cm4gZmFsc2U7XG4gIHN0YXRlLnBhdGh3YXkgPSBtb2RlO1xuICByZXR1cm4gdHJ1ZTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdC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SUFDUixpQkFBaUI7QUFBQSxJQUNqQixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIsdUNBQStCLElBQUk7QUFDbkMsWUFBSSxLQUFLLFFBQVE7QUFDZixlQUFLLE9BQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDdEQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsV0FBVztBQUFBLEVBQ2hDO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJsdCIsICJQaGFzZXIiXQp9Cg==
