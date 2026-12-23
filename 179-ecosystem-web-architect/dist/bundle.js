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

  // ../tmp/pf-build-phaser-shim-JgDKB1/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-JgDKB1/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    init(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_field_guide.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const map = {
        connect: "assets/audio/sfx_connect.wav",
        disconnect: "assets/audio/sfx_disconnect.wav",
        invalid: "assets/audio/sfx_invalid.wav",
        click: "assets/audio/sfx_click.wav",
        warning: "assets/audio/sfx_warning.wav",
        mutation: "assets/audio/sfx_mutation.wav",
        victory: "assets/audio/sfx_victory.wav",
        upgrade: "assets/audio/sfx_upgrade.wav"
      };
      for (const [key, src] of Object.entries(map)) {
        this.sfx[key] = new import_howler.Howl({
          src: [src],
          volume: key === "click" ? 0.45 : 0.62,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      if (this.unlocked) return;
      this.unlocked = true;
      if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
        import_howler.Howler.ctx.resume().catch(() => {
        });
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    play(name) {
      if (this.muted) return;
      if (!this.unlocked) this.unlockAndStartBgm();
      this.sfx[name]?.play();
    }
    setMuted(m) {
      this.muted = m;
      import_howler.Howler.mute(m);
    }
    isMuted() {
      return this.muted;
    }
  };
  var soundManager = new SoundManager();

  // src/levels.ts
  var STAGES = [
    // 1. GRASSLAND 1
    {
      id: "grassland_1",
      index: 0,
      biome: "grassland",
      biomeLabel: "Grassland Biome",
      name: "Savanna Meadow",
      subtitle: "Wire Sun \u2192 Producer \u2192 Herbivore \u2192 Carnivore & Decomposer loop",
      targetDurationSec: 22,
      sunOutput: 36,
      tintHex: 16050376,
      species: [
        { id: "sun", name: "Sunlight", latinName: "Solaris lux", role: "sun", spriteKey: "sun", xNorm: 0.13, yNorm: 0.5, startEnergy: 100 },
        { id: "grass", name: "Prairie Grass", latinName: "Bouteloua", role: "producer", spriteKey: "grass_prairie", xNorm: 0.34, yNorm: 0.46, startEnergy: 64 },
        { id: "hare", name: "Prairie Hare", latinName: "Lepus townsendii", role: "herbivore", spriteKey: "herb_hare", xNorm: 0.58, yNorm: 0.33, startEnergy: 60 },
        { id: "fox", name: "Red Fox", latinName: "Vulpes vulpes", role: "carnivore", spriteKey: "carn_fox", xNorm: 0.82, yNorm: 0.44, startEnergy: 58 },
        { id: "fungi", name: "Meadow Fungi", latinName: "Cantharellus", role: "decomposer", spriteKey: "decomp_mushroom", xNorm: 0.56, yNorm: 0.75, startEnergy: 62 }
      ],
      presetLinks: [
        ["sun", "grass"]
      ],
      disruptions: [
        {
          type: "drought",
          triggerAtSec: 10,
          durationSec: 6.5,
          title: "Drought Wave",
          description: "Cloud cover & dry winds dim sunlight by 42%!"
        }
      ],
      resilientSeedDef: {
        id: "seed_acacia",
        name: "Hardy Acacia",
        latinName: "Acacia robusta",
        role: "producer",
        spriteKey: "grass_acacia",
        xNorm: 0.34,
        yNorm: 0.74,
        startEnergy: 72,
        isResilient: true
      }
    },
    // 2. GRASSLAND 2
    {
      id: "grassland_2",
      index: 1,
      biome: "grassland",
      biomeLabel: "Grassland Biome",
      name: "Great Plains",
      subtitle: "Balance dual producers, apex predators & an invasive viper",
      targetDurationSec: 28,
      sunOutput: 44,
      tintHex: 15917754,
      species: [
        { id: "sun", name: "Sunlight", latinName: "Solaris lux", role: "sun", spriteKey: "sun", xNorm: 0.11, yNorm: 0.5, startEnergy: 100 },
        { id: "grass", name: "Prairie Grass", latinName: "Bouteloua", role: "producer", spriteKey: "grass_prairie", xNorm: 0.3, yNorm: 0.31, startEnergy: 62 },
        { id: "acacia", name: "Savanna Acacia", latinName: "Vachellia", role: "producer", spriteKey: "grass_acacia", xNorm: 0.3, yNorm: 0.67, startEnergy: 66, isRare: true },
        { id: "hare", name: "Prairie Hare", latinName: "Lepus", role: "herbivore", spriteKey: "herb_hare", xNorm: 0.53, yNorm: 0.27, startEnergy: 58 },
        { id: "gazelle", name: "Plains Gazelle", latinName: "Eudorcas", role: "herbivore", spriteKey: "herb_gazelle", xNorm: 0.53, yNorm: 0.54, startEnergy: 60 },
        { id: "fox", name: "Red Fox", latinName: "Vulpes vulpes", role: "carnivore", spriteKey: "carn_fox", xNorm: 0.78, yNorm: 0.29, startEnergy: 56 },
        { id: "hawk", name: "Steppe Hawk", latinName: "Buteo rufinus", role: "carnivore", spriteKey: "carn_hawk", xNorm: 0.8, yNorm: 0.6, startEnergy: 58, isRare: true },
        { id: "fungi", name: "Meadow Fungi", latinName: "Cantharellus", role: "decomposer", spriteKey: "decomp_mushroom", xNorm: 0.53, yNorm: 0.8, startEnergy: 64 }
      ],
      presetLinks: [
        ["sun", "grass"],
        ["sun", "acacia"]
      ],
      disruptions: [
        {
          type: "wildfire",
          triggerAtSec: 9,
          durationSec: 6,
          title: "Brush Wildfire",
          description: "Dry heat scorches prairie grass! Resilient trees hold strong."
        },
        {
          type: "invasive",
          triggerAtSec: 18,
          durationSec: 9,
          title: "Invasive Viper Arrives!",
          description: "Sever its red siphon or route a predator/decomposer!"
        }
      ],
      resilientSeedDef: {
        id: "seed_acacia_2",
        name: "Seed-Bank Acacia",
        latinName: "Acacia fortis",
        role: "producer",
        spriteKey: "grass_acacia",
        xNorm: 0.3,
        yNorm: 0.82,
        startEnergy: 74,
        isResilient: true
      }
    },
    // 3. RAINFOREST 1
    {
      id: "rainforest_1",
      index: 2,
      biome: "rainforest",
      biomeLabel: "Rainforest Biome",
      name: "Emerald Understory",
      subtitle: "Manage lush monsoon surges & seasonal fungal blight",
      targetDurationSec: 26,
      sunOutput: 40,
      tintHex: 14478296,
      species: [
        { id: "sun", name: "Canopy Sun", latinName: "Solaris lux", role: "sun", spriteKey: "sun", xNorm: 0.12, yNorm: 0.5, startEnergy: 100 },
        { id: "fern", name: "Giant Fern", latinName: "Dicksonia", role: "producer", spriteKey: "rain_fern", xNorm: 0.33, yNorm: 0.47, startEnergy: 68 },
        { id: "toucan", name: "Keel Toucan", latinName: "Ramphastos", role: "herbivore", spriteKey: "rain_toucan", xNorm: 0.58, yNorm: 0.31, startEnergy: 60 },
        { id: "jaguar", name: "Spotted Jaguar", latinName: "Panthera onca", role: "carnivore", spriteKey: "rain_jaguar", xNorm: 0.82, yNorm: 0.45, startEnergy: 58, isRare: true },
        { id: "rfungi", name: "Bracket Fungi", latinName: "Trametes", role: "decomposer", spriteKey: "rain_fungi", xNorm: 0.57, yNorm: 0.76, startEnergy: 65 }
      ],
      presetLinks: [
        ["sun", "fern"]
      ],
      disruptions: [
        {
          type: "monsoon",
          triggerAtSec: 8,
          durationSec: 6.5,
          title: "Monsoon Rains",
          description: "Rain supercharges ferns! Ensure herbivores prevent overrun."
        },
        {
          type: "blight",
          triggerAtSec: 17,
          durationSec: 6.5,
          title: "Fungal Blight",
          description: "Spores slow decomposers by 45% \u2014 keep multiple inputs wired!"
        }
      ],
      resilientSeedDef: {
        id: "seed_fern",
        name: "Hardy Bromeliad",
        latinName: "Guzmania fortis",
        role: "producer",
        spriteKey: "rain_fern",
        xNorm: 0.33,
        yNorm: 0.76,
        startEnergy: 74,
        isResilient: true
      }
    },
    // 4. RAINFOREST 2
    {
      id: "rainforest_2",
      index: 3,
      biome: "rainforest",
      biomeLabel: "Rainforest Biome",
      name: "Canopy Crown",
      subtitle: "Dense multi-tier rainforest web under migration & invasive stress",
      targetDurationSec: 30,
      sunOutput: 46,
      tintHex: 14018772,
      species: [
        { id: "sun", name: "Canopy Sun", latinName: "Solaris lux", role: "sun", spriteKey: "sun", xNorm: 0.1, yNorm: 0.5, startEnergy: 100 },
        { id: "fern", name: "Giant Fern", latinName: "Dicksonia", role: "producer", spriteKey: "rain_fern", xNorm: 0.29, yNorm: 0.31, startEnergy: 66 },
        { id: "canopy", name: "Canopy Fig", latinName: "Ficus aurea", role: "producer", spriteKey: "grass_acacia", xNorm: 0.29, yNorm: 0.67, startEnergy: 68, isRare: true },
        { id: "toucan", name: "Keel Toucan", latinName: "Ramphastos", role: "herbivore", spriteKey: "rain_toucan", xNorm: 0.53, yNorm: 0.28, startEnergy: 60 },
        { id: "tapir", name: "Forest Hare", latinName: "Sylvilagus", role: "herbivore", spriteKey: "herb_hare", xNorm: 0.53, yNorm: 0.54, startEnergy: 58 },
        { id: "jaguar", name: "Spotted Jaguar", latinName: "Panthera onca", role: "carnivore", spriteKey: "rain_jaguar", xNorm: 0.8, yNorm: 0.31, startEnergy: 58, isRare: true },
        { id: "hawk", name: "Harpy Hawk", latinName: "Harpia", role: "carnivore", spriteKey: "carn_hawk", xNorm: 0.8, yNorm: 0.6, startEnergy: 56 },
        { id: "rfungi", name: "Bracket Fungi", latinName: "Trametes", role: "decomposer", spriteKey: "rain_fungi", xNorm: 0.53, yNorm: 0.8, startEnergy: 64 }
      ],
      presetLinks: [
        ["sun", "fern"],
        ["sun", "canopy"]
      ],
      disruptions: [
        {
          type: "migration",
          triggerAtSec: 9,
          durationSec: 6,
          title: "Flock Migration Wave",
          description: "Migrating birds swell herbivore ranks \u2014 predators must absorb!"
        },
        {
          type: "invasive",
          triggerAtSec: 18,
          durationSec: 10,
          title: "Invasive Viper Arrives!",
          description: "Cut its red siphon link before herbivores collapse!"
        }
      ],
      resilientSeedDef: {
        id: "seed_fern_2",
        name: "Hardy Bromeliad",
        latinName: "Guzmania fortis",
        role: "producer",
        spriteKey: "rain_fern",
        xNorm: 0.29,
        yNorm: 0.83,
        startEnergy: 75,
        isResilient: true
      }
    },
    // 5. ARCTIC 1
    {
      id: "arctic_1",
      index: 4,
      biome: "arctic",
      biomeLabel: "Arctic Tundra",
      name: "Frozen Lichen Steppe",
      subtitle: "Low polar sunlight demands tight nutrient recycling",
      targetDurationSec: 28,
      sunOutput: 35,
      tintHex: 14674415,
      species: [
        { id: "sun", name: "Polar Sun", latinName: "Solaris borealis", role: "sun", spriteKey: "sun", xNorm: 0.12, yNorm: 0.5, startEnergy: 100 },
        { id: "lichen", name: "Caribou Lichen", latinName: "Cladonia", role: "producer", spriteKey: "arctic_lichen", xNorm: 0.34, yNorm: 0.46, startEnergy: 62 },
        { id: "ahare", name: "Arctic Hare", latinName: "Lepus arcticus", role: "herbivore", spriteKey: "arctic_lemming", xNorm: 0.58, yNorm: 0.32, startEnergy: 58 },
        { id: "owl", name: "Snowy Owl", latinName: "Bubo scandiacus", role: "carnivore", spriteKey: "arctic_owl", xNorm: 0.82, yNorm: 0.45, startEnergy: 56, isRare: true },
        { id: "amold", name: "Tundra Fungi", latinName: "Scutellinia", role: "decomposer", spriteKey: "arctic_mold", xNorm: 0.57, yNorm: 0.76, startEnergy: 62 }
      ],
      presetLinks: [
        ["sun", "lichen"]
      ],
      disruptions: [
        {
          type: "drought",
          triggerAtSec: 9,
          durationSec: 6.5,
          title: "Polar Twilight",
          description: "Low horizon sun dips energy flow by 42%!"
        },
        {
          type: "migration",
          triggerAtSec: 19,
          durationSec: 6,
          title: "Tundra Herd Surge",
          description: "Migrating hares boost herbivore numbers!"
        }
      ],
      resilientSeedDef: {
        id: "seed_lichen",
        name: "Frost-Hardy Willow",
        latinName: "Salix arctica",
        role: "producer",
        spriteKey: "arctic_lichen",
        xNorm: 0.34,
        yNorm: 0.76,
        startEnergy: 74,
        isResilient: true
      }
    },
    // 6. ARCTIC 2
    {
      id: "arctic_2",
      index: 5,
      biome: "arctic",
      biomeLabel: "Arctic Tundra",
      name: "Glacier Basin",
      subtitle: "Master-level Arctic food web with blight & invasive predator",
      targetDurationSec: 32,
      sunOutput: 44,
      tintHex: 14214382,
      species: [
        { id: "sun", name: "Polar Sun", latinName: "Solaris borealis", role: "sun", spriteKey: "sun", xNorm: 0.1, yNorm: 0.5, startEnergy: 100 },
        { id: "lichen", name: "Caribou Lichen", latinName: "Cladonia", role: "producer", spriteKey: "arctic_lichen", xNorm: 0.29, yNorm: 0.31, startEnergy: 62 },
        { id: "willow", name: "Dwarf Willow", latinName: "Salix arctica", role: "producer", spriteKey: "grass_prairie", xNorm: 0.29, yNorm: 0.67, startEnergy: 64, isRare: true },
        { id: "ahare", name: "Arctic Hare", latinName: "Lepus arcticus", role: "herbivore", spriteKey: "arctic_lemming", xNorm: 0.53, yNorm: 0.28, startEnergy: 58 },
        { id: "caribou", name: "Tundra Gazelle", latinName: "Rangifer", role: "herbivore", spriteKey: "herb_gazelle", xNorm: 0.53, yNorm: 0.54, startEnergy: 58 },
        { id: "owl", name: "Snowy Owl", latinName: "Bubo scandiacus", role: "carnivore", spriteKey: "arctic_owl", xNorm: 0.8, yNorm: 0.31, startEnergy: 56, isRare: true },
        { id: "afox", name: "Tundra Fox", latinName: "Vulpes lagopus", role: "carnivore", spriteKey: "carn_fox", xNorm: 0.8, yNorm: 0.6, startEnergy: 56 },
        { id: "amold", name: "Tundra Fungi", latinName: "Scutellinia", role: "decomposer", spriteKey: "arctic_mold", xNorm: 0.53, yNorm: 0.8, startEnergy: 64 }
      ],
      presetLinks: [
        ["sun", "lichen"],
        ["sun", "willow"]
      ],
      disruptions: [
        {
          type: "blight",
          triggerAtSec: 9,
          durationSec: 6.5,
          title: "Permafrost Blight",
          description: "Cold blight slows tundra decomposers!"
        },
        {
          type: "invasive",
          triggerAtSec: 19,
          durationSec: 10,
          title: "Invasive Predator!",
          description: "Sever its red siphon link to protect Arctic herbivores!"
        }
      ],
      resilientSeedDef: {
        id: "seed_lichen_2",
        name: "Frost-Hardy Moss",
        latinName: "Polytrichum",
        role: "producer",
        spriteKey: "arctic_lichen",
        xNorm: 0.29,
        yNorm: 0.83,
        startEnergy: 76,
        isResilient: true
      }
    }
  ];
  var UPGRADE_DEFS = [
    {
      key: "ecoDrone",
      name: "Eco-Survey Drone",
      desc: "Orbits your food web, spotlights fragile links, and boosts flow stability (+18%/lv).",
      costs: [120, 260]
    },
    {
      key: "nutrientBooster",
      name: "Nutrient Booster",
      desc: "Accelerates fungal decomposition (+35%/lv) and shields fungi from blight.",
      costs: [110, 240]
    },
    {
      key: "seedBank",
      name: "Genetic Seed Bank",
      desc: "Plant a resilient bonus Producer during any stage (1 use/lv) immune to drought & fire.",
      costs: [140, 280]
    }
  ];
  var MUTATION_NAMES = [
    "Deep Root Network",
    "Camouflage Coat",
    "Symbiotic Mycelium",
    "Solar Leaf Sheen",
    "Keen Night Vision",
    "Frost-Tolerant Spores",
    "Swift Forager",
    "Apex Agility"
  ];

  // src/platform.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    sciencePoints: 120,
    unlockedStageIndex: 0,
    stageStars: {},
    upgrades: {
      ecoDrone: 0,
      nutrientBooster: 0,
      seedBank: 0
    },
    muted: false
  };
  var memStore = /* @__PURE__ */ new Map();
  function fallbackGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    const m = memStore.get(key);
    return m ? JSON.parse(m) : null;
  }
  function fallbackSet(key, value) {
    const str = JSON.stringify(value);
    memStore.set(key, str);
    try {
      window.localStorage.setItem(key, str);
    } catch {
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    try {
      if (storage?.get) {
        raw = await Promise.race([
          storage.get("ewa_save_v1", null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = fallbackGet("ewa_save_v1");
      }
    } catch {
      raw = fallbackGet("ewa_save_v1");
    }
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const upg = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : {};
    return {
      schemaVersion: 1,
      sciencePoints: Number.isFinite(raw.sciencePoints) ? Math.max(0, raw.sciencePoints) : DEFAULT_SAVE.sciencePoints,
      unlockedStageIndex: Number.isFinite(raw.unlockedStageIndex) ? Math.max(0, Math.min(5, Math.floor(raw.unlockedStageIndex))) : 0,
      stageStars: raw.stageStars && typeof raw.stageStars === "object" ? { ...raw.stageStars } : {},
      upgrades: {
        ecoDrone: Number.isFinite(upg.ecoDrone) ? Math.max(0, Math.min(2, Math.floor(upg.ecoDrone))) : 0,
        nutrientBooster: Number.isFinite(upg.nutrientBooster) ? Math.max(0, Math.min(2, Math.floor(upg.nutrientBooster))) : 0,
        seedBank: Number.isFinite(upg.seedBank) ? Math.max(0, Math.min(2, Math.floor(upg.seedBank))) : 0
      },
      muted: Boolean(raw.muted)
    };
  }
  function saveProgress(data) {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set("ewa_save_v1", data).catch(() => {
      });
    } else {
      fallbackSet("ewa_save_v1", data);
    }
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ ewa_save_v1: getSave() }), { intervalMs: 12e3 });
    }
    return () => {
    };
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/simulation.ts
  function validateLink(from, to, existingLinks) {
    if (from.id === to.id) {
      return { valid: false, reason: "Cannot connect a species to itself." };
    }
    if (existingLinks.some((l) => l.fromId === from.id && l.toId === to.id)) {
      return { valid: false, reason: "Energy thread already exists." };
    }
    if (to.role === "sun") {
      return { valid: false, reason: "Arrows point from energy source to eater \u2014 nothing eats the Sun!" };
    }
    if (to.isInvasive) {
      return { valid: false, reason: "Do not feed the Invasive Viper! Sever its red link or route it to a Carnivore/Decomposer." };
    }
    const f = from.role;
    const t = to.role;
    if (f === "sun") {
      if (t === "producer") return { valid: true, reason: "Photosynthesis link wired!" };
      return { valid: false, reason: "Sunlight flows strictly into Producers (plants & lichen)." };
    }
    if (f === "producer") {
      if (t === "herbivore") return { valid: true, reason: "Grazing link wired!" };
      if (t === "decomposer") return { valid: true, reason: "Plant litter routed to Decomposer!" };
      if (t === "carnivore") {
        return { valid: false, reason: "Carnivores cannot eat Producers directly \u2014 wire a Herbivore in between." };
      }
      return { valid: false, reason: "Producers feed Herbivores or Decomposers." };
    }
    if (f === "herbivore") {
      if (t === "carnivore") return { valid: true, reason: "Predation link wired!" };
      if (t === "decomposer") return { valid: true, reason: "Organic matter routed to Decomposer!" };
      if (t === "producer") {
        return { valid: false, reason: "Energy flows from eaten to eater! Wire Producer \u2192 Herbivore instead." };
      }
      return { valid: false, reason: "Herbivores pass energy to Carnivores or Decomposers." };
    }
    if (f === "carnivore") {
      if (t === "decomposer") return { valid: true, reason: "Apex detritus routed to Decomposer!" };
      if (from.isInvasive && t === "carnivore") {
        return { valid: true, reason: "Apex predator suppresses Invasive Viper!" };
      }
      if (t === "herbivore") {
        return { valid: false, reason: "Reverse arrow! Wire Herbivore \u2192 Carnivore (eaten \u2192 eater)." };
      }
      return { valid: false, reason: "Carnivores return organic matter to Decomposers." };
    }
    if (f === "decomposer") {
      if (t === "producer") return { valid: true, reason: "Nutrient recycling loop completed!" };
      return { valid: false, reason: "Decomposers recycle soil nutrients strictly back to Producers!" };
    }
    return { valid: false, reason: "Invalid trophic connection." };
  }
  var EcosystemSimulation = class {
    stage;
    species = /* @__PURE__ */ new Map();
    links = [];
    running = false;
    speedMultiplier = 1;
    elapsedSec = 0;
    stability = 100;
    avgStabilityAccum = 0;
    avgStabilitySamples = 0;
    collapseWarnings = 0;
    mutationsCount = 0;
    activeDisruption = null;
    disruptionRemainingSec = 0;
    triggeredDisruptions = /* @__PURE__ */ new Set();
    finished = false;
    seedPlantedCount = 0;
    invasiveId = null;
    lastWarningCooldown = 0;
    mutationTimer = 7.5;
    upgrades;
    linkCounter = 1;
    constructor(stage, upgrades) {
      this.stage = stage;
      this.upgrades = { ...upgrades };
      this.reset(stage, upgrades);
    }
    reset(stage, upgrades) {
      this.stage = stage;
      this.upgrades = { ...upgrades };
      this.species.clear();
      this.links = [];
      this.running = false;
      this.elapsedSec = 0;
      this.stability = 100;
      this.avgStabilityAccum = 0;
      this.avgStabilitySamples = 0;
      this.collapseWarnings = 0;
      this.mutationsCount = 0;
      this.activeDisruption = null;
      this.disruptionRemainingSec = 0;
      this.triggeredDisruptions.clear();
      this.finished = false;
      this.seedPlantedCount = 0;
      this.invasiveId = null;
      this.lastWarningCooldown = 0;
      this.mutationTimer = 7.5;
      for (const def of stage.species) {
        this.species.set(def.id, {
          def,
          energy: def.startEnergy,
          soilNutrients: 100,
          inflow: 0,
          outflow: 0,
          status: "healthy",
          statusReason: "",
          mutated: false,
          mutationName: "",
          pulseTimer: 0
        });
      }
      if (stage.presetLinks) {
        for (const [fromId, toId] of stage.presetLinks) {
          this.addLink(fromId, toId, true);
        }
      }
    }
    addLink(fromId, toId, silent = false) {
      const from = this.species.get(fromId);
      const to = this.species.get(toId);
      if (!from || !to) return { valid: false, reason: "Species not found." };
      const check = validateLink(from.def, to.def, this.links);
      if (!check.valid && !silent) return check;
      this.links.push({
        id: `link_${this.linkCounter++}`,
        fromId,
        toId,
        flowRate: 0.6,
        health: "healthy"
      });
      return check;
    }
    removeLink(linkId) {
      const idx = this.links.findIndex((l) => l.id === linkId);
      if (idx === -1) return false;
      const removed = this.links[idx];
      this.links.splice(idx, 1);
      if (removed.isInvasiveSiphon && this.invasiveId) {
        const stillSiphoning = this.links.some((l) => l.toId === this.invasiveId && l.isInvasiveSiphon);
        if (!stillSiphoning) {
          this.removeInvasive();
        }
      }
      return true;
    }
    clearPlayerLinks() {
      this.links = this.links.filter((l) => l.isInvasiveSiphon);
    }
    plantResilientSeed() {
      if (this.seedPlantedCount >= this.upgrades.seedBank) return null;
      const base = this.stage.resilientSeedDef;
      const id = `${base.id}_${this.seedPlantedCount + 1}`;
      const offsetY = this.seedPlantedCount * -0.1;
      const def = {
        ...base,
        id,
        yNorm: Math.max(0.22, Math.min(0.84, base.yNorm + offsetY))
      };
      const rt = {
        def,
        energy: def.startEnergy,
        soilNutrients: 100,
        inflow: 0,
        outflow: 0,
        status: "healthy",
        statusReason: "Resilient Seed",
        mutated: false,
        mutationName: "",
        pulseTimer: 0
      };
      this.species.set(id, rt);
      this.seedPlantedCount++;
      if (this.species.has("sun")) {
        this.addLink("sun", id, true);
      }
      return rt;
    }
    spawnInvasive() {
      if (this.invasiveId) return;
      const id = "invasive_viper";
      const def = {
        id,
        name: "Invasive Viper",
        latinName: "Vipera invasor",
        role: "carnivore",
        spriteKey: "invasive_viper",
        xNorm: 0.72,
        yNorm: 0.78,
        startEnergy: 65,
        isInvasive: true
      };
      this.species.set(id, {
        def,
        energy: 65,
        soilNutrients: 100,
        inflow: 0,
        outflow: 0,
        status: "invasive",
        statusReason: "Invasive! Cut red link",
        mutated: false,
        mutationName: "",
        pulseTimer: 0
      });
      this.invasiveId = id;
      const herbs = [...this.species.values()].filter((s) => s.def.role === "herbivore");
      if (herbs.length > 0) {
        const target = herbs[Math.floor(Math.random() * herbs.length)];
        this.links.push({
          id: `link_${this.linkCounter++}`,
          fromId: target.def.id,
          toId: id,
          flowRate: 1.2,
          health: "invasive",
          isInvasiveSiphon: true
        });
      }
    }
    removeInvasive() {
      if (!this.invasiveId) return;
      const id = this.invasiveId;
      this.species.delete(id);
      this.links = this.links.filter((l) => l.fromId !== id && l.toId !== id);
      this.invasiveId = null;
    }
    step(rawDt) {
      const events = [];
      if (!this.running || this.finished) {
        return { events, result: null };
      }
      const dt = Math.min(rawDt, 0.1) * this.speedMultiplier;
      this.elapsedSec += dt;
      this.lastWarningCooldown = Math.max(0, this.lastWarningCooldown - dt);
      this.stage.disruptions.forEach((d, idx) => {
        if (!this.triggeredDisruptions.has(idx) && this.elapsedSec >= d.triggerAtSec) {
          this.triggeredDisruptions.add(idx);
          this.activeDisruption = d;
          this.disruptionRemainingSec = d.durationSec;
          events.push({
            type: "disruption_start",
            title: d.title,
            detail: d.description
          });
          if (d.type === "invasive") {
            this.spawnInvasive();
          } else if (d.type === "migration") {
            for (const s of this.species.values()) {
              if (s.def.role === "herbivore") {
                s.energy = Math.min(96, s.energy + 18);
              }
            }
          }
        }
      });
      if (this.activeDisruption) {
        this.disruptionRemainingSec -= dt;
        if (this.disruptionRemainingSec <= 0) {
          const ended = this.activeDisruption;
          this.activeDisruption = null;
          if (ended.type === "invasive") {
            this.removeInvasive();
          }
          events.push({
            type: "disruption_end",
            title: `${ended.title} Passed`,
            detail: "Habitat conditions are stabilizing."
          });
        }
      }
      const dtype = this.activeDisruption?.type ?? null;
      const sunMod = dtype === "drought" ? 0.58 : dtype === "monsoon" ? 1.24 : 1;
      const decompUpgradeMod = 1 + this.upgrades.nutrientBooster * 0.35;
      const blightMod = dtype === "blight" ? this.upgrades.nutrientBooster > 0 ? 0.78 : 0.55 : 1;
      const droneStabilityBonus = 1 + this.upgrades.ecoDrone * 0.18;
      for (const s of this.species.values()) {
        s.inflow = 0;
        s.outflow = 0;
        s.pulseTimer += dt;
      }
      const outCounts = /* @__PURE__ */ new Map();
      for (const l of this.links) {
        outCounts.set(l.fromId, (outCounts.get(l.fromId) ?? 0) + 1);
      }
      const decomposerFed = /* @__PURE__ */ new Set();
      for (const l of this.links) {
        const from = this.species.get(l.fromId);
        const to = this.species.get(l.toId);
        if (from && to && to.def.role === "decomposer" && from.energy > 12) {
          decomposerFed.add(to.def.id);
        }
      }
      const producerHasNutrients = /* @__PURE__ */ new Set();
      for (const l of this.links) {
        const from = this.species.get(l.fromId);
        const to = this.species.get(l.toId);
        if (!from || !to) continue;
        const split = Math.max(1, outCounts.get(l.fromId) ?? 1);
        const splitFactor = 1 / Math.pow(split, 0.72);
        if (l.isInvasiveSiphon) {
          const drain = 13.5;
          from.outflow += drain;
          to.inflow += drain * 0.9;
          l.flowRate = 1.4;
          l.health = "invasive";
          continue;
        }
        if (from.def.role === "sun" && to.def.role === "producer") {
          const firePenalty = dtype === "wildfire" && !to.def.isResilient ? 0.65 : 1;
          const droughtResilience = dtype === "drought" && to.def.isResilient ? 1.35 : 1;
          const nutrientFactor = 0.25 + 0.75 * (to.soilNutrients / 100);
          const amount = this.stage.sunOutput * sunMod * firePenalty * droughtResilience * nutrientFactor * splitFactor * 0.52;
          to.inflow += amount;
          l.flowRate = Math.min(1.5, amount / 14);
          l.health = amount < 6 ? "starved" : amount < 11 ? "weak" : "healthy";
        } else if (from.def.role === "decomposer" && to.def.role === "producer") {
          const active = from.energy > 15 && decomposerFed.has(from.def.id);
          if (active) {
            producerHasNutrients.add(to.def.id);
            const recycle = 15 * decompUpgradeMod * blightMod * splitFactor;
            to.soilNutrients = Math.min(100, to.soilNutrients + recycle * dt);
            to.inflow += 3.2 * decompUpgradeMod * blightMod * splitFactor;
            from.outflow += 2.2 * splitFactor;
            l.flowRate = Math.min(1.4, recycle / 12);
            l.health = blightMod < 0.7 ? "weak" : "healthy";
          } else {
            l.flowRate = 0.12;
            l.health = "starved";
          }
        } else if (to.def.role === "decomposer") {
          const active = from.energy > 8;
          const amount = active ? (9.5 + from.energy * 0.09) * decompUpgradeMod * blightMod * splitFactor : 0;
          to.inflow += amount;
          from.outflow += active ? 3.2 * splitFactor : 0;
          l.flowRate = active ? Math.min(1.3, amount / 11) : 0.08;
          l.health = !active ? "starved" : blightMod < 0.7 ? "weak" : "healthy";
        } else {
          if (from.energy <= 4) {
            l.flowRate = 0.05;
            l.health = "starved";
          } else {
            const baseTransfer = (7.5 + from.energy * 0.16) * splitFactor * droneStabilityBonus;
            const abundanceBoost = from.energy > 75 ? 1.25 : 1;
            const transfer = baseTransfer * abundanceBoost;
            to.inflow += transfer * 0.86;
            from.outflow += transfer * 0.62;
            l.flowRate = Math.min(1.5, transfer / 13);
            l.health = from.energy < 22 ? "weak" : "healthy";
          }
        }
      }
      let livingCount = 0;
      let healthyScoreSum = 0;
      let anyCollapsed = false;
      let collapsedName = "";
      let warningTriggered = false;
      for (const s of this.species.values()) {
        if (s.def.role === "sun") {
          s.energy = 100 * sunMod;
          s.status = dtype === "drought" ? "starving" : "healthy";
          s.statusReason = dtype === "drought" ? "Dimmed by Drought" : "Radiant";
          continue;
        }
        if (s.def.isInvasive) {
          const attacked = this.links.some((l) => l.fromId === s.def.id);
          if (attacked) {
            s.energy -= 22 * dt;
            if (s.energy <= 0) {
              this.removeInvasive();
              continue;
            }
          }
          continue;
        }
        livingCount++;
        if (s.def.role === "producer") {
          if (!producerHasNutrients.has(s.def.id)) {
            s.soilNutrients = Math.max(0, s.soilNutrients - 8.5 * dt);
          }
        }
        const baseMetabolism = s.def.role === "producer" ? 4.6 : s.def.role === "herbivore" ? 6.4 : s.def.role === "carnivore" ? 6 : 5.5;
        const net = s.inflow - s.outflow - baseMetabolism;
        let delta = net * 0.68;
        if (s.inflow > baseMetabolism * 0.85 && s.outflow > 1.5 && s.energy > 38 && s.energy < 78) {
          delta *= 0.45;
        }
        s.energy = Math.max(0, Math.min(100, s.energy + delta * dt));
        if (s.energy <= 0.5) {
          s.status = "collapsed";
          s.statusReason = s.def.role === "producer" && s.soilNutrients < 25 ? "No Soil Nutrients!" : "Starved!";
          anyCollapsed = true;
          collapsedName = s.def.name;
        } else if (s.energy >= 96) {
          s.status = "overrun";
          s.statusReason = "Overrun! Add Consumer";
          warningTriggered = true;
          healthyScoreSum += 25;
        } else if (s.energy < 24) {
          s.status = "starving";
          s.statusReason = s.def.role === "producer" && s.soilNutrients < 35 ? "Needs Decomposer!" : "Starving!";
          warningTriggered = true;
          healthyScoreSum += 45;
        } else if (s.def.role === "producer" && s.soilNutrients < 35) {
          s.status = "starving";
          s.statusReason = "Soil Depleted!";
          warningTriggered = true;
          healthyScoreSum += 62;
        } else if (s.energy > 86) {
          s.status = "overrun";
          s.statusReason = "Overpopulating!";
          healthyScoreSum += 70;
        } else {
          s.status = "healthy";
          s.statusReason = s.mutated ? `\u2605 ${s.mutationName}` : "Balanced";
          healthyScoreSum += 100;
        }
      }
      this.stability = livingCount > 0 ? Math.round(healthyScoreSum / livingCount) : 0;
      this.avgStabilityAccum += this.stability;
      this.avgStabilitySamples++;
      if (warningTriggered && this.lastWarningCooldown <= 0) {
        this.collapseWarnings++;
        this.lastWarningCooldown = 4.5;
        events.push({
          type: "warning",
          title: "Imbalance Detected!",
          detail: "Check pulsing amber/red cards \u2014 add food, predator, or decomposer links."
        });
      }
      this.mutationTimer -= dt;
      if (this.mutationTimer <= 0 && this.stability >= 82) {
        const candidates = [...this.species.values()].filter(
          (s) => s.def.role !== "sun" && !s.def.isInvasive && !s.mutated && s.status === "healthy"
        );
        if (candidates.length > 0) {
          const pick = candidates[Math.floor(Math.random() * candidates.length)];
          pick.mutated = true;
          pick.mutationName = MUTATION_NAMES[Math.floor(Math.random() * MUTATION_NAMES.length)];
          this.mutationsCount++;
          events.push({
            type: "mutation",
            title: `Mutation: ${pick.mutationName}!`,
            detail: `${pick.def.name} evolved a beneficial trait (+150 Science)!`,
            speciesId: pick.def.id
          });
        }
        this.mutationTimer = 9.5;
      }
      if (anyCollapsed) {
        this.finished = true;
        this.running = false;
        const avgStab = Math.round(this.avgStabilityAccum / Math.max(1, this.avgStabilitySamples));
        return {
          events: [
            ...events,
            {
              type: "collapse",
              title: `${collapsedName} Collapsed!`,
              detail: "A trophic link broke down. Re-wire energy & decomposer loops and test again."
            }
          ],
          result: {
            won: false,
            stars: 0,
            avgStability: avgStab,
            scienceEarned: Math.round(this.elapsedSec * 4),
            mutationsCount: this.mutationsCount,
            reason: `${collapsedName} ran out of energy before the habitat stabilized.`
          }
        };
      }
      if (this.elapsedSec >= this.stage.targetDurationSec) {
        this.finished = true;
        this.running = false;
        const avgStab = Math.round(this.avgStabilityAccum / Math.max(1, this.avgStabilitySamples));
        let stars = 1;
        if (avgStab >= 75) stars = 2;
        if (avgStab >= 88 && this.collapseWarnings <= 1) stars = 3;
        const rareCount = [...this.species.values()].filter((s) => s.def.isRare).length;
        const scienceEarned = 120 + stars * 65 + this.mutationsCount * 150 + rareCount * 40 + Math.round(avgStab * 1.2);
        return {
          events: [
            ...events,
            {
              type: "victory",
              title: "Habitat Stabilized!",
              detail: `Earned ${stars}\u2605 Medal and +${scienceEarned} Science!`
            }
          ],
          result: {
            won: true,
            stars,
            avgStability: avgStab,
            scienceEarned,
            mutationsCount: this.mutationsCount,
            reason: stars === 3 ? "Masterful ecological balance! Every trophic level thrived through every disruption." : stars === 2 ? "Strong, resilient food web! Fine-tune your links for a 3-star medal." : "Habitat survived! Strengthen decomposer loops and predator balance for more stars."
          }
        };
      }
      return { events, result: null };
    }
    getMostFragileLink() {
      let worst = null;
      for (const l of this.links) {
        if (l.health === "invasive" || l.health === "starved") return l;
        if (l.health === "weak" && (!worst || l.flowRate < worst.flowRate)) {
          worst = l;
        }
      }
      return worst;
    }
  };

  // src/scenes/GameScene.ts
  var ROLE_COLORS = {
    sun: 14259743,
    producer: 3506763,
    herbivore: 3306905,
    carnivore: 11746606,
    decomposer: 8211596
  };
  var ROLE_LABELS = {
    sun: "SUN",
    producer: "PRODUCER",
    herbivore: "HERBIVORE",
    carnivore: "CARNIVORE",
    decomposer: "DECOMPOSER"
  };
  var GameScene = class extends import_phaser.default.Scene {
    sim;
    currentStageIndex = 0;
    callbacks;
    bg;
    linksGfx;
    fxGfx;
    droneSprite = null;
    cards = /* @__PURE__ */ new Map();
    selectedFromId = null;
    draggingFromId = null;
    dragPointerPos = new import_phaser.default.Math.Vector2();
    hoveredCardId = null;
    animTime = 0;
    weatherParticles = [];
    popups = [];
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.currentStageIndex = data?.stageIndex ?? 0;
      this.callbacks = data.callbacks;
    }
    create() {
      this.cards.clear();
      this.selectedFromId = null;
      this.draggingFromId = null;
      this.hoveredCardId = null;
      this.popups = [];
      this.animTime = 0;
      this.bg = this.add.image(0, 0, "desk_parchment").setOrigin(0.5, 0.5).setDepth(0);
      this.linksGfx = this.add.graphics().setDepth(5);
      this.fxGfx = this.add.graphics().setDepth(30);
      this.weatherParticles = [];
      for (let i = 0; i < 48; i++) {
        this.weatherParticles.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.15,
          vy: 0.1 + Math.random() * 0.25,
          r: 2 + Math.random() * 3
        });
      }
      this.droneSprite = this.add.image(0, 0, "eco_drone").setDepth(26).setVisible(false);
      const stage = STAGES[this.currentStageIndex] ?? STAGES[0];
      this.sim = new EcosystemSimulation(stage, this.callbacks.getSave().upgrades);
      this.rebuildCards();
      this.input.mouse?.disableContextMenu();
      this.input.on("pointermove", (pointer) => {
        this.dragPointerPos.set(pointer.x, pointer.y);
        this.hoveredCardId = this.findCardAt(pointer.x, pointer.y);
      });
      this.input.on("pointerdown", (pointer) => {
        soundManager.unlockAndStartBgm();
        this.dragPointerPos.set(pointer.x, pointer.y);
        const hitCard = this.findCardAt(pointer.x, pointer.y);
        if (hitCard) {
          if (pointer.rightButtonDown()) {
            this.selectedFromId = null;
            this.draggingFromId = null;
            return;
          }
          if (this.selectedFromId && this.selectedFromId !== hitCard) {
            this.attemptConnect(this.selectedFromId, hitCard);
            this.selectedFromId = null;
            this.draggingFromId = null;
          } else {
            this.draggingFromId = hitCard;
            this.selectedFromId = hitCard;
            soundManager.play("click");
          }
          return;
        }
        const hitLink = this.findLinkAt(pointer.x, pointer.y);
        if (hitLink) {
          const wasInvasive = hitLink.isInvasiveSiphon;
          this.sim.removeLink(hitLink.id);
          soundManager.play("disconnect");
          this.spawnPopup(pointer.x, pointer.y, wasInvasive ? "Siphon Severed!" : "Link Severed", wasInvasive ? "#2d7a4d" : "#8b4513");
          if (wasInvasive) {
            this.syncCardsWithSim();
            this.callbacks.onToast("Invasive Viper driven off!", "good");
          }
          this.selectedFromId = null;
          this.draggingFromId = null;
          return;
        }
        this.selectedFromId = null;
        this.draggingFromId = null;
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggingFromId) return;
        const targetCard = this.findCardAt(pointer.x, pointer.y);
        if (targetCard && targetCard !== this.draggingFromId) {
          this.attemptConnect(this.draggingFromId, targetCard);
          this.selectedFromId = null;
        }
        this.draggingFromId = null;
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        this.toggleSimulation();
      });
      this.input.keyboard?.on("keydown-ESC", () => {
        this.selectedFromId = null;
        this.draggingFromId = null;
      });
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.callbacks.onHudUpdate(this.sim);
    }
    loadStage(stageIndex) {
      this.currentStageIndex = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
      const stage = STAGES[this.currentStageIndex];
      this.sim.reset(stage, this.callbacks.getSave().upgrades);
      this.selectedFromId = null;
      this.draggingFromId = null;
      this.rebuildCards();
      this.layout(this.scale.width, this.scale.height);
      this.callbacks.onHudUpdate(this.sim);
    }
    toggleSimulation() {
      if (this.sim.finished) return;
      this.sim.running = !this.sim.running;
      soundManager.play("click");
      if (this.sim.running) {
        this.callbacks.onToast("Simulation running! Watch energy pulses & respond to disruptions.", "good");
      } else {
        this.callbacks.onToast("Simulation paused. Wire or adjust your food web.", "normal");
      }
      this.callbacks.onHudUpdate(this.sim);
    }
    toggleSpeed() {
      this.sim.speedMultiplier = this.sim.speedMultiplier === 1 ? 2 : 1;
      soundManager.play("click");
      this.callbacks.onHudUpdate(this.sim);
    }
    clearLinks() {
      this.sim.clearPlayerLinks();
      soundManager.play("disconnect");
      this.callbacks.onHudUpdate(this.sim);
    }
    plantSeedBankProducer() {
      const added = this.sim.plantResilientSeed();
      if (!added) return;
      soundManager.play("upgrade");
      this.syncCardsWithSim();
      this.layout(this.scale.width, this.scale.height);
      this.callbacks.onToast(`Planted ${added.def.name} (drought & fire resilient)!`, "good");
      this.callbacks.onHudUpdate(this.sim);
    }
    refreshUpgrades() {
      this.sim.upgrades = { ...this.callbacks.getSave().upgrades };
      this.callbacks.onHudUpdate(this.sim);
    }
    stepDeterministic(seconds) {
      const dt = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const step = Math.min(dt, remaining);
        this.stepSim(step);
        remaining -= step;
      }
    }
    attemptConnect(fromId, toId) {
      const res = this.sim.addLink(fromId, toId);
      if (res.valid) {
        soundManager.play("connect");
        const toCard = this.cards.get(toId);
        if (toCard) {
          this.spawnPopup(toCard.x, toCard.y - toCard.h * 0.55, res.reason, "#266b41");
        }
        this.callbacks.onToast(res.reason, "good");
      } else {
        soundManager.play("invalid");
        this.callbacks.onToast(res.reason, "warn");
      }
      this.callbacks.onHudUpdate(this.sim);
    }
    rebuildCards() {
      for (const cv of this.cards.values()) {
        cv.container.destroy(true);
      }
      this.cards.clear();
      this.syncCardsWithSim();
    }
    syncCardsWithSim() {
      for (const [id, cv] of this.cards.entries()) {
        if (!this.sim.species.has(id)) {
          cv.container.destroy(true);
          this.cards.delete(id);
        }
      }
      for (const [id, rt] of this.sim.species.entries()) {
        if (!this.cards.has(id)) {
          this.createCardVisual(rt);
        }
      }
    }
    createCardVisual(rt) {
      const container = this.add.container(0, 0).setDepth(12);
      const bgGfx = this.add.graphics();
      const barGfx = this.add.graphics();
      const sprite = this.add.image(0, -6, rt.def.spriteKey);
      const roleText = this.add.text(0, 0, rt.def.isInvasive ? "INVASIVE" : ROLE_LABELS[rt.def.role], {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#fdf9ef"
      }).setOrigin(0.5, 0.5);
      const nameText = this.add.text(0, 0, rt.def.name, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2c2116"
      }).setOrigin(0.5, 0.5);
      const statusText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#4a3a28"
      }).setOrigin(0.5, 0.5);
      container.add([bgGfx, sprite, roleText, nameText, barGfx, statusText]);
      this.cards.set(rt.def.id, {
        id: rt.def.id,
        container,
        bgGfx,
        barGfx,
        sprite,
        nameText,
        roleText,
        statusText,
        x: 0,
        y: 0,
        w: 112,
        h: 132
      });
    }
    layout(w, h) {
      if (!this.bg || !this.bg.scene) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale).setTint(this.sim?.stage?.tintHex ?? 16050376);
      const compact = w < 900 || h < 500;
      const padTop = compact ? 64 : 84;
      const padBottom = compact ? 58 : 76;
      const padX = compact ? 44 : 74;
      const areaW = Math.max(240, w - padX * 2);
      const areaH = Math.max(180, h - padTop - padBottom);
      const cardW = import_phaser.default.Math.Clamp(Math.round(Math.min(areaW * 0.125, areaH * 0.25)), 84, 128);
      const cardH = Math.round(cardW * 1.18);
      for (const [id, cv] of this.cards.entries()) {
        const rt = this.sim.species.get(id);
        if (!rt) continue;
        cv.w = cardW;
        cv.h = cardH;
        cv.x = padX + rt.def.xNorm * areaW;
        cv.y = padTop + rt.def.yNorm * areaH;
        cv.container.setPosition(cv.x, cv.y);
        const spriteSize = cardW * 0.64;
        cv.sprite.setDisplaySize(spriteSize, spriteSize);
        cv.sprite.setPosition(0, -cardH * 0.08);
        cv.roleText.setPosition(0, -cardH * 0.42);
        cv.roleText.setFontSize(compact ? "9px" : "10px");
        cv.nameText.setPosition(0, cardH * 0.24);
        cv.nameText.setFontSize(compact ? "11px" : "13px");
        cv.statusText.setPosition(0, cardH * 0.45);
        cv.statusText.setFontSize(compact ? "9px" : "10px");
      }
      if (this.droneSprite) {
        const droneSize = compact ? 44 : 58;
        this.droneSprite.setDisplaySize(droneSize, droneSize);
      }
    }
    findCardAt(px, py) {
      for (const [id, cv] of this.cards.entries()) {
        if (px >= cv.x - cv.w * 0.54 && px <= cv.x + cv.w * 0.54 && py >= cv.y - cv.h * 0.54 && py <= cv.y + cv.h * 0.54) {
          return id;
        }
      }
      return null;
    }
    getLinkCurve(link) {
      const a = this.cards.get(link.fromId);
      const b = this.cards.get(link.toId);
      if (!a || !b) return null;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      const fromRole = this.sim.species.get(link.fromId)?.def.role;
      const bend = (fromRole === "decomposer" ? -1 : 1) * Math.min(46, dist * 0.16);
      const mx = (a.x + b.x) * 0.5 + nx * bend;
      const my = (a.y + b.y) * 0.5 + ny * bend;
      return new import_phaser.default.Curves.QuadraticBezier(
        new import_phaser.default.Math.Vector2(a.x, a.y),
        new import_phaser.default.Math.Vector2(mx, my),
        new import_phaser.default.Math.Vector2(b.x, b.y)
      );
    }
    findLinkAt(px, py) {
      const threshold = 18;
      for (const link of this.sim.links) {
        const curve = this.getLinkCurve(link);
        if (!curve) continue;
        for (let i = 2; i <= 14; i++) {
          const pt = curve.getPoint(i / 16);
          if (Math.hypot(pt.x - px, pt.y - py) <= threshold) {
            return link;
          }
        }
      }
      return null;
    }
    spawnPopup(x, y, label, colorHex) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: colorHex,
        backgroundColor: "rgba(250,244,230,0.88)",
        padding: { left: 6, right: 6, top: 2, bottom: 2 }
      }).setOrigin(0.5, 0.5).setDepth(40);
      this.popups.push({ text: txt, vy: -34, life: 1.35 });
    }
    stepSim(dt) {
      const { events, result } = this.sim.step(dt);
      if (events.length > 0) {
        this.syncCardsWithSim();
        this.layout(this.scale.width, this.scale.height);
        for (const ev of events) {
          if (ev.type === "disruption_start") {
            soundManager.play("warning");
            this.callbacks.onToast(`${ev.title}: ${ev.detail}`, "warn");
          } else if (ev.type === "disruption_end") {
            this.callbacks.onToast(`${ev.title} \u2014 ${ev.detail}`, "good");
          } else if (ev.type === "mutation") {
            soundManager.play("mutation");
            this.callbacks.onToast(`${ev.title} ${ev.detail}`, "good");
            if (ev.speciesId) {
              const cv = this.cards.get(ev.speciesId);
              if (cv) this.spawnPopup(cv.x, cv.y - cv.h * 0.55, `\u2605 ${ev.title}`, "#b87a14");
            }
          } else if (ev.type === "warning") {
            soundManager.play("warning");
            this.callbacks.onToast(ev.detail, "warn");
          }
        }
      }
      if (result) {
        soundManager.play(result.won ? "victory" : "warning");
        this.callbacks.onStageComplete(result, this.sim);
      }
      this.callbacks.onHudUpdate(this.sim);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.animTime += dt;
      if (this.sim.running && !this.sim.finished) {
        this.stepSim(dt);
      }
      this.drawLinks();
      this.drawCards();
      this.drawEcoDrone(dt);
      this.drawWeatherVfx(dt);
      this.updatePopups(dt);
    }
    drawLinks() {
      this.linksGfx.clear();
      for (const link of this.sim.links) {
        const curve = this.getLinkCurve(link);
        if (!curve) continue;
        const fromRole = this.sim.species.get(link.fromId)?.def.role;
        let color = 3905885;
        if (link.health === "invasive") color = 14235689;
        else if (link.health === "starved") color = 12073774;
        else if (link.health === "weak") color = 14256670;
        else if (fromRole === "sun") color = 15247397;
        else if (fromRole === "decomposer") color = 9197219;
        this.linksGfx.lineStyle(9, color, 0.22);
        curve.draw(this.linksGfx, 28);
        const pulseW = 3.2 + Math.sin(this.animTime * 5 + link.flowRate) * 0.7;
        this.linksGfx.lineStyle(pulseW, color, 0.92);
        curve.draw(this.linksGfx, 28);
        for (const tArrow of [0.46, 0.68]) {
          const pt = curve.getPoint(tArrow);
          const tan = curve.getTangent(tArrow);
          const angle = Math.atan2(tan.y, tan.x);
          const size = 9;
          this.linksGfx.fillStyle(color, 1);
          this.linksGfx.beginPath();
          this.linksGfx.moveTo(pt.x + Math.cos(angle) * size, pt.y + Math.sin(angle) * size);
          this.linksGfx.lineTo(pt.x + Math.cos(angle + 2.45) * size, pt.y + Math.sin(angle + 2.45) * size);
          this.linksGfx.lineTo(pt.x + Math.cos(angle - 2.45) * size, pt.y + Math.sin(angle - 2.45) * size);
          this.linksGfx.closePath();
          this.linksGfx.fillPath();
        }
        const speed = this.sim.running ? 0.35 + link.flowRate * 0.42 : 0.22;
        const orbCount = link.health === "starved" ? 1 : 3;
        for (let i = 0; i < orbCount; i++) {
          const t = (this.animTime * speed + i / orbCount) % 1;
          const pt = curve.getPoint(t);
          this.linksGfx.fillStyle(16775643, 0.95);
          this.linksGfx.fillCircle(pt.x, pt.y, 4.2);
          this.linksGfx.fillStyle(color, 0.45);
          this.linksGfx.fillCircle(pt.x, pt.y, 7.5);
        }
      }
      const srcId = this.draggingFromId ?? this.selectedFromId;
      if (srcId) {
        const src = this.cards.get(srcId);
        if (src) {
          const tx = this.dragPointerPos.x || src.x + 60;
          const ty = this.dragPointerPos.y || src.y;
          const hovered = this.hoveredCardId ? this.cards.get(this.hoveredCardId) : null;
          const ex = hovered && hovered.id !== srcId ? hovered.x : tx;
          const ey = hovered && hovered.id !== srcId ? hovered.y : ty;
          this.linksGfx.lineStyle(4, 15908427, 0.85);
          this.linksGfx.beginPath();
          this.linksGfx.moveTo(src.x, src.y);
          this.linksGfx.lineTo(ex, ey);
          this.linksGfx.strokePath();
          const angle = Math.atan2(ey - src.y, ex - src.x);
          this.linksGfx.fillStyle(15908427, 1);
          this.linksGfx.beginPath();
          this.linksGfx.moveTo(ex, ey);
          this.linksGfx.lineTo(ex - Math.cos(angle - 0.4) * 14, ey - Math.sin(angle - 0.4) * 14);
          this.linksGfx.lineTo(ex - Math.cos(angle + 0.4) * 14, ey - Math.sin(angle + 0.4) * 14);
          this.linksGfx.closePath();
          this.linksGfx.fillPath();
        }
      }
    }
    drawCards() {
      for (const [id, cv] of this.cards.entries()) {
        const rt = this.sim.species.get(id);
        if (!rt) continue;
        const hw = cv.w * 0.5;
        const hh = cv.h * 0.5;
        const isSelected = this.selectedFromId === id || this.draggingFromId === id;
        const isHovered = this.hoveredCardId === id;
        cv.bgGfx.clear();
        if (rt.status === "starving" || rt.status === "collapsed" || rt.status === "invasive") {
          const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.animTime * 8));
          cv.bgGfx.fillStyle(14235689, pulse);
          cv.bgGfx.fillRoundedRect(-hw - 6, -hh - 6, cv.w + 12, cv.h + 12, 12);
        } else if (rt.status === "overrun") {
          const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.animTime * 7));
          cv.bgGfx.fillStyle(15239966, pulse);
          cv.bgGfx.fillRoundedRect(-hw - 6, -hh - 6, cv.w + 12, cv.h + 12, 12);
        } else if (rt.mutated) {
          const pulse = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(this.animTime * 4));
          cv.bgGfx.fillStyle(16107586, pulse);
          cv.bgGfx.fillRoundedRect(-hw - 5, -hh - 5, cv.w + 10, cv.h + 10, 12);
        } else if (isSelected || isHovered) {
          cv.bgGfx.fillStyle(15250750, 0.38);
          cv.bgGfx.fillRoundedRect(-hw - 5, -hh - 5, cv.w + 10, cv.h + 10, 12);
        }
        cv.bgGfx.fillStyle(2892054, 0.22);
        cv.bgGfx.fillRoundedRect(-hw + 3, -hh + 4, cv.w, cv.h, 9);
        cv.bgGfx.fillStyle(rt.def.isInvasive ? 16574437 : 16512486, 0.98);
        cv.bgGfx.fillRoundedRect(-hw, -hh, cv.w, cv.h, 9);
        const borderColor = isSelected ? 13932066 : rt.def.isInvasive ? 12071463 : rt.def.isRare || rt.def.isResilient ? 13210155 : 9137991;
        cv.bgGfx.lineStyle(isSelected ? 3 : 2, borderColor, 1);
        cv.bgGfx.strokeRoundedRect(-hw, -hh, cv.w, cv.h, 9);
        const headerH = Math.round(cv.h * 0.16);
        const headerCol = rt.def.isInvasive ? 12071463 : ROLE_COLORS[rt.def.role];
        cv.bgGfx.fillStyle(headerCol, 1);
        cv.bgGfx.fillRoundedRect(-hw + 2, -hh + 2, cv.w - 4, headerH, { tl: 7, tr: 7, bl: 0, br: 0 });
        cv.bgGfx.fillStyle(15721675, 0.72);
        cv.bgGfx.fillCircle(0, -cv.h * 0.08, cv.w * 0.33);
        cv.barGfx.clear();
        if (rt.def.role !== "sun") {
          const barW = cv.w - 18;
          const barH = 7;
          const barX = -barW * 0.5;
          const barY = cv.h * 0.33;
          cv.barGfx.fillStyle(2892054, 0.2);
          cv.barGfx.fillRoundedRect(barX, barY, barW, barH, 3);
          const pct = import_phaser.default.Math.Clamp(rt.energy / 100, 0, 1);
          const fillCol = rt.status === "starving" || rt.status === "collapsed" || rt.status === "invasive" ? 13187883 : rt.status === "overrun" ? 14254622 : 3905112;
          cv.barGfx.fillStyle(fillCol, 1);
          cv.barGfx.fillRoundedRect(barX, barY, Math.max(2, barW * pct), barH, 3);
          if (rt.def.role === "producer") {
            const nPct = import_phaser.default.Math.Clamp(rt.soilNutrients / 100, 0, 1);
            cv.barGfx.fillStyle(8211596, 0.85);
            cv.barGfx.fillRoundedRect(barX, barY + barH + 2, Math.max(2, barW * nPct), 3, 1.5);
          }
        }
        cv.statusText.setText(rt.statusReason);
        cv.statusText.setColor(
          rt.status === "starving" || rt.status === "collapsed" || rt.status === "invasive" ? "#a6261b" : rt.status === "overrun" ? "#b05b09" : rt.mutated ? "#9e6c11" : "#4a6b4e"
        );
      }
    }
    drawEcoDrone(_dt) {
      if (!this.droneSprite) return;
      if (this.sim.upgrades.ecoDrone <= 0) {
        this.droneSprite.setVisible(false);
        return;
      }
      this.droneSprite.setVisible(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const fragile = this.sim.getMostFragileLink();
      let tx = w * 0.5 + Math.cos(this.animTime * 0.8) * (w * 0.22);
      let ty = h * 0.35 + Math.sin(this.animTime * 1.1) * (h * 0.12);
      if (fragile) {
        const curve = this.getLinkCurve(fragile);
        if (curve) {
          const mid = curve.getPoint(0.5);
          tx = mid.x;
          ty = mid.y - 44;
        }
      }
      const nx = import_phaser.default.Math.Linear(this.droneSprite.x || tx, tx, 0.08);
      const ny = import_phaser.default.Math.Linear(this.droneSprite.y || ty, ty, 0.08);
      this.droneSprite.setPosition(nx, ny + Math.sin(this.animTime * 4) * 3);
      if (fragile) {
        const curve = this.getLinkCurve(fragile);
        if (curve) {
          const mid = curve.getPoint(0.5);
          this.fxGfx.clear();
          this.fxGfx.fillStyle(4639099, 0.2);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(this.droneSprite.x, this.droneSprite.y + 12);
          this.fxGfx.lineTo(mid.x - 24, mid.y);
          this.fxGfx.lineTo(mid.x + 24, mid.y);
          this.fxGfx.closePath();
          this.fxGfx.fillPath();
        }
      }
    }
    drawWeatherVfx(dt) {
      if (this.sim.upgrades.ecoDrone <= 0 || !this.sim.getMostFragileLink()) {
        this.fxGfx.clear();
      }
      const dtype = this.sim.activeDisruption?.type;
      if (!dtype) return;
      const w = this.scale.width;
      const h = this.scale.height;
      if (dtype === "drought") {
        this.fxGfx.fillStyle(13932066, 0.12);
        this.fxGfx.fillRect(0, 0, w, h);
      } else if (dtype === "wildfire") {
        this.fxGfx.fillStyle(12862749, 0.1);
        this.fxGfx.fillRect(0, 0, w, h);
        for (const p of this.weatherParticles) {
          p.y = (p.y - Math.abs(p.vy) * dt * 0.9 + 1) % 1;
          p.x = (p.x + Math.sin(this.animTime * 3 + p.r) * 0.03 * dt + 1) % 1;
          this.fxGfx.fillStyle(16743209, 0.72);
          this.fxGfx.fillCircle(p.x * w, p.y * h, p.r);
        }
      } else if (dtype === "monsoon") {
        this.fxGfx.lineStyle(2, 3899041, 0.42);
        for (const p of this.weatherParticles) {
          p.y = (p.y + (0.55 + p.vy) * dt) % 1;
          p.x = (p.x - 0.14 * dt + 1) % 1;
          const x = p.x * w;
          const y = p.y * h;
          this.fxGfx.lineBetween(x, y, x - 6, y + 18);
        }
      } else if (dtype === "blight") {
        this.fxGfx.fillStyle(7551879, 0.09);
        this.fxGfx.fillRect(0, 0, w, h);
        for (const p of this.weatherParticles) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + Math.sin(this.animTime * 2 + p.x * 6) * 0.04 * dt + 1) % 1;
          this.fxGfx.fillStyle(10181046, 0.55);
          this.fxGfx.fillCircle(p.x * w, p.y * h, p.r + 1);
        }
      } else if (dtype === "migration") {
        for (const p of this.weatherParticles) {
          p.x = (p.x + 0.18 * dt) % 1;
          this.fxGfx.fillStyle(15250750, 0.55);
          this.fxGfx.fillCircle(p.x * w, p.y * h, p.r);
        }
      }
    }
    updatePopups(dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.text.y += p.vy * dt;
        p.text.setAlpha(Math.max(0, Math.min(1, p.life)));
        if (p.life <= 0) {
          p.text.destroy();
          this.popups.splice(i, 1);
        }
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    gfx;
    motes = [];
    timeAccum = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    preload() {
      if (!this.textures.exists("title_bg")) {
        this.load.image("title_bg", "assets/backgrounds/title_biome_spread.png");
      }
      if (!this.textures.exists("desk_parchment")) {
        this.load.image("desk_parchment", "assets/backgrounds/desk_parchment.png");
      }
      const sprites = [
        "sun",
        "grass_prairie",
        "grass_acacia",
        "herb_hare",
        "herb_gazelle",
        "carn_fox",
        "carn_hawk",
        "decomp_mushroom",
        "rain_fern",
        "rain_toucan",
        "rain_jaguar",
        "rain_fungi",
        "arctic_lichen",
        "arctic_lemming",
        "arctic_owl",
        "arctic_mold",
        "invasive_viper",
        "eco_drone"
      ];
      for (const key of sprites) {
        if (!this.textures.exists(key)) {
          this.load.image(key, `assets/sprites/${key}.png`);
        }
      }
    }
    create() {
      this.timeAccum = 0;
      this.motes = [];
      this.bg = this.add.image(0, 0, "title_bg").setOrigin(0.5, 0.5);
      this.gfx = this.add.graphics().setDepth(2);
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 2 + Math.random() * 3.5,
          vx: (Math.random() - 0.5) * 0.014,
          vy: -8e-3 - Math.random() * 0.015,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    layout(w, h) {
      if (!this.bg || !this.bg.scene) return;
      const scale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.timeAccum += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      this.gfx.clear();
      const arcs = [
        { x0: w * 0.12, y0: h * 0.72, cx: w * 0.31, cy: h * 0.34, x1: w * 0.5, y1: h * 0.58 },
        { x0: w * 0.5, y0: h * 0.58, cx: w * 0.7, cy: h * 0.28, x1: w * 0.88, y1: h * 0.66 }
      ];
      for (let a = 0; a < arcs.length; a++) {
        const arc = arcs[a];
        const curve = new import_phaser2.default.Curves.QuadraticBezier(
          new import_phaser2.default.Math.Vector2(arc.x0, arc.y0),
          new import_phaser2.default.Math.Vector2(arc.cx, arc.cy),
          new import_phaser2.default.Math.Vector2(arc.x1, arc.y1)
        );
        this.gfx.lineStyle(3, 16240747, 0.32);
        curve.draw(this.gfx, 28);
        for (let p = 0; p < 3; p++) {
          const t = (this.timeAccum * 0.22 + p / 3 + a * 0.17) % 1;
          const pt = curve.getPoint(t);
          this.gfx.fillStyle(16773560, 0.75);
          this.gfx.fillCircle(pt.x, pt.y, 4.5);
        }
      }
      for (const m of this.motes) {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 1) % 1;
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(this.timeAccum * 2.2 + m.phase));
        this.gfx.fillStyle(16771743, alpha);
        this.gfx.fillCircle(m.x * w, m.y * h, m.r);
      }
    }
  };

  // src/ui.ts
  var FieldGuideUI = class {
    handlers;
    toastTimeout = null;
    titleScreen = document.getElementById("title-screen");
    hud = document.getElementById("hud");
    hudBiome = document.getElementById("hud-biome");
    hudStage = document.getElementById("hud-stage");
    hudStabPct = document.getElementById("hud-stability-pct");
    hudStabBar = document.getElementById("hud-stability-bar");
    hudProgPct = document.getElementById("hud-progress-pct");
    hudProgBar = document.getElementById("hud-progress-bar");
    hudScience = document.getElementById("hud-science");
    hudStars = document.getElementById("hud-stars");
    eventBanner = document.getElementById("event-banner");
    btnSimToggle = document.getElementById("btn-sim-toggle");
    btnSpeed = document.getElementById("btn-speed");
    btnSeedBank = document.getElementById("btn-seed-bank");
    btnMute = document.getElementById("btn-mute");
    modalBiomes = document.getElementById("modal-biomes");
    biomeGrid = document.getElementById("biome-grid");
    modalUpgrades = document.getElementById("modal-upgrades");
    upgradeGrid = document.getElementById("upgrade-grid");
    upgradeScienceBal = document.getElementById("upgrade-science-bal");
    modalResult = document.getElementById("modal-result");
    resultTitle = document.getElementById("result-title");
    resultStars = document.getElementById("result-stars");
    resultSummary = document.getElementById("result-summary");
    resStability = document.getElementById("res-stability");
    resScience = document.getElementById("res-science");
    resMutations = document.getElementById("res-mutations");
    btnResNext = document.getElementById("btn-res-next");
    constructor(handlers) {
      this.handlers = handlers;
      this.bindEvents();
    }
    bindEvents() {
      const startAction = () => {
        if (this.titleScreen.classList.contains("hidden")) return;
        soundManager.unlockAndStartBgm();
        soundManager.play("click");
        this.handlers.onStartGame();
      };
      document.getElementById("btn-start").addEventListener("click", (e) => {
        e.stopPropagation();
        startAction();
      });
      this.titleScreen.addEventListener("click", startAction);
      window.addEventListener("keydown", (e) => {
        if (!this.titleScreen.classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          startAction();
        }
      });
      this.btnSimToggle.addEventListener("click", () => this.handlers.onToggleSim());
      this.btnSpeed.addEventListener("click", () => this.handlers.onToggleSpeed());
      document.getElementById("btn-clear").addEventListener("click", () => this.handlers.onClearLinks());
      this.btnSeedBank.addEventListener("click", () => this.handlers.onPlantSeed());
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
      document.getElementById("btn-biomes").addEventListener("click", () => {
        soundManager.play("click");
        this.openBiomesModal();
      });
      document.getElementById("btn-close-biomes").addEventListener("click", () => {
        soundManager.play("click");
        this.modalBiomes.classList.add("hidden");
      });
      document.getElementById("btn-upgrades").addEventListener("click", () => {
        soundManager.play("click");
        this.openUpgradesModal();
      });
      document.getElementById("btn-close-upgrades").addEventListener("click", () => {
        soundManager.play("click");
        this.modalUpgrades.classList.add("hidden");
      });
      document.getElementById("btn-res-retry").addEventListener("click", () => {
        soundManager.play("click");
        this.modalResult.classList.add("hidden");
        this.handlers.onSelectStage(this.handlers.getCurrentStageIndex());
      });
      document.getElementById("btn-res-upgrades").addEventListener("click", () => {
        soundManager.play("click");
        this.openUpgradesModal();
      });
      this.btnResNext.addEventListener("click", () => {
        soundManager.play("click");
        this.modalResult.classList.add("hidden");
        const next = Math.min(STAGES.length - 1, this.handlers.getCurrentStageIndex() + 1);
        this.handlers.onSelectStage(next);
      });
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        const hint = document.getElementById("hud-hint");
        if (hint) {
          hint.textContent = "Tap or drag food \u2192 eater to wire energy. Tap a thread to cut it.";
        }
      }
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.hud.classList.remove("hidden");
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.hud.classList.add("hidden");
      this.modalBiomes.classList.add("hidden");
      this.modalUpgrades.classList.add("hidden");
      this.modalResult.classList.add("hidden");
    }
    updateHud(sim) {
      const save = this.handlers.getSave();
      this.hudBiome.textContent = sim.stage.biomeLabel;
      this.hudStage.textContent = sim.stage.name;
      this.hudStabPct.textContent = `${sim.stability}%`;
      this.hudStabBar.style.width = `${Math.max(0, Math.min(100, sim.stability))}%`;
      this.hudStabBar.style.background = sim.stability < 50 ? "linear-gradient(90deg, #b83b2e, #e05e4b)" : sim.stability < 75 ? "linear-gradient(90deg, #c97a18, #e8a835)" : "linear-gradient(90deg, #3b8c52, #63ba73)";
      const prog = Math.min(100, Math.round(sim.elapsedSec / sim.stage.targetDurationSec * 100));
      this.hudProgPct.textContent = `${prog}%`;
      this.hudProgBar.style.width = `${prog}%`;
      this.hudScience.textContent = String(save.sciencePoints);
      const totalStars = Object.values(save.stageStars).reduce((a, b) => a + b, 0);
      this.hudStars.textContent = `\u2605 ${totalStars}`;
      this.btnSimToggle.textContent = sim.running ? "\u23F8 Pause" : "\u25B6 Test Web";
      this.btnSpeed.textContent = `${sim.speedMultiplier}\xD7 Speed`;
      this.btnMute.textContent = save.muted ? "\u{1F507}" : "\u{1F50A}";
      const seedsLeft = save.upgrades.seedBank - sim.seedPlantedCount;
      if (save.upgrades.seedBank > 0) {
        this.btnSeedBank.classList.remove("hidden");
        this.btnSeedBank.disabled = seedsLeft <= 0;
        this.btnSeedBank.textContent = `\u{1F331} Plant Seed (${Math.max(0, seedsLeft)})`;
      } else {
        this.btnSeedBank.classList.add("hidden");
      }
    }
    showToast(text, style = "normal") {
      this.eventBanner.textContent = text;
      this.eventBanner.classList.remove("hidden", "warn", "good");
      if (style !== "normal") this.eventBanner.classList.add(style);
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.eventBanner.classList.add("hidden");
      }, 4500);
    }
    openBiomesModal() {
      const save = this.handlers.getSave();
      this.biomeGrid.innerHTML = "";
      const biomes = [
        { id: "grassland", title: "\u{1F33E} Grassland", color: "#8f6b24" },
        { id: "rainforest", title: "\u{1F33F} Rainforest", color: "#276e43" },
        { id: "arctic", title: "\u2744\uFE0F Arctic Tundra", color: "#2c6882" }
      ];
      for (const b of biomes) {
        const col = document.createElement("div");
        col.className = "biome-column";
        const h = document.createElement("h3");
        h.className = "biome-col-title";
        h.style.color = b.color;
        h.textContent = b.title;
        col.appendChild(h);
        const stages = STAGES.filter((s) => s.biome === b.id);
        for (const st of stages) {
          const unlocked = st.index <= save.unlockedStageIndex;
          const stars = save.stageStars[st.id] ?? 0;
          const starStr = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
          const btn = document.createElement("button");
          btn.className = "btn-secondary stage-btn";
          btn.disabled = !unlocked;
          btn.innerHTML = `
          <div class="stage-btn-top">
            <span>${unlocked ? st.name : "\u{1F512} " + st.name}</span>
            <span style="color:#c98f2b">${starStr}</span>
          </div>
          <div class="stage-btn-sub">${st.subtitle}</div>
        `;
          btn.addEventListener("click", () => {
            soundManager.play("click");
            this.modalBiomes.classList.add("hidden");
            this.handlers.onSelectStage(st.index);
          });
          col.appendChild(btn);
        }
        this.biomeGrid.appendChild(col);
      }
      this.modalBiomes.classList.remove("hidden");
    }
    openUpgradesModal() {
      const save = this.handlers.getSave();
      this.upgradeScienceBal.textContent = `Science: ${save.sciencePoints}`;
      this.upgradeGrid.innerHTML = "";
      for (const def of UPGRADE_DEFS) {
        const lv = save.upgrades[def.key];
        const maxed = lv >= 2;
        const cost = maxed ? 0 : def.costs[lv];
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <h3 class="upgrade-title">${def.name}</h3>
          <div class="upgrade-lv">Level ${lv} / 2</div>
          <p class="upgrade-desc">${def.desc}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = maxed ? "btn-secondary" : "btn-secondary btn-accent";
        btn.disabled = maxed || save.sciencePoints < cost;
        btn.textContent = maxed ? "Maxed Out" : `Upgrade (${cost} Sci)`;
        btn.addEventListener("click", () => {
          this.handlers.onBuyUpgrade(def.key);
          this.openUpgradesModal();
        });
        card.appendChild(btn);
        this.upgradeGrid.appendChild(card);
      }
      this.modalUpgrades.classList.remove("hidden");
    }
    showResult(result, hasNextUnlocked) {
      this.resultTitle.textContent = result.won ? "Habitat Stabilized!" : "Food Web Collapsed";
      this.resultStars.textContent = result.won ? "\u2605".repeat(result.stars) + "\u2606".repeat(3 - result.stars) : "\u2606\u2606\u2606";
      this.resultSummary.textContent = result.reason;
      this.resStability.textContent = `${result.avgStability}%`;
      this.resScience.textContent = `+${result.scienceEarned}`;
      this.resMutations.textContent = String(result.mutationsCount);
      this.btnResNext.classList.toggle("hidden", !result.won || !hasNextUnlocked);
      this.modalResult.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function boot() {
    let save = structuredClone(DEFAULT_SAVE);
    let screenState = "title";
    let currentStageIndex = 0;
    loadSaveData().then((loaded) => {
      save = loaded;
      soundManager.setMuted(save.muted);
    });
    soundManager.init(false);
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 800))
      ]);
    }
    const game = new import_phaser3.default.Game({
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2c2116",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [TitleScene, GameScene]
    });
    game.events.once("ready", () => {
      game.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
    const getGameScene = () => {
      return game.scene.getScene("GameScene") ?? null;
    };
    const ui = new FieldGuideUI({
      onStartGame: () => startGameplay(save.unlockedStageIndex > 0 ? 0 : 0),
      onSelectStage: (idx) => {
        currentStageIndex = idx;
        screenState = "playing";
        const gs = getGameScene();
        if (gs && game.scene.isActive("GameScene")) {
          gs.loadStage(idx);
        } else {
          startGameplay(idx);
        }
      },
      onToggleSim: () => getGameScene()?.toggleSimulation(),
      onToggleSpeed: () => getGameScene()?.toggleSpeed(),
      onClearLinks: () => getGameScene()?.clearLinks(),
      onPlantSeed: () => getGameScene()?.plantSeedBankProducer(),
      onBuyUpgrade: (key) => {
        const def = UPGRADE_DEFS.find((u) => u.key === key);
        if (!def) return;
        const lv = save.upgrades[key];
        if (lv >= 2) return;
        const cost = def.costs[lv];
        if (save.sciencePoints < cost) return;
        save.sciencePoints -= cost;
        save.upgrades[key] = lv + 1;
        saveProgress(save);
        soundManager.play("upgrade");
        getGameScene()?.refreshUpgrades();
        ui.showToast(`${def.name} upgraded to Level ${lv + 1}!`, "good");
      },
      onToggleMute: () => {
        save.muted = !save.muted;
        soundManager.setMuted(save.muted);
        saveProgress(save);
        const gs = getGameScene();
        if (gs?.sim) ui.updateHud(gs.sim);
      },
      getSave: () => save,
      getCurrentStageIndex: () => currentStageIndex
    });
    function startGameplay(stageIdx) {
      currentStageIndex = stageIdx;
      screenState = "playing";
      ui.showGameplay();
      const callbacks = {
        getSave: () => save,
        onHudUpdate: (sim) => {
          ui.updateHud(sim);
          syncWindowHandle();
        },
        onToast: (text, style) => ui.showToast(text, style),
        onStageComplete: (result, sim) => {
          screenState = result.won ? "playing" : "gameover";
          save.sciencePoints += result.scienceEarned;
          if (result.won) {
            const prevStars = save.stageStars[sim.stage.id] ?? 0;
            save.stageStars[sim.stage.id] = Math.max(prevStars, result.stars);
            if (sim.stage.index >= save.unlockedStageIndex && sim.stage.index < STAGES.length - 1) {
              save.unlockedStageIndex = sim.stage.index + 1;
            }
          }
          saveProgress(save);
          ui.updateHud(sim);
          ui.showResult(result, sim.stage.index < STAGES.length - 1);
          syncWindowHandle();
        }
      };
      if (game.scene.isActive("TitleScene")) {
        game.scene.stop("TitleScene");
      }
      game.scene.start("GameScene", { stageIndex: stageIdx, callbacks });
      syncWindowHandle();
    }
    registerAutoSave(() => save);
    const handle = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        stageId: STAGES[0].id,
        stageIndex: 0,
        biome: STAGES[0].biome,
        simRunning: false,
        stability: 100,
        progress: 0,
        linkCount: 0,
        activeDisruption: null,
        player: { x: 0, y: 0 }
      },
      sim: (seconds) => {
        const gs = getGameScene();
        if (gs && game.scene.isActive("GameScene") && gs.sim) {
          gs.stepDeterministic(seconds);
        }
      },
      pause: () => {
        const gs = getGameScene();
        if (gs?.sim) gs.sim.running = false;
      },
      resume: () => {
        const gs = getGameScene();
        if (gs?.sim) gs.sim.running = true;
      },
      startGame: () => startGameplay(0),
      loadStage: (index) => startGameplay(index),
      toggleSim: () => getGameScene()?.toggleSimulation()
    };
    function syncWindowHandle() {
      const gs = getGameScene();
      const sim = gs?.sim;
      handle.state.screen = screenState;
      handle.state.score = save.sciencePoints;
      handle.state.stageIndex = currentStageIndex;
      handle.state.stageId = sim?.stage.id ?? STAGES[currentStageIndex].id;
      handle.state.biome = sim?.stage.biome ?? STAGES[currentStageIndex].biome;
      handle.state.simRunning = Boolean(sim?.running);
      handle.state.stability = sim?.stability ?? 100;
      handle.state.progress = sim ? Math.min(100, Math.round(sim.elapsedSec / sim.stage.targetDurationSec * 100)) : 0;
      handle.state.linkCount = sim?.links.length ?? 0;
      handle.state.activeDisruption = sim?.activeDisruption?.type ?? null;
    }
    window.game = handle;
  }
  boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUpnREtCMS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFNUQUdFUywgVVBHUkFERV9ERUZTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFN0YWdlUmVzdWx0IH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBGaWVsZEd1aWRlVUkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbGV0IHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIGxldCBzY3JlZW5TdGF0ZTogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBsZXQgY3VycmVudFN0YWdlSW5kZXggPSAwO1xuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBzYXZlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBzYXZlID0gbG9hZGVkO1xuICAgIHNvdW5kTWFuYWdlci5zZXRNdXRlZChzYXZlLm11dGVkKTtcbiAgfSk7XG5cbiAgc291bmRNYW5hZ2VyLmluaXQoZmFsc2UpO1xuXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKSxcbiAgICBdKTtcbiAgfVxuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJjMjExNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1RpdGxlU2NlbmUsIEdhbWVTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH0pO1xuXG4gIGNvbnN0IGdldEdhbWVTY2VuZSA9ICgpOiBHYW1lU2NlbmUgfCBudWxsID0+IHtcbiAgICByZXR1cm4gKGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IG51bGwpID8/IG51bGw7XG4gIH07XG5cbiAgY29uc3QgdWkgPSBuZXcgRmllbGRHdWlkZVVJKHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4gc3RhcnRHYW1lcGxheShzYXZlLnVubG9ja2VkU3RhZ2VJbmRleCA+IDAgPyAwIDogMCksXG4gICAgb25TZWxlY3RTdGFnZTogKGlkeCkgPT4ge1xuICAgICAgY3VycmVudFN0YWdlSW5kZXggPSBpZHg7XG4gICAgICBzY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgIGNvbnN0IGdzID0gZ2V0R2FtZVNjZW5lKCk7XG4gICAgICBpZiAoZ3MgJiYgZ2FtZS5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHtcbiAgICAgICAgZ3MubG9hZFN0YWdlKGlkeCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGFydEdhbWVwbGF5KGlkeCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblRvZ2dsZVNpbTogKCkgPT4gZ2V0R2FtZVNjZW5lKCk/LnRvZ2dsZVNpbXVsYXRpb24oKSxcbiAgICBvblRvZ2dsZVNwZWVkOiAoKSA9PiBnZXRHYW1lU2NlbmUoKT8udG9nZ2xlU3BlZWQoKSxcbiAgICBvbkNsZWFyTGlua3M6ICgpID0+IGdldEdhbWVTY2VuZSgpPy5jbGVhckxpbmtzKCksXG4gICAgb25QbGFudFNlZWQ6ICgpID0+IGdldEdhbWVTY2VuZSgpPy5wbGFudFNlZWRCYW5rUHJvZHVjZXIoKSxcbiAgICBvbkJ1eVVwZ3JhZGU6IChrZXkpID0+IHtcbiAgICAgIGNvbnN0IGRlZiA9IFVQR1JBREVfREVGUy5maW5kKCh1KSA9PiB1LmtleSA9PT0ga2V5KTtcbiAgICAgIGlmICghZGVmKSByZXR1cm47XG4gICAgICBjb25zdCBsdiA9IHNhdmUudXBncmFkZXNba2V5XTtcbiAgICAgIGlmIChsdiA+PSAyKSByZXR1cm47XG4gICAgICBjb25zdCBjb3N0ID0gZGVmLmNvc3RzW2x2XTtcbiAgICAgIGlmIChzYXZlLnNjaWVuY2VQb2ludHMgPCBjb3N0KSByZXR1cm47XG4gICAgICBzYXZlLnNjaWVuY2VQb2ludHMgLT0gY29zdDtcbiAgICAgIHNhdmUudXBncmFkZXNba2V5XSA9IGx2ICsgMTtcbiAgICAgIHNhdmVQcm9ncmVzcyhzYXZlKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCd1cGdyYWRlJyk7XG4gICAgICBnZXRHYW1lU2NlbmUoKT8ucmVmcmVzaFVwZ3JhZGVzKCk7XG4gICAgICB1aS5zaG93VG9hc3QoYCR7ZGVmLm5hbWV9IHVwZ3JhZGVkIHRvIExldmVsICR7bHYgKyAxfSFgLCAnZ29vZCcpO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBzYXZlLm11dGVkID0gIXNhdmUubXV0ZWQ7XG4gICAgICBzb3VuZE1hbmFnZXIuc2V0TXV0ZWQoc2F2ZS5tdXRlZCk7XG4gICAgICBzYXZlUHJvZ3Jlc3Moc2F2ZSk7XG4gICAgICBjb25zdCBncyA9IGdldEdhbWVTY2VuZSgpO1xuICAgICAgaWYgKGdzPy5zaW0pIHVpLnVwZGF0ZUh1ZChncy5zaW0pO1xuICAgIH0sXG4gICAgZ2V0U2F2ZTogKCkgPT4gc2F2ZSxcbiAgICBnZXRDdXJyZW50U3RhZ2VJbmRleDogKCkgPT4gY3VycmVudFN0YWdlSW5kZXgsXG4gIH0pO1xuXG4gIGZ1bmN0aW9uIHN0YXJ0R2FtZXBsYXkoc3RhZ2VJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGN1cnJlbnRTdGFnZUluZGV4ID0gc3RhZ2VJZHg7XG4gICAgc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdWkuc2hvd0dhbWVwbGF5KCk7XG5cbiAgICBjb25zdCBjYWxsYmFja3MgPSB7XG4gICAgICBnZXRTYXZlOiAoKSA9PiBzYXZlLFxuICAgICAgb25IdWRVcGRhdGU6IChzaW06IGFueSkgPT4ge1xuICAgICAgICB1aS51cGRhdGVIdWQoc2ltKTtcbiAgICAgICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9hc3Q6ICh0ZXh0OiBzdHJpbmcsIHN0eWxlPzogJ25vcm1hbCcgfCAnd2FybicgfCAnZ29vZCcpID0+IHVpLnNob3dUb2FzdCh0ZXh0LCBzdHlsZSksXG4gICAgICBvblN0YWdlQ29tcGxldGU6IChyZXN1bHQ6IFN0YWdlUmVzdWx0LCBzaW06IGFueSkgPT4ge1xuICAgICAgICBzY3JlZW5TdGF0ZSA9IHJlc3VsdC53b24gPyAncGxheWluZycgOiAnZ2FtZW92ZXInO1xuICAgICAgICBzYXZlLnNjaWVuY2VQb2ludHMgKz0gcmVzdWx0LnNjaWVuY2VFYXJuZWQ7XG4gICAgICAgIGlmIChyZXN1bHQud29uKSB7XG4gICAgICAgICAgY29uc3QgcHJldlN0YXJzID0gc2F2ZS5zdGFnZVN0YXJzW3NpbS5zdGFnZS5pZF0gPz8gMDtcbiAgICAgICAgICBzYXZlLnN0YWdlU3RhcnNbc2ltLnN0YWdlLmlkXSA9IE1hdGgubWF4KHByZXZTdGFycywgcmVzdWx0LnN0YXJzKTtcbiAgICAgICAgICBpZiAoc2ltLnN0YWdlLmluZGV4ID49IHNhdmUudW5sb2NrZWRTdGFnZUluZGV4ICYmIHNpbS5zdGFnZS5pbmRleCA8IFNUQUdFUy5sZW5ndGggLSAxKSB7XG4gICAgICAgICAgICBzYXZlLnVubG9ja2VkU3RhZ2VJbmRleCA9IHNpbS5zdGFnZS5pbmRleCArIDE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHNhdmVQcm9ncmVzcyhzYXZlKTtcbiAgICAgICAgdWkudXBkYXRlSHVkKHNpbSk7XG4gICAgICAgIHVpLnNob3dSZXN1bHQocmVzdWx0LCBzaW0uc3RhZ2UuaW5kZXggPCBTVEFHRVMubGVuZ3RoIC0gMSk7XG4gICAgICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIH0sXG4gICAgfTtcblxuICAgIGlmIChnYW1lLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHtcbiAgICAgIGdhbWUuc2NlbmUuc3RvcCgnVGl0bGVTY2VuZScpO1xuICAgIH1cbiAgICBnYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IHN0YWdlSW5kZXg6IHN0YWdlSWR4LCBjYWxsYmFja3MgfSk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgLy8gUmVnaXN0ZXIgc2VhbWxlc3MgdGFiLWNsb3NlIGF1dG8tc2F2ZVxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHNhdmUpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RhZ2VJZDogU1RBR0VTWzBdLmlkLFxuICAgICAgc3RhZ2VJbmRleDogMCxcbiAgICAgIGJpb21lOiBTVEFHRVNbMF0uYmlvbWUsXG4gICAgICBzaW1SdW5uaW5nOiBmYWxzZSxcbiAgICAgIHN0YWJpbGl0eTogMTAwLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBsaW5rQ291bnQ6IDAsXG4gICAgICBhY3RpdmVEaXNydXB0aW9uOiBudWxsLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9LFxuICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZ3MgPSBnZXRHYW1lU2NlbmUoKTtcbiAgICAgIGlmIChncyAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdHYW1lU2NlbmUnKSAmJiBncy5zaW0pIHtcbiAgICAgICAgZ3Muc3RlcERldGVybWluaXN0aWMoc2Vjb25kcyk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgY29uc3QgZ3MgPSBnZXRHYW1lU2NlbmUoKTtcbiAgICAgIGlmIChncz8uc2ltKSBncy5zaW0ucnVubmluZyA9IGZhbHNlO1xuICAgIH0sXG4gICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICBjb25zdCBncyA9IGdldEdhbWVTY2VuZSgpO1xuICAgICAgaWYgKGdzPy5zaW0pIGdzLnNpbS5ydW5uaW5nID0gdHJ1ZTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZTogKCkgPT4gc3RhcnRHYW1lcGxheSgwKSxcbiAgICBsb2FkU3RhZ2U6IChpbmRleDogbnVtYmVyKSA9PiBzdGFydEdhbWVwbGF5KGluZGV4KSxcbiAgICB0b2dnbGVTaW06ICgpID0+IGdldEdhbWVTY2VuZSgpPy50b2dnbGVTaW11bGF0aW9uKCksXG4gIH07XG5cbiAgZnVuY3Rpb24gc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBncyA9IGdldEdhbWVTY2VuZSgpO1xuICAgIGNvbnN0IHNpbSA9IGdzPy5zaW07XG4gICAgaGFuZGxlLnN0YXRlLnNjcmVlbiA9IHNjcmVlblN0YXRlO1xuICAgIGhhbmRsZS5zdGF0ZS5zY29yZSA9IHNhdmUuc2NpZW5jZVBvaW50cztcbiAgICBoYW5kbGUuc3RhdGUuc3RhZ2VJbmRleCA9IGN1cnJlbnRTdGFnZUluZGV4O1xuICAgIGhhbmRsZS5zdGF0ZS5zdGFnZUlkID0gc2ltPy5zdGFnZS5pZCA/PyBTVEFHRVNbY3VycmVudFN0YWdlSW5kZXhdLmlkO1xuICAgIGhhbmRsZS5zdGF0ZS5iaW9tZSA9IHNpbT8uc3RhZ2UuYmlvbWUgPz8gU1RBR0VTW2N1cnJlbnRTdGFnZUluZGV4XS5iaW9tZTtcbiAgICBoYW5kbGUuc3RhdGUuc2ltUnVubmluZyA9IEJvb2xlYW4oc2ltPy5ydW5uaW5nKTtcbiAgICBoYW5kbGUuc3RhdGUuc3RhYmlsaXR5ID0gc2ltPy5zdGFiaWxpdHkgPz8gMTAwO1xuICAgIGhhbmRsZS5zdGF0ZS5wcm9ncmVzcyA9IHNpbVxuICAgICAgPyBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKHNpbS5lbGFwc2VkU2VjIC8gc2ltLnN0YWdlLnRhcmdldER1cmF0aW9uU2VjKSAqIDEwMCkpXG4gICAgICA6IDA7XG4gICAgaGFuZGxlLnN0YXRlLmxpbmtDb3VudCA9IHNpbT8ubGlua3MubGVuZ3RoID8/IDA7XG4gICAgaGFuZGxlLnN0YXRlLmFjdGl2ZURpc3J1cHRpb24gPSBzaW0/LmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPz8gbnVsbDtcbiAgfVxuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2Nvbm5lY3QnXG4gIHwgJ2Rpc2Nvbm5lY3QnXG4gIHwgJ2ludmFsaWQnXG4gIHwgJ2NsaWNrJ1xuICB8ICd3YXJuaW5nJ1xuICB8ICdtdXRhdGlvbidcbiAgfCAndmljdG9yeSdcbiAgfCAndXBncmFkZSc7XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhOYW1lLCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGluaXQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgSG93bGVyLm11dGUobXV0ZWQpO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9maWVsZF9ndWlkZS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3QgbWFwOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgICAgIGNvbm5lY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2Nvbm5lY3Qud2F2JyxcbiAgICAgIGRpc2Nvbm5lY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2Rpc2Nvbm5lY3Qud2F2JyxcbiAgICAgIGludmFsaWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2ludmFsaWQud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgd2FybmluZzogJ2Fzc2V0cy9hdWRpby9zZnhfd2FybmluZy53YXYnLFxuICAgICAgbXV0YXRpb246ICdhc3NldHMvYXVkaW8vc2Z4X211dGF0aW9uLndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2tleSwgc3JjXSBvZiBPYmplY3QuZW50cmllcyhtYXApIGFzIEFycmF5PFtTZnhOYW1lLCBzdHJpbmddPikge1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbc3JjXSxcbiAgICAgICAgdm9sdW1lOiBrZXkgPT09ICdjbGljaycgPyAwLjQ1IDogMC42MixcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBIb3dsZXIuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNmeFtuYW1lXT8ucGxheSgpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG06IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbTtcbiAgICBIb3dsZXIubXV0ZShtKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZE1hbmFnZXIgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgU3RhZ2VEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQUdFUzogU3RhZ2VEZWZbXSA9IFtcbiAgLy8gMS4gR1JBU1NMQU5EIDFcbiAge1xuICAgIGlkOiAnZ3Jhc3NsYW5kXzEnLFxuICAgIGluZGV4OiAwLFxuICAgIGJpb21lOiAnZ3Jhc3NsYW5kJyxcbiAgICBiaW9tZUxhYmVsOiAnR3Jhc3NsYW5kIEJpb21lJyxcbiAgICBuYW1lOiAnU2F2YW5uYSBNZWFkb3cnLFxuICAgIHN1YnRpdGxlOiAnV2lyZSBTdW4gXHUyMTkyIFByb2R1Y2VyIFx1MjE5MiBIZXJiaXZvcmUgXHUyMTkyIENhcm5pdm9yZSAmIERlY29tcG9zZXIgbG9vcCcsXG4gICAgdGFyZ2V0RHVyYXRpb25TZWM6IDIyLFxuICAgIHN1bk91dHB1dDogMzYsXG4gICAgdGludEhleDogMHhmNGU4YzgsXG4gICAgc3BlY2llczogW1xuICAgICAgeyBpZDogJ3N1bicsIG5hbWU6ICdTdW5saWdodCcsIGxhdGluTmFtZTogJ1NvbGFyaXMgbHV4Jywgcm9sZTogJ3N1bicsIHNwcml0ZUtleTogJ3N1bicsIHhOb3JtOiAwLjEzLCB5Tm9ybTogMC41MCwgc3RhcnRFbmVyZ3k6IDEwMCB9LFxuICAgICAgeyBpZDogJ2dyYXNzJywgbmFtZTogJ1ByYWlyaWUgR3Jhc3MnLCBsYXRpbk5hbWU6ICdCb3V0ZWxvdWEnLCByb2xlOiAncHJvZHVjZXInLCBzcHJpdGVLZXk6ICdncmFzc19wcmFpcmllJywgeE5vcm06IDAuMzQsIHlOb3JtOiAwLjQ2LCBzdGFydEVuZXJneTogNjQgfSxcbiAgICAgIHsgaWQ6ICdoYXJlJywgbmFtZTogJ1ByYWlyaWUgSGFyZScsIGxhdGluTmFtZTogJ0xlcHVzIHRvd25zZW5kaWknLCByb2xlOiAnaGVyYml2b3JlJywgc3ByaXRlS2V5OiAnaGVyYl9oYXJlJywgeE5vcm06IDAuNTgsIHlOb3JtOiAwLjMzLCBzdGFydEVuZXJneTogNjAgfSxcbiAgICAgIHsgaWQ6ICdmb3gnLCBuYW1lOiAnUmVkIEZveCcsIGxhdGluTmFtZTogJ1Z1bHBlcyB2dWxwZXMnLCByb2xlOiAnY2Fybml2b3JlJywgc3ByaXRlS2V5OiAnY2Fybl9mb3gnLCB4Tm9ybTogMC44MiwgeU5vcm06IDAuNDQsIHN0YXJ0RW5lcmd5OiA1OCB9LFxuICAgICAgeyBpZDogJ2Z1bmdpJywgbmFtZTogJ01lYWRvdyBGdW5naScsIGxhdGluTmFtZTogJ0NhbnRoYXJlbGx1cycsIHJvbGU6ICdkZWNvbXBvc2VyJywgc3ByaXRlS2V5OiAnZGVjb21wX211c2hyb29tJywgeE5vcm06IDAuNTYsIHlOb3JtOiAwLjc1LCBzdGFydEVuZXJneTogNjIgfSxcbiAgICBdLFxuICAgIHByZXNldExpbmtzOiBbXG4gICAgICBbJ3N1bicsICdncmFzcyddLFxuICAgIF0sXG4gICAgZGlzcnVwdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2Ryb3VnaHQnLFxuICAgICAgICB0cmlnZ2VyQXRTZWM6IDEwLFxuICAgICAgICBkdXJhdGlvblNlYzogNi41LFxuICAgICAgICB0aXRsZTogJ0Ryb3VnaHQgV2F2ZScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ2xvdWQgY292ZXIgJiBkcnkgd2luZHMgZGltIHN1bmxpZ2h0IGJ5IDQyJSEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlc2lsaWVudFNlZWREZWY6IHtcbiAgICAgIGlkOiAnc2VlZF9hY2FjaWEnLFxuICAgICAgbmFtZTogJ0hhcmR5IEFjYWNpYScsXG4gICAgICBsYXRpbk5hbWU6ICdBY2FjaWEgcm9idXN0YScsXG4gICAgICByb2xlOiAncHJvZHVjZXInLFxuICAgICAgc3ByaXRlS2V5OiAnZ3Jhc3NfYWNhY2lhJyxcbiAgICAgIHhOb3JtOiAwLjM0LFxuICAgICAgeU5vcm06IDAuNzQsXG4gICAgICBzdGFydEVuZXJneTogNzIsXG4gICAgICBpc1Jlc2lsaWVudDogdHJ1ZSxcbiAgICB9LFxuICB9LFxuXG4gIC8vIDIuIEdSQVNTTEFORCAyXG4gIHtcbiAgICBpZDogJ2dyYXNzbGFuZF8yJyxcbiAgICBpbmRleDogMSxcbiAgICBiaW9tZTogJ2dyYXNzbGFuZCcsXG4gICAgYmlvbWVMYWJlbDogJ0dyYXNzbGFuZCBCaW9tZScsXG4gICAgbmFtZTogJ0dyZWF0IFBsYWlucycsXG4gICAgc3VidGl0bGU6ICdCYWxhbmNlIGR1YWwgcHJvZHVjZXJzLCBhcGV4IHByZWRhdG9ycyAmIGFuIGludmFzaXZlIHZpcGVyJyxcbiAgICB0YXJnZXREdXJhdGlvblNlYzogMjgsXG4gICAgc3VuT3V0cHV0OiA0NCxcbiAgICB0aW50SGV4OiAweGYyZTJiYSxcbiAgICBzcGVjaWVzOiBbXG4gICAgICB7IGlkOiAnc3VuJywgbmFtZTogJ1N1bmxpZ2h0JywgbGF0aW5OYW1lOiAnU29sYXJpcyBsdXgnLCByb2xlOiAnc3VuJywgc3ByaXRlS2V5OiAnc3VuJywgeE5vcm06IDAuMTEsIHlOb3JtOiAwLjUwLCBzdGFydEVuZXJneTogMTAwIH0sXG4gICAgICB7IGlkOiAnZ3Jhc3MnLCBuYW1lOiAnUHJhaXJpZSBHcmFzcycsIGxhdGluTmFtZTogJ0JvdXRlbG91YScsIHJvbGU6ICdwcm9kdWNlcicsIHNwcml0ZUtleTogJ2dyYXNzX3ByYWlyaWUnLCB4Tm9ybTogMC4zMCwgeU5vcm06IDAuMzEsIHN0YXJ0RW5lcmd5OiA2MiB9LFxuICAgICAgeyBpZDogJ2FjYWNpYScsIG5hbWU6ICdTYXZhbm5hIEFjYWNpYScsIGxhdGluTmFtZTogJ1ZhY2hlbGxpYScsIHJvbGU6ICdwcm9kdWNlcicsIHNwcml0ZUtleTogJ2dyYXNzX2FjYWNpYScsIHhOb3JtOiAwLjMwLCB5Tm9ybTogMC42Nywgc3RhcnRFbmVyZ3k6IDY2LCBpc1JhcmU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdoYXJlJywgbmFtZTogJ1ByYWlyaWUgSGFyZScsIGxhdGluTmFtZTogJ0xlcHVzJywgcm9sZTogJ2hlcmJpdm9yZScsIHNwcml0ZUtleTogJ2hlcmJfaGFyZScsIHhOb3JtOiAwLjUzLCB5Tm9ybTogMC4yNywgc3RhcnRFbmVyZ3k6IDU4IH0sXG4gICAgICB7IGlkOiAnZ2F6ZWxsZScsIG5hbWU6ICdQbGFpbnMgR2F6ZWxsZScsIGxhdGluTmFtZTogJ0V1ZG9yY2FzJywgcm9sZTogJ2hlcmJpdm9yZScsIHNwcml0ZUtleTogJ2hlcmJfZ2F6ZWxsZScsIHhOb3JtOiAwLjUzLCB5Tm9ybTogMC41NCwgc3RhcnRFbmVyZ3k6IDYwIH0sXG4gICAgICB7IGlkOiAnZm94JywgbmFtZTogJ1JlZCBGb3gnLCBsYXRpbk5hbWU6ICdWdWxwZXMgdnVscGVzJywgcm9sZTogJ2Nhcm5pdm9yZScsIHNwcml0ZUtleTogJ2Nhcm5fZm94JywgeE5vcm06IDAuNzgsIHlOb3JtOiAwLjI5LCBzdGFydEVuZXJneTogNTYgfSxcbiAgICAgIHsgaWQ6ICdoYXdrJywgbmFtZTogJ1N0ZXBwZSBIYXdrJywgbGF0aW5OYW1lOiAnQnV0ZW8gcnVmaW51cycsIHJvbGU6ICdjYXJuaXZvcmUnLCBzcHJpdGVLZXk6ICdjYXJuX2hhd2snLCB4Tm9ybTogMC44MCwgeU5vcm06IDAuNjAsIHN0YXJ0RW5lcmd5OiA1OCwgaXNSYXJlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAnZnVuZ2knLCBuYW1lOiAnTWVhZG93IEZ1bmdpJywgbGF0aW5OYW1lOiAnQ2FudGhhcmVsbHVzJywgcm9sZTogJ2RlY29tcG9zZXInLCBzcHJpdGVLZXk6ICdkZWNvbXBfbXVzaHJvb20nLCB4Tm9ybTogMC41MywgeU5vcm06IDAuODAsIHN0YXJ0RW5lcmd5OiA2NCB9LFxuICAgIF0sXG4gICAgcHJlc2V0TGlua3M6IFtcbiAgICAgIFsnc3VuJywgJ2dyYXNzJ10sXG4gICAgICBbJ3N1bicsICdhY2FjaWEnXSxcbiAgICBdLFxuICAgIGRpc3J1cHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICd3aWxkZmlyZScsXG4gICAgICAgIHRyaWdnZXJBdFNlYzogOSxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYsXG4gICAgICAgIHRpdGxlOiAnQnJ1c2ggV2lsZGZpcmUnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ0RyeSBoZWF0IHNjb3JjaGVzIHByYWlyaWUgZ3Jhc3MhIFJlc2lsaWVudCB0cmVlcyBob2xkIHN0cm9uZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2ludmFzaXZlJyxcbiAgICAgICAgdHJpZ2dlckF0U2VjOiAxOCxcbiAgICAgICAgZHVyYXRpb25TZWM6IDksXG4gICAgICAgIHRpdGxlOiAnSW52YXNpdmUgVmlwZXIgQXJyaXZlcyEnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ1NldmVyIGl0cyByZWQgc2lwaG9uIG9yIHJvdXRlIGEgcHJlZGF0b3IvZGVjb21wb3NlciEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlc2lsaWVudFNlZWREZWY6IHtcbiAgICAgIGlkOiAnc2VlZF9hY2FjaWFfMicsXG4gICAgICBuYW1lOiAnU2VlZC1CYW5rIEFjYWNpYScsXG4gICAgICBsYXRpbk5hbWU6ICdBY2FjaWEgZm9ydGlzJyxcbiAgICAgIHJvbGU6ICdwcm9kdWNlcicsXG4gICAgICBzcHJpdGVLZXk6ICdncmFzc19hY2FjaWEnLFxuICAgICAgeE5vcm06IDAuMzAsXG4gICAgICB5Tm9ybTogMC44MixcbiAgICAgIHN0YXJ0RW5lcmd5OiA3NCxcbiAgICAgIGlzUmVzaWxpZW50OiB0cnVlLFxuICAgIH0sXG4gIH0sXG5cbiAgLy8gMy4gUkFJTkZPUkVTVCAxXG4gIHtcbiAgICBpZDogJ3JhaW5mb3Jlc3RfMScsXG4gICAgaW5kZXg6IDIsXG4gICAgYmlvbWU6ICdyYWluZm9yZXN0JyxcbiAgICBiaW9tZUxhYmVsOiAnUmFpbmZvcmVzdCBCaW9tZScsXG4gICAgbmFtZTogJ0VtZXJhbGQgVW5kZXJzdG9yeScsXG4gICAgc3VidGl0bGU6ICdNYW5hZ2UgbHVzaCBtb25zb29uIHN1cmdlcyAmIHNlYXNvbmFsIGZ1bmdhbCBibGlnaHQnLFxuICAgIHRhcmdldER1cmF0aW9uU2VjOiAyNixcbiAgICBzdW5PdXRwdXQ6IDQwLFxuICAgIHRpbnRIZXg6IDB4ZGNlYmQ4LFxuICAgIHNwZWNpZXM6IFtcbiAgICAgIHsgaWQ6ICdzdW4nLCBuYW1lOiAnQ2Fub3B5IFN1bicsIGxhdGluTmFtZTogJ1NvbGFyaXMgbHV4Jywgcm9sZTogJ3N1bicsIHNwcml0ZUtleTogJ3N1bicsIHhOb3JtOiAwLjEyLCB5Tm9ybTogMC41MCwgc3RhcnRFbmVyZ3k6IDEwMCB9LFxuICAgICAgeyBpZDogJ2Zlcm4nLCBuYW1lOiAnR2lhbnQgRmVybicsIGxhdGluTmFtZTogJ0RpY2tzb25pYScsIHJvbGU6ICdwcm9kdWNlcicsIHNwcml0ZUtleTogJ3JhaW5fZmVybicsIHhOb3JtOiAwLjMzLCB5Tm9ybTogMC40Nywgc3RhcnRFbmVyZ3k6IDY4IH0sXG4gICAgICB7IGlkOiAndG91Y2FuJywgbmFtZTogJ0tlZWwgVG91Y2FuJywgbGF0aW5OYW1lOiAnUmFtcGhhc3RvcycsIHJvbGU6ICdoZXJiaXZvcmUnLCBzcHJpdGVLZXk6ICdyYWluX3RvdWNhbicsIHhOb3JtOiAwLjU4LCB5Tm9ybTogMC4zMSwgc3RhcnRFbmVyZ3k6IDYwIH0sXG4gICAgICB7IGlkOiAnamFndWFyJywgbmFtZTogJ1Nwb3R0ZWQgSmFndWFyJywgbGF0aW5OYW1lOiAnUGFudGhlcmEgb25jYScsIHJvbGU6ICdjYXJuaXZvcmUnLCBzcHJpdGVLZXk6ICdyYWluX2phZ3VhcicsIHhOb3JtOiAwLjgyLCB5Tm9ybTogMC40NSwgc3RhcnRFbmVyZ3k6IDU4LCBpc1JhcmU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdyZnVuZ2knLCBuYW1lOiAnQnJhY2tldCBGdW5naScsIGxhdGluTmFtZTogJ1RyYW1ldGVzJywgcm9sZTogJ2RlY29tcG9zZXInLCBzcHJpdGVLZXk6ICdyYWluX2Z1bmdpJywgeE5vcm06IDAuNTcsIHlOb3JtOiAwLjc2LCBzdGFydEVuZXJneTogNjUgfSxcbiAgICBdLFxuICAgIHByZXNldExpbmtzOiBbXG4gICAgICBbJ3N1bicsICdmZXJuJ10sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uczogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAnbW9uc29vbicsXG4gICAgICAgIHRyaWdnZXJBdFNlYzogOCxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYuNSxcbiAgICAgICAgdGl0bGU6ICdNb25zb29uIFJhaW5zJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdSYWluIHN1cGVyY2hhcmdlcyBmZXJucyEgRW5zdXJlIGhlcmJpdm9yZXMgcHJldmVudCBvdmVycnVuLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnYmxpZ2h0JyxcbiAgICAgICAgdHJpZ2dlckF0U2VjOiAxNyxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYuNSxcbiAgICAgICAgdGl0bGU6ICdGdW5nYWwgQmxpZ2h0JyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTcG9yZXMgc2xvdyBkZWNvbXBvc2VycyBieSA0NSUgXHUyMDE0IGtlZXAgbXVsdGlwbGUgaW5wdXRzIHdpcmVkIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVzaWxpZW50U2VlZERlZjoge1xuICAgICAgaWQ6ICdzZWVkX2Zlcm4nLFxuICAgICAgbmFtZTogJ0hhcmR5IEJyb21lbGlhZCcsXG4gICAgICBsYXRpbk5hbWU6ICdHdXptYW5pYSBmb3J0aXMnLFxuICAgICAgcm9sZTogJ3Byb2R1Y2VyJyxcbiAgICAgIHNwcml0ZUtleTogJ3JhaW5fZmVybicsXG4gICAgICB4Tm9ybTogMC4zMyxcbiAgICAgIHlOb3JtOiAwLjc2LFxuICAgICAgc3RhcnRFbmVyZ3k6IDc0LFxuICAgICAgaXNSZXNpbGllbnQ6IHRydWUsXG4gICAgfSxcbiAgfSxcblxuICAvLyA0LiBSQUlORk9SRVNUIDJcbiAge1xuICAgIGlkOiAncmFpbmZvcmVzdF8yJyxcbiAgICBpbmRleDogMyxcbiAgICBiaW9tZTogJ3JhaW5mb3Jlc3QnLFxuICAgIGJpb21lTGFiZWw6ICdSYWluZm9yZXN0IEJpb21lJyxcbiAgICBuYW1lOiAnQ2Fub3B5IENyb3duJyxcbiAgICBzdWJ0aXRsZTogJ0RlbnNlIG11bHRpLXRpZXIgcmFpbmZvcmVzdCB3ZWIgdW5kZXIgbWlncmF0aW9uICYgaW52YXNpdmUgc3RyZXNzJyxcbiAgICB0YXJnZXREdXJhdGlvblNlYzogMzAsXG4gICAgc3VuT3V0cHV0OiA0NixcbiAgICB0aW50SGV4OiAweGQ1ZThkNCxcbiAgICBzcGVjaWVzOiBbXG4gICAgICB7IGlkOiAnc3VuJywgbmFtZTogJ0Nhbm9weSBTdW4nLCBsYXRpbk5hbWU6ICdTb2xhcmlzIGx1eCcsIHJvbGU6ICdzdW4nLCBzcHJpdGVLZXk6ICdzdW4nLCB4Tm9ybTogMC4xMCwgeU5vcm06IDAuNTAsIHN0YXJ0RW5lcmd5OiAxMDAgfSxcbiAgICAgIHsgaWQ6ICdmZXJuJywgbmFtZTogJ0dpYW50IEZlcm4nLCBsYXRpbk5hbWU6ICdEaWNrc29uaWEnLCByb2xlOiAncHJvZHVjZXInLCBzcHJpdGVLZXk6ICdyYWluX2Zlcm4nLCB4Tm9ybTogMC4yOSwgeU5vcm06IDAuMzEsIHN0YXJ0RW5lcmd5OiA2NiB9LFxuICAgICAgeyBpZDogJ2Nhbm9weScsIG5hbWU6ICdDYW5vcHkgRmlnJywgbGF0aW5OYW1lOiAnRmljdXMgYXVyZWEnLCByb2xlOiAncHJvZHVjZXInLCBzcHJpdGVLZXk6ICdncmFzc19hY2FjaWEnLCB4Tm9ybTogMC4yOSwgeU5vcm06IDAuNjcsIHN0YXJ0RW5lcmd5OiA2OCwgaXNSYXJlOiB0cnVlIH0sXG4gICAgICB7IGlkOiAndG91Y2FuJywgbmFtZTogJ0tlZWwgVG91Y2FuJywgbGF0aW5OYW1lOiAnUmFtcGhhc3RvcycsIHJvbGU6ICdoZXJiaXZvcmUnLCBzcHJpdGVLZXk6ICdyYWluX3RvdWNhbicsIHhOb3JtOiAwLjUzLCB5Tm9ybTogMC4yOCwgc3RhcnRFbmVyZ3k6IDYwIH0sXG4gICAgICB7IGlkOiAndGFwaXInLCBuYW1lOiAnRm9yZXN0IEhhcmUnLCBsYXRpbk5hbWU6ICdTeWx2aWxhZ3VzJywgcm9sZTogJ2hlcmJpdm9yZScsIHNwcml0ZUtleTogJ2hlcmJfaGFyZScsIHhOb3JtOiAwLjUzLCB5Tm9ybTogMC41NCwgc3RhcnRFbmVyZ3k6IDU4IH0sXG4gICAgICB7IGlkOiAnamFndWFyJywgbmFtZTogJ1Nwb3R0ZWQgSmFndWFyJywgbGF0aW5OYW1lOiAnUGFudGhlcmEgb25jYScsIHJvbGU6ICdjYXJuaXZvcmUnLCBzcHJpdGVLZXk6ICdyYWluX2phZ3VhcicsIHhOb3JtOiAwLjgwLCB5Tm9ybTogMC4zMSwgc3RhcnRFbmVyZ3k6IDU4LCBpc1JhcmU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdoYXdrJywgbmFtZTogJ0hhcnB5IEhhd2snLCBsYXRpbk5hbWU6ICdIYXJwaWEnLCByb2xlOiAnY2Fybml2b3JlJywgc3ByaXRlS2V5OiAnY2Fybl9oYXdrJywgeE5vcm06IDAuODAsIHlOb3JtOiAwLjYwLCBzdGFydEVuZXJneTogNTYgfSxcbiAgICAgIHsgaWQ6ICdyZnVuZ2knLCBuYW1lOiAnQnJhY2tldCBGdW5naScsIGxhdGluTmFtZTogJ1RyYW1ldGVzJywgcm9sZTogJ2RlY29tcG9zZXInLCBzcHJpdGVLZXk6ICdyYWluX2Z1bmdpJywgeE5vcm06IDAuNTMsIHlOb3JtOiAwLjgwLCBzdGFydEVuZXJneTogNjQgfSxcbiAgICBdLFxuICAgIHByZXNldExpbmtzOiBbXG4gICAgICBbJ3N1bicsICdmZXJuJ10sXG4gICAgICBbJ3N1bicsICdjYW5vcHknXSxcbiAgICBdLFxuICAgIGRpc3J1cHRpb25zOiBbXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdtaWdyYXRpb24nLFxuICAgICAgICB0cmlnZ2VyQXRTZWM6IDksXG4gICAgICAgIGR1cmF0aW9uU2VjOiA2LFxuICAgICAgICB0aXRsZTogJ0Zsb2NrIE1pZ3JhdGlvbiBXYXZlJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdNaWdyYXRpbmcgYmlyZHMgc3dlbGwgaGVyYml2b3JlIHJhbmtzIFx1MjAxNCBwcmVkYXRvcnMgbXVzdCBhYnNvcmIhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHR5cGU6ICdpbnZhc2l2ZScsXG4gICAgICAgIHRyaWdnZXJBdFNlYzogMTgsXG4gICAgICAgIGR1cmF0aW9uU2VjOiAxMCxcbiAgICAgICAgdGl0bGU6ICdJbnZhc2l2ZSBWaXBlciBBcnJpdmVzIScsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ3V0IGl0cyByZWQgc2lwaG9uIGxpbmsgYmVmb3JlIGhlcmJpdm9yZXMgY29sbGFwc2UhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZXNpbGllbnRTZWVkRGVmOiB7XG4gICAgICBpZDogJ3NlZWRfZmVybl8yJyxcbiAgICAgIG5hbWU6ICdIYXJkeSBCcm9tZWxpYWQnLFxuICAgICAgbGF0aW5OYW1lOiAnR3V6bWFuaWEgZm9ydGlzJyxcbiAgICAgIHJvbGU6ICdwcm9kdWNlcicsXG4gICAgICBzcHJpdGVLZXk6ICdyYWluX2Zlcm4nLFxuICAgICAgeE5vcm06IDAuMjksXG4gICAgICB5Tm9ybTogMC44MyxcbiAgICAgIHN0YXJ0RW5lcmd5OiA3NSxcbiAgICAgIGlzUmVzaWxpZW50OiB0cnVlLFxuICAgIH0sXG4gIH0sXG5cbiAgLy8gNS4gQVJDVElDIDFcbiAge1xuICAgIGlkOiAnYXJjdGljXzEnLFxuICAgIGluZGV4OiA0LFxuICAgIGJpb21lOiAnYXJjdGljJyxcbiAgICBiaW9tZUxhYmVsOiAnQXJjdGljIFR1bmRyYScsXG4gICAgbmFtZTogJ0Zyb3plbiBMaWNoZW4gU3RlcHBlJyxcbiAgICBzdWJ0aXRsZTogJ0xvdyBwb2xhciBzdW5saWdodCBkZW1hbmRzIHRpZ2h0IG51dHJpZW50IHJlY3ljbGluZycsXG4gICAgdGFyZ2V0RHVyYXRpb25TZWM6IDI4LFxuICAgIHN1bk91dHB1dDogMzUsXG4gICAgdGludEhleDogMHhkZmU5ZWYsXG4gICAgc3BlY2llczogW1xuICAgICAgeyBpZDogJ3N1bicsIG5hbWU6ICdQb2xhciBTdW4nLCBsYXRpbk5hbWU6ICdTb2xhcmlzIGJvcmVhbGlzJywgcm9sZTogJ3N1bicsIHNwcml0ZUtleTogJ3N1bicsIHhOb3JtOiAwLjEyLCB5Tm9ybTogMC41MCwgc3RhcnRFbmVyZ3k6IDEwMCB9LFxuICAgICAgeyBpZDogJ2xpY2hlbicsIG5hbWU6ICdDYXJpYm91IExpY2hlbicsIGxhdGluTmFtZTogJ0NsYWRvbmlhJywgcm9sZTogJ3Byb2R1Y2VyJywgc3ByaXRlS2V5OiAnYXJjdGljX2xpY2hlbicsIHhOb3JtOiAwLjM0LCB5Tm9ybTogMC40Niwgc3RhcnRFbmVyZ3k6IDYyIH0sXG4gICAgICB7IGlkOiAnYWhhcmUnLCBuYW1lOiAnQXJjdGljIEhhcmUnLCBsYXRpbk5hbWU6ICdMZXB1cyBhcmN0aWN1cycsIHJvbGU6ICdoZXJiaXZvcmUnLCBzcHJpdGVLZXk6ICdhcmN0aWNfbGVtbWluZycsIHhOb3JtOiAwLjU4LCB5Tm9ybTogMC4zMiwgc3RhcnRFbmVyZ3k6IDU4IH0sXG4gICAgICB7IGlkOiAnb3dsJywgbmFtZTogJ1Nub3d5IE93bCcsIGxhdGluTmFtZTogJ0J1Ym8gc2NhbmRpYWN1cycsIHJvbGU6ICdjYXJuaXZvcmUnLCBzcHJpdGVLZXk6ICdhcmN0aWNfb3dsJywgeE5vcm06IDAuODIsIHlOb3JtOiAwLjQ1LCBzdGFydEVuZXJneTogNTYsIGlzUmFyZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2Ftb2xkJywgbmFtZTogJ1R1bmRyYSBGdW5naScsIGxhdGluTmFtZTogJ1NjdXRlbGxpbmlhJywgcm9sZTogJ2RlY29tcG9zZXInLCBzcHJpdGVLZXk6ICdhcmN0aWNfbW9sZCcsIHhOb3JtOiAwLjU3LCB5Tm9ybTogMC43Niwgc3RhcnRFbmVyZ3k6IDYyIH0sXG4gICAgXSxcbiAgICBwcmVzZXRMaW5rczogW1xuICAgICAgWydzdW4nLCAnbGljaGVuJ10sXG4gICAgXSxcbiAgICBkaXNydXB0aW9uczogW1xuICAgICAge1xuICAgICAgICB0eXBlOiAnZHJvdWdodCcsXG4gICAgICAgIHRyaWdnZXJBdFNlYzogOSxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYuNSxcbiAgICAgICAgdGl0bGU6ICdQb2xhciBUd2lsaWdodCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnTG93IGhvcml6b24gc3VuIGRpcHMgZW5lcmd5IGZsb3cgYnkgNDIlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnbWlncmF0aW9uJyxcbiAgICAgICAgdHJpZ2dlckF0U2VjOiAxOSxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYsXG4gICAgICAgIHRpdGxlOiAnVHVuZHJhIEhlcmQgU3VyZ2UnLFxuICAgICAgICBkZXNjcmlwdGlvbjogJ01pZ3JhdGluZyBoYXJlcyBib29zdCBoZXJiaXZvcmUgbnVtYmVycyEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlc2lsaWVudFNlZWREZWY6IHtcbiAgICAgIGlkOiAnc2VlZF9saWNoZW4nLFxuICAgICAgbmFtZTogJ0Zyb3N0LUhhcmR5IFdpbGxvdycsXG4gICAgICBsYXRpbk5hbWU6ICdTYWxpeCBhcmN0aWNhJyxcbiAgICAgIHJvbGU6ICdwcm9kdWNlcicsXG4gICAgICBzcHJpdGVLZXk6ICdhcmN0aWNfbGljaGVuJyxcbiAgICAgIHhOb3JtOiAwLjM0LFxuICAgICAgeU5vcm06IDAuNzYsXG4gICAgICBzdGFydEVuZXJneTogNzQsXG4gICAgICBpc1Jlc2lsaWVudDogdHJ1ZSxcbiAgICB9LFxuICB9LFxuXG4gIC8vIDYuIEFSQ1RJQyAyXG4gIHtcbiAgICBpZDogJ2FyY3RpY18yJyxcbiAgICBpbmRleDogNSxcbiAgICBiaW9tZTogJ2FyY3RpYycsXG4gICAgYmlvbWVMYWJlbDogJ0FyY3RpYyBUdW5kcmEnLFxuICAgIG5hbWU6ICdHbGFjaWVyIEJhc2luJyxcbiAgICBzdWJ0aXRsZTogJ01hc3Rlci1sZXZlbCBBcmN0aWMgZm9vZCB3ZWIgd2l0aCBibGlnaHQgJiBpbnZhc2l2ZSBwcmVkYXRvcicsXG4gICAgdGFyZ2V0RHVyYXRpb25TZWM6IDMyLFxuICAgIHN1bk91dHB1dDogNDQsXG4gICAgdGludEhleDogMHhkOGU0ZWUsXG4gICAgc3BlY2llczogW1xuICAgICAgeyBpZDogJ3N1bicsIG5hbWU6ICdQb2xhciBTdW4nLCBsYXRpbk5hbWU6ICdTb2xhcmlzIGJvcmVhbGlzJywgcm9sZTogJ3N1bicsIHNwcml0ZUtleTogJ3N1bicsIHhOb3JtOiAwLjEwLCB5Tm9ybTogMC41MCwgc3RhcnRFbmVyZ3k6IDEwMCB9LFxuICAgICAgeyBpZDogJ2xpY2hlbicsIG5hbWU6ICdDYXJpYm91IExpY2hlbicsIGxhdGluTmFtZTogJ0NsYWRvbmlhJywgcm9sZTogJ3Byb2R1Y2VyJywgc3ByaXRlS2V5OiAnYXJjdGljX2xpY2hlbicsIHhOb3JtOiAwLjI5LCB5Tm9ybTogMC4zMSwgc3RhcnRFbmVyZ3k6IDYyIH0sXG4gICAgICB7IGlkOiAnd2lsbG93JywgbmFtZTogJ0R3YXJmIFdpbGxvdycsIGxhdGluTmFtZTogJ1NhbGl4IGFyY3RpY2EnLCByb2xlOiAncHJvZHVjZXInLCBzcHJpdGVLZXk6ICdncmFzc19wcmFpcmllJywgeE5vcm06IDAuMjksIHlOb3JtOiAwLjY3LCBzdGFydEVuZXJneTogNjQsIGlzUmFyZTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2FoYXJlJywgbmFtZTogJ0FyY3RpYyBIYXJlJywgbGF0aW5OYW1lOiAnTGVwdXMgYXJjdGljdXMnLCByb2xlOiAnaGVyYml2b3JlJywgc3ByaXRlS2V5OiAnYXJjdGljX2xlbW1pbmcnLCB4Tm9ybTogMC41MywgeU5vcm06IDAuMjgsIHN0YXJ0RW5lcmd5OiA1OCB9LFxuICAgICAgeyBpZDogJ2Nhcmlib3UnLCBuYW1lOiAnVHVuZHJhIEdhemVsbGUnLCBsYXRpbk5hbWU6ICdSYW5naWZlcicsIHJvbGU6ICdoZXJiaXZvcmUnLCBzcHJpdGVLZXk6ICdoZXJiX2dhemVsbGUnLCB4Tm9ybTogMC41MywgeU5vcm06IDAuNTQsIHN0YXJ0RW5lcmd5OiA1OCB9LFxuICAgICAgeyBpZDogJ293bCcsIG5hbWU6ICdTbm93eSBPd2wnLCBsYXRpbk5hbWU6ICdCdWJvIHNjYW5kaWFjdXMnLCByb2xlOiAnY2Fybml2b3JlJywgc3ByaXRlS2V5OiAnYXJjdGljX293bCcsIHhOb3JtOiAwLjgwLCB5Tm9ybTogMC4zMSwgc3RhcnRFbmVyZ3k6IDU2LCBpc1JhcmU6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdhZm94JywgbmFtZTogJ1R1bmRyYSBGb3gnLCBsYXRpbk5hbWU6ICdWdWxwZXMgbGFnb3B1cycsIHJvbGU6ICdjYXJuaXZvcmUnLCBzcHJpdGVLZXk6ICdjYXJuX2ZveCcsIHhOb3JtOiAwLjgwLCB5Tm9ybTogMC42MCwgc3RhcnRFbmVyZ3k6IDU2IH0sXG4gICAgICB7IGlkOiAnYW1vbGQnLCBuYW1lOiAnVHVuZHJhIEZ1bmdpJywgbGF0aW5OYW1lOiAnU2N1dGVsbGluaWEnLCByb2xlOiAnZGVjb21wb3NlcicsIHNwcml0ZUtleTogJ2FyY3RpY19tb2xkJywgeE5vcm06IDAuNTMsIHlOb3JtOiAwLjgwLCBzdGFydEVuZXJneTogNjQgfSxcbiAgICBdLFxuICAgIHByZXNldExpbmtzOiBbXG4gICAgICBbJ3N1bicsICdsaWNoZW4nXSxcbiAgICAgIFsnc3VuJywgJ3dpbGxvdyddLFxuICAgIF0sXG4gICAgZGlzcnVwdGlvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2JsaWdodCcsXG4gICAgICAgIHRyaWdnZXJBdFNlYzogOSxcbiAgICAgICAgZHVyYXRpb25TZWM6IDYuNSxcbiAgICAgICAgdGl0bGU6ICdQZXJtYWZyb3N0IEJsaWdodCcsXG4gICAgICAgIGRlc2NyaXB0aW9uOiAnQ29sZCBibGlnaHQgc2xvd3MgdHVuZHJhIGRlY29tcG9zZXJzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0eXBlOiAnaW52YXNpdmUnLFxuICAgICAgICB0cmlnZ2VyQXRTZWM6IDE5LFxuICAgICAgICBkdXJhdGlvblNlYzogMTAsXG4gICAgICAgIHRpdGxlOiAnSW52YXNpdmUgUHJlZGF0b3IhJyxcbiAgICAgICAgZGVzY3JpcHRpb246ICdTZXZlciBpdHMgcmVkIHNpcGhvbiBsaW5rIHRvIHByb3RlY3QgQXJjdGljIGhlcmJpdm9yZXMhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZXNpbGllbnRTZWVkRGVmOiB7XG4gICAgICBpZDogJ3NlZWRfbGljaGVuXzInLFxuICAgICAgbmFtZTogJ0Zyb3N0LUhhcmR5IE1vc3MnLFxuICAgICAgbGF0aW5OYW1lOiAnUG9seXRyaWNodW0nLFxuICAgICAgcm9sZTogJ3Byb2R1Y2VyJyxcbiAgICAgIHNwcml0ZUtleTogJ2FyY3RpY19saWNoZW4nLFxuICAgICAgeE5vcm06IDAuMjksXG4gICAgICB5Tm9ybTogMC44MyxcbiAgICAgIHN0YXJ0RW5lcmd5OiA3NixcbiAgICAgIGlzUmVzaWxpZW50OiB0cnVlLFxuICAgIH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVVBHUkFERV9ERUZTID0gW1xuICB7XG4gICAga2V5OiAnZWNvRHJvbmUnIGFzIGNvbnN0LFxuICAgIG5hbWU6ICdFY28tU3VydmV5IERyb25lJyxcbiAgICBkZXNjOiAnT3JiaXRzIHlvdXIgZm9vZCB3ZWIsIHNwb3RsaWdodHMgZnJhZ2lsZSBsaW5rcywgYW5kIGJvb3N0cyBmbG93IHN0YWJpbGl0eSAoKzE4JS9sdikuJyxcbiAgICBjb3N0czogWzEyMCwgMjYwXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ251dHJpZW50Qm9vc3RlcicgYXMgY29uc3QsXG4gICAgbmFtZTogJ051dHJpZW50IEJvb3N0ZXInLFxuICAgIGRlc2M6ICdBY2NlbGVyYXRlcyBmdW5nYWwgZGVjb21wb3NpdGlvbiAoKzM1JS9sdikgYW5kIHNoaWVsZHMgZnVuZ2kgZnJvbSBibGlnaHQuJyxcbiAgICBjb3N0czogWzExMCwgMjQwXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ3NlZWRCYW5rJyBhcyBjb25zdCxcbiAgICBuYW1lOiAnR2VuZXRpYyBTZWVkIEJhbmsnLFxuICAgIGRlc2M6ICdQbGFudCBhIHJlc2lsaWVudCBib251cyBQcm9kdWNlciBkdXJpbmcgYW55IHN0YWdlICgxIHVzZS9sdikgaW1tdW5lIHRvIGRyb3VnaHQgJiBmaXJlLicsXG4gICAgY29zdHM6IFsxNDAsIDI4MF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTVVUQVRJT05fTkFNRVMgPSBbXG4gICdEZWVwIFJvb3QgTmV0d29yaycsXG4gICdDYW1vdWZsYWdlIENvYXQnLFxuICAnU3ltYmlvdGljIE15Y2VsaXVtJyxcbiAgJ1NvbGFyIExlYWYgU2hlZW4nLFxuICAnS2VlbiBOaWdodCBWaXNpb24nLFxuICAnRnJvc3QtVG9sZXJhbnQgU3BvcmVzJyxcbiAgJ1N3aWZ0IEZvcmFnZXInLFxuICAnQXBleCBBZ2lsaXR5Jyxcbl07XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHNjaWVuY2VQb2ludHM6IDEyMCxcbiAgdW5sb2NrZWRTdGFnZUluZGV4OiAwLFxuICBzdGFnZVN0YXJzOiB7fSxcbiAgdXBncmFkZXM6IHtcbiAgICBlY29Ecm9uZTogMCxcbiAgICBudXRyaWVudEJvb3N0ZXI6IDAsXG4gICAgc2VlZEJhbms6IDAsXG4gIH0sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gZmFsbGJhY2tHZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcpIHJldHVybiBKU09OLnBhcnNlKHJhdyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IHVzZSBpbi1tZW1vcnkgZmFsbGJhY2tcbiAgfVxuICBjb25zdCBtID0gbWVtU3RvcmUuZ2V0KGtleSk7XG4gIHJldHVybiBtID8gSlNPTi5wYXJzZShtKSA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIGZhbGxiYWNrU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogYW55KTogdm9pZCB7XG4gIGNvbnN0IHN0ciA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgbWVtU3RvcmUuc2V0KGtleSwgc3RyKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBzdHIpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGxldCByYXc6IGFueSA9IG51bGw7XG4gIHRyeSB7XG4gICAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoJ2V3YV9zYXZlX3YxJywgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IGZhbGxiYWNrR2V0KCdld2Ffc2F2ZV92MScpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgcmF3ID0gZmFsbGJhY2tHZXQoJ2V3YV9zYXZlX3YxJyk7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuXG4gIGNvbnN0IHVwZyA9IHJhdy51cGdyYWRlcyAmJiB0eXBlb2YgcmF3LnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHJhdy51cGdyYWRlcyA6IHt9O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgc2NpZW5jZVBvaW50czogTnVtYmVyLmlzRmluaXRlKHJhdy5zY2llbmNlUG9pbnRzKSA/IE1hdGgubWF4KDAsIHJhdy5zY2llbmNlUG9pbnRzKSA6IERFRkFVTFRfU0FWRS5zY2llbmNlUG9pbnRzLFxuICAgIHVubG9ja2VkU3RhZ2VJbmRleDogTnVtYmVyLmlzRmluaXRlKHJhdy51bmxvY2tlZFN0YWdlSW5kZXgpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDUsIE1hdGguZmxvb3IocmF3LnVubG9ja2VkU3RhZ2VJbmRleCkpKVxuICAgICAgOiAwLFxuICAgIHN0YWdlU3RhcnM6IHJhdy5zdGFnZVN0YXJzICYmIHR5cGVvZiByYXcuc3RhZ2VTdGFycyA9PT0gJ29iamVjdCcgPyB7IC4uLnJhdy5zdGFnZVN0YXJzIH0gOiB7fSxcbiAgICB1cGdyYWRlczoge1xuICAgICAgZWNvRHJvbmU6IE51bWJlci5pc0Zpbml0ZSh1cGcuZWNvRHJvbmUpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMiwgTWF0aC5mbG9vcih1cGcuZWNvRHJvbmUpKSkgOiAwLFxuICAgICAgbnV0cmllbnRCb29zdGVyOiBOdW1iZXIuaXNGaW5pdGUodXBnLm51dHJpZW50Qm9vc3RlcikgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigyLCBNYXRoLmZsb29yKHVwZy5udXRyaWVudEJvb3N0ZXIpKSkgOiAwLFxuICAgICAgc2VlZEJhbms6IE51bWJlci5pc0Zpbml0ZSh1cGcuc2VlZEJhbmspID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMiwgTWF0aC5mbG9vcih1cGcuc2VlZEJhbmspKSkgOiAwLFxuICAgIH0sXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICBzdG9yYWdlLnNldCgnZXdhX3NhdmVfdjEnLCBkYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgZmFsbGJhY2tTZXQoJ2V3YV9zYXZlX3YxJywgZGF0YSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U2F2ZTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoKCkgPT4gKHsgZXdhX3NhdmVfdjE6IGdldFNhdmUoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU1RBR0VTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IEVjb3N5c3RlbVNpbXVsYXRpb24sIFN0YWdlUmVzdWx0IH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBFbmVyZ3lMaW5rLCBTYXZlRGF0YSwgU3BlY2llc1J1bnRpbWUsIFRyb3BoaWNSb2xlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBST0xFX0NPTE9SUzogUmVjb3JkPFRyb3BoaWNSb2xlLCBudW1iZXI+ID0ge1xuICBzdW46IDB4ZDk5NjFmLFxuICBwcm9kdWNlcjogMHgzNTgyNGIsXG4gIGhlcmJpdm9yZTogMHgzMjc1OTksXG4gIGNhcm5pdm9yZTogMHhiMzNkMmUsXG4gIGRlY29tcG9zZXI6IDB4N2Q0YzhjLFxufTtcblxuY29uc3QgUk9MRV9MQUJFTFM6IFJlY29yZDxUcm9waGljUm9sZSwgc3RyaW5nPiA9IHtcbiAgc3VuOiAnU1VOJyxcbiAgcHJvZHVjZXI6ICdQUk9EVUNFUicsXG4gIGhlcmJpdm9yZTogJ0hFUkJJVk9SRScsXG4gIGNhcm5pdm9yZTogJ0NBUk5JVk9SRScsXG4gIGRlY29tcG9zZXI6ICdERUNPTVBPU0VSJyxcbn07XG5cbmludGVyZmFjZSBDYXJkVmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYXJHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcm9sZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdGF0dXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTY2VuZUNhbGxiYWNrcyB7XG4gIGdldFNhdmU6ICgpID0+IFNhdmVEYXRhO1xuICBvbkh1ZFVwZGF0ZTogKHNpbTogRWNvc3lzdGVtU2ltdWxhdGlvbikgPT4gdm9pZDtcbiAgb25Ub2FzdDogKHRleHQ6IHN0cmluZywgc3R5bGU/OiAnbm9ybWFsJyB8ICd3YXJuJyB8ICdnb29kJykgPT4gdm9pZDtcbiAgb25TdGFnZUNvbXBsZXRlOiAocmVzdWx0OiBTdGFnZVJlc3VsdCwgc2ltOiBFY29zeXN0ZW1TaW11bGF0aW9uKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNpbSE6IEVjb3N5c3RlbVNpbXVsYXRpb247XG4gIHB1YmxpYyBjdXJyZW50U3RhZ2VJbmRleCA9IDA7XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBHYW1lU2NlbmVDYWxsYmFja3M7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGlua3NHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHJvbmVTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNhcmRzID0gbmV3IE1hcDxzdHJpbmcsIENhcmRWaXN1YWw+KCk7XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZEZyb21JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdGcm9tSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdQb2ludGVyUG9zID0gbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBob3ZlcmVkQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSB3ZWF0aGVyUGFydGljbGVzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyByOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBwb3B1cHM6IEFycmF5PHsgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7IHZ5OiBudW1iZXI7IGxpZmU6IG51bWJlciB9PiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IHsgc3RhZ2VJbmRleD86IG51bWJlcjsgY2FsbGJhY2tzOiBHYW1lU2NlbmVDYWxsYmFja3MgfSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFN0YWdlSW5kZXggPSBkYXRhPy5zdGFnZUluZGV4ID8/IDA7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBkYXRhLmNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYXJkcy5jbGVhcigpO1xuICAgIHRoaXMuc2VsZWN0ZWRGcm9tSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5wb3B1cHMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcblxuICAgIC8vIEJhY2tncm91bmQgcGFyY2htZW50IGRlc2tcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Rlc2tfcGFyY2htZW50Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEVuZXJneSBsaW5rcyAmIHByZXZpZXcgZ3JhcGhpY3MgbGF5ZXJcbiAgICB0aGlzLmxpbmtzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICAvLyBEaXNydXB0aW9uIHdlYXRoZXIgJiBmbG9hdGluZyBlZmZlY3RzIGxheWVyXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gV2VhdGhlciBwYXJ0aWNsZXMgcG9vbFxuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDg7IGkrKykge1xuICAgICAgdGhpcy53ZWF0aGVyUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xNSxcbiAgICAgICAgdnk6IDAuMSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBFY28tZHJvbmUgc3ByaXRlICh2aXNpYmxlIHdoZW4gdXBncmFkZWQpXG4gICAgdGhpcy5kcm9uZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Vjb19kcm9uZScpXG4gICAgICAuc2V0RGVwdGgoMjYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBJbml0aWFsaXplIHNpbXVsYXRpb24gZm9yIHNlbGVjdGVkIHN0YWdlXG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5jdXJyZW50U3RhZ2VJbmRleF0gPz8gU1RBR0VTWzBdO1xuICAgIHRoaXMuc2ltID0gbmV3IEVjb3N5c3RlbVNpbXVsYXRpb24oc3RhZ2UsIHRoaXMuY2FsbGJhY2tzLmdldFNhdmUoKS51cGdyYWRlcyk7XG4gICAgdGhpcy5yZWJ1aWxkQ2FyZHMoKTtcblxuICAgIC8vIFBvaW50ZXIgbGlzdGVuZXJzIGZvciBkcmFnLXRvLWNvbm5lY3QgYW5kIGNsaWNrLXRvLXNldmVyIGxpbmtzXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5kcmFnUG9pbnRlclBvcy5zZXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gdGhpcy5maW5kQ2FyZEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuZHJhZ1BvaW50ZXJQb3Muc2V0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcblxuICAgICAgY29uc3QgaGl0Q2FyZCA9IHRoaXMuZmluZENhcmRBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoaGl0Q2FyZCkge1xuICAgICAgICBpZiAocG9pbnRlci5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICAgIC8vIFJpZ2h0LWNsaWNrIG9uIGNhcmQgY2FuY2VscyBzZWxlY3Rpb25cbiAgICAgICAgICB0aGlzLnNlbGVjdGVkRnJvbUlkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRGcm9tSWQgJiYgdGhpcy5zZWxlY3RlZEZyb21JZCAhPT0gaGl0Q2FyZCkge1xuICAgICAgICAgIC8vIENsaWNrLXRvLWNvbm5lY3QgY29tcGxldGlvbiFcbiAgICAgICAgICB0aGlzLmF0dGVtcHRDb25uZWN0KHRoaXMuc2VsZWN0ZWRGcm9tSWQsIGhpdENhcmQpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRGcm9tSWQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBudWxsO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdGcm9tSWQgPSBoaXRDYXJkO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRGcm9tSWQgPSBoaXRDYXJkO1xuICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlIGNoZWNrIGlmIHVzZXIgY2xpY2tlZCBhbiBleGlzdGluZyBlbmVyZ3kgbGluayB0byBzZXZlciBpdCFcbiAgICAgIGNvbnN0IGhpdExpbmsgPSB0aGlzLmZpbmRMaW5rQXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGhpdExpbmspIHtcbiAgICAgICAgY29uc3Qgd2FzSW52YXNpdmUgPSBoaXRMaW5rLmlzSW52YXNpdmVTaXBob247XG4gICAgICAgIHRoaXMuc2ltLnJlbW92ZUxpbmsoaGl0TGluay5pZCk7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdkaXNjb25uZWN0Jyk7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3B1cChwb2ludGVyLngsIHBvaW50ZXIueSwgd2FzSW52YXNpdmUgPyAnU2lwaG9uIFNldmVyZWQhJyA6ICdMaW5rIFNldmVyZWQnLCB3YXNJbnZhc2l2ZSA/ICcjMmQ3YTRkJyA6ICcjOGI0NTEzJyk7XG4gICAgICAgIGlmICh3YXNJbnZhc2l2ZSkge1xuICAgICAgICAgIHRoaXMuc3luY0NhcmRzV2l0aFNpbSgpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoJ0ludmFzaXZlIFZpcGVyIGRyaXZlbiBvZmYhJywgJ2dvb2QnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNlbGVjdGVkRnJvbUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0Zyb21JZCA9IG51bGw7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpY2tlZCBlbXB0eSBwYXJjaG1lbnQgXHUyMDE0IGNsZWFyIHNlbGVjdGlvblxuICAgICAgdGhpcy5zZWxlY3RlZEZyb21JZCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nRnJvbUlkKSByZXR1cm47XG4gICAgICBjb25zdCB0YXJnZXRDYXJkID0gdGhpcy5maW5kQ2FyZEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICh0YXJnZXRDYXJkICYmIHRhcmdldENhcmQgIT09IHRoaXMuZHJhZ2dpbmdGcm9tSWQpIHtcbiAgICAgICAgdGhpcy5hdHRlbXB0Q29ubmVjdCh0aGlzLmRyYWdnaW5nRnJvbUlkLCB0YXJnZXRDYXJkKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEZyb21JZCA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgdGhpcy50b2dnbGVTaW11bGF0aW9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRVNDJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZWxlY3RlZEZyb21JZCA9IG51bGw7XG4gICAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIGxvYWRTdGFnZShzdGFnZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGFnZUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RBR0VTLmxlbmd0aCAtIDEsIHN0YWdlSW5kZXgpKTtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLmN1cnJlbnRTdGFnZUluZGV4XTtcbiAgICB0aGlzLnNpbS5yZXNldChzdGFnZSwgdGhpcy5jYWxsYmFja3MuZ2V0U2F2ZSgpLnVwZ3JhZGVzKTtcbiAgICB0aGlzLnNlbGVjdGVkRnJvbUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nRnJvbUlkID0gbnVsbDtcbiAgICB0aGlzLnJlYnVpbGRDYXJkcygpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkh1ZFVwZGF0ZSh0aGlzLnNpbSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uZmluaXNoZWQpIHJldHVybjtcbiAgICB0aGlzLnNpbS5ydW5uaW5nID0gIXRoaXMuc2ltLnJ1bm5pbmc7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgaWYgKHRoaXMuc2ltLnJ1bm5pbmcpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoJ1NpbXVsYXRpb24gcnVubmluZyEgV2F0Y2ggZW5lcmd5IHB1bHNlcyAmIHJlc3BvbmQgdG8gZGlzcnVwdGlvbnMuJywgJ2dvb2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdCgnU2ltdWxhdGlvbiBwYXVzZWQuIFdpcmUgb3IgYWRqdXN0IHlvdXIgZm9vZCB3ZWIuJywgJ25vcm1hbCcpO1xuICAgIH1cbiAgICB0aGlzLmNhbGxiYWNrcy5vbkh1ZFVwZGF0ZSh0aGlzLnNpbSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU3BlZWQoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID0gdGhpcy5zaW0uc3BlZWRNdWx0aXBsaWVyID09PSAxID8gMiA6IDE7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIGNsZWFyTGlua3MoKTogdm9pZCB7XG4gICAgdGhpcy5zaW0uY2xlYXJQbGF5ZXJMaW5rcygpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdkaXNjb25uZWN0Jyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIHBsYW50U2VlZEJhbmtQcm9kdWNlcigpOiB2b2lkIHtcbiAgICBjb25zdCBhZGRlZCA9IHRoaXMuc2ltLnBsYW50UmVzaWxpZW50U2VlZCgpO1xuICAgIGlmICghYWRkZWQpIHJldHVybjtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgndXBncmFkZScpO1xuICAgIHRoaXMuc3luY0NhcmRzV2l0aFNpbSgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KGBQbGFudGVkICR7YWRkZWQuZGVmLm5hbWV9IChkcm91Z2h0ICYgZmlyZSByZXNpbGllbnQpIWAsICdnb29kJyk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIHJlZnJlc2hVcGdyYWRlcygpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS51cGdyYWRlcyA9IHsgLi4udGhpcy5jYWxsYmFja3MuZ2V0U2F2ZSgpLnVwZ3JhZGVzIH07XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKGR0LCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltKHN0ZXApO1xuICAgICAgcmVtYWluaW5nIC09IHN0ZXA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0Q29ubmVjdChmcm9tSWQ6IHN0cmluZywgdG9JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5zaW0uYWRkTGluayhmcm9tSWQsIHRvSWQpO1xuICAgIGlmIChyZXMudmFsaWQpIHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjb25uZWN0Jyk7XG4gICAgICBjb25zdCB0b0NhcmQgPSB0aGlzLmNhcmRzLmdldCh0b0lkKTtcbiAgICAgIGlmICh0b0NhcmQpIHtcbiAgICAgICAgdGhpcy5zcGF3blBvcHVwKHRvQ2FyZC54LCB0b0NhcmQueSAtIHRvQ2FyZC5oICogMC41NSwgcmVzLnJlYXNvbiwgJyMyNjZiNDEnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QocmVzLnJlYXNvbiwgJ2dvb2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2ludmFsaWQnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QocmVzLnJlYXNvbiwgJ3dhcm4nKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQ2FyZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjdiBvZiB0aGlzLmNhcmRzLnZhbHVlcygpKSB7XG4gICAgICBjdi5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5jYXJkcy5jbGVhcigpO1xuICAgIHRoaXMuc3luY0NhcmRzV2l0aFNpbSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQ2FyZHNXaXRoU2ltKCk6IHZvaWQge1xuICAgIC8vIFJlbW92ZSBjYXJkcyB0aGF0IGxlZnQgdGhlIHNpbXVsYXRpb24gKGUuZy4gYmFuaXNoZWQgaW52YXNpdmUpXG4gICAgZm9yIChjb25zdCBbaWQsIGN2XSBvZiB0aGlzLmNhcmRzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCF0aGlzLnNpbS5zcGVjaWVzLmhhcyhpZCkpIHtcbiAgICAgICAgY3YuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgICAgIHRoaXMuY2FyZHMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZGQgYW55IG5ld2x5IHNwYXduZWQgY2FyZHMgKGludmFzaXZlIHZpcGVyLCBzZWVkIGJhbmsgcHJvZHVjZXIpXG4gICAgZm9yIChjb25zdCBbaWQsIHJ0XSBvZiB0aGlzLnNpbS5zcGVjaWVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCF0aGlzLmNhcmRzLmhhcyhpZCkpIHtcbiAgICAgICAgdGhpcy5jcmVhdGVDYXJkVmlzdWFsKHJ0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNhcmRWaXN1YWwocnQ6IFNwZWNpZXNSdW50aW1lKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEyKTtcbiAgICBjb25zdCBiZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtNiwgcnQuZGVmLnNwcml0ZUtleSk7XG5cbiAgICBjb25zdCByb2xlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBydC5kZWYuaXNJbnZhc2l2ZSA/ICdJTlZBU0lWRScgOiBST0xFX0xBQkVMU1tydC5kZWYucm9sZV0sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGY5ZWYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgbmFtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgcnQuZGVmLm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyYzIxMTYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzRhM2EyOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZ0dmeCwgc3ByaXRlLCByb2xlVGV4dCwgbmFtZVRleHQsIGJhckdmeCwgc3RhdHVzVGV4dF0pO1xuXG4gICAgdGhpcy5jYXJkcy5zZXQocnQuZGVmLmlkLCB7XG4gICAgICBpZDogcnQuZGVmLmlkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgYmdHZngsXG4gICAgICBiYXJHZngsXG4gICAgICBzcHJpdGUsXG4gICAgICBuYW1lVGV4dCxcbiAgICAgIHJvbGVUZXh0LFxuICAgICAgc3RhdHVzVGV4dCxcbiAgICAgIHg6IDAsXG4gICAgICB5OiAwLFxuICAgICAgdzogMTEyLFxuICAgICAgaDogMTMyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcgfHwgIXRoaXMuYmcuc2NlbmUpIHJldHVybjtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmdcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldFRpbnQodGhpcy5zaW0/LnN0YWdlPy50aW50SGV4ID8/IDB4ZjRlOGM4KTtcblxuICAgIC8vIFBsYXlhYmxlIHNhZmUgYXJlYSBiZXR3ZWVuIHRvcCBIVUQgYW5kIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDUwMDtcbiAgICBjb25zdCBwYWRUb3AgPSBjb21wYWN0ID8gNjQgOiA4NDtcbiAgICBjb25zdCBwYWRCb3R0b20gPSBjb21wYWN0ID8gNTggOiA3NjtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDQ0IDogNzQ7XG5cbiAgICBjb25zdCBhcmVhVyA9IE1hdGgubWF4KDI0MCwgdyAtIHBhZFggKiAyKTtcbiAgICBjb25zdCBhcmVhSCA9IE1hdGgubWF4KDE4MCwgaCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG5cbiAgICAvLyBTY2FsZSBjYXJkIGRpbWVuc2lvbnMgc21vb3RobHkgdG8gdmlld3BvcnRcbiAgICBjb25zdCBjYXJkVyA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoTWF0aC5taW4oYXJlYVcgKiAwLjEyNSwgYXJlYUggKiAwLjI1KSksIDg0LCAxMjgpO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5yb3VuZChjYXJkVyAqIDEuMTgpO1xuXG4gICAgZm9yIChjb25zdCBbaWQsIGN2XSBvZiB0aGlzLmNhcmRzLmVudHJpZXMoKSkge1xuICAgICAgY29uc3QgcnQgPSB0aGlzLnNpbS5zcGVjaWVzLmdldChpZCk7XG4gICAgICBpZiAoIXJ0KSBjb250aW51ZTtcbiAgICAgIGN2LncgPSBjYXJkVztcbiAgICAgIGN2LmggPSBjYXJkSDtcbiAgICAgIGN2LnggPSBwYWRYICsgcnQuZGVmLnhOb3JtICogYXJlYVc7XG4gICAgICBjdi55ID0gcGFkVG9wICsgcnQuZGVmLnlOb3JtICogYXJlYUg7XG4gICAgICBjdi5jb250YWluZXIuc2V0UG9zaXRpb24oY3YueCwgY3YueSk7XG5cbiAgICAgIGNvbnN0IHNwcml0ZVNpemUgPSBjYXJkVyAqIDAuNjQ7XG4gICAgICBjdi5zcHJpdGUuc2V0RGlzcGxheVNpemUoc3ByaXRlU2l6ZSwgc3ByaXRlU2l6ZSk7XG4gICAgICBjdi5zcHJpdGUuc2V0UG9zaXRpb24oMCwgLWNhcmRIICogMC4wOCk7XG5cbiAgICAgIGN2LnJvbGVUZXh0LnNldFBvc2l0aW9uKDAsIC1jYXJkSCAqIDAuNDIpO1xuICAgICAgY3Yucm9sZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKTtcblxuICAgICAgY3YubmFtZVRleHQuc2V0UG9zaXRpb24oMCwgY2FyZEggKiAwLjI0KTtcbiAgICAgIGN2Lm5hbWVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgICBjdi5zdGF0dXNUZXh0LnNldFBvc2l0aW9uKDAsIGNhcmRIICogMC40NSk7XG4gICAgICBjdi5zdGF0dXNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4Jyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJvbmVTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGRyb25lU2l6ZSA9IGNvbXBhY3QgPyA0NCA6IDU4O1xuICAgICAgdGhpcy5kcm9uZVNwcml0ZS5zZXREaXNwbGF5U2l6ZShkcm9uZVNpemUsIGRyb25lU2l6ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQ2FyZEF0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IFtpZCwgY3ZdIG9mIHRoaXMuY2FyZHMuZW50cmllcygpKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHB4ID49IGN2LnggLSBjdi53ICogMC41NCAmJlxuICAgICAgICBweCA8PSBjdi54ICsgY3YudyAqIDAuNTQgJiZcbiAgICAgICAgcHkgPj0gY3YueSAtIGN2LmggKiAwLjU0ICYmXG4gICAgICAgIHB5IDw9IGN2LnkgKyBjdi5oICogMC41NFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBpZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGdldExpbmtDdXJ2ZShsaW5rOiBFbmVyZ3lMaW5rKTogUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIgfCBudWxsIHtcbiAgICBjb25zdCBhID0gdGhpcy5jYXJkcy5nZXQobGluay5mcm9tSWQpO1xuICAgIGNvbnN0IGIgPSB0aGlzLmNhcmRzLmdldChsaW5rLnRvSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgY29uc3QgbnggPSAtZHkgLyBkaXN0O1xuICAgIGNvbnN0IG55ID0gZHggLyBkaXN0O1xuXG4gICAgLy8gR2VudGxlIGJvdGFuaWNhbCBhcmMgY3VydmF0dXJlOyBpbnZlcnQgaWYgcmV0dXJuaW5nIGZyb20gZGVjb21wb3NlciBzbyBsb29wcyBuZXZlciBvdmVybGFwXG4gICAgY29uc3QgZnJvbVJvbGUgPSB0aGlzLnNpbS5zcGVjaWVzLmdldChsaW5rLmZyb21JZCk/LmRlZi5yb2xlO1xuICAgIGNvbnN0IGJlbmQgPSAoZnJvbVJvbGUgPT09ICdkZWNvbXBvc2VyJyA/IC0xIDogMSkgKiBNYXRoLm1pbig0NiwgZGlzdCAqIDAuMTYpO1xuXG4gICAgY29uc3QgbXggPSAoYS54ICsgYi54KSAqIDAuNSArIG54ICogYmVuZDtcbiAgICBjb25zdCBteSA9IChhLnkgKyBiLnkpICogMC41ICsgbnkgKiBiZW5kO1xuXG4gICAgcmV0dXJuIG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGEueCwgYS55KSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG14LCBteSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihiLngsIGIueSlcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTGlua0F0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBFbmVyZ3lMaW5rIHwgbnVsbCB7XG4gICAgY29uc3QgdGhyZXNob2xkID0gMTg7XG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMuc2ltLmxpbmtzKSB7XG4gICAgICBjb25zdCBjdXJ2ZSA9IHRoaXMuZ2V0TGlua0N1cnZlKGxpbmspO1xuICAgICAgaWYgKCFjdXJ2ZSkgY29udGludWU7XG4gICAgICBmb3IgKGxldCBpID0gMjsgaSA8PSAxNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB0ID0gY3VydmUuZ2V0UG9pbnQoaSAvIDE2KTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QocHQueCAtIHB4LCBwdC55IC0gcHkpIDw9IHRocmVzaG9sZCkge1xuICAgICAgICAgIHJldHVybiBsaW5rO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBjb2xvckhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNvbG9ySGV4LFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI1MCwyNDQsMjMwLDAuODgpJyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQwKTtcbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dDogdHh0LCB2eTogLTM0LCBsaWZlOiAxLjM1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGV2ZW50cywgcmVzdWx0IH0gPSB0aGlzLnNpbS5zdGVwKGR0KTtcblxuICAgIGlmIChldmVudHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5zeW5jQ2FyZHNXaXRoU2ltKCk7XG4gICAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICAgIGlmIChldi50eXBlID09PSAnZGlzcnVwdGlvbl9zdGFydCcpIHtcbiAgICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnd2FybmluZycpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoYCR7ZXYudGl0bGV9OiAke2V2LmRldGFpbH1gLCAnd2FybicpO1xuICAgICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdkaXNydXB0aW9uX2VuZCcpIHtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblRvYXN0KGAke2V2LnRpdGxlfSBcdTIwMTQgJHtldi5kZXRhaWx9YCwgJ2dvb2QnKTtcbiAgICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnbXV0YXRpb24nKSB7XG4gICAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ211dGF0aW9uJyk7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2FzdChgJHtldi50aXRsZX0gJHtldi5kZXRhaWx9YCwgJ2dvb2QnKTtcbiAgICAgICAgICBpZiAoZXYuc3BlY2llc0lkKSB7XG4gICAgICAgICAgICBjb25zdCBjdiA9IHRoaXMuY2FyZHMuZ2V0KGV2LnNwZWNpZXNJZCk7XG4gICAgICAgICAgICBpZiAoY3YpIHRoaXMuc3Bhd25Qb3B1cChjdi54LCBjdi55IC0gY3YuaCAqIDAuNTUsIGBcdTI2MDUgJHtldi50aXRsZX1gLCAnI2I4N2ExNCcpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnd2FybmluZycpIHtcbiAgICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnd2FybmluZycpO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9hc3QoZXYuZGV0YWlsLCAnd2FybicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHJlc3VsdCkge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkocmVzdWx0LndvbiA/ICd2aWN0b3J5JyA6ICd3YXJuaW5nJyk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YWdlQ29tcGxldGUocmVzdWx0LCB0aGlzLnNpbSk7XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3Mub25IdWRVcGRhdGUodGhpcy5zaW0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuc2ltLnJ1bm5pbmcgJiYgIXRoaXMuc2ltLmZpbmlzaGVkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0xpbmtzKCk7XG4gICAgdGhpcy5kcmF3Q2FyZHMoKTtcbiAgICB0aGlzLmRyYXdFY29Ecm9uZShkdCk7XG4gICAgdGhpcy5kcmF3V2VhdGhlclZmeChkdCk7XG4gICAgdGhpcy51cGRhdGVQb3B1cHMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGlua3MoKTogdm9pZCB7XG4gICAgdGhpcy5saW5rc0dmeC5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBsaW5rIG9mIHRoaXMuc2ltLmxpbmtzKSB7XG4gICAgICBjb25zdCBjdXJ2ZSA9IHRoaXMuZ2V0TGlua0N1cnZlKGxpbmspO1xuICAgICAgaWYgKCFjdXJ2ZSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGZyb21Sb2xlID0gdGhpcy5zaW0uc3BlY2llcy5nZXQobGluay5mcm9tSWQpPy5kZWYucm9sZTtcbiAgICAgIGxldCBjb2xvciA9IDB4M2I5OTVkOyAvLyBsdXNoIGVtZXJhbGQgZmxvd1xuICAgICAgaWYgKGxpbmsuaGVhbHRoID09PSAnaW52YXNpdmUnKSBjb2xvciA9IDB4ZDkzODI5O1xuICAgICAgZWxzZSBpZiAobGluay5oZWFsdGggPT09ICdzdGFydmVkJykgY29sb3IgPSAweGI4M2IyZTtcbiAgICAgIGVsc2UgaWYgKGxpbmsuaGVhbHRoID09PSAnd2VhaycpIGNvbG9yID0gMHhkOThhMWU7XG4gICAgICBlbHNlIGlmIChmcm9tUm9sZSA9PT0gJ3N1bicpIGNvbG9yID0gMHhlOGE4MjU7XG4gICAgICBlbHNlIGlmIChmcm9tUm9sZSA9PT0gJ2RlY29tcG9zZXInKSBjb2xvciA9IDB4OGM1NmEzO1xuXG4gICAgICAvLyBTb2Z0IG91dGVyIGdsb3dcbiAgICAgIHRoaXMubGlua3NHZngubGluZVN0eWxlKDksIGNvbG9yLCAwLjIyKTtcbiAgICAgIGN1cnZlLmRyYXcodGhpcy5saW5rc0dmeCwgMjgpO1xuXG4gICAgICAvLyBDcmlzcCBpbm5lciBlbmVyZ3kgdGhyZWFkXG4gICAgICBjb25zdCBwdWxzZVcgPSAzLjIgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNSArIGxpbmsuZmxvd1JhdGUpICogMC43O1xuICAgICAgdGhpcy5saW5rc0dmeC5saW5lU3R5bGUocHVsc2VXLCBjb2xvciwgMC45Mik7XG4gICAgICBjdXJ2ZS5kcmF3KHRoaXMubGlua3NHZngsIDI4KTtcblxuICAgICAgLy8gRGlyZWN0aW9uYWwgY2hldnJvbiBhcnJvd2hlYWRzIGF0IHQ9MC40NSBhbmQgdD0wLjY4IHBvaW50aW5nIHN0cmljdGx5IGZyb20gLT4gdG9cbiAgICAgIGZvciAoY29uc3QgdEFycm93IG9mIFswLjQ2LCAwLjY4XSkge1xuICAgICAgICBjb25zdCBwdCA9IGN1cnZlLmdldFBvaW50KHRBcnJvdyk7XG4gICAgICAgIGNvbnN0IHRhbiA9IGN1cnZlLmdldFRhbmdlbnQodEFycm93KTtcbiAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHRhbi55LCB0YW4ueCk7XG4gICAgICAgIGNvbnN0IHNpemUgPSA5O1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgICAgIHRoaXMubGlua3NHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMubGlua3NHZngubW92ZVRvKHB0LnggKyBNYXRoLmNvcyhhbmdsZSkgKiBzaXplLCBwdC55ICsgTWF0aC5zaW4oYW5nbGUpICogc2l6ZSk7XG4gICAgICAgIHRoaXMubGlua3NHZngubGluZVRvKHB0LnggKyBNYXRoLmNvcyhhbmdsZSArIDIuNDUpICogc2l6ZSwgcHQueSArIE1hdGguc2luKGFuZ2xlICsgMi40NSkgKiBzaXplKTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5saW5lVG8ocHQueCArIE1hdGguY29zKGFuZ2xlIC0gMi40NSkgKiBzaXplLCBwdC55ICsgTWF0aC5zaW4oYW5nbGUgLSAyLjQ1KSAqIHNpemUpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmZpbGxQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFuaW1hdGVkIHB1bHNpbmcgZW5lcmd5IG9yYnMgdHJhdmVsaW5nIHN0cmljdGx5IGZyb20gLT4gdG9cbiAgICAgIGNvbnN0IHNwZWVkID0gdGhpcy5zaW0ucnVubmluZyA/IDAuMzUgKyBsaW5rLmZsb3dSYXRlICogMC40MiA6IDAuMjI7XG4gICAgICBjb25zdCBvcmJDb3VudCA9IGxpbmsuaGVhbHRoID09PSAnc3RhcnZlZCcgPyAxIDogMztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3JiQ291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gKHRoaXMuYW5pbVRpbWUgKiBzcGVlZCArIGkgLyBvcmJDb3VudCkgJSAxO1xuICAgICAgICBjb25zdCBwdCA9IGN1cnZlLmdldFBvaW50KHQpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmZpbGxTdHlsZSgweGZmZjlkYiwgMC45NSk7XG4gICAgICAgIHRoaXMubGlua3NHZnguZmlsbENpcmNsZShwdC54LCBwdC55LCA0LjIpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmZpbGxTdHlsZShjb2xvciwgMC40NSk7XG4gICAgICAgIHRoaXMubGlua3NHZnguZmlsbENpcmNsZShwdC54LCBwdC55LCA3LjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBkcmFnIC8gY2xpY2stY29ubmVjdCBwcmV2aWV3IHdpcmVcbiAgICBjb25zdCBzcmNJZCA9IHRoaXMuZHJhZ2dpbmdGcm9tSWQgPz8gdGhpcy5zZWxlY3RlZEZyb21JZDtcbiAgICBpZiAoc3JjSWQpIHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY2FyZHMuZ2V0KHNyY0lkKTtcbiAgICAgIGlmIChzcmMpIHtcbiAgICAgICAgY29uc3QgdHggPSB0aGlzLmRyYWdQb2ludGVyUG9zLnggfHwgc3JjLnggKyA2MDtcbiAgICAgICAgY29uc3QgdHkgPSB0aGlzLmRyYWdQb2ludGVyUG9zLnkgfHwgc3JjLnk7XG4gICAgICAgIGNvbnN0IGhvdmVyZWQgPSB0aGlzLmhvdmVyZWRDYXJkSWQgPyB0aGlzLmNhcmRzLmdldCh0aGlzLmhvdmVyZWRDYXJkSWQpIDogbnVsbDtcbiAgICAgICAgY29uc3QgZXggPSBob3ZlcmVkICYmIGhvdmVyZWQuaWQgIT09IHNyY0lkID8gaG92ZXJlZC54IDogdHg7XG4gICAgICAgIGNvbnN0IGV5ID0gaG92ZXJlZCAmJiBob3ZlcmVkLmlkICE9PSBzcmNJZCA/IGhvdmVyZWQueSA6IHR5O1xuXG4gICAgICAgIHRoaXMubGlua3NHZngubGluZVN0eWxlKDQsIDB4ZjJiZTRiLCAwLjg1KTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5tb3ZlVG8oc3JjLngsIHNyYy55KTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5saW5lVG8oZXgsIGV5KTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gUHJldmlldyBhcnJvd2hlYWRcbiAgICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGV5IC0gc3JjLnksIGV4IC0gc3JjLngpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmZpbGxTdHlsZSgweGYyYmU0YiwgMSk7XG4gICAgICAgIHRoaXMubGlua3NHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMubGlua3NHZngubW92ZVRvKGV4LCBleSk7XG4gICAgICAgIHRoaXMubGlua3NHZngubGluZVRvKGV4IC0gTWF0aC5jb3MoYW5nbGUgLSAwLjQpICogMTQsIGV5IC0gTWF0aC5zaW4oYW5nbGUgLSAwLjQpICogMTQpO1xuICAgICAgICB0aGlzLmxpbmtzR2Z4LmxpbmVUbyhleCAtIE1hdGguY29zKGFuZ2xlICsgMC40KSAqIDE0LCBleSAtIE1hdGguc2luKGFuZ2xlICsgMC40KSAqIDE0KTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5jbG9zZVBhdGgoKTtcbiAgICAgICAgdGhpcy5saW5rc0dmeC5maWxsUGF0aCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgW2lkLCBjdl0gb2YgdGhpcy5jYXJkcy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHJ0ID0gdGhpcy5zaW0uc3BlY2llcy5nZXQoaWQpO1xuICAgICAgaWYgKCFydCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGh3ID0gY3YudyAqIDAuNTtcbiAgICAgIGNvbnN0IGhoID0gY3YuaCAqIDAuNTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkRnJvbUlkID09PSBpZCB8fCB0aGlzLmRyYWdnaW5nRnJvbUlkID09PSBpZDtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZENhcmRJZCA9PT0gaWQ7XG5cbiAgICAgIGN2LmJnR2Z4LmNsZWFyKCk7XG5cbiAgICAgIC8vIFN0YXR1cyBhdXJhIHB1bHNlXG4gICAgICBpZiAocnQuc3RhdHVzID09PSAnc3RhcnZpbmcnIHx8IHJ0LnN0YXR1cyA9PT0gJ2NvbGxhcHNlZCcgfHwgcnQuc3RhdHVzID09PSAnaW52YXNpdmUnKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC4zNSArIDAuNDUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDgpKTtcbiAgICAgICAgY3YuYmdHZnguZmlsbFN0eWxlKDB4ZDkzODI5LCBwdWxzZSk7XG4gICAgICAgIGN2LmJnR2Z4LmZpbGxSb3VuZGVkUmVjdCgtaHcgLSA2LCAtaGggLSA2LCBjdi53ICsgMTIsIGN2LmggKyAxMiwgMTIpO1xuICAgICAgfSBlbHNlIGlmIChydC5zdGF0dXMgPT09ICdvdmVycnVuJykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuMzUgKyAwLjQ1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA3KSk7XG4gICAgICAgIGN2LmJnR2Z4LmZpbGxTdHlsZSgweGU4OGIxZSwgcHVsc2UpO1xuICAgICAgICBjdi5iZ0dmeC5maWxsUm91bmRlZFJlY3QoLWh3IC0gNiwgLWhoIC0gNiwgY3YudyArIDEyLCBjdi5oICsgMTIsIDEyKTtcbiAgICAgIH0gZWxzZSBpZiAocnQubXV0YXRlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuMyArIDAuMzUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQpKTtcbiAgICAgICAgY3YuYmdHZnguZmlsbFN0eWxlKDB4ZjVjODQyLCBwdWxzZSk7XG4gICAgICAgIGN2LmJnR2Z4LmZpbGxSb3VuZGVkUmVjdCgtaHcgLSA1LCAtaGggLSA1LCBjdi53ICsgMTAsIGN2LmggKyAxMCwgMTIpO1xuICAgICAgfSBlbHNlIGlmIChpc1NlbGVjdGVkIHx8IGlzSG92ZXJlZCkge1xuICAgICAgICBjdi5iZ0dmeC5maWxsU3R5bGUoMHhlOGI1M2UsIDAuMzgpO1xuICAgICAgICBjdi5iZ0dmeC5maWxsUm91bmRlZFJlY3QoLWh3IC0gNSwgLWhoIC0gNSwgY3YudyArIDEwLCBjdi5oICsgMTAsIDEyKTtcbiAgICAgIH1cblxuICAgICAgLy8gRHJvcCBzaGFkb3dcbiAgICAgIGN2LmJnR2Z4LmZpbGxTdHlsZSgweDJjMjExNiwgMC4yMik7XG4gICAgICBjdi5iZ0dmeC5maWxsUm91bmRlZFJlY3QoLWh3ICsgMywgLWhoICsgNCwgY3YudywgY3YuaCwgOSk7XG5cbiAgICAgIC8vIENhcmQgcGFyY2htZW50IGJvZHlcbiAgICAgIGN2LmJnR2Z4LmZpbGxTdHlsZShydC5kZWYuaXNJbnZhc2l2ZSA/IDB4ZmNlN2U1IDogMHhmYmY1ZTYsIDAuOTgpO1xuICAgICAgY3YuYmdHZnguZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCBjdi53LCBjdi5oLCA5KTtcblxuICAgICAgLy8gQ2FyZCBib3JkZXJcbiAgICAgIGNvbnN0IGJvcmRlckNvbG9yID0gaXNTZWxlY3RlZFxuICAgICAgICA/IDB4ZDQ5NjIyXG4gICAgICAgIDogcnQuZGVmLmlzSW52YXNpdmVcbiAgICAgICAgICA/IDB4YjgzMjI3XG4gICAgICAgICAgOiBydC5kZWYuaXNSYXJlIHx8IHJ0LmRlZi5pc1Jlc2lsaWVudFxuICAgICAgICAgICAgPyAweGM5OTIyYlxuICAgICAgICAgICAgOiAweDhiNmY0NztcbiAgICAgIGN2LmJnR2Z4LmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMyA6IDIsIGJvcmRlckNvbG9yLCAxKTtcbiAgICAgIGN2LmJnR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1odywgLWhoLCBjdi53LCBjdi5oLCA5KTtcblxuICAgICAgLy8gVG9wIHRyb3BoaWMgYmFkZ2UgaGVhZGVyIGJhclxuICAgICAgY29uc3QgaGVhZGVySCA9IE1hdGgucm91bmQoY3YuaCAqIDAuMTYpO1xuICAgICAgY29uc3QgaGVhZGVyQ29sID0gcnQuZGVmLmlzSW52YXNpdmUgPyAweGI4MzIyNyA6IFJPTEVfQ09MT1JTW3J0LmRlZi5yb2xlXTtcbiAgICAgIGN2LmJnR2Z4LmZpbGxTdHlsZShoZWFkZXJDb2wsIDEpO1xuICAgICAgY3YuYmdHZnguZmlsbFJvdW5kZWRSZWN0KC1odyArIDIsIC1oaCArIDIsIGN2LncgLSA0LCBoZWFkZXJILCB7IHRsOiA3LCB0cjogNywgYmw6IDAsIGJyOiAwIH0pO1xuXG4gICAgICAvLyBTdWJ0bGUgYm90YW5pY2FsIHBsYXRlIGNpcmNsZSBiZWhpbmQgYXJ0d29ya1xuICAgICAgY3YuYmdHZnguZmlsbFN0eWxlKDB4ZWZlNGNiLCAwLjcyKTtcbiAgICAgIGN2LmJnR2Z4LmZpbGxDaXJjbGUoMCwgLWN2LmggKiAwLjA4LCBjdi53ICogMC4zMyk7XG5cbiAgICAgIC8vIEVuZXJneSAvIHBvcHVsYXRpb24gYmFyXG4gICAgICBjdi5iYXJHZnguY2xlYXIoKTtcbiAgICAgIGlmIChydC5kZWYucm9sZSAhPT0gJ3N1bicpIHtcbiAgICAgICAgY29uc3QgYmFyVyA9IGN2LncgLSAxODtcbiAgICAgICAgY29uc3QgYmFySCA9IDc7XG4gICAgICAgIGNvbnN0IGJhclggPSAtYmFyVyAqIDAuNTtcbiAgICAgICAgY29uc3QgYmFyWSA9IGN2LmggKiAwLjMzO1xuXG4gICAgICAgIGN2LmJhckdmeC5maWxsU3R5bGUoMHgyYzIxMTYsIDAuMik7XG4gICAgICAgIGN2LmJhckdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgMyk7XG5cbiAgICAgICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAocnQuZW5lcmd5IC8gMTAwLCAwLCAxKTtcbiAgICAgICAgY29uc3QgZmlsbENvbCA9XG4gICAgICAgICAgcnQuc3RhdHVzID09PSAnc3RhcnZpbmcnIHx8IHJ0LnN0YXR1cyA9PT0gJ2NvbGxhcHNlZCcgfHwgcnQuc3RhdHVzID09PSAnaW52YXNpdmUnXG4gICAgICAgICAgICA/IDB4YzkzYjJiXG4gICAgICAgICAgICA6IHJ0LnN0YXR1cyA9PT0gJ292ZXJydW4nXG4gICAgICAgICAgICAgID8gMHhkOTgyMWVcbiAgICAgICAgICAgICAgOiAweDNiOTY1ODtcbiAgICAgICAgY3YuYmFyR2Z4LmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICAgICAgY3YuYmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCgyLCBiYXJXICogcGN0KSwgYmFySCwgMyk7XG5cbiAgICAgICAgLy8gU29pbCBudXRyaWVudHMgbWluaS1iYXIgZm9yIFByb2R1Y2VycyFcbiAgICAgICAgaWYgKHJ0LmRlZi5yb2xlID09PSAncHJvZHVjZXInKSB7XG4gICAgICAgICAgY29uc3QgblBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHJ0LnNvaWxOdXRyaWVudHMgLyAxMDAsIDAsIDEpO1xuICAgICAgICAgIGN2LmJhckdmeC5maWxsU3R5bGUoMHg3ZDRjOGMsIDAuODUpO1xuICAgICAgICAgIGN2LmJhckdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSArIGJhckggKyAyLCBNYXRoLm1heCgyLCBiYXJXICogblBjdCksIDMsIDEuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3RhdHVzIGNhcHRpb25cbiAgICAgIGN2LnN0YXR1c1RleHQuc2V0VGV4dChydC5zdGF0dXNSZWFzb24pO1xuICAgICAgY3Yuc3RhdHVzVGV4dC5zZXRDb2xvcihcbiAgICAgICAgcnQuc3RhdHVzID09PSAnc3RhcnZpbmcnIHx8IHJ0LnN0YXR1cyA9PT0gJ2NvbGxhcHNlZCcgfHwgcnQuc3RhdHVzID09PSAnaW52YXNpdmUnXG4gICAgICAgICAgPyAnI2E2MjYxYidcbiAgICAgICAgICA6IHJ0LnN0YXR1cyA9PT0gJ292ZXJydW4nXG4gICAgICAgICAgICA/ICcjYjA1YjA5J1xuICAgICAgICAgICAgOiBydC5tdXRhdGVkXG4gICAgICAgICAgICAgID8gJyM5ZTZjMTEnXG4gICAgICAgICAgICAgIDogJyM0YTZiNGUnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Vjb0Ryb25lKF9kdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyb25lU3ByaXRlKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2ltLnVwZ3JhZGVzLmVjb0Ryb25lIDw9IDApIHtcbiAgICAgIHRoaXMuZHJvbmVTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5kcm9uZVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGZyYWdpbGUgPSB0aGlzLnNpbS5nZXRNb3N0RnJhZ2lsZUxpbmsoKTtcbiAgICBsZXQgdHggPSB3ICogMC41ICsgTWF0aC5jb3ModGhpcy5hbmltVGltZSAqIDAuOCkgKiAodyAqIDAuMjIpO1xuICAgIGxldCB0eSA9IGggKiAwLjM1ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuMSkgKiAoaCAqIDAuMTIpO1xuXG4gICAgaWYgKGZyYWdpbGUpIHtcbiAgICAgIGNvbnN0IGN1cnZlID0gdGhpcy5nZXRMaW5rQ3VydmUoZnJhZ2lsZSk7XG4gICAgICBpZiAoY3VydmUpIHtcbiAgICAgICAgY29uc3QgbWlkID0gY3VydmUuZ2V0UG9pbnQoMC41KTtcbiAgICAgICAgdHggPSBtaWQueDtcbiAgICAgICAgdHkgPSBtaWQueSAtIDQ0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtb290aGx5IGdsaWRlIGVjby1kcm9uZSB0b3dhcmQgdGFyZ2V0XG4gICAgY29uc3QgbnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5kcm9uZVNwcml0ZS54IHx8IHR4LCB0eCwgMC4wOCk7XG4gICAgY29uc3QgbnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5kcm9uZVNwcml0ZS55IHx8IHR5LCB0eSwgMC4wOCk7XG4gICAgdGhpcy5kcm9uZVNwcml0ZS5zZXRQb3NpdGlvbihueCwgbnkgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNCkgKiAzKTtcblxuICAgIC8vIERyYXcgZW1lcmFsZCBzY2FubmVyIGJlYW0gb250byBmcmFnaWxlIGxpbmtcbiAgICBpZiAoZnJhZ2lsZSkge1xuICAgICAgY29uc3QgY3VydmUgPSB0aGlzLmdldExpbmtDdXJ2ZShmcmFnaWxlKTtcbiAgICAgIGlmIChjdXJ2ZSkge1xuICAgICAgICBjb25zdCBtaWQgPSBjdXJ2ZS5nZXRQb2ludCgwLjUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4NDZjOTdiLCAwLjIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyh0aGlzLmRyb25lU3ByaXRlLngsIHRoaXMuZHJvbmVTcHJpdGUueSArIDEyKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8obWlkLnggLSAyNCwgbWlkLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhtaWQueCArIDI0LCBtaWQueSk7XG4gICAgICAgIHRoaXMuZnhHZnguY2xvc2VQYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXZWF0aGVyVmZ4KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0udXBncmFkZXMuZWNvRHJvbmUgPD0gMCB8fCAhdGhpcy5zaW0uZ2V0TW9zdEZyYWdpbGVMaW5rKCkpIHtcbiAgICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICB9XG5cbiAgICBjb25zdCBkdHlwZSA9IHRoaXMuc2ltLmFjdGl2ZURpc3J1cHRpb24/LnR5cGU7XG4gICAgaWYgKCFkdHlwZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgaWYgKGR0eXBlID09PSAnZHJvdWdodCcpIHtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZDQ5NjIyLCAwLjEyKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgfSBlbHNlIGlmIChkdHlwZSA9PT0gJ3dpbGRmaXJlJykge1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhjNDQ1MWQsIDAuMSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2VhdGhlclBhcnRpY2xlcykge1xuICAgICAgICBwLnkgPSAocC55IC0gTWF0aC5hYnMocC52eSkgKiBkdCAqIDAuOSArIDEpICUgMTtcbiAgICAgICAgcC54ID0gKHAueCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzICsgcC5yKSAqIDAuMDMgKiBkdCArIDEpICUgMTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmZjdiMjksIDAuNzIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocC54ICogdywgcC55ICogaCwgcC5yKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGR0eXBlID09PSAnbW9uc29vbicpIHtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDIsIDB4M2I3ZWExLCAwLjQyKTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndlYXRoZXJQYXJ0aWNsZXMpIHtcbiAgICAgICAgcC55ID0gKHAueSArICgwLjU1ICsgcC52eSkgKiBkdCkgJSAxO1xuICAgICAgICBwLnggPSAocC54IC0gMC4xNCAqIGR0ICsgMSkgJSAxO1xuICAgICAgICBjb25zdCB4ID0gcC54ICogdztcbiAgICAgICAgY29uc3QgeSA9IHAueSAqIGg7XG4gICAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oeCwgeSwgeCAtIDYsIHkgKyAxOCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChkdHlwZSA9PT0gJ2JsaWdodCcpIHtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4NzMzYjg3LCAwLjA5KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53ZWF0aGVyUGFydGljbGVzKSB7XG4gICAgICAgIHAueCA9IChwLnggKyBwLnZ4ICogZHQgKyAxKSAlIDE7XG4gICAgICAgIHAueSA9IChwLnkgKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMiArIHAueCAqIDYpICogMC4wNCAqIGR0ICsgMSkgJSAxO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDliNTliNiwgMC41NSk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLnggKiB3LCBwLnkgKiBoLCBwLnIgKyAxKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGR0eXBlID09PSAnbWlncmF0aW9uJykge1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2VhdGhlclBhcnRpY2xlcykge1xuICAgICAgICBwLnggPSAocC54ICsgMC4xOCAqIGR0KSAlIDE7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZThiNTNlLCAwLjU1KTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCAqIHcsIHAueSAqIGgsIHAucik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb3B1cHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvcHVwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucG9wdXBzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgcC50ZXh0LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHAubGlmZSkpKTtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICBwLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBvcHVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTVVUQVRJT05fTkFNRVMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQge1xuICBEaXNydXB0aW9uRGVmLFxuICBFbmVyZ3lMaW5rLFxuICBTcGVjaWVzQ2FyZERlZixcbiAgU3BlY2llc1J1bnRpbWUsXG4gIFN0YWdlRGVmLFxuICBUcm9waGljUm9sZSxcbiAgVXBncmFkZVN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMaW5rVmFsaWRhdGlvblJlc3VsdCB7XG4gIHZhbGlkOiBib29sZWFuO1xuICByZWFzb246IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudCB7XG4gIHR5cGU6ICdkaXNydXB0aW9uX3N0YXJ0JyB8ICdkaXNydXB0aW9uX2VuZCcgfCAnbXV0YXRpb24nIHwgJ3dhcm5pbmcnIHwgJ3ZpY3RvcnknIHwgJ2NvbGxhcHNlJztcbiAgdGl0bGU6IHN0cmluZztcbiAgZGV0YWlsOiBzdHJpbmc7XG4gIHNwZWNpZXNJZD86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdGFnZVJlc3VsdCB7XG4gIHdvbjogYm9vbGVhbjtcbiAgc3RhcnM6IG51bWJlcjtcbiAgYXZnU3RhYmlsaXR5OiBudW1iZXI7XG4gIHNjaWVuY2VFYXJuZWQ6IG51bWJlcjtcbiAgbXV0YXRpb25zQ291bnQ6IG51bWJlcjtcbiAgcmVhc29uOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWxpZGF0ZUxpbmsoXG4gIGZyb206IFNwZWNpZXNDYXJkRGVmLFxuICB0bzogU3BlY2llc0NhcmREZWYsXG4gIGV4aXN0aW5nTGlua3M6IEVuZXJneUxpbmtbXVxuKTogTGlua1ZhbGlkYXRpb25SZXN1bHQge1xuICBpZiAoZnJvbS5pZCA9PT0gdG8uaWQpIHtcbiAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ0Nhbm5vdCBjb25uZWN0IGEgc3BlY2llcyB0byBpdHNlbGYuJyB9O1xuICB9XG4gIGlmIChleGlzdGluZ0xpbmtzLnNvbWUoKGwpID0+IGwuZnJvbUlkID09PSBmcm9tLmlkICYmIGwudG9JZCA9PT0gdG8uaWQpKSB7XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdFbmVyZ3kgdGhyZWFkIGFscmVhZHkgZXhpc3RzLicgfTtcbiAgfVxuICBpZiAodG8ucm9sZSA9PT0gJ3N1bicpIHtcbiAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ0Fycm93cyBwb2ludCBmcm9tIGVuZXJneSBzb3VyY2UgdG8gZWF0ZXIgXHUyMDE0IG5vdGhpbmcgZWF0cyB0aGUgU3VuIScgfTtcbiAgfVxuICBpZiAodG8uaXNJbnZhc2l2ZSkge1xuICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnRG8gbm90IGZlZWQgdGhlIEludmFzaXZlIFZpcGVyISBTZXZlciBpdHMgcmVkIGxpbmsgb3Igcm91dGUgaXQgdG8gYSBDYXJuaXZvcmUvRGVjb21wb3Nlci4nIH07XG4gIH1cblxuICAvLyBTdHJpY3QgdHJvcGhpYyBlbmVyZ3kgZmxvdyBydWxlczogZWF0ZW4gLT4gZWF0ZXJcbiAgY29uc3QgZiA9IGZyb20ucm9sZTtcbiAgY29uc3QgdCA9IHRvLnJvbGU7XG5cbiAgaWYgKGYgPT09ICdzdW4nKSB7XG4gICAgaWYgKHQgPT09ICdwcm9kdWNlcicpIHJldHVybiB7IHZhbGlkOiB0cnVlLCByZWFzb246ICdQaG90b3N5bnRoZXNpcyBsaW5rIHdpcmVkIScgfTtcbiAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ1N1bmxpZ2h0IGZsb3dzIHN0cmljdGx5IGludG8gUHJvZHVjZXJzIChwbGFudHMgJiBsaWNoZW4pLicgfTtcbiAgfVxuXG4gIGlmIChmID09PSAncHJvZHVjZXInKSB7XG4gICAgaWYgKHQgPT09ICdoZXJiaXZvcmUnKSByZXR1cm4geyB2YWxpZDogdHJ1ZSwgcmVhc29uOiAnR3JhemluZyBsaW5rIHdpcmVkIScgfTtcbiAgICBpZiAodCA9PT0gJ2RlY29tcG9zZXInKSByZXR1cm4geyB2YWxpZDogdHJ1ZSwgcmVhc29uOiAnUGxhbnQgbGl0dGVyIHJvdXRlZCB0byBEZWNvbXBvc2VyIScgfTtcbiAgICBpZiAodCA9PT0gJ2Nhcm5pdm9yZScpIHtcbiAgICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnQ2Fybml2b3JlcyBjYW5ub3QgZWF0IFByb2R1Y2VycyBkaXJlY3RseSBcdTIwMTQgd2lyZSBhIEhlcmJpdm9yZSBpbiBiZXR3ZWVuLicgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdQcm9kdWNlcnMgZmVlZCBIZXJiaXZvcmVzIG9yIERlY29tcG9zZXJzLicgfTtcbiAgfVxuXG4gIGlmIChmID09PSAnaGVyYml2b3JlJykge1xuICAgIGlmICh0ID09PSAnY2Fybml2b3JlJykgcmV0dXJuIHsgdmFsaWQ6IHRydWUsIHJlYXNvbjogJ1ByZWRhdGlvbiBsaW5rIHdpcmVkIScgfTtcbiAgICBpZiAodCA9PT0gJ2RlY29tcG9zZXInKSByZXR1cm4geyB2YWxpZDogdHJ1ZSwgcmVhc29uOiAnT3JnYW5pYyBtYXR0ZXIgcm91dGVkIHRvIERlY29tcG9zZXIhJyB9O1xuICAgIGlmICh0ID09PSAncHJvZHVjZXInKSB7XG4gICAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ0VuZXJneSBmbG93cyBmcm9tIGVhdGVuIHRvIGVhdGVyISBXaXJlIFByb2R1Y2VyIFx1MjE5MiBIZXJiaXZvcmUgaW5zdGVhZC4nIH07XG4gICAgfVxuICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnSGVyYml2b3JlcyBwYXNzIGVuZXJneSB0byBDYXJuaXZvcmVzIG9yIERlY29tcG9zZXJzLicgfTtcbiAgfVxuXG4gIGlmIChmID09PSAnY2Fybml2b3JlJykge1xuICAgIGlmICh0ID09PSAnZGVjb21wb3NlcicpIHJldHVybiB7IHZhbGlkOiB0cnVlLCByZWFzb246ICdBcGV4IGRldHJpdHVzIHJvdXRlZCB0byBEZWNvbXBvc2VyIScgfTtcbiAgICBpZiAoZnJvbS5pc0ludmFzaXZlICYmIHQgPT09ICdjYXJuaXZvcmUnKSB7XG4gICAgICByZXR1cm4geyB2YWxpZDogdHJ1ZSwgcmVhc29uOiAnQXBleCBwcmVkYXRvciBzdXBwcmVzc2VzIEludmFzaXZlIFZpcGVyIScgfTtcbiAgICB9XG4gICAgaWYgKHQgPT09ICdoZXJiaXZvcmUnKSB7XG4gICAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ1JldmVyc2UgYXJyb3chIFdpcmUgSGVyYml2b3JlIFx1MjE5MiBDYXJuaXZvcmUgKGVhdGVuIFx1MjE5MiBlYXRlcikuJyB9O1xuICAgIH1cbiAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ0Nhcm5pdm9yZXMgcmV0dXJuIG9yZ2FuaWMgbWF0dGVyIHRvIERlY29tcG9zZXJzLicgfTtcbiAgfVxuXG4gIGlmIChmID09PSAnZGVjb21wb3NlcicpIHtcbiAgICBpZiAodCA9PT0gJ3Byb2R1Y2VyJykgcmV0dXJuIHsgdmFsaWQ6IHRydWUsIHJlYXNvbjogJ051dHJpZW50IHJlY3ljbGluZyBsb29wIGNvbXBsZXRlZCEnIH07XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdEZWNvbXBvc2VycyByZWN5Y2xlIHNvaWwgbnV0cmllbnRzIHN0cmljdGx5IGJhY2sgdG8gUHJvZHVjZXJzIScgfTtcbiAgfVxuXG4gIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnSW52YWxpZCB0cm9waGljIGNvbm5lY3Rpb24uJyB9O1xufVxuXG5leHBvcnQgY2xhc3MgRWNvc3lzdGVtU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzdGFnZTogU3RhZ2VEZWY7XG4gIHB1YmxpYyBzcGVjaWVzID0gbmV3IE1hcDxzdHJpbmcsIFNwZWNpZXNSdW50aW1lPigpO1xuICBwdWJsaWMgbGlua3M6IEVuZXJneUxpbmtbXSA9IFtdO1xuICBwdWJsaWMgcnVubmluZyA9IGZhbHNlO1xuICBwdWJsaWMgc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgcHVibGljIGVsYXBzZWRTZWMgPSAwO1xuICBwdWJsaWMgc3RhYmlsaXR5ID0gMTAwO1xuICBwdWJsaWMgYXZnU3RhYmlsaXR5QWNjdW0gPSAwO1xuICBwdWJsaWMgYXZnU3RhYmlsaXR5U2FtcGxlcyA9IDA7XG4gIHB1YmxpYyBjb2xsYXBzZVdhcm5pbmdzID0gMDtcbiAgcHVibGljIG11dGF0aW9uc0NvdW50ID0gMDtcbiAgcHVibGljIGFjdGl2ZURpc3J1cHRpb246IERpc3J1cHRpb25EZWYgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGRpc3J1cHRpb25SZW1haW5pbmdTZWMgPSAwO1xuICBwdWJsaWMgdHJpZ2dlcmVkRGlzcnVwdGlvbnMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHVibGljIGZpbmlzaGVkID0gZmFsc2U7XG4gIHB1YmxpYyBzZWVkUGxhbnRlZENvdW50ID0gMDtcbiAgcHVibGljIGludmFzaXZlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbGFzdFdhcm5pbmdDb29sZG93biA9IDA7XG4gIHB1YmxpYyBtdXRhdGlvblRpbWVyID0gNy41O1xuICBwdWJsaWMgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZTtcblxuICBwcml2YXRlIGxpbmtDb3VudGVyID0gMTtcblxuICBjb25zdHJ1Y3RvcihzdGFnZTogU3RhZ2VEZWYsIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUpIHtcbiAgICB0aGlzLnN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgLi4udXBncmFkZXMgfTtcbiAgICB0aGlzLnJlc2V0KHN0YWdlLCB1cGdyYWRlcyk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXQoc3RhZ2U6IFN0YWdlRGVmLCB1cGdyYWRlczogVXBncmFkZVN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZSA9IHN0YWdlO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IC4uLnVwZ3JhZGVzIH07XG4gICAgdGhpcy5zcGVjaWVzLmNsZWFyKCk7XG4gICAgdGhpcy5saW5rcyA9IFtdO1xuICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSAxMDA7XG4gICAgdGhpcy5hdmdTdGFiaWxpdHlBY2N1bSA9IDA7XG4gICAgdGhpcy5hdmdTdGFiaWxpdHlTYW1wbGVzID0gMDtcbiAgICB0aGlzLmNvbGxhcHNlV2FybmluZ3MgPSAwO1xuICAgIHRoaXMubXV0YXRpb25zQ291bnQgPSAwO1xuICAgIHRoaXMuYWN0aXZlRGlzcnVwdGlvbiA9IG51bGw7XG4gICAgdGhpcy5kaXNydXB0aW9uUmVtYWluaW5nU2VjID0gMDtcbiAgICB0aGlzLnRyaWdnZXJlZERpc3J1cHRpb25zLmNsZWFyKCk7XG4gICAgdGhpcy5maW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VlZFBsYW50ZWRDb3VudCA9IDA7XG4gICAgdGhpcy5pbnZhc2l2ZUlkID0gbnVsbDtcbiAgICB0aGlzLmxhc3RXYXJuaW5nQ29vbGRvd24gPSAwO1xuICAgIHRoaXMubXV0YXRpb25UaW1lciA9IDcuNTtcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIHN0YWdlLnNwZWNpZXMpIHtcbiAgICAgIHRoaXMuc3BlY2llcy5zZXQoZGVmLmlkLCB7XG4gICAgICAgIGRlZixcbiAgICAgICAgZW5lcmd5OiBkZWYuc3RhcnRFbmVyZ3ksXG4gICAgICAgIHNvaWxOdXRyaWVudHM6IDEwMCxcbiAgICAgICAgaW5mbG93OiAwLFxuICAgICAgICBvdXRmbG93OiAwLFxuICAgICAgICBzdGF0dXM6ICdoZWFsdGh5JyxcbiAgICAgICAgc3RhdHVzUmVhc29uOiAnJyxcbiAgICAgICAgbXV0YXRlZDogZmFsc2UsXG4gICAgICAgIG11dGF0aW9uTmFtZTogJycsXG4gICAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoc3RhZ2UucHJlc2V0TGlua3MpIHtcbiAgICAgIGZvciAoY29uc3QgW2Zyb21JZCwgdG9JZF0gb2Ygc3RhZ2UucHJlc2V0TGlua3MpIHtcbiAgICAgICAgdGhpcy5hZGRMaW5rKGZyb21JZCwgdG9JZCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFkZExpbmsoZnJvbUlkOiBzdHJpbmcsIHRvSWQ6IHN0cmluZywgc2lsZW50ID0gZmFsc2UpOiBMaW5rVmFsaWRhdGlvblJlc3VsdCB7XG4gICAgY29uc3QgZnJvbSA9IHRoaXMuc3BlY2llcy5nZXQoZnJvbUlkKTtcbiAgICBjb25zdCB0byA9IHRoaXMuc3BlY2llcy5nZXQodG9JZCk7XG4gICAgaWYgKCFmcm9tIHx8ICF0bykgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdTcGVjaWVzIG5vdCBmb3VuZC4nIH07XG5cbiAgICBjb25zdCBjaGVjayA9IHZhbGlkYXRlTGluayhmcm9tLmRlZiwgdG8uZGVmLCB0aGlzLmxpbmtzKTtcbiAgICBpZiAoIWNoZWNrLnZhbGlkICYmICFzaWxlbnQpIHJldHVybiBjaGVjaztcblxuICAgIHRoaXMubGlua3MucHVzaCh7XG4gICAgICBpZDogYGxpbmtfJHt0aGlzLmxpbmtDb3VudGVyKyt9YCxcbiAgICAgIGZyb21JZCxcbiAgICAgIHRvSWQsXG4gICAgICBmbG93UmF0ZTogMC42LFxuICAgICAgaGVhbHRoOiAnaGVhbHRoeScsXG4gICAgfSk7XG4gICAgcmV0dXJuIGNoZWNrO1xuICB9XG5cbiAgcHVibGljIHJlbW92ZUxpbmsobGlua0lkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLmxpbmtzLmZpbmRJbmRleCgobCkgPT4gbC5pZCA9PT0gbGlua0lkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHJlbW92ZWQgPSB0aGlzLmxpbmtzW2lkeF07XG4gICAgdGhpcy5saW5rcy5zcGxpY2UoaWR4LCAxKTtcblxuICAgIC8vIElmIHdlIHNldmVyZWQgdGhlIGludmFzaXZlIHZpcGVyJ3Mgc2lwaG9uIGFuZCBpdCBoYXMgbm8gbGlua3MgbGVmdCwgYmFuaXNoIGl0IVxuICAgIGlmIChyZW1vdmVkLmlzSW52YXNpdmVTaXBob24gJiYgdGhpcy5pbnZhc2l2ZUlkKSB7XG4gICAgICBjb25zdCBzdGlsbFNpcGhvbmluZyA9IHRoaXMubGlua3Muc29tZSgobCkgPT4gbC50b0lkID09PSB0aGlzLmludmFzaXZlSWQgJiYgbC5pc0ludmFzaXZlU2lwaG9uKTtcbiAgICAgIGlmICghc3RpbGxTaXBob25pbmcpIHtcbiAgICAgICAgdGhpcy5yZW1vdmVJbnZhc2l2ZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclBsYXllckxpbmtzKCk6IHZvaWQge1xuICAgIHRoaXMubGlua3MgPSB0aGlzLmxpbmtzLmZpbHRlcigobCkgPT4gbC5pc0ludmFzaXZlU2lwaG9uKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGFudFJlc2lsaWVudFNlZWQoKTogU3BlY2llc1J1bnRpbWUgfCBudWxsIHtcbiAgICBpZiAodGhpcy5zZWVkUGxhbnRlZENvdW50ID49IHRoaXMudXBncmFkZXMuc2VlZEJhbmspIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGJhc2UgPSB0aGlzLnN0YWdlLnJlc2lsaWVudFNlZWREZWY7XG4gICAgY29uc3QgaWQgPSBgJHtiYXNlLmlkfV8ke3RoaXMuc2VlZFBsYW50ZWRDb3VudCArIDF9YDtcbiAgICBjb25zdCBvZmZzZXRZID0gdGhpcy5zZWVkUGxhbnRlZENvdW50ICogLTAuMTtcbiAgICBjb25zdCBkZWY6IFNwZWNpZXNDYXJkRGVmID0ge1xuICAgICAgLi4uYmFzZSxcbiAgICAgIGlkLFxuICAgICAgeU5vcm06IE1hdGgubWF4KDAuMjIsIE1hdGgubWluKDAuODQsIGJhc2UueU5vcm0gKyBvZmZzZXRZKSksXG4gICAgfTtcbiAgICBjb25zdCBydDogU3BlY2llc1J1bnRpbWUgPSB7XG4gICAgICBkZWYsXG4gICAgICBlbmVyZ3k6IGRlZi5zdGFydEVuZXJneSxcbiAgICAgIHNvaWxOdXRyaWVudHM6IDEwMCxcbiAgICAgIGluZmxvdzogMCxcbiAgICAgIG91dGZsb3c6IDAsXG4gICAgICBzdGF0dXM6ICdoZWFsdGh5JyxcbiAgICAgIHN0YXR1c1JlYXNvbjogJ1Jlc2lsaWVudCBTZWVkJyxcbiAgICAgIG11dGF0ZWQ6IGZhbHNlLFxuICAgICAgbXV0YXRpb25OYW1lOiAnJyxcbiAgICAgIHB1bHNlVGltZXI6IDAsXG4gICAgfTtcbiAgICB0aGlzLnNwZWNpZXMuc2V0KGlkLCBydCk7XG4gICAgdGhpcy5zZWVkUGxhbnRlZENvdW50Kys7XG4gICAgLy8gQXV0by13aXJlIFN1biAtPiBuZXcgcmVzaWxpZW50IHByb2R1Y2VyIGZvciBpbnN0YW50IHRhY3RpbGUgcmV3YXJkXG4gICAgaWYgKHRoaXMuc3BlY2llcy5oYXMoJ3N1bicpKSB7XG4gICAgICB0aGlzLmFkZExpbmsoJ3N1bicsIGlkLCB0cnVlKTtcbiAgICB9XG4gICAgcmV0dXJuIHJ0O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkludmFzaXZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmludmFzaXZlSWQpIHJldHVybjtcbiAgICBjb25zdCBpZCA9ICdpbnZhc2l2ZV92aXBlcic7XG4gICAgY29uc3QgZGVmOiBTcGVjaWVzQ2FyZERlZiA9IHtcbiAgICAgIGlkLFxuICAgICAgbmFtZTogJ0ludmFzaXZlIFZpcGVyJyxcbiAgICAgIGxhdGluTmFtZTogJ1ZpcGVyYSBpbnZhc29yJyxcbiAgICAgIHJvbGU6ICdjYXJuaXZvcmUnLFxuICAgICAgc3ByaXRlS2V5OiAnaW52YXNpdmVfdmlwZXInLFxuICAgICAgeE5vcm06IDAuNzIsXG4gICAgICB5Tm9ybTogMC43OCxcbiAgICAgIHN0YXJ0RW5lcmd5OiA2NSxcbiAgICAgIGlzSW52YXNpdmU6IHRydWUsXG4gICAgfTtcbiAgICB0aGlzLnNwZWNpZXMuc2V0KGlkLCB7XG4gICAgICBkZWYsXG4gICAgICBlbmVyZ3k6IDY1LFxuICAgICAgc29pbE51dHJpZW50czogMTAwLFxuICAgICAgaW5mbG93OiAwLFxuICAgICAgb3V0ZmxvdzogMCxcbiAgICAgIHN0YXR1czogJ2ludmFzaXZlJyxcbiAgICAgIHN0YXR1c1JlYXNvbjogJ0ludmFzaXZlISBDdXQgcmVkIGxpbmsnLFxuICAgICAgbXV0YXRlZDogZmFsc2UsXG4gICAgICBtdXRhdGlvbk5hbWU6ICcnLFxuICAgICAgcHVsc2VUaW1lcjogMCxcbiAgICB9KTtcbiAgICB0aGlzLmludmFzaXZlSWQgPSBpZDtcblxuICAgIC8vIEF0dGFjaCBhIGNyaW1zb24gc2lwaG9uIGxpbmsgZnJvbSBhIHJhbmRvbSBoZXJiaXZvcmUgdG8gdGhlIGludmFzaXZlIHZpcGVyXG4gICAgY29uc3QgaGVyYnMgPSBbLi4udGhpcy5zcGVjaWVzLnZhbHVlcygpXS5maWx0ZXIoKHMpID0+IHMuZGVmLnJvbGUgPT09ICdoZXJiaXZvcmUnKTtcbiAgICBpZiAoaGVyYnMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gaGVyYnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogaGVyYnMubGVuZ3RoKV07XG4gICAgICB0aGlzLmxpbmtzLnB1c2goe1xuICAgICAgICBpZDogYGxpbmtfJHt0aGlzLmxpbmtDb3VudGVyKyt9YCxcbiAgICAgICAgZnJvbUlkOiB0YXJnZXQuZGVmLmlkLFxuICAgICAgICB0b0lkOiBpZCxcbiAgICAgICAgZmxvd1JhdGU6IDEuMixcbiAgICAgICAgaGVhbHRoOiAnaW52YXNpdmUnLFxuICAgICAgICBpc0ludmFzaXZlU2lwaG9uOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVJbnZhc2l2ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW52YXNpdmVJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGlkID0gdGhpcy5pbnZhc2l2ZUlkO1xuICAgIHRoaXMuc3BlY2llcy5kZWxldGUoaWQpO1xuICAgIHRoaXMubGlua3MgPSB0aGlzLmxpbmtzLmZpbHRlcigobCkgPT4gbC5mcm9tSWQgIT09IGlkICYmIGwudG9JZCAhPT0gaWQpO1xuICAgIHRoaXMuaW52YXNpdmVJZCA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RlcChyYXdEdDogbnVtYmVyKTogeyBldmVudHM6IFNpbUV2ZW50W107IHJlc3VsdDogU3RhZ2VSZXN1bHQgfCBudWxsIH0ge1xuICAgIGNvbnN0IGV2ZW50czogU2ltRXZlbnRbXSA9IFtdO1xuICAgIGlmICghdGhpcy5ydW5uaW5nIHx8IHRoaXMuZmluaXNoZWQpIHtcbiAgICAgIHJldHVybiB7IGV2ZW50cywgcmVzdWx0OiBudWxsIH07XG4gICAgfVxuXG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihyYXdEdCwgMC4xKSAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICB0aGlzLmxhc3RXYXJuaW5nQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmxhc3RXYXJuaW5nQ29vbGRvd24gLSBkdCk7XG5cbiAgICAvLyAxLiBUcmlnZ2VyIHNjaGVkdWxlZCBuYXR1cmFsIGRpc3J1cHRpb25zXG4gICAgdGhpcy5zdGFnZS5kaXNydXB0aW9ucy5mb3JFYWNoKChkLCBpZHgpID0+IHtcbiAgICAgIGlmICghdGhpcy50cmlnZ2VyZWREaXNydXB0aW9ucy5oYXMoaWR4KSAmJiB0aGlzLmVsYXBzZWRTZWMgPj0gZC50cmlnZ2VyQXRTZWMpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyZWREaXNydXB0aW9ucy5hZGQoaWR4KTtcbiAgICAgICAgdGhpcy5hY3RpdmVEaXNydXB0aW9uID0gZDtcbiAgICAgICAgdGhpcy5kaXNydXB0aW9uUmVtYWluaW5nU2VjID0gZC5kdXJhdGlvblNlYztcbiAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgIHR5cGU6ICdkaXNydXB0aW9uX3N0YXJ0JyxcbiAgICAgICAgICB0aXRsZTogZC50aXRsZSxcbiAgICAgICAgICBkZXRhaWw6IGQuZGVzY3JpcHRpb24sXG4gICAgICAgIH0pO1xuICAgICAgICBpZiAoZC50eXBlID09PSAnaW52YXNpdmUnKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkludmFzaXZlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZC50eXBlID09PSAnbWlncmF0aW9uJykge1xuICAgICAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpZXMudmFsdWVzKCkpIHtcbiAgICAgICAgICAgIGlmIChzLmRlZi5yb2xlID09PSAnaGVyYml2b3JlJykge1xuICAgICAgICAgICAgICBzLmVuZXJneSA9IE1hdGgubWluKDk2LCBzLmVuZXJneSArIDE4KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmFjdGl2ZURpc3J1cHRpb24pIHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblJlbWFpbmluZ1NlYyAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRpc3J1cHRpb25SZW1haW5pbmdTZWMgPD0gMCkge1xuICAgICAgICBjb25zdCBlbmRlZCA9IHRoaXMuYWN0aXZlRGlzcnVwdGlvbjtcbiAgICAgICAgdGhpcy5hY3RpdmVEaXNydXB0aW9uID0gbnVsbDtcbiAgICAgICAgaWYgKGVuZGVkLnR5cGUgPT09ICdpbnZhc2l2ZScpIHtcbiAgICAgICAgICB0aGlzLnJlbW92ZUludmFzaXZlKCk7XG4gICAgICAgIH1cbiAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgIHR5cGU6ICdkaXNydXB0aW9uX2VuZCcsXG4gICAgICAgICAgdGl0bGU6IGAke2VuZGVkLnRpdGxlfSBQYXNzZWRgLFxuICAgICAgICAgIGRldGFpbDogJ0hhYml0YXQgY29uZGl0aW9ucyBhcmUgc3RhYmlsaXppbmcuJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ29tcHV0ZSBtb2RpZmllcnMgZnJvbSBkaXNydXB0aW9ucyAmIHVwZ3JhZGVzXG4gICAgY29uc3QgZHR5cGUgPSB0aGlzLmFjdGl2ZURpc3J1cHRpb24/LnR5cGUgPz8gbnVsbDtcbiAgICBjb25zdCBzdW5Nb2QgPSBkdHlwZSA9PT0gJ2Ryb3VnaHQnID8gMC41OCA6IGR0eXBlID09PSAnbW9uc29vbicgPyAxLjI0IDogMS4wO1xuICAgIGNvbnN0IGRlY29tcFVwZ3JhZGVNb2QgPSAxICsgdGhpcy51cGdyYWRlcy5udXRyaWVudEJvb3N0ZXIgKiAwLjM1O1xuICAgIGNvbnN0IGJsaWdodE1vZCA9IGR0eXBlID09PSAnYmxpZ2h0JyA/ICh0aGlzLnVwZ3JhZGVzLm51dHJpZW50Qm9vc3RlciA+IDAgPyAwLjc4IDogMC41NSkgOiAxLjA7XG4gICAgY29uc3QgZHJvbmVTdGFiaWxpdHlCb251cyA9IDEgKyB0aGlzLnVwZ3JhZGVzLmVjb0Ryb25lICogMC4xODtcblxuICAgIC8vIFJlc2V0IGZsb3cgYWNjdW11bGF0b3JzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BlY2llcy52YWx1ZXMoKSkge1xuICAgICAgcy5pbmZsb3cgPSAwO1xuICAgICAgcy5vdXRmbG93ID0gMDtcbiAgICAgIHMucHVsc2VUaW1lciArPSBkdDtcbiAgICB9XG5cbiAgICAvLyBNYXAgb3V0Z29pbmcgY291bnRzIHBlciBzb3VyY2Ugc28gZW5lcmd5IGRpdmlkZXMgZ3JhY2VmdWxseSBhY3Jvc3MgYnJhbmNoZXNcbiAgICBjb25zdCBvdXRDb3VudHMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgbCBvZiB0aGlzLmxpbmtzKSB7XG4gICAgICBvdXRDb3VudHMuc2V0KGwuZnJvbUlkLCAob3V0Q291bnRzLmdldChsLmZyb21JZCkgPz8gMCkgKyAxKTtcbiAgICB9XG5cbiAgICAvLyBUcmFjayB3aGljaCBwcm9kdWNlcnMgYXJlIHJlY2VpdmluZyBhY3RpdmUgbnV0cmllbnQgcmVjeWNsaW5nIGZyb20gYSBmZWQgZGVjb21wb3NlclxuICAgIGNvbnN0IGRlY29tcG9zZXJGZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5saW5rcykge1xuICAgICAgY29uc3QgZnJvbSA9IHRoaXMuc3BlY2llcy5nZXQobC5mcm9tSWQpO1xuICAgICAgY29uc3QgdG8gPSB0aGlzLnNwZWNpZXMuZ2V0KGwudG9JZCk7XG4gICAgICBpZiAoZnJvbSAmJiB0byAmJiB0by5kZWYucm9sZSA9PT0gJ2RlY29tcG9zZXInICYmIGZyb20uZW5lcmd5ID4gMTIpIHtcbiAgICAgICAgZGVjb21wb3NlckZlZC5hZGQodG8uZGVmLmlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBwcm9kdWNlckhhc051dHJpZW50cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gICAgLy8gMy4gRXZhbHVhdGUgZW5lcmd5IHRyYW5zZmVycyBhbG9uZyBldmVyeSBsaW5rXG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubGlua3MpIHtcbiAgICAgIGNvbnN0IGZyb20gPSB0aGlzLnNwZWNpZXMuZ2V0KGwuZnJvbUlkKTtcbiAgICAgIGNvbnN0IHRvID0gdGhpcy5zcGVjaWVzLmdldChsLnRvSWQpO1xuICAgICAgaWYgKCFmcm9tIHx8ICF0bykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHNwbGl0ID0gTWF0aC5tYXgoMSwgb3V0Q291bnRzLmdldChsLmZyb21JZCkgPz8gMSk7XG4gICAgICBjb25zdCBzcGxpdEZhY3RvciA9IDEgLyBNYXRoLnBvdyhzcGxpdCwgMC43Mik7XG5cbiAgICAgIGlmIChsLmlzSW52YXNpdmVTaXBob24pIHtcbiAgICAgICAgY29uc3QgZHJhaW4gPSAxMy41O1xuICAgICAgICBmcm9tLm91dGZsb3cgKz0gZHJhaW47XG4gICAgICAgIHRvLmluZmxvdyArPSBkcmFpbiAqIDAuOTtcbiAgICAgICAgbC5mbG93UmF0ZSA9IDEuNDtcbiAgICAgICAgbC5oZWFsdGggPSAnaW52YXNpdmUnO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGZyb20uZGVmLnJvbGUgPT09ICdzdW4nICYmIHRvLmRlZi5yb2xlID09PSAncHJvZHVjZXInKSB7XG4gICAgICAgIGNvbnN0IGZpcmVQZW5hbHR5ID0gZHR5cGUgPT09ICd3aWxkZmlyZScgJiYgIXRvLmRlZi5pc1Jlc2lsaWVudCA/IDAuNjUgOiAxLjA7XG4gICAgICAgIGNvbnN0IGRyb3VnaHRSZXNpbGllbmNlID0gZHR5cGUgPT09ICdkcm91Z2h0JyAmJiB0by5kZWYuaXNSZXNpbGllbnQgPyAxLjM1IDogMS4wO1xuICAgICAgICBjb25zdCBudXRyaWVudEZhY3RvciA9IDAuMjUgKyAwLjc1ICogKHRvLnNvaWxOdXRyaWVudHMgLyAxMDApO1xuICAgICAgICBjb25zdCBhbW91bnQgPVxuICAgICAgICAgIHRoaXMuc3RhZ2Uuc3VuT3V0cHV0ICpcbiAgICAgICAgICBzdW5Nb2QgKlxuICAgICAgICAgIGZpcmVQZW5hbHR5ICpcbiAgICAgICAgICBkcm91Z2h0UmVzaWxpZW5jZSAqXG4gICAgICAgICAgbnV0cmllbnRGYWN0b3IgKlxuICAgICAgICAgIHNwbGl0RmFjdG9yICpcbiAgICAgICAgICAwLjUyO1xuICAgICAgICB0by5pbmZsb3cgKz0gYW1vdW50O1xuICAgICAgICBsLmZsb3dSYXRlID0gTWF0aC5taW4oMS41LCBhbW91bnQgLyAxNCk7XG4gICAgICAgIGwuaGVhbHRoID0gYW1vdW50IDwgNiA/ICdzdGFydmVkJyA6IGFtb3VudCA8IDExID8gJ3dlYWsnIDogJ2hlYWx0aHknO1xuICAgICAgfSBlbHNlIGlmIChmcm9tLmRlZi5yb2xlID09PSAnZGVjb21wb3NlcicgJiYgdG8uZGVmLnJvbGUgPT09ICdwcm9kdWNlcicpIHtcbiAgICAgICAgLy8gRGVjb21wb3NlciByZWN5Y2xlcyBudXRyaWVudHMgYmFjayBpbnRvIHByb2R1Y2VyIHNvaWwhXG4gICAgICAgIGNvbnN0IGFjdGl2ZSA9IGZyb20uZW5lcmd5ID4gMTUgJiYgZGVjb21wb3NlckZlZC5oYXMoZnJvbS5kZWYuaWQpO1xuICAgICAgICBpZiAoYWN0aXZlKSB7XG4gICAgICAgICAgcHJvZHVjZXJIYXNOdXRyaWVudHMuYWRkKHRvLmRlZi5pZCk7XG4gICAgICAgICAgY29uc3QgcmVjeWNsZSA9IDE1ICogZGVjb21wVXBncmFkZU1vZCAqIGJsaWdodE1vZCAqIHNwbGl0RmFjdG9yO1xuICAgICAgICAgIHRvLnNvaWxOdXRyaWVudHMgPSBNYXRoLm1pbigxMDAsIHRvLnNvaWxOdXRyaWVudHMgKyByZWN5Y2xlICogZHQpO1xuICAgICAgICAgIHRvLmluZmxvdyArPSAzLjIgKiBkZWNvbXBVcGdyYWRlTW9kICogYmxpZ2h0TW9kICogc3BsaXRGYWN0b3I7XG4gICAgICAgICAgZnJvbS5vdXRmbG93ICs9IDIuMiAqIHNwbGl0RmFjdG9yO1xuICAgICAgICAgIGwuZmxvd1JhdGUgPSBNYXRoLm1pbigxLjQsIChyZWN5Y2xlIC8gMTIpKTtcbiAgICAgICAgICBsLmhlYWx0aCA9IGJsaWdodE1vZCA8IDAuNyA/ICd3ZWFrJyA6ICdoZWFsdGh5JztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBsLmZsb3dSYXRlID0gMC4xMjtcbiAgICAgICAgICBsLmhlYWx0aCA9ICdzdGFydmVkJztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0by5kZWYucm9sZSA9PT0gJ2RlY29tcG9zZXInKSB7XG4gICAgICAgIC8vIE9yZ2FuaWMgbWF0dGVyIC8gZGV0cml0dXMgaW50byBkZWNvbXBvc2VycyAobGlnaHQgZHJhaW4gb24gZG9ub3IpXG4gICAgICAgIGNvbnN0IGFjdGl2ZSA9IGZyb20uZW5lcmd5ID4gODtcbiAgICAgICAgY29uc3QgYW1vdW50ID0gYWN0aXZlID8gKDkuNSArIGZyb20uZW5lcmd5ICogMC4wOSkgKiBkZWNvbXBVcGdyYWRlTW9kICogYmxpZ2h0TW9kICogc3BsaXRGYWN0b3IgOiAwO1xuICAgICAgICB0by5pbmZsb3cgKz0gYW1vdW50O1xuICAgICAgICBmcm9tLm91dGZsb3cgKz0gYWN0aXZlID8gMy4yICogc3BsaXRGYWN0b3IgOiAwO1xuICAgICAgICBsLmZsb3dSYXRlID0gYWN0aXZlID8gTWF0aC5taW4oMS4zLCBhbW91bnQgLyAxMSkgOiAwLjA4O1xuICAgICAgICBsLmhlYWx0aCA9ICFhY3RpdmUgPyAnc3RhcnZlZCcgOiBibGlnaHRNb2QgPCAwLjcgPyAnd2VhaycgOiAnaGVhbHRoeSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBQcm9kdWNlciAtPiBIZXJiaXZvcmUgb3IgSGVyYml2b3JlIC0+IENhcm5pdm9yZVxuICAgICAgICAvLyBJZiBwcm9kdWNlciBpcyBjb2xsYXBzZWQgKDw9IDQgZW5lcmd5KSwgY29uc3VtZXIgbGluayBpbW1lZGlhdGVseSBzdGFydmVzIVxuICAgICAgICBpZiAoZnJvbS5lbmVyZ3kgPD0gNCkge1xuICAgICAgICAgIGwuZmxvd1JhdGUgPSAwLjA1O1xuICAgICAgICAgIGwuaGVhbHRoID0gJ3N0YXJ2ZWQnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGJhc2VUcmFuc2ZlciA9ICg3LjUgKyBmcm9tLmVuZXJneSAqIDAuMTYpICogc3BsaXRGYWN0b3IgKiBkcm9uZVN0YWJpbGl0eUJvbnVzO1xuICAgICAgICAgIC8vIENvbnN1bWVycyB0YWtlIHNsaWdodGx5IG1vcmUgd2hlbiBzb3VyY2UgaXMgYWJ1bmRhbnQgKG5hdHVyYWwgcmVndWxhdGlvbilcbiAgICAgICAgICBjb25zdCBhYnVuZGFuY2VCb29zdCA9IGZyb20uZW5lcmd5ID4gNzUgPyAxLjI1IDogMS4wO1xuICAgICAgICAgIGNvbnN0IHRyYW5zZmVyID0gYmFzZVRyYW5zZmVyICogYWJ1bmRhbmNlQm9vc3Q7XG4gICAgICAgICAgdG8uaW5mbG93ICs9IHRyYW5zZmVyICogMC44NjtcbiAgICAgICAgICBmcm9tLm91dGZsb3cgKz0gdHJhbnNmZXIgKiAwLjYyO1xuICAgICAgICAgIGwuZmxvd1JhdGUgPSBNYXRoLm1pbigxLjUsIHRyYW5zZmVyIC8gMTMpO1xuICAgICAgICAgIGwuaGVhbHRoID0gZnJvbS5lbmVyZ3kgPCAyMiA/ICd3ZWFrJyA6ICdoZWFsdGh5JztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSBlYWNoIHNwZWNpZXMgZW5lcmd5LCBzb2lsIG51dHJpZW50cywgYW5kIHN0YXR1c1xuICAgIGxldCBsaXZpbmdDb3VudCA9IDA7XG4gICAgbGV0IGhlYWx0aHlTY29yZVN1bSA9IDA7XG4gICAgbGV0IGFueUNvbGxhcHNlZCA9IGZhbHNlO1xuICAgIGxldCBjb2xsYXBzZWROYW1lID0gJyc7XG4gICAgbGV0IHdhcm5pbmdUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwZWNpZXMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChzLmRlZi5yb2xlID09PSAnc3VuJykge1xuICAgICAgICBzLmVuZXJneSA9IDEwMCAqIHN1bk1vZDtcbiAgICAgICAgcy5zdGF0dXMgPSBkdHlwZSA9PT0gJ2Ryb3VnaHQnID8gJ3N0YXJ2aW5nJyA6ICdoZWFsdGh5JztcbiAgICAgICAgcy5zdGF0dXNSZWFzb24gPSBkdHlwZSA9PT0gJ2Ryb3VnaHQnID8gJ0RpbW1lZCBieSBEcm91Z2h0JyA6ICdSYWRpYW50JztcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChzLmRlZi5pc0ludmFzaXZlKSB7XG4gICAgICAgIC8vIElmIGNvbm5lY3RlZCB0byBhIGNhcm5pdm9yZSBvciBkZWNvbXBvc2VyLCBpdCBkcmFpbnMgcXVpY2tseSFcbiAgICAgICAgY29uc3QgYXR0YWNrZWQgPSB0aGlzLmxpbmtzLnNvbWUoKGwpID0+IGwuZnJvbUlkID09PSBzLmRlZi5pZCk7XG4gICAgICAgIGlmIChhdHRhY2tlZCkge1xuICAgICAgICAgIHMuZW5lcmd5IC09IDIyICogZHQ7XG4gICAgICAgICAgaWYgKHMuZW5lcmd5IDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMucmVtb3ZlSW52YXNpdmUoKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgbGl2aW5nQ291bnQrKztcblxuICAgICAgLy8gU29pbCBudXRyaWVudCBkZWNheSBmb3IgcHJvZHVjZXJzIHdpdGhvdXQgYWN0aXZlIGRlY29tcG9zZXIgcmVjeWNsaW5nXG4gICAgICBpZiAocy5kZWYucm9sZSA9PT0gJ3Byb2R1Y2VyJykge1xuICAgICAgICBpZiAoIXByb2R1Y2VySGFzTnV0cmllbnRzLmhhcyhzLmRlZi5pZCkpIHtcbiAgICAgICAgICBzLnNvaWxOdXRyaWVudHMgPSBNYXRoLm1heCgwLCBzLnNvaWxOdXRyaWVudHMgLSA4LjUgKiBkdCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gTmF0dXJhbCBtZXRhYm9saWMgcmVzcGlyYXRpb25cbiAgICAgIGNvbnN0IGJhc2VNZXRhYm9saXNtID1cbiAgICAgICAgcy5kZWYucm9sZSA9PT0gJ3Byb2R1Y2VyJ1xuICAgICAgICAgID8gNC42XG4gICAgICAgICAgOiBzLmRlZi5yb2xlID09PSAnaGVyYml2b3JlJ1xuICAgICAgICAgICAgPyA2LjRcbiAgICAgICAgICAgIDogcy5kZWYucm9sZSA9PT0gJ2Nhcm5pdm9yZSdcbiAgICAgICAgICAgICAgPyA2LjBcbiAgICAgICAgICAgICAgOiA1LjU7XG5cbiAgICAgIC8vIE5ldCBjaGFuZ2VcbiAgICAgIGNvbnN0IG5ldCA9IHMuaW5mbG93IC0gcy5vdXRmbG93IC0gYmFzZU1ldGFib2xpc207XG5cbiAgICAgIC8vIEdlbnRsZSBlcXVpbGlicml1bSBkYW1waW5nIGluc2lkZSBoZWFsdGh5IGJhbmQgKDM1Li44MCkgc28gd2VsbC13aXJlZCB3ZWJzIGZlZWwgc3RhYmxlIVxuICAgICAgbGV0IGRlbHRhID0gbmV0ICogMC42ODtcbiAgICAgIGlmIChzLmluZmxvdyA+IGJhc2VNZXRhYm9saXNtICogMC44NSAmJiBzLm91dGZsb3cgPiAxLjUgJiYgcy5lbmVyZ3kgPiAzOCAmJiBzLmVuZXJneSA8IDc4KSB7XG4gICAgICAgIGRlbHRhICo9IDAuNDU7XG4gICAgICB9XG5cbiAgICAgIHMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCBzLmVuZXJneSArIGRlbHRhICogZHQpKTtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHN0YXR1cyAmIGVjb2xvZ2ljYWwgZmVlZGJhY2tcbiAgICAgIGlmIChzLmVuZXJneSA8PSAwLjUpIHtcbiAgICAgICAgcy5zdGF0dXMgPSAnY29sbGFwc2VkJztcbiAgICAgICAgcy5zdGF0dXNSZWFzb24gPSBzLmRlZi5yb2xlID09PSAncHJvZHVjZXInICYmIHMuc29pbE51dHJpZW50cyA8IDI1ID8gJ05vIFNvaWwgTnV0cmllbnRzIScgOiAnU3RhcnZlZCEnO1xuICAgICAgICBhbnlDb2xsYXBzZWQgPSB0cnVlO1xuICAgICAgICBjb2xsYXBzZWROYW1lID0gcy5kZWYubmFtZTtcbiAgICAgIH0gZWxzZSBpZiAocy5lbmVyZ3kgPj0gOTYpIHtcbiAgICAgICAgcy5zdGF0dXMgPSAnb3ZlcnJ1bic7XG4gICAgICAgIHMuc3RhdHVzUmVhc29uID0gJ092ZXJydW4hIEFkZCBDb25zdW1lcic7XG4gICAgICAgIHdhcm5pbmdUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICBoZWFsdGh5U2NvcmVTdW0gKz0gMjU7XG4gICAgICB9IGVsc2UgaWYgKHMuZW5lcmd5IDwgMjQpIHtcbiAgICAgICAgcy5zdGF0dXMgPSAnc3RhcnZpbmcnO1xuICAgICAgICBzLnN0YXR1c1JlYXNvbiA9XG4gICAgICAgICAgcy5kZWYucm9sZSA9PT0gJ3Byb2R1Y2VyJyAmJiBzLnNvaWxOdXRyaWVudHMgPCAzNVxuICAgICAgICAgICAgPyAnTmVlZHMgRGVjb21wb3NlciEnXG4gICAgICAgICAgICA6ICdTdGFydmluZyEnO1xuICAgICAgICB3YXJuaW5nVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgaGVhbHRoeVNjb3JlU3VtICs9IDQ1O1xuICAgICAgfSBlbHNlIGlmIChzLmRlZi5yb2xlID09PSAncHJvZHVjZXInICYmIHMuc29pbE51dHJpZW50cyA8IDM1KSB7XG4gICAgICAgIHMuc3RhdHVzID0gJ3N0YXJ2aW5nJztcbiAgICAgICAgcy5zdGF0dXNSZWFzb24gPSAnU29pbCBEZXBsZXRlZCEnO1xuICAgICAgICB3YXJuaW5nVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgaGVhbHRoeVNjb3JlU3VtICs9IDYyO1xuICAgICAgfSBlbHNlIGlmIChzLmVuZXJneSA+IDg2KSB7XG4gICAgICAgIHMuc3RhdHVzID0gJ292ZXJydW4nO1xuICAgICAgICBzLnN0YXR1c1JlYXNvbiA9ICdPdmVycG9wdWxhdGluZyEnO1xuICAgICAgICBoZWFsdGh5U2NvcmVTdW0gKz0gNzA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLnN0YXR1cyA9ICdoZWFsdGh5JztcbiAgICAgICAgcy5zdGF0dXNSZWFzb24gPSBzLm11dGF0ZWQgPyBgXHUyNjA1ICR7cy5tdXRhdGlvbk5hbWV9YCA6ICdCYWxhbmNlZCc7XG4gICAgICAgIGhlYWx0aHlTY29yZVN1bSArPSAxMDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ29tcHV0ZSBvdmVyYWxsIGhhYml0YXQgc3RhYmlsaXR5XG4gICAgdGhpcy5zdGFiaWxpdHkgPSBsaXZpbmdDb3VudCA+IDAgPyBNYXRoLnJvdW5kKGhlYWx0aHlTY29yZVN1bSAvIGxpdmluZ0NvdW50KSA6IDA7XG4gICAgdGhpcy5hdmdTdGFiaWxpdHlBY2N1bSArPSB0aGlzLnN0YWJpbGl0eTtcbiAgICB0aGlzLmF2Z1N0YWJpbGl0eVNhbXBsZXMrKztcblxuICAgIGlmICh3YXJuaW5nVHJpZ2dlcmVkICYmIHRoaXMubGFzdFdhcm5pbmdDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLmNvbGxhcHNlV2FybmluZ3MrKztcbiAgICAgIHRoaXMubGFzdFdhcm5pbmdDb29sZG93biA9IDQuNTtcbiAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ3dhcm5pbmcnLFxuICAgICAgICB0aXRsZTogJ0ltYmFsYW5jZSBEZXRlY3RlZCEnLFxuICAgICAgICBkZXRhaWw6ICdDaGVjayBwdWxzaW5nIGFtYmVyL3JlZCBjYXJkcyBcdTIwMTQgYWRkIGZvb2QsIHByZWRhdG9yLCBvciBkZWNvbXBvc2VyIGxpbmtzLicsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBSYW5kb20gd2lsZGxpZmUgbXV0YXRpb25zIGR1cmluZyBoZWFsdGh5IGJhbGFuY2UhXG4gICAgdGhpcy5tdXRhdGlvblRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLm11dGF0aW9uVGltZXIgPD0gMCAmJiB0aGlzLnN0YWJpbGl0eSA+PSA4Mikge1xuICAgICAgY29uc3QgY2FuZGlkYXRlcyA9IFsuLi50aGlzLnNwZWNpZXMudmFsdWVzKCldLmZpbHRlcihcbiAgICAgICAgKHMpID0+IHMuZGVmLnJvbGUgIT09ICdzdW4nICYmICFzLmRlZi5pc0ludmFzaXZlICYmICFzLm11dGF0ZWQgJiYgcy5zdGF0dXMgPT09ICdoZWFsdGh5J1xuICAgICAgKTtcbiAgICAgIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgcGljayA9IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICAgICAgcGljay5tdXRhdGVkID0gdHJ1ZTtcbiAgICAgICAgcGljay5tdXRhdGlvbk5hbWUgPSBNVVRBVElPTl9OQU1FU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBNVVRBVElPTl9OQU1FUy5sZW5ndGgpXTtcbiAgICAgICAgdGhpcy5tdXRhdGlvbnNDb3VudCsrO1xuICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgdHlwZTogJ211dGF0aW9uJyxcbiAgICAgICAgICB0aXRsZTogYE11dGF0aW9uOiAke3BpY2subXV0YXRpb25OYW1lfSFgLFxuICAgICAgICAgIGRldGFpbDogYCR7cGljay5kZWYubmFtZX0gZXZvbHZlZCBhIGJlbmVmaWNpYWwgdHJhaXQgKCsxNTAgU2NpZW5jZSkhYCxcbiAgICAgICAgICBzcGVjaWVzSWQ6IHBpY2suZGVmLmlkLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMubXV0YXRpb25UaW1lciA9IDkuNTtcbiAgICB9XG5cbiAgICAvLyA3LiBDaGVjayBDb2xsYXBzZSBGYWlsdXJlXG4gICAgaWYgKGFueUNvbGxhcHNlZCkge1xuICAgICAgdGhpcy5maW5pc2hlZCA9IHRydWU7XG4gICAgICB0aGlzLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGF2Z1N0YWIgPSBNYXRoLnJvdW5kKHRoaXMuYXZnU3RhYmlsaXR5QWNjdW0gLyBNYXRoLm1heCgxLCB0aGlzLmF2Z1N0YWJpbGl0eVNhbXBsZXMpKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGV2ZW50czogW1xuICAgICAgICAgIC4uLmV2ZW50cyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB0eXBlOiAnY29sbGFwc2UnLFxuICAgICAgICAgICAgdGl0bGU6IGAke2NvbGxhcHNlZE5hbWV9IENvbGxhcHNlZCFgLFxuICAgICAgICAgICAgZGV0YWlsOiAnQSB0cm9waGljIGxpbmsgYnJva2UgZG93bi4gUmUtd2lyZSBlbmVyZ3kgJiBkZWNvbXBvc2VyIGxvb3BzIGFuZCB0ZXN0IGFnYWluLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgcmVzdWx0OiB7XG4gICAgICAgICAgd29uOiBmYWxzZSxcbiAgICAgICAgICBzdGFyczogMCxcbiAgICAgICAgICBhdmdTdGFiaWxpdHk6IGF2Z1N0YWIsXG4gICAgICAgICAgc2NpZW5jZUVhcm5lZDogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRTZWMgKiA0KSxcbiAgICAgICAgICBtdXRhdGlvbnNDb3VudDogdGhpcy5tdXRhdGlvbnNDb3VudCxcbiAgICAgICAgICByZWFzb246IGAke2NvbGxhcHNlZE5hbWV9IHJhbiBvdXQgb2YgZW5lcmd5IGJlZm9yZSB0aGUgaGFiaXRhdCBzdGFiaWxpemVkLmAsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIDguIENoZWNrIFZpY3RvcnkgKHN1cnZpdmVkIHRhcmdldCBkdXJhdGlvbiEpXG4gICAgaWYgKHRoaXMuZWxhcHNlZFNlYyA+PSB0aGlzLnN0YWdlLnRhcmdldER1cmF0aW9uU2VjKSB7XG4gICAgICB0aGlzLmZpbmlzaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucnVubmluZyA9IGZhbHNlO1xuICAgICAgY29uc3QgYXZnU3RhYiA9IE1hdGgucm91bmQodGhpcy5hdmdTdGFiaWxpdHlBY2N1bSAvIE1hdGgubWF4KDEsIHRoaXMuYXZnU3RhYmlsaXR5U2FtcGxlcykpO1xuICAgICAgbGV0IHN0YXJzID0gMTtcbiAgICAgIGlmIChhdmdTdGFiID49IDc1KSBzdGFycyA9IDI7XG4gICAgICBpZiAoYXZnU3RhYiA+PSA4OCAmJiB0aGlzLmNvbGxhcHNlV2FybmluZ3MgPD0gMSkgc3RhcnMgPSAzO1xuXG4gICAgICBjb25zdCByYXJlQ291bnQgPSBbLi4udGhpcy5zcGVjaWVzLnZhbHVlcygpXS5maWx0ZXIoKHMpID0+IHMuZGVmLmlzUmFyZSkubGVuZ3RoO1xuICAgICAgY29uc3Qgc2NpZW5jZUVhcm5lZCA9XG4gICAgICAgIDEyMCArXG4gICAgICAgIHN0YXJzICogNjUgK1xuICAgICAgICB0aGlzLm11dGF0aW9uc0NvdW50ICogMTUwICtcbiAgICAgICAgcmFyZUNvdW50ICogNDAgK1xuICAgICAgICBNYXRoLnJvdW5kKGF2Z1N0YWIgKiAxLjIpO1xuXG4gICAgICByZXR1cm4ge1xuICAgICAgICBldmVudHM6IFtcbiAgICAgICAgICAuLi5ldmVudHMsXG4gICAgICAgICAge1xuICAgICAgICAgICAgdHlwZTogJ3ZpY3RvcnknLFxuICAgICAgICAgICAgdGl0bGU6ICdIYWJpdGF0IFN0YWJpbGl6ZWQhJyxcbiAgICAgICAgICAgIGRldGFpbDogYEVhcm5lZCAke3N0YXJzfVx1MjYwNSBNZWRhbCBhbmQgKyR7c2NpZW5jZUVhcm5lZH0gU2NpZW5jZSFgLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHJlc3VsdDoge1xuICAgICAgICAgIHdvbjogdHJ1ZSxcbiAgICAgICAgICBzdGFycyxcbiAgICAgICAgICBhdmdTdGFiaWxpdHk6IGF2Z1N0YWIsXG4gICAgICAgICAgc2NpZW5jZUVhcm5lZCxcbiAgICAgICAgICBtdXRhdGlvbnNDb3VudDogdGhpcy5tdXRhdGlvbnNDb3VudCxcbiAgICAgICAgICByZWFzb246XG4gICAgICAgICAgICBzdGFycyA9PT0gM1xuICAgICAgICAgICAgICA/ICdNYXN0ZXJmdWwgZWNvbG9naWNhbCBiYWxhbmNlISBFdmVyeSB0cm9waGljIGxldmVsIHRocml2ZWQgdGhyb3VnaCBldmVyeSBkaXNydXB0aW9uLidcbiAgICAgICAgICAgICAgOiBzdGFycyA9PT0gMlxuICAgICAgICAgICAgICAgID8gJ1N0cm9uZywgcmVzaWxpZW50IGZvb2Qgd2ViISBGaW5lLXR1bmUgeW91ciBsaW5rcyBmb3IgYSAzLXN0YXIgbWVkYWwuJ1xuICAgICAgICAgICAgICAgIDogJ0hhYml0YXQgc3Vydml2ZWQhIFN0cmVuZ3RoZW4gZGVjb21wb3NlciBsb29wcyBhbmQgcHJlZGF0b3IgYmFsYW5jZSBmb3IgbW9yZSBzdGFycy4nLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICByZXR1cm4geyBldmVudHMsIHJlc3VsdDogbnVsbCB9O1xuICB9XG5cbiAgcHVibGljIGdldE1vc3RGcmFnaWxlTGluaygpOiBFbmVyZ3lMaW5rIHwgbnVsbCB7XG4gICAgbGV0IHdvcnN0OiBFbmVyZ3lMaW5rIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubGlua3MpIHtcbiAgICAgIGlmIChsLmhlYWx0aCA9PT0gJ2ludmFzaXZlJyB8fCBsLmhlYWx0aCA9PT0gJ3N0YXJ2ZWQnKSByZXR1cm4gbDtcbiAgICAgIGlmIChsLmhlYWx0aCA9PT0gJ3dlYWsnICYmICghd29yc3QgfHwgbC5mbG93UmF0ZSA8IHdvcnN0LmZsb3dSYXRlKSkge1xuICAgICAgICB3b3JzdCA9IGw7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB3b3JzdDtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtb3RlczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcjogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgdGltZUFjY3VtID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndGl0bGVfYmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd0aXRsZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvdGl0bGVfYmlvbWVfc3ByZWFkLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkZXNrX3BhcmNobWVudCcpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rlc2tfcGFyY2htZW50JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX3BhcmNobWVudC5wbmcnKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcHJpdGVzID0gW1xuICAgICAgJ3N1bicsXG4gICAgICAnZ3Jhc3NfcHJhaXJpZScsXG4gICAgICAnZ3Jhc3NfYWNhY2lhJyxcbiAgICAgICdoZXJiX2hhcmUnLFxuICAgICAgJ2hlcmJfZ2F6ZWxsZScsXG4gICAgICAnY2Fybl9mb3gnLFxuICAgICAgJ2Nhcm5faGF3aycsXG4gICAgICAnZGVjb21wX211c2hyb29tJyxcbiAgICAgICdyYWluX2Zlcm4nLFxuICAgICAgJ3JhaW5fdG91Y2FuJyxcbiAgICAgICdyYWluX2phZ3VhcicsXG4gICAgICAncmFpbl9mdW5naScsXG4gICAgICAnYXJjdGljX2xpY2hlbicsXG4gICAgICAnYXJjdGljX2xlbW1pbmcnLFxuICAgICAgJ2FyY3RpY19vd2wnLFxuICAgICAgJ2FyY3RpY19tb2xkJyxcbiAgICAgICdpbnZhc2l2ZV92aXBlcicsXG4gICAgICAnZWNvX2Ryb25lJyxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBrZXkgb2Ygc3ByaXRlcykge1xuICAgICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cyhrZXkpKSB7XG4gICAgICAgIHRoaXMubG9hZC5pbWFnZShrZXksIGBhc3NldHMvc3ByaXRlcy8ke2tleX0ucG5nYCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVBY2N1bSA9IDA7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aXRsZV9iZycpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5nZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNjsgaSsrKSB7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICByOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDE0LFxuICAgICAgICB2eTogLTAuMDA4IC0gTWF0aC5yYW5kb20oKSAqIDAuMDE1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5iZy5zY2VuZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmcud2lkdGgsIGggLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShzY2FsZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMudGltZUFjY3VtICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuZ2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgZ2xvd2luZyBnb2xkZW4gZW5lcmd5IGFyY3MgZHJpZnRpbmcgYWNyb3NzIHRoZSBwYW5vcmFtaWMgYmlvbWVzXG4gICAgY29uc3QgYXJjcyA9IFtcbiAgICAgIHsgeDA6IHcgKiAwLjEyLCB5MDogaCAqIDAuNzIsIGN4OiB3ICogMC4zMSwgY3k6IGggKiAwLjM0LCB4MTogdyAqIDAuNSwgeTE6IGggKiAwLjU4IH0sXG4gICAgICB7IHgwOiB3ICogMC41LCB5MDogaCAqIDAuNTgsIGN4OiB3ICogMC43LCBjeTogaCAqIDAuMjgsIHgxOiB3ICogMC44OCwgeTE6IGggKiAwLjY2IH0sXG4gICAgXTtcblxuICAgIGZvciAobGV0IGEgPSAwOyBhIDwgYXJjcy5sZW5ndGg7IGErKykge1xuICAgICAgY29uc3QgYXJjID0gYXJjc1thXTtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihhcmMueDAsIGFyYy55MCksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGFyYy5jeCwgYXJjLmN5KSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoYXJjLngxLCBhcmMueTEpXG4gICAgICApO1xuICAgICAgdGhpcy5nZngubGluZVN0eWxlKDMsIDB4ZjdkMDZiLCAwLjMyKTtcbiAgICAgIGN1cnZlLmRyYXcodGhpcy5nZngsIDI4KTtcblxuICAgICAgZm9yIChsZXQgcCA9IDA7IHAgPCAzOyBwKyspIHtcbiAgICAgICAgY29uc3QgdCA9ICh0aGlzLnRpbWVBY2N1bSAqIDAuMjIgKyBwIC8gMyArIGEgKiAwLjE3KSAlIDE7XG4gICAgICAgIGNvbnN0IHB0ID0gY3VydmUuZ2V0UG9pbnQodCk7XG4gICAgICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweGZmZjFiOCwgMC43NSk7XG4gICAgICAgIHRoaXMuZ2Z4LmZpbGxDaXJjbGUocHQueCwgcHQueSwgNC41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBzdW5saXQgcG9sbGVuIC8gZW5lcmd5IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCA9IChtLnggKyBtLnZ4ICogZHQgKyAxKSAlIDE7XG4gICAgICBtLnkgPSAobS55ICsgbS52eSAqIGR0ICsgMSkgJSAxO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjI1ICsgMC40NSAqICgwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDIuMiArIG0ucGhhc2UpKTtcbiAgICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZSgweGZmZWE5ZiwgYWxwaGEpO1xuICAgICAgdGhpcy5nZnguZmlsbENpcmNsZShtLnggKiB3LCBtLnkgKiBoLCBtLnIpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU1RBR0VTLCBVUEdSQURFX0RFRlMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBFY29zeXN0ZW1TaW11bGF0aW9uLCBTdGFnZVJlc3VsdCB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBCaW9tZUlkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpSGFuZGxlcnMge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RTdGFnZTogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU2ltOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVNwZWVkOiAoKSA9PiB2b2lkO1xuICBvbkNsZWFyTGlua3M6ICgpID0+IHZvaWQ7XG4gIG9uUGxhbnRTZWVkOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVVwZ3JhZGU6IChrZXk6ICdlY29Ecm9uZScgfCAnbnV0cmllbnRCb29zdGVyJyB8ICdzZWVkQmFuaycpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgZ2V0U2F2ZTogKCkgPT4gU2F2ZURhdGE7XG4gIGdldEN1cnJlbnRTdGFnZUluZGV4OiAoKSA9PiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBGaWVsZEd1aWRlVUkge1xuICBwcml2YXRlIGhhbmRsZXJzOiBVaUhhbmRsZXJzO1xuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0aXRsZVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zY3JlZW4nKSE7XG4gIHByaXZhdGUgaHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZCcpITtcbiAgcHJpdmF0ZSBodWRCaW9tZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmlvbWUnKSE7XG4gIHByaXZhdGUgaHVkU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWdlJykhO1xuICBwcml2YXRlIGh1ZFN0YWJQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YWJpbGl0eS1wY3QnKSE7XG4gIHByaXZhdGUgaHVkU3RhYkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhYmlsaXR5LWJhcicpITtcbiAgcHJpdmF0ZSBodWRQcm9nUGN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy1wY3QnKSE7XG4gIHByaXZhdGUgaHVkUHJvZ0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtYmFyJykhO1xuICBwcml2YXRlIGh1ZFNjaWVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjaWVuY2UnKSE7XG4gIHByaXZhdGUgaHVkU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzJykhO1xuICBwcml2YXRlIGV2ZW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2V2ZW50LWJhbm5lcicpITtcbiAgcHJpdmF0ZSBidG5TaW1Ub2dnbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNpbS10b2dnbGUnKSE7XG4gIHByaXZhdGUgYnRuU3BlZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNwZWVkJykhO1xuICBwcml2YXRlIGJ0blNlZWRCYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zZWVkLWJhbmsnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgbW9kYWxCaW9tZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYmlvbWVzJykhO1xuICBwcml2YXRlIGJpb21lR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiaW9tZS1ncmlkJykhO1xuICBwcml2YXRlIG1vZGFsVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdXBncmFkZXMnKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICBwcml2YXRlIHVwZ3JhZGVTY2llbmNlQmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtc2NpZW5jZS1iYWwnKSE7XG5cbiAgcHJpdmF0ZSBtb2RhbFJlc3VsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1yZXN1bHQnKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN0YXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdGFycycpITtcbiAgcHJpdmF0ZSByZXN1bHRTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdW1tYXJ5JykhO1xuICBwcml2YXRlIHJlc1N0YWJpbGl0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc3RhYmlsaXR5JykhO1xuICBwcml2YXRlIHJlc1NjaWVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjaWVuY2UnKSE7XG4gIHByaXZhdGUgcmVzTXV0YXRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1tdXRhdGlvbnMnKSE7XG4gIHByaXZhdGUgYnRuUmVzTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVWlIYW5kbGVycykge1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybjtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU3RhcnRHYW1lKCk7XG4gICAgfTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0QWN0aW9uKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzdGFydEFjdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TaW1Ub2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlU2ltKCkpO1xuICAgIHRoaXMuYnRuU3BlZWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlU3BlZWQoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25DbGVhckxpbmtzKCkpO1xuICAgIHRoaXMuYnRuU2VlZEJhbmsuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uUGxhbnRTZWVkKCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1iaW9tZXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkJpb21lc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1iaW9tZXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxCaW9tZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5VcGdyYWRlc01vZGFsKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS11cGdyYWRlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXMtcmV0cnknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0U3RhZ2UodGhpcy5oYW5kbGVycy5nZXRDdXJyZW50U3RhZ2VJbmRleCgpKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcy11cGdyYWRlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuVXBncmFkZXNNb2RhbCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUmVzTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5tb2RhbFJlc3VsdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG5leHQgPSBNYXRoLm1pbihTVEFHRVMubGVuZ3RoIC0gMSwgdGhpcy5oYW5kbGVycy5nZXRDdXJyZW50U3RhZ2VJbmRleCgpICsgMSk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2VsZWN0U3RhZ2UobmV4dCk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgaGludCB0ZXh0IGZvciBjb2Fyc2UgdG91Y2ggcG9pbnRlcnNcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oaW50Jyk7XG4gICAgICBpZiAoaGludCkge1xuICAgICAgICBoaW50LnRleHRDb250ZW50ID0gJ1RhcCBvciBkcmFnIGZvb2QgXHUyMTkyIGVhdGVyIHRvIHdpcmUgZW5lcmd5LiBUYXAgYSB0aHJlYWQgdG8gY3V0IGl0Lic7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxCaW9tZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKHNpbTogRWNvc3lzdGVtU2ltdWxhdGlvbik6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmhhbmRsZXJzLmdldFNhdmUoKTtcbiAgICB0aGlzLmh1ZEJpb21lLnRleHRDb250ZW50ID0gc2ltLnN0YWdlLmJpb21lTGFiZWw7XG4gICAgdGhpcy5odWRTdGFnZS50ZXh0Q29udGVudCA9IHNpbS5zdGFnZS5uYW1lO1xuXG4gICAgdGhpcy5odWRTdGFiUGN0LnRleHRDb250ZW50ID0gYCR7c2ltLnN0YWJpbGl0eX0lYDtcbiAgICB0aGlzLmh1ZFN0YWJCYXIuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHNpbS5zdGFiaWxpdHkpKX0lYDtcbiAgICB0aGlzLmh1ZFN0YWJCYXIuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBzaW0uc3RhYmlsaXR5IDwgNTBcbiAgICAgICAgPyAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjYjgzYjJlLCAjZTA1ZTRiKSdcbiAgICAgICAgOiBzaW0uc3RhYmlsaXR5IDwgNzVcbiAgICAgICAgICA/ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNjOTdhMTgsICNlOGE4MzUpJ1xuICAgICAgICAgIDogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzNiOGM1MiwgIzYzYmE3MyknO1xuXG4gICAgY29uc3QgcHJvZyA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgoc2ltLmVsYXBzZWRTZWMgLyBzaW0uc3RhZ2UudGFyZ2V0RHVyYXRpb25TZWMpICogMTAwKSk7XG4gICAgdGhpcy5odWRQcm9nUGN0LnRleHRDb250ZW50ID0gYCR7cHJvZ30lYDtcbiAgICB0aGlzLmh1ZFByb2dCYXIuc3R5bGUud2lkdGggPSBgJHtwcm9nfSVgO1xuXG4gICAgdGhpcy5odWRTY2llbmNlLnRleHRDb250ZW50ID0gU3RyaW5nKHNhdmUuc2NpZW5jZVBvaW50cyk7XG4gICAgY29uc3QgdG90YWxTdGFycyA9IE9iamVjdC52YWx1ZXMoc2F2ZS5zdGFnZVN0YXJzKS5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgICB0aGlzLmh1ZFN0YXJzLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3RvdGFsU3RhcnN9YDtcblxuICAgIHRoaXMuYnRuU2ltVG9nZ2xlLnRleHRDb250ZW50ID0gc2ltLnJ1bm5pbmcgPyAnXHUyM0Y4IFBhdXNlJyA6ICdcdTI1QjYgVGVzdCBXZWInO1xuICAgIHRoaXMuYnRuU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzaW0uc3BlZWRNdWx0aXBsaWVyfVx1MDBENyBTcGVlZGA7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc2F2ZS5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG5cbiAgICBjb25zdCBzZWVkc0xlZnQgPSBzYXZlLnVwZ3JhZGVzLnNlZWRCYW5rIC0gc2ltLnNlZWRQbGFudGVkQ291bnQ7XG4gICAgaWYgKHNhdmUudXBncmFkZXMuc2VlZEJhbmsgPiAwKSB7XG4gICAgICB0aGlzLmJ0blNlZWRCYW5rLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5TZWVkQmFuay5kaXNhYmxlZCA9IHNlZWRzTGVmdCA8PSAwO1xuICAgICAgdGhpcy5idG5TZWVkQmFuay50ZXh0Q29udGVudCA9IGBcdUQ4M0NcdURGMzEgUGxhbnQgU2VlZCAoJHtNYXRoLm1heCgwLCBzZWVkc0xlZnQpfSlgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blNlZWRCYW5rLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QodGV4dDogc3RyaW5nLCBzdHlsZTogJ25vcm1hbCcgfCAnd2FybicgfCAnZ29vZCcgPSAnbm9ybWFsJyk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3dhcm4nLCAnZ29vZCcpO1xuICAgIGlmIChzdHlsZSAhPT0gJ25vcm1hbCcpIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZChzdHlsZSk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgNDUwMCk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkJpb21lc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmhhbmRsZXJzLmdldFNhdmUoKTtcbiAgICB0aGlzLmJpb21lR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGJpb21lczogQXJyYXk8eyBpZDogQmlvbWVJZDsgdGl0bGU6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9PiA9IFtcbiAgICAgIHsgaWQ6ICdncmFzc2xhbmQnLCB0aXRsZTogJ1x1RDgzQ1x1REYzRSBHcmFzc2xhbmQnLCBjb2xvcjogJyM4ZjZiMjQnIH0sXG4gICAgICB7IGlkOiAncmFpbmZvcmVzdCcsIHRpdGxlOiAnXHVEODNDXHVERjNGIFJhaW5mb3Jlc3QnLCBjb2xvcjogJyMyNzZlNDMnIH0sXG4gICAgICB7IGlkOiAnYXJjdGljJywgdGl0bGU6ICdcdTI3NDRcdUZFMEYgQXJjdGljIFR1bmRyYScsIGNvbG9yOiAnIzJjNjg4MicgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIGJpb21lcykge1xuICAgICAgY29uc3QgY29sID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjb2wuY2xhc3NOYW1lID0gJ2Jpb21lLWNvbHVtbic7XG5cbiAgICAgIGNvbnN0IGggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdoMycpO1xuICAgICAgaC5jbGFzc05hbWUgPSAnYmlvbWUtY29sLXRpdGxlJztcbiAgICAgIGguc3R5bGUuY29sb3IgPSBiLmNvbG9yO1xuICAgICAgaC50ZXh0Q29udGVudCA9IGIudGl0bGU7XG4gICAgICBjb2wuYXBwZW5kQ2hpbGQoaCk7XG5cbiAgICAgIGNvbnN0IHN0YWdlcyA9IFNUQUdFUy5maWx0ZXIoKHMpID0+IHMuYmlvbWUgPT09IGIuaWQpO1xuICAgICAgZm9yIChjb25zdCBzdCBvZiBzdGFnZXMpIHtcbiAgICAgICAgY29uc3QgdW5sb2NrZWQgPSBzdC5pbmRleCA8PSBzYXZlLnVubG9ja2VkU3RhZ2VJbmRleDtcbiAgICAgICAgY29uc3Qgc3RhcnMgPSBzYXZlLnN0YWdlU3RhcnNbc3QuaWRdID8/IDA7XG4gICAgICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG5cbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuLXNlY29uZGFyeSBzdGFnZS1idG4nO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhdW5sb2NrZWQ7XG4gICAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YWdlLWJ0bi10b3BcIj5cbiAgICAgICAgICAgIDxzcGFuPiR7dW5sb2NrZWQgPyBzdC5uYW1lIDogJ1x1RDgzRFx1REQxMiAnICsgc3QubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiNjOThmMmJcIj4ke3N0YXJTdHJ9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFnZS1idG4tc3ViXCI+JHtzdC5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIHRoaXMubW9kYWxCaW9tZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVycy5vblNlbGVjdFN0YWdlKHN0LmluZGV4KTtcbiAgICAgICAgfSk7XG4gICAgICAgIGNvbC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgICAgdGhpcy5iaW9tZUdyaWQuYXBwZW5kQ2hpbGQoY29sKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQmlvbWVzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5VcGdyYWRlc01vZGFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmhhbmRsZXJzLmdldFNhdmUoKTtcbiAgICB0aGlzLnVwZ3JhZGVTY2llbmNlQmFsLnRleHRDb250ZW50ID0gYFNjaWVuY2U6ICR7c2F2ZS5zY2llbmNlUG9pbnRzfWA7XG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgZGVmIG9mIFVQR1JBREVfREVGUykge1xuICAgICAgY29uc3QgbHYgPSBzYXZlLnVwZ3JhZGVzW2RlZi5rZXldO1xuICAgICAgY29uc3QgbWF4ZWQgPSBsdiA+PSAyO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IGRlZi5jb3N0c1tsdl07XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZ3JhZGUtY2FyZCc7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8aDMgY2xhc3M9XCJ1cGdyYWRlLXRpdGxlXCI+JHtkZWYubmFtZX08L2gzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWx2XCI+TGV2ZWwgJHtsdn0gLyAyPC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke2RlZi5kZXNjfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBtYXhlZCA/ICdidG4tc2Vjb25kYXJ5JyA6ICdidG4tc2Vjb25kYXJ5IGJ0bi1hY2NlbnQnO1xuICAgICAgYnRuLmRpc2FibGVkID0gbWF4ZWQgfHwgc2F2ZS5zY2llbmNlUG9pbnRzIDwgY29zdDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG1heGVkID8gJ01heGVkIE91dCcgOiBgVXBncmFkZSAoJHtjb3N0fSBTY2kpYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVycy5vbkJ1eVVwZ3JhZGUoZGVmLmtleSk7XG4gICAgICAgIHRoaXMub3BlblVwZ3JhZGVzTW9kYWwoKTtcbiAgICAgIH0pO1xuXG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnVwZ3JhZGVHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxVcGdyYWRlcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UmVzdWx0KHJlc3VsdDogU3RhZ2VSZXN1bHQsIGhhc05leHRVbmxvY2tlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSByZXN1bHQud29uID8gJ0hhYml0YXQgU3RhYmlsaXplZCEnIDogJ0Zvb2QgV2ViIENvbGxhcHNlZCc7XG4gICAgdGhpcy5yZXN1bHRTdGFycy50ZXh0Q29udGVudCA9IHJlc3VsdC53b25cbiAgICAgID8gJ1x1MjYwNScucmVwZWF0KHJlc3VsdC5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHJlc3VsdC5zdGFycylcbiAgICAgIDogJ1x1MjYwNlx1MjYwNlx1MjYwNic7XG4gICAgdGhpcy5yZXN1bHRTdW1tYXJ5LnRleHRDb250ZW50ID0gcmVzdWx0LnJlYXNvbjtcbiAgICB0aGlzLnJlc1N0YWJpbGl0eS50ZXh0Q29udGVudCA9IGAke3Jlc3VsdC5hdmdTdGFiaWxpdHl9JWA7XG4gICAgdGhpcy5yZXNTY2llbmNlLnRleHRDb250ZW50ID0gYCske3Jlc3VsdC5zY2llbmNlRWFybmVkfWA7XG4gICAgdGhpcy5yZXNNdXRhdGlvbnMudGV4dENvbnRlbnQgPSBTdHJpbmcocmVzdWx0Lm11dGF0aW9uc0NvdW50KTtcbiAgICB0aGlzLmJ0blJlc05leHQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXJlc3VsdC53b24gfHwgIWhhc05leHRVbmxvY2tlZCk7XG4gICAgdGhpcy5tb2RhbFJlc3VsdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsY0FBYSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUt2QixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPLFFBQVFDO0FBR25CLGlCQUFLLFdBQVc7QUFHaEIsaUJBQUssa0JBQWtCLENBQUM7QUFDeEIsaUJBQUssZ0JBQWdCO0FBR3JCLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxhQUFjLE9BQU8sV0FBVyxlQUFlLE9BQU8sWUFBYSxPQUFPLFlBQVk7QUFHM0YsaUJBQUssYUFBYTtBQUNsQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssTUFBTTtBQUdYLGlCQUFLLGFBQWE7QUFHbEIsaUJBQUssT0FBTztBQUVaLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFFBQVEsU0FBUyxLQUFLO0FBQ3BCLGdCQUFJLE9BQU8sUUFBUUE7QUFDbkIsa0JBQU0sV0FBVyxHQUFHO0FBR3BCLGdCQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsZ0NBQWtCO0FBQUEsWUFDcEI7QUFFQSxnQkFBSSxPQUFPLFFBQVEsZUFBZSxPQUFPLEtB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UUFDUCxTQUFTLE9BQU8sQ0FBQyxFQUFFO0FBQUEsUUFDbkIsWUFBWTtBQUFBLFFBQ1osT0FBTyxPQUFPLENBQUMsRUFBRTtBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLGtCQUFrQjtBQUFBLFFBQ2xCLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDdkI7QUFBQSxNQUNBLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixjQUFNLEtBQUssYUFBYTtBQUN4QixZQUFJLE1BQU0sS0FBSyxNQUFNLFNBQVMsV0FBVyxLQUFLLEdBQUcsS0FBSztBQUNwRCxhQUFHLGtCQUFrQixPQUFPO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPLE1BQU07QUFDWCxjQUFNLEtBQUssYUFBYTtBQUN4QixZQUFJLElBQUksSUFBSyxJQUFHLElBQUksVUFBVTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxRQUFRLE1BQU07QUFDWixjQUFNLEtBQUssYUFBYTtBQUN4QixZQUFJLElBQUksSUFBSyxJQUFHLElBQUksVUFBVTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxXQUFXLE1BQU0sY0FBYyxDQUFDO0FBQUEsTUFDaEMsV0FBVyxDQUFDLFVBQWtCLGNBQWMsS0FBSztBQUFBLE1BQ2pELFdBQVcsTUFBTSxhQUFhLEdBQUcsaUJBQWlCO0FBQUEsSUFDcEQ7QUFFQSxhQUFTLG1CQUF5QjtBQUNoQyxZQUFNLEtBQUssYUFBYTtBQUN4QixZQUFNLE1BQU0sSUFBSTtBQUNoQixhQUFPLE1BQU0sU0FBUztBQUN0QixhQUFPLE1BQU0sUUFBUSxLQUFLO0FBQzFCLGFBQU8sTUFBTSxhQUFhO0FBQzFCLGFBQU8sTUFBTSxVQUFVLEtBQUssTUFBTSxNQUFNLE9BQU8saUJBQWlCLEVBQUU7QUFDbEUsYUFBTyxNQUFNLFFBQVEsS0FBSyxNQUFNLFNBQVMsT0FBTyxpQkFBaUIsRUFBRTtBQUNuRSxhQUFPLE1BQU0sYUFBYSxRQUFRLEtBQUssT0FBTztBQUM5QyxhQUFPLE1BQU0sWUFBWSxLQUFLLGFBQWE7QUFDM0MsYUFBTyxNQUFNLFdBQVcsTUFDcEIsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFPLElBQUksYUFBYSxJQUFJLE1BQU0sb0JBQXFCLEdBQUcsQ0FBQyxJQUM5RTtBQUNKLGFBQU8sTUFBTSxZQUFZLEtBQUssTUFBTSxVQUFVO0FBQzlDLGFBQU8sTUFBTSxtQkFBbUIsS0FBSyxrQkFBa0IsUUFBUTtBQUFBLElBQ2pFO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
